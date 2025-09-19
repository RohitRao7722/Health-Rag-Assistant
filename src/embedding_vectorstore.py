"""
Embedding and Vector Store Pipeline for Health Data RAG System
Generates embeddings for all chunks and stores them in FAISS vector database.
"""

import os
import pickle
import numpy as np
import json
from typing import List, Dict, Any, Tuple
from langchain.schema import Document
from sentence_transformers import SentenceTransformer
import faiss
from tqdm import tqdm
import time


class HealthDataVectorStore:
    """
    Vector store manager for health data chunks with FAISS backend.
    """
    
    def __init__(self, 
                 model_name: str = "all-MiniLM-L6-v2",
                 vector_store_path: str = "data/vectorstore"):
        """
        Initialize the vector store manager.
        
        Args:
            model_name: Name of the sentence transformer model
            vector_store_path: Directory to save vector store files
        """
        self.model_name = model_name
        self.vector_store_path = vector_store_path
        self.embedder = None
        self.faiss_index = None
        self.metadata = []
        self.embedding_dim = None
        
        # Create vector store directory
        os.makedirs(vector_store_path, exist_ok=True)
    
    def load_chunked_documents(self, file_path: str = "data/processed/chunked_documents.pkl") -> List[Document]:
        """
        Load chunked documents from the preprocessing step.
        
        Args:
            file_path: Path to the chunked documents file
            
        Returns:
            List of chunked Document objects
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Chunked documents not found at {file_path}. Run chunking first.")
        
        print(f"Loading chunked documents from {file_path}...")
        with open(file_path, 'rb') as f:
            documents = pickle.load(f)
        
        print(f"Loaded {len(documents)} chunks")
        return documents
    
    def initialize_embedder(self) -> None:
        """
        Initialize the sentence transformer model.
        """
        print(f"Initializing embedding model: {self.model_name}")
        self.embedder = SentenceTransformer(self.model_name)
        
        # Get embedding dimension
        test_embedding = self.embedder.encode(["test"])
        self.embedding_dim = test_embedding.shape[1]
        print(f"Embedding dimension: {self.embedding_dim}")
    
    def generate_embeddings(self, 
                          documents: List[Document], 
                          batch_size: int = 512,
                          show_progress: bool = True) -> np.ndarray:
        """
        Generate embeddings for all document chunks.
        
        Args:
            documents: List of Document objects
            batch_size: Batch size for embedding generation
            show_progress: Whether to show progress bar
            
        Returns:
            NumPy array of embeddings
        """
        if self.embedder is None:
            self.initialize_embedder()
        
        print(f"Generating embeddings for {len(documents)} chunks...")
        print(f"Batch size: {batch_size}")
        
        # Extract text content
        texts = [doc.page_content for doc in documents]
        
        # Filter out empty texts
        valid_indices = []
        valid_texts = []
        for i, text in enumerate(texts):
            if text and text.strip():
                valid_indices.append(i)
                valid_texts.append(text.strip())
            else:
                print(f"Warning: Empty text at index {i}")
        
        print(f"Processing {len(valid_texts)} valid texts (skipped {len(texts) - len(valid_texts)} empty)")
        
        # Generate embeddings in batches
        start_time = time.time()
        embeddings = self.embedder.encode(
            valid_texts,
            batch_size=batch_size,
            show_progress_bar=show_progress,
            convert_to_numpy=True,
            normalize_embeddings=True  # Normalize for better similarity search
        )
        
        end_time = time.time()
        print(f"Embedding generation completed in {end_time - start_time:.2f} seconds")
        print(f"Generated embeddings shape: {embeddings.shape}")
        
        # Create full embeddings array with zeros for empty texts
        full_embeddings = np.zeros((len(documents), self.embedding_dim), dtype=np.float32)
        for i, valid_idx in enumerate(valid_indices):
            full_embeddings[valid_idx] = embeddings[i]
        
        return full_embeddings
    
    def create_faiss_index(self, embeddings: np.ndarray) -> faiss.Index:
        """
        Create and populate FAISS index.
        
        Args:
            embeddings: NumPy array of embeddings
            
        Returns:
            FAISS index
        """
        print(f"Creating FAISS index for {embeddings.shape[0]} vectors...")
        
        # Use IndexFlatIP for cosine similarity (since embeddings are normalized)
        # For large datasets, consider IndexIVFFlat for faster search
        if embeddings.shape[0] > 50000:
            print("Large dataset detected, using IVF index for faster search...")
            # Create IVF index for faster search on large datasets
            nlist = min(4096, embeddings.shape[0] // 10)  # Number of clusters
            quantizer = faiss.IndexFlatIP(self.embedding_dim)
            index = faiss.IndexIVFFlat(quantizer, self.embedding_dim, nlist)
            
            # Train the index
            print(f"Training IVF index with {nlist} clusters...")
            index.train(embeddings)
            index.add(embeddings)
            
            # Set search parameters
            index.nprobe = min(128, nlist // 4)  # Number of clusters to search
        else:
            # Use flat index for smaller datasets
            index = faiss.IndexFlatIP(self.embedding_dim)
            index.add(embeddings)
        
        print(f"FAISS index created with {index.ntotal} vectors")
        return index
    
    def save_vector_store(self, 
                         faiss_index: faiss.Index, 
                         metadata: List[Dict[str, Any]],
                         embeddings: np.ndarray) -> None:
        """
        Save the vector store and metadata to disk.
        
        Args:
            faiss_index: FAISS index
            metadata: List of metadata dictionaries
            embeddings: Original embeddings array
        """
        # Save FAISS index
        index_path = os.path.join(self.vector_store_path, "health_data.index")
        faiss.write_index(faiss_index, index_path)
        print(f"FAISS index saved to {index_path}")
        
        # Save metadata
        metadata_path = os.path.join(self.vector_store_path, "metadata.pkl")
        with open(metadata_path, 'wb') as f:
            pickle.dump(metadata, f)
        print(f"Metadata saved to {metadata_path}")
        
        # Save embeddings for backup/analysis
        embeddings_path = os.path.join(self.vector_store_path, "embeddings.npy")
        np.save(embeddings_path, embeddings)
        print(f"Embeddings saved to {embeddings_path}")
        
        # Save configuration
        config = {
            "model_name": self.model_name,
            "embedding_dim": self.embedding_dim,
            "total_vectors": len(metadata),
            "index_type": type(faiss_index).__name__,
            "created_at": time.strftime("%Y-%m-%d %H:%M:%S")
        }
        
        config_path = os.path.join(self.vector_store_path, "config.json")
        with open(config_path, 'w') as f:
            json.dump(config, f, indent=2)
        print(f"Configuration saved to {config_path}")
    
    def load_vector_store(self) -> Tuple[faiss.Index, List[Dict[str, Any]]]:
        """
        Load existing vector store from disk.
        
        Returns:
            Tuple of (FAISS index, metadata list)
        """
        index_path = os.path.join(self.vector_store_path, "health_data.index")
        metadata_path = os.path.join(self.vector_store_path, "metadata.pkl")
        config_path = os.path.join(self.vector_store_path, "config.json")
        
        if not all(os.path.exists(p) for p in [index_path, metadata_path, config_path]):
            raise FileNotFoundError("Vector store files not found. Create vector store first.")
        
        # Load configuration
        with open(config_path, 'r') as f:
            config = json.load(f)
        
        print(f"Loading vector store created at {config['created_at']}")
        print(f"Model: {config['model_name']}, Vectors: {config['total_vectors']}")
        
        # Load FAISS index
        faiss_index = faiss.read_index(index_path)
        
        # Load metadata
        with open(metadata_path, 'rb') as f:
            metadata = pickle.load(f)
        
        self.model_name = config['model_name']
        self.embedding_dim = config['embedding_dim']
        
        return faiss_index, metadata
    
    def search_similar(self, 
                      query: str, 
                      k: int = 5,
                      faiss_index: faiss.Index = None,
                      metadata: List[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Search for similar chunks given a query.
        
        Args:
            query: Search query
            k: Number of results to return
            faiss_index: FAISS index (loads if None)
            metadata: Metadata list (loads if None)
            
        Returns:
            List of search results with scores and metadata
        """
        if faiss_index is None or metadata is None:
            faiss_index, metadata = self.load_vector_store()
        
        if self.embedder is None:
            self.initialize_embedder()
        
        # Generate query embedding
        query_embedding = self.embedder.encode([query], normalize_embeddings=True)
        
        # Search
        scores, indices = faiss_index.search(query_embedding, k)
        
        # Load chunked documents to get actual content
        try:
            chunked_docs = self.load_chunked_documents()
        except:
            chunked_docs = []
        
        # Format results
        results = []
        for i, (score, idx) in enumerate(zip(scores[0], indices[0])):
            if idx < len(metadata):  # Valid index
                # Get the actual chunk content if available
                chunk_content = ""
                if idx < len(chunked_docs):
                    chunk_content = chunked_docs[idx].page_content
                
                result = {
                    'rank': i + 1,
                    'score': float(score),
                    'metadata': metadata[idx],
                    'chunk_id': metadata[idx].get('chunk_id', f'chunk_{idx}'),
                    'content': chunk_content
                }
                results.append(result)
        
        return results
    
    def validate_vector_store(self, 
                            faiss_index: faiss.Index, 
                            metadata: List[Dict[str, Any]],
                            sample_size: int = 100) -> Dict[str, Any]:
        """
        Validate the created vector store.
        
        Args:
            faiss_index: FAISS index to validate
            metadata: Metadata to validate
            sample_size: Number of samples for validation
            
        Returns:
            Validation results dictionary
        """
        print(f"\n=== Vector Store Validation ===")
        
        validation_results = {
            'total_vectors': faiss_index.ntotal,
            'metadata_count': len(metadata),
            'dimension_match': faiss_index.d == self.embedding_dim,
            'index_metadata_match': faiss_index.ntotal == len(metadata),
            'sample_searches': []
        }
        
        print(f"Total vectors in index: {validation_results['total_vectors']}")
        print(f"Metadata entries: {validation_results['metadata_count']}")
        print(f"Dimension match: {validation_results['dimension_match']}")
        print(f"Index-metadata count match: {validation_results['index_metadata_match']}")
        
        # Test sample searches
        test_queries = [
            "diabetes symptoms",
            "heart disease prevention", 
            "cancer treatment",
            "mental health",
            "nutrition guidelines"
        ]
        
        print(f"\nTesting sample searches...")
        for query in test_queries:
            try:
                results = self.search_similar(query, k=3, faiss_index=faiss_index, metadata=metadata)
                validation_results['sample_searches'].append({
                    'query': query,
                    'results_count': len(results),
                    'top_score': results[0]['score'] if results else 0
                })
                print(f"  '{query}': {len(results)} results, top score: {results[0]['score']:.4f}" if results else f"  '{query}': No results")
            except Exception as e:
                print(f"  '{query}': Error - {str(e)}")
        
        return validation_results


def main():
    """
    Main function to run the embedding and vector store pipeline.
    """
    print("Starting Embedding and Vector Store Pipeline...")
    print("=" * 60)
    
    # Initialize vector store manager
    vector_store = HealthDataVectorStore(
        model_name="all-MiniLM-L6-v2",  # Fast and efficient model
        vector_store_path="data/vectorstore"
    )
    
    try:
        # Load chunked documents
        documents = vector_store.load_chunked_documents()
        
        # Generate embeddings
        embeddings = vector_store.generate_embeddings(
            documents, 
            batch_size=256,  # Reduced batch size for stability
            show_progress=True
        )
        
        # Create FAISS index
        faiss_index = vector_store.create_faiss_index(embeddings)
        
        # Extract metadata
        metadata = [doc.metadata for doc in documents]
        
        # Save vector store
        vector_store.save_vector_store(faiss_index, metadata, embeddings)
        
        # Validate vector store
        validation_results = vector_store.validate_vector_store(faiss_index, metadata)
        
        print(f"\n=== Pipeline Complete ===")
        print(f"✅ Successfully created vector store with {len(documents)} chunks")
        print(f"✅ Embedding model: {vector_store.model_name}")
        print(f"✅ Vector dimension: {vector_store.embedding_dim}")
        print(f"✅ Index type: {type(faiss_index).__name__}")
        print(f"✅ Files saved in: {vector_store.vector_store_path}")
        
        return vector_store, faiss_index, metadata
        
    except Exception as e:
        print(f"❌ Error during pipeline execution: {str(e)}")
        raise


if __name__ == "__main__":
    main()
