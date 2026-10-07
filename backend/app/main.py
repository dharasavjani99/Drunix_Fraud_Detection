from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import alerts, analytics, auth, fraud, transactions
from app.config.settings import settings
from app.database.database import Base, engine
from app.models import fraud_alert, risk_analysis, transaction, user  # noqa: F401  (register tables)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="UPI Fraud Prevention Platform (hackathon prototype)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (auth.router, transactions.router, fraud.router, alerts.router, analytics.router):
    app.include_router(r, prefix="/api")


@app.exception_handler(Exception)
async def unhandled(_: Request, __: Exception):
    # Never leak stack traces; details stay in server logs.
    return JSONResponse(status_code=500, content={"success": False, "message": "Unable to process request"})


@app.get("/api/health")
def health():
    return {"status": "ok"}
