from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import json

from backend.database import get_db
from backend.models import domain
from backend.services.llm_factory import get_llm
from backend.evaluators.evaluator import evaluate_qa, evaluate_summarization

router = APIRouter()

class EvaluationRequest(BaseModel):
    model_name: str
    provider: str
    api_key_env_var: str
    dataset_name: str
    task_type: str
    samples: List[dict] # For simplicity, we accept the data directly for now

class MetricResponse(BaseModel):
    metric_name: str
    metric_value: float

class EvaluationResponse(BaseModel):
    job_id: int
    status: str

@router.post("/run", response_model=EvaluationResponse)
async def run_evaluation(req: EvaluationRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # Get or create model in DB
    db_model = db.query(domain.AIModel).filter(domain.AIModel.name == req.model_name).first()
    if not db_model:
        db_model = domain.AIModel(name=req.model_name, provider=req.provider, api_key_env_var=req.api_key_env_var)
        db.add(db_model)
        db.commit()
        db.refresh(db_model)

    # Get or create dataset in DB
    db_dataset = db.query(domain.Dataset).filter(domain.Dataset.name == req.dataset_name).first()
    if not db_dataset:
        db_dataset = domain.Dataset(name=req.dataset_name, task_type=req.task_type, source="user_provided")
        db.add(db_dataset)
        db.commit()
        db.refresh(db_dataset)

    # Create EvaluationJob
    job = domain.EvaluationJob(model_id=db_model.id, dataset_id=db_dataset.id, status="pending")
    db.add(job)
    db.commit()
    db.refresh(job)

    # Run background task
    background_tasks.add_task(process_evaluation, job.id, req, db_model.id, db_dataset.id)

    return {"job_id": job.id, "status": job.status}

async def process_evaluation(job_id: int, req: EvaluationRequest, model_id: int, dataset_id: int):
    # In a real app, we'd open a new DB session here. For simplicity in background_tasks without a session manager, 
    # we just create one manually.
    db = next(get_db())
    job = db.query(domain.EvaluationJob).filter(domain.EvaluationJob.id == job_id).first()
    if not job: return

    job.status = "running"
    db.commit()

    try:
        llm = get_llm(req.provider, req.model_name, req.api_key_env_var)
        
        if req.task_type == "question-answering":
            results = await evaluate_qa(llm, req.samples)
        elif req.task_type == "summarization":
            results = await evaluate_summarization(llm, req.samples)
        else:
            raise ValueError(f"Unsupported task type: {req.task_type}")

        # Save metrics
        for metric_name, metric_value in results.items():
            if isinstance(metric_value, (int, float)):
                metric = domain.MetricResult(evaluation_id=job.id, metric_name=metric_name, metric_value=float(metric_value))
                db.add(metric)
        
        job.status = "completed"
        import datetime
        job.completed_at = datetime.datetime.now(datetime.timezone.utc)
        db.commit()
    except Exception as e:
        job.status = "failed"
        job.error_message = str(e)
        db.commit()
    finally:
        db.close()

@router.get("/jobs", response_model=List[dict])
def get_jobs(db: Session = Depends(get_db)):
    jobs = db.query(domain.EvaluationJob).all()
    results = []
    for job in jobs:
        metrics = {m.metric_name: m.metric_value for m in job.metrics}
        results.append({
            "id": job.id,
            "model_name": job.model.name if job.model else "Unknown",
            "dataset_name": job.dataset.name if job.dataset else "Unknown",
            "status": job.status,
            "metrics": metrics
        })
    return results
