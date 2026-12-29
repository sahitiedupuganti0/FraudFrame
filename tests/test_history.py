"""Day 8 regression tests for FraudFrame history and analytics.

Run from the project root with python -m pytest tests/test_history.py -v.
Every test gets a separate temporary SQLite file. No live server is needed.
"""

import sqlite3
from contextlib import closing
from pathlib import Path

import pytest


@pytest.fixture
def history(tmp_path, monkeypatch):
    """Redirect database access before the history service or app is imported."""
    from backend import database

    test_db = (tmp_path / "history-test.db").resolve()
    real_connect = sqlite3.connect

    def connect_only_to_test_db(database, *args, **kwargs):
        if Path(database).resolve() != test_db:
            pytest.fail("Blocked SQLite access outside the temporary test database")
        return real_connect(database, *args, **kwargs)

    # Restore database settings as soon as this fixture finishes.
    with monkeypatch.context() as patch:
        patch.setattr(sqlite3, "connect", connect_only_to_test_db)
        patch.setattr(database, "DATA_DIR", tmp_path)
        patch.setattr(database, "DATABASE_PATH", test_db)

        database.initialize_database()
        assert test_db.is_file(), "The temporary database was not created"

        from backend import history_service
        yield history_service


class TestHistoryStorage:
    """Exercise real SQLite reads and writes without a browser or HTTP client."""

    def test_fresh_database_is_empty(self, history):
        page = history.get_investigations("alice")
        assert page["total"] == 0
        assert page["records"] == []
        assert history.get_analytics("alice")["total_investigations"] == 0

    def test_reinitializing_keeps_saved_record(self, history):
        from backend import database

        record = history.save_investigation("alice", "message", 85, [])
        database.initialize_database()
        page = history.get_investigations("alice")
        assert page["total"] == 1
        assert page["records"] == [record]
        assert record["created_at"]
        assert "owner_id" not in record

    @pytest.mark.parametrize("score, level", [
        (0, "low"), (29, "low"), (30, "medium"),
        (69, "medium"), (70, "high"), (100, "high"),
    ])
    def test_risk_boundaries(self, history, score, level):
        record = history.save_investigation("alice", "message", score, [])
        assert record["risk_score"] == score
        assert record["risk_level"] == level

    def test_owner_cannot_read_or_delete_another_record(self, history):
        record = history.save_investigation("alice", "qr", 60, [])
        assert history.get_investigations("bob")["records"] == []
        assert not history.delete_investigation("bob", record["id"])
        assert history.get_investigations("alice")["records"] == [record]
        assert history.delete_investigation("alice", record["id"])
        assert history.get_investigations("alice")["total"] == 0

    def test_clear_only_removes_one_owners_records(self, history):
        history.save_investigation("alice", "job", 85, [])
        history.save_investigation("alice", "message", 0, [])
        other = history.save_investigation("bob", "url", 60, [])
        assert history.clear_investigations("alice") == 2
        assert history.get_investigations("alice")["total"] == 0
        assert history.get_investigations("bob")["records"] == [other]

    def test_pagination_has_no_missing_or_duplicate_records(self, history):
        # Twelve rows exercise a full first page and a partial second page.
        saved = [
            history.save_investigation("alice", "message", score, [])
            for score in range(12)
        ]
        first = history.get_investigations("alice", limit=10, offset=0)
        second = history.get_investigations("alice", limit=10, offset=10)
        assert first["total"] == second["total"] == 12
        assert len(first["records"]) == 10
        assert len(second["records"]) == 2
        actual = [row["id"] for row in first["records"] + second["records"]]
        assert actual == [row["id"] for row in reversed(saved)]

    def test_combined_filters(self, history):
        chosen = history.save_investigation("alice", "job", 100, [])
        history.save_investigation("alice", "job", 0, [])
        history.save_investigation("alice", "url", 85, [])
        history.save_investigation("bob", "job", 100, [])
        page = history.get_investigations(
            "alice", scanner_type="job", risk_level="high"
        )
        assert page["total"] == 1
        assert page["records"] == [chosen]

    def test_analytics_match_the_five_scanner_example(self, history):
        scores = {"message": 85, "job": 100, "url": 60, "screenshot": 85, "qr": 60}
        for scanner, score in scores.items():
            history.save_investigation("alice", scanner, score, [])
        history.save_investigation("bob", "url", 0, [])

        stats = history.get_analytics("alice")
        assert stats["total_investigations"] == 5
        assert stats["average_risk_score"] == 78
        assert stats["risk_distribution"] == {"high": 3, "medium": 2, "low": 0}
        assert stats["scanner_distribution"] == {scanner: 1 for scanner in scores}
        assert len(stats["recent_investigations"]) == 5


@pytest.fixture
def client(history):
    """Start FastAPI in this test process after SQLite has been redirected."""
    from fastapi.testclient import TestClient
    from backend.main import app

    with TestClient(app) as test_client:
        yield test_client


# Synthetic test values. These do not come from a user's browser.
ALICE = {"X-History-Token": "a" * 64}
BOB = {"X-History-Token": "b" * 64}
SAMPLE = {"scanner_type": "message", "risk_score": 85}


class TestHistoryAPI:
    """Test the registered FastAPI endpoints, including access checks."""

    @pytest.mark.parametrize("path", ["/api/history", "/api/analytics"])
    def test_missing_token(self, client, path):
        assert client.get(path).status_code == 401

    def test_invalid_token(self, client):
        response = client.get("/api/history", headers={"X-History-Token": "bad"})
        assert response.status_code == 401

    def test_save_read_and_analytics(self, client):
        saved = client.post("/api/history", headers=ALICE, json=SAMPLE)
        assert saved.status_code == 201
        record = saved.json()["record"]
        assert record["scanner_type"] == "message"
        assert record["risk_level"] == "high"
        assert record["risk_score"] == 85
        assert record["evidence_categories"] == []
        assert "owner_id" not in record

        page = client.get("/api/history", headers=ALICE)
        assert page.status_code == 200
        assert page.json()["records"] == [record]
        stats = client.get("/api/analytics", headers=ALICE).json()
        assert stats["total_investigations"] == 1
        assert stats["average_risk_score"] == 85
        assert client.get("/api/analytics", headers=BOB).json()["total_investigations"] == 0

    @pytest.mark.parametrize("bad_score", [-1, 101, True, "85"])
    def test_bad_score_is_rejected(self, client, bad_score):
        body = {**SAMPLE, "risk_score": bad_score}
        assert client.post("/api/history", headers=ALICE, json=body).status_code == 422
        assert client.get("/api/history", headers=ALICE).json()["total"] == 0

    def test_raw_message_field_is_rejected(self, client):
        body = {**SAMPLE, "message": "PRIVACY_TEST_2026"}
        response = client.post("/api/history", headers=ALICE, json=body)
        assert response.status_code == 422
        assert client.get("/api/history", headers=ALICE).json()["total"] == 0

    def test_summary_does_not_store_browser_token_or_free_text(self, client):
        from backend import database

        body = {**SAMPLE, "evidence_categories": ["PRIVACY_TEST_2026"]}
        response = client.post("/api/history", headers=ALICE, json=body)
        assert response.status_code == 201
        assert response.json()["record"]["evidence_categories"] == []
        with closing(sqlite3.connect(database.DATABASE_PATH)) as db:
            rows = db.execute("SELECT * FROM investigations").fetchall()
        assert len(rows) == 1
        assert ALICE["X-History-Token"] not in str(rows)
        assert "PRIVACY_TEST_2026" not in str(rows)

    def test_delete_respects_ownership(self, client):
        saved = client.post("/api/history", headers=ALICE, json=SAMPLE)
        record_id = saved.json()["record"]["id"]
        path = f"/api/history/{record_id}"
        assert client.delete(path, headers=BOB).status_code == 404
        assert client.get("/api/history", headers=ALICE).json()["total"] == 1
        assert client.delete(path, headers=ALICE).status_code == 200
        assert client.get("/api/history", headers=ALICE).json()["total"] == 0

    def test_clear_is_scoped_and_updates_analytics(self, client):
        for headers in (ALICE, ALICE, BOB):
            saved = client.post("/api/history", headers=headers, json=SAMPLE)
            assert saved.status_code == 201
        assert client.delete("/api/history", headers=ALICE).status_code == 200
        for headers, expected in ((ALICE, 0), (BOB, 1)):
            assert client.get("/api/history", headers=headers).json()["total"] == expected
            stats = client.get("/api/analytics", headers=headers).json()
            assert stats["total_investigations"] == expected
            assert stats["risk_distribution"]["high"] == expected
