"""Regression tests for the Day 9 contextual message rules."""

import pytest
from backend.detector import analyze_message


@pytest.mark.parametrize("message, category", [
    ("Dad, this is my new number. Transfer INR 7500 urgently.",
     "Changed contact number"),
    ("Your courier requires a redelivery fee before handover.",
     "Delivery-related payment request"),
    ("Please deposit advance charges before the loan amount is released.",
     "Advance fee loan warning"),
    ("Use your UPI PIN to collect your cashback.",
     "UPI receipt or refund PIN request"),
    ("Open remote support and provide the session code.",
     "Remote access credential request"),
    ("Invest in trading for guaranteed returns with zero risk.",
     "Extreme investment promise"),
    ("Aapka account block ho jayega. OTP batao.",
     "Sensitive information request"),
])
def test_contextual_warning(message, category):
    result = analyze_message(message)
    assert result["risk_score"] >= 30
    assert category in {item["category"] for item in result["evidence"]}


@pytest.mark.parametrize("message", [
    "Never send your OTP to anyone.",
    "Do not pay a processing fee for this offer.",
    "Never enter your UPI PIN to receive a refund.",
    "My courier will arrive this evening.",
    "A loan statement is available for download.",
    "We use remote support for our weekly training.",
    "Please pay your water bill using the official website before the due date.",
])
def test_routine_or_preventive_message(message):
    assert analyze_message(message)["risk_score"] < 30


def test_warning_does_not_hide_later_request():
    result = analyze_message(
        "Never share your OTP with strangers. But send your OTP to me immediately."
    )
    assert result["risk_score"] >= 30
    assert "Sensitive information request" in {
        item["category"] for item in result["evidence"]
    }


def test_fake_official_portal_does_not_remove_pressure():
    result = analyze_message(
        "Pay your electricity bill through the official portal immediately "
        "or your connection will be disconnected."
    )
    assert result["risk_score"] >= 70


def test_evidence_matches_capped_score():
    result = analyze_message(
        "Pay registration fee immediately. Share your OTP. "
        "Your account will be blocked."
    )
    assert result["risk_score"] == min(
        100, sum(item["weight"] for item in result["evidence"])
    )
