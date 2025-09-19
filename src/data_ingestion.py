"""
Data Ingestion Pipeline for Health Data
Converts mixed-format health data (csv, pdf, txt, json, html) into uniform LangChain documents.
"""

from langchain_community.document_loaders import (
    CSVLoader, TextLoader, JSONLoader, PyPDFLoader
)

# HTML loader not needed for current dataset - we only have txt, json, and pdf files
import os
import pickle
from typing import List
from langchain.schema import Document


def load_documents(data_dirs: List[str]) -> List[Document]:
    """
    Load documents from multiple directories with different file formats.
    
    Args:
        data_dirs: List of directory paths containing health data files
        
    Returns:
        List of LangChain Document objects with content and metadata
    """
    documents = []
    
    for data_dir in data_dirs:
        if not os.path.exists(data_dir):
            print(f"Warning: Directory {data_dir} does not exist. Skipping...")
            continue
            
        print(f"Processing directory: {data_dir}")
        
        for fname in os.listdir(data_dir):
            fpath = os.path.join(data_dir, fname)
            
            # Skip directories
            if os.path.isdir(fpath):
                continue
                
            try:
                if fname.endswith(".csv"):
                    print(f"  Loading CSV: {fname}")
                    documents.extend(CSVLoader(fpath).load())
                elif fname.endswith(".txt"):
                    print(f"  Loading TXT: {fname}")
                    # Check if TXT file actually contains HTML content
                    with open(fpath, 'r', encoding='utf-8') as f:
                        first_line = f.readline().strip()
                    
                    if first_line.startswith('<!DOCTYPE html>') or first_line.startswith('<html'):
                        print(f"    Detected HTML content in TXT file, parsing as HTML...")
                        try:
                            from langchain_community.document_loaders import UnstructuredHTMLLoader
                            documents.extend(UnstructuredHTMLLoader(fpath).load())
                        except ImportError:
                            print(f"    HTML loader not available, loading as plain text...")
                            documents.extend(TextLoader(fpath, encoding='utf-8').load())
                    else:
                        documents.extend(TextLoader(fpath, encoding='utf-8').load())
                elif fname.endswith(".json"):
                    print(f"  Loading JSON: {fname}")
                    # Try multiple JSON loading strategies
                    json_loaded = False
                    
                    # Strategy 1: Try with jq_schema='.'
                    try:
                        documents.extend(JSONLoader(fpath, jq_schema='.').load())
                        json_loaded = True
                    except Exception as e1:
                        print(f"    Strategy 1 failed: {e1}")
                    
                    # Strategy 2: Try with text_content=False if first failed
                    if not json_loaded:
                        try:
                            documents.extend(JSONLoader(fpath, text_content=False).load())
                            json_loaded = True
                        except Exception as e2:
                            print(f"    Strategy 2 failed: {e2}")
                    
                    # Strategy 3: Try loading as plain text if JSON parsing fails
                    if not json_loaded:
                        try:
                            print(f"    JSON parsing failed, loading as plain text...")
                            documents.extend(TextLoader(fpath, encoding='utf-8').load())
                        except Exception as e3:
                            print(f"    All strategies failed: {e3}")
                elif fname.endswith(".pdf"):
                    print(f"  Loading PDF: {fname}")
                    documents.extend(PyPDFLoader(fpath).load())
                elif fname.endswith(".html"):
                    print(f"  Skipping HTML file (not supported in current version): {fname}")
                else:
                    print(f"  Skipping unsupported file: {fname}")
                    
            except Exception as e:
                print(f"  Error loading {fname}: {str(e)}")
                continue
    
    return documents


def inspect_documents(docs: List[Document], num_samples: int = 3) -> None:
    """
    Inspect a sample of loaded documents to verify content and metadata.
    
    Args:
        docs: List of Document objects
        num_samples: Number of documents to inspect
    """
    print(f"\n=== Document Inspection ===")
    print(f"Total documents loaded: {len(docs)}")
    
    for i, doc in enumerate(docs[:num_samples]):
        print(f"\n--- Document {i+1} ---")
        print("Metadata:")
        for key, value in doc.metadata.items():
            print(f"  {key}: {value}")
        print(f"\nContent preview (first 300 chars):")
        print(doc.page_content[:300])
        print("=" * 80)


def save_documents(docs: List[Document], output_path: str = "data/processed/all_documents.pkl") -> None:
    """
    Save all loaded documents to a pickle file for later use.
    
    Args:
        docs: List of Document objects
        output_path: Path to save the pickled documents
    """
    # Create output directory if it doesn't exist
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    with open(output_path, 'wb') as f:
        pickle.dump(docs, f)
    
    print(f"\nSaved {len(docs)} documents to {output_path}")


def main():
    """
    Main function to run the data ingestion pipeline.
    """
    # Define the data directories based on the current project structure
    data_dirs = [
        "data/NIH MedlinePlus Health Topics",
        "data/json_by_topic", 
        "data/who"
    ]
    
    print("Starting Health Data Ingestion Pipeline...")
    print("=" * 50)
    
    # Load all documents
    docs = load_documents(data_dirs)
    
    # Inspect sample documents
    inspect_documents(docs, num_samples=3)
    
    # Save documents for later use
    save_documents(docs)
    
    # Print summary statistics
    print(f"\n=== Summary ===")
    print(f"Total documents loaded: {len(docs)}")
    
    # Count documents by source
    source_counts = {}
    for doc in docs:
        source = doc.metadata.get('source', 'unknown')
        source_dir = os.path.dirname(source)
        source_counts[source_dir] = source_counts.get(source_dir, 0) + 1
    
    print("\nDocuments by source directory:")
    for source_dir, count in source_counts.items():
        print(f"  {source_dir}: {count} documents")


if __name__ == "__main__":
    main()
