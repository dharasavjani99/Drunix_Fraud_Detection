from sqlalchemy.orm import Session

from app.models.fraud_alert import FraudAlert
from app.models.transaction import Transaction
from app.models.user import User


def _out(a: FraudAlert) -> dict:
    return {
        "id": a.id, "transaction_id": a.transaction.transaction_id, "alert_type": a.alert_type,
        "severity": a.severity, "message": a.message, "is_resolved": a.is_resolved,
        "created_at": a.created_at,
    }


def _scoped(db: Session, user: User):
    q = db.query(FraudAlert).join(Transaction)
    return q if user.role == "admin" else q.filter(Transaction.user_id == user.id)


def list_alerts(db: Session, user: User, resolved: bool | None = None):
    q = _scoped(db, user)
    if resolved is not None:
        q = q.filter(FraudAlert.is_resolved == resolved)
    return [_out(a) for a in q.order_by(FraudAlert.created_at.desc()).limit(200).all()]


def set_resolved(db: Session, user: User, alert_id: int, value: bool):
    a = _scoped(db, user).filter(FraudAlert.id == alert_id).first()
    if not a:
        return None
    a.is_resolved = value
    db.commit()
    return _out(a)
