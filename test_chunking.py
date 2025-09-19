"""
Test script for the document chunking pipeline.
"""

import sys
import os

# Add src directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from document_chunking import main as run_chunking

def test_chunking():
    """Test the document chunking pipeline."""
    
    print("Testing Document Chunking Pipeline...")
    print("=" * 50)
    
    try:
        # Run the chunking pipeline
        chunked_docs = run_chunking()
        
        if chunked_docs and len(chunked_docs) > 0:
            print(f"✅ SUCCESS: Created {len(chunked_docs)} chunks")
            return True
        else:
            print("❌ ERROR: No chunks were created")
            return False
            
    except Exception as e:
        print(f"❌ ERROR during chunking: {str(e)}")
        return False

if __name__ == "__main__":
    success = test_chunking()
    if success:
        print("\n🎉 Document chunking pipeline test completed successfully!")
    else:
        print("\n💥 Document chunking pipeline test failed!")
        sys.exit(1)
