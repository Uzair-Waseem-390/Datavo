from sqlalchemy import Column, String, DateTime, Integer
from sqlalchemy.orm import relationship
from datetime import datetime
from core.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    gemini_api_key = Column(String, nullable=True)  # Encrypted
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    projects = relationship("Project", back_populates="user", cascade="all, delete-orphan")