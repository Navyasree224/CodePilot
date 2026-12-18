
from backend.database import get_connection

try:
    connection = get_connection()
    print("SUCCESS: Connected to CodePilot database!")

    connection.close()
    print("Database connection closed.")

except Exception as error:
    print("Database connection failed:", error)
