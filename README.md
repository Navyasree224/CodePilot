\# CodePilot – AI-Powered Code Review Platform



CodePilot is an AI-powered platform that helps developers review their code, identify potential issues, and understand code quality.



\## Features



\- Python code review

\- JavaScript code review

\- AI-powered code analysis using Ollama

\- Syntax error detection

\- Code summary generation

\- Review history

\- Delete individual reviews

\- Clear all review history

\- Responsive dashboard



\## Technologies Used



\*\*Frontend:\*\*

\- React

\- Vite

\- CSS



\*\*Backend:\*\*

\- Python

\- FastAPI

\- PostgreSQL

\- Ollama



\## Project Structure



```text

CodePilot/

├── backend/

│   ├── main.py

│   ├── database.py

│   └── services/

├── frontend/

│   ├── src/

│   └── package.json

├── .gitignore

└── README.md

```



\## How to Run



\### 1. Start the Backend



Activate your Python virtual environment:



```powershell

.\\.venv\\Scripts\\Activate.ps1

```



Start FastAPI:



```powershell

python -m uvicorn backend.main:app --reload

```



Backend documentation: http://127.0.0.1:8000/docs



\### 2. Start the Frontend



Open another PowerShell terminal:



```powershell

cd frontend

npm install

npm run dev

```



Frontend: http://localhost:5173/



\## Project Goal



To make code review easier by combining automated code analysis and AI-powered suggestions in one platform.



\---



\*\*Developed as a learning project.\*\*

