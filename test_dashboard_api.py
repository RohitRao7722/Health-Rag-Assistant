"""
Test script for dashboard API endpoints.
"""

import asyncio
import sys
import os

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import HealthDashboardDB, ConversationDB

async def test_dashboard_apis():
    """Test dashboard API functionality."""
    print("🧪 Testing Health Dashboard APIs...")
    
    # Initialize database
    await ConversationDB.init_db()
    
    # Test user profile creation
    print("\n1. Testing user profile creation...")
    user_session = "test-user-123"
    
    try:
        profile = await HealthDashboardDB.get_or_create_user_profile(user_session)
        print(f"✅ Created user profile: {profile['id']}")
        print(f"   User session: {profile['user_session']}")
        
        # Test profile update
        print("\n2. Testing profile update...")
        updated_profile = await HealthDashboardDB.update_user_profile(
            user_session=user_session,
            display_name="Test User",
            age_range="25-35",
            gender="other",
            health_interests=["Nutrition", "Exercise", "Mental Health"],
            chronic_conditions=["Diabetes"],
            health_goals=["Lose weight", "Exercise more"]
        )
        
        if updated_profile:
            print(f"✅ Updated profile successfully")
            print(f"   Name: {updated_profile['display_name']}")
            print(f"   Interests: {updated_profile['health_interests']}")
        
        # Test health analytics
        print("\n3. Testing health analytics...")
        analytics = await HealthDashboardDB.get_user_health_analytics(user_session)
        print(f"✅ Retrieved analytics:")
        print(f"   Conversations: {analytics['conversation_count']}")
        print(f"   Messages: {analytics['message_count']}")
        print(f"   Bookmarks: {analytics['bookmark_count']}")
        
        # Test bookmark creation
        print("\n4. Testing bookmark creation...")
        bookmark_id = await HealthDashboardDB.bookmark_response(
            user_session=user_session,
            message_id="test-msg-123",
            conversation_id="test-conv-123",
            response_content="This is a test health response about diabetes management.",
            response_sources=["NIH", "WHO"],
            bookmark_note="Important diabetes info",
            topic_tags=["diabetes", "management"]
        )
        print(f"✅ Created bookmark: {bookmark_id}")
        
        # Test bookmarks retrieval
        bookmarks = await HealthDashboardDB.get_user_bookmarks(user_session)
        print(f"✅ Retrieved {len(bookmarks)} bookmarks")
        
        # Test health insight creation
        print("\n5. Testing health insight creation...")
        insight_id = await HealthDashboardDB.create_health_insight(
            user_session=user_session,
            insight_type="recommendation",
            title="Diabetes Management Tip",
            description="Based on your discussions, consider monitoring blood sugar levels more frequently.",
            related_topics=["diabetes", "blood sugar"],
            confidence_score=0.85,
            priority="high"
        )
        print(f"✅ Created health insight: {insight_id}")
        
        # Test insights retrieval
        insights = await HealthDashboardDB.get_user_insights(user_session)
        print(f"✅ Retrieved {len(insights)} insights")
        
        print("\n🎉 All dashboard API tests passed!")
        
    except Exception as e:
        print(f"❌ Error during testing: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_dashboard_apis())
