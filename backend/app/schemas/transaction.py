from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel

from app.schemas.risk import Factor


class TransactionOut(BaseModel):
    id: int
    transaction_id: str
    amount: float
    transaction_type: str
    sender: Optional[str]
    receiver: str
    timestamp: datetime
    location: Optional[str]
    device_id: Optional[str]
    status: str
    risk_score: Optional[float] = None
    risk_level: Optional[str] = None
    decision: Optional[str] = None
    factors: List[Factor] = []


class AlertOut(BaseModel):
    id: int
    transaction_id: str
    alert_type: str
    severity: str
    message: str
    is_resolved: bool
    created_at: datetime


class AlertPatch(BaseModel):
    is_resolved: bool
