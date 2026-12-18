
from backend.database import get_connection

connection = get_connection()
cursor = connection.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS review_history (
    id SERIAL PRIMARY KEY,
    code TEXT NOT NULL,
    review_result TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
""")

connection.commit()
cursor.close()
connection.close()

print("Review history table created successfully!")
