# app/models.py
from .db.database import db  # your SQLAlchemy db instance
from datetime import datetime

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=True)
    google_id = db.Column(db.String(120), unique=True, nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    chat_memberships = db.relationship("ChatMembership", back_populates="user", cascade="all, delete-orphan")
    sent_messages = db.relationship("Message", back_populates="sender", foreign_keys="[Message.sender_id]")
    received_messages = db.relationship("Message", back_populates="recipient", foreign_keys="[Message.recipient_id]")

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name
        }

    def __repr__(self):
        return f"<User {self.email}>"
class ChatMembership(db.Model):
    __tablename__ = "chat_memberships"
    id = db.Column(db.Integer, primary_key=True)
    chat_id = db.Column(db.Integer, db.ForeignKey("chats.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_admin = db.Column(db.Boolean, default=False)  # optional, for managing chat

    # Relationships
    chat = db.relationship("Chat", back_populates="members")
    user = db.relationship("User", back_populates="chat_memberships")
    
    @staticmethod
    def user_in_group_chat(user_id, gc_id):
        """
        Check if user is a member of any chat in the group chat (gc_id).
        Membership at group level grants access to all threads in that group.
        """
        # Check if user is member of the main group chat
        main_membership = ChatMembership.query.filter_by(user_id=user_id, chat_id=gc_id).first()
        if main_membership:
            return True
        
        # Check if user is member of any thread in the group chat
        thread_membership = ChatMembership.query.join(Chat).filter(
            ChatMembership.user_id == user_id,
            Chat.gc_id == gc_id
        ).first()
        
        return thread_membership is not None
class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    
    chat_id = db.Column(db.Integer, db.ForeignKey("chats.id"), nullable=False)
    sender_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)  # nullable for fully anonymous messages
    recipient_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)  
    # If recipient_id is set → personal inbox message
    # If recipient_id is None → belongs to general or anonymous GC thread

    content = db.Column(db.Text, nullable=False)
    anonymous = db.Column(db.Boolean, default=False)  # hides sender in GC or inbox

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    chat = db.relationship("Chat", back_populates="messages")
    sender = db.relationship("User", foreign_keys=[sender_id])
    recipient = db.relationship("User", foreign_keys=[recipient_id])
class Chat(db.Model):
    __tablename__ = "chats"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    created_by_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    gc_id = db.Column(db.Integer, db.ForeignKey("chats.id"), nullable=True)  # If set, this is a thread within a group chat
    thread_type = db.Column(db.String(20), nullable=True)  # 'general', 'anonymous', 'personal', None (main group chat)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    members = db.relationship("ChatMembership", back_populates="chat", cascade="all, delete-orphan")
    messages = db.relationship("Message", back_populates="chat", cascade="all, delete-orphan")
    creator = db.relationship("User", foreign_keys=[created_by_id])
    parent_group = db.relationship("Chat", remote_side=[id], backref="threads")

