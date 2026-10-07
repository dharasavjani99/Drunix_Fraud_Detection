import logging
from functools import lru_cache
from pathlib import Path

import joblib

from app.config.settings import settings

log = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def load_model() -> dict | None:
    """Return the saved bundle {model, baseline, version, metrics}, or None if not trained yet."""
    path = Path(settings.MODEL_PATH)
    if not path.exists():
        log.warning("Model not found at %s; falling back to rule-based scoring.", path.resolve())
        return None
    return joblib.load(path)
