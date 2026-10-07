import uuid
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.fraud_alert import FraudAlert
from app.models.risk_analysis import RiskAnalysis
from app.models.transaction import Transaction
from app.schemas.risk import AnalyzeRequest
from app.services.risk_service import score_transaction

STATUS = {"ALLOW": "APPROVED", "REVIEW": "UNDER_REVIEW", "BLOCK": "BLOCKED"}


def analyze_and_store(db: Session, req: AnalyzeRequest, user_id: int | None = None) -> dict:
    result = score_transaction(req.model_dump())
    txn = Transaction(
        user_id=user_id,
        transaction_id="TXN" + uuid.uuid4().hex[:12].upper(),
        amount=req.amount,
        transaction_type=req.transaction_type,
        sender=req.sender,
        receiver=req.receiver,
        timestamp=datetime.utcnow(),
        device_id=req.device_id,
        location=req.location,
        status=STATUS[result["decision"]],
    )
    db.add(txn)
    db.flush()
    db.add(RiskAnalysis(
        transaction_id=txn.id,
        risk_score=result["risk_score"],
        risk_level=result["risk_level"],
        decision=result["decision"],
        model_version=result["model_version"],
        factors=result["factors"],
    ))
    if result["risk_level"] in ("HIGH", "CRITICAL"):
        db.add(FraudAlert(
            transaction_id=txn.id,
            alert_type="SUSPICIOUS_TRANSACTION",
            severity=result["risk_level"],
            message="; ".join(result["reasons"]) or "High risk score",
        ))
    db.commit()
    return {**result, "transaction_id": txn.transaction_id}


def get_analysis(db: Session, transaction_id: str):
    txn = db.query(Transaction).filter_by(transaction_id=transaction_id).first()
    if not txn or not txn.risk_analysis:
        return None
    ra = txn.risk_analysis
    return {
        "transaction_id": txn.transaction_id,
        "risk_score": ra.risk_score,
        "risk_level": ra.risk_level,
        "decision": ra.decision,
        "reasons": [f["factor"] for f in ra.factors],
        "factors": ra.factors,
        "model_version": ra.model_version,
    }
