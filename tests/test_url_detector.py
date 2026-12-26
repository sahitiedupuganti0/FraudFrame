
import pytest

from backend.url_detector import analyze_url


# Helper function to extract evidence categories

def categories(result):

    return {
        item["category"]
        for item in result["evidence"]
    }


# Test 1: Normal HTTPS URL

def test_normal_url():

    result = analyze_url("https://www.google.com")

    assert result["risk_score"] == 0
    assert result["risk_level"] == "Low"


# Test 2: HTTP connection

def test_http_connection():

    result = analyze_url("http://example.com")

    assert result["risk_score"] == 15

    assert "Unencrypted HTTP connection" in categories(result)


# Test 3: IPv4 address

def test_ipv4_address():

    result = analyze_url("https://192.0.2.10")

    assert result["risk_score"] == 30

    assert "IP-based hostname" in categories(result)

    assert result["url_details"]["host_type"] == "IP address"


# Test 4: IPv6 address

def test_ipv6_address():

    result = analyze_url("https://[2001:db8::1]")

    assert result["risk_score"] == 30

    assert result["url_details"]["host_type"] == "IP address"


# Test 5: Suspicious IP-based URL

def test_suspicious_ip_url():

    result = analyze_url(
        "http://192.0.2.10/verify-account"
    )

    assert result["risk_score"] == 60
    assert result["risk_level"] == "Medium"


# Test 6: URL shortening service

def test_url_shortener():

    result = analyze_url("https://bit.ly/example")

    assert result["risk_score"] == 20

    assert result["url_details"]["is_shortened"] is True


# Test 7: Suspicious keywords

def test_suspicious_keywords():

    result = analyze_url(
        "https://example.com/verify-password"
    )

    assert result["risk_score"] == 15

    assert "Suspicious URL keywords" in categories(result)


# Test 8: Excessive hostname labels

def test_excessive_hostname_labels():

    result = analyze_url(
        "https://a.b.c.example.com"
    )

    assert "Excessive hostname labels" in categories(result)


# Test 9: Punycode hostname

def test_punycode_hostname():

    result = analyze_url(
        "https://xn--bcher-kva.example"
    )

    assert "Punycode hostname" in categories(result)


# Test 10: Unicode domain conversion

def test_unicode_hostname():

    result = analyze_url(
        "https://bücher.example"
    )

    assert result["url_details"]["hostname"] == (
        "xn--bcher-kva.example"
    )

    assert "Punycode hostname" in categories(result)


# Test 11: Unusually long URL

def test_long_url():

    url = "https://example.com/" + "a" * 250

    result = analyze_url(url)

    assert "Unusually long URL" in categories(result)


# Test 12: Embedded user information

def test_embedded_user_information():

    result = analyze_url(
        "https://paypal.com@example.com"
    )

    assert "Embedded user information" in categories(result)

    assert result["url_details"]["hostname"] == "example.com"

    assert result["url_details"]["has_userinfo"] is True


# Test 13: Potential brand impersonation

def test_brand_impersonation():

    result = analyze_url(
        "http://paypal-login-verify.example.com"
    )

    assert result["risk_score"] == 60

    assert "Potential brand impersonation" in categories(result)


# Test 14: Recognized brand domain

def test_recognized_brand_domain():

    result = analyze_url(
        "https://accounts.google.com"
    )

    assert "Potential brand impersonation" not in categories(result)


# Test 15: Misleading brand subdomain

def test_misleading_brand_subdomain():

    result = analyze_url(
        "https://google.com.example.com"
    )

    assert "Potential brand impersonation" in categories(result)


# Test 16: Excessive hostname hyphens

def test_excessive_hyphens():

    result = analyze_url(
        "https://one-two-three-four.example.com"
    )

    assert "Excessive hostname hyphens" in categories(result)


# Test 17: Unusual port

def test_unusual_port():

    result = analyze_url(
        "https://example.com:8080"
    )

    assert "Unusual network port" in categories(result)

    assert result["url_details"]["port"] == 8080


# Test 18: Standard HTTPS port

def test_standard_port():

    result = analyze_url(
        "https://example.com:443"
    )

    assert "Unusual network port" not in categories(result)


# Test 19: Encoded URL characters

def test_encoded_characters():

    result = analyze_url(
        "https://example.com/%61%62%63"
    )

    assert "Multiple encoded URL characters" in categories(result)


# Test 20: Maximum risk score

def test_maximum_score():

    result = analyze_url(
        "http://paypal.com@192.0.2.10:8080/"
        "verify-password/" + "a" * 250
    )

    assert result["risk_score"] == 100
    assert result["risk_level"] == "High"


# Test 21: Missing protocol

def test_missing_protocol():

    result = analyze_url("example.com")

    assert result["url_details"]["protocol"] == "HTTPS"

    assert result["url_details"]["hostname"] == "example.com"


# Test 22: Unsupported protocol

def test_unsupported_protocol():

    with pytest.raises(ValueError):

        analyze_url("ftp://example.com")


# Test 23: Empty URL

def test_empty_url():

    with pytest.raises(ValueError):

        analyze_url("")


# Test 24: Whitespace-only URL

def test_whitespace_url():

    with pytest.raises(ValueError):

        analyze_url("   ")


# Test 25: Invalid hostname

def test_invalid_hostname():

    with pytest.raises(ValueError):

        analyze_url("https://-invalid.example.com")


# Test 26: Invalid port

def test_invalid_port():

    with pytest.raises(ValueError):

        analyze_url("https://example.com:99999")


# Test 27: Sensitive information omitted

def test_sensitive_information_omitted():

    result = analyze_url(
        "https://testuser:secret123@example.com/"
        "?token=privatevalue"
    )

    response_text = str(result)

    assert "secret123" not in response_text
    assert "privatevalue" not in response_text
    assert "testuser" not in response_text

    assert result["url_details"]["has_query"] is True
    assert result["url_details"]["has_userinfo"] is True


# Test 28: Structural analysis status

def test_structural_analysis_status():

    result = analyze_url("https://example.com")

    assert result["url_details"]["website_visited"] is False

    assert result["verification_status"] == (
        "Structural analysis only"
    )
