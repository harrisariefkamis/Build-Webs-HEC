import sys
from pathlib import Path

# Allow running as: python app/main.py (from rag-service/) or python rag-service/app/main.py
_SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(_SERVICE_ROOT))

from app.main import app, create_app  # noqa: E402
from app.config import settings  # noqa: E402

if __name__ == "__main__":
    app.run(host=settings.host, port=settings.port, debug=settings.flask_debug)
