"""
Migration script to add user_session to existing conversations.
"""

import asyncio
import sys
import os

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import ConversationDB, AsyncSessionLocal, Conversation

async def migrate_conversations():
    """Add user_session to existing conversations."""
    print("🔄 Migrating existing conversations...")
    
    # Initialize database first
    await ConversationDB.init_db()
    
    async with AsyncSessionLocal() as session:
        from sqlalchemy import select, update
        
        # Update all conversations without user_session
        result = await session.execute(
            update(Conversation)
            .where(Conversation.user_session.is_(None))
            .values(user_session="anonymous-user")
        )
        
        await session.commit()
        
        print(f"✅ Updated {result.rowcount} conversations with user_session")
        
        # Verify the update
        count_result = await session.execute(
            select(Conversation).where(Conversation.user_session == "anonymous-user")
        )
        conversations = count_result.scalars().all()
        
        print(f"📊 Total conversations with user_session: {len(conversations)}")

if __name__ == "__main__":
    asyncio.run(migrate_conversations())
