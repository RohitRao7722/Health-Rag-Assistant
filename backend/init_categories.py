"""
Initialize default medical categories for the health RAG system.
"""

import asyncio
import sys
import os

# Add backend directory to path
sys.path.append(os.path.dirname(__file__))

from database import CategoryDB, ConversationDB

async def initialize_categories():
    """Initialize default medical categories."""
    print("🏥 Initializing medical categories...")
    
    # Initialize database first
    await ConversationDB.init_db()
    
    categories = [
        # Main Categories
        {
            "name": "Symptoms & Signs",
            "description": "Physical and mental symptoms, warning signs, and clinical presentations",
            "keywords": ["symptoms", "signs", "pain", "fever", "headache", "fatigue", "nausea"]
        },
        {
            "name": "Diseases & Conditions",
            "description": "Medical conditions, diseases, disorders, and syndromes",
            "keywords": ["disease", "condition", "disorder", "syndrome", "illness", "infection"]
        },
        {
            "name": "Treatments & Medications",
            "description": "Medical treatments, therapies, medications, and procedures",
            "keywords": ["treatment", "therapy", "medication", "drug", "procedure", "surgery"]
        },
        {
            "name": "Prevention & Wellness",
            "description": "Preventive care, health promotion, and wellness strategies",
            "keywords": ["prevention", "wellness", "health promotion", "screening", "vaccination"]
        },
        {
            "name": "Nutrition & Diet",
            "description": "Nutritional information, dietary guidelines, and food-related health topics",
            "keywords": ["nutrition", "diet", "food", "vitamins", "minerals", "calories"]
        },
        {
            "name": "Mental Health",
            "description": "Mental health conditions, psychological well-being, and emotional health",
            "keywords": ["mental health", "psychology", "depression", "anxiety", "stress", "mood"]
        },
        {
            "name": "Women's Health",
            "description": "Health topics specific to women including reproductive health",
            "keywords": ["women's health", "pregnancy", "menstruation", "menopause", "reproductive"]
        },
        {
            "name": "Men's Health",
            "description": "Health topics specific to men including reproductive health",
            "keywords": ["men's health", "prostate", "testosterone", "male reproductive"]
        },
        {
            "name": "Children's Health",
            "description": "Pediatric health, child development, and family health topics",
            "keywords": ["children", "pediatric", "kids", "infant", "adolescent", "development"]
        },
        {
            "name": "Chronic Conditions",
            "description": "Long-term health conditions requiring ongoing management",
            "keywords": ["chronic", "diabetes", "hypertension", "arthritis", "heart disease"]
        },
        {
            "name": "Emergency & First Aid",
            "description": "Emergency medical situations and first aid procedures",
            "keywords": ["emergency", "first aid", "urgent", "acute", "trauma", "poisoning"]
        },
        {
            "name": "Herbs & Supplements",
            "description": "Herbal medicines, dietary supplements, and alternative therapies",
            "keywords": ["herbs", "supplements", "vitamins", "minerals", "alternative medicine"]
        }
    ]
    
    created_count = 0
    for category_data in categories:
        try:
            category_id = await CategoryDB.create_category(
                name=category_data["name"],
                description=category_data["description"],
                keywords=category_data["keywords"]
            )
            print(f"✅ Created category: {category_data['name']} (ID: {category_id})")
            created_count += 1
        except Exception as e:
            print(f"⚠️  Category '{category_data['name']}' might already exist: {str(e)}")
    
    print(f"\n🎉 Successfully initialized {created_count} medical categories!")
    
    # Display all categories
    print("\n📋 Current categories:")
    categories_list = await CategoryDB.get_categories()
    for cat in categories_list:
        print(f"  - {cat['name']}: {len(cat['keywords'])} keywords")
    
    return created_count

if __name__ == "__main__":
    asyncio.run(initialize_categories())
