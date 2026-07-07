import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_get_models():
    response = client.get("/api/models/list")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_evaluations():
    response = client.get("/api/evaluations/jobs")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_reports():
    response = client.get("/api/reports/download")
    # Will likely return 404 or 400 if no data, or a CSV file if there is data.
    # Just asserting it doesn't return 500 error.
    assert response.status_code in [200, 404, 400]
