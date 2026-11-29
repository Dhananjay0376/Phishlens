"""
PhishLens Backend — Real Gmail IMAP Connector & Threat Intelligence Service
Connects directly to Gmail IMAP via SSL, parses RFC 822 / MIME emails,
extracts links and text bodies, and passes them to PhishLens multi-modal analysis.
"""

import imaplib
import email
from email.header import decode_header
import re
import logging
from typing import List, Dict, Any, Optional
from bs4 import BeautifulSoup

logger = logging.getLogger(__name__)

GMAIL_IMAP_SERVER = "imap.gmail.com"
GMAIL_IMAP_PORT = 993


def _decode_mime_words(raw_header: Optional[str]) -> str:
    """Safely decodes RFC 2047 MIME-encoded email headers."""
    if not raw_header:
        return ""
    decoded_fragments = []
    try:
        parts = decode_header(raw_header)
        for content, encoding in parts:
            if isinstance(content, bytes):
                encoding = encoding or "utf-8"
                try:
                    decoded_fragments.append(content.decode(encoding, errors="replace"))
                except (LookupError, UnicodeDecodeError):
                    decoded_fragments.append(content.decode("utf-8", errors="replace"))
            else:
                decoded_fragments.append(str(content))
        return "".join(decoded_fragments).strip()
    except Exception as e:
        logger.debug(f"Failed decoding header: {e}")
        return str(raw_header)


def _extract_body_and_links(msg: email.message.Message) -> Dict[str, Any]:
    """Extracts text content and hyperlinks from email MIME parts."""
    plain_text = ""
    html_text = ""
    links = set()

    if msg.is_multipart():
        for part in msg.walk():
            content_type = part.get_content_type()
            content_disp = str(part.get("Content-Disposition", ""))

            if "attachment" in content_disp:
                continue

            try:
                payload = part.get_payload(decode=True)
                if not payload:
                    continue
                charset = part.get_content_charset() or "utf-8"
                text = payload.decode(charset, errors="replace")

                if content_type == "text/plain":
                    plain_text += "\n" + text
                elif content_type == "text/html":
                    html_text += "\n" + text
            except Exception as e:
                logger.debug(f"Error parsing MIME part: {e}")
    else:
        try:
            payload = msg.get_payload(decode=True)
            if payload:
                charset = msg.get_content_charset() or "utf-8"
                plain_text = payload.decode(charset, errors="replace")
        except Exception as e:
            logger.debug(f"Error parsing single part message: {e}")

    # Parse HTML for clean text and href links
    if html_text:
        try:
            soup = BeautifulSoup(html_text, "html.parser")
            for a in soup.find_all("a", href=True):
                href = a["href"].strip()
                if href.startswith(("http://", "https://")):
                    links.add(href)
            if not plain_text.strip():
                plain_text = soup.get_text(separator=" ", strip=True)
        except Exception as e:
            logger.debug(f"BeautifulSoup parsing error: {e}")

    # Also extract any regex URLs from plain text
    url_pattern = re.compile(r'https?://[^\s<>"\',;]+')
    for match in url_pattern.findall(plain_text):
        links.add(match)

    return {
        "text": plain_text.strip(),
        "links": list(links)
    }


def test_gmail_credentials(email_address: str, app_password: str) -> Dict[str, Any]:
    """
    Validates Gmail credentials against imap.gmail.com.
    Returns {"success": True} or {"success": False, "error": str}.
    """
    clean_email = email_address.strip()
    clean_pw = app_password.replace(" ", "").strip()

    try:
        mail = imaplib.IMAP4_SSL(GMAIL_IMAP_SERVER, GMAIL_IMAP_PORT, timeout=10)
        mail.login(clean_email, clean_pw)
        mail.logout()
        return {"success": True, "message": "Successfully connected to Gmail IMAP server."}
    except imaplib.IMAP4.error as e:
        err_msg = str(e)
        if "AUTHENTICATIONFAILED" in err_msg or "Invalid credentials" in err_msg:
            return {
                "success": False,
                "error": "Authentication failed. Please verify your 16-character Google App Password (not your normal Google account password)."
            }
        return {"success": False, "error": f"Gmail IMAP error: {err_msg}"}
    except Exception as e:
        return {"success": False, "error": f"Connection error: {str(e)}"}


def fetch_gmail_emails(
    email_address: str,
    app_password: str,
    max_emails: int = 5,
    unread_only: bool = False
) -> List[Dict[str, Any]]:
    """
    Fetches the latest N emails from Gmail INBOX.
    """
    clean_email = email_address.strip()
    clean_pw = app_password.replace(" ", "").strip()

    mail = imaplib.IMAP4_SSL(GMAIL_IMAP_SERVER, GMAIL_IMAP_PORT, timeout=15)
    try:
        mail.login(clean_email, clean_pw)
        mail.select("INBOX", readonly=True)

        search_criterion = "UNSEEN" if unread_only else "ALL"
        status, response = mail.search(None, search_criterion)

        if status != "OK" or not response[0]:
            mail.logout()
            return []

        message_ids = response[0].split()
        # Grab the newest messages first
        message_ids = message_ids[-max_emails:][::-1]

        fetched_emails = []

        for msg_id in message_ids:
            try:
                res_status, msg_data = mail.fetch(msg_id, "(RFC822)")
                if res_status != "OK" or not msg_data or not msg_data[0]:
                    continue

                raw_email_bytes = msg_data[0][1]
                parsed_msg = email.message_from_bytes(raw_email_bytes)

                subject = _decode_mime_words(parsed_msg.get("Subject", "(No Subject)"))
                sender = _decode_mime_words(parsed_msg.get("From", "(Unknown Sender)"))
                date_str = parsed_msg.get("Date", "")

                body_and_links = _extract_body_and_links(parsed_msg)

                fetched_emails.append({
                    "id": msg_id.decode("utf-8", errors="ignore"),
                    "subject": subject,
                    "sender": sender,
                    "date": date_str,
                    "body": body_and_links["text"],
                    "links": body_and_links["links"],
                    "raw_preview": raw_email_bytes[:1500].decode("utf-8", errors="replace")
                })
            except Exception as e:
                logger.error(f"Error fetching message ID {msg_id}: {e}")

        mail.logout()
        return fetched_emails
    except Exception as e:
        try:
            mail.logout()
        except Exception:
            pass
        raise e
