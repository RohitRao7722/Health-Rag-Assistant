# 🏥 Health RAG Assistant

<div align="center">

![Health RAG Assistant](https://img.shields.io/badge/Health-RAG%20Assistant-blue?style=for-the-badge&logo=medical-cross)
![Version](https://img.shields.io/badge/version-2.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.9+-yellow?style=for-the-badge&logo=python)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=for-the-badge&logo=typescript)

**AI-Powered Health Information System with Advanced RAG Technology**

*Providing accurate, source-backed medical information through cutting-edge AI*

[🚀 Live Demo](#-live-demo) • [📖 Documentation](#-documentation) • [🛠️ Installation](#️-installation) • [🤝 Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [🌟 Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🚀 Quick Start](#-quick-start)
- [🛠️ Installation](#️-installation)
- [📊 System Requirements](#-system-requirements)
- [🔧 Configuration](#-configuration)
- [📱 Usage](#-usage)
- [🎨 Screenshots](#-screenshots)
- [🧪 Testing](#-testing)
- [🚀 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [🙏 Acknowledgments](#-acknowledgments)

---

## 🌟 Features

### 🔥 **Core Capabilities**
- **🧠 Advanced RAG Pipeline** - 26,567+ curated health information chunks from NIH, WHO, and medical Q&A sources
- **⚡ Lightning-Fast Search** - FAISS vector search with sentence-transformers for semantic understanding
- **🤖 AI-Powered Responses** - Groq LLM integration (llama-3.1-8b-instant) for accurate medical guidance
- **💾 Conversation Memory** - Full conversation persistence with SQLite database
- **📊 Real-time Analytics** - System statistics and performance monitoring

### 🎯 **Enhanced User Experience**
- **🔄 Auto-save Drafts** - Never lose your questions with automatic draft saving
- **📋 Copy Responses** - One-click copying with professional toast notifications
- **🔍 Search Conversations** - Instantly find previous health discussions
- **⭐ Rate Responses** - Thumbs up/down rating system with persistent feedback
- **🎨 Message Formatting** - Rich text editor with bold, italic, and bullet points
- **📎 File Uploads** - Support for medical images, PDFs, and documents (up to 10MB)
- **🔔 Browser Notifications** - Smart alerts when responses are ready
- **📱 Share Responses** - Multi-platform sharing with Web Share API

### 🎨 **Professional Interface**
- **🌙 Dark/Light Theme** - Perfect contrast and accessibility compliance
- **📱 Mobile Responsive** - Seamless experience across all devices
- **🎯 Structured Output** - Professional medical information formatting
- **⚠️ Medical Disclaimers** - Comprehensive legal compliance throughout
- **🔒 Security First** - Input validation, CORS protection, and data privacy

### 📊 **Advanced Dashboard**
- **👤 User Profiles** - Personalized health interests and conditions tracking
- **📈 Health Analytics** - Conversation metrics and topic analysis
- **🔖 Bookmarking System** - Save important health responses
- **💡 AI Insights** - Personalized health recommendations with priority levels

---

## 🏗️ Architecture

```mermaid
graph TB
    A[User Interface - React/TypeScript] --> B[API Gateway - FastAPI]
    B --> C[RAG Pipeline - Python]
    C --> D[Vector Store - FAISS]
    C --> E[LLM - Groq API]
    B --> F[Database - SQLite]
    
    subgraph "Frontend Features"
        G[Auto-save Drafts]
        H[File Uploads]
        I[Notifications]
        J[Dark/Light Theme]
    end
    
    subgraph "Backend Services"
        K[Conversation Management]
        L[Search & Analytics]
        M[Health Dashboard]
        N[Context Retrieval]
    end
    
    A --> G
    A --> H
    A --> I
    A --> J
    
    B --> K
    B --> L
    B --> M
    B --> N
```

### **Technology Stack**

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | React 18 + TypeScript | Modern, type-safe user interface |
| **Styling** | Tailwind CSS | Responsive, utility-first styling |
| **Backend** | FastAPI + Python 3.9+ | High-performance async API |
| **Database** | SQLite + SQLAlchemy | Lightweight, reliable data storage |
| **Vector Store** | FAISS | Fast similarity search for 26K+ chunks |
| **Embeddings** | sentence-transformers | Semantic text understanding |
| **LLM** | Groq API (llama-3.1-8b-instant) | Advanced language model |
| **Deployment** | Docker + Uvicorn | Containerized production deployment |

---

## 🚀 Quick Start

### **Prerequisites**
- Python 3.9 or higher
- Node.js 18 or higher
- npm or yarn package manager
- 4GB+ RAM (recommended for vector store)

### **1-Minute Setup**

```bash
# Clone the repository
git clone https://github.com/yourusername/health-rag-assistant.git
cd health-rag-assistant

# Setup backend
pip install -r requirements.txt

# Setup frontend
cd frontend
npm install
cd ..

# Configure environment
cp .env.template .env
# Add your GROQ_API_KEY to .env file

# Start the system
# Terminal 1: Backend
cd backend && python main.py

# Terminal 2: Frontend
cd frontend && npm start
```

**🎉 Open http://localhost:3000 and start asking health questions!**

---

## 🛠️ Installation

### **Detailed Setup Guide**

#### **Step 1: Environment Setup**

```bash
# Create virtual environment (recommended)
python -m venv health-rag-env
source health-rag-env/bin/activate  # On Windows: health-rag-env\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt
```

#### **Step 2: Frontend Setup**

```bash
cd frontend
npm install

# Optional: Install additional development tools
npm install -g typescript @types/node
```

#### **Step 3: Configuration**

```bash
# Copy environment template
cp .env.template .env

# Edit .env file with your settings
nano .env  # or use your preferred editor
```

**Required Environment Variables:**
```env
# Groq API Configuration
GROQ_API_KEY=your_groq_api_key_here

# Database Configuration
DATABASE_URL=sqlite:///./health_rag.db

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000

# Frontend Configuration
REACT_APP_API_URL=http://localhost:8000
```

#### **Step 4: Initialize Vector Store**

The vector store with 26,567 health chunks is included in the repository. If you need to rebuild it:

```bash
cd src
python build_vectorstore.py
```

---

## 📊 System Requirements

### **Minimum Requirements**
- **OS**: Windows 10, macOS 10.15, or Linux (Ubuntu 18.04+)
- **RAM**: 4GB (8GB recommended)
- **Storage**: 2GB free space
- **CPU**: Dual-core processor
- **Network**: Internet connection for LLM API calls

### **Recommended Specifications**
- **RAM**: 8GB+ for optimal performance
- **Storage**: SSD for faster vector store loading
- **CPU**: Quad-core processor for concurrent users
- **Network**: Stable broadband connection

### **Browser Support**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🔧 Configuration

### **Backend Configuration**

```python
# backend/config.py
class Settings:
    GROQ_API_KEY: str = "your-api-key"
    DATABASE_URL: str = "sqlite:///./health_rag.db"
    VECTOR_STORE_PATH: str = "../data/vectorstore"
    MAX_CHUNKS: int = 5
    TEMPERATURE: float = 0.1
    MAX_TOKENS: int = 1000
```

### **Frontend Configuration**

```typescript
// frontend/src/config.ts
export const config = {
  API_BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_FILE_TYPES: ['image/*', 'application/pdf', 'text/*'],
  AUTO_SAVE_DELAY: 1000, // 1 second
  NOTIFICATION_DURATION: 5000 // 5 seconds
};
```

---

## 📱 Usage

### **Basic Usage**

1. **Start a Conversation**
   ```
   Ask: "What are the symptoms of diabetes?"
   ```

2. **Upload Medical Documents**
   - Click the "Attach" button
   - Upload lab results, medical images, or documents
   - Get AI analysis of your files

3. **Format Your Messages**
   - Use **bold** and *italic* formatting
   - Create bullet points for lists
   - Structure your questions clearly

4. **Save Important Responses**
   - Click "Save" to bookmark responses
   - Rate responses with thumbs up/down
   - Copy responses to clipboard

### **Advanced Features**

#### **File Upload Examples**
```bash
# Supported formats
✅ Images: .jpg, .png, .gif, .webp
✅ Documents: .pdf, .txt, .doc, .docx
✅ Medical files: Lab results, X-rays, reports
```

#### **Search & Navigation**
- Use the search bar to find previous conversations
- Filter by date, topic, or keywords
- Access your health dashboard for analytics

#### **Sharing Responses**
- Native sharing on mobile devices
- Copy formatted text for email/messaging
- Generate shareable links with disclaimers

---

## 🎨 Screenshots

<div align="center">

### **🏥 Main Chat Interface - Light Theme**
![Health RAG Chat Interface](docs/images/chat-interface-light.png)
*Professional health information system with structured responses and source citations*

### **🌙 Dark Theme Experience**
![Health RAG Dark Theme](docs/images/chat-interface-dark.png)
*Perfect dark mode with accessibility-compliant contrast ratios*

### **📋 Structured Medical Response**
![Structured Medical Response](docs/images/structured-response.png)
*AI-powered responses with professional formatting, urgency indicators, and medical disclaimers*

### **📊 Personal Health Dashboard**
![Health Dashboard](docs/images/health-dashboard.png)
*Comprehensive analytics, bookmarks, user profiles, and AI-generated health insights*

### **🔍 Advanced Search & Filtering**
![Advanced Search](docs/images/advanced-search.png)
*Smart search with medical categories, conversation history, and seamless integration*

</div>

---

## 🎬 **Live Demo**

### **Try It Yourself:**
1. **🚀 Quick Start**: Follow the [installation guide](#-quick-start)
2. **💬 Ask Questions**: "What are the symptoms of diabetes?"
3. **📎 Upload Files**: Test with medical documents or lab results
4. **🎨 Explore Features**: Try formatting, sharing, and bookmarking
5. **🌙 Toggle Themes**: Switch between light and dark modes

### **Sample Interactions:**

```
👤 User: "What are the early signs of heart disease?"

🤖 AI Response:
## Early Signs of Heart Disease

### ⚠️ Warning Signs to Watch For:
1. **Chest discomfort** - Pressure, squeezing, or pain
2. **Shortness of breath** - During activity or at rest
3. **Fatigue** - Unusual tiredness during normal activities
4. **Irregular heartbeat** - Palpitations or racing heart

### 🏥 When to Seek Medical Attention:
- Persistent chest pain or discomfort
- Severe shortness of breath
- Fainting or near-fainting episodes

📚 Sources: American Heart Association, NIH Heart Institute
⏱️ Response time: 2.3s | 🎯 Confidence: 94%
```</div>

---

## 🧪 Testing

### **Run Tests**

```bash
# Backend tests
cd backend
python -m pytest tests/ -v

# Frontend tests
cd frontend
npm test

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### **Test Coverage**

```bash
# Generate coverage report
cd backend
python -m pytest --cov=. --cov-report=html

cd frontend
npm run test:coverage
```

### **Manual Testing Checklist**

- [ ] Health question answering
- [ ] File upload functionality
- [ ] Dark/light theme switching
- [ ] Mobile responsiveness
- [ ] Browser notifications
- [ ] Response sharing
- [ ] Conversation search
- [ ] Auto-save drafts

---

## 🚀 Deployment

### **Docker Deployment**

```dockerfile
# Build and run with Docker
docker build -t health-rag-assistant .
docker run -p 8000:8000 -p 3000:3000 health-rag-assistant
```

### **Production Deployment**

```bash
# Build frontend for production
cd frontend
npm run build

# Start backend in production mode
cd backend
gunicorn main:app --host 0.0.0.0 --port 8000 --workers 4

# Serve frontend
serve -s frontend/build -l 3000
```

### **Environment Variables for Production**

```env
# Production settings
NODE_ENV=production
REACT_APP_ENV=production
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=https://yourdomain.com
LOG_LEVEL=INFO
```

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### **Development Setup**

```bash
# Fork the repository
git clone https://github.com/yourusername/health-rag-assistant.git

# Create a feature branch
git checkout -b feature/amazing-feature

# Make your changes and commit
git commit -m "Add amazing feature"

# Push to your fork and submit a pull request
git push origin feature/amazing-feature
```

### **Code Style**

- **Python**: Follow PEP 8, use `black` for formatting
- **TypeScript**: Follow Airbnb style guide, use `prettier`
- **Commits**: Use conventional commit messages

### **Pull Request Process**

1. Update documentation for any new features
2. Add tests for new functionality
3. Ensure all tests pass
4. Update the README if needed
5. Submit a detailed pull request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2025 Health RAG Assistant

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 🙏 Acknowledgments

### **Data Sources**
- **NIH MedlinePlus** - Comprehensive health information
- **World Health Organization (WHO)** - Global health guidelines
- **Medical Q&A Datasets** - Community-driven health knowledge

### **Technologies**
- **Groq** - Lightning-fast LLM inference
- **Hugging Face** - Sentence transformers and embeddings
- **Facebook Research** - FAISS vector search library
- **Vercel** - React and TypeScript ecosystem

### **Special Thanks**
- Medical professionals who reviewed content accuracy
- Open source community for invaluable tools and libraries
- Beta testers who provided feedback and bug reports

---

<div align="center">

### **🌟 Star this repository if you find it helpful!**

**Made with ❤️ for better health information access**

[⬆ Back to Top](#-health-rag-assistant)

</div>

---


**⚠️ Medical Disclaimer**: This application provides general health information for educational purposes only. Always consult qualified healthcare professionals for medical advice, diagnosis, or treatment. Do not use this application for medical emergencies.
