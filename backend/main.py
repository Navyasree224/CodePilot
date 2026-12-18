
import json
import ast

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.database import get_connection
from backend.services.ai_review import analyze_code
from backend.services.javascript_review import analyze_javascript
from backend.services.ollama_ai import get_ai_review


app = FastAPI(
    title="CodePilot",
    description="AI-Powered Code Review Platform",
    version="1.0.0"
)


# Allow React frontend to access FastAPI backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request model
class CodeRequest(BaseModel):
    code: str = Field(min_length=1)
    language: str = "Python"


# 1. Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to CodePilot!",
        "status": "Backend is running"
    }


# 2. Health API
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "CodePilot"
    }


# 3. Code Review API
@app.post("/review")
def review_code(request: CodeRequest):

    code = request.code
    language = request.language

    # Basic code analysis
    if language == "Python":
        analysis = analyze_code(code)

    elif language == "JavaScript":
        analysis = analyze_javascript(code)

    elif language == "Java":
        analysis = {
            "total_lines": len(code.splitlines()),
            "issues_found": 0,
            "findings": []
        }

    else:
        return {
            "message": "Unsupported programming language.",
            "total_lines": len(code.splitlines()),
            "issues_found": 0,
            "findings": []
        }

    # AI code review using Ollama
    try:
        ai_review = get_ai_review(code, language)

    except Exception as error:
        ai_review = f"AI review unavailable: {error}"

    # Combine basic analysis and AI review
    result = {
        "message": "Code review completed",
        "language": language,
        **analysis,
        "ai_review": ai_review
    }

    # Save review in PostgreSQL
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO review_history (code, review_result)
            VALUES (%s, %s)
            """,
            (code, json.dumps(result))
        )

        connection.commit()

    finally:
        cursor.close()
        connection.close()

    return result


# 4. Code Summary API
@app.post("/summary")
def code_summary(request: CodeRequest):

    lines = request.code.splitlines()

    non_empty_lines = sum(
        1 for line in lines if line.strip()
    )

    comment_lines = 0

    if request.language.lower() == "python":
        comment_lines = sum(
            1 for line in lines
            if line.strip().startswith("#")
        )

    elif request.language.lower() in ["javascript", "java"]:
        comment_lines = sum(
            1 for line in lines
            if line.strip().startswith("//")
        )

    return {
        "message": "Code summary generated successfully",
        "language": request.language,
        "total_lines": len(lines),
        "non_empty_lines": non_empty_lines,
        "empty_lines": len(lines) - non_empty_lines,
        "comment_lines": comment_lines,
        "total_characters": len(request.code)
    }


# 5. Review History API
@app.get("/history")
def get_review_history():

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT id, code, review_result, created_at
            FROM review_history
            ORDER BY id DESC
        """)

        records = cursor.fetchall()
        history = []

        for record in records:

            try:
                review_result = json.loads(record[2])

            except (json.JSONDecodeError, TypeError):
                review_result = ast.literal_eval(record[2])

            history.append({
                "id": record[0],
                "code": record[1],
                "review_result": review_result,
                "created_at": record[3].isoformat()
            })

        return {
            "total_reviews": len(history),
            "history": history
        }

    finally:
        cursor.close()
        connection.close()


# 6. Delete One Review
@app.delete("/history/{review_id}")
def delete_review(review_id: int):

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM review_history WHERE id = %s",
            (review_id,)
        )

        deleted_count = cursor.rowcount
        connection.commit()

        if deleted_count == 0:
            return {"message": "Review not found"}

        return {
            "message": "Review deleted successfully"
        }

    finally:
        cursor.close()
        connection.close()


# 7. Delete All Review History
@app.delete("/history")
def delete_all_history():

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("DELETE FROM review_history")

        deleted_count = cursor.rowcount
        connection.commit()

        return {
            "message": "All review history deleted successfully",
            "deleted_count": deleted_count
        }

    finally:
        cursor.close()
        connection.close()
