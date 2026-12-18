
from backend.database import get_connection

connection = get_connection()
cursor = connection.cursor()

cursor.execute("""
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
""")

tables = cursor.fetchall()

print("Tables in CodePilot database:")

for table in tables:
    print(table[0])

cursor.close()
connection.close()


