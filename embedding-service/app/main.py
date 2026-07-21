from functools import lru_cache
from os import getenv

from fastapi import FastAPI
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer

MODEL_NAME = getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/all-MiniLM-L6-v2",
)


class EmbedRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5_000)


class EmbedResponse(BaseModel):
    embedding: list[float]
    dimensions: int
    model: str


@lru_cache(maxsize=1)
def get_model() -> SentenceTransformer:
    return SentenceTransformer(MODEL_NAME)


app = FastAPI(title="Guised Up Embedding Service", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/embed", response_model=EmbedResponse)
def embed(payload: EmbedRequest) -> EmbedResponse:
    vector = get_model().encode(payload.text, normalize_embeddings=True).tolist()
    return EmbedResponse(
        embedding=vector,
        dimensions=len(vector),
        model=MODEL_NAME,
    )
