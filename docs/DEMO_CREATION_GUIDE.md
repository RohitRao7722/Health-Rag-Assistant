# 🎬 Demo Creation Guide

This guide helps you create professional screenshots and demo GIFs for the Health RAG Assistant.

## 📸 Screenshot Checklist

### **Required Screenshots:**

#### **1. Main Interface (Light Theme)**
- **File**: `chat-interface-light.png`
- **Content**: Welcome screen with suggested questions
- **Features to show**: Clean interface, theme toggle, sidebar

#### **2. Dark Theme Interface**
- **File**: `chat-interface-dark.png`  
- **Content**: Same as light theme but in dark mode
- **Features to show**: Perfect contrast, accessibility

#### **3. Structured Medical Response**
- **File**: `structured-response.png`
- **Sample Question**: "What are the symptoms of diabetes?"
- **Features to show**: 
  - Professional formatting with headers
  - Numbered lists with icons
  - Source citations with confidence scores
  - Medical disclaimer
  - Action buttons (copy, rate, share, bookmark)

#### **4. Enhanced Features Showcase**
- **File**: `features-showcase.png`
- **Features to show**:
  - Auto-save draft indicator ("Draft saved ✓")
  - File upload area with attached files
  - Message formatting toolbar (Bold, Italic, Bullets)
  - Toast notification example

#### **5. Health Dashboard**
- **File**: `health-dashboard.png`
- **Content**: Dashboard with sample data
- **Features to show**:
  - User profile section
  - Health analytics charts
  - Bookmarked responses
  - AI insights panel

#### **6. Advanced Search**
- **File**: `advanced-search.png`
- **Content**: Search interface with results
- **Features to show**:
  - Search bar with query
  - Medical category filters
  - Search results with snippets
  - Search history

#### **7. Mobile Interface**
- **File**: `mobile-interface.png`
- **Device**: iPhone or Android simulation
- **Content**: Chat interface optimized for mobile
- **Features to show**: Touch-friendly buttons, responsive layout

#### **8. System Statistics**
- **File**: `system-stats.png`
- **Content**: System monitoring dashboard
- **Features to show**: 26,567 chunks, response times, performance metrics

## 🎥 Demo GIF Creation

### **Main Demo GIF** (`health-rag-demo.gif`)

**Duration**: 15-20 seconds  
**Size**: 800x600 pixels  
**File Size**: Under 3MB  

**Storyboard**:
1. **0-2s**: Show welcome screen with logo
2. **2-5s**: Type health question: "What are the symptoms of diabetes?"
3. **5-8s**: Show loading indicator, then structured response appears
4. **8-10s**: Highlight key features (sources, confidence score)
5. **10-12s**: Show action buttons (copy, rate, share)
6. **12-15s**: Quick theme toggle (light to dark)
7. **15-17s**: Show mobile responsive view
8. **17-20s**: End with logo/branding

### **Tools for GIF Creation**:

#### **Screen Recording**:
- **LICEcap** (Free, lightweight)
- **ScreenToGif** (Free, Windows)
- **Kap** (Free, macOS)
- **OBS Studio** (Free, professional)

#### **GIF Optimization**:
- **Gifsicle** (Command line)
- **EZGIF.com** (Online)
- **Photoshop** (Professional)

### **GIF Creation Steps**:

```bash
# 1. Record screen at 30fps
# 2. Convert to GIF with optimization
ffmpeg -i recording.mp4 -vf "fps=15,scale=800:-1:flags=lanczos" -c:v gif demo.gif

# 3. Optimize file size
gifsicle -O3 --lossy=80 demo.gif -o health-rag-demo.gif
```

## 📋 Screenshot Script

### **Automated Screenshot Setup**:

```javascript
// Use this in browser console for consistent screenshots
function setupScreenshot() {
  // Hide scrollbars
  document.body.style.overflow = 'hidden';
  
  // Set consistent window size
  window.resizeTo(1440, 900);
  
  // Remove any animations
  document.querySelectorAll('*').forEach(el => {
    el.style.animationDuration = '0s';
    el.style.transitionDuration = '0s';
  });
  
  console.log('Ready for screenshot!');
}

// Run before taking screenshots
setupScreenshot();
```

## 🎨 Sample Content for Screenshots

### **Health Questions to Use**:
```
"What are the symptoms of diabetes?"
"How can I prevent heart disease?"
"What foods help lower cholesterol?"
"What are the side effects of blood pressure medication?"
"How is depression diagnosed and treated?"
```

### **Sample User Profile Data**:
```json
{
  "name": "John Doe",
  "healthInterests": ["Heart Health", "Diabetes Prevention", "Nutrition"],
  "chronicConditions": ["Hypertension"],
  "healthGoals": ["Lower blood pressure", "Improve diet", "Exercise regularly"]
}
```

### **Sample Bookmarks**:
- "Heart-healthy diet recommendations"
- "Blood pressure monitoring guidelines"  
- "Diabetes prevention strategies"
- "Exercise guidelines for beginners"

## 📐 Technical Specifications

### **Image Requirements**:
- **Format**: PNG (preferred) or JPG
- **Resolution**: 72-144 DPI
- **Color Space**: sRGB
- **Compression**: Optimize for web (under 500KB each)

### **Browser Setup**:
```javascript
// Consistent browser setup
window.resizeTo(1440, 900);
document.body.style.zoom = '100%';
localStorage.setItem('theme', 'light'); // or 'dark'
```

### **Mobile Simulation**:
- **iPhone 12**: 390x844
- **Pixel 5**: 393x851
- **iPad**: 768x1024

## ✅ Quality Checklist

Before publishing screenshots:

- [ ] **No personal information** visible
- [ ] **Professional sample content** used
- [ ] **Consistent branding** and styling
- [ ] **High resolution** and clarity
- [ ] **Optimized file sizes** (under 500KB)
- [ ] **All features visible** and highlighted
- [ ] **Medical disclaimers** shown where appropriate
- [ ] **Responsive design** demonstrated
- [ ] **Dark/light themes** both covered
- [ ] **Loading states** and interactions shown

## 🚀 Publishing Workflow

1. **Create Screenshots** following this guide
2. **Optimize Images** for web delivery
3. **Test in README** locally first
4. **Commit to Repository** with descriptive messages
5. **Verify on GitHub** that images display correctly

---

**🎯 Goal**: Create professional, engaging visuals that showcase the Health RAG Assistant's capabilities and encourage users to try the system.
