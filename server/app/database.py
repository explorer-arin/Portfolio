from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from .config import get_settings

_client: AsyncIOMotorClient | None = None


def connect() -> None:
    global _client
    _client = AsyncIOMotorClient(get_settings().mongodb_uri)


def close() -> None:
    if _client is not None:
        _client.close()


def get_db() -> AsyncIOMotorDatabase:
    assert _client is not None, "Database client is not initialised"
    return _client[get_settings().mongodb_db]


async def ensure_indexes() -> None:
    db = get_db()
    await db.projects.create_index("order")
    await db.skills.create_index("order")
