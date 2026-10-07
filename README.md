# UPI Fraud Shield: Smart UPI Fraud Prevention & Financial Risk Intelligence Platform

Built for the **DRUNIX Hackathon by NPCI**.

> **Hackathon prototype.** Trained on synthetic data and not intended for real banking or payment decisions.

## Project Overview

Every UPI transaction is scored 0-100 for fraud risk, classified, given a decision, and explained factor by factor. High and critical results raise alerts; users and admins get dashboards, history and analytics.

| Score | Level | Decision |
|---|---|---|
| 0-30 | LOW | ALLOW |
| 31-60 | MEDIUM | REVIEW |
| 61-80 | HIGH | REVIEW |
| 81-100 | CRITICAL | BLOCK |

## Features

- Explainable scoring: per-factor points that add up to the total
- Random Forest model with a transparent rule-based fallback if no model is trained
- Transaction history, alerts (resolve / reopen), analytics (Recharts)
- JWT authentication with `user` and `admin` roles; users see only their own data
- Admin dashboard, seed script, synthetic dataset generator

## Architecture

```text
React (Vite) --Axios/REST--> FastAPI routes -> services -> risk engine (ML or rules)
                                                  |
                                                  +-> SQLAlchemy -> PostgreSQL
```

`route -> fraud_service -> risk_service -> ml.predictor (falls back to utils/risk_rules)`. `risk_service.score_transaction` is the single seam between the API and the model. See `docs/`.

## Technology Stack

React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide | FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2, PostgreSQL 16 | scikit-learn, pandas, joblib | JWT (python-jose), bcrypt | Docker Compose

## Folder Structure

```text
drunix-fraud-platform/
├── backend/app/{api,config,database,ml,models,schemas,services,utils}
├── frontend/src/{components,context,hooks,pages,services,utils}
├── data/    (generate_dataset.py, raw/, processed/)
├── ml/      (train.py, evaluate.py, model/)
├── database/, docs/
└── docker-compose.yml, .env.example
```

## Environment Variables

| File | Variable | Purpose |
|---|---|---|
| `backend/.env` | `DATABASE_URL` | PostgreSQL connection string |
| | `SECRET_KEY` | JWT signing key (use a long random value) |
| | `MODEL_PATH` | Trained model path (default `../ml/model/fraud_model.pkl`) |
| | `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| | `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime (default 120) |
| `frontend/.env` | `VITE_API_URL` | Backend base URL (default `http://localhost:8000/api`) |
| root `.env` | `POSTGRES_PASSWORD`, `SECRET_KEY`, `VITE_API_URL` | Docker Compose |

Never commit real `.env` files.

## Running Without Docker

Requires Python 3.11+, Node 20+, PostgreSQL 14+.

```bash
createdb drunix

cd backend
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                  # edit DATABASE_URL and SECRET_KEY
cd ..

python data/generate_dataset.py --rows 20000          # from repo root, venv active
python ml/train.py
python ml/evaluate.py

cd backend
python -m app.database.seed
uvicorn app.main:app --reload --port 8000

# new terminal
cd frontend && cp .env.example .env && npm install && npm run dev
```

Frontend: http://localhost:5173. API docs: http://localhost:8000/docs.

## Running With Docker

```bash
cp .env.example .env            # set POSTGRES_PASSWORD and SECRET_KEY
docker compose up --build -d

docker compose exec backend python /srv/data/generate_dataset.py --rows 20000
docker compose exec backend python /srv/ml/train.py
docker compose exec backend python -m app.database.seed
docker compose restart backend  # the API caches the model, so restart after training
```

Frontend: http://localhost:5173. API: http://localhost:8000. `VITE_API_URL` is baked in at build time; rebuild the frontend if you change it.

## Database Setup

Tables are created on API startup. `python -m app.database.seed` adds demo users and ~200 transactions across all risk levels, and skips itself if users already exist. There are no migrations yet.

## Dataset Generation

`python data/generate_dataset.py --rows 20000` writes `data/raw/transactions.csv` (about 8% fraud). Synthetic data only.

## ML Model Training

`python ml/train.py` trains a class-weighted Random Forest (80/20 stratified split), prints metrics, and saves `ml/model/fraud_model.pkl`. `python ml/evaluate.py` prints a classification report, confusion matrix and feature importances. Metrics on synthetic data look very high and say nothing about real-world accuracy. Explanations use per-feature occlusion (see `docs/ml.md`).

## API Documentation

See `docs/api.md` and the live docs at `/docs`. All endpoints are under `/api`; except register, login and health they need `Authorization: Bearer <token>`.

## Example API Requests

```bash
TOKEN=$(curl -s -X POST localhost:8000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@drunix.test","password":"Admin@12345"}' \
  | python -c "import sys,json;print(json.load(sys.stdin)['access_token'])")

curl -X POST localhost:8000/api/fraud/analyze \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"amount":150000,"receiver":"x@upi","hour":2,"new_beneficiary":true,
       "location_change":true,"device_change":true,"transaction_frequency":6}'
```

## Demo Credentials (seed data only)

| Role | Email | Password |
|---|---|---|
| Admin | admin@drunix.test | Admin@12345 |
| User | user1@drunix.test | User@12345 |

Change or remove these for anything beyond a local demo.

## Screenshots

_Add screenshots here: dashboard, analyze result, alerts, admin._

## Future Improvements

- Alembic migrations and a fraud-label feedback loop
- Per-user behavioural profiles computed from history
- Gradient boosting with SHAP, drift monitoring
- httpOnly-cookie auth, rate limiting, audit logs
- Tests (pytest, Vitest) and CI

## Hackathon Impact

A payment risk layer that is explainable by design: a reviewer or user can see exactly why a transaction was held or blocked, and the scoring engine can be swapped (rules -> ML -> richer models) without touching the API or UI.

## Disclaimer

Hackathon prototype on synthetic data. Not a production fraud-detection system; do not use for real banking transactions.
