
import json
from datetime import datetime, timezone

from backend.database import get_db_connection


SCANNER_TYPES = (
    "message",
    "job",
    "url",
    "screenshot",
    "qr",
)

RISK_LEVELS = (
    "low",
    "medium",
    "high",
)


def validate_owner(owner_id):
    if (
        not isinstance(owner_id, str)
        or not owner_id.strip()
        or len(owner_id) > 128
    ):
        raise ValueError("Invalid investigation owner.")

    return owner_id.strip()


def get_risk_level(score):
    if score >= 70:
        return "high"

    if score >= 30:
        return "medium"

    return "low"


def serialize_record(row):
    record = dict(row)

    record["evidence_categories"] = json.loads(
        record["evidence_categories"]
    )

    record.pop("owner_id", None)

    return record


def save_investigation(
    owner_id,
    scanner_type,
    risk_score,
    evidence_categories,
):
    owner_id = validate_owner(owner_id)

    if scanner_type not in SCANNER_TYPES:
        raise ValueError("Invalid scanner type.")

    if (
        type(risk_score) is not int
        or not 0 <= risk_score <= 100
    ):
        raise ValueError("Invalid risk score.")

    if not isinstance(evidence_categories, list):
        raise ValueError(
            "Evidence categories must be a list."
        )

    if len(evidence_categories) > 30:
        raise ValueError("Too many evidence categories.")

    categories = []

    for category in evidence_categories:
        if (
            not isinstance(category, str)
            or not category.strip()
            or len(category) > 100
        ):
            raise ValueError("Invalid evidence category.")

        category = category.strip()

        if category not in categories:
            categories.append(category)

    risk_level = get_risk_level(risk_score)

    created_at = datetime.now(
        timezone.utc
    ).isoformat(timespec="milliseconds")

    with get_db_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO investigations (
                owner_id,
                scanner_type,
                risk_score,
                risk_level,
                evidence_categories,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                owner_id,
                scanner_type,
                risk_score,
                risk_level,
                json.dumps(categories),
                created_at,
            ),
        )

        row = connection.execute(
            """
            SELECT *
            FROM investigations
            WHERE id = ? AND owner_id = ?
            """,
            (cursor.lastrowid, owner_id),
        ).fetchone()

        return serialize_record(row)


def get_investigations(
    owner_id,
    scanner_type=None,
    risk_level=None,
    limit=50,
    offset=0,
):
    owner_id = validate_owner(owner_id)

    if type(limit) is not int or not 1 <= limit <= 100:
        raise ValueError("Invalid result limit.")

    if type(offset) is not int or offset < 0:
        raise ValueError("Invalid offset.")

    conditions = ["owner_id = ?"]
    parameters = [owner_id]

    if scanner_type is not None:
        if scanner_type not in SCANNER_TYPES:
            raise ValueError("Invalid scanner type.")

        conditions.append("scanner_type = ?")
        parameters.append(scanner_type)

    if risk_level is not None:
        if risk_level not in RISK_LEVELS:
            raise ValueError("Invalid risk level.")

        conditions.append("risk_level = ?")
        parameters.append(risk_level)

    where_clause = " AND ".join(conditions)

    with get_db_connection() as connection:
        total = connection.execute(
            f"""
            SELECT COUNT(*)
            FROM investigations
            WHERE {where_clause}
            """,
            parameters,
        ).fetchone()[0]

        rows = connection.execute(
            f"""
            SELECT *
            FROM investigations
            WHERE {where_clause}
            ORDER BY created_at DESC, id DESC
            LIMIT ? OFFSET ?
            """,
            parameters + [limit, offset],
        ).fetchall()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "records": [
            serialize_record(row)
            for row in rows
        ],
    }


def delete_investigation(owner_id, investigation_id):
    owner_id = validate_owner(owner_id)

    if (
        type(investigation_id) is not int
        or investigation_id <= 0
    ):
        raise ValueError("Invalid investigation ID.")

    with get_db_connection() as connection:
        cursor = connection.execute(
            """
            DELETE FROM investigations
            WHERE id = ? AND owner_id = ?
            """,
            (investigation_id, owner_id),
        )

        return cursor.rowcount > 0


def clear_investigations(owner_id):
    owner_id = validate_owner(owner_id)

    with get_db_connection() as connection:
        cursor = connection.execute(
            """
            DELETE FROM investigations
            WHERE owner_id = ?
            """,
            (owner_id,),
        )

        return cursor.rowcount


def get_analytics(owner_id):
    owner_id = validate_owner(owner_id)

    risk_distribution = {
        level: 0
        for level in RISK_LEVELS
    }

    scanner_distribution = {
        scanner: 0
        for scanner in SCANNER_TYPES
    }

    with get_db_connection() as connection:
        summary = connection.execute(
            """
            SELECT
                COUNT(*) AS total,
                AVG(risk_score) AS average_score
            FROM investigations
            WHERE owner_id = ?
            """,
            (owner_id,),
        ).fetchone()

        risk_rows = connection.execute(
            """
            SELECT risk_level, COUNT(*) AS count
            FROM investigations
            WHERE owner_id = ?
            GROUP BY risk_level
            """,
            (owner_id,),
        ).fetchall()

        scanner_rows = connection.execute(
            """
            SELECT scanner_type, COUNT(*) AS count
            FROM investigations
            WHERE owner_id = ?
            GROUP BY scanner_type
            """,
            (owner_id,),
        ).fetchall()

        recent_rows = connection.execute(
            """
            SELECT *
            FROM investigations
            WHERE owner_id = ?
            ORDER BY created_at DESC, id DESC
            LIMIT 5
            """,
            (owner_id,),
        ).fetchall()

    for row in risk_rows:
        risk_distribution[row["risk_level"]] = row["count"]

    for row in scanner_rows:
        scanner_distribution[row["scanner_type"]] = row["count"]

    return {
        "total_investigations": summary["total"],
        "average_risk_score": (
            round(summary["average_score"], 2)
            if summary["average_score"] is not None
            else None
        ),
        "risk_distribution": risk_distribution,
        "scanner_distribution": scanner_distribution,
        "recent_investigations": [
            serialize_record(row)
            for row in recent_rows
        ],
    }
