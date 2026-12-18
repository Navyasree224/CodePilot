
import subprocess
import tempfile
import os


def analyze_javascript(code):

    findings = []
    lines = code.splitlines()

    # 1. Check JavaScript syntax using Node.js
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            suffix=".js",
            encoding="utf-8",
            delete=False
        ) as temp_file:
            temp_file.write(code)
            temp_path = temp_file.name

        result = subprocess.run(
            ["node", "--check", temp_path],
            capture_output=True,
            text=True,
            timeout=10
        )

        if result.returncode != 0:
            error_message = result.stderr.strip()

            findings.append({
                "line": 1,
                "issue": "JavaScript syntax error",
                "suggestion": error_message
            })

    except FileNotFoundError:
        findings.append({
            "line": 1,
            "issue": "JavaScript syntax checker unavailable",
            "suggestion": "Make sure Node.js is installed and available in PATH."
        })

    except subprocess.TimeoutExpired:
        findings.append({
            "line": 1,
            "issue": "Syntax check timed out",
            "suggestion": "Try reviewing the code again."
        })

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

    # 2. Existing code-quality checks
    for line_number, line in enumerate(lines, start=1):

        stripped_line = line.strip()

        # Detect TODO comments
        if "TODO" in line:
            findings.append({
                "line": line_number,
                "issue": "TODO comment found",
                "suggestion": "Complete this task."
            })

        # Detect long lines
        if len(line) > 100:
            findings.append({
                "line": line_number,
                "issue": "Long line detected",
                "suggestion": "Split this line into smaller lines."
            })

        # Detect trailing whitespace
        if line.rstrip() != line:
            findings.append({
                "line": line_number,
                "issue": "Trailing whitespace",
                "suggestion": "Remove extra spaces."
            })

        # Detect console.log
        if "console.log(" in stripped_line:
            findings.append({
                "line": line_number,
                "issue": "Debug console.log found",
                "suggestion": "Remove unnecessary debugging statements."
            })

        # Detect loose equality
        if "==" in stripped_line and "===" not in stripped_line and "!=" not in stripped_line:
            findings.append({
                "line": line_number,
                "issue": "Loose equality detected",
                "suggestion": "Consider using strict equality (===)."
            })

    return {
        "total_lines": len(lines),
        "issues_found": len(findings),
        "findings": findings
    }
