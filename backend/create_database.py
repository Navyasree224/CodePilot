
import pg8000

from getpass import getpass

password = getpass("Enter PostgreSQL password: ")

try:
    connection = pg8000.connect(
        host="127.0.0.1",
        port=5432,
        user="postgres",
        password=password,
        database="postgres"
    )

    connection.autocommit = True

    cursor = connection.cursor()

    try:
        cursor.execute("CREATE DATABASE codepilot_db")
        print("CodePilot database created successfully!")
    except Exception as error:
        if "already exists" in str(error):
            print("codepilot_db already exists!")
        else:
            raise error

    cursor.close()
    connection.close()

except Exception as error:
    print("Database error:", error)
