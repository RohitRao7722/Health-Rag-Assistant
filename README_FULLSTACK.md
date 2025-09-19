# Health RAG Chatbot - Full Stack Application

A modern, full-stack health information chatbot using React + TypeScript frontend and FastAPI backend with RAG (Retrieval-Augmented Generation) capabilities.

## 🏗️ Architecture

### Backend (FastAPI)
- **REST API** with async support
- **RAG Pipeline Integration** with your existing system
- **CORS enabled** for React frontend
- **Response caching** for context retrieval
- **Health monitoring** and statistics

### Frontend (React + TypeScript)
- **Modern chat interface** with message bubbles
- **Context preview modals** for transparency
- **Source citations** with confidence scores
- **Responsive design** (mobile-friendly)
- **Real-time typing indicators**
- **System statistics sidebar**

## 🚀 Quick Start

### 1. Install Backend Dependencies
```bash
# From project root
pip install -e .
# or
uv sync
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 3. Start the Backend Server
```bash
# From project root
python backend/main.py
# Server will run on http://localhost:8000
```

### 4. Start the Frontend Development Server
```bash
cd frontend
npm start
# Frontend will run on http://localhost:3000
```

## 📁 Project Structure

```
healllllllth/
├── backend/
│   └── main.py                 # FastAPI server
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInterface.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── ContextModal.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── services/
│   │   │   └── api.ts          # API service layer
│   │   ├── types/
│   │   │   └── index.ts        # TypeScript types
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── tailwind.config.js
├── src/                        # Original RAG system
│   ├── rag_pipeline.py
│   ├── embedding_vectorstore.py
│   └── data_ingestion.py
└── data/                       # Health data & vector store
```

## 🔧 API Endpoints

### Health & Status
- `GET /` - API information
- `GET /health` - System health check
- `GET /api/stats` - System statistics

### Chat & Context
- `POST /api/chat` - Send chat message
- `POST /api/context` - Get context chunks for response
- `GET /api/sources` - Available data sources

## 🎨 Frontend Features

### Chat Interface
- **Message History** - Persistent conversation view
- **Typing Indicators** - Real-time loading states
- **Suggested Questions** - Quick start prompts
- **Auto-scroll** - Smooth message navigation

### Context Transparency
- **Source Citations** - View document sources
- **Confidence Scores** - See retrieval confidence
- **Context Modal** - Full text chunk preview
- **Source Types** - NIH, WHO, Medical Q&A indicators

### System Information
- **Statistics Dashboard** - System metrics
- **Data Sources** - Information about knowledge base
- **Session Management** - Clear chat, export options

## 🔒 Environment Variables

Create a `.env` file in the project root:
```bash
GROQ_API_KEY=your_groq_api_key_here
REACT_APP_API_URL=http://localhost:8000  # Optional, defaults to localhost:8000
```

## 🚀 Production Deployment

### Backend Deployment
```bash
# Using uvicorn directly
uvicorn backend.main:app --host 0.0.0.0 --port 8000

# Using Docker (create Dockerfile)
docker build -t health-rag-backend .
docker run -p 8000:8000 health-rag-backend
```

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy the 'build' folder to your hosting service
```

## 🧪 Testing

### Backend Testing
```bash
# Test API endpoints
curl http://localhost:8000/health
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What are the symptoms of diabetes?"}'
```

### Frontend Testing
```bash
cd frontend
npm test
```

## 📊 System Requirements

- **Python 3.11+** for backend
- **Node.js 16+** for frontend
- **8GB+ RAM** for vector operations
- **2GB+ disk space** for data and models

## 🔧 Customization

### Styling
- Edit `frontend/tailwind.config.js` for theme customization
- Modify `frontend/src/index.css` for global styles

### API Configuration
- Update `frontend/src/services/api.ts` for API settings
- Modify CORS settings in `backend/main.py`

### Features
- Add new components in `frontend/src/components/`
- Extend API endpoints in `backend/main.py`
- Customize RAG pipeline in `src/rag_pipeline.py`

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Ensure backend CORS is configured for frontend URL
   - Check `allow_origins` in `backend/main.py`

2. **API Connection Failed**
   - Verify backend is running on correct port
   - Check `REACT_APP_API_URL` environment variable

3. **Vector Store Not Found**
   - Run the embedding pipeline first: `python src/embedding_vectorstore.py`
   - Ensure `data/vectorstore/` directory exists

4. **Groq API Errors**
   - Verify `GROQ_API_KEY` is set correctly
   - Check API key permissions and rate limits

## 📈 Performance Tips

- **Backend**: Use Redis for response caching in production
- **Frontend**: Implement virtual scrolling for long conversations
- **Database**: Consider PostgreSQL for persistent storage
- **Caching**: Add CDN for static assets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
