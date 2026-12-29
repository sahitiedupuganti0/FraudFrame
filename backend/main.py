
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator

from backend.detector import analyze_message
from backend.job_detector import analyze_job
from backend.url_detector import analyze_url
from backend.history_routes import router as history_router


app = FastAPI(
    title="FraudFrame API",
    description="Explainable digital fraud risk analysis",
    version="0.4.0"
)


# Register history and analytics endpoints

app.include_router(history_router)


# Message Scanner request model

class MessageRequest(BaseModel):

    message: str = Field(
        min_length=1,
        max_length=10000
    )

    @field_validator("message")
    @classmethod
    def validate_message(cls, value):

        if not value.strip():
            raise ValueError("Message cannot be empty")

        return value.strip()


# Job Scanner request model

class JobRequest(BaseModel):

    description: str = Field(
        min_length=1,
        max_length=10000
    )

    company: str = Field(
        default="",
        max_length=200
    )

    role: str = Field(
        default="",
        max_length=200
    )

    @field_validator("description")
    @classmethod
    def validate_description(cls, value):

        if not value.strip():
            raise ValueError(
                "Job description cannot be empty"
            )

        return value.strip()

    @field_validator("company", "role")
    @classmethod
    def clean_optional_fields(cls, value):

        return value.strip()


# URL Scanner request model

class URLRequest(BaseModel):

    url: str = Field(
        min_length=1,
        max_length=4096
    )

    @field_validator("url")
    @classmethod
    def validate_url(cls, value):

        if not value.strip():
            raise ValueError("URL cannot be empty")

        return value.strip()


# Home endpoint

@app.get("/")
def home():

    return {
        "application": "FraudFrame",
        "version": "0.4.0",
        "status": "running",
        "message": "Think before you trust."
    }


# Health check endpoint

@app.get("/api/health")
def health_check():

    return {
        "status": "healthy"
    }


# Message analysis endpoint

@app.post("/api/analyze/message")
def scan_message(request: MessageRequest):

    result = analyze_message(request.message)

    return {
        "success": True,
        "analysis": result,
        "disclaimer": (
            "This assessment identifies warning signs. "
            "It does not guarantee whether a message is safe."
        )
    }


# Job and internship analysis endpoint

@app.post("/api/analyze/job")
def scan_job(request: JobRequest):

    result = analyze_job(
        description=request.description,
        company=request.company,
        role=request.role
    )

    return {
        "success": True,
        "analysis": result,
        "disclaimer": (
            "This assessment identifies recruitment "
            "warning signs. It does not independently "
            "verify the employer or guarantee that "
            "a job offer is genuine."
        )
    }


# URL and phishing analysis endpoint

@app.post("/api/analyze/url")
def scan_url(request: URLRequest):

    try:

        result = analyze_url(request.url)

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    return {
        "success": True,
        "analysis": result,
        "disclaimer": (
            "This assessment identifies structural URL "
            "warning signs only. The website has not "
            "been visited or independently verified. "
            "A low risk score does not guarantee safety."
        )
    }
