from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.database import get_db
from app.models.user import User
from app.schemas.transaction import AlertOut, AlertPatch
from app.services import alert_service

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("", response_model=List[AlertOut])
def list_alerts(resolved: Optional[bool] = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return alert_service.list_alerts(db, user, resolved)


@router.patch("/{alert_id}", response_model=AlertOut)
def patch_alert(alert_id: int, body: AlertPatch, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    a = alert_service.set_resolved(db, user, alert_id, body.is_resolved)
    if not a:
        raise HTTPException(status_code=404, detail="Alert not found")
    return a
