from fastapi import FastAPI
from pydantic import BaseModel, Field, field_validator
from backend.detector import analyze_message

app = FastAPI(
    title="ScamShield API",
    description="Explainable digital fraud risk analysis",
    version="0.1.0"
)


class MessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)

    @field_validator("message")
    @classmethod
    def validate_message(cls, value):
        if not value.strip():
            raise ValueError("Message cannot be empty")
        return value.strip()


@app.get("/")
def home():
    return {
        "application": "ScamShield",
        "version": "0.1.0",
        "status": "running",
        "message": "Think before you trust."
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy"
    }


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
