from dotenv import load_dotenv
load_dotenv()  # Must be first — loads GEMINI_API_KEY before any imports use it

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import agent, countries

app = FastAPI(
    title="LexAI — Legal Rights Advisory Agent",
    description="AI-powered legal awareness advisor for 50+ countries",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agent.router, prefix="/api")
app.include_router(countries.router, prefix="/api")


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "LexAI Legal Rights Advisory Agent"}
