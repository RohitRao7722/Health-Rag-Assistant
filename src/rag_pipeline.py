"""
Retrieval-Augmented Generation (RAG) Query Pipeline for Health Data
Complete end-to-end system for answering health questions using vector search + LLM generation.
"""

import os
import json
from typing import List, Dict, Any, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime

from langchain_groq import ChatGroq
from langchain.schema import HumanMessage, SystemMessage
from embedding_vectorstore import HealthDataVectorStore
import faiss
import pickle
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


@dataclass
class RAGResult:
    """Data class for RAG query results."""
    query: str
    answer: str
    sources: List[str]
    chunks: List[Dict[str, Any]]
    confidence_scores: List[float]
    response_time: float
    timestamp: str


class HealthRAGPipeline:
    """
    Complete RAG pipeline for health data queries.
    Combines vector search with LLM generation for accurate, source-backed answers.
    """
    
    def __init__(self, 
                 vector_store_path: str = "data/vectorstore",
                 model_name: str = "llama-3.1-8b-instant",
                 temperature: float = 0.1):
        """
        Initialize the RAG pipeline.
        
        Args:
            vector_store_path: Path to the vector store directory
            model_name: Groq model name for LLM generation
            temperature: LLM temperature for response generation
        """
        self.vector_store_path = vector_store_path
        self.model_name = model_name
        self.temperature = temperature
        
        # Initialize components
        self.vector_store = None
        self.faiss_index = None
        self.metadata = None
        self.llm = None
        
        # Load vector store and LLM
        self._load_vector_store()
        self._initialize_llm()
    
    def _load_vector_store(self) -> None:
        """Load the pre-built vector store."""
        print("Loading vector store...")
        
        self.vector_store = HealthDataVectorStore(vector_store_path=self.vector_store_path)
        self.faiss_index, self.metadata = self.vector_store.load_vector_store()
        
        print(f"✅ Vector store loaded: {len(self.metadata)} chunks available")
    
    def _initialize_llm(self) -> None:
        """Initialize the Groq LLM."""
        groq_api_key = os.getenv("GROQ_API_KEY")
        
        if not groq_api_key:
            print("⚠️  GROQ_API_KEY not found in environment variables.")
            print("Please set your Groq API key in a .env file or environment variable.")
            print("For now, using mock LLM responses.")
            self.llm = None
            return
        
        try:
            self.llm = ChatGroq(
                groq_api_key=groq_api_key,
                model_name=self.model_name,
                temperature=self.temperature,
                max_tokens=1024
            )
            print(f"✅ Groq LLM initialized: {self.model_name}")
        except Exception as e:
            print(f"❌ Error initializing Groq LLM: {str(e)}")
            self.llm = None
    
    def retrieve_context(self, query: str, k: int = 4) -> List[Dict[str, Any]]:
        """
        Retrieve relevant context chunks for a query.
        
        Args:
            query: User's health question
            k: Number of chunks to retrieve
            
        Returns:
            List of retrieved chunks with metadata and scores
        """
        if not self.vector_store or not self.faiss_index:
            raise ValueError("Vector store not loaded. Initialize the pipeline first.")
        
        # Use the vector store's search method
        results = self.vector_store.search_similar(
            query=query,
            k=k,
            faiss_index=self.faiss_index,
            metadata=self.metadata
        )
        
        return results
    
    def construct_prompt(self, query: str, context_chunks: List[Dict[str, Any]]) -> str:
        """
        Construct a well-formatted prompt for the LLM.
        
        Args:
            query: User's health question
            context_chunks: Retrieved context chunks
            
        Returns:
            Formatted prompt string
        """
        # Extract content from chunks - handle different possible content locations
        context_parts = []
        for i, chunk in enumerate(context_chunks, 1):
            metadata = chunk['metadata']
            
            # Try to get content from the chunk - it might be in different places
            content = ""
            if 'page_content' in chunk:
                content = chunk['page_content']
            elif 'content' in metadata:
                content = metadata['content']
            elif 'page_content' in metadata:
                content = metadata['page_content']
            else:
                # If we can't find content, we'll need to load it from the original chunks
                content = f"[Content from {metadata.get('source', 'unknown source')}]"
            
            # Get source information
            source = metadata.get('source', 'Unknown source')
            source_type = metadata.get('source_type', 'unknown')
            
            # Format the context piece
            context_parts.append(f"[Source {i}: {source_type.upper()}]\n{content[:1000]}...")
        
        context_text = "\n\n---\n\n".join(context_parts)
        
        prompt = f"""You are a knowledgeable health information assistant. Use the provided CONTEXT to answer the user's QUESTION accurately and helpfully.

INSTRUCTIONS:
- Provide a clear, accurate answer based on the context provided
- If the context doesn't contain enough information, say so honestly
- Include relevant details but keep the response concise and well-organized
- Cite which sources support your answer (e.g., "According to the WHO factsheet..." or "Based on NIH information...")
- Focus on evidence-based health information
- If the question involves serious medical concerns, remind the user to consult healthcare professionals

CONTEXT:
{context_text}

QUESTION: {query}

ANSWER:"""
        
        return prompt
    
    def generate_answer(self, prompt: str) -> str:
        """
        Generate an answer using the LLM.
        
        Args:
            prompt: Formatted prompt with context and question
            
        Returns:
            Generated answer string
        """
        if not self.llm:
            # Mock response when LLM is not available
            return ("I apologize, but the LLM service is not currently available. "
                   "Please ensure your GROQ_API_KEY is set correctly in your environment variables. "
                   "However, I was able to retrieve relevant context from the health database for your query.")
        
        try:
            # Create messages for the chat model
            messages = [
                SystemMessage(content="You are a helpful health information assistant that provides accurate, evidence-based responses."),
                HumanMessage(content=prompt)
            ]
            
            # Generate response
            response = self.llm.invoke(messages)
            return response.content
            
        except Exception as e:
            return f"Error generating response: {str(e)}. Please check your API key and try again."
    
    def query(self, 
              question: str, 
              k: int = 4, 
              include_debug: bool = False) -> RAGResult:
        """
        Complete RAG query pipeline.
        
        Args:
            question: User's health question
            k: Number of context chunks to retrieve
            include_debug: Whether to include debug information
            
        Returns:
            RAGResult with answer, sources, and metadata
        """
        start_time = datetime.now()
        
        print(f"🔍 Processing query: {question}")
        
        # Step 1: Retrieve relevant context
        print(f"📚 Retrieving top {k} relevant chunks...")
        context_chunks = self.retrieve_context(question, k=k)
        
        if not context_chunks:
            return RAGResult(
                query=question,
                answer="I couldn't find relevant information in the health database for your question.",
                sources=[],
                chunks=[],
                confidence_scores=[],
                response_time=0.0,
                timestamp=datetime.now().isoformat()
            )
        
        print(f"✅ Retrieved {len(context_chunks)} chunks")
        if include_debug:
            for i, chunk in enumerate(context_chunks, 1):
                print(f"  Chunk {i}: Score {chunk['score']:.4f}, Source: {chunk['metadata'].get('source_type', 'unknown')}")
        
        # Step 2: Construct prompt
        print("🔧 Constructing prompt...")
        prompt = self.construct_prompt(question, context_chunks)
        
        if include_debug:
            print(f"📝 Prompt length: {len(prompt)} characters")
        
        # Step 3: Generate answer
        print("🤖 Generating answer...")
        answer = self.generate_answer(prompt)
        
        # Step 4: Extract metadata and sources
        sources = []
        confidence_scores = []
        
        for chunk in context_chunks:
            source = chunk['metadata'].get('source', 'Unknown source')
            if source not in sources:
                sources.append(source)
            confidence_scores.append(chunk['score'])
        
        end_time = datetime.now()
        response_time = (end_time - start_time).total_seconds()
        
        print(f"✅ Query completed in {response_time:.2f} seconds")
        
        result = RAGResult(
            query=question,
            answer=answer,
            sources=sources,
            chunks=[chunk['metadata'] for chunk in context_chunks],
            confidence_scores=confidence_scores,
            response_time=response_time,
            timestamp=end_time.isoformat()
        )
        
        # Store the retrieved chunks with content for context preview
        result.retrieved_chunks = context_chunks
        
        return result
    
    def batch_query(self, questions: List[str], k: int = 4) -> List[RAGResult]:
        """
        Process multiple queries in batch.
        
        Args:
            questions: List of health questions
            k: Number of context chunks per query
            
        Returns:
            List of RAGResult objects
        """
        results = []
        
        print(f"🔄 Processing {len(questions)} queries in batch...")
        
        for i, question in enumerate(questions, 1):
            print(f"\n--- Query {i}/{len(questions)} ---")
            result = self.query(question, k=k)
            results.append(result)
        
        return results
    
    def save_query_log(self, results: List[RAGResult], log_path: str = "data/query_logs") -> None:
        """
        Save query results to log files.
        
        Args:
            results: List of RAGResult objects
            log_path: Directory to save logs
        """
        os.makedirs(log_path, exist_ok=True)
        with open(log_filepath, 'w') as f:
            json.dump(log_entry, f, indent=2)
        
        print(f"📝 Query log saved to {log_filepath}")


def main():
    """
    Main function to demonstrate the RAG pipeline.
    """
    print("Initializing Health Data RAG Pipeline...")
    print("=" * 60)
    
    # Initialize RAG pipeline
    rag = HealthRAGPipeline()
    
    # Test queries
    test_questions = [
        "What are the symptoms of diabetes?",
        "How can I prevent heart disease?",
        "What are the treatment options for depression?",
        "What foods should I eat for a healthy diet?",
        "How is cancer diagnosed?"
    ]
    
    print(f"\n🧪 Testing RAG pipeline with {len(test_questions)} sample questions...")
    
    # Process queries
    results = []
    for question in test_questions:
        print(f"\n{'='*60}")
        result = rag.query(question, k=3, include_debug=True)
        results.append(result)
        
        # Display result
        print(f"\n📋 QUESTION: {result.query}")
        print(f"🤖 ANSWER: {result.answer}")
        print(f"📚 SOURCES ({len(result.sources)}):")
        for i, source in enumerate(result.sources, 1):
            print(f"  {i}. {source}")
        print(f"⏱️  Response time: {result.response_time:.2f}s")
    
    # Save results
    rag.save_query_log(results)
    
    print(f"\n🎉 RAG Pipeline testing complete!")
    print(f"✅ Processed {len(results)} queries successfully")
    
    return rag


if __name__ == "__main__":
    main()
