"""
PhishLens Backend — Main FastAPI Application
Entrypoint for the PhishLens REST API server.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from backend.app.config import settings
from backend.db.database import engine, Base
from backend.app.routers import scan, history, feedback, gmail, brands
from nlp.classifier.model import classifier


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle event handler: create database tables and load NLP model on startup."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    classifier.load_model()
    yield
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Multi-Modal Phishing Threat Intelligence API combining Computer Vision and NLP",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS for React/Vite dashboard and browser extensions
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(scan.router, prefix=settings.API_V1_STR)
app.include_router(history.router, prefix=settings.API_V1_STR)
app.include_router(feedback.router, prefix=settings.API_V1_STR)
app.include_router(gmail.router, prefix=settings.API_V1_STR)
app.include_router(brands.router, prefix=settings.API_V1_STR)


@app.get("/health", tags=["Health"], status_code=status.HTTP_200_OK)
async def health_check():
    """Service health and readiness check."""
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "api_version": "v1"
    }


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "docs_url": "/docs",
        "health_check": "/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
