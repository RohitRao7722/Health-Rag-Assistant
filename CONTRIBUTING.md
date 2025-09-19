# 🤝 Contributing to Health RAG Assistant

Thank you for your interest in contributing to the Health RAG Assistant! This document provides guidelines and information for contributors.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contribution Guidelines](#contribution-guidelines)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)

## 📜 Code of Conduct

This project adheres to a code of conduct that we expect all contributors to follow:

- **Be respectful** and inclusive in all interactions
- **Be collaborative** and help others learn and grow
- **Be constructive** when providing feedback
- **Focus on the medical accuracy** and user safety
- **Respect privacy** and confidentiality in health-related discussions

## 🚀 Getting Started

### Prerequisites

- Python 3.9+
- Node.js 18+
- Git
- Basic knowledge of React, TypeScript, and Python
- Understanding of medical information sensitivity

### Areas for Contribution

1. **🐛 Bug Fixes** - Help us identify and fix issues
2. **✨ New Features** - Implement new functionality
3. **📚 Documentation** - Improve guides and documentation
4. **🧪 Testing** - Add tests and improve coverage
5. **🎨 UI/UX** - Enhance user interface and experience
6. **🔒 Security** - Improve security and privacy features
7. **📊 Performance** - Optimize speed and efficiency
8. **🌐 Accessibility** - Make the app more accessible

## 🛠️ Development Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/yourusername/health-rag-assistant.git
cd health-rag-assistant

# Add upstream remote
git remote add upstream https://github.com/originalowner/health-rag-assistant.git
```

### 2. Environment Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt  # Development dependencies

# Frontend setup
cd frontend
npm install
cd ..
```

### 3. Configuration

```bash
# Copy environment template
cp .env.template .env

# Add your development configuration
# GROQ_API_KEY=your_development_key
# DATABASE_URL=sqlite:///./health_rag_dev.db
```

### 4. Run Development Servers

```bash
# Terminal 1: Backend
cd backend
python main.py

# Terminal 2: Frontend
cd frontend
npm start
```

## 📝 Contribution Guidelines

### Issue Reporting

Before creating a new issue:

1. **Search existing issues** to avoid duplicates
2. **Use issue templates** when available
3. **Provide detailed information**:
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details
   - Screenshots if applicable

### Feature Requests

When proposing new features:

1. **Check existing feature requests**
2. **Explain the use case** and benefits
3. **Consider medical accuracy** and safety implications
4. **Provide mockups** or detailed descriptions
5. **Discuss implementation approach**

### Medical Content Guidelines

⚠️ **Important**: All medical content must be:

- **Accurate** and evidence-based
- **Properly sourced** from reputable medical organizations
- **Reviewed** by medical professionals when possible
- **Compliant** with medical disclaimer requirements
- **Safe** and not providing specific medical advice

## 🔄 Pull Request Process

### 1. Branch Strategy

```bash
# Create feature branch from main
git checkout main
git pull upstream main
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/bug-description
```

### 2. Development Workflow

```bash
# Make your changes
# Write tests
# Update documentation

# Commit with conventional commit messages
git add .
git commit -m "feat: add structured response formatting"

# Push to your fork
git push origin feature/your-feature-name
```

### 3. Pull Request Checklist

Before submitting a PR, ensure:

- [ ] **Code follows style guidelines**
- [ ] **All tests pass**
- [ ] **New features have tests**
- [ ] **Documentation is updated**
- [ ] **Medical content is accurate**
- [ ] **No breaking changes** (or properly documented)
- [ ] **Performance impact considered**
- [ ] **Security implications reviewed**

### 4. PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Security enhancement

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests pass
- [ ] Manual testing completed

## Medical Accuracy
- [ ] Content reviewed for accuracy
- [ ] Sources verified
- [ ] Disclaimers updated if needed

## Screenshots (if applicable)
Add screenshots of UI changes

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
```

## 🎨 Coding Standards

### Python (Backend)

```python
# Use Black for formatting
black .

# Use isort for imports
isort .

# Follow PEP 8
flake8 .

# Type hints required
def process_health_query(query: str) -> HealthResponse:
    """Process a health-related query and return structured response."""
    pass
```

### TypeScript/React (Frontend)

```typescript
// Use Prettier for formatting
npm run format

// Follow Airbnb style guide
npm run lint

// Use proper TypeScript types
interface HealthResponse {
  id: string;
  content: string;
  sources: string[];
  confidence: number;
}

// Use functional components with hooks
const HealthChat: React.FC<HealthChatProps> = ({ onSubmit }) => {
  // Component logic
};
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Format: type(scope): description

feat(chat): add structured response formatting
fix(api): resolve CORS configuration issue
docs(readme): update installation instructions
test(backend): add unit tests for RAG pipeline
refactor(ui): improve component organization
perf(search): optimize vector search performance
```

## 🧪 Testing

### Running Tests

```bash
# Backend tests
cd backend
python -m pytest tests/ -v --cov=.

# Frontend tests
cd frontend
npm test
npm run test:coverage

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

### Writing Tests

#### Backend Tests

```python
# tests/test_rag_pipeline.py
import pytest
from src.rag_pipeline import HealthRAGPipeline

def test_health_query_processing():
    """Test that health queries are processed correctly."""
    pipeline = HealthRAGPipeline()
    result = pipeline.query("What are symptoms of diabetes?")
    
    assert result.answer is not None
    assert len(result.sources) > 0
    assert result.confidence_scores is not None
```

#### Frontend Tests

```typescript
// src/components/__tests__/ChatInterface.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import ChatInterface from '../ChatInterface';

test('should send message when form is submitted', () => {
  const mockOnSend = jest.fn();
  render(<ChatInterface onSendMessage={mockOnSend} />);
  
  const input = screen.getByPlaceholderText('Ask a health question...');
  const button = screen.getByText('Send');
  
  fireEvent.change(input, { target: { value: 'Test question' } });
  fireEvent.click(button);
  
  expect(mockOnSend).toHaveBeenCalledWith('Test question');
});
```

### Test Coverage Requirements

- **Backend**: Minimum 80% coverage
- **Frontend**: Minimum 70% coverage
- **Critical paths**: 100% coverage (authentication, medical content processing)

## 📚 Documentation

### Code Documentation

```python
# Python docstrings (Google style)
def process_medical_query(query: str, context: List[str]) -> MedicalResponse:
    """Process a medical query with given context.
    
    Args:
        query: The user's health question
        context: Relevant medical context chunks
        
    Returns:
        MedicalResponse: Structured response with sources and confidence
        
    Raises:
        ValidationError: If query contains inappropriate content
        APIError: If external API calls fail
    """
```

```typescript
// TypeScript JSDoc comments
/**
 * Renders a structured health response with formatting and sources
 * @param response - The health response data
 * @param onRate - Callback for rating the response
 * @returns JSX element with formatted health information
 */
const HealthResponseCard: React.FC<HealthResponseProps> = ({ response, onRate }) => {
  // Component implementation
};
```

### Documentation Updates

When contributing:

1. **Update README.md** for new features
2. **Add inline comments** for complex logic
3. **Update API documentation** for backend changes
4. **Create examples** for new functionality
5. **Update troubleshooting guides** for common issues

## 🔒 Security Guidelines

### Security Considerations

- **Input validation** for all user inputs
- **Sanitization** of file uploads
- **Rate limiting** for API endpoints
- **CORS configuration** for production
- **Environment variables** for sensitive data
- **Medical data privacy** compliance

### Reporting Security Issues

🚨 **Do not create public issues for security vulnerabilities**

Instead:
1. Email security@healthrag.com
2. Provide detailed description
3. Include steps to reproduce
4. Allow time for fix before disclosure

## 🎯 Review Process

### Code Review Criteria

Reviewers will check for:

- **Functionality** - Does it work as intended?
- **Code Quality** - Is it readable and maintainable?
- **Performance** - Does it impact system performance?
- **Security** - Are there security implications?
- **Medical Accuracy** - Is medical content accurate?
- **Testing** - Are there adequate tests?
- **Documentation** - Is it properly documented?

### Review Timeline

- **Initial review**: Within 2-3 business days
- **Follow-up reviews**: Within 1-2 business days
- **Merge timeline**: After approval and CI passes

## 🏆 Recognition

Contributors will be recognized in:

- **README.md** contributors section
- **Release notes** for significant contributions
- **Hall of Fame** for major contributors
- **Special badges** for different contribution types

## 📞 Getting Help

Need help contributing?

- **💬 Discord**: [Join our community](https://discord.gg/healthrag)
- **📧 Email**: contributors@healthrag.com
- **📖 Docs**: [Development Documentation](https://docs.healthrag.com/contributing)
- **🎥 Videos**: [Contribution Tutorials](https://youtube.com/healthrag-dev)

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Thank you for contributing to Health RAG Assistant! Together, we're making health information more accessible and accurate for everyone. 🏥❤️**
