import sys
from pathlib import Path

import joblib
from sklearn.metrics import classification_report, confusion_matrix

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.ml.preprocessing import build_frame, load_dataset, split  # noqa: E402

MODEL = ROOT / "ml" / "model" / "fraud_model.pkl"
DATA = ROOT / "data" / "raw" / "transactions.csv"


def main():
    if not MODEL.exists():
        sys.exit("No model found. Run: python ml/train.py")
    bundle = joblib.load(MODEL)
    _, test = split(load_dataset(DATA))  # same hold-out split as training
    X = build_frame(test.to_dict("records"))
    pred = (bundle["model"].predict_proba(X)[:, 1] >= 0.5).astype(int)

    print(classification_report(test["is_fraud"], pred, target_names=["legitimate", "fraud"], digits=3))
    tn, fp, fn, tp = confusion_matrix(test["is_fraud"], pred).ravel()
    print(f"Confusion matrix: TN={tn} FP={fp} FN={fn} TP={tp}\n")

    print("Top feature importances:")
    ranked = sorted(zip(bundle["features"], bundle["model"].feature_importances_), key=lambda x: -x[1])
    for name, imp in ranked[:8]:
        print(f"  {name:28s} {imp:.3f}")


if __name__ == "__main__":
    main()
