import json
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from .config import get_settings
from .database import Base, engine, get_db
from .models import Complaint, Conversation, IssueGroup, StatusHistory, User
from .schemas import (
    Analysis,
    AnalyzeRequest,
    AnalyzeResponse,
    CitizenVerification,
    ConfirmRequest,
    FollowUpRequest,
    LoginRequest,
    ResolutionRequest,
    Role,
    StatusUpdate,
)
from .services import analyze, find_duplicate, next_public_id, seed, serialize_complaint

settings = get_settings()
app = FastAPI(
    title="CivicSaathi API",
    version="1.0.0",
    description="CivicSaathi municipal grievance registration, tracking, and officer workflow API.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(engine)
    db = next(get_db())
    seed(db)
    db.close()


def user_from_token(token: str, db: Session) -> User:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        user = db.get(User, payload["sub"])
    except Exception:
        user = None
    if not user:
        raise HTTPException(401, "Invalid or expired authentication token")
    return user


def require_officer(authorization: str | None = Header(default=None), db: Session = Depends(get_db)) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Officer authentication required")
    user = user_from_token(authorization[7:], db)
    if user.role != Role.OFFICER.value:
        raise HTTPException(403, "Officer role required")
    return user


@app.get("/api/v1/health")
def health():
    return {"ok": True, "service": "CivicSaathi API", "ai_provider": settings.ai_provider}


@app.get("/api/v1/public/stats")
def public_stats(db: Session = Depends(get_db)):
    rows = db.scalars(select(Complaint)).all()
    resolved = sum(c.status in ("RESOLVED", "CLOSED") for c in rows)
    in_progress = sum(c.status == "IN_PROGRESS" for c in rows)
    pending = sum(c.status in ("SUBMITTED", "ASSIGNED", "REOPENED") for c in rows)
    locations = {c.location_text for c in rows if c.location_text}
    return {
        "total": len(rows),
        "pending": pending,
        "in_progress": in_progress,
        "resolved": resolved,
        "communities_served": max(1, len(locations)),
    }


@app.post("/api/v1/auth/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    if body.password != settings.officer_password:
        raise HTTPException(401, "Invalid credentials")
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user:
        raise HTTPException(401, "Invalid credentials")
    token = jwt.encode(
        {"sub": user.id, "role": user.role, "exp": datetime.now(timezone.utc) + timedelta(hours=8)},
        settings.jwt_secret,
        algorithm="HS256",
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user.id, "name": user.display_name, "role": user.role},
    }


@app.post("/api/v1/speech/transcribe", status_code=501)
def transcribe():
    return {
        "detail": "Server transcription is not configured. Use browser speech recognition or submit text."
    }


@app.post("/api/v1/complaints/analyze", response_model=AnalyzeResponse)
def complaint_analyze(body: AnalyzeRequest, db: Session = Depends(get_db)):
    result = analyze(body)
    conversation = Conversation(
        original_text=body.text,
        combined_text=body.text,
        language=body.language_hint,
        supplied_location=body.location.text,
        analysis_json=result.model_dump_json(),
        complete=not result.missing_fields,
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    return {"conversation_id": conversation.id, "analysis": result}


@app.post("/api/v1/complaints/follow-up", response_model=AnalyzeResponse)
def follow_up(body: FollowUpRequest, db: Session = Depends(get_db)):
    c = db.get(Conversation, body.conversation_id)
    if not c:
        raise HTTPException(404, "Conversation not found")
    req = AnalyzeRequest(text=c.combined_text, language_hint=c.language, location={"text": body.answer})
    result = analyze(req)
    c.combined_text = f"{c.combined_text}\nFollow-up location: {body.answer}"
    c.supplied_location = body.answer
    c.analysis_json = result.model_dump_json()
    c.complete = not result.missing_fields
    db.commit()
    return {"conversation_id": c.id, "analysis": result}


@app.post("/api/v1/complaints/confirm", status_code=201)
def confirm(body: ConfirmRequest, db: Session = Depends(get_db)):
    if not body.confirmed:
        raise HTTPException(400, "Confirmation is required before registration")
    conversation = db.get(Conversation, body.conversation_id)
    if not conversation:
        raise HTTPException(404, "Conversation not found")
    result = Analysis.model_validate_json(conversation.analysis_json)
    if result.missing_fields:
        raise HTTPException(
            422,
            {
                "detail": "Required information is missing",
                "missing_fields": result.missing_fields,
                "follow_up_question": result.follow_up_question,
            },
        )
    citizen = db.get(User, body.citizen_id) if body.citizen_id else None
    group, similarity = find_duplicate(db, result)
    complaint = Complaint(
        public_id=next_public_id(db, "CIV"),
        citizen_id=citizen.id if citizen and citizen.role == "CITIZEN" else None,
        category=result.category.value,
        description=result.description,
        original_statement=conversation.original_text,
        language=result.language,
        location_text=result.location.text,
        latitude=result.location.latitude,
        longitude=result.location.longitude,
        duration=result.duration,
        severity=result.severity,
        priority=result.priority.value,
        priority_reason=result.priority_reason,
        department_code=result.department_code,
        status="SUBMITTED",
        issue_group_id=group.id if group else None,
    )
    db.add(complaint)
    db.flush()
    db.add(
        StatusHistory(
            complaint_id=complaint.id,
            status="SUBMITTED",
            note="Complaint registered after citizen confirmation.",
            changed_by=citizen.id if citizen else None,
        )
    )
    db.commit()
    db.refresh(complaint)
    return {
        "complaint": serialize_complaint(complaint, db),
        "duplicate": {
            "group_id": group.public_id if group else None,
            "similarity_score": round(similarity or 0, 2),
            "reason": "Same category and similar location/text" if group else "No likely duplicate found",
        },
    }


@app.get("/api/v1/complaints/recent")
def recent_complaints(limit: int = Query(default=6, ge=1, le=20), db: Session = Depends(get_db)):
    rows = db.scalars(select(Complaint).order_by(Complaint.created_at.desc()).limit(limit)).all()
    return {
        "items": [
            {
                "id": c.public_id,
                "category": c.category,
                "status": c.status,
                "priority": c.priority,
                "location": c.location_text,
            }
            for c in rows
        ]
    }


def get_complaint(public_id: str, db: Session) -> Complaint:
    c = db.scalar(select(Complaint).where(Complaint.public_id == public_id.upper()))
    if not c:
        raise HTTPException(404, "Complaint not found")
    return c


@app.get("/api/v1/complaints/{complaint_id}")
def track(complaint_id: str, db: Session = Depends(get_db)):
    return serialize_complaint(get_complaint(complaint_id, db), db)


@app.get("/api/v1/complaints/{complaint_id}/timeline")
def timeline(complaint_id: str, db: Session = Depends(get_db)):
    c = get_complaint(complaint_id, db)
    rows = db.scalars(
        select(StatusHistory).where(StatusHistory.complaint_id == c.id).order_by(StatusHistory.created_at)
    ).all()
    return {
        "complaint_id": c.public_id,
        "timeline": [{"status": r.status, "note": r.note, "at": r.created_at} for r in rows],
    }


@app.post("/api/v1/complaints/{complaint_id}/verification")
def verify(complaint_id: str, body: CitizenVerification, db: Session = Depends(get_db)):
    c = get_complaint(complaint_id, db)
    c.status = "CLOSED" if body.fixed else "REOPENED"
    db.add(
        StatusHistory(
            complaint_id=c.id,
            status=c.status,
            note=body.note or ("Citizen confirmed resolution." if body.fixed else "Citizen reported issue remains unresolved."),
        )
    )
    db.commit()
    return serialize_complaint(c, db)


@app.get("/api/v1/citizens/{citizen_id}/complaints")
def history(citizen_id: str, db: Session = Depends(get_db)):
    return {
        "items": [
            serialize_complaint(c, db)
            for c in db.scalars(
                select(Complaint).where(Complaint.citizen_id == citizen_id).order_by(Complaint.created_at.desc())
            ).all()
        ]
    }


@app.get("/api/v1/admin/dashboard")
def dashboard(_: User = Depends(require_officer), db: Session = Depends(get_db)):
    rows = db.scalars(select(Complaint)).all()
    counts = {
        s: sum(c.status == s for c in rows)
        for s in ["SUBMITTED", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "REOPENED", "CLOSED"]
    }
    return {
        "total": len(rows),
        "by_status": counts,
        "by_category": {k: sum(c.category == k for c in rows) for k in {c.category for c in rows}},
        "by_priority": {k: sum(c.priority == k for c in rows) for k in {c.priority for c in rows}},
    }


@app.get("/api/v1/admin/complaints")
def admin_list(
    status_filter: str | None = Query(default=None, alias="status"),
    category: str | None = None,
    priority: str | None = None,
    search: str | None = None,
    _: User = Depends(require_officer),
    db: Session = Depends(get_db),
):
    q = select(Complaint).order_by(Complaint.created_at.desc())
    if status_filter:
        q = q.where(Complaint.status == status_filter)
    if category:
        q = q.where(Complaint.category == category)
    if priority:
        q = q.where(Complaint.priority == priority)
    if search:
        q = q.where(Complaint.public_id.contains(search.upper()))
    return {"items": [serialize_complaint(c, db) for c in db.scalars(q).all()]}


@app.get("/api/v1/admin/issue-groups")
def groups(_: User = Depends(require_officer), db: Session = Depends(get_db)):
    result = []
    for g in db.scalars(select(IssueGroup)).all():
        linked = db.scalars(select(Complaint).where(Complaint.issue_group_id == g.id)).all()
        result.append({
            "id": g.public_id,
            "category": g.category,
            "title": g.title,
            "location": linked[0].location_text if linked else "Municipal Zone",
            "complaint_count": len(linked),
            "complaint_ids": [c.public_id for c in linked],
            "latitude": g.latitude or 17.4126,
            "longitude": g.longitude or 78.4482,
            "created_at": g.created_at,
        })
    return {"items": result}


@app.patch("/api/v1/admin/complaints/{complaint_id}/status")
def update_status(
    complaint_id: str,
    body: StatusUpdate,
    officer: User = Depends(require_officer),
    db: Session = Depends(get_db),
):
    c = get_complaint(complaint_id, db)
    c.status = body.status.value
    if body.department_code:
        c.department_code = body.department_code
    db.add(StatusHistory(complaint_id=c.id, status=c.status, note=body.note, changed_by=officer.id))
    db.commit()
    return serialize_complaint(c, db)


@app.post("/api/v1/admin/complaints/{complaint_id}/resolution")
def resolve(
    complaint_id: str,
    body: ResolutionRequest,
    officer: User = Depends(require_officer),
    db: Session = Depends(get_db),
):
    c = get_complaint(complaint_id, db)
    c.status = "RESOLVED"
    c.resolution_note = body.note
    c.resolution_evidence_url = body.evidence_url
    db.add(StatusHistory(complaint_id=c.id, status="RESOLVED", note=body.note, changed_by=officer.id))
    db.commit()
    return serialize_complaint(c, db)
