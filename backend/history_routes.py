
import hashlib
import re

from typing import Annotated, Literal

from fastapi import (
    APIRouter,
    Header,
    HTTPException,
    Query,
    Depends,
)

from pydantic import BaseModel, Field, ConfigDict

from backend.database import initialize_database

from backend.history_service import (
    save_investigation,
    get_investigations,
    delete_investigation,
    clear_investigations,
    get_analytics,
)


router = APIRouter(
    prefix="/api",
    tags=["Investigation History"],
)


ScannerType = Literal[
    "message",
    "job",
    "url",
    "screenshot",
    "qr",
]

RiskLevel = Literal[
    "low",
    "medium",
    "high",
]


class SaveInvestigationRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    scanner_type: ScannerType

    risk_score: int = Field(
        ge=0,
        le=100,
        strict=True,
    )

    evidence_categories: list[str] = Field(
        default_factory=list,
        max_length=30,
    )


def get_owner_id(
    x_history_token: Annotated[
        str | None,
        Header()
    ] = None,
):
    if (
        not x_history_token
        or not re.fullmatch(
            r"[a-f0-9]{64}",
            x_history_token,
        )
    ):
        raise HTTPException(
            status_code=401,
            detail="Valid history access token required.",
        )

    return hashlib.sha256(
        x_history_token.encode("utf-8")
    ).hexdigest()


OwnerID = Annotated[
    str,
    Depends(get_owner_id)
]


@router.post("/history", status_code=201)
def create_history(
    request: SaveInvestigationRequest,
    owner_id: OwnerID,
):
    try:
        initialize_database()

        # Store no arbitrary evidence text.
        # Category allowlisting will be added
        # before enabling category persistence.

        record = save_investigation(
            owner_id=owner_id,
            scanner_type=request.scanner_type,
            risk_score=request.risk_score,
            evidence_categories=[],
        )

        return {
            "success": True,
            "record": record,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error


@router.get("/history")
def read_history(
    owner_id: OwnerID,

    scanner_type: ScannerType | None = None,

    risk_level: RiskLevel | None = None,

    limit: int = Query(
        default=50,
        ge=1,
        le=100,
    ),

    offset: int = Query(
        default=0,
        ge=0,
    ),
):
    initialize_database()

    history = get_investigations(
        owner_id=owner_id,
        scanner_type=scanner_type,
        risk_level=risk_level,
        limit=limit,
        offset=offset,
    )

    return {
        "success": True,
        **history,
    }


@router.delete("/history/{investigation_id}")
def remove_history(
    investigation_id: int,
    owner_id: OwnerID,
):
    if investigation_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid investigation ID.",
        )

    initialize_database()

    deleted = delete_investigation(
        owner_id,
        investigation_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Investigation not found.",
        )

    return {
        "success": True,
        "message": "Investigation deleted.",
    }


@router.delete("/history")
def remove_all_history(
    owner_id: OwnerID,
):
    initialize_database()

    deleted_count = clear_investigations(
        owner_id
    )

    return {
        "success": True,
        "deleted_count": deleted_count,
    }


@router.get("/analytics")
def read_analytics(
    owner_id: OwnerID,
):
    initialize_database()

    analytics = get_analytics(
        owner_id
    )

    return {
        "success": True,
        **analytics,
    }
