# AI Model Evaluation Benchmark Platform

A comprehensive platform to evaluate and compare multiple AI models (OpenAI, Gemini, Claude, Llama, DeepSeek, etc.) on standard datasets across various tasks like Question Answering and Summarization.

## Features
- **Multi-Model Support**: Native integrations for Google Gemini and Groq (Llama 3, Mixtral).
- **Task Evaluation**: Built-in evaluators for Question Answering and Summarization.
- **Metrics Engine**: Computes Exact Match, F1 Score, and ROUGE-L.
- **Modern Dashboard**: Built with React, Tailwind CSS, and Recharts, featuring a premium glassmorphic UI.
- **Report Generation**: Export benchmark results to CSV.

## Architecture
- **Frontend**: React + TypeScript + Vite + TailwindCSS
- **Backend**: FastAPI + SQLAlchemy + SQLite (Development) / PostgreSQL (Production)
- **Data Visualization**: Recharts (Radar and Bar charts)

## Prerequisites
- Node.js (v18+)
- Python (3.10+)

## Quick Start

### 1. Backend Setup
```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# Run migrations and seed database
cd backend
alembic upgrade head
python seed.py
cd ..

# Start the FastAPI server
uvicorn backend.main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. API Keys
To actually run evaluations against real models, you must provide the relevant API keys as environment variables before starting the backend server:
```bash
export GEMINI_API_KEY="your_google_ai_key"
export GROQ_API_KEY="your_groq_key"
```

## Contributing
Please see `CONTRIBUTING.md` (to be added) for more details.

## License
MIT License
