
import json
import urllib.request
import urllib.error


def get_ai_review(code, language):
    prompt = f"""
You are a careful and accurate code reviewer.

Review the following {language} code.

IMPORTANT RULES:
- Read the actual code carefully.
- Never invent bugs or problems.
- Do not report missing return statements if a return exists.
- Do not report indentation problems unless indentation is actually wrong.
- Do not invent magic numbers or variables.
- A normal print statement is not automatically a debugging statement.
- Explain only problems supported by the code.
- If there are no issues in a category, clearly say so.

Review these categories:

1. Actual bugs
2. Code quality problems
3. Security concerns
4. Suggestions for improvement

For every issue, explain:
- What the problem is.
- Where it occurs.
- Why it matters.
- How to fix it.

Code to review:

{code}
"""

    payload = {
        "model": "qwen2.5-coder:1.5b",
        "prompt": prompt,
        "stream": False,
        "options": {
            "temperature": 0.1
        }
    }

    request = urllib.request.Request(
        "http://localhost:11434/api/generate",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            result = json.loads(response.read().decode("utf-8"))

        return result.get(
            "response",
            "No AI response received."
        )

    except urllib.error.URLError as error:
        raise RuntimeError(
            "Could not connect to Ollama. Make sure Ollama is running."
        ) from error
