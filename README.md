# 🛡️ GenAI Threat Intelligence & Investigation Report Engine

**AI-powered cybersecurity analyst for Banking Fraud APK Intelligence Platform**

An enterprise-grade backend service that transforms structured APK analysis findings into explainable threat intelligence, risk assessments, attack narratives, investigation reports, and conversational analyst support for banking security teams.

---

## 🏗️ Architecture

```
APK Analysis Engine (External)
        ↓
  Structured Findings JSON
        ↓
┌─────────────────────────────────────────┐
│   GenAI Threat Intelligence Engine      │
│                                         │
│  ┌──────────┐    ┌──────────────────┐   │
│  │ FastAPI   │───→│ Report Service   │   │
│  │ Endpoints │    │  (Orchestrator)  │   │
│  └──────────┘    └──────┬───────────┘   │
│                         │               │
│  ┌──────────┐    ┌──────▼───────────┐   │
│  │ Prompt   │───→│  AI Provider     │   │
│  │ Manager  │    │  (Groq/OpenAI)   │   │
│  └──────────┘    └──────────────────┘   │
│                                         │
│  ┌──────────┐    ┌──────────────────┐   │
│  │ Export   │    │  PostgreSQL      │   │
│  │ Service  │    │  (Reports/Audit) │   │
│  └──────────┘    └──────────────────┘   │
└─────────────────────────────────────────┘
        ↓
  Threat Reports / Attack Chains /
  Recommendations / Risk Explanations
        ↓
    Bank Dashboard
```

---

## ✨ Features

### 9 AI Analysis Modules

| Module | Endpoint | Description |
|--------|----------|-------------|
| **Executive Summary** | `POST /executive-summary` | Non-technical summary for bank executives (150-250 words) |
| **Technical Assessment** | `POST /technical-analysis` | Detailed SOC-level threat analysis |
| **Risk Explanation** | `POST /risk-explanation` | Explainable risk score justification |
| **Fraud Impact** | `POST /fraud-impact` | Banking-specific fraud risk assessment |
| **Attack Chain** | `POST /attack-chain` | Evidence-based attack flow reconstruction |
| **Malware Behavior** | `POST /malware-behavior` | Categorized malware behavior summary |
| **Recommendations** | `POST /recommendations` | Actionable, evidence-tied security recommendations |
| **Full Report** | `POST /generate-report` | Complete investigation report (all modules) |
| **AI Chat** | `POST /chat` | Conversational investigation assistant |

### Export Formats

| Format | Endpoint | Description |
|--------|----------|-------------|
| **PDF** | `GET /report/{id}/pdf` | Professional PDF report download |
| **JSON** | `GET /report/{id}/json` | Structured JSON export |
| **Markdown** | `GET /report/{id}/markdown` | Markdown text export |

### Key Capabilities

- 🧠 **AI Provider Abstraction** — Swap Groq for OpenAI/Anthropic with one config change
- 📊 **Multi-format Export** — PDF, Markdown, JSON
- 🔒 **No Hallucination** — Every statement grounded in provided evidence
- 📝 **Full Audit Trail** — Every AI call logged with prompt version, tokens, latency
- 🔄 **Prompt Versioning** — Reproducible, traceable prompt management
- 🐳 **Docker Ready** — One command to deploy

---

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Groq API key from [console.groq.com](https://console.groq.com)

### 1. Clone & Configure

```bash
cd c:\Projects\boi
cp .env.example .env
# Edit .env and set your GROQ_API_KEY
```

### 2. Launch with Docker

```bash
docker-compose up --build
```

The API will be available at:
- **API**: http://localhost:8000
- **Swagger Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### 3. Generate Your First Report

```bash
curl -X POST http://localhost:8000/generate-report \
  -H "Content-Type: application/json" \
  -d '{
    "apk_name": "SBI_Rewards.apk",
    "package_name": "com.fake.sbi",
    "sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "risk_score": 92,
    "severity": "CRITICAL",
    "permissions": ["READ_SMS", "SEND_SMS", "READ_CONTACTS", "BIND_ACCESSIBILITY_SERVICE"],
    "network_indicators": ["reward-sbi.xyz", "185.123.45.67"],
    "dynamic_analysis": {
      "sms_access": true,
      "clipboard_access": true,
      "overlay_detected": true,
      "network_activity": true
    },
    "certificate_analysis": {"self_signed": true},
    "malware_indicators": {
      "otp_theft": true,
      "credential_harvesting": true,
      "accessibility_abuse": true
    }
  }'
```

---

## 🛠️ Local Development

### Without Docker

```bash
# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Set up PostgreSQL (must be running on localhost:5432)
# Create database: threat_intel
# User: genai / Password: genai_secret

# Configure environment
cp .env.example .env
# Edit .env with your Groq API key and database URL

# Run the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Run Tests

```bash
# All tests
pytest tests/ -v

# With coverage report
pytest tests/ -v --cov=app --cov-report=term-missing

# Specific test file
pytest tests/test_schemas.py -v
```

---

## 📡 API Reference

### Full Report Generation

```http
POST /generate-report
Content-Type: application/json

{
  "apk_name": "string",
  "package_name": "string",
  "sha256": "string (64 hex chars)",
  "risk_score": 0-100,
  "severity": "LOW|MEDIUM|HIGH|CRITICAL",
  "permissions": ["string"],
  "network_indicators": ["string"],
  "dynamic_analysis": {
    "sms_access": true,
    "clipboard_access": false,
    "overlay_detected": true,
    "network_activity": true,
    "keylogging_detected": false,
    "screen_capture": false,
    "device_admin_request": false
  },
  "certificate_analysis": {
    "self_signed": true,
    "expired": false,
    "issuer": "string",
    "subject": "string"
  },
  "malware_indicators": {
    "otp_theft": true,
    "credential_harvesting": true,
    "accessibility_abuse": true,
    "overlay_attack": false,
    "data_exfiltration": false,
    "remote_control": false,
    "anti_analysis": false
  }
}
```

### Individual Analysis Modules

```http
POST /executive-summary      # Module 1: Executive Summary
POST /technical-analysis      # Module 2: Technical Assessment
POST /risk-explanation        # Module 3: Risk Explanation
POST /fraud-impact            # Module 4: Fraud Impact
POST /attack-chain            # Module 5: Attack Chain
POST /malware-behavior        # Module 6: Malware Behavior
POST /recommendations         # Module 7: Recommendations
```

All individual modules accept the same APK analysis input body as `/generate-report`.

### Retrieve Report

```http
GET /report/{report_id}
```

### Export Formats

```http
GET /report/{report_id}/pdf       # Download PDF
GET /report/{report_id}/json      # Download JSON
GET /report/{report_id}/markdown  # Download Markdown
```

### AI Chat

```http
POST /chat
Content-Type: application/json

{
  "question": "Why is this APK dangerous?",
  "analysis_context": { ... },  // Required for new session
  "session_id": "uuid"           // For continuing a session
}
```

---

## 🔌 AI Provider Abstraction

The system uses an abstract `AIProvider` interface. To add a new provider:

```python
from app.ai.provider import AIProvider, AIResponse

class MyProvider(AIProvider):
    async def generate(self, system_prompt, user_prompt, temperature=0.3, max_tokens=4000) -> AIResponse:
        # Your implementation
        ...

    async def generate_with_history(self, system_prompt, messages, temperature=0.5, max_tokens=4000) -> AIResponse:
        # Your implementation
        ...

    async def health_check(self) -> bool:
        ...
```

Then update `dependencies.py` to use your provider.

### Available Providers

| Provider | File | Status |
|----------|------|--------|
| **Groq** | `app/ai/groq_provider.py` | ✅ Active (default) |
| **Grok (xAI)** | `app/ai/grok_provider.py` | Available |
| **Custom** | Implement `AIProvider` | Extensible |

---

## 📁 Project Structure

```
app/
├── main.py                    # FastAPI entry point
├── config.py                  # Environment configuration
├── dependencies.py            # Dependency injection
├── api/                       # API layer
│   ├── router.py              # Route aggregation
│   ├── endpoints/             # Endpoint handlers
│   │   ├── analysis.py        # Individual module endpoints
│   │   ├── reports.py         # Full report generation & retrieval
│   │   ├── chat.py            # AI chat assistant
│   │   └── export.py          # PDF/JSON/Markdown export
│   └── middleware/             # Error handling
├── ai/                        # AI abstraction layer
│   ├── provider.py            # Abstract interface
│   ├── groq_provider.py       # Groq implementation (active)
│   ├── grok_provider.py       # Grok/xAI implementation
│   ├── prompt_manager.py      # Prompt versioning
│   └── prompts/               # 10 prompt templates
│       ├── system.py          # Core analyst persona
│       ├── executive_summary.py
│       ├── technical_assessment.py
│       ├── risk_assessment.py
│       ├── fraud_impact.py
│       ├── attack_chain.py
│       ├── malware_behavior.py
│       ├── recommendations.py
│       ├── investigation_report.py
│       └── chat_analyst.py
├── models/                    # SQLAlchemy ORM
│   ├── report.py              # Report model
│   ├── chat.py                # Chat session & message models
│   └── audit.py               # Model response & prompt version audit
├── schemas/                   # Pydantic validation
│   ├── analysis_input.py      # APK analysis input schema
│   ├── report.py              # Report response schemas
│   ├── chat.py                # Chat request/response schemas
│   └── common.py              # Shared enums & base schemas
├── services/                  # Business logic
│   ├── report_service.py      # Report orchestration (all 9 modules)
│   ├── chat_service.py        # Chat assistant with history
│   └── export_service.py      # PDF/Markdown/JSON export
└── db/                        # Database layer
    ├── session.py             # Async engine & session factory
    ├── base.py                # Declarative base & mixins
    └── migrations/            # Alembic migrations

tests/
├── conftest.py                # Test fixtures & mock AI provider
├── test_schemas.py            # Input validation tests
├── test_report_service.py     # All 7 module generation tests
├── test_chat_service.py       # Chat helper tests
├── test_export_service.py     # JSON/Markdown/PDF export tests
├── test_prompt_manager.py     # Prompt loading & rendering tests
├── test_ai_provider.py        # Provider interface contract tests
└── test_api.py                # API endpoint integration tests
```

---

## 🗄️ Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `reports` | Generated threat intelligence reports |
| `chat_sessions` | Chat conversation sessions with analysis context |
| `chat_messages` | Individual chat messages (user + assistant) |
| `model_responses` | Audit log of every AI invocation |
| `prompt_versions` | Prompt template version tracking |

### Key Design Decisions

- **UUID primary keys** for all tables
- **JSON columns** for flexible input data and attack chain storage
- **Async** PostgreSQL via asyncpg
- **Auto-timestamps** on all records (`created_at`, `updated_at`)

---

## 🔐 Security Principles

- **Evidence-Only Analysis**: AI never fabricates findings
- **Insufficient Evidence Protocol**: Explicitly states when data is missing
- **HTML Escaping**: PDF export escapes all content to prevent injection
- **Audit Trail**: Every AI invocation logged for compliance
- **No Secrets in Code**: All sensitive values via environment variables

---

## 📋 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GROQ_API_KEY` | — | Groq API key (required) |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | AI model name |
| `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` | AI API endpoint |
| `DATABASE_URL` | `postgresql+asyncpg://...` | PostgreSQL connection |
| `AI_TEMPERATURE_REPORT` | `0.2` | Temperature for reports (lower = more deterministic) |
| `AI_TEMPERATURE_CHAT` | `0.5` | Temperature for chat (slightly more creative) |
| `AI_MAX_TOKENS` | `4000` | Max response tokens |
| `AI_REPORT_CONCURRENCY_LIMIT` | `2` | Max parallel report module calls |
| `AI_MAX_RETRIES` | `3` | Retry attempts on rate limit / connection errors |
| `LOG_LEVEL` | `INFO` | Logging level |
| `APP_ENV` | `development` | Environment mode |
| `PDF_REPORT_TITLE` | `Banking APK Threat Intelligence Report` | PDF header title |
| `PDF_ORGANIZATION` | `Bank of India - Cybersecurity Division` | PDF organization name |

---

## 📄 License

Internal use — Bank of India Cybersecurity Division
