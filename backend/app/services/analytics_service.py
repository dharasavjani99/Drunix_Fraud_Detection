from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.models.fraud_alert import FraudAlert
from app.models.risk_analysis import RiskAnalysis
from app.models.transaction import Transaction
from app.models.user import User

HIGH = ("HIGH", "CRITICAL")


def _base(db: Session, user: User, *cols):
    q = db.query(*cols).select_from(Transaction).outerjoin(RiskAnalysis)
    return q if user.role == "admin" else q.filter(Transaction.user_id == user.id)


def overview(db: Session, user: User) -> dict:
    total = _base(db, user, func.count(Transaction.id)).scalar() or 0
    analyzed = _base(db, user, func.count(RiskAnalysis.id)).scalar() or 0
    high = _base(db, user, func.count(RiskAnalysis.id)).filter(RiskAnalysis.risk_level.in_(HIGH)).scalar() or 0
    blocked_n, blocked_amt = _base(db, user, func.count(Transaction.id), func.coalesce(func.sum(Transaction.amount), 0)) \
        .filter(RiskAnalysis.decision == "BLOCK").one()
    crit = db.query(func.count(FraudAlert.id)).join(Transaction).filter(
        FraudAlert.severity == "CRITICAL", FraudAlert.is_resolved.is_(False))
    if user.role != "admin":
        crit = crit.filter(Transaction.user_id == user.id)
    return {
        "total_transactions": total, "transactions_analyzed": analyzed, "high_risk_transactions": high,
        "critical_alerts": crit.scalar() or 0, "fraud_prevented_count": blocked_n,
        "fraud_prevented_amount": float(blocked_amt),
        "risk_percentage": round(high / total * 100, 1) if total else 0.0,
    }


def risk_distribution(db: Session, user: User) -> list[dict]:
    rows = _base(db, user, RiskAnalysis.risk_level, func.count(RiskAnalysis.id)) \
        .filter(RiskAnalysis.id.isnot(None)).group_by(RiskAnalysis.risk_level).all()
    counts = {lvl: n for lvl, n in rows}
    return [{"level": l, "count": counts.get(l, 0)} for l in ("LOW", "MEDIUM", "HIGH", "CRITICAL")]


def transaction_volume(db: Session, user: User, days: int = 30) -> list[dict]:
    day = func.date(Transaction.timestamp)
    rows = _base(db, user, day, func.count(Transaction.id), func.coalesce(func.sum(Transaction.amount), 0)) \
        .group_by(day).order_by(day).limit(days).all()
    return [{"date": str(d), "count": c, "amount": float(a)} for d, c, a in rows]


def fraud_trends(db: Session, user: User, days: int = 30) -> list[dict]:
    day = func.date(Transaction.timestamp)
    flagged = func.sum(case((RiskAnalysis.risk_level.in_(HIGH), 1), else_=0))
    rows = _base(db, user, day, func.count(Transaction.id), flagged) \
        .filter(RiskAnalysis.id.isnot(None)).group_by(day).order_by(day).limit(days).all()
    return [{"date": str(d), "total": t, "flagged": int(f or 0)} for d, t, f in rows]


def admin_overview(db: Session) -> dict:
    risky_users = db.query(Transaction.user_id, func.count(RiskAnalysis.id)).join(RiskAnalysis) \
        .filter(RiskAnalysis.risk_level.in_(HIGH), Transaction.user_id.isnot(None)) \
        .group_by(Transaction.user_id).order_by(func.count(RiskAnalysis.id).desc()).limit(10).all()
    names = {u.id: u for u in db.query(User).filter(User.id.in_([r[0] for r in risky_users])).all()}
    return {
        "total_users": db.query(func.count(User.id)).scalar(),
        "high_risk_users": [{"user_id": uid, "name": names[uid].name, "email": names[uid].email, "flagged": n}
                            for uid, n in risky_users],
    }
