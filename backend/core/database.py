import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .configs import BASE_DIR


# Defaults to backend/datavo.db. Docker and the test suite set DATAVO_DB_PATH
# so the database lives on a volume / in a temp folder instead.
DATABASE_PATH = Path(os.getenv("DATAVO_DB_PATH") or BASE_DIR / "datavo.db")

SQLALCHEMY_DATABASE_URL = f"sqlite:///{DATABASE_PATH}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
