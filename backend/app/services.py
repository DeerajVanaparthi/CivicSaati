import re
from datetime import datetime
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from .models import Complaint, Department, IssueGroup, StatusHistory, User
from .schemas import Analysis, AnalyzeRequest, Category, Location, Priority
from .config import get_settings

DEPARTMENTS = {
    Category.ROAD_DAMAGE: ("ROADS", "Municipal Roads & Engineering"),
    Category.STREETLIGHT: ("ELECTRICAL", "Electrical Maintenance"),
    Category.GARBAGE: ("SANITATION", "Sanitation & Solid Waste"),
    Category.DRAINAGE: ("DRAINAGE", "Stormwater & Drainage Dept."),
    Category.WATER_LEAKAGE: ("WATER", "Municipal Water Supply Board"),
    Category.OTHER: ("CIVIC_HELPDESK", "General Civic Helpdesk"),
}

KEYWORDS = {
    Category.STREETLIGHT: ("streetlight", "street light", "lamp", "bulb", "వీధి దీప", "దీపాలు", "स्ट्रीटलाइट", "लाइट"),
    Category.GARBAGE: ("garbage", "trash", "waste", "bin", "చెత్త", "कचरा"),
    Category.DRAINAGE: ("drain", "sewer", "manhole", "waterlogging", "overflow", "డ్రైన", "మురుగు", "नाली", "सीवर"),
    Category.WATER_LEAKAGE: ("water", "leak", "pipe", "tap", "burst", "నీరు", "పైపు", "पानी", "पाइप"),
    Category.ROAD_DAMAGE: ("pothole", "road", "crater", "asphalt", "road damage", "గుంత", "రోడ్డు", "गड्ढ", "सड़क"),
}


def local_analysis(request: AnalyzeRequest) -> Analysis:
    text = request.text.strip()
    lower = text.lower()
    category = next((c for c, words in KEYWORDS.items() if any(w in lower for w in words)), Category.OTHER)
    code, name = DEPARTMENTS[category]
    location = request.location.model_copy()
    if not location.text:
        match = re.search(
            r"(?:near|beside|outside|opposite|at|in)\s+([\w\s,'-]{3,70}?)(?=\s+(?:for|since|last)\b|[.!?]|$)",
            text,
            re.I,
        )
        if match:
            location.text = match.group(1).strip(" ,.-")
            location.landmark = location.text
    duration_match = re.search(
        r"(?:for|since|last)\s+(\d+\s*(?:day|days|week|weeks|month|months)|one week|two weeks|three weeks|few days)",
        lower,
    )
    duration = duration_match.group(1) if duration_match else None
    critical_words = ("live wire", "electrocution", "open manhole", "accident", "immediate danger", "fire")
    high_words = ("flood", "overflow", "burst", "slipping", "dangerous", "risk")
    if any(w in lower for w in critical_words):
        priority, reason, review = Priority.CRITICAL, "Reported wording indicates an immediate safety hazard.", True
    elif any(w in lower for w in high_words):
        priority, reason, review = Priority.HIGH, "Reported wording indicates a significant safety or service disruption.", True
    elif "flicker" in lower or "minor" in lower:
        priority, reason, review = Priority.LOW, "Reported as a routine maintenance issue.", False
    else:
        priority, reason, review = Priority.NORMAL, "Standard municipal service request.", False
    missing = []
    if not location.text and location.latitude is None:
        missing.append("location")
    follow = (
        "Could you tell us the street name or a nearby landmark?"
        if "location" in missing
        else None
    )
    descriptions = {
        Category.ROAD_DAMAGE: "Road damage reported",
        Category.STREETLIGHT: "Streetlight outage or fault reported",
        Category.GARBAGE: "Garbage collection issue reported",
        Category.DRAINAGE: "Drainage or sewer blockage reported",
        Category.WATER_LEAKAGE: "Water pipeline leakage reported",
        Category.OTHER: "Civic maintenance issue reported",
    }
    return Analysis(
        category=category,
        description=descriptions[category],
        language=request.language_hint,
        duration=duration,
        location=location,
        department_code=code,
        department_name=name,
        severity="SEVERE" if priority in (Priority.CRITICAL, Priority.HIGH) else "NORMAL",
        priority=priority,
        priority_reason=reason,
        missing_fields=missing,
        follow_up_question=follow,
        requires_confirmation=True,
        requires_human_review=review,
        provider="local-rules",
        provider_fallback_used=False,
    )


def analyze(request: AnalyzeRequest) -> Analysis:
    """Return validated provider output; falls back safely to local deterministic extraction."""
    settings = get_settings()
    if settings.ai_provider.lower() != "gemini" or not settings.gemini_api_key:
        return local_analysis(request)
    try:
        from google import genai
        client = genai.Client(api_key=settings.gemini_api_key)
        prompt = (
            "Extract only facts stated by the citizen. Never invent a location or duration. "
            "Classify into the supplied schema and use the department mapping implied by the category. "
            f"Citizen text: {request.text}\nLocation supplied separately: {request.location.model_dump_json()}"
        )
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": Analysis.model_json_schema(),
            },
        )
        result = Analysis.model_validate_json(response.text)
        return result.model_copy(update={"provider": "gemini", "provider_fallback_used": False})
    except Exception:
        result = local_analysis(request)
        return result.model_copy(update={"provider": "local-rules", "provider_fallback_used": True})


def serialize_complaint(c: Complaint, db: Session) -> dict:
    dept = db.scalar(select(Department).where(Department.code == c.department_code))
    group = db.get(IssueGroup, c.issue_group_id) if c.issue_group_id else None
    history_rows = db.scalars(
        select(StatusHistory).where(StatusHistory.complaint_id == c.id).order_by(StatusHistory.created_at)
    ).all()
    return {
        "id": c.public_id,
        "category": c.category,
        "description": c.description,
        "original_statement": c.original_statement,
        "language": c.language,
        "location": {
            "text": c.location_text,
            "latitude": c.latitude,
            "longitude": c.longitude,
        },
        "duration": c.duration,
        "severity": c.severity,
        "priority": c.priority,
        "priority_reason": c.priority_reason,
        "department": {
            "code": c.department_code,
            "name": dept.name if dept else c.department_code,
        },
        "status": c.status,
        "issue_group_id": group.public_id if group else None,
        "resolution_note": c.resolution_note,
        "resolution_evidence_url": c.resolution_evidence_url,
        "created_at": c.created_at,
        "updated_at": c.updated_at,
        "timeline": [
            {"status": r.status, "note": r.note, "at": r.created_at}
            for r in history_rows
        ],
    }


def next_public_id(db: Session, prefix: str) -> str:
    count = db.scalar(select(func.count()).select_from(Complaint)) or 0
    return f"{prefix}-{datetime.now().year}-{count + 1:05d}"


def find_duplicate(db: Session, analysis: Analysis) -> tuple[IssueGroup | None, float | None]:
    if not analysis.location.text:
        return None, None
    candidates = db.scalars(select(Complaint).where(Complaint.category == analysis.category.value).limit(100)).all()
    target = set((analysis.description + " " + analysis.location.text).lower().split())
    best, score = None, 0.0
    for c in candidates:
        words = set((c.description + " " + (c.location_text or "")).lower().split())
        s = len(target & words) / max(1, len(target | words))
        if c.location_text and analysis.location.text.lower() in c.location_text.lower():
            s = max(s, 0.82)
        if s > score:
            best, score = c, s
    if best and score >= 0.55:
        if best.issue_group_id:
            return db.get(IssueGroup, best.issue_group_id), score
        group = IssueGroup(
            public_id=f"GRP-{datetime.now().year}-{(db.scalar(select(func.count()).select_from(IssueGroup)) or 0)+1:03d}",
            category=analysis.category.value,
            title=f"Related {analysis.category.value.replace('_', ' ').title()} reports",
            latitude=best.latitude,
            longitude=best.longitude,
        )
        db.add(group)
        db.flush()
        best.issue_group_id = group.id
        return group, score
    return None, None


def seed(db: Session) -> None:
    settings = get_settings()
    if not db.scalar(select(User).limit(1)):
        db.add_all([
            User(email=settings.citizen_email, display_name="Citizen User", role="CITIZEN"),
            User(email=settings.officer_email, display_name="Municipal Officer", role="OFFICER"),
        ])
        db.add_all([Department(code=code, name=name) for code, name in DEPARTMENTS.values()])
        db.commit()
    if not db.scalar(select(Complaint).limit(1)):
        citizen = db.scalar(select(User).where(User.role == "CITIZEN"))
        sample = Complaint(
            public_id=f"CIV-{datetime.now().year}-00001",
            citizen_id=citizen.id if citizen else None,
            category="ROAD_DAMAGE",
            description="Deep pothole near Government School main gate.",
            original_statement="There is a deep pothole outside Government School main gate.",
            language="en",
            location_text="Government School main gate, Ward 12",
            duration="2 weeks",
            severity="SEVERE",
            priority="HIGH",
            priority_reason="Reported wording indicates a road safety hazard.",
            department_code="ROADS",
            status="IN_PROGRESS",
        )
        db.add(sample)
        db.flush()
        db.add(StatusHistory(complaint_id=sample.id, status="SUBMITTED", note="Complaint registered in municipal ledger."))
        db.add(StatusHistory(complaint_id=sample.id, status="IN_PROGRESS", note="Assigned to Municipal Roads & Engineering field crew."))
        db.commit()
