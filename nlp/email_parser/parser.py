"""
PhishLens NLP — Email Parser
Parses raw email strings and .eml files into structured components.
"""

import re
import email
from email import policy
from typing import Optional

URL_REGEX = re.compile(
    r'https?://[^\s<>"\']+|www\.[^\s<>"\']+',
    re.IGNORECASE
)


def _extract_subject(msg: email.message.Message) -> str:
    """Extract and decode email subject header."""
    subject = msg.get("Subject", "")
    if subject:
        decoded_parts = email.header.decode_header(subject)
        parts = []
        for part, charset in decoded_parts:
            if isinstance(part, bytes):
                parts.append(part.decode(charset or "utf-8", errors="replace"))
            else:
                parts.append(str(part))
        return " ".join(parts).strip()
    return ""


def _extract_sender(msg: email.message.Message) -> dict:
    """Extract sender name and email address from From header."""
    from_header = msg.get("From", "")
    name, addr = email.utils.parseaddr(from_header)
    domain = addr.split("@")[-1].lower() if "@" in addr else ""
    return {
        "sender_name": name.strip(),
        "sender_email": addr.strip().lower(),
        "sender_domain": domain
    }


def _extract_body(msg: email.message.Message) -> str:
    """
    Extract plain text body from email.
    Prefers text/plain, falls back to stripping HTML from text/html.
    """
    body = ""
    if msg.is_multipart():
        for part in msg.walk():
            ctype = part.get_content_type()
            disposition = str(part.get("Content-Disposition", ""))
            if ctype == "text/plain" and "attachment" not in disposition:
                charset = part.get_content_charset() or "utf-8"
                body = part.get_payload(decode=True).decode(charset, errors="replace")
                break
            elif ctype == "text/html" and not body and "attachment" not in disposition:
                charset = part.get_content_charset() or "utf-8"
                raw_html = part.get_payload(decode=True).decode(charset, errors="replace")
                body = re.sub(r"<[^>]+>", " ", raw_html)
    else:
        charset = msg.get_content_charset() or "utf-8"
        payload = msg.get_payload(decode=True)
        if payload:
            raw = payload.decode(charset, errors="replace")
            if msg.get_content_type() == "text/html" or "<html" in raw.lower():
                body = re.sub(r"<[^>]+>", " ", raw)
            else:
                body = raw
    return " ".join(body.split())


def _extract_links(body: str, msg: email.message.Message) -> list[str]:
    """
    Extract all URLs from email body and HTML href attributes.
    Deduplicates and normalises to lowercase scheme.
    """
    links = set()

    # From plain text body
    for match in URL_REGEX.findall(body):
        links.add(match.strip().rstrip(".,;)>\"'"))

    # From HTML part href attributes
    href_re = re.compile(r'href=["\']([^"\']+)["\']', re.IGNORECASE)
    for part in msg.walk():
        if part.get_content_type() == "text/html":
            charset = part.get_content_charset() or "utf-8"
            html = part.get_payload(decode=True)
            if html:
                html_str = html.decode(charset, errors="replace")
                for href in href_re.findall(html_str):
                    if href.startswith("http"):
                        links.add(href.strip())

    return sorted(links)


def parse_email_string(raw: str) -> dict:
    """
    Parse a raw email string into structured components.

    Args:
        raw: Raw email string (RFC 2822 format or plain text body)

    Returns:
        {
            "subject": str,
            "sender_name": str,
            "sender_email": str,
            "sender_domain": str,
            "body": str,
            "links": list[str]
        }
    """
    try:
        msg = email.message_from_string(raw, policy=policy.compat32)
    except Exception:
        # Treat as plain text body if parsing fails
        return {
            "subject": "",
            "sender_name": "",
            "sender_email": "",
            "sender_domain": "",
            "body": raw.strip(),
            "links": URL_REGEX.findall(raw)
        }

    body = _extract_body(msg)
    sender = _extract_sender(msg)

    return {
        "subject": _extract_subject(msg),
        "sender_name": sender["sender_name"],
        "sender_email": sender["sender_email"],
        "sender_domain": sender["sender_domain"],
        "body": body,
        "links": _extract_links(body, msg)
    }


def parse_eml_file(filepath: str) -> dict:
    """
    Parse a .eml file from disk.

    Args:
        filepath: Path to .eml file

    Returns:
        Same structure as parse_email_string()
    """
    with open(filepath, "rb") as f:
        raw = f.read().decode("utf-8", errors="replace")
    return parse_email_string(raw)


if __name__ == "__main__":
    import sys, json
    if len(sys.argv) > 1:
        result = parse_eml_file(sys.argv[1])
    else:
        sample = "Subject: Verify your account\nFrom: support@paypa1.com\n\nYour account is at risk. Click http://paypa1-verify.tk/login now."
        result = parse_email_string(sample)
    print(json.dumps(result, indent=2))
