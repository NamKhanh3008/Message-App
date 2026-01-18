# app/routes/auth_routes.py
from flask import Blueprint, request, redirect, current_app, jsonify, make_response
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..services.auth_service import AuthService
from ..models import User

auth_bp = Blueprint("auth_bp", __name__, url_prefix="/api/auth")


# -------------------------------------------------
# Redirect user to Google login
# -------------------------------------------------
@auth_bp.route("/login")
def login():
    google_auth_url = (
        "https://accounts.google.com/o/oauth2/v2/auth?"
        f"client_id={current_app.config['GOOGLE_CLIENT_ID']}&"
        "response_type=code&"
        f"redirect_uri={current_app.config['GOOGLE_REDIRECT_URI']}&"
        "scope=openid email profile&"
        "access_type=online&"
        "prompt=consent"
    )
    return redirect(google_auth_url)


# -------------------------------------------------
# Callback after Google login
# -------------------------------------------------
@auth_bp.route("/callback")
def auth_callback():
    code = request.args.get("code")
    if not code:
        return jsonify({"error": "No code provided"}), 400

    # Exchange code for user info
    google_user_data = AuthService.get_google_user_info(
        auth_code=code,
        redirect_uri=current_app.config["GOOGLE_REDIRECT_URI"],
        client_id=current_app.config["GOOGLE_CLIENT_ID"],
        client_secret=current_app.config["GOOGLE_CLIENT_SECRET"]
    )

    if not google_user_data:
        return jsonify({"error": "Failed to fetch Google user data"}), 400

    # Create or fetch user in DB
    user = AuthService.get_or_create_user(google_user_data)

    # Generate JWT token
    access_token = AuthService.generate_jwt(user)

    # Redirect to frontend
    frontend_url = current_app.config.get("FRONTEND_URL", "http://localhost:5173")
    response = make_response(redirect(f"{frontend_url}/login-success"))

    # Set JWT in cookie
    response.set_cookie(
        "access_token",
        access_token,
        httponly=True,
        secure=False,   # True in production with HTTPS
        samesite="None", # or "None" if cross-site
        max_age=60*60,
        path="/"
    )

    frontend_url = current_app.config.get("FRONTEND_URL", "http://localhost:5173")
    print(f"token: {access_token}")
    return redirect(f"{frontend_url}/login-success?token={access_token}")


# -------------------------------------------------
# Get current user info
# -------------------------------------------------
@auth_bp.route("/me")
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "email": user.email,
        "name": user.name
    })
