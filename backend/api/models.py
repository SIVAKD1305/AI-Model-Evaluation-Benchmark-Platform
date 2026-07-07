from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import domain
from pydantic import BaseModel
from typing import List

router = APIRouter()

class AIModelResponse(BaseModel):
    id: int
    name: str
    provider: str
    description: str | None

class DatasetResponse(BaseModel):
    id: int
    name: str
    task_type: str
    description: str | None

@router.get("/list", response_model=List[AIModelResponse])
def get_models(db: Session = Depends(get_db)):
    models = db.query(domain.AIModel).all()
    return models

@router.get("/datasets", response_model=List[DatasetResponse])
def get_datasets(db: Session = Depends(get_db)):
    datasets = db.query(domain.Dataset).all()
    return datasets
