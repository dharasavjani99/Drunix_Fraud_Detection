from datetime import datetime
from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base


class RiskAnalysis(Base):
    __tablename__ = "risk_analyses"

    id = Column(Integer, primary_key=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"), unique=True)
    risk_score = Column(Float, nullable=False)
    risk_level = Column(String(10), nullable=False)
    decision = Column(String(10), nullable=False)
    model_version = Column(String(30), default="rules-v1")
    factors = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    transaction = relationship("Transaction", back_populates="risk_analysis")
