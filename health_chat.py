"""
Interactive Health Data Chat Interface
Simple CLI for querying the health RAG system.
"""

import sys
import os
from typing import Optional

# Add src directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'src'))

from rag_pipeline import HealthRAGPipeline


class HealthChatCLI:
    """Simple command-line interface for health queries."""
    
    def __init__(self):
        """Initialize the chat interface."""
        self.rag = None
        self.last_result = None
        self.setup_rag()
    
    def setup_rag(self) -> None:
        """Set up the RAG pipeline."""
        try:
            print("🏥 Initializing Health Data RAG System...")
            print("Loading vector store and LLM...")
            
            self.rag = HealthRAGPipeline()
            print("✅ System ready! You can now ask health-related questions.")
            
        except Exception as e:
            print(f"❌ Error initializing RAG system: {str(e)}")
            print("\nPlease ensure:")
            print("1. Vector store exists (run embedding pipeline first)")
            print("2. GROQ_API_KEY is set in .env file")
            sys.exit(1)
    
    def display_welcome(self) -> None:
        """Display welcome message."""
        print("\n" + "="*60)
        print("🏥 HEALTH DATA RAG SYSTEM")
        print("="*60)
        print("Ask me any health-related questions!")
        print("I can help with information about:")
        print("• Disease symptoms and treatments")
        print("• Nutrition and diet guidelines") 
        print("• Prevention strategies")
        print("• Medical conditions and procedures")
        print("• Mental health topics")
        print("\nCommands:")
        print("• Type 'quit' or 'exit' to end the session")
        print("• Type 'help' for more information")
        print("• Type 'sources' to see data sources")
        print("• Type 'context' to view source text chunks from last answer")
        print("="*60)
    
    def display_help(self) -> None:
        """Display help information."""
        print("\n📋 HELP - How to use this system:")
        print("• Ask natural language questions about health topics")
        print("• Be specific for better results (e.g., 'diabetes symptoms' vs 'diabetes')")
        print("• The system searches 26,000+ health information chunks")
        print("• Answers include source citations for verification")
        print("• Always consult healthcare professionals for medical advice")
        print("\nExample questions:")
        print("• 'What are the symptoms of high blood pressure?'")
        print("• 'How can I prevent heart disease?'")
        print("• 'What foods are good for diabetes management?'")
    
    def display_sources(self) -> None:
        """Display information about data sources."""
        print("\n📚 DATA SOURCES:")
        print("This system uses information from:")
        print("• NIH MedlinePlus Health Topics (37 topics)")
        print("• Medical Q&A Datasets (26,000+ questions)")
        print("• WHO Health Factsheets (12 conditions)")
        print("\nAll information is from reputable medical sources,")
        print("but should not replace professional medical advice.")
    
    def display_context(self) -> None:
        """Display the context chunks used in the last answer."""
        if not self.last_result:
            print("\n⚠️  No previous answer available. Ask a question first!")
            return
        
        if not self.last_result.chunks:
            print("\n⚠️  No context chunks available for the last answer.")
            return
        
        print(f"\n📖 CONTEXT CHUNKS USED ({len(self.last_result.chunks)}):")
        print("=" * 60)
        
        for i, chunk_metadata in enumerate(self.last_result.chunks, 1):
            # Get source information
            source = chunk_metadata.get('source', 'Unknown source')
            source_type = chunk_metadata.get('source_type', 'unknown')
            chunk_id = chunk_metadata.get('chunk_id', f'chunk_{i}')
            confidence = self.last_result.confidence_scores[i-1] if i-1 < len(self.last_result.confidence_scores) else 0
            
            # Clean up source path for display
            clean_source = source.replace("data/", "").replace("\\", "/")
            
            print(f"\n--- CHUNK {i} ---")
            print(f"📍 Source: {clean_source}")
            print(f"🏷️  Type: {source_type.replace('_', ' ').title()}")
            print(f"🆔 Chunk ID: {chunk_id}")
            print(f"🎯 Confidence: {confidence:.3f}")
            print(f"📝 Content:")
            print("-" * 40)
            
            # Try to get the actual content from the stored results
            content = ""
            if hasattr(self.last_result, 'retrieved_chunks') and i-1 < len(self.last_result.retrieved_chunks):
                content = self.last_result.retrieved_chunks[i-1].get('content', '')
            
            if content:
                # Show first 500 characters of the chunk content
                preview_content = content[:500]
                if len(content) > 500:
                    preview_content += "..."
                print(preview_content)
            else:
                print("💡 Content preview: This chunk was used to generate the answer above.")
                print("   Full content retrieval requires additional system access.")
            
            if i < len(self.last_result.chunks):
                print()
        
        print("=" * 60)
        print("💡 These chunks were semantically matched to your question and used")
        print("   by the AI to generate the comprehensive answer above.")
    
    def format_response(self, result) -> None:
        """Format and display the RAG response."""
        print(f"\n🤖 ANSWER:")
        print("-" * 40)
        print(result.answer)
        
        if result.sources:
            print(f"\n📚 SOURCES ({len(result.sources)}):")
            for i, source in enumerate(result.sources, 1):
                # Clean up source path for display
                clean_source = source.replace("data/", "").replace("\\", "/")
                if "NIH MedlinePlus" in clean_source:
                    source_type = "NIH MedlinePlus"
                elif "json_by_topic" in clean_source:
                    source_type = "Medical Q&A"
                elif "who" in clean_source:
                    source_type = "WHO Factsheet"
                else:
                    source_type = "Health Database"
                
                print(f"  {i}. {source_type}: {clean_source}")
        
        print(f"\n⏱️  Response time: {result.response_time:.2f} seconds")
        print(f"🎯 Confidence: {result.confidence_scores[0]:.3f}" if result.confidence_scores else "")
        
        # Store the result for context preview
        self.last_result = result
        print(f"\n💡 TIP: Type 'context' to view the source text chunks used for this answer")
    
    def run(self) -> None:
        """Run the interactive chat interface."""
        self.display_welcome()
        
        while True:
            try:
                # Get user input
                print(f"\n💬 Ask a health question (or 'quit' to exit):")
                user_input = input("❓ ").strip()
                
                if not user_input:
                    continue
                
                # Handle commands
                if user_input.lower() in ['quit', 'exit', 'q']:
                    print("\n👋 Thank you for using the Health Data RAG System!")
                    print("Remember to consult healthcare professionals for medical advice.")
                    break
                
                elif user_input.lower() == 'help':
                    self.display_help()
                    continue
                
                elif user_input.lower() == 'sources':
                    self.display_sources()
                    continue
                
                elif user_input.lower() == 'context':
                    self.display_context()
                    continue
                
                # Process health query
                print("🔍 Searching health database...")
                result = self.rag.query(user_input, k=3)
                
                # Display response
                self.format_response(result)
                
            except KeyboardInterrupt:
                print("\n\n👋 Session interrupted. Goodbye!")
                break
            except Exception as e:
                print(f"\n❌ Error processing query: {str(e)}")
                print("Please try again with a different question.")


def main():
    """Main function to run the health chat CLI."""
    
    # Check if .env file exists
    if not os.path.exists('.env'):
        print("⚠️  No .env file found!")
        print("Please create a .env file with your GROQ_API_KEY.")
        print("You can copy .env.template to .env and add your API key.")
        print("\nGet a free Groq API key at: https://console.groq.com/keys")
        
        # Ask if user wants to continue without LLM
        response = input("\nContinue without LLM (retrieval only)? (y/n): ")
        if response.lower() != 'y':
            return
    
    # Start the chat interface
    chat = HealthChatCLI()
    chat.run()


if __name__ == "__main__":
    main()
