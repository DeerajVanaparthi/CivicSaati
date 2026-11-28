# CivicSaathi API Contract

Base URL during local development: `http://localhost:8000/api/v1`. FastAPI also publishes interactive Swagger documentation at `http://localhost:8000/docs`.

All responses are JSON. Categories, priorities, and statuses use stable uppercase values such as `ROAD_DAMAGE`, `HIGH`, and `IN_PROGRESS`; the frontend maps these to localized display labels.

## Authentication

Seeded accounts are configured via `backend/.env`:

| Role | Email |
| --- | --- |
| Citizen | `citizen@civicsaathi.in` |
| Officer | `officer@civicsaathi.gov.in` |

`POST /auth/login` accepts `{"email":"officer@civicsaathi.gov.in","password":"<OFFICER_PASSWORD>"}` and returns `access_token`. Send it as `Authorization: Bearer <token>` for every `/admin/*` request.

## Public & Citizen Workflow

### Public ledger summary
- `GET /public/stats` returns `{ total, pending, in_progress, resolved, communities_served }`.
- `GET /complaints/recent?limit=6` returns recent complaint reference IDs and metadata.

### Analyze a statement
`POST /complaints/analyze`

```json
{
  "text": "A pothole near City School has been dangerous for two weeks.",
  "language_hint": "en",
  "location": { "text": null, "latitude": null, "longitude": null }
}
```

Returns `conversation_id` and structured `analysis`. If `analysis.missing_fields` is non-empty, display `follow_up_question` before allowing confirmation.

### Submit a follow-up answer
`POST /complaints/follow-up`

```json
{
  "conversation_id": "<uuid>",
  "answer": "City School main gate, Ward 12"
}
```

### Confirm and register
`POST /complaints/confirm`

```json
{
  "conversation_id": "<uuid>",
  "confirmed": true,
  "citizen_id": "<optional citizen uuid>"
}
```

Returns `201` with `complaint` (including `CIV-YYYY-NNNNN` public ID) and duplicate-cluster metadata.

### Track and verify
- `GET /complaints/{complaint_id}` returns the full complaint record and `timeline`.
- `GET /complaints/{complaint_id}/timeline` returns audit status events.
- `POST /complaints/{complaint_id}/verification` accepts `{"fixed": true, "note": "Issue is fixed"}`.
- `GET /citizens/{citizen_id}/complaints` returns complaints submitted by that citizen.

## Officer Workflow (`/admin/*`)

Requires `Authorization: Bearer <token>` with `OFFICER` role:

- `GET /admin/dashboard`
- `GET /admin/complaints?status=SUBMITTED&category=ROAD_DAMAGE&priority=HIGH&search=CIV-2026`
- `GET /admin/issue-groups`
- `PATCH /admin/complaints/{complaint_id}/status` with `{"status": "IN_PROGRESS", "note": "Crew assigned.", "department_code": "ROADS"}`
- `POST /admin/complaints/{complaint_id}/resolution` with `{"note": "Pothole patched.", "evidence_url": "https://..."}`
