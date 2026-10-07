"""PhishLens NLP — Email Parser package."""
from .parser import parse_email_string, parse_eml_file

__all__ = ["parse_email_string", "parse_eml_file"]
