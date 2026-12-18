
from fastapi import APIRouter
from pydantic import BaseModel
from backend.database import get_connection

router = APIRouter()

class CodeRequest(BaseModel):
    code: str

@router.post("/review")
def review_code(request: CodeRequest):
    code = request.code

    if "TODO" in code:
        result = "Review warning: TODO comment found."
    elif len(code.splitlines()) > 50:
        result = "Review warning: Code is longer than 50 lines."
    else:
        result = "Code review passed!"

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO review_history (code, review_result)
        VALUES (%s, %s)
        """,
        (code, result)
    )

    connection.commit()
    cursor.close()
    connection.close()

    return {"result": result}
