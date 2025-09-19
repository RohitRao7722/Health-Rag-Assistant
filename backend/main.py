"""
FastAPI Backend for Health RAG Chatbot
Provides REST API endpoints for the React frontend.
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime
import logging
import os
import asyncio
import sys

# Add src directory to path for RAG imports
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from rag_pipeline import HealthRAGPipeline
from database import ConversationDB, SearchDB, CategoryDB, HealthDashboardDB

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Global RAG pipeline instance
rag_pipeline: Optional[HealthRAGPipeline] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan event handler for startup and shutdown."""
    # Startup
    global rag_pipeline
    try:
        logger.info("Initializing database...")
        await ConversationDB.init_db()
        logger.info("✅ Database initialized successfully")
        
        logger.info("Initializing Health RAG Pipeline...")
        # Use absolute path to vector store from project root
        vector_store_path = os.path.join(os.path.dirname(__file__), '..', 'data', 'vectorstore')
        rag_pipeline = HealthRAGPipeline(vector_store_path=vector_store_path)
        logger.info("✅ RAG Pipeline initialized successfully")
    except Exception as e:
        logger.error(f"❌ Failed to initialize system: {str(e)}")
        rag_pipeline = None
    
    yield
    
    # Shutdown
    logger.info("Shutting down Health RAG Pipeline...")

# Initialize FastAPI app with lifespan
app = FastAPI(
    title="Health RAG Chatbot API",
    description="REST API for Health Data Retrieval-Augmented Generation System",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Key Management Models
class APIKeyStatus(BaseModel):
    """API key status information."""
    is_default_key_active: bool
    default_key_limit_exceeded: bool
    user_key_required: bool
    error_message: Optional[str] = None

class UserAPIKeyRequest(BaseModel):
    """Request to set user's API key."""
    api_key: str = Field(..., min_length=10, description="User's Groq API key")
    session_id: Optional[str] = Field(default=None, description="User session ID")

class APIKeyValidationResponse(BaseModel):
    """Response for API key validation."""
    is_valid: bool
    error_message: Optional[str] = None
    key_info: Optional[Dict[str, Any]] = None

# Store user API keys temporarily (in production, use Redis or secure storage)
user_api_keys: Dict[str, str] = {}

# Pydantic models for API
class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    include_context: bool = False

class ChatResponse(BaseModel):
    id: str
    message: str
    response: str
    sources: List[str]
    confidence_scores: List[float]
    response_time: float
    timestamp: str
    session_id: str
    context_available: bool

class ContextRequest(BaseModel):
    response_id: str

class ContextChunk(BaseModel):
    rank: int
    source: str
    source_type: str
    chunk_id: str
    confidence: float
    content: str

class ContextResponse(BaseModel):
    response_id: str
    chunks: List[ContextChunk]

class HealthStatus(BaseModel):
    status: str
    rag_initialized: bool
    vector_store_size: int
    model_name: str

class SourceInfo(BaseModel):
    name: str
    type: str
    description: str
    chunk_count: int

class ConversationCreate(BaseModel):
    title: Optional[str] = None

class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    message_count: int
    last_message_preview: Optional[str] = None

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    type: str
    content: str
    timestamp: str
    sources: Optional[List[str]] = None
    confidence_scores: Optional[List[float]] = None
    response_time: Optional[float] = None
    context_available: bool = False
    extra_data: Optional[Dict[str, Any]] = None

class ConversationStats(BaseModel):
    total_conversations: int
    total_messages: int
    average_messages_per_conversation: float

# Search Models
class SearchRequest(BaseModel):
    query: str
    category: Optional[str] = None
    limit: int = 10
    user_session: Optional[str] = None

class SearchResult(BaseModel):
    chunk_id: str
    content: str
    source: str
    confidence_score: float
    category: Optional[str] = None

class SearchResponse(BaseModel):
    query: str
    results: List[SearchResult]
    total_results: int
    search_time: float
    suggestions: List[str] = []

class AutocompleteRequest(BaseModel):
    partial_query: str
    limit: int = 5

class CategoryResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    parent_category: Optional[str] = None
    keywords: List[str] = []
    chunk_count: int = 0

class SearchHistoryResponse(BaseModel):
    id: str
    query_text: str
    timestamp: str
    result_count: int
    category: Optional[str] = None

class PopularSearchResponse(BaseModel):
    query_text: str
    search_count: int
    avg_results: float

# Health Dashboard Models
class UserProfileResponse(BaseModel):
    id: str
    user_session: str
    display_name: Optional[str] = None
    age_range: Optional[str] = None
    gender: Optional[str] = None
    health_interests: List[str] = []
    chronic_conditions: List[str] = []
    health_goals: List[str] = []
    created_at: str
    updated_at: str

class UserProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    age_range: Optional[str] = None
    gender: Optional[str] = None
    health_interests: Optional[List[str]] = None
    chronic_conditions: Optional[List[str]] = None
    health_goals: Optional[List[str]] = None

class HealthAnalytics(BaseModel):
    conversation_count: int
    message_count: int
    topic_discussions: List[Dict[str, Any]]
    recent_discussions: List[Dict[str, Any]]
    bookmark_count: int
    most_discussed_topics: List[Dict[str, Any]]

class BookmarkRequest(BaseModel):
    message_id: str
    conversation_id: str
    response_content: str
    response_sources: Optional[List[str]] = None
    bookmark_note: Optional[str] = None
    topic_tags: Optional[List[str]] = None

class BookmarkResponse(BaseModel):
    id: str
    message_id: str
    conversation_id: str
    content: str
    sources: List[str]
    note: Optional[str] = None
    tags: List[str]
    created_at: str

class HealthInsightResponse(BaseModel):
    id: str
    type: str
    title: str
    description: str
    related_topics: List[str]
    confidence_score: Optional[float] = None
    priority: str
    is_read: bool
    created_at: str

# In-memory storage for responses (in production, use Redis or database)
response_cache: Dict[str, Any] = {}


@app.get("/", response_model=Dict[str, str])
async def root():
    """Root endpoint with API information."""
    return {
        "message": "Health RAG Chatbot API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health", response_model=HealthStatus)
async def health_check():
    """Health check endpoint."""
    if rag_pipeline is None:
        raise HTTPException(status_code=503, detail="RAG Pipeline not initialized")
    
    return HealthStatus(
        status="healthy",
        rag_initialized=True,
        vector_store_size=len(rag_pipeline.metadata) if rag_pipeline.metadata else 0,
        model_name=rag_pipeline.model_name
    )

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Main chat endpoint for health questions."""
    if rag_pipeline is None:
        raise HTTPException(status_code=503, detail="RAG Pipeline not initialized")
    
    try:
        # Generate unique IDs
        response_id = str(uuid.uuid4())
        session_id = request.session_id or await ConversationDB.create_conversation(user_session="anonymous-user")
        
        logger.info(f"Processing chat request: {request.message[:50]}...")
        
        # Check if user has provided their own API key
        user_api_key = None
        if session_id and session_id in user_api_keys:
            user_api_key = user_api_keys[session_id]
            logger.info(f"Using user-provided API key for session: {session_id}")
        
        # Try to query with user key first, then fall back to default
        result = None
        api_error = None
        
        try:
            # Query the RAG pipeline (it will use user key if provided)
            result = await query_with_fallback(
                rag_pipeline=rag_pipeline,
                question=request.message,
                user_api_key=user_api_key,
                k=3
            )
        except Exception as e:
            api_error = str(e)
            logger.error(f"Chat query failed: {api_error}")
            
            # If it's a rate limit error, suggest user API key
            if "rate limit" in api_error.lower() or "quota" in api_error.lower():
                raise HTTPException(
                    status_code=429, 
                    detail={
                        "error": "API rate limit exceeded",
                        "message": "The default API key has reached its limit. Please provide your own Groq API key to continue.",
                        "user_key_required": True,
                        "error_code": "RATE_LIMIT_EXCEEDED"
                    }
                )
            else:
                raise HTTPException(status_code=500, detail=f"Query failed: {api_error}")
        
        if not result:
            raise HTTPException(status_code=500, detail="Failed to generate response")
        
        # Store response and context for later retrieval
        response_cache[response_id] = {
            "result": result,
            "request": request,
            "timestamp": datetime.now().isoformat()
        }
        
        # Save messages to database
        await ConversationDB.add_message(
            conversation_id=session_id,
            message_type="user",
            content=request.message
        )
        
        await ConversationDB.add_message(
            conversation_id=session_id,
            message_type="bot",
            content=result.answer,
            sources=result.sources,
            confidence_scores=result.confidence_scores,
            response_time=result.response_time,
            context_available=bool(hasattr(result, 'retrieved_chunks') and result.retrieved_chunks)
        )
        
        # Clean up old responses (keep last 100)
        if len(response_cache) > 100:
            oldest_keys = list(response_cache.keys())[:-100]
            for key in oldest_keys:
                del response_cache[key]
        
        return ChatResponse(
            id=response_id,
            message=request.message,
            response=result.answer,
            sources=result.sources,
            confidence_scores=result.confidence_scores,
            response_time=result.response_time,
            timestamp=result.timestamp,
            session_id=session_id,
            context_available=bool(hasattr(result, 'retrieved_chunks') and result.retrieved_chunks)
        )
        
    except Exception as e:
        logger.error(f"Error processing chat request: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")

@app.post("/api/context", response_model=ContextResponse)
async def get_context(request: ContextRequest):
    """Get context chunks for a specific response."""
    if request.response_id not in response_cache:
        raise HTTPException(status_code=404, detail="Response not found")
    
    try:
        cached_response = response_cache[request.response_id]
        result = cached_response["result"]
        
        if not hasattr(result, 'retrieved_chunks') or not result.retrieved_chunks:
            return ContextResponse(response_id=request.response_id, chunks=[])
        
        chunks = []
        for i, chunk in enumerate(result.retrieved_chunks):
            # Clean up source path
            source = chunk['metadata'].get('source', 'Unknown source')
            clean_source = source.replace("data/", "").replace("\\", "/")
            
            # Determine source type
            source_type = chunk['metadata'].get('source_type', 'unknown')
            if "NIH MedlinePlus" in source:
                source_type = "NIH MedlinePlus"
            elif "json_by_topic" in source:
                source_type = "Medical Q&A"
            elif "who" in source:
                source_type = "WHO Factsheet"
            
            chunks.append(ContextChunk(
                rank=chunk['rank'],
                source=clean_source,
                source_type=source_type,
                chunk_id=chunk['chunk_id'],
                confidence=chunk['score'],
                content=chunk.get('content', 'Content not available')[:1000]  # Limit content length
            ))
        
        return ContextResponse(
            response_id=request.response_id,
            chunks=chunks
        )
        
    except Exception as e:
        logger.error(f"Error retrieving context: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving context: {str(e)}")

@app.get("/api/sources", response_model=List[SourceInfo])
async def get_sources():
    """Get information about available data sources."""
    return [
        SourceInfo(
            name="NIH MedlinePlus Health Topics",
            type="nih_medlineplus",
            description="Comprehensive health information from the National Institutes of Health",
            chunk_count=113
        ),
        SourceInfo(
            name="Medical Q&A Database",
            type="medical_qa",
            description="Extensive collection of medical questions and answers",
            chunk_count=26343
        ),
        SourceInfo(
            name="WHO Health Factsheets",
            type="who_factsheet",
            description="World Health Organization factsheets on major health conditions",
            chunk_count=111
        )
    ]

@app.get("/api/stats")
async def get_stats():
    """Get system statistics."""
    if rag_pipeline is None:
        raise HTTPException(status_code=503, detail="RAG Pipeline not initialized")
    
    return {
        "total_chunks": len(rag_pipeline.metadata) if rag_pipeline.metadata else 0,
        "model_name": rag_pipeline.model_name,
        "embedding_dimension": rag_pipeline.vector_store.embedding_dim if rag_pipeline.vector_store else 0,
        "active_sessions": len(set(r["request"].session_id for r in response_cache.values() if r.get("request") and hasattr(r["request"], 'session_id') and r["request"].session_id)),
        "total_queries": len(response_cache)
    }

# Conversation Management Endpoints

@app.post("/api/conversations", response_model=ConversationResponse)
async def create_conversation(request: ConversationCreate):
    """Create a new conversation."""
    try:
        conversation_id = await ConversationDB.create_conversation(request.title, user_session="anonymous-user")
        conversations = await ConversationDB.get_conversations(limit=1)
        
        if conversations:
            return ConversationResponse(**conversations[0])
        else:
            raise HTTPException(status_code=500, detail="Failed to create conversation")
            
    except Exception as e:
        logger.error(f"Error creating conversation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating conversation: {str(e)}")

@app.get("/api/conversations", response_model=List[ConversationResponse])
async def get_conversations(limit: int = 50):
    """Get list of conversations."""
    try:
        conversations = await ConversationDB.get_conversations(limit=limit)
        return [ConversationResponse(**conv) for conv in conversations]
    except Exception as e:
        logger.error(f"Error retrieving conversations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving conversations: {str(e)}")

@app.get("/api/conversations/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_conversation_messages(conversation_id: str):
    """Get messages for a specific conversation."""
    try:
        messages = await ConversationDB.get_conversation_messages(conversation_id)
        return [MessageResponse(**msg) for msg in messages]
    except Exception as e:
        logger.error(f"Error retrieving messages: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving messages: {str(e)}")

@app.delete("/api/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation and all its messages."""
    try:
        success = await ConversationDB.delete_conversation(conversation_id)
        if success:
            return {"message": "Conversation deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Conversation not found")
    except Exception as e:
        logger.error(f"Error deleting conversation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting conversation: {str(e)}")

@app.put("/api/conversations/{conversation_id}/title")
async def update_conversation_title(conversation_id: str, request: ConversationCreate):
    """Update conversation title."""
    try:
        if not request.title:
            raise HTTPException(status_code=400, detail="Title is required")
            
        success = await ConversationDB.update_conversation_title(conversation_id, request.title)
        if success:
            return {"message": "Title updated successfully"}
        else:
            raise HTTPException(status_code=404, detail="Conversation not found")
    except Exception as e:
        logger.error(f"Error updating title: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating title: {str(e)}")

@app.get("/api/conversations/stats", response_model=ConversationStats)
async def get_conversation_stats():
    """Get conversation statistics."""
    try:
        stats = await ConversationDB.get_conversation_stats()
        return ConversationStats(**stats)
    except Exception as e:
        logger.error(f"Error retrieving conversation stats: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving stats: {str(e)}")

# Advanced Search Endpoints

@app.post("/api/search", response_model=SearchResponse)
async def advanced_search(request: SearchRequest):
    """Advanced search with filtering and autocomplete."""
    if rag_pipeline is None:
        raise HTTPException(status_code=503, detail="RAG Pipeline not initialized")
    
    try:
        import time
        start_time = time.time()
        
        # Perform vector search using existing RAG pipeline
        result = rag_pipeline.query(
            question=request.query,
            k=request.limit,
            include_debug=True
        )
        
        search_time = time.time() - start_time
        
        # Convert results to SearchResult format
        search_results = []
        if hasattr(result, 'retrieved_chunks') and result.retrieved_chunks:
            for i, chunk in enumerate(result.retrieved_chunks):
                search_results.append(SearchResult(
                    chunk_id=f"chunk_{i}",
                    content=chunk.get('content', ''),
                    source=chunk.get('source', 'Unknown'),
                    confidence_score=result.confidence_scores[i] if i < len(result.confidence_scores) else 0.0,
                    category=request.category
                ))
        
        # Get autocomplete suggestions
        suggestions = await SearchDB.get_autocomplete_suggestions(request.query, limit=3)
        
        # Save search query to history
        await SearchDB.save_search_query(
            query_text=request.query,
            user_session=request.user_session,
            result_count=len(search_results),
            category=request.category
        )
        
        return SearchResponse(
            query=request.query,
            results=search_results,
            total_results=len(search_results),
            search_time=search_time,
            suggestions=suggestions
        )
        
    except Exception as e:
        logger.error(f"Error in advanced search: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Search error: {str(e)}")

@app.get("/api/search/autocomplete")
async def get_autocomplete(q: str, limit: int = 5):
    """Get autocomplete suggestions for search queries."""
    try:
        if len(q) < 2:
            return []
        
        suggestions = await SearchDB.get_autocomplete_suggestions(q, limit=limit)
        
        # Add some predefined health-related suggestions if no history exists
        if not suggestions:
            predefined_suggestions = [
                "diabetes symptoms", "heart disease prevention", "migraine treatment",
                "blood pressure management", "anxiety disorders", "depression symptoms",
                "covid-19 symptoms", "flu prevention", "cancer screening", "nutrition guidelines"
            ]
            suggestions = [s for s in predefined_suggestions if q.lower() in s.lower()][:limit]
        
        return suggestions
        
    except Exception as e:
        logger.error(f"Error getting autocomplete: {str(e)}")
        return []

@app.get("/api/search/history", response_model=List[SearchHistoryResponse])
async def get_search_history(user_session: str = None, limit: int = 20):
    """Get search history for a user session."""
    try:
        history = await SearchDB.get_search_history(user_session=user_session, limit=limit)
        return [SearchHistoryResponse(**item) for item in history]
    except Exception as e:
        logger.error(f"Error retrieving search history: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving search history: {str(e)}")

@app.get("/api/search/popular", response_model=List[PopularSearchResponse])
async def get_popular_searches(limit: int = 10):
    """Get most popular search queries."""
    try:
        popular = await SearchDB.get_popular_searches(limit=limit)
        return [PopularSearchResponse(**item) for item in popular]
    except Exception as e:
        logger.error(f"Error retrieving popular searches: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving popular searches: {str(e)}")

@app.get("/api/categories", response_model=List[CategoryResponse])
async def get_categories(parent_only: bool = False):
    """Get medical categories for filtering."""
    try:
        categories = await CategoryDB.get_categories(parent_only=parent_only)
        return [CategoryResponse(**cat) for cat in categories]
    except Exception as e:
        logger.error(f"Error retrieving categories: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving categories: {str(e)}")

@app.post("/api/categories")
async def create_category(
    name: str,
    description: str = None,
    parent_category: str = None,
    keywords: List[str] = None
):
    """Create a new medical category."""
    try:
        category_id = await CategoryDB.create_category(
            name=name,
            description=description,
            parent_category=parent_category,
            keywords=keywords or []
        )
        return {"id": category_id, "message": "Category created successfully"}
    except Exception as e:
        logger.error(f"Error creating category: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating category: {str(e)}")

# Health Dashboard Endpoints

@app.get("/api/dashboard/profile/{user_session}", response_model=UserProfileResponse)
async def get_user_profile(user_session: str):
    """Get or create user profile for health dashboard."""
    try:
        profile = await HealthDashboardDB.get_or_create_user_profile(user_session)
        return UserProfileResponse(**profile)
    except Exception as e:
        logger.error(f"Error retrieving user profile: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving user profile: {str(e)}")

@app.put("/api/dashboard/profile/{user_session}", response_model=UserProfileResponse)
async def update_user_profile(user_session: str, profile_update: UserProfileUpdate):
    """Update user profile."""
    try:
        updated_profile = await HealthDashboardDB.update_user_profile(
            user_session=user_session,
            display_name=profile_update.display_name,
            age_range=profile_update.age_range,
            gender=profile_update.gender,
            health_interests=profile_update.health_interests,
            chronic_conditions=profile_update.chronic_conditions,
            health_goals=profile_update.health_goals
        )
        
        if updated_profile:
            return UserProfileResponse(**updated_profile)
        else:
            raise HTTPException(status_code=404, detail="User profile not found")
    except Exception as e:
        logger.error(f"Error updating user profile: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating user profile: {str(e)}")

@app.get("/api/dashboard/analytics/{user_session}", response_model=HealthAnalytics)
async def get_user_health_analytics(user_session: str):
    """Get comprehensive health analytics for a user."""
    try:
        analytics = await HealthDashboardDB.get_user_health_analytics(user_session)
        return HealthAnalytics(**analytics)
    except Exception as e:
        logger.error(f"Error retrieving health analytics: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving health analytics: {str(e)}")

@app.post("/api/dashboard/bookmark")
async def bookmark_response(bookmark_request: BookmarkRequest, user_session: str):
    """Bookmark a response for later reference."""
    try:
        bookmark_id = await HealthDashboardDB.bookmark_response(
            user_session=user_session,
            message_id=bookmark_request.message_id,
            conversation_id=bookmark_request.conversation_id,
            response_content=bookmark_request.response_content,
            response_sources=bookmark_request.response_sources,
            bookmark_note=bookmark_request.bookmark_note,
            topic_tags=bookmark_request.topic_tags
        )
        return {"id": bookmark_id, "message": "Response bookmarked successfully"}
    except Exception as e:
        logger.error(f"Error bookmarking response: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error bookmarking response: {str(e)}")

@app.get("/api/dashboard/bookmarks/{user_session}", response_model=List[BookmarkResponse])
async def get_user_bookmarks(user_session: str, limit: int = 50):
    """Get user's bookmarked responses."""
    try:
        bookmarks = await HealthDashboardDB.get_user_bookmarks(user_session, limit=limit)
        return [BookmarkResponse(**bookmark) for bookmark in bookmarks]
    except Exception as e:
        logger.error(f"Error retrieving bookmarks: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving bookmarks: {str(e)}")

@app.get("/api/dashboard/insights/{user_session}", response_model=List[HealthInsightResponse])
async def get_user_insights(user_session: str, unread_only: bool = False):
    """Get health insights for a user."""
    try:
        insights = await HealthDashboardDB.get_user_insights(user_session, unread_only=unread_only)
        return [HealthInsightResponse(**insight) for insight in insights]
    except Exception as e:
        logger.error(f"Error retrieving health insights: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error retrieving health insights: {str(e)}")

@app.post("/api/dashboard/insights")
async def create_health_insight(
    user_session: str,
    insight_type: str,
    title: str,
    description: str,
    related_topics: List[str] = None,
    confidence_score: float = None,
    priority: str = "medium"
):
    """Create a health insight for the user."""
    try:
        insight_id = await HealthDashboardDB.create_health_insight(
            user_session=user_session,
            insight_type=insight_type,
            title=title,
            description=description,
            related_topics=related_topics or [],
            confidence_score=confidence_score,
            priority=priority
        )
        return {"id": insight_id, "message": "Health insight created successfully"}
    except Exception as e:
        logger.error(f"Error creating health insight: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error creating health insight: {str(e)}")

# API Key Management Endpoints

@app.get("/api/key-status", response_model=APIKeyStatus)
async def get_api_key_status():
    """Check the status of the default API key."""
    try:
        # Test the default API key by making a simple request
        if rag_pipeline and rag_pipeline.llm:
            # Try a simple test query to check if key is working
            test_result = await test_api_key(os.getenv("GROQ_API_KEY"))
            
            if test_result["is_valid"]:
                return APIKeyStatus(
                    is_default_key_active=True,
                    default_key_limit_exceeded=False,
                    user_key_required=False
                )
            else:
                return APIKeyStatus(
                    is_default_key_active=False,
                    default_key_limit_exceeded=True,
                    user_key_required=True,
                    error_message=test_result.get("error_message", "Default API key limit exceeded")
                )
        else:
            return APIKeyStatus(
                is_default_key_active=False,
                default_key_limit_exceeded=True,
                user_key_required=True,
                error_message="RAG pipeline not initialized"
            )
    except Exception as e:
        logger.error(f"Error checking API key status: {str(e)}")
        return APIKeyStatus(
            is_default_key_active=False,
            default_key_limit_exceeded=True,
            user_key_required=True,
            error_message=str(e)
        )

@app.post("/api/validate-key", response_model=APIKeyValidationResponse)
async def validate_user_api_key(request: UserAPIKeyRequest):
    """Validate a user's API key."""
    try:
        # Test the provided API key
        test_result = await test_api_key(request.api_key)
        
        if test_result["is_valid"]:
            # Store the key for the session (in production, use secure storage)
            session_id = request.session_id or str(uuid.uuid4())
            user_api_keys[session_id] = request.api_key
            
            return APIKeyValidationResponse(
                is_valid=True,
                key_info={
                    "session_id": session_id,
                    "key_prefix": request.api_key[:8] + "...",
                    "validated_at": datetime.now().isoformat()
                }
            )
        else:
            return APIKeyValidationResponse(
                is_valid=False,
                error_message=test_result.get("error_message", "Invalid API key")
            )
    except Exception as e:
        logger.error(f"Error validating API key: {str(e)}")
        return APIKeyValidationResponse(
            is_valid=False,
            error_message=str(e)
        )

@app.delete("/api/user-key/{session_id}")
async def remove_user_api_key(session_id: str):
    """Remove a user's API key from session."""
    try:
        if session_id in user_api_keys:
            del user_api_keys[session_id]
            return {"message": "API key removed successfully"}
        else:
            raise HTTPException(status_code=404, detail="Session not found")
    except Exception as e:
        logger.error(f"Error removing API key: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Helper function to query with API key fallback
async def query_with_fallback(rag_pipeline, question: str, user_api_key: str = None, k: int = 3):
    """Query RAG pipeline with user API key fallback."""
    
    if user_api_key:
        # Create temporary pipeline with user's API key
        try:
            from langchain_groq import ChatGroq
            
            # Create new LLM instance with user's key
            user_llm = ChatGroq(
                groq_api_key=user_api_key,
                model_name="llama-3.1-8b-instant",
                temperature=0.1
            )
            
            # Temporarily replace the LLM in pipeline
            original_llm = rag_pipeline.llm
            rag_pipeline.llm = user_llm
            
            try:
                # Query with user's key
                result = rag_pipeline.query(
                    question=question,
                    k=k,
                    include_debug=False
                )
                return result
            finally:
                # Restore original LLM
                rag_pipeline.llm = original_llm
                
        except Exception as e:
            logger.error(f"Failed to use user API key: {str(e)}")
            # Fall back to default key
            pass
    
    # Use default pipeline
    return rag_pipeline.query(
        question=question,
        k=k,
        include_debug=False
    )

# Helper function to test API keys
async def test_api_key(api_key: str) -> Dict[str, Any]:
    """Test if an API key is valid by making a simple request."""
    try:
        from langchain_groq import ChatGroq
        
        # Create a temporary LLM instance with the test key
        test_llm = ChatGroq(
            groq_api_key=api_key,
            model_name="llama-3.1-8b-instant",
            temperature=0.1
        )
        
        # Make a simple test request
        response = test_llm.invoke("Hello")
        
        return {
            "is_valid": True,
            "response_length": len(response.content) if hasattr(response, 'content') else 0
        }
        
    except Exception as e:
        error_msg = str(e).lower()
        
        if "rate limit" in error_msg or "quota" in error_msg:
            return {
                "is_valid": False,
                "error_message": "API key rate limit exceeded"
            }
        elif "invalid" in error_msg or "unauthorized" in error_msg:
            return {
                "is_valid": False,
                "error_message": "Invalid API key"
            }
        else:
            return {
                "is_valid": False,
                "error_message": f"API key test failed: {str(e)}"
            }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
