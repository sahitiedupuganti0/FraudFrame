
from backend.detector import analyze_message


def test_fake_internship():
    result = analyze_message(
        "Pay Rs.999 registration fee immediately."
    )
    assert result["risk_score"] == 85
    assert result["risk_level"] == "High"


def test_otp_scam():
    result = analyze_message(
        "Share OTP immediately or your account will be blocked."
    )
    assert result["risk_score"] == 95
    assert result["risk_level"] == "High"


def test_normal_message():
    result = analyze_message(
        "Your DBMS class starts at 10 AM tomorrow."
    )
    assert result["risk_score"] == 0
    assert result["risk_level"] == "Low"


def test_payment_reminder():
    result = analyze_message(
        "Please pay your electricity bill."
    )
    assert result["risk_score"] == 35
    assert result["risk_level"] == "Medium"


def test_suspicious_reward():
    result = analyze_message("Claim your prize now.")
    assert result["risk_score"] == 25


def test_maximum_score():
    result = analyze_message(
        "Pay registration fee immediately. Share OTP. "
        "Claim your prize or your account will be blocked."
    )
    assert result["risk_score"] == 100


def test_case_insensitivity():
    result = analyze_message(
        "PAY REGISTRATION FEE IMMEDIATELY"
    )
    assert result["risk_score"] == 85


def test_word_boundary():
    result = analyze_message("Today is payday.")
    assert result["risk_score"] == 0


def test_duplicate_keywords():
    result = analyze_message("Pay pay pay pay")
    assert result["risk_score"] == 35


def test_evidence():
    result = analyze_message(
        "Pay registration fee immediately."
    )
    categories = [
        item["category"] for item in result["evidence"]
    ]

    assert "Payment request" in categories
    assert "Urgency" in categories
    assert "Upfront fee" in categories
