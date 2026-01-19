# app/routes/group_chat_routes.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..services.group_chat_service import GroupChatService

group_chat_bp = Blueprint("group_chat_bp", __name__, url_prefix="/api/group-chats")

@group_chat_bp.route("", methods=["GET"])
@jwt_required()
def get_user_group_chats():
    user_id = get_jwt_identity()
    group_chats = GroupChatService.get_user_group_chats(user_id)
    return jsonify(group_chats)


@group_chat_bp.route("/create", methods=["POST"])
@jwt_required()
def create_group_chat():
    user_id = get_jwt_identity()
    data = request.json
    name = data.get("name")
    if not name:
        return jsonify({"error": "Name is required"}), 400

    group_chat = GroupChatService.create_chat(name, user_id)
    return jsonify({"id": group_chat.id, "name": group_chat.name}), 201


@group_chat_bp.route("/<int:group_chat_id>/add-member", methods=["POST"])
@jwt_required()
def add_member(group_chat_id):
    from ..models import User
    
    data = request.json
    email = data.get("email")
    if not email:
        return jsonify({"error": "email is required"}), 400
    
    # Look up user by email
    user = User.query.filter_by(email=email.lower()).first()
    if not user:
        return jsonify({"error": "User not found with this email"}), 404
    
    membership = GroupChatService.add_member(group_chat_id, user.id)
    return jsonify({"chat_id": membership.chat_id, "user_id": membership.user_id})


@group_chat_bp.route("/<int:group_chat_id>", methods=["GET"])
@jwt_required()
def get_group_chat(group_chat_id):
    viewer_id = get_jwt_identity()
    group_chat_json = GroupChatService.get_chat_view(group_chat_id, viewer_id)
    if not group_chat_json:
        return jsonify({"error": "Group chat not found"}), 404
    return jsonify(group_chat_json)


@group_chat_bp.route("/<int:group_chat_id>/members", methods=["GET"])
@jwt_required()
def get_group_members(group_chat_id):
    viewer_id = get_jwt_identity()
    members = GroupChatService.get_group_members(group_chat_id, viewer_id)
    if members is None:
        return jsonify({"error": "Group chat not found or not a member"}), 404
    return jsonify(members)



@group_chat_bp.route("/<int:group_chat_id>", methods=["DELETE"])
@jwt_required()
def delete_group_chat(group_chat_id):
    deleted = GroupChatService.delete_group_chat(group_chat_id)
    if not deleted:
        return jsonify({"error": "Group chat not found"}), 404
    return jsonify({"message": "Group chat deleted"}), 200
