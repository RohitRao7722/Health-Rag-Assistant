"""
Test script for the RAG pipeline.
"""

import sys
import os

# Add src directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from rag_pipeline import HealthRAGPipeline

def test_rag_pipeline():
    """Test the RAG pipeline with sample queries."""
    
    print("Testing Health Data RAG Pipeline...")
    print("=" * 60)
    
    try:
        # Initialize RAG pipeline
        rag = HealthRAGPipeline()
        
        # Test queries
        test_questions = [
            "What are the symptoms of diabetes?",
            "How can I prevent heart disease?"
        ]
        
        print(f"\n🧪 Testing with {len(test_questions)} sample questions...")
        
        success_count = 0
        for i, question in enumerate(test_questions, 1):
            print(f"\n--- Test {i}: {question} ---")
            
            try:
                result = rag.query(question, k=3)
                
                if result.answer and result.sources:
                    print(f"✅ SUCCESS: Got answer with {len(result.sources)} sources")
                    print(f"   Answer preview: {result.answer[:100]}...")
                    print(f"   Top source: {result.sources[0] if result.sources else 'None'}")
                    success_count += 1
                else:
                    print("⚠️  WARNING: Got response but missing answer or sources")
                    
            except Exception as e:
                print(f"❌ ERROR: {str(e)}")
        
        print(f"\n📊 RESULTS: {success_count}/{len(test_questions)} queries successful")
        
        if success_count == len(test_questions):
            print("🎉 All tests passed! RAG pipeline is working correctly.")
            return True
        else:
            print("⚠️  Some tests failed. Check the setup and try again.")
            return False
            
    except Exception as e:
        print(f"❌ ERROR initializing RAG pipeline: {str(e)}")
        print("\nPlease ensure:")
        print("1. Vector store exists (run embedding pipeline first)")
        print("2. GROQ_API_KEY is set in .env file (optional for testing)")
        return False

if __name__ == "__main__":
    success = test_rag_pipeline()
    if not success:
        sys.exit(1)
