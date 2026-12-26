
# ScamShield - Rule-based scam detection engine
# Version 0.2

import re

RULES = [
    {
        "category": "Payment request",
        "keywords": [
            "pay", "send money", "transfer money",
            "make payment", "transfer funds",
            "send payment", "upi transfer",
            "transfer to this upi id"
        ],
        "weight": 35
    },
    {
        "category": "Urgency",
        "keywords": [
            "immediately", "urgent", "act now",
            "limited time", "last chance",
            "right now", "as soon as possible"
        ],
        "weight": 20
    },
    {
        "category": "Upfront fee",
        "keywords": [
            "registration fee", "security deposit",
            "processing fee", "training fee",
            "joining fee", "activation fee",
            "refundable deposit"
        ],
        "weight": 30
    },
    {
        "category": "Sensitive information request",
        "keywords": [
            "share otp", "send otp",
            "share your otp", "send your otp",
            "provide your otp", "enter your otp",
            "tell me your otp",
            "share password", "send password",
            "share your password",
            "share pin", "share your pin",
            "share your cvv", "send your cvv"
        ],
        "weight": 45
    },
    {
        "category": "Suspicious reward",
        "keywords": [
            "lottery", "claim your prize",
            "guaranteed income", "free money",
            "claim your reward", "cash prize"
        ],
        "weight": 25
    },
    {
        "category": "Threat or pressure",
        "keywords": [
            "account blocked", "account suspended",
            "legal action", "account will be blocked",
            "arrest warrant", "digital arrest",
            "account will be suspended"
        ],
        "weight": 30
    },
    {
        "category": "Possible family impersonation",
        "keywords": [
            "hi mom", "hi dad",
            "hello mom", "hello dad",
            "hi mummy", "hi papa",
            "this is your son",
            "this is your daughter"
        ],
        "weight": 20,
        "requires": [
            "Changed contact number",
            "Payment request"
        ]
    },
    {
        "category": "Changed contact number",
        "keywords": [
            "new number", "temporary number",
            "temporary new number",
            "changed my number",
            "lost my phone",
            "using another number"
        ],
        "weight": 20,
        "requires": ["Payment request"]
    },
    {
        "category": "Emergency excuse",
        "keywords": [
            "dropped my phone",
            "phone is broken",
            "phone broke",
            "phone was stolen",
            "urgent bill",
            "medical emergency"
        ],
        "weight": 15,
        "requires": ["Payment request"]
    },
    {
        "category": "Suspicious task-based job",
        "keywords": [
            "liking youtube videos",
            "like youtube videos",
            "rating hotels",
            "rate hotels",
            "paid reviews",
            "recharge to complete tasks",
            "prepaid task"
        ],
        "weight": 30
    },
    {
        "category": "Unrealistic earnings",
        "keywords": [
            "earn without investment",
            "guaranteed daily income",
            "earn money instantly",
            "double your money",
            "guaranteed returns",
            "no work required"
        ],
        "weight": 25
    },
    {
        "category": "Suspicious link request",
        "keywords": [
            "click this link",
            "click the link below",
            "verify using this link",
            "update kyc using this link"
        ],
        "weight": 15
    }
]


def analyze_message(message):
    text = " ".join(message.lower().split())

    score = 0
    evidence = []
    detected = {}

    # Stage 1: Identify matching keywords
    for rule in RULES:
        matches = []

        for keyword in rule["keywords"]:
            pattern = r"\b" + re.escape(keyword) + r"\b"

            if re.search(pattern, text):
                matches.append(keyword)

        if matches:
            detected[rule["category"]] = matches

    # Stage 2: Apply contextual requirements
    for rule in RULES:
        category = rule["category"]

        if category not in detected:
            continue

        requirements = rule.get("requires", [])

        if not all(
            item in detected for item in requirements
        ):
            continue

        score += rule["weight"]

        evidence.append({
            "category": category,
            "matched_keywords": detected[category],
            "weight": rule["weight"]
        })

    categories = {
        item["category"] for item in evidence
    }

    # Stage 3: Detect combined scam patterns
    family_pattern = {
        "Possible family impersonation",
        "Changed contact number",
        "Payment request",
        "Urgency"
    }

    if family_pattern.issubset(categories):
        score += 10

        evidence.append({
            "category": "Family impersonation pattern",
            "matched_keywords": [
                "Family identity claim",
                "Changed contact number",
                "Urgent payment request"
            ],
            "weight": 10
        })

    # Stage 4: Limit the score
    score = min(score, 100)

    # Stage 5: Determine risk level
    if score >= 70:
        risk_level = "High"

        if "Family impersonation pattern" in {
            item["category"] for item in evidence
        }:
            recommendation = (
                "Possible family impersonation scam. "
                "Do not transfer money. Call your family "
                "member using their previously known "
                "phone number and verify the request."
            )
        else:
            recommendation = (
                "Do not send money or sensitive information. "
                "Verify the sender independently."
            )

    elif score >= 30:
        risk_level = "Medium"

        recommendation = (
            "Proceed cautiously and verify the message "
            "through official channels."
        )

    else:
        risk_level = "Low"

        recommendation = (
            "Few warning signs detected. "
            "This does not guarantee safety."
        )

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "evidence": evidence,
        "recommendation": recommendation
    }


if __name__ == "__main__":
    message = input("Enter a suspicious message: ")

    if not message.strip():
        print("Please enter a valid message.")

    else:
        result = analyze_message(message)

        print("\n--- ScamShield Investigation ---")
        print("Risk Score:", result["risk_score"], "/ 100")
        print("Risk Level:", result["risk_level"])

        print("\nDetected Warning Signs:")

        for item in result["evidence"]:
            print("-", item["category"])
            print(
                "  Evidence:",
                ", ".join(item["matched_keywords"])
            )

        print("\nRecommendation:")
        print(result["recommendation"])
