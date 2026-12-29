# FraudFrame - Explainable rule-based scam detection engine
# Version 0.3
# Risk scores are heuristic warning indicators, not probabilities of fraud.

import re
import unicodedata

RULES = [{'category': 'Payment request',
  'keywords': ['pay',
               'send money',
               'transfer money',
               'make payment',
               'transfer funds',
               'send payment',
               'upi transfer',
               'transfer to this upi id',
               'verification payment',
               'advance payment'],
  'weight': 35,
  'patterns': ['\\b(?:transfer|send|deposit)\\s+(?:rs\\.?\\s*|inr\\s*|₹\\s*)\\d[\\d,]*(?:\\.\\d{1,2})?\\b',
               '\\b(?:transfer|send)\\s+\\d[\\d,]*\\s*(?:rupees|rs\\b|inr\\b)']},
 {'category': 'Urgency',
  'keywords': ['immediately',
               'urgent',
               'act now',
               'limited time',
               'last chance',
               'right now',
               'as soon as possible',
               'urgently',
               'without delay'],
  'weight': 20},
 {'category': 'Upfront fee',
  'keywords': ['registration fee',
               'security deposit',
               'processing fee',
               'training fee',
               'joining fee',
               'activation fee',
               'refundable deposit',
               'processing charges',
               'advance charges',
               'advance fee',
               'release fee',
               'verification fee',
               'activation charges',
               'advance deposit'],
  'weight': 30},
 {'category': 'Sensitive information request',
  'keywords': ['share otp',
               'send otp',
               'share your otp',
               'send your otp',
               'provide your otp',
               'enter your otp',
               'tell me your otp',
               'share password',
               'send password',
               'share your password',
               'share pin',
               'share your pin',
               'share your cvv',
               'send your cvv',
               'otp bhejo',
               'otp bhej do',
               'otp batao',
               'otp batayein',
               'send me your otp',
               'tell us your otp',
               'share your banking pin'],
  'weight': 45},
 {'category': 'Suspicious reward',
  'keywords': ['lottery',
               'claim your prize',
               'guaranteed income',
               'free money',
               'claim your reward',
               'cash prize'],
  'weight': 25},
 {'category': 'Threat or pressure',
  'keywords': ['account blocked',
               'account suspended',
               'legal action',
               'account will be blocked',
               'arrest warrant',
               'digital arrest',
               'account will be suspended',
               'account band ho jayega',
               'account block ho jayega',
               'connection will be disconnected',
               'power will be disconnected',
               'electricity will be disconnected'],
  'weight': 30},
 {'category': 'Possible family impersonation',
  'keywords': ['hi mom',
               'hi dad',
               'hello mom',
               'hello dad',
               'hi mummy',
               'hi papa',
               'this is your son',
               'this is your daughter',
               'hi ma',
               'hi maa',
               'hi amma',
               'hello mummy',
               'hello papa',
               'hi mum'],
  'weight': 20,
  'requires': ['Changed contact number', 'Payment request']},
 {'category': 'Changed contact number',
  'keywords': ['new number',
               'temporary number',
               'temporary new number',
               'changed my number',
               'lost my phone',
               'using another number',
               'different number',
               'temporary contact number',
               'old number is not working'],
  'weight': 20,
  'requires': ['Payment request']},
 {'category': 'Emergency excuse',
  'keywords': ['dropped my phone',
               'phone is broken',
               'phone broke',
               'phone was stolen',
               'urgent bill',
               'medical emergency',
               'phone got damaged',
               'phone stopped working'],
  'weight': 15,
  'requires': ['Payment request']},
 {'category': 'Suspicious task-based job',
  'keywords': ['liking youtube videos',
               'like youtube videos',
               'rating hotels',
               'rate hotels',
               'paid reviews',
               'recharge to complete tasks',
               'prepaid task'],
  'weight': 30},
 {'category': 'Unrealistic earnings',
  'keywords': ['earn without investment',
               'guaranteed daily income',
               'earn money instantly',
               'double your money',
               'guaranteed returns',
               'no work required',
               'guaranteed profit',
               'guaranteed profits',
               'risk-free returns',
               'double your investment',
               'assured returns'],
  'weight': 25},
 {'category': 'Suspicious link request',
  'keywords': ['click this link',
               'click the link below',
               'verify using this link',
               'update kyc using this link'],
  'weight': 15},
 {'category': 'Delivery-related payment request',
  'keywords': ['verification payment',
               'redelivery fee',
               'delivery verification fee',
               'address verification fee',
               'customs clearance fee'],
  'weight': 35,
  'context': ['\\b(?:parcel|package|delivery|courier|shipment)\\b']},
 {'category': 'UPI receipt or refund PIN request',
  'keywords': [],
  'patterns': ['\\b(?:enter|provide|type|share|submit|use|confirm)\\s+(?:your\\s+|the\\s+)?(?:upi\\s+pin|payment\\s+pin|upi\\s+passcode)\\b'],
  'weight': 65,
  'context': ['\\b(?:receive|collect|claim|refund|cashback|credit\\s+your\\s+account)\\b']},
 {'category': 'Advance fee loan warning',
  'keywords': ['advance charges',
               'advance fee',
               'advance deposit',
               'release fee',
               'processing fee',
               'processing charges',
               'security deposit'],
  'weight': 35,
  'context': ['\\b(?:loan|credit approval|loan amount|loan disbursement|borrow)\\b']},
 {'category': 'Remote access credential request',
  'keywords': [],
  'patterns': ['\\b(?:give|send|share|provide|tell)\\s+(?:(?:us|me|them)\\s+)?(?:your\\s+|the\\s+)?(?:access '
               'code|session code|remote code|connection code|remote access id)\\b'],
  'weight': 65,
  'context': ['\\b(?:remote\\s+(?:access|support|desktop|control)|screen\\s+sharing|anydesk|teamviewer|quick\\s+assist)\\b']},
 {'category': 'Extreme investment promise',
  'keywords': ['zero risk',
               'risk free',
               'risk-free',
               'double your investment',
               'double your money'],
  'weight': 40,
  'context': ['\\b(?:invest(?:ment|ments|ing)?|trading|returns|profit|profits)\\b']},
 {'category': 'Authority impersonation with payment',
  'keywords': ['digital arrest', 'arrest warrant', 'verification account'],
  'weight': 20,
  'requires': ['Payment request'],
  'context': ['\\b(?:police|officer|court|customs|arrest|investigation)\\b']}]

# Split explicit warning clauses so an independent request after "but" or a
# sentence boundary can still be detected.
CLAUSE_SEPARATOR = re.compile(
    r"(?<=[.!?])\s+|[;\n]+|\b(?:but|however|instead|unless|except|then)\b"
)

NEGATED_ACTION = re.compile(
    r"\b(?:never|do\s+not|don't|must\s+not|should\s+not|please\s+don't|avoid)"
    r"\s+(?:(?:ever|actually|directly)\s+)?$"
)

NEGATED_PAYMENT = re.compile(
    r"\b(?:never|do\s+not|don't|must\s+not|should\s+not|avoid)\s+"
    r"(?:ever\s+)?(?:pay|send|transfer|deposit|paying|sending|transferring)"
    r"(?:\s+\w+){0,4}\s+$"
)


def normalize_message(message):
    """Normalize typography and whitespace without changing the message's meaning."""
    text = unicodedata.normalize("NFKC", message).lower()
    text = text.replace("\u2019", "'").replace("\u2018", "'")
    # Keep sentences separate while allowing whitespace in currency amounts.
    text = re.sub(r"\brs\.\s*(?=\d)", "rs ", text)
    return " ".join(text.split())


def is_negated(clause, match, category):
    """Recognize a limited set of explicit preventive phrases near the match."""
    prefix = clause[:match.start()]
    if NEGATED_ACTION.search(prefix):
        return True
    if category in {
        "Upfront fee", "Delivery-related payment request",
        "Advance fee loan warning",
    } and NEGATED_PAYMENT.search(prefix):
        return True
    return False


def match_rule(rule, clauses, text):
    """Search literal phrases and bounded regular expressions, one rule at a time."""
    if not all(re.search(pattern, text) for pattern in rule.get("context", [])):
        return []

    patterns = [
        r"\b" + re.escape(keyword) + r"\b"
        for keyword in rule.get("keywords", [])
    ] + rule.get("patterns", [])

    matches = []
    for clause in clauses:
        for pattern in patterns:
            for match in re.finditer(pattern, clause):
                if not is_negated(clause, match, rule["category"]):
                    matches.append(match.group(0))

    return list(dict.fromkeys(matches))


def analyze_message(message):
    text = normalize_message(message)
    clauses = CLAUSE_SEPARATOR.split(text)
    detected = {}
    evidence = []

    # Stage 1: Identify possible signals and their supporting text.
    for rule in RULES:
        matches = match_rule(rule, clauses, text)
        if matches:
            detected[rule["category"]] = matches

    # Stage 2: Apply dependencies. Repeated keywords count once per category.
    for rule in RULES:
        category = rule["category"]
        if category not in detected:
            continue
        if not all(item in detected for item in rule.get("requires", [])):
            continue
        evidence.append({
            "category": category,
            "matched_keywords": detected[category],
            "weight": rule["weight"],
        })

    categories = {item["category"] for item in evidence}

    # Stage 3: Recognize combinations of independent contextual signals.
    family_pattern = {
        "Possible family impersonation", "Changed contact number",
        "Payment request", "Urgency",
    }
    if family_pattern.issubset(categories):
        evidence.append({
            "category": "Family impersonation pattern",
            "matched_keywords": [
                "Family identity claim", "Changed contact number",
                "Urgent payment request",
            ],
            "weight": 10,
        })

    # A routine bill reminder alone is weak evidence when the text also
    # directs the reader to a stated official portal. This does not verify
    # the sender or portal. Keep the matched payment warning visible.
    if (
        categories == {"Payment request"}
        and re.search(r"\b(?:electricity|water|gas|utility|telephone|mobile|internet)\s+bill\b", text)
        and re.search(r"\b(?:official (?:portal|website|app|application)|due (?:date|by))\b", text)
        and not re.search(r"\b(?:disconnected|disconnect|blocked|suspend|penalty|today|tonight|otp|pin|qr|upi|link|transfer|officer)\b", text)
    ):
        evidence[0]["weight"] = 20

    score = min(sum(item["weight"] for item in evidence), 100)

    if score >= 70:
        risk_level = "High"
        if any(item["category"] == "Family impersonation pattern" for item in evidence):
            recommendation = (
                "Possible family impersonation scam. Do not transfer money. "
                "Call your family member using their previously known phone "
                "number and verify the request."
            )
        else:
            recommendation = (
                "Do not send money or sensitive information. "
                "Verify the sender independently."
            )
    elif score >= 30:
        risk_level = "Medium"
        recommendation = (
            "Proceed cautiously and verify the message through official channels."
        )
    else:
        risk_level = "Low"
        recommendation = "Few warning signs detected. This does not guarantee safety."

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "evidence": evidence,
        "recommendation": recommendation,
    }


if __name__ == "__main__":
    message = input("Enter a suspicious message: ")

    if not message.strip():
        print("Please enter a valid message.")

    else:
        result = analyze_message(message)

        print("\n--- FraudFrame Investigation ---")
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
