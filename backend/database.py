

import pg8000
from dotenv import load_dotenv
import os

load_dotenv()

def get_connection():
    password = os.getenv("DB_PASSWORD")

    if not password:
        raise ValueError("DB_PASSWORD is missing from .env")

    return pg8000.connect(
        host="127.0.0.1",
        port=5432,
        user="postgres",
        password=password,
        database="codepilot_db"
    )
