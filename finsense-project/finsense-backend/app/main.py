import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.core.config import settings
from app.core.logging_setup import setup_logging
from ml.predictor import ml_model

logger = logging.getLogger("finsense.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()

    logger.info("Starting up FinSense API...")

    try:
        ml_model.load()

        logger.info("ML Model loaded successfully")
    except Exception as e:
        logger.error(f"Failed to load ML model: {e}")

    yield

    logger.info("Shutting down FinSense API...")


app = FastAPI(title="FinSense API", version="1.0.0", lifespan=lifespan, docs_url="/docs", redoc_url="/redoc")


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    formatted_process_time = f"{process_time:.2f}ms"

    logger.info(f"{request.method} {request.url.path} - {response.status_code} - {formatted_process_time}")
    return response


app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS, allow_credentials=True, allow_methods=["*"],
                   allow_headers=["*"])

app.include_router(api_router, prefix="/api/v1")
