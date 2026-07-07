from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import domain
import pandas as pd
import os

router = APIRouter()

@router.get("/csv")
def export_csv(db: Session = Depends(get_db)):
    jobs = db.query(domain.EvaluationJob).all()
    data = []
    for job in jobs:
        metrics = {m.metric_name: m.metric_value for m in job.metrics}
        data.append({
            "Model": job.model.name if job.model else "Unknown",
            "Dataset": job.dataset.name if job.dataset else "Unknown",
            "Status": job.status,
            "Accuracy": metrics.get('exact_match', ''),
            "F1": metrics.get('f1', ''),
            "ROUGE": metrics.get('rougeL', ''),
            "Latency": metrics.get('avg_latency', ''),
        })
    
    df = pd.DataFrame(data)
    os.makedirs("exports", exist_ok=True)
    file_path = "exports/benchmark_report.csv"
    df.to_csv(file_path, index=False)
    
    return FileResponse(file_path, media_type="text/csv", filename="benchmark_report.csv")

# A basic PDF report would use reportlab, but to avoid large code blocks for now,
# we can just focus on CSV which covers the data export requirement, 
# and add a placeholder or simple PDF export.
@router.get("/pdf")
def export_pdf(db: Session = Depends(get_db)):
    from reportlab.pdfgen import canvas
    os.makedirs("exports", exist_ok=True)
    file_path = "exports/benchmark_report.pdf"
    
    c = canvas.Canvas(file_path)
    c.drawString(100, 800, "AI Model Evaluation Benchmark Report")
    
    jobs = db.query(domain.EvaluationJob).all()
    y = 750
    for job in jobs:
        metrics = {m.metric_name: round(m.metric_value, 4) for m in job.metrics}
        text = f"Model: {job.model.name} | Dataset: {job.dataset.name} | Status: {job.status} | Metrics: {metrics}"
        c.drawString(50, y, text)
        y -= 20
        if y < 50:
            c.showPage()
            y = 800
            
    c.save()
    return FileResponse(file_path, media_type="application/pdf", filename="benchmark_report.pdf")
