# app/services/auth_service.py
from ..models import User
from ..db.database import db
from flask_jwt_extended import create_access_token
import requests
from datetime import timedelta

class AuthService:

    @staticmethod
    def get_google_user_info(auth_code, redirect_uri, client_id, client_secret):
        """
        Exchange the Google auth code for user info.
        """
        # Step 1: Exchange auth code for access token
        token_url = "https://oauth2.googleapis.com/token"
        payload = {
            "code": auth_code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code"
        }
        r = requests.post(token_url, data=payload)
        r.raise_for_status()
        token_data = r.json()
        access_token = token_data["access_token"]

        # Step 2: Use access token to get user info
        userinfo_url = "https://www.googleapis.com/oauth2/v1/userinfo"
        headers = {"Authorization": f"Bearer {access_token}"}
        r = requests.get(userinfo_url, headers=headers)
        r.raise_for_status()
        user_info = r.json()

        # Return only the info needed for login
        return {
            "email": user_info["email"],
            "name": user_info.get("name"),
            "id": user_info.get("id")
        }

    @staticmethod
    def get_or_create_user(user_data):
        """
        Get existing user by email or create a new one.
        """
        email = user_data["email"].lower()
        name = user_data.get("name")
        google_id = user_data.get("id")  # <-- this is crucial

        user = User.query.filter_by(email=email).first()
        if not user:
            user = User(
                email=email,
                name=name,
                google_id=google_id  # <-- set it here
            )
            db.session.add(user)
            db.session.commit()
        else:
            # Optional: update name if changed
            updated = False
            if name and user.name != name:
                user.name = name
                updated = True
            if google_id and user.google_id != google_id:
                user.google_id = google_id
                updated = True
            if updated:
                db.session.commit()

        return user

    @staticmethod
    def generate_jwt(user):
        """
        Generate JWT token with user.id as identity
        """
        expires = timedelta(hours=1)
        return create_access_token(identity=str(user.id), expires_delta=expires)

    @staticmethod
    def get_user_status(user_id):
        """
        Return basic user info by user_id
        """
        user = User.query.get(user_id)
        if user:
            return {
                "id": user.id,
                "email": user.email,
                "name": user.name
            }
        return None
