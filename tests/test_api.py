"""API endpoint integration tests."""

import pytest
from unittest.mock import patch, AsyncMock

from fastapi.testclient import TestClient

from tests.conftest import MockAIProvider, SAMPLE_ANALYSIS


class TestHealthEndpoints:
    """Tests for health and info endpoints."""

    @pytest.fixture
    def client(self):
        # Patch DB session to avoid real database
        with patch("app.dependencies.async_session_factory") as mock_sf:
            mock_session = AsyncMock()
            mock_sf.return_value.__aenter__ = AsyncMock(return_value=mock_session)
            mock_sf.return_value.__aexit__ = AsyncMock(return_value=False)

            from app.main import app
            with TestClient(app) as client:
                yield client

    def test_root_returns_service_info(self, client):
        """GET / should return service information."""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "operational"
        assert "version" in data
        assert "service" in data

    def test_health_endpoint(self, client):
        """GET /health should return healthy status."""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"


class TestAnalysisEndpoints:
    """Tests for individual analysis module endpoints."""

    @pytest.fixture
    def client(self):
        with patch("app.dependencies.async_session_factory") as mock_sf, \
             patch("app.dependencies.get_ai_provider", return_value=MockAIProvider()):
            mock_session = AsyncMock()
            mock_session.commit = AsyncMock()
            mock_session.rollback = AsyncMock()
            mock_sf.return_value.__aenter__ = AsyncMock(return_value=mock_session)
            mock_sf.return_value.__aexit__ = AsyncMock(return_value=False)

            from app.main import app
            with TestClient(app) as client:
                yield client

    def test_executive_summary_endpoint(self, client):
        """POST /executive-summary should return a summary."""
        response = client.post("/executive-summary", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        data = response.json()
        assert "summary" in data
        assert data["apk_name"] == "SBI_Rewards.apk"
        assert data["risk_score"] == 92

    def test_technical_analysis_endpoint(self, client):
        """POST /technical-analysis should return assessment."""
        response = client.post("/technical-analysis", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        assert "assessment" in response.json()

    def test_risk_explanation_endpoint(self, client):
        """POST /risk-explanation should return explanation."""
        response = client.post("/risk-explanation", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        data = response.json()
        assert "explanation" in data
        assert data["risk_score"] == 92

    def test_fraud_impact_endpoint(self, client):
        """POST /fraud-impact should return impact assessment."""
        response = client.post("/fraud-impact", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        assert "impact_assessment" in response.json()

    def test_attack_chain_endpoint(self, client):
        """POST /attack-chain should return text and steps."""
        response = client.post("/attack-chain", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        data = response.json()
        assert "attack_chain_text" in data
        assert "attack_chain_steps" in data

    def test_recommendations_endpoint(self, client):
        """POST /recommendations should return recommendations."""
        response = client.post("/recommendations", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        assert "recommendations_text" in response.json()

    def test_malware_behavior_endpoint(self, client):
        """POST /malware-behavior should return malware behavior summary."""
        response = client.post("/malware-behavior", json=SAMPLE_ANALYSIS)
        assert response.status_code == 200
        assert "summary" in response.json()


class TestValidationErrors:
    """Tests for input validation error handling."""

    @pytest.fixture
    def client(self):
        with patch("app.dependencies.async_session_factory") as mock_sf, \
             patch("app.dependencies.get_ai_provider", return_value=MockAIProvider()):
            mock_session = AsyncMock()
            mock_session.commit = AsyncMock()
            mock_session.rollback = AsyncMock()
            mock_sf.return_value.__aenter__ = AsyncMock(return_value=mock_session)
            mock_sf.return_value.__aexit__ = AsyncMock(return_value=False)

            from app.main import app
            with TestClient(app) as client:
                yield client

    def test_invalid_sha256_returns_422(self, client):
        """Invalid SHA-256 should return 422."""
        data = SAMPLE_ANALYSIS.copy()
        data["sha256"] = "invalid"
        response = client.post("/executive-summary", json=data)
        assert response.status_code == 422

    def test_missing_required_fields_returns_422(self, client):
        """Missing required fields should return 422."""
        response = client.post("/executive-summary", json={"apk_name": "test.apk"})
        assert response.status_code == 422

    def test_invalid_risk_score_returns_422(self, client):
        """Risk score > 100 should return 422."""
        data = SAMPLE_ANALYSIS.copy()
        data["risk_score"] = 150
        response = client.post("/executive-summary", json=data)
        assert response.status_code == 422

    def test_empty_body_returns_422(self, client):
        """Empty request body should return 422."""
        response = client.post("/executive-summary", json={})
        assert response.status_code == 422
