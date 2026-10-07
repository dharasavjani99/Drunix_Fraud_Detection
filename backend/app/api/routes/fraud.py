from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.database import get_db
from app.models.user import User
from app.schemas.risk import AnalyzeRequest, RiskResponse
from app.services import fraud_service, transaction_service

router = APIRouter(prefix="/fraud", tags=["fraud"])


@router.post("/analyze", response_model=RiskResponse)
def analyze(req: AnalyzeRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return fraud_service.analyze_and_store(db, req, user_id=user.id)


@router.get("/{transaction_id}", response_model=RiskResponse)
def get_result(transaction_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not transaction_service.get_transaction(db, user, transaction_id):
        raise HTTPException(status_code=404, detail="Analysis not found")
    return fraud_service.get_analysis(db, transaction_id)
