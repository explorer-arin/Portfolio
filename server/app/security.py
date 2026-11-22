import secrets

from fastapi import Header, HTTPException, status

from .config import get_settings


async def require_admin(x_api_key: str | None = Header(default=None)) -> None:
    """Protects write endpoints. Reads stay public."""
    expected = get_settings().admin_api_key
    if not expected:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "ADMIN_API_KEY is not configured on the server.",
        )
    if not x_api_key or not secrets.compare_digest(x_api_key, expected):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or missing API key.")
