from datetime import datetime
from enum import Enum
from pydantic import BaseModel, Field, field_validator


class Category(str, Enum):
    ROAD_DAMAGE="ROAD_DAMAGE"; STREETLIGHT="STREETLIGHT"; GARBAGE="GARBAGE"; DRAINAGE="DRAINAGE"; WATER_LEAKAGE="WATER_LEAKAGE"; OTHER="OTHER"
class Priority(str, Enum):
    CRITICAL="CRITICAL"; HIGH="HIGH"; NORMAL="NORMAL"; LOW="LOW"
class Status(str, Enum):
    DRAFT="DRAFT"; SUBMITTED="SUBMITTED"; ASSIGNED="ASSIGNED"; IN_PROGRESS="IN_PROGRESS"; RESOLVED="RESOLVED"; REOPENED="REOPENED"; CLOSED="CLOSED"
class Role(str, Enum): CITIZEN="CITIZEN"; OFFICER="OFFICER"

class Location(BaseModel):
    text: str | None = None
    landmark: str | None = None
    area: str | None = None
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

class Analysis(BaseModel):
    category: Category
    description: str = Field(min_length=3, max_length=600)
    language: str
    duration: str | None = None
    location: Location
    department_code: str
    department_name: str
    severity: str
    priority: Priority
    priority_reason: str
    missing_fields: list[str] = []
    follow_up_question: str | None = None
    requires_confirmation: bool = True
    requires_human_review: bool = False
    provider: str
    provider_fallback_used: bool = False

class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=3, max_length=5000)
    language_hint: str = Field(default="en", max_length=12)
    location: Location = Field(default_factory=Location)

class AnalyzeResponse(BaseModel): conversation_id: str; analysis: Analysis
class FollowUpRequest(BaseModel): conversation_id: str; answer: str = Field(min_length=2, max_length=1000)
class ConfirmRequest(BaseModel):
    conversation_id: str
    confirmed: bool
    citizen_id: str | None = None
    photo_reference: str | None = Field(default=None, max_length=500)
class LoginRequest(BaseModel): email: str; password: str = Field(min_length=1)
class StatusUpdate(BaseModel):
    status: Status
    note: str = Field(min_length=2, max_length=2000)
    department_code: str | None = None
class ResolutionRequest(BaseModel):
    note: str = Field(min_length=2, max_length=2000)
    evidence_url: str | None = Field(default=None, max_length=500)
class CitizenVerification(BaseModel): fixed: bool; note: str | None = Field(default=None, max_length=1000)
