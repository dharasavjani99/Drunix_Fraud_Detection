from typing import List, Optional
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    amount: float = Field(gt=0)
    receiver: str = Field(min_length=1, max_length=100)
    sender: Optional[str] = "self"
    transaction_type: str = "P2P"
    hour: int = Field(ge=0, le=23)
    location: Optional[str] = None
    device_id: Optional[str] = None
    location_change: bool = False
    device_change: bool = False
    new_beneficiary: bool = False
    previous_transaction_count: int = Field(default=0, ge=0)
    transaction_frequency: int = Field(default=0, ge=0)
    failed_attempts: int = Field(default=0, ge=0)
    account_age: int = Field(default=365, ge=0)
    avg_amount: float = Field(default=1000, gt=0)


class Factor(BaseModel):
    factor: str
    points: int


class RiskResponse(BaseModel):
    transaction_id: str
    risk_score: float
    risk_level: str
    decision: str
    reasons: List[str]
    factors: List[Factor]
    model_version: str
