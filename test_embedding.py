"""
Test script for the embedding and vector store pipeline.
"""

import sys
import os

# Add src directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from embedding_vectorstore import main as run_embedding_pipeline

def test_embedding_pipeline():
    """Test the embedding and vector store pipeline."""
    
    print("Testing Embedding and Vector Store Pipeline...")
    print("=" * 60)
    
    try:
        # Run the embedding pipeline
        vector_store, faiss_index, metadata = run_embedding_pipeline()
        
        if faiss_index and metadata and len(metadata) > 0:
            print(f"✅ SUCCESS: Created vector store with {len(metadata)} vectors")
            
            # Test a sample search
            print("\n🔍 Testing sample search...")
            results = vector_store.search_similar("diabetes treatment", k=3)
            
            if results:
                print(f"✅ Search test successful - found {len(results)} results")
                for i, result in enumerate(results[:2]):
                    print(f"  Result {i+1}: Score {result['score']:.4f}, Source: {result['metadata'].get('source_type', 'unknown')}")
            else:
                print("⚠️  Search test returned no results")
            
            return True
        else:
            print("❌ ERROR: Vector store creation failed")
            return False
            
    except Exception as e:
        print(f"❌ ERROR during embedding pipeline: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_embedding_pipeline()
    if success:
        print("\n🎉 Embedding and vector store pipeline test completed successfully!")
    else:
        print("\n💥 Embedding and vector store pipeline test failed!")
        sys.exit(1)
