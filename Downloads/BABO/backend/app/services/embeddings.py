import hashlib
import math
import numpy as np
from typing import List, Optional
from openai import OpenAI
from app.core.config import settings


class EmbeddingService:
    """
    Generates dense vector embeddings using OpenAI when API key is provided,
    or deterministic normalized high-dimensional representations for offline/test environments.
    """

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        self.api_key = api_key or settings.OPENAI_API_KEY
        self.model = model or settings.OPENAI_EMBEDDING_MODEL
        self.dimension = settings.EMBEDDING_DIMENSION
        self.client = OpenAI(api_key=self.api_key) if self.api_key else None

    def is_live(self) -> bool:
        return bool(self.client and self.api_key and not self.api_key.startswith("your-") and len(self.api_key) > 10)

    def generate_embedding(self, text: str) -> List[float]:
        """Generate embedding vector for a single string."""
        return self.generate_embeddings([text])[0]

    def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        """Generate embedding vectors for a list of strings."""
        if not texts:
            return []

        # Use live OpenAI embeddings if key is present
        if self.is_live():
            try:
                response = self.client.embeddings.create(
                    input=texts,
                    model=self.model,
                )
                return [data.embedding for data in response.data]
            except Exception as e:
                # Log and fallback gracefully if remote call fails (e.g. rate limit, quota, network)
                print(f"[EmbeddingService] OpenAI embedding API error: {e}. Using deterministic fallback.")

        # Deterministic fallback embedding generation (1536 dimensions, unit-normalized)
        return [self._generate_deterministic_vector(t) for t in texts]

    def _generate_deterministic_vector(self, text: str) -> List[float]:
        """
        Generates a deterministic 1536-dimensional unit vector from input text
        using hashed n-grams, enabling genuine cosine similarity retrieval.
        """
        vec = np.zeros(self.dimension, dtype=np.float32)
        words = text.lower().split()
        if not words:
            vec[0] = 1.0
            return vec.tolist()

        # Word unigrams and bigrams
        tokens = list(words)
        for i in range(len(words) - 1):
            tokens.append(f"{words[i]}_{words[i+1]}")

        for token in tokens:
            h = int(hashlib.md5(token.encode("utf-8")).hexdigest(), 16)
            idx = h % self.dimension
            sign = 1.0 if (h // self.dimension) % 2 == 0 else -1.0
            vec[idx] += sign

        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        else:
            vec[0] = 1.0

        return vec.tolist()

