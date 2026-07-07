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
    api_key_env_var: str
    description: str | None

class DatasetResponse(BaseModel):
    id: int
    name: str
    task_type: str
    description: str | None

class AIModelCreate(BaseModel):
    name: str
    provider: str
    api_key_env_var: str
    description: str | None = None

@router.post("/", response_model=AIModelResponse)
def create_model(model: AIModelCreate, db: Session = Depends(get_db)):
    db_model = domain.AIModel(**model.model_dump())
    db.add(db_model)
    db.commit()
    db.refresh(db_model)
    return db_model

@router.get("/list", response_model=List[AIModelResponse])
def get_models(db: Session = Depends(get_db)):
    models = db.query(domain.AIModel).all()
    return models

@router.get("/datasets", response_model=List[DatasetResponse])
def get_datasets(db: Session = Depends(get_db)):
    datasets = db.query(domain.Dataset).all()
    return datasets
