"""Rule weights. Each rule returns (points, reason) or None."""


def _amount(f):
    ratio = f["amount"] / max(f.get("avg_amount", 1000), 1)
    if ratio >= 10 or f["amount"] >= 100000:
        return 25, "Amount anomaly"
    if ratio >= 4:
        return 14, "Amount anomaly"


RULES = [
    _amount,
    lambda f: (20, "New beneficiary") if f.get("new_beneficiary") else None,
    lambda f: (20, "High transaction rate") if f.get("transaction_frequency", 0) >= 5
    else ((10, "High transaction rate") if f.get("transaction_frequency", 0) >= 3 else None),
    lambda f: (15, "Unusual location") if f.get("location_change") else None,
    lambda f: (12, "Device change") if f.get("device_change") else None,
    lambda f: (12, "Failed attempts before payment") if f.get("failed_attempts", 0) >= 2 else None,
    lambda f: (8, "Odd-hour transaction") if f.get("hour", 12) < 5 else None,
    lambda f: (8, "Young account") if f.get("account_age", 999) < 30 else None,
]
