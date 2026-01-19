# app/services/chat_service.py
from ..models import Chat, ChatMembership, Message
from ..db.database import db
from sqlalchemy.orm import joinedload

class GroupChatService:

    @staticmethod
    def get_user_group_chats(user_id):
        """
        Get all group chats the user is a member of.
        Returns list of group chats where user has membership in the main GC (gc_id=None).
        """
        # Find all memberships where user is a member of main group chats (gc_id=None)
        memberships = ChatMembership.query.join(Chat).filter(
            ChatMembership.user_id == user_id,
            Chat.gc_id == None,
            Chat.thread_type == None  # Main group chat, not a thread
        ).all()
        
        # Extract the group chats
        group_chats = [membership.chat for membership in memberships]
        
        # Return simple list with id and name
        return [{"id": gc.id, "name": gc.name} for gc in group_chats]

    @staticmethod
    def create_chat(name, creator_id):
        # Main group chat has gc_id = None (it's the parent)
        gc = Chat(name=name, created_by_id=creator_id, gc_id=None, thread_type=None)
        db.session.add(gc)
        db.session.flush()  # Get the ID
        
        # Add creator as member of the main GC
        membership = ChatMembership(
            chat_id=gc.id,
            user_id=creator_id,
            is_admin=True
        )
        db.session.add(membership)
        
        # Automatically create 2 chat threads: general and anonymous
        general_chat = Chat(
            name=f"{name} - General",
            created_by_id=creator_id,
            gc_id=gc.id,
            thread_type='general'
        )
        db.session.add(general_chat)
        db.session.flush()
        
        anonymous_chat = Chat(
            name=f"{name} - Anonymous Inbox",
            created_by_id=creator_id,
            gc_id=gc.id,
            thread_type='anonymous'
        )
        db.session.add(anonymous_chat)
        db.session.flush()
        
        # Add creator as member of both threads
        general_membership = ChatMembership(chat_id=general_chat.id, user_id=creator_id)
        anonymous_membership = ChatMembership(chat_id=anonymous_chat.id, user_id=creator_id)
        db.session.add(general_membership)
        db.session.add(anonymous_membership)
        
        db.session.commit()
        return gc

    @staticmethod
    def add_member(gc_id, user_id):
        """
        Add a user to a group chat.
        Adds them to the main GC and both chat threads (general and anonymous).
        """
        # Add to main group chat
        existing = ChatMembership.query.filter_by(
            chat_id=gc_id,
            user_id=user_id
        ).first()

        if not existing:
            membership = ChatMembership(chat_id=gc_id, user_id=user_id)
            db.session.add(membership)
        else:
            membership = existing
        
        # Find the general and anonymous threads
        general_chat = Chat.query.filter_by(
            gc_id=gc_id,
            thread_type='general'
        ).first()
        
        anonymous_chat = Chat.query.filter_by(
            gc_id=gc_id,
            thread_type='anonymous',
            created_by_id=user_id  # User's own anonymous inbox
        ).first()
        
        # Add user to general thread
        if general_chat:
            existing_general = ChatMembership.query.filter_by(
                chat_id=general_chat.id,
                user_id=user_id
            ).first()
            if not existing_general:
                general_membership = ChatMembership(chat_id=general_chat.id, user_id=user_id)
                db.session.add(general_membership)
        
        # Add user to their anonymous inbox thread (create if doesn't exist)
        if not anonymous_chat:
            anonymous_chat = Chat(
                name="Anonymous Inbox",
                created_by_id=user_id,
                gc_id=gc_id,
                thread_type='anonymous'
            )
            db.session.add(anonymous_chat)
            db.session.flush()
        
        existing_anonymous = ChatMembership.query.filter_by(
            chat_id=anonymous_chat.id,
            user_id=user_id
        ).first()
        if not existing_anonymous:
            anonymous_membership = ChatMembership(chat_id=anonymous_chat.id, user_id=user_id)
            db.session.add(anonymous_membership)
        
        db.session.commit()
        return membership

    @staticmethod
    def get_chat_view(chat_id, viewer_id):
        # chat_id is the gc_id (main group chat)
        gc = Chat.query.options(
            joinedload(Chat.members).joinedload(ChatMembership.user),
            joinedload(Chat.messages)
        ).get(chat_id)

        if not gc:
            return None

        # Find the general and anonymous chat threads for this GC
        general_chat = Chat.query.filter_by(
            gc_id=chat_id,
            thread_type='general'
        ).first()
        
        anonymous_chat = Chat.query.filter_by(
            gc_id=chat_id,
            thread_type='anonymous',
            created_by_id=viewer_id  # User's own anonymous inbox
        ).first()

        # Build chats array with actual database IDs
        chats = []
        if general_chat:
            chats.append({"id": general_chat.id, "type": "general"})
        if anonymous_chat:
            chats.append({"id": anonymous_chat.id, "type": "anonymous"})

        return {
            "id": gc.id,
            "name": gc.name,
            "members": [
                {"id": m.user.id, "name": m.user.name}
                for m in gc.members
            ],
            "chats": chats
        }


    @staticmethod
    def get_group_members(gc_id, viewer_id):
        """
        Get all members of a group chat.
        - gc_id: The main group chat ID
        - viewer_id: The user requesting the members (must be a member)
        Returns list of members with id, name, email.
        """
        # Verify viewer is a member
        if not ChatMembership.user_in_group_chat(viewer_id, gc_id):
            return None
        
        # Get the main group chat
        gc = Chat.query.get(gc_id)
        if not gc:
            return None
        
        # Get all memberships for the main GC
        memberships = ChatMembership.query.filter_by(chat_id=gc_id).all()
        
        # Return member info
        members = []
        for membership in memberships:
            user = membership.user
            members.append({
                "id": user.id,
                "name": user.name,
                "email": user.email
            })
        
        return members

    @staticmethod
    def delete_group_chat(group_chat_id):
        """
        Delete a group chat and all its chats
        """
        group_chat = GroupChat.query.get(group_chat_id)
        if not group_chat:
            return False

        db.session.delete(group_chat)
        db.session.commit()
        return True
