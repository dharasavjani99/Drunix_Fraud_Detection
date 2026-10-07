# Architecture

## Layers
| Layer | Location | Responsibility |
|---|---|---|
| UI | `frontend/src/pages`, `components` | Rendering only; no scoring logic |
| API client | `frontend/src/services` | The only code that calls the backend |
| Routes | `backend/app/api/routes` | HTTP, validation, auth dependencies |
| Services | `backend/app/services` | Business logic and DB queries |
| Risk engine | `services/risk_service.py`, `app/ml`, `utils/risk_rules.py` | Scoring and explanation |
| Models | `backend/app/models` | SQLAlchemy tables |

## Request flow: POST /api/fraud/analyze
1. `AnalyzeTransaction.jsx` -> `fraudService.analyzeTransaction` (Axios, adds JWT)
2. `routes/fraud.py` validates the body (`AnalyzeRequest`) and resolves the user
3. `fraud_service.analyze_and_store` calls `risk_service.score_transaction`
4. `risk_service` uses `ml.predictor` (Random Forest) or falls back to `utils/risk_rules`
5. The service saves a `Transaction`, a `RiskAnalysis`, and (HIGH/CRITICAL) a `FraudAlert`
6. The response returns to `RiskScoreCard`, which renders score, decision and factors

## Tables
`users` 1-N `transactions` 1-1 `risk_analyses`; `transactions` 1-N `fraud_alerts`.

## Access control
JWT bearer tokens. Users see only their own transactions, alerts and analytics; admins see all and can use `/admin/overview`.

## Replacing the scorer
Change only `risk_service.score_transaction`. Keep the return shape.
