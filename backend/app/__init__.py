# app/__init__.py
import os
from flask import Flask
from flask_jwt_extended import JWTManager
from flask_caching import Cache
from flask_cors import CORS
from flask_socketio import SocketIO
from .db.database import db
from flask_migrate import Migrate

# Initialize extensions globally
migrate=Migrate()
jwt = JWTManager()
cache = Cache(config={"CACHE_TYPE": "SimpleCache"})
socketio = SocketIO(cors_allowed_origins=["http://localhost:5173"], async_mode='threading')

def create_app():
    """
    Create and configure a new Flask app instance
    """
    app = Flask(__name__)

    # Load configuration from a Config class
    app.config.from_object("config.Config")

    # Enable CORS
    cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    CORS(
        app,
        resources={r"/api/*": {"origins": ["http://localhost:5173"]}},
        supports_credentials=True
    )

    # Initialize extensions with the app
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cache.init_app(app)

    # ------------------------------------------------------------
    # Placeholder for future routes and blueprints
    # Example:
    # from .routes.example_routes import example_bp
    # app.register_blueprint(example_bp, url_prefix="/api/example")
    # ------------------------------------------------------------
    from .routes.auth_routes import auth_bp
    app.register_blueprint(auth_bp)

    from .routes.group_chat_routes import group_chat_bp
    app.register_blueprint(group_chat_bp)

    from .routes.message_routes import message_bp
    app.register_blueprint(message_bp)

    # Initialize SocketIO with the app
    socketio.init_app(app)
    
    # Register socket handlers
    from .sockets.message_socket import register_socket_handlers
    register_socket_handlers(socketio)

    print("### Flask app initialized successfully ###")
    return app, socketio
