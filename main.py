from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {
        "message": "AI Recruitment Portal API is running successfully!"
    }


# CORS
origins = [
    "http://localhost:5173",
    "http://localhost:5000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ REGISTER API
@app.get("/api/user")
def get_user():
    return {
        "user": {
            "username": "Raza",
            "user_type": "recruiter"
        }
    }

@app.post("/api/login")
def login(data: dict):
    return {
        "user": {
            "username": data.get("email"),
            "user_type": "recruiter"
        }
    }

@app.get("/api/dashboard")
def dashboard():
    return {
        "jobs": [],
        "applications": [],
        "user": {
            "username": "Raza",
            "user_type": "recruiter"
        }
    }

@app.post("/api/logout")
def logout():
    return {
        "message": "Logged out"
    }