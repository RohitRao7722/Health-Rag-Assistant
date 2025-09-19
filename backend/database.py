"""
Database models and operations for conversation memory.
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, JSON, Float, Boolean, create_engine, select, func, desc
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from datetime import datetime
from typing import List, Dict, Any, Optional
import json
import uuid

# Database URL - using SQLite for simplicity
DATABASE_URL = "sqlite+aiosqlite:///./conversations.db"

# Create async engine
engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

Base = declarative_base()

class Conversation(Base):
    """Conversation model for storing chat sessions."""
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    message_count = Column(Integer, default=0)
    last_message_preview = Column(Text, nullable=True)
    user_session = Column(String, nullable=True, default="anonymous-user")  # Track user sessions

class Message(Base):
    """Message model for storing individual chat messages."""
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id = Column(String, nullable=False)
    type = Column(String, nullable=False)  # 'user' or 'bot'
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Bot message specific fields
    sources = Column(JSON, nullable=True)  # List of source paths
    confidence_scores = Column(JSON, nullable=True)  # List of confidence scores
    response_time = Column(Float, nullable=True)
    context_available = Column(String, nullable=True)  # Boolean as string
    
    # Additional data
    extra_data = Column(JSON, nullable=True)

# Database operations
class ConversationDB:
    """Database operations for conversations and messages."""
    
    @staticmethod
    async def init_db():
        """Initialize the database tables."""
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    
    @staticmethod
    async def create_conversation(title: str = None, user_session: str = "anonymous-user") -> str:
        """Create a new conversation and return its ID."""
        if not title:
            title = f"Health Chat - {datetime.now().strftime('%Y-%m-%d %H:%M')}"
        
        conversation = Conversation(
            id=str(uuid.uuid4()),
            title=title,
            message_count=0,
            user_session=user_session
        )
        
        async with AsyncSessionLocal() as session:
            session.add(conversation)
            await session.commit()
            await session.refresh(conversation)
            return conversation.id
    
    @staticmethod
    async def get_conversations(limit: int = 50) -> List[Dict[str, Any]]:
        """Get list of conversations ordered by most recent."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, desc
            
            result = await session.execute(
                select(Conversation)
                .order_by(desc(Conversation.updated_at))
                .limit(limit)
            )
            conversations = result.scalars().all()
            
            return [
                {
                    "id": conv.id,
                    "title": conv.title,
                    "created_at": conv.created_at.isoformat(),
                    "updated_at": conv.updated_at.isoformat(),
                    "message_count": conv.message_count,
                    "last_message_preview": conv.last_message_preview
                }
                for conv in conversations
            ]
    
    @staticmethod
    async def get_conversation_messages(conversation_id: str) -> List[Dict[str, Any]]:
        """Get all messages for a conversation."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            result = await session.execute(
                select(Message)
                .where(Message.conversation_id == conversation_id)
                .order_by(Message.timestamp)
            )
            messages = result.scalars().all()
            
            return [
                {
                    "id": msg.id,
                    "conversation_id": msg.conversation_id,
                    "type": msg.type,
                    "content": msg.content,
                    "timestamp": msg.timestamp.isoformat(),
                    "sources": msg.sources,
                    "confidence_scores": msg.confidence_scores,
                    "response_time": msg.response_time,
                    "context_available": msg.context_available == "true" if msg.context_available else False,
                    "extra_data": msg.extra_data
                }
                for msg in messages
            ]
    
    @staticmethod
    async def add_message(
        conversation_id: str,
        message_type: str,
        content: str,
        sources: List[str] = None,
        confidence_scores: List[float] = None,
        response_time: float = None,
        context_available: bool = False,
        extra_data: Dict[str, Any] = None
    ) -> str:
        """Add a message to a conversation."""
        message = Message(
            id=str(uuid.uuid4()),
            conversation_id=conversation_id,
            type=message_type,
            content=content,
            sources=sources,
            confidence_scores=confidence_scores,
            response_time=response_time,
            context_available="true" if context_available else "false",
            extra_data=extra_data
        )
        
        async with AsyncSessionLocal() as session:
            # Add the message
            session.add(message)
            
            # Update conversation metadata
            from sqlalchemy import select, update
            
            # Get current conversation
            result = await session.execute(
                select(Conversation).where(Conversation.id == conversation_id)
            )
            conversation = result.scalar_one_or_none()
            
            if conversation:
                # Update conversation
                conversation.updated_at = datetime.utcnow()
                conversation.message_count += 1
                conversation.last_message_preview = content[:100] + "..." if len(content) > 100 else content
            
            await session.commit()
            await session.refresh(message)
            return message.id
    
    @staticmethod
    async def delete_conversation(conversation_id: str) -> bool:
        """Delete a conversation and all its messages."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import delete
            
            # Delete messages first
            await session.execute(
                delete(Message).where(Message.conversation_id == conversation_id)
            )
            
            # Delete conversation
            result = await session.execute(
                delete(Conversation).where(Conversation.id == conversation_id)
            )
            
            await session.commit()
            return result.rowcount > 0
    
    @staticmethod
    async def update_conversation_title(conversation_id: str, title: str) -> bool:
        """Update conversation title."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            result = await session.execute(
                select(Conversation).where(Conversation.id == conversation_id)
            )
            conversation = result.scalar_one_or_none()
            
            if conversation:
                conversation.title = title
                conversation.updated_at = datetime.utcnow()
                await session.commit()
                return True
            
            return False
    
    @staticmethod
    async def get_conversation_stats() -> Dict[str, Any]:
        """Get conversation statistics."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, func
            
            # Count conversations
            conv_result = await session.execute(
                select(func.count(Conversation.id))
            )
            total_conversations = conv_result.scalar()
            
            # Count messages
            msg_result = await session.execute(
                select(func.count(Message.id))
            )
            total_messages = msg_result.scalar()
            
            return {
                "total_conversations": total_conversations,
                "total_messages": total_messages,
                "average_messages_per_conversation": total_messages / max(total_conversations, 1)
            }

# Search Operations
class SearchDB:
    """Database operations for search functionality."""
    
    @staticmethod
    async def save_search_query(
        query_text: str,
        user_session: str = None,
        result_count: int = 0,
        category: str = None
    ) -> str:
        """Save a search query to history."""
        search_query = SearchQuery(
            id=str(uuid.uuid4()),
            query_text=query_text,
            user_session=user_session,
            result_count=result_count,
            category=category
        )
        
        async with AsyncSessionLocal() as session:
            session.add(search_query)
            await session.commit()
            await session.refresh(search_query)
            return search_query.id
    
    @staticmethod
    async def get_search_history(
        user_session: str = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get search history for a user session."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, desc
            
            query = select(SearchQuery).order_by(desc(SearchQuery.timestamp)).limit(limit)
            
            if user_session:
                query = query.where(SearchQuery.user_session == user_session)
            
            result = await session.execute(query)
            queries = result.scalars().all()
            
            return [
                {
                    "id": q.id,
                    "query_text": q.query_text,
                    "timestamp": q.timestamp.isoformat(),
                    "result_count": q.result_count,
                    "category": q.category
                }
                for q in queries
            ]
    
    @staticmethod
    async def get_popular_searches(limit: int = 10) -> List[Dict[str, Any]]:
        """Get most popular search queries."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, func, desc
            
            result = await session.execute(
                select(
                    SearchQuery.query_text,
                    func.count(SearchQuery.id).label('search_count'),
                    func.avg(SearchQuery.result_count).label('avg_results')
                )
                .group_by(SearchQuery.query_text)
                .order_by(desc('search_count'))
                .limit(limit)
            )
            
            popular_queries = result.all()
            
            return [
                {
                    "query_text": q.query_text,
                    "search_count": q.search_count,
                    "avg_results": float(q.avg_results) if q.avg_results else 0
                }
                for q in popular_queries
            ]
    
    @staticmethod
    async def get_autocomplete_suggestions(
        partial_query: str,
        limit: int = 5
    ) -> List[str]:
        """Get autocomplete suggestions based on search history."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, func, desc
            
            # Search for queries that start with or contain the partial query
            result = await session.execute(
                select(SearchQuery.query_text, func.count(SearchQuery.id).label('frequency'))
                .where(SearchQuery.query_text.ilike(f'%{partial_query}%'))
                .group_by(SearchQuery.query_text)
                .order_by(desc('frequency'))
                .limit(limit)
            )
            
            suggestions = result.all()
            return [s.query_text for s in suggestions]

# Medical Categories Operations
class CategoryDB:
    """Database operations for medical categories."""
    
    @staticmethod
    async def create_category(
        name: str,
        description: str = None,
        parent_category: str = None,
        keywords: List[str] = None
    ) -> str:
        """Create a new medical category."""
        category = MedicalCategory(
            id=str(uuid.uuid4()),
            name=name,
            description=description,
            parent_category=parent_category,
            keywords=keywords or []
        )
        
        async with AsyncSessionLocal() as session:
            session.add(category)
            await session.commit()
            await session.refresh(category)
            return category.id
    
    @staticmethod
    async def get_categories(parent_only: bool = False) -> List[Dict[str, Any]]:
        """Get all medical categories."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            query = select(MedicalCategory)
            
            if parent_only:
                query = query.where(MedicalCategory.parent_category.is_(None))
            
            result = await session.execute(query)
            categories = result.scalars().all()
            
            return [
                {
                    "id": cat.id,
                    "name": cat.name,
                    "description": cat.description,
                    "parent_category": cat.parent_category,
                    "keywords": cat.keywords,
                    "chunk_count": cat.chunk_count
                }
                for cat in categories
            ]
    
    @staticmethod
    async def update_category_chunk_count(category_name: str, count: int):
        """Update the chunk count for a category."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            result = await session.execute(
                select(MedicalCategory).where(MedicalCategory.name == category_name)
            )
            category = result.scalar_one_or_none()
            
            if category:
                category.chunk_count = count
                await session.commit()

# Health Dashboard Operations
class HealthDashboardDB:
    """Database operations for health dashboard functionality."""
    
    @staticmethod
    async def get_or_create_user_profile(user_session: str) -> Dict[str, Any]:
        """Get or create user profile."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            # Try to get existing profile
            result = await session.execute(
                select(UserProfile).where(UserProfile.user_session == user_session)
            )
            profile = result.scalar_one_or_none()
            
            if not profile:
                # Create new profile
                profile = UserProfile(
                    id=str(uuid.uuid4()),
                    user_session=user_session,
                    health_interests=[],
                    chronic_conditions=[],
                    health_goals=[]
                )
                session.add(profile)
                await session.commit()
                await session.refresh(profile)
            
            return {
                "id": profile.id,
                "user_session": profile.user_session,
                "display_name": profile.display_name,
                "age_range": profile.age_range,
                "gender": profile.gender,
                "health_interests": profile.health_interests or [],
                "chronic_conditions": profile.chronic_conditions or [],
                "health_goals": profile.health_goals or [],
                "created_at": profile.created_at.isoformat(),
                "updated_at": profile.updated_at.isoformat()
            }
    
    @staticmethod
    async def update_user_profile(
        user_session: str,
        display_name: str = None,
        age_range: str = None,
        gender: str = None,
        health_interests: List[str] = None,
        chronic_conditions: List[str] = None,
        health_goals: List[str] = None
    ) -> Dict[str, Any]:
        """Update user profile."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select
            
            result = await session.execute(
                select(UserProfile).where(UserProfile.user_session == user_session)
            )
            profile = result.scalar_one_or_none()
            
            if profile:
                if display_name is not None:
                    profile.display_name = display_name
                if age_range is not None:
                    profile.age_range = age_range
                if gender is not None:
                    profile.gender = gender
                if health_interests is not None:
                    profile.health_interests = health_interests
                if chronic_conditions is not None:
                    profile.chronic_conditions = chronic_conditions
                if health_goals is not None:
                    profile.health_goals = health_goals
                
                profile.updated_at = datetime.utcnow()
                await session.commit()
                await session.refresh(profile)
                
                return {
                    "id": profile.id,
                    "user_session": profile.user_session,
                    "display_name": profile.display_name,
                    "age_range": profile.age_range,
                    "gender": profile.gender,
                    "health_interests": profile.health_interests or [],
                    "chronic_conditions": profile.chronic_conditions or [],
                    "health_goals": profile.health_goals or [],
                    "updated_at": profile.updated_at.isoformat()
                }
            
            return None
    
    @staticmethod
    async def track_health_discussion(
        user_session: str,
        conversation_id: str,
        topic_category: str,
        topic_keywords: List[str] = None,
        discussion_summary: str = None,
        sentiment: str = None,
        urgency_level: str = None
    ) -> str:
        """Track a health topic discussion."""
        discussion = HealthTopicDiscussion(
            id=str(uuid.uuid4()),
            user_session=user_session,
            conversation_id=conversation_id,
            topic_category=topic_category,
            topic_keywords=topic_keywords or [],
            discussion_summary=discussion_summary,
            sentiment=sentiment,
            urgency_level=urgency_level
        )
        
        async with AsyncSessionLocal() as session:
            session.add(discussion)
            await session.commit()
            await session.refresh(discussion)
            return discussion.id
    
    @staticmethod
    async def get_user_health_analytics(user_session: str) -> Dict[str, Any]:
        """Get comprehensive health analytics for a user."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, func, desc
            
            # Get conversation count
            conv_result = await session.execute(
                select(func.count(Conversation.id.distinct()))
                .where(Conversation.user_session == user_session)
            )
            conversation_count = conv_result.scalar() or 0
            
            # Get message count
            msg_result = await session.execute(
                select(func.count(Message.id))
                .join(Conversation, Message.conversation_id == Conversation.id)
                .where(Conversation.user_session == user_session)
            )
            message_count = msg_result.scalar() or 0
            
            # Get topic discussions
            topic_result = await session.execute(
                select(
                    HealthTopicDiscussion.topic_category,
                    func.count(HealthTopicDiscussion.id).label('discussion_count')
                )
                .where(HealthTopicDiscussion.user_session == user_session)
                .group_by(HealthTopicDiscussion.topic_category)
                .order_by(desc('discussion_count'))
            )
            topic_discussions = [
                {"category": row.topic_category, "count": row.discussion_count}
                for row in topic_result.all()
            ]
            
            # Get recent discussions
            recent_result = await session.execute(
                select(HealthTopicDiscussion)
                .where(HealthTopicDiscussion.user_session == user_session)
                .order_by(desc(HealthTopicDiscussion.timestamp))
                .limit(10)
            )
            recent_discussions = [
                {
                    "id": disc.id,
                    "topic_category": disc.topic_category,
                    "keywords": disc.topic_keywords,
                    "summary": disc.discussion_summary,
                    "sentiment": disc.sentiment,
                    "urgency": disc.urgency_level,
                    "timestamp": disc.timestamp.isoformat()
                }
                for disc in recent_result.scalars().all()
            ]
            
            # Get bookmarks count
            bookmark_result = await session.execute(
                select(func.count(BookmarkedResponse.id))
                .where(BookmarkedResponse.user_session == user_session)
            )
            bookmark_count = bookmark_result.scalar() or 0
            
            return {
                "conversation_count": conversation_count,
                "message_count": message_count,
                "topic_discussions": topic_discussions,
                "recent_discussions": recent_discussions,
                "bookmark_count": bookmark_count,
                "most_discussed_topics": topic_discussions[:5]
            }
    
    @staticmethod
    async def bookmark_response(
        user_session: str,
        message_id: str,
        conversation_id: str,
        response_content: str,
        response_sources: List[str] = None,
        bookmark_note: str = None,
        topic_tags: List[str] = None
    ) -> str:
        """Bookmark a response for later reference."""
        bookmark = BookmarkedResponse(
            id=str(uuid.uuid4()),
            user_session=user_session,
            message_id=message_id,
            conversation_id=conversation_id,
            response_content=response_content,
            response_sources=response_sources or [],
            bookmark_note=bookmark_note,
            topic_tags=topic_tags or []
        )
        
        async with AsyncSessionLocal() as session:
            session.add(bookmark)
            await session.commit()
            await session.refresh(bookmark)
            return bookmark.id
    
    @staticmethod
    async def get_user_bookmarks(user_session: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get user's bookmarked responses."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, desc
            
            result = await session.execute(
                select(BookmarkedResponse)
                .where(BookmarkedResponse.user_session == user_session)
                .order_by(desc(BookmarkedResponse.created_at))
                .limit(limit)
            )
            
            bookmarks = result.scalars().all()
            
            return [
                {
                    "id": bookmark.id,
                    "message_id": bookmark.message_id,
                    "conversation_id": bookmark.conversation_id,
                    "content": bookmark.response_content,
                    "sources": bookmark.response_sources,
                    "note": bookmark.bookmark_note,
                    "tags": bookmark.topic_tags,
                    "created_at": bookmark.created_at.isoformat()
                }
                for bookmark in bookmarks
            ]
    
    @staticmethod
    async def create_health_insight(
        user_session: str,
        insight_type: str,
        title: str,
        description: str,
        related_topics: List[str] = None,
        confidence_score: float = None,
        priority: str = "medium"
    ) -> str:
        """Create a health insight for the user."""
        insight = HealthInsight(
            id=str(uuid.uuid4()),
            user_session=user_session,
            insight_type=insight_type,
            title=title,
            description=description,
            related_topics=related_topics or [],
            confidence_score=confidence_score,
            priority=priority
        )
        
        async with AsyncSessionLocal() as session:
            session.add(insight)
            await session.commit()
            await session.refresh(insight)
            return insight.id
    
    @staticmethod
    async def get_user_insights(user_session: str, unread_only: bool = False) -> List[Dict[str, Any]]:
        """Get health insights for a user."""
        async with AsyncSessionLocal() as session:
            from sqlalchemy import select, desc
            
            query = select(HealthInsight).where(HealthInsight.user_session == user_session)
            
            if unread_only:
                query = query.where(HealthInsight.is_read == False)
            
            query = query.order_by(desc(HealthInsight.created_at))
            
            result = await session.execute(query)
            insights = result.scalars().all()
            
            return [
                {
                    "id": insight.id,
                    "type": insight.insight_type,
                    "title": insight.title,
                    "description": insight.description,
                    "related_topics": insight.related_topics,
                    "confidence_score": insight.confidence_score,
                    "priority": insight.priority,
                    "is_read": insight.is_read,
                    "created_at": insight.created_at.isoformat()
                }
                for insight in insights
            ]

# Search Models (re-added)
class SearchQuery(Base):
    """Search query history model."""
    __tablename__ = "search_queries"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    query_text = Column(Text, nullable=False)
    user_session = Column(String, nullable=True)  # For anonymous tracking
    timestamp = Column(DateTime, default=datetime.utcnow)
    result_count = Column(Integer, default=0)
    category = Column(String, nullable=True)

class MedicalCategory(Base):
    """Medical categories for organizing health topics."""
    __tablename__ = "medical_categories"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False, unique=True)
    description = Column(Text, nullable=True)
    parent_category = Column(String, nullable=True)  # For hierarchical categories
    keywords = Column(JSON, nullable=True)  # Associated keywords
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

# Health Dashboard Models (re-added)
class UserProfile(Base):
    """User profile for health dashboard."""
    __tablename__ = "user_profiles"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_session = Column(String, nullable=False, unique=True)  # Anonymous user tracking
    display_name = Column(String, nullable=True)
    age_range = Column(String, nullable=True)  # "18-25", "26-35", etc.
    gender = Column(String, nullable=True)
    health_interests = Column(JSON, nullable=True)  # List of health topics
    chronic_conditions = Column(JSON, nullable=True)  # List of conditions
    health_goals = Column(JSON, nullable=True)  # List of health goals
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class HealthTopicDiscussion(Base):
    """Track health topics discussed by users."""
    __tablename__ = "health_topic_discussions"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_session = Column(String, nullable=False)
    conversation_id = Column(String, nullable=False)
    topic_category = Column(String, nullable=False)  # Medical category
    topic_keywords = Column(JSON, nullable=True)  # Extracted keywords
    discussion_summary = Column(Text, nullable=True)  # AI-generated summary
    sentiment = Column(String, nullable=True)  # positive, negative, neutral, concerned
    urgency_level = Column(String, nullable=True)  # low, medium, high, urgent
    timestamp = Column(DateTime, default=datetime.utcnow)

class BookmarkedResponse(Base):
    """User bookmarked responses for later reference."""
    __tablename__ = "bookmarked_responses"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_session = Column(String, nullable=False)
    message_id = Column(String, nullable=False)
    conversation_id = Column(String, nullable=False)
    response_content = Column(Text, nullable=False)
    response_sources = Column(JSON, nullable=True)
    bookmark_note = Column(Text, nullable=True)  # User's personal note
    topic_tags = Column(JSON, nullable=True)  # User-defined tags
    created_at = Column(DateTime, default=datetime.utcnow)

class HealthInsight(Base):
    """AI-generated health insights for users."""
    __tablename__ = "health_insights"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_session = Column(String, nullable=False)
    insight_type = Column(String, nullable=False)  # trend, recommendation, alert, summary
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    related_topics = Column(JSON, nullable=True)
    confidence_score = Column(Float, nullable=True)
    is_read = Column(Boolean, default=False)
    priority = Column(String, default="medium")  # low, medium, high
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)  # For time-sensitive insights

