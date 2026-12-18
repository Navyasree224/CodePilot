
from backend.services.javascript_review import analyze_javascript

sample_code = """
console.log("Hello CodePilot");
let age = 20;
if (age == 20) {
    console.log("Welcome");
}
"""

result = analyze_javascript(sample_code)

print(result)
