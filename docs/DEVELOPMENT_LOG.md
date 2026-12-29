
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



---

## Day 6 - Screenshot Scam Investigation

### Overview

ScamShield now supports screenshot-based scam investigation
using browser-based Optical Character Recognition (OCR).

Users can select a screenshot, extract readable text, review
and correct recognition errors, and submit the reviewed text
to the existing scam detection API.

### Implemented Features

- Screenshot upload and drag-and-drop support.
- PNG, JPEG and WebP format validation.
- File signature validation.
- Maximum file size of 5 MB.
- Maximum width and height of 6000 pixels.
- Maximum image area of 20 million pixels.
- Local image preview.
- Image filename, size, dimensions and format display.
- Browser-based OCR using Tesseract.js 7.0.0.
- OCR progress and status indicators.
- OCR cancellation controls.
- Original OCR confidence display.
- Editable extracted text.
- Original text restoration.
- Clipboard copy functionality.
- Protection against accidental replacement of edited text.
- Maximum analysis input of 5000 characters.
- Live scam risk assessment.
- Explainable evidence and safety recommendations.
- Backend error handling and retry support.
- Previous analysis invalidation when input changes.

### Screenshot Investigation Workflow

```mermaid
flowchart TD
    A[Select Screenshot] --> B[Validate Image]
    B --> C[Local Image Preview]
    C --> D[Browser OCR]
    D --> E[Review and Edit Text]
    E --> F[Message Analysis API]
    F --> G[Rule-Based Detection Engine]
    G --> H[Risk Score and Evidence]
    H --> I[Safety Recommendations]
```

### Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Styling | Tailwind CSS |
| OCR engine | Tesseract.js 7.0.0 |
| Image processing | Browser APIs |
| Backend | FastAPI |
| Detection engine | Python rule-based analysis |
| API communication | Fetch API |

### API Integration

Screenshot Scanner reuses the existing endpoint:

`POST /api/analyze/message`

Example request:

```json
{
  "message": "Congratulations! You have been selected for an internship. Pay Rs.999 registration fee immediately."
}
```

The reviewed text is submitted to the backend for analysis.
The screenshot itself is not included in this request.

No separate image-upload API is required.

### Privacy-Conscious Design

- Image preview and OCR processing occur in the browser.
- The analysis request contains reviewed text.
- Image files and separate image metadata are not included
  in the observed analysis payload.
- Users can remove sensitive information before analysis.
- Changing the image clears previous investigation results.
- Browser object URLs are released during cleanup.
- OCR runtime and language assets may require external
  network downloads.

The analysis request payload was manually inspected using
Chrome Developer Tools.

This verification is not a comprehensive privacy or
security audit.

### Manual Testing

The following workflows were tested during development:

- Screenshot selection and preview.
- Drag-and-drop image selection.
- Unsupported file rejection.
- English text extraction.
- OCR progress and cancellation controls.
- Extracted text editing and restoration.
- Clipboard copying.
- Empty text validation.
- Analysis input length validation.
- Screenshot scam risk assessment.
- Backend failure handling.
- Backend restart and analysis recovery.
- Analysis request payload inspection.
- Previous scanner regression testing.

A sample internship screenshot produced a risk score of
85/100 using the existing message detection rules.

Banking, family impersonation, task-based job and legitimate
internship scenarios were manually exercised using editable
OCR text. Individual numerical results for those scenarios
were not separately recorded.

### Quality Verification

| Check | Result |
|---|---|
| Backend automated tests | 56 passed |
| Python dependency check | No broken requirements |
| Frontend lint | Passed |
| Production build | Passed |
| npm audit | 0 reported vulnerabilities |
| Tesseract.js version | 7.0.0 |
| Manual regression checks | 4/4 reported passed |

Production build measurements:

- Modules transformed: 2275
- Build time: 1.20 seconds
- JavaScript bundle: 299.57 kB
- Gzipped JavaScript bundle: 91.41 kB
- CSS bundle: 20.71 kB

These measurements exclude separately loaded OCR assets.

### Development Issue Resolved

Multiple Uvicorn instances and remaining child processes
kept the backend available during failure testing.

The identified processes were terminated, backend shutdown
was verified, and the server was restarted without reload
mode.

Frontend analysis recovery was subsequently confirmed.

### Current Limitations

- OCR currently uses the English language model.
- Blurry images, handwriting and unusual fonts may reduce
  recognition quality.
- OCR confidence is not measured recognition accuracy.
- Screenshot analysis evaluates text rather than image
  authenticity or sender identity.
- Detection uses existing rule-based message analysis.
- Risk scores are heuristic and are not calibrated
  probabilities of fraud.
- Automated OCR and frontend integration tests are pending.
- Complete network privacy and security audits are pending.
- OCR cancellation resource cleanup and timeout behavior
  require further testing.
- Offline OCR availability is not guaranteed.

ScamShield provides decision-support information and does
not guarantee that a message or screenshot is genuine or
fraudulent.

### Day 6 Status

Screenshot investigation implementation, manual testing
and quality verification completed.

Next milestone: QR Code Scam Investigation.



---

## Day 7 — QR Code Security Scanner

### Overview

ScamShield now supports QR code decoding, payload classification
and explainable security investigations.

The QR Scanner helps users inspect hidden QR content before
opening unfamiliar links or approving payment requests.

### Implemented Features

- Browser-based QR decoding using jsQR.
- PNG, JPEG and WebP image support.
- Drag-and-drop image upload and preview.
- Maximum image size of 5 MiB.
- Image signature and dimension validation.
- Local QR payload extraction.
- URL, UPI and plain-text classification.
- Unsupported and malformed payload detection.
- Consent-based backend investigation.
- Local UPI payment parameter inspection.
- Duplicate payment field warnings.
- Missing recipient warnings.
- Request cancellation and stale-result protection.
- Explainable risk scores for URL and text investigations.
- Safety recommendations and verification disclaimers.

### QR Investigation Architecture

```mermaid
flowchart TD
    A[Upload QR Image] --> B[Validate Image]
    B --> C[Local QR Decoding]
    C --> D[Payload Classification]
    D --> E[Website URL]
    D --> F[Plain Text]
    D --> G[UPI Payment]
    D --> H[Unsupported Content]
    E --> I[User Consent]
    F --> I
    I --> J[FastAPI Backend]
    J --> K[Explainable Risk Report]
    G --> L[Local Payment Inspection]
    L --> M[Payment Safety Report]
    H --> N[Unsupported Content Warning]
```

### Supported QR Content

| Content Type | Processing Method |
|---|---|
| HTTP and HTTPS URLs | Structural URL detection |
| Plain text | General message detection |
| UPI payment requests | Local payment parameter inspection |
| Wi-Fi configurations | Unsupported content warning |
| Telephone and other URI schemes | Unsupported content warning |
| Malformed URLs | Unsupported content warning |

### Privacy and Safety

QR image validation, decoding and classification take place
locally in the browser.

Only decoded URL or message content is submitted to the
analysis backend after explicit user confirmation.

UPI payment inspection remains local.

ScamShield does not automatically open decoded links,
launch payment applications or initiate transactions.

Sample browser network inspections confirmed that URL and
message requests contained their respective text payloads.
No image upload was observed in these requests.

No backend request was observed during the tested local
UPI investigation.

These observations are sample-based and do not constitute
a comprehensive privacy or security audit.

### Technology Stack Additions

| Technology | Version | Purpose |
|---|---|---|
| jsQR | 1.4.0 | Browser-based QR decoding |
| Canvas API | Browser native | Image pixel processing |
| URL API | Browser native | Payload parsing |
| AbortController | Browser native | Request cancellation |

### Testing and Verification

#### Classification Edge Cases

| Test Case | Result |
|---|---|
| Wi-Fi configuration | Passed |
| Telephone URI | Passed |
| Malformed HTTPS URL | Passed |
| Missing UPI recipient | Passed |
| Duplicate UPI amount fields | Passed |

All five predefined classification cases passed through
direct Node.js execution.

#### Manual Integration Testing

- QR image upload and decoding: Passed.
- URL investigation: Passed.
- Plain-text investigation: Passed.
- Local UPI investigation: Passed.
- Sample network privacy inspection: Passed.
- Backend failure handling: Passed.
- Backend recovery: Passed.
- Cross-scanner regression checks: 7/7 passed.

#### Quality Verification

| Check | Result |
|---|---|
| Automated backend tests | 56 passed |
| Backend test execution | 0.52 seconds |
| Python dependency check | Passed |
| Frontend ESLint | Passed |
| Production build | Passed |
| Production build time | 1.66 seconds |
| npm audit | 0 reported vulnerabilities |
| JavaScript bundle | 458.89 kB |
| Gzipped JavaScript bundle | 145.69 kB |

### Known Limitations

- QR decoding currently supports one QR code per image.
- Camera-based scanning is not implemented.
- Large images are resized before decoding, which may
  affect detection of small or low-quality QR codes.
- UPI recipient identity is not independently verified.
- Payment parameter inspection does not establish
  recipient trustworthiness.
- URL analysis does not independently verify website
  ownership, reputation or legitimacy.
- Risk scores are heuristic warning indicators, not
  calibrated fraud probabilities.
- In-flight request cancellation and stale-result
  protection require further controlled testing.
- Cancelling a browser request does not guarantee that
  backend processing has stopped.
- Browser-level testing of the exact malformed QR
  samples remains pending.
- Automated frontend and QR image decoding tests
  remain pending.
- Bundle optimization and comprehensive security
  auditing remain future improvements.

### Day 7 Outcome

ScamShield now provides five functional investigation modules:

1. Message Scanner
2. Job and Internship Scanner
3. URL Scanner
4. Screenshot OCR Scanner
5. QR Code Scanner

The next development milestone introduces investigation
history, database persistence and analytics.


---

## Day 8 - Investigation History and Analytics

ScamShield now supports persistent investigation summaries,
browser-specific history access, and interactive analytics dashboards.

### New Features

- SQLite-based persistent storage.
- Explicit Save Investigation controls.
- History integration across all five scanners.
- Scanner type and risk level filtering.
- Server-side pagination.
- Individual investigation deletion.
- Bulk deletion with confirmation.
- Overview dashboard.
- Analytics dashboard with risk distribution,
  average risk scores, scanner usage, and recent investigations.

UPI payment inspections remain local and do not receive
numerical fraud scores or scored history records.

### Privacy and Data Protection

Investigation history stores limited summary information:

- Investigation ID
- Hashed owner identifier
- Scanner type
- Risk score
- Risk level
- Empty evidence categories for API-created records
- Creation timestamp

Original messages, screenshots, QR images, URLs, job descriptions,
and payment details are excluded from saved investigation summaries.

History access uses a randomly generated browser-specific token.
The backend uses a hashed identifier to associate records with
their owner.

Users can delete individual investigations or clear their history.

Browser-specific history access is not a full account authentication
system. Clearing browser storage may remove access to existing records.

### History and Analytics API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/history | Save investigation |
| GET | /api/history | Retrieve and filter history |
| DELETE | /api/history/{investigation_id} | Delete one investigation |
| DELETE | /api/history | Clear an owner's history |
| GET | /api/analytics | Retrieve investigation statistics |

History and analytics endpoints require the X-History-Token header.

### Automated Testing

| Test Suite | Passed Tests |
|------------|-------------:|
| Message detection | 16 |
| Job detection | 12 |
| URL detection | 28 |
| Database and history | 13 |
| History and analytics API | 12 |
| Total | 81 |

All 81 automated tests passed during Day 8 development.

Run the complete test suite from the project root:

    python -m pytest -q

Database and API tests use isolated temporary SQLite databases.

### Manual Verification

- Browser session isolation
- Database persistence after backend restart
- Backend failure and recovery
- History pagination and filtering
- Deletion cancellation and confirmation
- Frontend regression testing

### Limitations

Risk scores are heuristic indicators of suspicious patterns.
They are not calibrated probabilities of fraud.

Analytics describe saved investigation summaries, including
client-submitted scores. They do not represent verified fraud
statistics or measured detection accuracy.

A labelled evaluation dataset is required to assess real-world
detection performance.

---

## Day 9 - Contextual Detection and Evaluation

The message detection engine was enhanced with contextual
rules for family impersonation, delivery scams, UPI refund
fraud, advance-fee loans, remote access requests, unrealistic
investment promises and selected Hinglish phrases.

The engine also recognizes certain preventive safety warnings
and routine payment contexts to reduce false positives.

### Evaluation Methodology

Two separate synthetic datasets were created:

- Development benchmark: 30 messages (15 scam, 15 legitimate).
- Fresh evaluation: 30 messages (15 scam, 15 legitimate).

The development benchmark guided rule improvements.
The fresh evaluation was run after the upgraded rules were fixed.

At threshold 30, medium-risk and high-risk messages are flagged.

### Development Benchmark Results

| Metric | Original | Upgraded |
|--------|---------:|---------:|
| Accuracy | 66.67% | 100% |
| Precision | 72.73% | 100% |
| Recall | 53.33% | 100% |
| F1 Score | 61.54% | 100% |

### Fresh Evaluation Results

| Metric | Original | Upgraded |
|--------|---------:|---------:|
| Accuracy | 43.33% | 83.33% |
| Precision | 33.33% | 91.67% |
| Recall | 13.33% | 73.33% |
| F1 Score | 19.05% | 81.48% |
| False Positives | 4 | 1 |
| False Negatives | 13 | 4 |

Accuracy improved by 40 percentage points on the same fresh
synthetic evaluation dataset.

### Evaluation Limitations

These results are based on small, manually constructed synthetic
datasets. They do not establish real-world detection accuracy.

The fresh evaluation revealed remaining gaps in KYC impersonation,
recruitment fraud, marketplace scams and task-based fraud.

At threshold 70, only 1 of the 15 fresh scam scenarios was flagged.
Low risk scores must never be interpreted as proof of safety.

The detector remains rule-based. Hinglish and other language
coverage are limited.

### Reproducing Results

From the project root:

    python -m evaluation.message_benchmark
    python -m evaluation.fresh_benchmark
    python -m pytest -q

Original detector reference: Git commit 696d2d9.

### Quality Improvements

- 17 additional contextual detection tests.
- 98 automated tests passed in total.
- Custom ScamShield favicon and browser title.
- Responsive, collapsible navigation.
- Improved keyboard focus indicators.
- Successful frontend lint and production build.
- SQLite auxiliary files excluded from version control.

Public deployment requires separate verification of hosting
security, HTTPS, data persistence and abuse protection.