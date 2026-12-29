
import sqlite3
from pathlib import Path
from contextlib import contextmanager


# Database configuration

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"

DATABASE_PATH = DATA_DIR / "scamshield.db"


@contextmanager
def get_db_connection():
    """
    Open a database connection and ensure that
    it is closed after use.
    """

    DATA_DIR.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(
        str(DATABASE_PATH),
        timeout=5
    )

    connection.row_factory = sqlite3.Row

    try:
        connection.execute("PRAGMA foreign_keys = ON")

        yield connection

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def initialize_database():
    """
    Create the investigation table and indexes
    if they do not already exist.
    """

    with get_db_connection() as connection:

        connection.execute("""
            CREATE TABLE IF NOT EXISTS investigations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,

                owner_id TEXT NOT NULL,

                scanner_type TEXT NOT NULL
                    CHECK (
                        scanner_type IN (
                            'message',
                            'job',
                            'url',
                            'screenshot',
                            'qr'
                        )
                    ),

                risk_score INTEGER NOT NULL
                    CHECK (
                        risk_score BETWEEN 0 AND 100
                    ),

                risk_level TEXT NOT NULL
                    CHECK (
                        risk_level IN (
                            'low',
                            'medium',
                            'high'
                        )
                    ),

                evidence_categories TEXT NOT NULL
                    DEFAULT '[]',

                created_at TEXT NOT NULL,

                CHECK (
                    (risk_score < 30
                        AND risk_level = 'low')
                    OR
                    (risk_score BETWEEN 30 AND 69
                        AND risk_level = 'medium')
                    OR
                    (risk_score >= 70
                        AND risk_level = 'high')
                )
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_investigations_owner_created

            ON investigations (
                owner_id,
                created_at DESC
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_investigations_owner_risk

            ON investigations (
                owner_id,
                risk_level
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_investigations_owner_scanner

            ON investigations (
                owner_id,
                scanner_type
            )
        """)
