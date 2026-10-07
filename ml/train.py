import sys
from datetime import datetime
from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score, f1_score, precision_score, recall_score, roc_auc_score

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.ml.preprocessing import FEATURES, RAW_FEATURES, build_frame, load_dataset, split  # noqa: E402

DATA = ROOT / "data" / "raw" / "transactions.csv"
PROCESSED = ROOT / "data" / "processed" / "processed_transactions.csv"
MODEL = ROOT / "ml" / "model" / "fraud_model.pkl"


def main():
    if not DATA.exists():
        sys.exit(f"{DATA} not found. Run: python data/generate_dataset.py")
    df = load_dataset(DATA)
    train, test = split(df)

    X_train = build_frame(train.to_dict("records"))
    clf = RandomForestClassifier(
        n_estimators=200, max_depth=12, min_samples_leaf=3,
        class_weight="balanced", n_jobs=-1, random_state=42,
    ).fit(X_train, train["is_fraud"])

    X_test = build_frame(test.to_dict("records"))
    proba = clf.predict_proba(X_test)[:, 1]
    pred = (proba >= 0.5).astype(int)
    metrics = {
        "precision": float(precision_score(test["is_fraud"], pred)),
        "recall": float(recall_score(test["is_fraud"], pred)),
        "f1": float(f1_score(test["is_fraud"], pred)),
        "roc_auc": float(roc_auc_score(test["is_fraud"], proba)),
        "pr_auc": float(average_precision_score(test["is_fraud"], proba)),
    }

    # "Typical legitimate" values, used by the predictor to explain each score.
    legit = train[train["is_fraud"] == 0]
    baseline = {k: float(legit[k].median()) for k in RAW_FEATURES}

    bundle = {
        "model": clf, "baseline": baseline, "features": FEATURES, "metrics": metrics,
        "version": f"rf-{datetime.utcnow():%Y%m%d}",
    }
    MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, MODEL)

    PROCESSED.parent.mkdir(parents=True, exist_ok=True)
    out = build_frame(df.to_dict("records"))
    out["is_fraud"] = df["is_fraud"].values
    out.to_csv(PROCESSED, index=False)

    print(f"Saved model to {MODEL} (version {bundle['version']})")
    for k, v in metrics.items():
        print(f"  {k:10s} {v:.3f}")


if __name__ == "__main__":
    main()
