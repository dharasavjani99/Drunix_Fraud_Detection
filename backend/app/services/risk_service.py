from app.ml.predictor import predict as ml_predict
from app.utils.risk_rules import RULES

RULES_VERSION = "rules-v1"


def level_for(score: float) -> str:
    if score <= 30:
        return "LOW"
    if score <= 60:
        return "MEDIUM"
    if score <= 80:
        return "HIGH"
    return "CRITICAL"


def decision_for(level: str) -> str:
    return {"LOW": "ALLOW", "MEDIUM": "REVIEW", "HIGH": "REVIEW", "CRITICAL": "BLOCK"}[level]


def score_transaction(features: dict) -> dict:
    """Trained model if available, otherwise the transparent rule engine. Same output shape either way."""
    ml = ml_predict(features)
    if ml:
        score, factors, version = ml["risk_score"], ml["factors"], ml["model_version"]
    else:
        factors = [{"factor": hit[1], "points": hit[0]} for rule in RULES if (hit := rule(features))]
        score, version = min(sum(f["points"] for f in factors), 100), RULES_VERSION
    level = level_for(score)
    return {
        "risk_score": score,
        "risk_level": level,
        "decision": decision_for(level),
        "reasons": [f["factor"] for f in factors if f["points"] > 0],
        "factors": factors,
        "model_version": version,
    }
