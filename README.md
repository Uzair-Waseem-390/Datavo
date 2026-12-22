# Datavo — AI Database Schema Architect

[![CI](https://github.com/Uzair-Waseem-390/Datavo/actions/workflows/ci.yml/badge.svg)](https://github.com/Uzair-Waseem-390/Datavo/actions/workflows/ci.yml)

Datavo turns a plain-language conversation about your product into a reviewed, versioned database design. An AI assistant interviews you, writes a Software Requirements Specification (SRS), plans the tables, designs each table's columns and relationships, and exports ready-to-run SQL for PostgreSQL, MySQL or SQLite.

**Stack:** FastAPI · SQLAlchemy · SQLite · Pydantic v2 · OpenAI Agents SDK (Gemini through its OpenAI-compatible endpoint) · JWT auth · React (Vite) · Tailwind CSS

---

## How it works

A project moves through phases, and every AI step needs your approval before the next one starts.

```
Elicitation chat ─▶ SRS (section by section) ─▶ Table plan ─▶ Per-table schema ─▶ SQL export
   (requirements)     generate · revise · approve   add/rename/remove   generate · revise · approve   postgres | mysql | sqlite
```

1. **Elicitation.** A chat interviews you about the product and extracts structured requirements. The chat history is saved per project.
2. **SRS.** Each section is generated, can be revised with feedback, and is approved. Every approval creates a version you can open or roll back to.
3. **Table plan.** The AI proposes the tables. You can add, rename or delete tables before approving the plan.
4. **Table schemas.** Columns, types, constraints and relationships are generated one table at a time or all at once, revised on request, then assembled into one schema. Schema versions support rollback.
5. **Export.** The approved schema is rendered to SQL for the dialect you pick and kept in an export history with downloads.

## Design points

- **Validated output.** Every agent has a Pydantic output schema (`AgentOutputSchema`), so the app stores validated JSON, not free text.
- **Phase-specific prompts.** Each phase has its own prompt and output schema, defined in `backend/ai_agent/prompts.py` and selected by `get_phase_config`. This keeps prompts short and reduces token use and hallucination.
- **Model fallback.** `ModelManager` tries `gemini-2.5-flash` first. When a model hits its quota, it is marked unavailable for a cool-down period and the request falls back to `gemini-2.5-flash-lite`.
- **Bring your own key.** Each user adds a Gemini API key, which is validated on entry and stored encrypted (Fernet).
- **Layered backend.** `routes/` (HTTP) → `services/` (business logic) → `models/` (SQLAlchemy). Pydantic request/response models live in `schemas/`.
- **Dialect-aware SQL.** `services/sql_generator.py` maps column types per dialect (PostgreSQL, MySQL, SQLite) and handles foreign keys the way each dialect requires.
- **Passwords and tokens.** Passwords are hashed with Argon2, and sessions use JWT bearer tokens.

## API overview

Interactive docs are at `http://localhost:8000/docs` once the server is running.

| Area | Routes |
|---|---|
| Auth | `POST /auth/register/`, `POST /auth/login/`, `GET /auth/me/`, `POST /auth/validate-gemini-key/`, `PUT /auth/update-api-key/` |
| Projects | `POST /projects/`, `GET /projects/`, `GET/PUT/DELETE /projects/{id}`, `PATCH /projects/{id}/phase` |
| Chat | `GET /projects/{id}/chat/`, `GET …/chat/recent`, `DELETE …/chat/clear` |
| Elicitation | `GET …/elicitation/start`, `POST …/elicitation/message`, `GET …/elicitation/status`, `POST …/elicitation/complete`, `GET …/elicitation/quota` |
| SRS | `POST …/srs/generate-all`, `POST …/srs/generate-section`, `POST …/srs/revise`, `POST …/srs/approve`, `GET …/srs/assemble`, `GET …/srs/versions`, `POST …/srs/versions/rollback/{id}` |
| Schema | `POST …/schema/plan/generate`, `POST …/schema/plan/approve`, `POST …/schema/tables/generate-all`, `PUT …/schema/tables/{name}/revise`, `GET …/schema/assemble`, `GET …/schema/versions` |
| Export | `GET …/export/formats`, `POST …/export/sql`, `GET …/export/download/{filename}`, `GET …/export/history` |

(`…` stands for `/projects/{project_id}`.)

## Getting started

**Prerequisites:** Python 3.14+, [uv](https://docs.astral.sh/uv/), Node.js 18+, and a free [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/Uzair-Waseem-390/Datavo.git
cd Datavo

# 1. Python environment (creates .venv from uv.lock)
uv sync
```

**2. Backend environment.** Create `backend/.env`:

```env
SECRET_KEY=change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
BASE_URL=<OpenAI-compatible endpoint of your LLM provider>
# generate with: python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
FERNET_KEY=<generated key>
```

For Gemini, set `BASE_URL` to Google's OpenAI-compatible endpoint (see the Gemini API docs). Individual users add their own API key inside the app, so no key is needed in `.env`.

**3. Run the backend:**

```bash
cd backend
uv run uvicorn main:app --reload        # http://localhost:8000
```

The app uses a local SQLite file, `backend/datavo.db` (set `DATAVO_DB_PATH` to put it elsewhere). Missing tables are created automatically on startup.

**4. Run the frontend:**

```bash
cd frontend
npm install
npm run dev                              # http://localhost:5173
```

Create `frontend/.env` so the UI can reach the API:

```env
VITE_BACKEND_URL=http://localhost:8000
```

CORS is already configured for `localhost:3000` and `localhost:5173`.

**5. Try it.** Register, paste your Gemini key under settings, create a project and start the elicitation chat.

## Run with Docker

With `backend/.env` created as above:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API and docs: http://localhost:8000/docs

The SQLite database is stored in a named Docker volume (`datavo_data`), so it survives restarts. `backend/.env` is passed to the container at runtime and is never copied into the image.

## Tests

The backend has an automated suite of 86 tests, run on every push by GitHub Actions. It needs no API key, no network and no real database: it uses dummy settings and a temporary SQLite file, and replaces the Gemini key check with a stub.

```bash
uv sync --group dev
uv run pytest
```

| Test module | Covers |
|---|---|
| `test_sql_generator.py` | Type mapping, PostgreSQL / MySQL / SQLite output, and the generated SQLite script executing for real with foreign-key and unique constraints enforced |
| `test_security.py` | Argon2 password hashing, Fernet key encryption, JWT creation, expiry and tamper checks |
| `test_auth_routes.py` | Register, login, `/me`, API-key update: duplicate accounts, bad credentials, secrets never returned or stored in plain text |
| `test_app.py` | App starts, OpenAPI routes exist, project routes require authentication |

## Project structure

```
Datavo/
├── backend/
│   ├── ai_agent/     # model manager + fallback, phase prompts, output agent
│   ├── core/         # settings, database, security (JWT, hashing, encryption)
│   ├── models/       # SQLAlchemy: user, project, chat, srs, schema
│   ├── routes/       # auth, projects, chat, elicitation, srs, schema, export
│   ├── schemas/      # Pydantic request/response models
│   ├── services/     # elicitation, srs, schema, project, export, sql_generator
│   ├── tests/        # pytest suite
│   └── main.py
├── frontend/         # React + Vite + Tailwind
├── .github/workflows/ci.yml
├── docker-compose.yml
└── pyproject.toml    # dependencies (managed with uv)
```

## Notes

- `.env` files and exported SQL (`exports/`, `*.sql`) are git-ignored.
- LLM output is not guaranteed to be correct, which is why each phase ends with an explicit human approval step.
