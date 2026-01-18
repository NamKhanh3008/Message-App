from ..models import Message, Chat, User, ChatMembership
from ..db.database import db
from sqlalchemy.orm import joinedload
from datetime import datetime
from collections import defaultdict

class MessageService:
    
    @staticmethod
    def get_or_create_thread(gc_id, thread_type, user1_id=None, user2_id=None):
        """
        Get or create a chat thread within a group chat.
        - gc_id: The group chat ID
        - thread_type: 'general', 'anonymous', or 'personal'
        - user1_id: Required for 'anonymous' threads (the recipient)
        - user1_id, user2_id: Required for 'personal' threads (the two participants)
        Returns the chat thread ID.
        """
        if thread_type == 'general':
            # General thread already exists - find it
            general_chat = Chat.query.filter_by(
                gc_id=gc_id,
                thread_type='general'
            ).first()
            
            if not general_chat:
                raise ValueError(f"General chat thread not found for gc_id={gc_id}")
            
            return general_chat.id
        
        if thread_type == 'anonymous':
            # Anonymous inbox thread for a specific user
            if not user1_id:
                raise ValueError("user1_id required for anonymous thread")
            
            # Anonymous thread should already exist (created when GC was created)
            # But it's per-user, so find the user's anonymous inbox
            thread = Chat.query.filter_by(
                gc_id=gc_id,
                thread_type='anonymous',
                created_by_id=user1_id
            ).first()
            
            if not thread:
                # Create if it doesn't exist (shouldn't happen, but handle it)
                thread = Chat(
                    name=f"Anonymous Inbox",
                    created_by_id=user1_id,
                    gc_id=gc_id,
                    thread_type='anonymous'
                )
                db.session.add(thread)
                db.session.flush()
                
                # Add the user as a member
                membership = ChatMembership(
                    chat_id=thread.id,
                    user_id=user1_id
                )
                db.session.add(membership)
                db.session.commit()
            
            return thread.id
        
        if thread_type == 'personal':
            # Personal inbox thread between two users
            if not user1_id or not user2_id:
                raise ValueError("Both user1_id and user2_id required for personal thread")
            
            # Find existing personal threads in this group
            personal_threads = Chat.query.filter_by(
                gc_id=gc_id,
                thread_type='personal'
            ).all()
            
            # Check if there's a thread with both users as members
            thread = None
            for pt in personal_threads:
                member_ids = {m.user_id for m in pt.members}
                if user1_id in member_ids and user2_id in member_ids:
                    thread = pt
                    break
            
            if not thread:
                # Create new personal thread
                thread = Chat(
                    name=f"Personal Chat",
                    created_by_id=user1_id,
                    gc_id=gc_id,
                    thread_type='personal'
                )
                db.session.add(thread)
                db.session.flush()  # Get the ID
                
                # Add both users as members
                membership1 = ChatMembership(chat_id=thread.id, user_id=user1_id)
                membership2 = ChatMembership(chat_id=thread.id, user_id=user2_id)
                db.session.add(membership1)
                db.session.add(membership2)
                db.session.commit()
            
            return thread.id
        
        raise ValueError(f"Unknown thread_type: {thread_type}")

    @staticmethod
    def get_messages(gc_id, chat_id, user_id):
        """
        Get messages for a specific chat thread within a group chat.
        - gc_id: The group chat ID
        - chat_id: The actual database chat thread ID
        - user_id: The requesting user ID
        Returns messages for that specific thread.
        """
        # Verify the chat exists and belongs to this group chat
        chat = Chat.query.get(chat_id)
        if not chat:
            return []
        
        # Verify chat belongs to this group
        if chat.gc_id != gc_id:
            return []
        
        # Get messages from this chat thread
        query = Message.query.options(
            joinedload(Message.sender),
            joinedload(Message.recipient)
        ).filter(Message.chat_id == chat_id).order_by(Message.created_at.asc())

        all_messages = query.all()
        
        # Filter messages based on thread type and user access
        result = []
        for msg in all_messages:
            # For personal threads, only show if user is sender or recipient
            if chat.thread_type == 'personal':
                if msg.sender_id != user_id and msg.recipient_id != user_id:
                    continue
            
            # For anonymous threads, only show if user is the recipient
            if chat.thread_type == 'anonymous':
                if msg.recipient_id != user_id:
                    continue
            
            result.append(MessageService.message_to_dict(msg))
        
        return result

    @staticmethod
    def create_message(gc_id, chat_id, sender_id, content, anonymous=False, recipient_id=None):
        """
        Create a message in a group chat, automatically routing to the correct thread.
        - gc_id: The group chat ID
        - chat_id: The requested chat_id (may be ignored based on message type)
        - sender_id: The sender's user ID
        - content: Message content
        - anonymous: Whether the message is anonymous
        - recipient_id: If set, creates a personal/anonymous inbox message
        
        Rules:
        1. If recipient_id is None → always goes to general thread (gc_id), regardless of anonymous flag
        2. If recipient_id is set and anonymous=True → goes to recipient's anonymous inbox thread
        3. If recipient_id is set and anonymous=False → goes to personal inbox thread between sender and recipient
        """
        target_chat_id = None
        
        if recipient_id is None:
            # General message: always goes to general thread
            target_chat_id = MessageService.get_or_create_thread(
                gc_id=gc_id,
                thread_type='general'
            )
        elif recipient_id is not None and anonymous:
            # Anonymous inbox message: goes to recipient's anonymous inbox thread
            target_chat_id = MessageService.get_or_create_thread(
                gc_id=gc_id,
                thread_type='anonymous',
                user1_id=recipient_id
            )
        elif recipient_id is not None and not anonymous:
            # Personal inbox message: goes to personal thread between sender and recipient
            target_chat_id = MessageService.get_or_create_thread(
                gc_id=gc_id,
                thread_type='personal',
                user1_id=sender_id,
                user2_id=recipient_id
            )
        
        # Create the message
        message = Message(
            chat_id=target_chat_id,
            sender_id=sender_id,
            recipient_id=recipient_id,
            content=content,
            anonymous=anonymous,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.session.add(message)
        db.session.commit()
        return MessageService.message_to_dict(message)

    @staticmethod
    def message_to_dict(message):
        """
        Convert message to dictionary for API response.
        Note: chat_id is excluded from message objects since the frontend
        already knows which thread it's viewing from the top-level chat_id.
        """
        return {
            "id": message.id,
            # chat_id removed - frontend knows the thread from response.chat_id
            "sender": None if message.anonymous or not message.sender else {
                "id": message.sender.id,
                "name": message.sender.name
            },
            "recipient": None if not message.recipient else {
                "id": message.recipient.id,
                "name": message.recipient.name
            },
            "content": message.content,
            "anonymous": message.anonymous,
            "created_at": message.created_at.isoformat(),
            "updated_at": message.updated_at.isoformat()
        }
