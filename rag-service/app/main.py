import logging
import sys
from pathlib import Path

# Allow running as: python app/main.py from the rag-service directory.
_SERVICE_ROOT = Path(__file__).resolve().parents[1]
if str(_SERVICE_ROOT) not in sys.path:
    sys.path.insert(0, str(_SERVICE_ROOT))

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from app.config import settings
from app.routes.chat_route import chat_bp

logger = logging.getLogger(__name__)


def create_app() -> Flask:
    app = Flask(__name__)
    if settings.cors_origins:
        CORS(app, origins=settings.cors_origins)
    else:
        CORS(app)
    app.register_blueprint(chat_bp)

    @app.errorhandler(ValueError)
    def handle_value_error(error: ValueError):
        return jsonify({"error": str(error)}), 400

    @app.errorhandler(HTTPException)
    def handle_http_error(error: HTTPException):
        return jsonify({"error": error.description}), error.code or 500

    @app.errorhandler(Exception)
    def handle_unexpected_error(error: Exception):
        logger.exception("Unhandled error in the HEC RAG service.")
        return jsonify({"error": "Terjadi kesalahan pada layanan CS AI."}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=settings.host, port=settings.port, debug=settings.flask_debug)
