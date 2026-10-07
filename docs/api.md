# API reference

Base URL `/api`. Bearer token required except register, login and health. Live docs: `/docs`.

## Auth
- `POST /auth/register` `{name, email, password(8-72)}` -> `201 {access_token, token_type, user}`
- `POST /auth/login` `{email, password}` -> `{access_token, token_type, user}`
- `GET /auth/me` -> user

## Fraud
- `POST /fraud/analyze` body: `amount, receiver, hour` (required) plus `sender, transaction_type, location, device_id, location_change, device_change, new_beneficiary, previous_transaction_count, transaction_frequency, failed_attempts, account_age, avg_amount`
  -> `{transaction_id, risk_score, risk_level, decision, reasons[], factors[{factor, points}], model_version}`
- `GET /fraud/{transaction_id}` -> same shape (404 if not found or not yours)

## Transactions
- `POST /transactions` same body as analyze -> transaction with risk fields
- `GET /transactions?limit=&offset=` (limit max 500)
- `GET /transactions/{transaction_id}`

## Alerts
- `GET /alerts?resolved=true|false`
- `PATCH /alerts/{id}` `{is_resolved: bool}`

## Analytics
- `GET /analytics/overview` -> counts, fraud prevented, risk percentage
- `GET /analytics/risk-distribution` -> `[{level, count}]`
- `GET /analytics/transactions` -> `[{date, count, amount}]`
- `GET /analytics/fraud-trends` -> `[{date, total, flagged}]`
- `GET /admin/overview` (admin) -> overview plus `total_users`, `high_risk_users`

## Errors
Validation and auth errors: `{"detail": ...}` (401, 403, 404, 409, 422). Unhandled errors: `500 {"success": false, "message": "Unable to process request"}`.
