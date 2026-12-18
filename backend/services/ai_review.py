
import ast


def analyze_code(code):

    findings = []
    lines = code.splitlines()

    # Check code using existing rules
    for line_number, line in enumerate(lines, start=1):

        stripped_line = line.strip()

        # TODO comment detection
        if "TODO" in line:
            findings.append({
                "line": line_number,
                "issue": "TODO comment found",
                "suggestion": "Complete this task."
            })

        # Long line detection
        if len(line) > 100:
            findings.append({
                "line": line_number,
                "issue": "Long line detected",
                "suggestion": "Split this line into smaller lines."
            })

        # Trailing whitespace detection
        if line.rstrip() != line:
            findings.append({
                "line": line_number,
                "issue": "Trailing whitespace",
                "suggestion": "Remove extra spaces."
            })

        # Bare except detection
        if stripped_line == "except:":
            findings.append({
                "line": line_number,
                "issue": "Bare except detected",
                "suggestion": "Catch a specific exception instead."
            })

        # Possible debugging print detection
        if (
            stripped_line.startswith("print(")
            and any(
                word in stripped_line.lower()
                for word in ["debug", "testing", "temporary"]
            )
        ):
            findings.append({
                "line": line_number,
                "issue": "Possible debugging print statement",
                "suggestion": "Check whether this debugging output is necessary."
            })

        # Unnecessary True comparison
        if "== True" in stripped_line:
            findings.append({
                "line": line_number,
                "issue": "Unnecessary True comparison",
                "suggestion": "Use the condition directly instead."
            })

        # Empty code block detection
        if stripped_line == "pass":
            findings.append({
                "line": line_number,
                "issue": "Empty code block found",
                "suggestion": "Add the required implementation."
            })

    # Advanced Python syntax analysis
    try:
        tree = ast.parse(code)

        for node in ast.walk(tree):

            # Detect suspicious function names
            if isinstance(node, ast.FunctionDef):
                if node.name.startswith("unused_"):
                    findings.append({
                        "line": node.lineno,
                        "issue": "Suspicious function name",
                        "suggestion": "Check whether this function is needed."
                    })

    except SyntaxError as error:
        findings.append({
            "line": error.lineno or 1,
            "issue": "Python syntax error",
            "suggestion": error.msg
        })

    return {
        "total_lines": len(lines),
        "issues_found": len(findings),
        "findings": findings
    }
