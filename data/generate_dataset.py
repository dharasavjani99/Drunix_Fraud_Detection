import argparse
from pathlib import Path

import numpy as np
import pandas as pd


def generate(n: int, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    fraud = rng.random(n) < 0.08
    df = pd.DataFrame({
        "transaction_id": [f"TXN{i:08d}" for i in range(n)],
        "amount": np.where(fraud, rng.lognormal(10.5, 0.8, n), rng.lognormal(6.5, 1.0, n)).round(2),
        "transaction_type": rng.choice(["P2P", "P2M", "BILL", "COLLECT"], n),
        "hour": np.where(fraud, rng.choice([0, 1, 2, 3, 4, 23, 14, 18], n), rng.integers(7, 23, n)),
        "location_change": rng.random(n) < np.where(fraud, 0.65, 0.05),
        "device_change": rng.random(n) < np.where(fraud, 0.55, 0.04),
        "new_beneficiary": rng.random(n) < np.where(fraud, 0.85, 0.12),
        "transaction_frequency": np.where(fraud, rng.integers(3, 12, n), rng.integers(0, 4, n)),
        "previous_transaction_count": np.where(fraud, rng.integers(0, 15, n), rng.integers(5, 400, n)),
        "failed_attempts": np.where(fraud, rng.integers(0, 5, n), rng.integers(0, 2, n)),
        "account_age": np.where(fraud, rng.integers(1, 120, n), rng.integers(30, 3000, n)),
        "is_fraud": fraud.astype(int),
    })
    for c in ("location_change", "device_change", "new_beneficiary"):
        df[c] = df[c].astype(int)
    return df


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--rows", type=int, default=20000)
    args = p.parse_args()
    out = Path(__file__).parent / "raw" / "transactions.csv"
    out.parent.mkdir(parents=True, exist_ok=True)
    generate(args.rows).to_csv(out, index=False)
    print(f"Wrote {args.rows} rows to {out}")
