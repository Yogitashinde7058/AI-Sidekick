from google.genai import types
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai

# Load API Key
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env file")

client = genai.Client(api_key=api_key)

app = FastAPI(
    title="AI Sidekick",
    description="Your Personal AI Assistant",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to AI Sidekick!",
        "status": "Gemini AI Backend is ready"
    }

# Chat API
@app.post("/chat")
def chat(data: dict):

    user_message = data.get("message", "").strip()

    if not user_message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty"
        )

    try:
        response = client.models.generate_content(
    model="gemini-3.1-flash-lite",
    contents=user_message,
    config=types.GenerateContentConfig(
        thinking_config=types.ThinkingConfig(
            thinking_level="LOW"
        )
    )
)
        

        return {
            "reply": response.text
        }

    except Exception as error:
        print("Gemini API Error:", error)
        raise HTTPException(
            status_code=500,
            detail="Gemini AI response failed. Please try again."
        )
