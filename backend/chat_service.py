from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from datetime import datetime
from models import Chat, Message
import uuid

def create_chat(db: Session, user_id: int, document_name: str, document_path: str) -> Chat:
    """Create a new chat session"""
    chat = Chat(
        id=str(uuid.uuid4()),
        user_id=user_id,
        document_name=document_name,
        document_path=document_path
    )
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat

def get_user_chats(db: Session, user_id: int) -> List[Chat]:
    """Get all chats for a user"""
    return db.query(Chat).filter(Chat.user_id == user_id).order_by(Chat.updated_at.desc()).all()

def get_chat_by_id(db: Session, chat_id: str, user_id: int) -> Optional[Chat]:
    """Get a specific chat by ID for a user"""
    return db.query(Chat).filter(and_(Chat.id == chat_id, Chat.user_id == user_id)).first()

def add_message(db: Session, chat_id: str, role: str, content: str) -> Message:
    """Add a message to a chat"""
    message = Message(
        id=str(uuid.uuid4()),
        chat_id=chat_id,
        role=role,
        content=content
    )
    db.add(message)
    
    # Update chat's updated_at timestamp
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if chat:
        chat.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(message)
    return message

def get_chat_messages(db: Session, chat_id: str) -> List[Message]:
    """Get all messages for a chat"""
    return db.query(Message).filter(Message.chat_id == chat_id).order_by(Message.timestamp).all()

def search_chats(db: Session, user_id: int, query: str) -> List[Chat]:
    """Search chats by document name or message content"""
    # Search in document names
    chats_by_document = db.query(Chat).filter(
        and_(
            Chat.user_id == user_id,
            Chat.document_name.contains(query)
        )
    ).all()
    
    # Search in message content
    chats_by_messages = db.query(Chat).join(Message).filter(
        and_(
            Chat.user_id == user_id,
            Message.content.contains(query)
        )
    ).distinct().all()
    
    # Combine results and remove duplicates
    chat_dict = {}
    for chat in chats_by_document + chats_by_messages:
        chat_dict[chat.id] = chat
    
    return list(chat_dict.values())

def delete_chat(db: Session, chat_id: str, user_id: int) -> bool:
    """Delete a chat and all its messages"""
    chat = db.query(Chat).filter(and_(Chat.id == chat_id, Chat.user_id == user_id)).first()
    if chat:
        db.delete(chat)
        db.commit()
        return True
    return False

def get_recent_chats(db: Session, user_id: int, limit: int = 10) -> List[Chat]:
    """Get recent chats for a user"""
    return db.query(Chat).filter(Chat.user_id == user_id).order_by(Chat.updated_at.desc()).limit(limit).all()