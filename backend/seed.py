from backend.database import SessionLocal
from backend.models import domain

def seed_data():
    db = SessionLocal()
    
    if db.query(domain.AIModel).count() == 0:
        models = [
            domain.AIModel(name="gemini-1.5-flash", provider="gemini", api_key_env_var="GEMINI_API_KEY", description="Fast Google Model"),
            domain.AIModel(name="gemini-1.5-pro", provider="gemini", api_key_env_var="GEMINI_API_KEY", description="Powerful Google Model"),
            domain.AIModel(name="llama3-8b-8192", provider="groq", api_key_env_var="GROQ_API_KEY", description="Meta Llama 3 on Groq"),
            domain.AIModel(name="mixtral-8x7b-32768", provider="groq", api_key_env_var="GROQ_API_KEY", description="Mistral on Groq")
        ]
        db.add_all(models)
    
    if db.query(domain.Dataset).count() == 0:
        datasets = [
            domain.Dataset(name="SQuAD (QA)", task_type="question-answering", source="huggingface", description="Stanford Question Answering Dataset"),
            domain.Dataset(name="CNN/DailyMail (Summ)", task_type="summarization", source="huggingface", description="News Summarization")
        ]
        db.add_all(datasets)

    db.commit()
    db.close()

if __name__ == "__main__":
    seed_data()
    print("Database seeded!")
