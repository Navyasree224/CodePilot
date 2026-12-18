
from backend.services.ai_review import analyze_code

sample_code = """
def unused_example():
    return 10
"""

result = analyze_code(sample_code)

print(result)
