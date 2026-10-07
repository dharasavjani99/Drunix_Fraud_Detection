# ML component

- **Data:** `data/generate_dataset.py` creates synthetic transactions (~8% fraud).
- **Features:** 9 raw fields plus `log_amount` and `is_night` (`backend/app/ml/preprocessing.py`, shared by training and serving).
- **Model:** class-weighted Random Forest (200 trees, depth 12), 80/20 stratified split.
- **Artifact:** `ml/model/fraud_model.pkl` holds the model, baseline values, metrics and version.
- **Explanation:** per-feature occlusion. Replace one feature with the median legitimate value; the drop in fraud probability is its points. Any remainder is shown as "Combined interaction effects".
- **Fallback:** without a model file, `utils/risk_rules.py` scores with fixed weights.
- **Caveat:** synthetic, easily separable data gives inflated metrics. They do not predict real-world performance.
