import logging

from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from app.config import settings
from app.routes.chat_route import chat_blueprint


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 16 * 1024
    CORS(
        app,
        resources={
            r"/api/*": {"origins": list(settings.cors_origins)},
        },
    )
    app.register_blueprint(chat_blueprint)

    @app.errorhandler(HTTPException)
    def handle_http_error(error: HTTPException):
        return jsonify({"error": error.description}), error.code

    @app.errorhandler(Exception)
    def handle_unexpected_error(error: Exception):
        logging.getLogger(__name__).exception("Unhandled RAG service error: %s", error)
        return jsonify(
            {"error": "Layanan chat sedang bermasalah. Silakan coba kembali."}
        ), 500

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host=settings.host, port=settings.port, debug=False)
