from datetime import datetime
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database.database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    transaction_id = Column(String(40), unique=True, index=True, nullable=False)
    amount = Column(Float, nullable=False)
    transaction_type = Column(String(30), nullable=False)
    sender = Column(String(100))
    receiver = Column(String(100), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    device_id = Column(String(100))
    location = Column(String(100))
    status = Column(String(20), default="PENDING")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="transactions")
    risk_analysis = relationship("RiskAnalysis", back_populates="transaction", uselist=False)
    alerts = relationship("FraudAlert", back_populates="transaction")
