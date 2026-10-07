import random
import uuid
from datetime import datetime, timedelta

from app.database.database import Base, SessionLocal, engine
from app.models import fraud_alert, risk_analysis, transaction, user  # noqa: F401
from app.models.fraud_alert import FraudAlert
from app.models.risk_analysis import RiskAnalysis
from app.models.transaction import Transaction
from app.models.user import User
from app.services.fraud_service import STATUS
from app.services.risk_service import score_transaction
from app.utils.security import hash_password

CITIES = ["Ahmedabad", "Mumbai", "Delhi", "Bengaluru", "Pune"]
RECEIVERS = ["grocer@upi", "ravi@upi", "electricity@bill", "cafe@upi", "unknown123@upi", "quickloan@upi"]


def features(profile: str) -> dict:
    if profile == "legit":
        return dict(amount=random.uniform(50, 3000), hour=random.randint(8, 22), transaction_frequency=random.randint(0, 2),
                    new_beneficiary=random.random() < 0.08, location_change=False, device_change=False,
                    failed_attempts=0, account_age=random.randint(200, 2000))
    if profile == "medium":
        return dict(amount=random.uniform(8000, 25000), hour=random.randint(0, 23), transaction_frequency=random.randint(2, 4),
                    new_beneficiary=True, location_change=random.random() < 0.4, device_change=False,
                    failed_attempts=random.randint(0, 2), account_age=random.randint(60, 500))
    return dict(amount=random.uniform(60000, 250000), hour=random.randint(0, 4), transaction_frequency=random.randint(5, 10),
                new_beneficiary=True, location_change=True, device_change=random.random() < 0.8,
                failed_attempts=random.randint(1, 4), account_age=random.randint(3, 80))


def run(n: int = 200):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    if db.query(User).count():
        print("Database already seeded; skipping.")
        return
    admin = User(name="Admin", email="admin@drunix.test", password_hash=hash_password("Admin@12345"), role="admin")
    users = [User(name=f"Demo User {i}", email=f"user{i}@drunix.test", password_hash=hash_password("User@12345"))
             for i in range(1, 6)]
    db.add_all([admin, *users])
    db.flush()

    for _ in range(n):
        profile = random.choices(["legit", "medium", "risky"], weights=[70, 18, 12])[0]
        f = features(profile)
        f["avg_amount"] = 1500
        f["previous_transaction_count"] = random.randint(5, 400) if profile == "legit" else random.randint(0, 30)
        res = score_transaction(f)
        u = random.choice(users)
        t = Transaction(
            user_id=u.id, transaction_id="TXN" + uuid.uuid4().hex[:12].upper(), amount=round(f["amount"], 2),
            transaction_type=random.choice(["P2P", "P2M", "BILL", "COLLECT"]), sender=u.email,
            receiver=random.choice(RECEIVERS), device_id=f"DEV{random.randint(1, 9)}",
            location=random.choice(CITIES), status=STATUS[res["decision"]],
            timestamp=datetime.utcnow() - timedelta(days=random.randint(0, 29), hours=random.randint(0, 23)),
        )
        db.add(t)
        db.flush()
        db.add(RiskAnalysis(transaction_id=t.id, risk_score=res["risk_score"], risk_level=res["risk_level"],
                            decision=res["decision"], model_version=res["model_version"], factors=res["factors"]))
        if res["risk_level"] in ("HIGH", "CRITICAL"):
            db.add(FraudAlert(transaction_id=t.id, alert_type="SUSPICIOUS_TRANSACTION", severity=res["risk_level"],
                              message="; ".join(res["reasons"]), is_resolved=random.random() < 0.3))
    db.commit()
    print(f"Seeded 1 admin, {len(users)} users, {n} transactions.")


if __name__ == "__main__":
    run()
