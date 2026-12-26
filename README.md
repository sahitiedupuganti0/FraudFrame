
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



---

## Day 5 - URL Scanner and Structural Phishing Analysis

ScamShield now includes a dedicated URL investigation
workspace that identifies structural warning signs
without automatically visiting submitted websites.

### Implemented Features

- Rule-based URL risk assessment
- Explainable risk scoring from 0 to 100
- Low, Medium and High risk classifications
- IPv4 and IPv6 hostname detection
- Unicode and Punycode hostname inspection
- Potential brand impersonation detection
- Known URL shortening service detection
- Embedded user information detection
- URL intelligence dashboard
- Input validation and error handling
- Live React and FastAPI integration
- Request cancellation and outdated result protection
- Privacy-conscious successful analysis responses

### URL Detection Rules

| Detection Rule | Weight |
|---|---:|
| Unencrypted HTTP connection | 15 |
| IP-based hostname | 30 |
| URL shortening service | 20 |
| Suspicious URL keywords | 15 |
| Excessive hostname labels | 15 |
| Punycode hostname | 20 |
| Unusually long URL | 10 |
| Embedded user information | 30 |
| Potential brand impersonation | 30 |
| Excessive hostname hyphens | 10 |
| Unusual network port | 10 |
| Multiple encoded URL characters | 10 |

The combined risk score is capped at 100.

### Risk Classification

| Score | Risk Level |
|---|---|
| 0-29 | Low |
| 30-69 | Medium |
| 70-100 | High |

Risk scores are heuristic indicators, not calibrated
probabilities of fraud.

### URL Analysis API

Endpoint:

POST /api/analyze/url

Example request:

```json
{
  "url": "http://192.0.2.10/verify-account"
}
```

Expected analysis:

- Risk score: 60/100
- Risk level: Medium
- Protocol: HTTP
- Hostname: 192.0.2.10
- Host type: IP address
- Website visited: No
- Verification status: Structural analysis only

Detected evidence:

- Unencrypted HTTP connection: +15
- IP-based hostname: +30
- Suspicious URL keywords: +15

### URL Intelligence Dashboard

The dashboard displays:

- Parsed destination hostname
- Protocol
- Host type
- Explicit network port
- URL length
- Query parameter presence
- Fragment presence
- Embedded user information presence
- Known URL shortening service status
- Website visitation status
- Verification limitations

Submitted URLs are displayed as plain text rather
than clickable links in the investigation interface.

### Testing Results

| Test Suite | Passed |
|---|---:|
| Message detection | 16/16 |
| Job detection | 12/12 |
| URL detection | 28/28 |
| Total automated unit tests | 56/56 |
| URL Swagger API tests | 5/5 |
| URL end-to-end manual tests | 8/8 |

Run automated tests from the project root:

```bash
python -m pytest -v
```

### Local Development

Start the backend from the project root:

```bash
python -m uvicorn backend.main:app --reload
```

Start the frontend from the frontend directory:

```bash
npm run dev
```

Windows PowerShell users can use:

```powershell
npm.cmd run dev
```

Development addresses:

- Frontend: http://localhost:5173
- Backend: http://127.0.0.1:8000
- API documentation: http://127.0.0.1:8000/docs

The Vite development proxy forwards API requests
to the FastAPI backend on port 8000.

### Privacy and Security

The URL scanner performs local structural analysis.

It does not automatically:

- Visit submitted websites
- Follow URL redirects
- Perform DNS lookups
- Download website content
- Verify SSL/TLS certificates
- Submit credentials to external websites

Successful analysis responses omit raw embedded
credentials and complete query parameter values.

Users should remove sensitive information before
submitting URLs. API validation errors may contain
submitted input, and production privacy hardening
remains necessary.

### Current Limitations

- No live website reputation verification
- No domain age or ownership verification
- No redirect destination inspection
- No independent certificate verification
- Limited brand and URL shortener lists
- Limited detection of advanced lookalike domains
- URL parsing may differ from browser interpretation
- Rule-based weights are not statistically calibrated
- False positives and false negatives are possible
- No real-world phishing benchmark completed
- Automated HTTP API tests remain pending

A low risk score does not guarantee website safety.

Automated test pass rates must not be interpreted
as real-world fraud detection accuracy.

### Day 5 Milestone

Three functional investigation modules:

- Message Scam Scanner
- Job and Internship Scam Scanner
- URL and Phishing Scanner

Next milestone: Screenshot Scam Scanner with OCR.
