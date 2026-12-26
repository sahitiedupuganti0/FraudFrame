
from backend.job_detector import analyze_job


# Test 1: Fake internship

def test_fake_internship():

    result = analyze_job(
        "Congratulations! You have been selected "
        "for an internship. Pay Rs.999 registration "
        "fee immediately. No interview required."
    )

    assert result["risk_score"] == 100
    assert result["risk_level"] == "High"


# Test 2: Normal internship

def test_normal_internship():

    result = analyze_job(
        "We are hiring software development interns. "
        "Candidates should know Python and Java. "
        "Apply through our official careers portal."
    )

    assert result["risk_score"] == 0
    assert result["risk_level"] == "Low"


# Test 3: WhatsApp alone is not fraud

def test_whatsapp_only():

    result = analyze_job(
        "Your interview is scheduled for Monday. "
        "Contact HR on WhatsApp for further details."
    )

    assert result["risk_score"] == 0


# Test 4: Recruitment fee detection

def test_recruitment_fee():

    result = analyze_job(
        "Submit your registration fee to proceed."
    )

    categories = [
        item["category"]
        for item in result["evidence"]
    ]

    assert "Recruitment fee request" in categories
    assert result["risk_score"] >= 35


# Test 5: Task-based job scam

def test_task_based_job():

    result = analyze_job(
        "Earn money by liking YouTube videos "
        "and rating hotels. Deposit to unlock tasks. "
        "Contact us on Telegram."
    )

    categories = [
        item["category"]
        for item in result["evidence"]
    ]

    assert "Suspicious recruitment tasks" in categories
    assert result["risk_score"] >= 35


# Test 6: Guaranteed employment

def test_guaranteed_employment():

    result = analyze_job(
        "Guaranteed job without interview. "
        "Pay the joining fee immediately."
    )

    assert result["risk_level"] == "High"


# Test 7: Refundable deposit

def test_refundable_deposit():

    result = analyze_job(
        "Pay a refundable deposit before joining."
    )

    categories = [
        item["category"]
        for item in result["evidence"]
    ]

    assert "Suspicious deposit" in categories


# Test 8: Company and role information

def test_company_and_role():

    result = analyze_job(
        description="Apply through our careers portal.",
        company="Example Technologies",
        role="Software Intern"
    )

    assert result["company"] == "Example Technologies"
    assert result["role"] == "Software Intern"

    assert (
        result["verification_status"]
        == "Not independently verified"
    )


# Test 9: Prevent duplicate category scoring

def test_overlapping_categories():

    result = analyze_job(
        "Registration fee required."
    )

    categories = [
        item["category"]
        for item in result["evidence"]
    ]

    assert "Recruitment fee request" in categories
    assert "Upfront fee" not in categories
    assert result["risk_score"] == 35


# Test 10: Maximum risk score

def test_maximum_score():

    result = analyze_job(
        "Guaranteed job without interview. "
        "Pay registration fee immediately. "
        "Security deposit required. "
        "Share your OTP. "
        "Contact us on Telegram."
    )

    assert result["risk_score"] == 100
    assert result["risk_level"] == "High"


# Test 11: Case-insensitive detection

def test_case_insensitive():

    result = analyze_job(
        "REGISTRATION FEE REQUIRED."
    )

    assert result["risk_score"] == 35


# Test 12: Optional information cleanup

def test_optional_fields_cleanup():

    result = analyze_job(
        description="Applications are open.",
        company="  Example Software  ",
        role="  Developer Intern  "
    )

    assert result["company"] == "Example Software"
    assert result["role"] == "Developer Intern"
