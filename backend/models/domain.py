from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from backend.database import Base

class AIModel(Base):
    __tablename__ = "models"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    provider = Column(String)  # e.g., 'openai', 'gemini', 'groq', 'huggingface'
    api_key_env_var = Column(String) # which env var to look for, e.g., OPENAI_API_KEY
    description = Column(String, nullable=True)

    evaluations = relationship("EvaluationJob", back_populates="model")

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    task_type = Column(String) # e.g., 'question-answering', 'summarization'
    source = Column(String) # e.g., 'huggingface', 'local'
    description = Column(String, nullable=True)

    evaluations = relationship("EvaluationJob", back_populates="dataset")

class EvaluationJob(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)
    model_id = Column(Integer, ForeignKey("models.id"))
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    status = Column(String, default="pending") # pending, running, completed, failed
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)
    error_message = Column(Text, nullable=True)

    model = relationship("AIModel", back_populates="evaluations")
    dataset = relationship("Dataset", back_populates="evaluations")
    metrics = relationship("MetricResult", back_populates="evaluation", cascade="all, delete-orphan")

class MetricResult(Base):
    __tablename__ = "metrics"

    id = Column(Integer, primary_key=True, index=True)
    evaluation_id = Column(Integer, ForeignKey("evaluations.id"))
    metric_name = Column(String) # e.g., 'accuracy', 'f1', 'latency', 'cost'
    metric_value = Column(Float)
    metadata_json = Column(JSON, nullable=True) # additional details

    evaluation = relationship("EvaluationJob", back_populates="metrics")
