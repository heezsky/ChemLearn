"""Environment and application configuration."""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def load_app_config():
    url = os.getenv("SUPABASE_URL", "")
    key = os.getenv("SUPABASE_SECRET_KEY", "")
    local = not (url and key)  # demo mode: in-memory store
    return {
        "SUPABASE_URL": url,
        "SUPABASE_SECRET_KEY": key,
        "USE_LOCAL_STORE": local,
        "TIMEZONE": os.getenv("TIMEZONE", "Asia/Manila"),
        "SECRET_KEY": os.getenv("FLASK_SECRET_KEY") or os.urandom(32),
        "ADMIN_USERNAME": os.getenv("ADMIN_USERNAME") or ("admin" if local else ""),
        "ADMIN_PASSWORD": os.getenv("ADMIN_PASSWORD") or ("chem123" if local else ""),
    }
