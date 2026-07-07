from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import engine, Base
from backend.models import domain

# Create tables for SQLite if we are running locally without Alembic for now
# Later we will rely entirely on Alembic
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Model Evaluation Benchmark API",
    description="API for benchmarking multiple AI models on various datasets.",
    version="1.0.0"
)

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Model Evaluation Benchmark API"}

from backend.api import evaluations, models, reports
app.include_router(evaluations.router, prefix="/api/evaluations", tags=["evaluations"])
app.include_router(models.router, prefix="/api/models", tags=["models"])
app.include_router(reports.router, prefix="/api/reports", tags=["reports"])
