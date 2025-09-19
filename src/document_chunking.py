"""
Document Chunking and Preprocessing for Health Data RAG System
Splits loaded documents into optimal chunks for embedding and retrieval.
"""

import os
import pickle
from typing import List, Dict, Any
from langchain.schema import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter
import json


def load_processed_documents(file_path: str = "data/processed/all_documents.pkl") -> List[Document]:
    """
    Load the processed documents from the ingestion step.
    
    Args:
        file_path: Path to the pickled documents file
        
    Returns:
        List of Document objects
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Processed documents not found at {file_path}. Run data ingestion first.")
    
    with open(file_path, 'rb') as f:
        documents = pickle.load(f)
    
    print(f"Loaded {len(documents)} documents from {file_path}")
    return documents


def chunk_documents(documents: List[Document], 
                   chunk_size: int = 2000, 
                   chunk_overlap: int = 200) -> List[Document]:
    """
    Split documents into smaller chunks for better retrieval performance.
    
    Args:
        documents: List of Document objects to chunk
        chunk_size: Target size for each chunk (in characters)
        chunk_overlap: Number of characters to overlap between chunks
        
    Returns:
        List of chunked Document objects with preserved metadata
    """
    print(f"Chunking {len(documents)} documents...")
    print(f"Chunk size: {chunk_size} characters, Overlap: {chunk_overlap} characters")
    
    # Initialize the text splitter with optimal parameters for health data
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=[
            "\n\n",  # Paragraph breaks
            "\n",    # Line breaks
            ". ",    # Sentence endings
            "! ",    # Exclamation sentences
            "? ",    # Question sentences
            "; ",    # Semicolons
            ", ",    # Commas
            " ",     # Spaces
            ""       # Characters
        ]
    )
    
    chunked_docs = []
    
    for i, doc in enumerate(documents):
        if not doc.page_content or not doc.page_content.strip():
            print(f"  Skipping empty document {i+1}")
            continue
            
        # Split the document content
        chunks = splitter.split_text(doc.page_content)
        
        print(f"  Document {i+1}: Split into {len(chunks)} chunks")
        
        # Create new Document objects for each chunk with enhanced metadata
        for j, chunk in enumerate(chunks):
            # Create enhanced metadata for each chunk
            chunk_metadata = doc.metadata.copy()
            chunk_metadata.update({
                'chunk_id': f"{i}_{j}",
                'chunk_index': j,
                'total_chunks': len(chunks),
                'original_doc_index': i,
                'chunk_size': len(chunk),
                'source_type': get_source_type(doc.metadata.get('source', ''))
            })
            
            chunked_docs.append(
                Document(
                    page_content=chunk.strip(),
                    metadata=chunk_metadata
                )
            )
    
    print(f"Total chunks created: {len(chunked_docs)}")
    return chunked_docs


def get_source_type(source_path: str) -> str:
    """
    Determine the source type based on the file path.
    
    Args:
        source_path: Path to the source file
        
    Returns:
        Source type string
    """
    if 'NIH MedlinePlus' in source_path:
        return 'nih_medlineplus'
    elif 'json_by_topic' in source_path:
        return 'medical_qa'
    elif 'who' in source_path:
        return 'who_factsheet'
    else:
        return 'unknown'


def inspect_chunks(chunked_docs: List[Document], num_samples: int = 5) -> None:
    """
    Inspect a sample of chunks to verify quality and metadata preservation.
    
    Args:
        chunked_docs: List of chunked Document objects
        num_samples: Number of chunks to inspect
    """
    print(f"\n=== Chunk Inspection ===")
    print(f"Total chunks: {len(chunked_docs)}")
    
    # Calculate statistics
    chunk_sizes = [len(doc.page_content) for doc in chunked_docs]
    avg_size = sum(chunk_sizes) / len(chunk_sizes)
    min_size = min(chunk_sizes)
    max_size = max(chunk_sizes)
    
    print(f"Chunk size statistics:")
    print(f"  Average: {avg_size:.1f} characters")
    print(f"  Min: {min_size} characters")
    print(f"  Max: {max_size} characters")
    
    # Count by source type
    source_counts = {}
    for doc in chunked_docs:
        source_type = doc.metadata.get('source_type', 'unknown')
        source_counts[source_type] = source_counts.get(source_type, 0) + 1
    
    print(f"\nChunks by source type:")
    for source_type, count in source_counts.items():
        print(f"  {source_type}: {count} chunks")
    
    # Sample inspection
    print(f"\n=== Sample Chunks ===")
    for i in range(min(num_samples, len(chunked_docs))):
        doc = chunked_docs[i]
        print(f"\n--- Chunk {i+1} ---")
        print("Metadata:")
        for key, value in doc.metadata.items():
            print(f"  {key}: {value}")
        print(f"\nContent preview (first 200 chars):")
        print(doc.page_content[:200] + "..." if len(doc.page_content) > 200 else doc.page_content)
        print("=" * 80)


def validate_chunks(chunked_docs: List[Document]) -> Dict[str, Any]:
    """
    Validate chunk quality and identify potential issues.
    
    Args:
        chunked_docs: List of chunked Document objects
        
    Returns:
        Dictionary with validation results
    """
    print(f"\n=== Chunk Validation ===")
    
    validation_results = {
        'total_chunks': len(chunked_docs),
        'empty_chunks': 0,
        'very_small_chunks': 0,  # < 50 chars
        'very_large_chunks': 0,  # > 5000 chars
        'chunks_missing_metadata': 0,
        'chunks_with_html': 0,
        'issues': []
    }
    
    for i, doc in enumerate(chunked_docs):
        # Check for empty chunks
        if not doc.page_content.strip():
            validation_results['empty_chunks'] += 1
            validation_results['issues'].append(f"Chunk {i}: Empty content")
        
        # Check chunk size
        chunk_size = len(doc.page_content)
        if chunk_size < 50:
            validation_results['very_small_chunks'] += 1
        elif chunk_size > 5000:
            validation_results['very_large_chunks'] += 1
        
        # Check for missing metadata
        if not doc.metadata or 'source' not in doc.metadata:
            validation_results['chunks_missing_metadata'] += 1
            validation_results['issues'].append(f"Chunk {i}: Missing source metadata")
        
        # Check for HTML content that wasn't properly processed
        if '<html' in doc.page_content.lower() or '<!doctype' in doc.page_content.lower():
            validation_results['chunks_with_html'] += 1
    
    # Print validation summary
    print(f"Validation Results:")
    print(f"  Total chunks: {validation_results['total_chunks']}")
    print(f"  Empty chunks: {validation_results['empty_chunks']}")
    print(f"  Very small chunks (<50 chars): {validation_results['very_small_chunks']}")
    print(f"  Very large chunks (>5000 chars): {validation_results['very_large_chunks']}")
    print(f"  Chunks missing metadata: {validation_results['chunks_missing_metadata']}")
    print(f"  Chunks with HTML content: {validation_results['chunks_with_html']}")
    
    if validation_results['issues']:
        print(f"\nIssues found:")
        for issue in validation_results['issues'][:10]:  # Show first 10 issues
            print(f"  - {issue}")
        if len(validation_results['issues']) > 10:
            print(f"  ... and {len(validation_results['issues']) - 10} more issues")
    
    return validation_results


def save_chunked_documents(chunked_docs: List[Document], 
                          output_path: str = "data/processed/chunked_documents.pkl") -> None:
    """
    Save chunked documents for the embedding step.
    
    Args:
        chunked_docs: List of chunked Document objects
        output_path: Path to save the chunked documents
    """
    # Create output directory if it doesn't exist
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    with open(output_path, 'wb') as f:
        pickle.dump(chunked_docs, f)
    
    print(f"\nSaved {len(chunked_docs)} chunks to {output_path}")
    
    # Also save metadata summary as JSON for easy inspection
    metadata_summary = {
        'total_chunks': len(chunked_docs),
        'chunk_sources': {},
        'sample_metadata': chunked_docs[0].metadata if chunked_docs else {}
    }
    
    # Count chunks by source
    for doc in chunked_docs:
        source = doc.metadata.get('source', 'unknown')
        metadata_summary['chunk_sources'][source] = metadata_summary['chunk_sources'].get(source, 0) + 1
    
    json_path = output_path.replace('.pkl', '_metadata.json')
    with open(json_path, 'w') as f:
        json.dump(metadata_summary, f, indent=2)
    
    print(f"Saved metadata summary to {json_path}")


def main():
    """
    Main function to run the document chunking pipeline.
    """
    print("Starting Document Chunking Pipeline...")
    print("=" * 50)
    
    try:
        # Load processed documents
        documents = load_processed_documents()
        
        # Chunk documents with optimal parameters for health data
        chunked_docs = chunk_documents(
            documents, 
            chunk_size=2000,  # ~500-600 tokens
            chunk_overlap=200  # 10% overlap for context
        )
        
        # Inspect chunks
        inspect_chunks(chunked_docs, num_samples=3)
        
        # Validate chunk quality
        validation_results = validate_chunks(chunked_docs)
        
        # Save chunked documents
        save_chunked_documents(chunked_docs)
        
        print(f"\n=== Chunking Complete ===")
        print(f"Successfully processed {len(documents)} documents into {len(chunked_docs)} chunks")
        print(f"Ready for embedding and vector store creation!")
        
        return chunked_docs
        
    except Exception as e:
        print(f"Error during chunking: {str(e)}")
        raise


if __name__ == "__main__":
    main()
