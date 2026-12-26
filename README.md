
# ScamShield

> Think Before You Trust.

An explainable digital fraud investigation platform designed to help Indian students, job seekers and families identify potential online scams.

## Problem Statement

Fraudulent internship offers, fake job opportunities, phishing messages and suspicious links can expose users to financial loss and identity theft.

ScamShield aims to help users make informed decisions through transparent risk analysis and evidence-based recommendations.

## Current Features

- Rule-based scam message detection
- Explainable risk scoring from 0 to 100
- Six scam warning-sign categories
- Evidence-based investigation reports
- Risk-based safety recommendations
- REST API using FastAPI
- Input validation
- Interactive Swagger API documentation
- Automated unit testing

## Planned Features

- Professional React dashboard
- WhatsApp and SMS scam scanner
- Dedicated internship and job offer scanner
- Suspicious URL analysis
- Screenshot OCR
- QR code inspection
- Investigation history
- Analytics dashboard
- Machine learning integration, if feasible

## Technology Stack

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic

### Frontend (Planned)

- React
- JavaScript
- Tailwind CSS

### Database (Planned)

- SQLite

### Development and Testing

- Git
- GitHub
- VS Code
- Pytest

## System Architecture

    User Input
        |
        v
    FastAPI Backend
        |
        v
    Rule-Based Detection Engine
        |
        v
    Risk Score + Evidence
        |
        v
    Safety Recommendations

## Getting Started

### 1. Clone the repository

    git clone https://github.com/sahitiedupuganti0/ScamShield.git
    cd ScamShield

### 2. Create a virtual environment

    python -m venv .venv

### 3. Install dependencies (Windows)

    .\.venv\Scripts\python.exe -m pip install -r requirements.txt

### 4. Start the backend

    .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload

### 5. Open API documentation

Visit http://127.0.0.1:8000/docs

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Application information |
| GET | /api/health | Health check |
| POST | /api/analyze/message | Analyze suspicious messages |

## Testing

Run automated tests:

    .\.venv\Scripts\python.exe -m pytest tests -v

### Initial Test Results

- Total tests: 10
- Passed: 10
- Failed: 0
- Execution time: 0.25 seconds

These results verify the programmed behavior of the detection engine, not real-world fraud detection accuracy.

## Limitations

The current detection engine uses manually defined rules and weights.

It may produce false positives and false negatives.

Risk scores represent detected warning signs, not verified probabilities of fraud.

ScamShield does not guarantee that a message, sender or website is safe.

## Development Roadmap

- [x] Project environment setup
- [x] GitHub repository configuration
- [x] Rule-based detection engine
- [x] FastAPI backend
- [x] Automated detector testing
- [ ] Automated API testing
- [ ] React frontend
- [ ] URL analysis
- [ ] Screenshot OCR
- [ ] QR code inspection
- [ ] Database integration
- [ ] Analytics dashboard
- [ ] Live deployment

## Project Status

Under active development.

Version: 0.1.0

Development started: December 24, 2026

Target completion: January 2, 2027

## Developer

Sahiti Edupuganti

B.Tech Computer Science and Engineering

VIT-AP University

---

ScamShield - Think Before You Trust.



## Day 3 - Live Integration and Detection Engine V2

### Implemented Features

- Live React and FastAPI integration.
- Reusable frontend API service.
- Vite development proxy.
- Dynamic risk assessment for custom messages.
- Explainable evidence cards.
- Loading and error handling.
- Context-based scam detection rules.
- Family impersonation pattern detection.
- Expanded OTP and task-based job scam detection.
- Scam-specific safety recommendations.

### Running the Application Locally

Terminal 1 - Backend (from the project root):

```bash
python -m uvicorn backend.main:app --reload
```

Terminal 2 - Frontend (from the project root):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

Backend API documentation:
http://127.0.0.1:8000/docs

### Testing and Validation

| Check | Result |
|---|---|
| Backend automated tests | 16 passed |
| Frontend ESLint | Passed |
| Frontend production build | Passed |
| Live API verification | Passed |

### Current Limitations

- Detection currently relies on rule-based heuristics.
- Risk scores are not verified probabilities of fraud.
- Unfamiliar wording may cause missed detections.
- Legitimate messages may trigger false positives.
- Detection accuracy has not been independently evaluated.
- Machine learning and semantic analysis are planned improvements.
- Production API routing and public deployment are not yet configured.

ScamShield is an educational fraud investigation tool
and does not guarantee that a message is safe or fraudulent.



---

## Day 4 - Job and Internship Scam Scanner

### Implemented Features

- Dedicated job and internship investigation workspace.
- Nine recruitment-specific detection categories.
- Integration with the general message detection engine.
- Overlapping category filtering to reduce duplicate scoring.
- Explainable risk assessment with matched keywords.
- Optional company name and job role information.
- Recruitment-specific safety recommendations.
- Live React and FastAPI integration.
- Input validation, loading states and error handling.
- Request cancellation to prevent outdated analysis results.
- Privacy reminders and employer verification disclaimers.

### Recruitment Warning Signs

| Detection Category | Risk Weight |
|---|---:|
| Recruitment fee request | 35 |
| Suspicious deposit | 25 |
| Guaranteed employment | 25 |
| Unusual selection process | 15 |
| Payment before employment | 35 |
| Suspicious earnings promise | 25 |
| Suspicious recruitment tasks | 35 |
| Recruitment pressure | 15 |
| Informal recruitment channel | 10 |

Informal recruitment channels are not treated as
warning signs unless other risk indicators are detected.

### Job Analysis API

Endpoint: `POST /api/analyze/job`

Example request:

```json
{
  "description": "Pay Rs.999 registration fee immediately. No interview required.",
  "company": "Example Technologies",
  "role": "Software Development Intern"
}
```

The API returns:

- Risk score between 0 and 100.
- Low, Medium or High risk classification.
- Detected evidence and matched keywords.
- Safety recommendations.
- Company and role information.
- Employer verification status.
- Assessment disclaimer.

Company and role information is user-provided
and is not independently verified.

### Testing

| Test Suite | Passed |
|---|---:|
| Message Detection Engine | 16/16 |
| Job Detection Engine | 12/12 |
| Total Automated Tests | 28/28 |
| Manual Job API Tests | 3/3 |
| Manual End-to-End Checks | 6/6 |

Run automated tests:

```bash
python -m pytest -v
```

### Current Limitations

- Detection is based on predefined rules and phrases.
- Risk weights are manually assigned.
- Unfamiliar scam wording may not be detected.
- Negation and complex language context are not fully handled.
- Employer identities are not independently verified.
- Risk scores are not statistical probabilities of fraud.
- Automated test results do not represent real-world
  fraud detection accuracy.

Future development will focus on broader detection
coverage, evaluation datasets and additional
investigation tools.
