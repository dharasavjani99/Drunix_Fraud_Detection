from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

RAW_FEATURES = [
    "amount", "hour", "location_change", "device_change", "new_beneficiary",
    "transaction_frequency", "previous_transaction_count", "failed_attempts", "account_age",
]
FEATURES = RAW_FEATURES + ["log_amount", "is_night"]

# Neutral values used when a request omits a field.
DEFAULTS = {
    "amount": 0, "hour": 12, "location_change": 0, "device_change": 0, "new_beneficiary": 0,
    "transaction_frequency": 0, "previous_transaction_count": 50, "failed_attempts": 0, "account_age": 365,
}


def build_frame(rows: list[dict]) -> pd.DataFrame:
    """Turn raw transaction dicts into the model's feature matrix."""
    data = []
    for r in rows:
        rec = {}
        for k in RAW_FEATURES:
            v = r.get(k)
            rec[k] = float(DEFAULTS[k] if v is None else v)
        data.append(rec)
    df = pd.DataFrame(data, columns=RAW_FEATURES)
    df["log_amount"] = np.log1p(df["amount"])
    df["is_night"] = (df["hour"] < 5).astype(float)
    return df[FEATURES]


def load_dataset(path: str | Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    missing = set(RAW_FEATURES + ["is_fraud"]) - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing columns: {sorted(missing)}")
    return df


def split(df: pd.DataFrame, seed: int = 42):
    """Deterministic stratified split shared by train.py and evaluate.py."""
    return train_test_split(df, test_size=0.2, stratify=df["is_fraud"], random_state=seed)
