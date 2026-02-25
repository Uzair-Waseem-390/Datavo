from sqlalchemy import Column, String, DateTime, Integer
from sqlalchemy.orm import relationship, Session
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
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


    @classmethod
    def get_by_id(cls, user_id: int, db: Session = None):
        """
        Get user by ID.
        Note: This requires a database session. In ai_main.py, you'll need to pass db session.
        We'll need to modify ai_main.py to accept db session.
        """
        from core.database import SessionLocal
        if not db:
            db = SessionLocal()
        return db.query(cls).filter(cls.user_id == user_id).first()