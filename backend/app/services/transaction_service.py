from sqlalchemy.orm import Session, joinedload

from app.models.transaction import Transaction
from app.models.user import User


def to_out(t: Transaction) -> dict:
    ra = t.risk_analysis
    return {
        "id": t.id, "transaction_id": t.transaction_id, "amount": t.amount,
        "transaction_type": t.transaction_type, "sender": t.sender, "receiver": t.receiver,
        "timestamp": t.timestamp, "location": t.location, "device_id": t.device_id,
        "status": t.status,
        "risk_score": ra.risk_score if ra else None,
        "risk_level": ra.risk_level if ra else None,
        "decision": ra.decision if ra else None,
        "factors": ra.factors if ra else [],
    }


def list_transactions(db: Session, user: User, limit: int = 100, offset: int = 0):
    q = db.query(Transaction).options(joinedload(Transaction.risk_analysis))
    if user.role != "admin":
        q = q.filter(Transaction.user_id == user.id)
    rows = q.order_by(Transaction.timestamp.desc()).offset(offset).limit(limit).all()
    return [to_out(t) for t in rows]


def get_transaction(db: Session, user: User, transaction_id: str):
    q = db.query(Transaction).options(joinedload(Transaction.risk_analysis)).filter_by(transaction_id=transaction_id)
    if user.role != "admin":
        q = q.filter(Transaction.user_id == user.id)
    t = q.first()
    return to_out(t) if t else None
