"""Global error handling middleware."""

from __future__ import annotations

import logging
import traceback
import uuid

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import ValidationError

logger = logging.getLogger(__name__)


def register_error_handlers(app: FastAPI) -> None:
    """Register global exception handlers on the FastAPI app."""

    @app.exception_handler(ValidationError)
    async def validation_error_handler(request: Request, exc: ValidationError) -> JSONResponse:
        request_id = str(uuid.uuid4())[:8]
        logger.warning("Validation error [%s]: %s", request_id, str(exc))
        return JSONResponse(
            status_code=422,
            content={
                "success": False,
                "message": "Input validation failed",
                "detail": exc.errors(include_input=False),
                "request_id": request_id,
            },
        )

    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError) -> JSONResponse:
        request_id = str(uuid.uuid4())[:8]
        logger.warning("Value error [%s]: %s", request_id, str(exc))
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": str(exc),
                "request_id": request_id,
            },
        )

    @app.exception_handler(KeyError)
    async def key_error_handler(request: Request, exc: KeyError) -> JSONResponse:
        request_id = str(uuid.uuid4())[:8]
        logger.warning("Key error [%s]: %s", request_id, str(exc))
        return JSONResponse(
            status_code=404,
            content={
                "success": False,
                "message": f"Resource not found: {exc}",
                "request_id": request_id,
            },
        )

    @app.exception_handler(Exception)
    async def general_error_handler(request: Request, exc: Exception) -> JSONResponse:
        request_id = str(uuid.uuid4())[:8]
        logger.exception("Unhandled error [%s]: %s", request_id, str(exc))
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": "Internal server error",
                "detail": str(exc) if logger.isEnabledFor(logging.DEBUG) else None,
                "request_id": request_id,
            },
        )
