from app.ml.model_loader import load_model
from app.ml.preprocessing import RAW_FEATURES, build_frame

LABELS = {
    "amount": "Amount anomaly",
    "hour": "Odd-hour transaction",
    "location_change": "Unusual location",
    "device_change": "Device change",
    "new_beneficiary": "New beneficiary",
    "transaction_frequency": "High transaction rate",
    "previous_transaction_count": "Little transaction history",
    "failed_attempts": "Failed attempts before payment",
    "account_age": "Young account",
}


def predict(features: dict) -> dict | None:
    """Score one transaction with the trained model.

    Per-factor points come from occlusion: each raw feature is replaced by the typical
    legitimate value and the drop in fraud probability is that feature's contribution.
    """
    bundle = load_model()
    if bundle is None:
        return None

    base = bundle["baseline"]
    variants = [features] + [{**features, k: base[k]} for k in RAW_FEATURES]
    probs = bundle["model"].predict_proba(build_frame(variants))[:, 1]

    score = round(float(probs[0]) * 100, 1)
    factors = []
    for k, p in zip(RAW_FEATURES, probs[1:]):
        points = round((probs[0] - p) * 100)
        if points >= 1:
            factors.append({"factor": LABELS[k], "points": int(points)})
    factors.sort(key=lambda f: -f["points"])

    remainder = round(score - sum(f["points"] for f in factors))
    if abs(remainder) >= 1:
        factors.append({"factor": "Combined interaction effects", "points": int(remainder)})

    return {"risk_score": score, "factors": factors, "model_version": bundle["version"]}
