"""
Test script for the data ingestion pipeline.
Run this to verify that the multi-format data loader works correctly.
"""

import sys
import os

# Add src directory to path so we can import our module
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from data_ingestion import load_documents, inspect_documents

def test_data_ingestion():
    """Test the data ingestion pipeline with a small sample."""
    
    print("Testing Health Data Ingestion Pipeline...")
    print("=" * 50)
    
    # Test with the actual data directories
    data_dirs = [
        "data/NIH MedlinePlus Health Topics",
        "data/json_by_topic", 
        "data/who"
    ]
    
    try:
        # Load documents
        docs = load_documents(data_dirs)
        
        # Basic validation
        if not docs:
            print("❌ ERROR: No documents were loaded!")
            return False
        
        print(f"✅ SUCCESS: Loaded {len(docs)} documents")
        
        # Inspect a few documents
        inspect_documents(docs, num_samples=2)
        
        # Validate document structure
        for i, doc in enumerate(docs[:3]):
            if not hasattr(doc, 'page_content') or not hasattr(doc, 'metadata'):
                print(f"❌ ERROR: Document {i} missing required attributes")
                return False
            
            if not doc.page_content:
                print(f"⚠️  WARNING: Document {i} has empty content")
            
            if 'source' not in doc.metadata:
                print(f"⚠️  WARNING: Document {i} missing source metadata")
        
        print("✅ Document structure validation passed")
        return True
        
    except Exception as e:
        print(f"❌ ERROR during ingestion: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_data_ingestion()
    if success:
        print("\n🎉 Data ingestion pipeline test completed successfully!")
    else:
        print("\n💥 Data ingestion pipeline test failed!")
        sys.exit(1)
