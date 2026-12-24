
# ScamShield - Rule-based scam detection engine
# Version 0.1

import re

RULES = [
    {
        "category": "Payment request",
        "keywords": ["pay", "send money", "transfer money",
                     "make payment"],
        "weight": 35
    },
    {
        "category": "Urgency",
        "keywords": ["immediately", "urgent", "act now",
                     "limited time", "last chance"],
        "weight": 20
    },
    {
        "category": "Upfront fee",
        "keywords": ["registration fee", "security deposit",
                     "processing fee", "training fee"],
        "weight": 30
    },
    {
        "category": "Sensitive information request",
        "keywords": ["share otp", "send otp", "share password",
                     "send password", "share pin"],
        "weight": 45
    },
    {
        "category": "Suspicious reward",
        "keywords": ["lottery", "claim your prize",
                     "guaranteed income", "free money"],
        "weight": 25
    },
    {
        "category": "Threat or pressure",
        "keywords": ["account blocked", "account suspended",
                     "legal action", "account will be blocked"],
        "weight": 30
    }
]


def analyze_message(message):
    text = " ".join(message.lower().split())

    score = 0
    evidence = []

    for rule in RULES:
        matches = []

        for keyword in rule["keywords"]:
            pattern = r"\b" + re.escape(keyword) + r"\b"

            if re.search(pattern, text):
                matches.append(keyword)

        if matches:
            score += rule["weight"]

            evidence.append({
                "category": rule["category"],
                "matched_keywords": matches,
                "weight": rule["weight"]
            })

    score = min(score, 100)

    if score >= 70:
        risk_level = "High"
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
            print("  Evidence:",
                  ", ".join(item["matched_keywords"]))

        print("\nRecommendation:")
        print(result["recommendation"])


