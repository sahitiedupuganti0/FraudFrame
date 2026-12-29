# FraudFrame

**An explainable digital fraud investigation platform.**

FraudFrame helps students, job seekers and everyday users investigate suspicious digital content, identify potential fraud indicators and make more informed security decisions.

> Think Before You Trust.

## Application Screenshots

![FraudFrame Overview](docs/screenshots/overview.png)

### Investigation Workspace

| Feature | Preview |
| --- | --- |
| Message Scanner | [View screenshot](docs/screenshots/message-scanner.png) |
| Job Scanner | [View screenshot](docs/screenshots/job-scanner.png) |
| URL Scanner | [View screenshot](docs/screenshots/url-scanner.png) |
| Screenshot OCR | [View screenshot](docs/screenshots/screenshot-scanner.png) |
| QR Scanner | [View screenshot](docs/screenshots/qr-scanner.png) |
| Investigation History | [View screenshot](docs/screenshots/history.png) |
| Analytics Dashboard | [View screenshot](docs/screenshots/analytics.png) |

### Recruitment Fraud Investigation

![Job Scanner](docs/screenshots/job-scanner.png)

### Browser-Based OCR

![Screenshot Scanner](docs/screenshots/screenshot-scanner.png)

### Investigation Analytics

![Analytics Dashboard](docs/screenshots/analytics.png)

*Screenshots demonstrate the application using sample investigation data.*


## The Problem

Fraudulent job offers, phishing links, impersonation messages and deceptive QR codes can be difficult to identify without technical knowledge.

FraudFrame brings multiple investigation tools into a single workspace, providing transparent risk assessments, detected warning signs and practical safety recommendations.

## Features

| Investigation Tool | Capabilities |
| --- | --- |
| Message Scanner | Contextual scam detection, impersonation indicators, suspicious requests and social engineering patterns |
| Job Scanner | Recruitment scams, advance fees, fake internships and misleading employment offers |
| URL Scanner | Structural phishing analysis, suspicious hostnames, URL obfuscation and impersonation indicators |
| Screenshot Scanner | Browser-based OCR with editable text extraction and scam analysis |
| QR Scanner | Local QR decoding, URL investigation, message analysis and UPI parameter inspection |
| Investigation History | Optional summary storage, filtering, pagination and deletion |
| Analytics | Risk distribution, scanner usage and investigation statistics |

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, Tailwind CSS |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | SQLite |
| Optical Character Recognition | Tesseract.js |
| QR Decoding | jsQR |
| Icons | Lucide React |
| Automated Testing | pytest, FastAPI TestClient |
| Version Control | Git and GitHub |

## System Architecture

```mermaid
flowchart TD
    U[User] --> F[React Application]

    F --> M[Message Scanner]
    F --> J[Job Scanner]
    F --> L[URL Scanner]
    F --> S[Screenshot Scanner]
    F --> Q[QR Scanner]

    S --> O[Browser-based OCR]
    Q --> D[Local QR Decoder]
    D --> P[Local UPI Inspection]

    M --> A[FastAPI Backend]
    J --> A
    L --> A
    O -->|Reviewed text| A
    D -->|Confirmed URL or text| A

    A --> R[Rule-based Detection Engines]
    R --> E[Risk Assessment and Evidence]
    E --> F

    F -->|Optional summary storage| H[History API]
    H --> DB[(SQLite Database)]
    DB --> H
    H --> V[History and Analytics]
```

## Detection Methodology

FraudFrame uses deterministic, explainable detection rules to identify warning signs in digital content.

The detection engines examine indicators such as:

- Suspicious payment requests
- Recruitment fees and unrealistic employment promises
- Account impersonation
- Requests for sensitive credentials
- Urgency and coercion
- Contextual social engineering patterns
- Suspicious URL structures
- Misleading domain identities

Each supported risk assessment provides:

- A numerical risk score between 0 and 100
- A categorized risk level
- Detected evidence
- Matched indicators
- Safety recommendations

### Risk Classification

| Score | Risk Level |
| --- | --- |
| 0–29 | Low |
| 30–69 | Medium |
| 70–100 | High |

Risk scores represent heuristic warning indicators rather than verified probabilities of fraud.

UPI QR investigations use local parameter inspection and do not assign numerical fraud scores.

## Evaluation

The message detection engine was evaluated using two balanced synthetic datasets containing 30 samples each.

The first dataset supported development and refinement. A separate fresh dataset was used to assess performance on additional scenarios.

### Fresh Synthetic Evaluation

Classification threshold: 30

| Metric | Original Detector | Improved Detector |
| --- | ---: | ---: |
| Accuracy | 43.33% | 83.33% |
| Precision | 33.33% | 91.67% |
| Recall | 13.33% | 73.33% |
| F1 Score | 19.05% | 81.48% |

### Improved Detector Results

| Outcome | Samples |
| --- | ---: |
| True Positives | 11 |
| True Negatives | 14 |
| False Positives | 1 |
| False Negatives | 4 |

The results demonstrate improvement on the selected synthetic examples. They do not establish real-world detection accuracy.

The evaluation datasets, scripts and recorded results are available in the [`evaluation/`](evaluation/) directory.

## Privacy and Safety

FraudFrame incorporates data minimization and user-controlled investigation storage.

- Screenshot OCR runs in the browser.
- QR decoding and payload classification run locally.
- Screenshot and QR images are not uploaded to the analysis backend.
- Reviewed message text and confirmed URLs are submitted for backend analysis when required.
- UPI parameter inspection remains local.
- Suspicious websites are not automatically visited.
- Payment applications are not automatically launched.
- Investigation history stores summary metadata instead of original submitted content.
- History is scoped using a browser-linked token.
- Saved investigations can be deleted individually or collectively.

The OCR engine may download supporting resources and language data.

Browser-linked history access is not a full account authentication system. Saved scores are client-submitted summaries and should not be treated as independently verified fraud records.

Users should avoid submitting passwords, OTPs, private access tokens and unnecessary personal information.

## Project Structure

```text
FraudFrame/
├── backend/
│   ├── main.py
│   ├── detector.py
│   ├── job_detector.py
│   ├── url_detector.py
│   ├── database.py
│   ├── history_service.py
│   └── history_routes.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── evaluation/
├── tests/
├── docs/
├── requirements.txt
└── README.md
```

## Getting Started

### Prerequisites

- Python
- Node.js and npm compatible with the project's Vite version
- Git

The backend has been tested using Python 3.13.7.

### 1. Clone the Repository

```bash
git clone https://github.com/sahitiedupuganti0/FraudFrame.git
cd FraudFrame
```

### 2. Configure the Backend

Create a Python virtual environment.

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On Linux or macOS:

```bash
source .venv/bin/activate
```

Install the dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn backend.main:app
```

The API runs at:

- Base URL: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs
- Health endpoint: http://127.0.0.1:8000/api/health

### 3. Configure the Frontend

Open a second terminal from the project root.

```bash
cd frontend
npm ci
npm run dev
```

On Windows PowerShell, use `npm.cmd` if npm's PowerShell script is restricted.

Open the frontend at:

http://localhost:5173

Both the frontend and backend must remain running during local development.

## API Reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Backend health check |
| POST | `/api/analyze/message` | Message investigation |
| POST | `/api/analyze/job` | Recruitment investigation |
| POST | `/api/analyze/url` | Structural URL analysis |
| POST | `/api/history` | Save an investigation summary |
| GET | `/api/history` | Retrieve saved investigations |
| DELETE | `/api/history/{investigation_id}` | Delete an investigation |
| DELETE | `/api/history` | Clear scoped investigation history |
| GET | `/api/analytics` | Retrieve investigation statistics |

History and analytics endpoints require the `X-History-Token` header.

Interactive request and response documentation is available through FastAPI's `/docs` endpoint.

## Testing and Quality Checks

The project includes 98 passing automated backend tests at the current development milestone, covering:

- Message detection
- Contextual scam indicators
- Recruitment fraud analysis
- URL detection
- Database operations
- History API validation
- History ownership isolation
- Filtering and pagination
- Analytics calculations

Run the backend test suite:

```bash
python -m pytest -q
```

Check Python dependencies:

```bash
python -m pip check
```

Run frontend quality checks:

```bash
cd frontend
npm run lint
npm run build
npm audit
```

## Limitations

- Rule-based detection may produce false positives and false negatives.
- URL analysis does not independently verify website ownership, reputation or live content.
- OCR accuracy depends on image quality and language support.
- UPI inspection cannot verify recipient identity, bank account ownership or transaction legitimacy.
- Synthetic evaluation results may not generalize to real-world fraud.
- Browser-linked history is not a replacement for production-grade authentication.

FraudFrame is an educational investigation and decision-support project. It does not guarantee fraud prevention or establish that submitted content is safe.

## Future Improvements

- Evaluation using diverse, responsibly collected datasets
- Expanded multilingual scam detection
- Improved contextual language analysis
- Additional automated frontend testing
- Optional trusted threat intelligence integration
- Production deployment and security hardening

## Development Documentation

The complete development history is preserved in:

[`docs/DEVELOPMENT_LOG.md`](docs/DEVELOPMENT_LOG.md)

FraudFrame was originally developed under the name ScamShield and subsequently rebranded.

## Author

**Edupuganti Sahiti**

B.Tech Computer Science and Engineering
VIT-AP University

GitHub: [sahitiedupuganti0](https://github.com/sahitiedupuganti0)