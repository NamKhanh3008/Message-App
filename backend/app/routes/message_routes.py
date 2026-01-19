from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..services.message_service import MessageService
from ..models import ChatMembership

message_bp = Blueprint("message_bp", __name__, url_prefix="/api/messages")


@message_bp.route("/<int:gc_id>/<int:chat_id>", methods=["GET"])
@jwt_required()
def get_messages(gc_id, chat_id):
    user_id = get_jwt_identity()
    
    # Check membership at group level (user must be member of any chat in the group)
    if not ChatMembership.user_in_group_chat(user_id, gc_id):
        return jsonify({"error": "Not a member of this group chat"}), 403

    messages = MessageService.get_messages(gc_id, chat_id, user_id)
    # Return the requested chat_id (which may be computed like 20, 21) so frontend knows which thread
    return jsonify({
        "gc_id": gc_id, 
        "chat_id": chat_id,  # This is the requested chat_id (20, 21, etc.)
        "messages": messages
    })


@message_bp.route("/<int:gc_id>/<int:chat_id>", methods=["POST"])
@jwt_required()
def send_message(gc_id, chat_id):
    user_id = get_jwt_identity()
    
    # Check membership at group level (user must be member of any chat in the group)
    if not ChatMembership.user_in_group_chat(user_id, gc_id):
        return jsonify({"error": "Not a member of this group chat"}), 403

    data = request.get_json()
    content = data.get("content")
    anonymous = data.get("anonymous", False)
    recipient_id = data.get("recipient_id")  # optional for inbox messages

    if not content:
        return jsonify({"error": "Content cannot be empty"}), 400

    # Validation: Messages with recipient_id=None always go to general chat
    # (anonymous flag is still valid and will hide sender in display)
    if recipient_id is None:
        # Force to general thread (gc_id), ignore chat_id parameter
        pass
    
    try:
        message = MessageService.create_message(
            gc_id=gc_id,
            chat_id=chat_id,  # May be ignored based on message type
            sender_id=user_id,
            content=content,
            anonymous=anonymous,
            recipient_id=recipient_id
        )
        
        # Emit WebSocket event to all members of the group chat
        from .. import socketio
        
        room = f"group_chat_{gc_id}"
        socketio.emit('new_message', message, room=room)
        print(f"Emitted new_message to room {room}")
        
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    return jsonify(message), 201
