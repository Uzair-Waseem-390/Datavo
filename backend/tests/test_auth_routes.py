from core import security
from models.user import User


class TestRegister:
    def test_register_creates_a_user(self, client, gemini_key_is_valid, user_payload):
        response = client.post("/auth/register/", json=user_payload)

        assert response.status_code == 201
        body = response.json()
        assert body["email"] == user_payload["email"]
        assert body["full_name"] == user_payload["full_name"]

    def test_response_never_leaks_secrets(self, client, gemini_key_is_valid, user_payload):
        body = client.post("/auth/register/", json=user_payload).json()

        assert "password" not in body
        assert "password_hash" not in body
        assert "gemini_api_key" not in body

    def test_password_and_api_key_are_stored_protected(
        self, client, db, gemini_key_is_valid, user_payload
    ):
        client.post("/auth/register/", json=user_payload)
        stored = db.query(User).filter(User.email == user_payload["email"]).one()

        assert stored.password_hash != user_payload["password"]
        assert security.verify_password(user_payload["password"], stored.password_hash)
        assert stored.gemini_api_key != user_payload["gemini_api_key"]
        assert security.decrypt_api_key(stored.gemini_api_key) == user_payload["gemini_api_key"]

    def test_duplicate_email_is_rejected(self, client, gemini_key_is_valid, user_payload):
        client.post("/auth/register/", json=user_payload)
        response = client.post("/auth/register/", json=user_payload)

        assert response.status_code == 400
        assert "already exists" in response.json()["detail"]

    def test_invalid_gemini_key_blocks_registration(
        self, client, db, gemini_key_is_invalid, user_payload
    ):
        response = client.post("/auth/register/", json=user_payload)

        assert response.status_code == 400
        assert db.query(User).count() == 0

    def test_malformed_email_is_a_validation_error(
        self, client, gemini_key_is_valid, user_payload
    ):
        user_payload["email"] = "not-an-email"
        assert client.post("/auth/register/", json=user_payload).status_code == 422

    def test_missing_fields_are_a_validation_error(self, client):
        assert client.post("/auth/register/", json={"email": "a@b.com"}).status_code == 422


class TestLogin:
    def test_login_returns_a_bearer_token(self, client, gemini_key_is_valid, user_payload):
        client.post("/auth/register/", json=user_payload)
        response = client.post(
            "/auth/login/",
            json={"email": user_payload["email"], "password": user_payload["password"]},
        )

        assert response.status_code == 200
        body = response.json()
        assert body["token_type"] == "bearer"
        assert body["access_token"]

    def test_wrong_password_is_rejected(self, client, gemini_key_is_valid, user_payload):
        client.post("/auth/register/", json=user_payload)
        response = client.post(
            "/auth/login/",
            json={"email": user_payload["email"], "password": "wrong"},
        )

        assert response.status_code == 401

    def test_unknown_email_gets_the_same_error_as_a_wrong_password(self, client):
        """Same message for both, so the endpoint can't be used to discover accounts."""
        response = client.post(
            "/auth/login/", json={"email": "nobody@example.com", "password": "x"}
        )

        assert response.status_code == 401
        assert response.json()["detail"] == "Invalid Credentials"


class TestCurrentUser:
    def test_me_returns_the_logged_in_user(self, client, auth_headers, user_payload):
        response = client.get("/auth/me/", headers=auth_headers)

        assert response.status_code == 200
        assert response.json()["email"] == user_payload["email"]

    def test_me_requires_a_token(self, client):
        assert client.get("/auth/me/").status_code == 401

    def test_header_must_use_the_bearer_prefix(self, client, auth_headers):
        raw_token = auth_headers["Authorization"].split(" ")[1]
        response = client.get("/auth/me/", headers={"Authorization": raw_token})

        assert response.status_code == 401

    def test_garbage_token_is_rejected(self, client):
        response = client.get("/auth/me/", headers={"Authorization": "Bearer not.a.token"})

        assert response.status_code == 401

    def test_token_for_a_deleted_user_is_rejected(self, client, db, auth_headers):
        db.query(User).delete()
        db.commit()

        assert client.get("/auth/me/", headers=auth_headers).status_code == 401


class TestUpdateApiKey:
    def test_requires_authentication(self, client):
        response = client.put("/auth/update-api-key/", json={"gemini_api_key": "new"})

        assert response.status_code == 401

    def test_updates_and_encrypts_the_new_key(self, client, db, auth_headers, user_payload):
        response = client.put(
            "/auth/update-api-key/",
            json={"gemini_api_key": "brand-new-key"},
            headers=auth_headers,
        )

        assert response.status_code == 200
        db.expire_all()
        stored = db.query(User).filter(User.email == user_payload["email"]).one()
        assert stored.gemini_api_key != "brand-new-key"
        assert security.decrypt_api_key(stored.gemini_api_key) == "brand-new-key"

    def test_rejects_a_key_google_does_not_accept(
        self, client, auth_headers, monkeypatch
    ):
        monkeypatch.setattr(security, "validate_gemini_key", lambda key: False)
        response = client.put(
            "/auth/update-api-key/",
            json={"gemini_api_key": "bad-key"},
            headers=auth_headers,
        )

        assert response.status_code == 400

    def test_rejects_an_empty_key(self, client, auth_headers):
        response = client.put(
            "/auth/update-api-key/", json={"gemini_api_key": ""}, headers=auth_headers
        )

        assert response.status_code == 400


class TestValidateKeyEndpoint:
    def test_reports_valid(self, client, gemini_key_is_valid):
        response = client.post("/auth/validate-gemini-key/", json={"gemini_api_key": "k"})

        assert response.json() == {"valid": True}

    def test_reports_invalid(self, client, gemini_key_is_invalid):
        response = client.post("/auth/validate-gemini-key/", json={"gemini_api_key": "k"})

        assert response.json() == {"valid": False}

    def test_requires_a_key(self, client):
        assert client.post("/auth/validate-gemini-key/", json={}).status_code == 400
