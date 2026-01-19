# app/__init__.py
import os
from flask import Flask
from flask_jwt_extended import JWTManager
from flask_caching import Cache
from flask_cors import CORS
from flask_socketio import SocketIO
from flask_migrate import Migrate
from .db.database import db

migrate = Migrate()
jwt = JWTManager()
cache = Cache(config={"CACHE_TYPE": "SimpleCache"})

socketio = SocketIO(
    cors_allowed_origins="*",
    async_mode="eventlet"  # IMPORTANT for production
)

def create_app():
    app = Flask(__name__)

    app.config.from_object("config.Config")

    # CORS
    cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    CORS(
        app,
        resources={r"/api/*": {"origins": cors_origins}},
        supports_credentials=True
    )

    # Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cache.init_app(app)

    # Blueprints
    from .routes.auth_routes import auth_bp
    from .routes.group_chat_routes import group_chat_bp
    from .routes.message_routes import message_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(group_chat_bp)
    app.register_blueprint(message_bp)

    # SocketIO
    socketio.init_app(app)

    from .sockets.message_socket import register_socket_handlers
    register_socket_handlers(socketio)

    print("### Flask app initialized successfully ###")
    return app
