
# ScamShield - Job and Internship Detection Engine
# Version 0.1

import re

from backend.detector import analyze_message


JOB_RULES = [
    {
        "category": "Recruitment fee request",
        "keywords": [
            "registration fee",
            "joining fee",
            "training fee",
            "processing fee",
            "application fee",
            "interview fee",
            "placement fee",
            "onboarding fee"
        ],
        "weight": 35
    },
    {
        "category": "Suspicious deposit",
        "keywords": [
            "security deposit",
            "refundable deposit",
            "refundable fee",
            "refundable registration fee",
            "refundable amount",
            "advance payment"
        ],
        "weight": 25
    },
    {
        "category": "Guaranteed employment",
        "keywords": [
            "guaranteed job",
            "guaranteed placement",
            "100% job guarantee",
            "guaranteed selection",
            "assured placement"
        ],
        "weight": 25
    },
    {
        "category": "Unusual selection process",
        "keywords": [
            "no interview required",
            "without interview",
            "no interview",
            "direct selection",
            "instant selection",
            "no experience or skills required"
        ],
        "weight": 15
    },
    {
        "category": "Payment before employment",
        "keywords": [
            "pay to receive your offer letter",
            "pay before joining",
            "payment before joining",
            "pay to confirm your job",
            "pay to secure your position",
            "pay for offer letter",
            "fee to receive your offer letter"
        ],
        "weight": 35
    },
    {
        "category": "Suspicious earnings promise",
        "keywords": [
            "earn without working",
            "earn money instantly",
            "guaranteed daily income",
            "earn without investment",
            "unlimited income",
            "no work required"
        ],
        "weight": 25
    },
    {
        "category": "Suspicious recruitment tasks",
        "keywords": [
            "liking youtube videos",
            "like youtube videos",
            "rating hotels",
            "rate hotels",
            "paid reviews",
            "prepaid task",
            "recharge to complete tasks",
            "deposit to unlock tasks"
        ],
        "weight": 35
    },
    {
        "category": "Recruitment pressure",
        "keywords": [
            "limited vacancies",
            "join immediately",
            "pay immediately",
            "confirm your seat",
            "last chance",
            "offer expires today"
        ],
        "weight": 15
    },
    {
        "category": "Informal recruitment channel",
        "keywords": [
            "whatsapp",
            "telegram"
        ],
        "weight": 10
    }
]


# Avoid counting overlapping general and job-specific
# warning signs twice.

OVERLAPPING_CATEGORIES = {
    "Recruitment fee request": ["Upfront fee"],
    "Suspicious deposit": ["Upfront fee"],
    "Suspicious recruitment tasks": [
        "Suspicious task-based job"
    ],
    "Suspicious earnings promise": [
        "Unrealistic earnings"
    ],
    "Recruitment pressure": ["Urgency"]
}


def analyze_job(description, company="", role=""):

    text = re.sub(
        r"\s+", " ", description.lower()
    ).strip()

    general_result = analyze_message(description)

    evidence = [
        item.copy()
        for item in general_result["evidence"]
    ]

    job_evidence = []

    # Stage 1: Detect recruitment-specific warning signs

    for rule in JOB_RULES:

        matches = []

        for keyword in rule["keywords"]:

            pattern = (
                r"\b" + re.escape(keyword) + r"\b"
            )

            if re.search(pattern, text):
                matches.append(keyword)

        if matches:

            job_evidence.append({
                "category": rule["category"],
                "matched_keywords": matches,
                "weight": rule["weight"]
            })

    # Stage 2: Avoid overlapping general indicators

    excluded = set()

    for item in job_evidence:

        excluded.update(
            OVERLAPPING_CATEGORIES.get(
                item["category"], []
            )
        )

    evidence = [
        item for item in evidence
        if item["category"] not in excluded
    ]

    # Stage 3: Informal channels alone are not fraud

    other_indicators = evidence + [
        item for item in job_evidence
        if item["category"] !=
        "Informal recruitment channel"
    ]

    if not other_indicators:

        job_evidence = [
            item for item in job_evidence
            if item["category"] !=
            "Informal recruitment channel"
        ]

    evidence.extend(job_evidence)

    # Stage 4: Calculate final risk score

    score = min(
        sum(item["weight"] for item in evidence),
        100
    )

    # Stage 5: Determine risk level

    if score >= 70:

        risk_level = "High"

        recommendation = (
            "Multiple recruitment warning signs detected. "
            "Do not send money or sensitive information. "
            "Verify the employer through its official "
            "careers website before proceeding."
        )

    elif score >= 30:

        risk_level = "Medium"

        recommendation = (
            "Proceed cautiously. Verify the recruiter, "
            "company website and job listing independently. "
            "Avoid paying recruitment fees."
        )

    else:

        risk_level = "Low"

        recommendation = (
            "Few recruitment warning signs detected. "
            "This does not confirm that the employer "
            "or job offer is genuine."
        )

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "evidence": evidence,
        "recommendation": recommendation,
        "company": company.strip(),
        "role": role.strip(),
        "verification_status": "Not independently verified"
    }
