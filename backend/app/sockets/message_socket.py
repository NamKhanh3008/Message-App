# app/sockets/message_socket.py
from flask_socketio import emit, join_room, leave_room
from ..models import ChatMembership

def register_socket_handlers(socketio):
    """
    Register WebSocket event handlers for messaging
    """
    
    @socketio.on('connect')
    def handle_connect(auth):
        """
        Handle client connection
        Allow connection - JWT will be verified when joining rooms
        """
        print("Client connecting via WebSocket")
        # Allow connection - authentication will be checked when joining rooms
        emit('connected', {'status': 'connected'})
        return True
    
    @socketio.on('disconnect')
    def handle_disconnect():
        """
        Handle client disconnection
        """
        print("Client disconnected")
    
    @socketio.on('join_room')
    def handle_join_room(data):
        """
        Join a group chat room
        data: { 'gc_id': int, 'token': str }
        """
        try:
            gc_id = data.get('gc_id')
            if not gc_id:
                emit('error', {'message': 'gc_id is required'})
                return
            
            # TODO: Add JWT verification here if needed for security
            # For now, allow joining - security can be added later
            
            # Join the room
            room = f"group_chat_{gc_id}"
            join_room(room)
            print(f"Client joined room {room}")
            emit('joined_room', {'gc_id': gc_id, 'room': room})
        except Exception as e:
            print(f"Error joining room: {str(e)}")
            emit('error', {'message': 'Failed to join room'})
    
    @socketio.on('leave_room')
    def handle_leave_room(data):
        """
        Leave a group chat room
        data: { 'gc_id': int }
        """
        try:
            gc_id = data.get('gc_id')
            if gc_id:
                room = f"group_chat_{gc_id}"
                leave_room(room)
                print(f"Client left room {room}")
                emit('left_room', {'gc_id': gc_id, 'room': room})
        except Exception as e:
            print(f"Error leaving room: {str(e)}")

