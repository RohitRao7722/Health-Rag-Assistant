"""
Test script for conversation database functionality.
"""

import asyncio
import sys
import os

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import ConversationDB

async def test_conversation_db():
    """Test the conversation database functionality."""
    print("🧪 Testing Conversation Database...")
    
    try:
        # Initialize database
        print("1. Initializing database...")
        await ConversationDB.init_db()
        print("✅ Database initialized")
        
        # Create a conversation
        print("2. Creating conversation...")
        conv_id = await ConversationDB.create_conversation("Test Health Chat")
        print(f"✅ Created conversation: {conv_id}")
        
        # Add messages
        print("3. Adding messages...")
        user_msg_id = await ConversationDB.add_message(
            conversation_id=conv_id,
            message_type="user",
            content="What are the symptoms of diabetes?"
        )
        print(f"✅ Added user message: {user_msg_id}")
        
        bot_msg_id = await ConversationDB.add_message(
            conversation_id=conv_id,
            message_type="bot",
            content="Diabetes symptoms include increased thirst, frequent urination, and fatigue.",
            sources=["NIH MedlinePlus", "WHO Factsheet"],
            confidence_scores=[0.95, 0.87],
            response_time=1.2,
            context_available=True
        )
        print(f"✅ Added bot message: {bot_msg_id}")
        
        # Get conversations
        print("4. Retrieving conversations...")
        conversations = await ConversationDB.get_conversations()
        print(f"✅ Found {len(conversations)} conversations")
        for conv in conversations:
            print(f"   - {conv['title']} ({conv['message_count']} messages)")
        
        # Get messages
        print("5. Retrieving messages...")
        messages = await ConversationDB.get_conversation_messages(conv_id)
        print(f"✅ Found {len(messages)} messages")
        for msg in messages:
            print(f"   - {msg['type']}: {msg['content'][:50]}...")
        
        # Get stats
        print("6. Getting statistics...")
        stats = await ConversationDB.get_conversation_stats()
        print(f"✅ Stats: {stats['total_conversations']} conversations, {stats['total_messages']} messages")
        
        print("\n🎉 All tests passed! Conversation memory is working correctly.")
        return True
        
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = asyncio.run(test_conversation_db())
    if success:
        print("\n✅ Database is ready for conversation memory!")
    else:
        print("\n❌ Database setup needs fixing.")
