import pytest
from fastapi.testclient import TestClient
from app.config import get_settings
from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def login_officer(client):
    settings = get_settings()
    r = client.post(
        "/api/v1/auth/login",
        json={"email": settings.officer_email, "password": settings.officer_password},
    )
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_local_analysis_and_missing_location(client):
    r = client.post(
        "/api/v1/complaints/analyze",
        json={"text": "There is a pothole here for two weeks.", "language_hint": "en"},
    )
    assert r.status_code == 200
    assert r.json()["analysis"]["category"] == "ROAD_DAMAGE"
    assert "location" in r.json()["analysis"]["missing_fields"]


def test_submission_tracking_and_status_update(client):
    analyzed = client.post(
        "/api/v1/complaints/analyze",
        json={"text": "Streetlight is off near City School for three weeks", "language_hint": "en"},
    ).json()
    created = client.post(
        "/api/v1/complaints/confirm",
        json={"conversation_id": analyzed["conversation_id"], "confirmed": True},
    ).json()
    complaint_id = created["complaint"]["id"]

    tracked = client.get(f"/api/v1/complaints/{complaint_id}")
    assert tracked.status_code == 200 and tracked.json()["status"] == "SUBMITTED"

    recent = client.get("/api/v1/complaints/recent")
    assert recent.status_code == 200 and any(item["id"] == complaint_id for item in recent.json()["items"])

    stats = client.get("/api/v1/public/stats")
    assert stats.status_code == 200 and stats.json()["total"] >= 1

    updated = client.patch(
        f"/api/v1/admin/complaints/{complaint_id}/status",
        headers=login_officer(client),
        json={"status": "IN_PROGRESS", "note": "Crew assigned."},
    )
    assert updated.status_code == 200 and updated.json()["status"] == "IN_PROGRESS"
