"""Shared test setup.

The environment is configured BEFORE any app module is imported, because
core.configs builds its Settings object (and core.database its engine) at
import time. The test database is a throwaway file in a temp folder, so the
real backend/datavo.db is never touched.
"""
import os
import tempfile

from cryptography.fernet import Fernet

_TMP_DIR = tempfile.mkdtemp(prefix="datavo-tests-")

os.environ["SECRET_KEY"] = "test-secret-key-not-for-production"
os.environ["ALGORITHM"] = "HS256"
os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"] = "30"
os.environ["BASE_URL"] = "https://example.invalid/openai/"
os.environ["FERNET_KEY"] = Fernet.generate_key().decode()
os.environ["DATAVO_DB_PATH"] = os.path.join(_TMP_DIR, "test.db")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from core import security  # noqa: E402
from core.database import Base, SessionLocal, engine  # noqa: E402
from main import app  # noqa: E402  (imports every model, so Base knows all tables)


@pytest.fixture(autouse=True)
def fresh_database():
    """Every test starts with empty tables."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def db():
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def gemini_key_is_valid(monkeypatch):
    """Pretend Google accepts any key, so tests never hit the network."""
    monkeypatch.setattr(security, "validate_gemini_key", lambda key: True)


@pytest.fixture
def gemini_key_is_invalid(monkeypatch):
    monkeypatch.setattr(security, "validate_gemini_key", lambda key: False)


USER_PAYLOAD = {
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "correct horse battery staple",
    "gemini_api_key": "fake-gemini-key-123",
}


@pytest.fixture
def user_payload():
    return dict(USER_PAYLOAD)


@pytest.fixture
def auth_headers(client, gemini_key_is_valid, user_payload):
    """Register a user, log in, and return ready-to-use Authorization headers."""
    client.post("/auth/register/", json=user_payload)
    response = client.post(
        "/auth/login/",
        json={"email": user_payload["email"], "password": user_payload["password"]},
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}
