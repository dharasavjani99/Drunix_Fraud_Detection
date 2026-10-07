from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, require_admin
from app.database.database import get_db
from app.models.user import User
from app.services import analytics_service as svc

router = APIRouter(tags=["analytics"])


@router.get("/analytics/overview")
def overview(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.overview(db, user)


@router.get("/analytics/risk-distribution")
def distribution(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.risk_distribution(db, user)


@router.get("/analytics/transactions")
def volume(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.transaction_volume(db, user)


@router.get("/analytics/fraud-trends")
def trends(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.fraud_trends(db, user)


@router.get("/admin/overview")
def admin(db: Session = Depends(get_db), admin_user: User = Depends(require_admin)):
    return {**svc.overview(db, admin_user), **svc.admin_overview(db)}
