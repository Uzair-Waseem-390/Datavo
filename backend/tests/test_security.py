import pytest
from fastapi import HTTPException
from jose import jwt

from core import security
from core.configs import settings


class TestPasswordHashing:
    def test_hash_is_not_the_plain_password(self):
        hashed = security.hash_password("s3cret-pass")
        assert hashed != "s3cret-pass"
        assert hashed.startswith("$argon2")

    def test_correct_password_verifies(self):
        hashed = security.hash_password("s3cret-pass")
        assert security.verify_password("s3cret-pass", hashed) is True

    def test_wrong_password_is_rejected(self):
        hashed = security.hash_password("s3cret-pass")
        assert security.verify_password("wrong-pass", hashed) is False

    def test_same_password_hashes_differently_each_time(self):
        """Salting: two hashes of one password must not match."""
        assert security.hash_password("same") != security.hash_password("same")


class TestApiKeyEncryption:
    def test_round_trip(self):
        encrypted = security.encrypt_api_key("AIza-my-key")
        assert security.decrypt_api_key(encrypted) == "AIza-my-key"

    def test_ciphertext_hides_the_key(self):
        encrypted = security.encrypt_api_key("AIza-my-key")
        assert "AIza-my-key" not in encrypted


class TestAccessTokens:
    def credentials_error(self):
        return HTTPException(status_code=401, detail="bad credentials")

    def test_token_carries_the_user_id(self):
        token = security.create_access_token({"user_id": 42})
        data = security.verify_access_token(token, self.credentials_error())
        assert data.user_id == 42

    def test_token_has_an_expiry(self):
        token = security.create_access_token({"user_id": 1})
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        assert "exp" in payload

    def test_tampered_token_is_rejected(self):
        token = security.create_access_token({"user_id": 1})
        tampered = token[:-4] + ("AAAA" if not token.endswith("AAAA") else "BBBB")
        with pytest.raises(HTTPException) as error:
            security.verify_access_token(tampered, self.credentials_error())
        assert error.value.status_code == 401

    def test_token_signed_with_another_secret_is_rejected(self):
        forged = jwt.encode({"user_id": 1}, "some-other-secret", algorithm=settings.algorithm)
        with pytest.raises(HTTPException):
            security.verify_access_token(forged, self.credentials_error())

    def test_token_without_user_id_is_rejected(self):
        token = security.create_access_token({"something": "else"})
        with pytest.raises(HTTPException):
            security.verify_access_token(token, self.credentials_error())

    def test_expired_token_is_rejected(self, monkeypatch):
        monkeypatch.setattr(security, "ACCESS_TOKEN_EXPIRE_MINUTES", -1)
        token = security.create_access_token({"user_id": 1})
        with pytest.raises(HTTPException):
            security.verify_access_token(token, self.credentials_error())
