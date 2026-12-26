
import re
import ipaddress

from urllib.parse import urlsplit, unquote


# Known URL shortening services

URL_SHORTENERS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "rb.gy",
    "shorturl.at",
    "ow.ly",
    "buff.ly",
    "rebrand.ly",
    "tiny.cc"
}


# Suspicious URL keywords

SUSPICIOUS_KEYWORDS = [
    "login",
    "verify",
    "verification",
    "password",
    "update",
    "kyc",
    "reward",
    "claim",
    "lottery",
    "bonus",
    "urgent",
    "refund",
    "unlock",
    "otp",
    "suspended"
]


# Selected brands and recognized domains
# This is not a comprehensive ownership database.

BRAND_DOMAINS = {
    "google": ["google.com", "google.co.in"],
    "paypal": ["paypal.com"],
    "amazon": ["amazon.com", "amazon.in"],
    "microsoft": ["microsoft.com", "live.com"],
    "apple": ["apple.com"],
    "netflix": ["netflix.com"],
    "facebook": ["facebook.com"],
    "instagram": ["instagram.com"],
    "sbi": ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in"],
    "hdfc": ["hdfcbank.com", "hdfc.bank.in"],
    "icici": ["icicibank.com", "icici.bank.in"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "flipkart": ["flipkart.com"]
}


def analyze_url(url):

    url = url.strip()

    # Stage 1: Validate the input

    if not url:
        raise ValueError("URL cannot be empty")

    if len(url) > 4096:
        raise ValueError("URL exceeds the maximum length")

    if any(char.isspace() or ord(char) < 32
           or ord(char) == 127 for char in url):
        raise ValueError("URL contains invalid characters")

    if "\\" in url:
        raise ValueError("URL contains invalid backslashes")

    # Accept URLs without an explicit protocol

    if not re.match(
        r"^[a-zA-Z][a-zA-Z0-9+.-]*://", url
    ):
        if url.startswith("//"):
            url = "https:" + url
        else:
            url = "https://" + url

    try:

        parsed = urlsplit(url)

        scheme = parsed.scheme.lower()

        hostname = (
            parsed.hostname or ""
        ).lower().rstrip(".")

        port = parsed.port

    except ValueError:
        raise ValueError("Invalid URL structure")

    if scheme not in ("http", "https"):
        raise ValueError(
            "Only HTTP and HTTPS URLs are supported"
        )

    if not hostname:
        raise ValueError("URL must contain a hostname")

    # Stage 2: Identify the hostname type

    try:

        ipaddress.ip_address(hostname)

        is_ip = True

    except ValueError:

        is_ip = False

    if not is_ip:

        try:

            hostname = hostname.encode(
                "idna"
            ).decode("ascii")

        except UnicodeError:

            raise ValueError("Invalid domain name")

        labels = hostname.split(".")

        valid_label = re.compile(
            r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$"
        )

        if (
            len(hostname) > 253
            or len(labels) < 2
            or not all(
                valid_label.fullmatch(label)
                for label in labels
            )
            or labels[-1].isdigit()
        ):
            raise ValueError("Invalid domain name")

    else:

        labels = []

    evidence = []

    # Helper function to record warning signs

    def add_evidence(category, keywords, weight):

        evidence.append({
            "category": category,
            "matched_keywords": keywords,
            "weight": weight
        })

    # Rule 1: Unencrypted HTTP

    if scheme == "http":

        add_evidence(
            "Unencrypted HTTP connection",
            ["http"],
            15
        )

    # Rule 2: IP-based URL

    if is_ip:

        add_evidence(
            "IP-based hostname",
            [hostname],
            30
        )

    # Rule 3: URL shortener

    if hostname in URL_SHORTENERS:

        add_evidence(
            "URL shortening service",
            [hostname],
            20
        )

    # Rule 4: Suspicious keywords

    searchable_text = unquote(
        hostname + parsed.path + "?" + parsed.query
    ).lower()

    matched_keywords = []

    for keyword in SUSPICIOUS_KEYWORDS:

        pattern = (
            r"(?<![a-z0-9])"
            + re.escape(keyword)
            + r"(?![a-z0-9])"
        )

        if re.search(pattern, searchable_text):

            matched_keywords.append(keyword)

    if matched_keywords:

        add_evidence(
            "Suspicious URL keywords",
            matched_keywords,
            15
        )

    # Rule 5: Excessive hostname labels

    if not is_ip and len(labels) >= 5:

        add_evidence(
            "Excessive hostname labels",
            [str(len(labels)) + " hostname labels"],
            15
        )

    # Rule 6: Punycode detection

    punycode_labels = [
        label for label in labels
        if label.startswith("xn--")
    ]

    if punycode_labels:

        add_evidence(
            "Punycode hostname",
            punycode_labels,
            20
        )

    # Rule 7: Excessive URL length

    if len(url) > 200:

        add_evidence(
            "Unusually long URL",
            [str(len(url)) + " characters"],
            10
        )

    # Rule 8: Embedded user information

    if (
        parsed.username is not None
        or parsed.password is not None
    ):

        add_evidence(
            "Embedded user information",
            ["User information before hostname"],
            30
        )

    # Rule 9: Potential brand impersonation

    matched_brands = []

    if not is_ip:

        for brand, official_domains in BRAND_DOMAINS.items():

            recognized_domain = any(
                hostname == domain
                or hostname.endswith("." + domain)
                for domain in official_domains
            )

            brand_pattern = (
                r"(?<![a-z0-9])"
                + re.escape(brand)
                + r"(?![a-z0-9])"
            )

            if (
                re.search(brand_pattern, hostname)
                and not recognized_domain
            ):

                matched_brands.append(brand)

    if matched_brands:

        add_evidence(
            "Potential brand impersonation",
            matched_brands,
            30
        )

    # Rule 10: Excessive hostname hyphens

    if not is_ip and hostname.count("-") >= 3:

        add_evidence(
            "Excessive hostname hyphens",
            [str(hostname.count("-")) + " hyphens"],
            10
        )

    # Rule 11: Unusual port

    expected_port = 443 if scheme == "https" else 80

    if port is not None and port != expected_port:

        add_evidence(
            "Unusual network port",
            [str(port)],
            10
        )

    # Rule 12: Encoded URL characters

    encoded_characters = re.findall(
        r"%[0-9a-fA-F]{2}",
        parsed.path + parsed.query
    )

    if len(encoded_characters) >= 3:

        add_evidence(
            "Multiple encoded URL characters",
            [str(len(encoded_characters)) + " encoded characters"],
            10
        )

    # Stage 3: Calculate the final risk score

    score = min(
        sum(item["weight"] for item in evidence),
        100
    )

    # Stage 4: Generate recommendations

    if score >= 70:

        risk_level = "High"

        recommendation = (
            "Multiple suspicious URL indicators detected. "
            "Avoid opening the link or entering personal "
            "information. Visit the organization's official "
            "website independently."
        )

    elif score >= 30:

        risk_level = "Medium"

        recommendation = (
            "Proceed cautiously. Verify the actual domain "
            "and sender before opening the link. "
            "Do not submit passwords, OTPs or banking details."
        )

    else:

        risk_level = "Low"

        recommendation = (
            "Few structural warning signs detected. "
            "This does not confirm that the website is safe. "
            "Verify unfamiliar links independently."
        )

    # Stage 5: Return structured investigation results
    # Raw query values and embedded credentials are omitted.

    return {
        "risk_score": score,
        "risk_level": risk_level,
        "evidence": evidence,
        "recommendation": recommendation,
        "url_details": {
            "protocol": scheme.upper(),
            "hostname": hostname,
            "host_type": (
                "IP address" if is_ip else "Domain name"
            ),
            "port": port,
            "url_length": len(url),
            "has_query": bool(parsed.query),
            "has_fragment": bool(parsed.fragment),
            "has_userinfo": (
                parsed.username is not None
                or parsed.password is not None
            ),
            "is_shortened": hostname in URL_SHORTENERS,
            "website_visited": False
        },
        "verification_status": "Structural analysis only"
    }
