from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.database import get_db
from app.models.user import User
from app.schemas.risk import AnalyzeRequest
from app.schemas.transaction import TransactionOut
from app.services import fraud_service, transaction_service

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.post("", response_model=TransactionOut, status_code=201)
def create(req: AnalyzeRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    res = fraud_service.analyze_and_store(db, req, user_id=user.id)
    return transaction_service.get_transaction(db, user, res["transaction_id"])


@router.get("", response_model=List[TransactionOut])
def list_all(limit: int = Query(100, le=500), offset: int = 0,
             db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return transaction_service.list_transactions(db, user, limit, offset)


@router.get("/{transaction_id}", response_model=TransactionOut)
def get_one(transaction_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    t = transaction_service.get_transaction(db, user, transaction_id)
    if not t:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return t
