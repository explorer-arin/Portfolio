from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "portfolio"
    admin_api_key: str = ""
    cloudinary_url: str = ""
    cloudinary_cloud_name: str = ""
    cloudinary_api_key: str = ""
    cloudinary_api_secret: str = ""
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @model_validator(mode="after")
    def _fill_cloudinary_from_url(self):
        url = self.cloudinary_url.strip()
        if url.startswith("cloudinary://") and "@" in url:
            creds, cloud = url[len("cloudinary://"):].rsplit("@", 1)
            key, _, secret = creds.partition(":")
            self.cloudinary_cloud_name = self.cloudinary_cloud_name or cloud.strip().strip("/")
            self.cloudinary_api_key = self.cloudinary_api_key or key.strip()
            self.cloudinary_api_secret = self.cloudinary_api_secret or secret.strip()
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
