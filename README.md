# Voosh RAG Frontend

A modern React-based chat interface for the Voosh RAG-powered news chatbot system.

## 🚀 Features

- **Real-time Chat Interface**: Clean, responsive chat UI with message history
- **Session Management**: Persistent sessions with localStorage integration
- **Typing Indicators**: Visual feedback during bot responses
- **Source Citations**: Display relevant news sources for each response
- **Mobile Responsive**: Optimized for all device sizes
- **Error Handling**: Comprehensive error states and user feedback

## 🛠 Tech Stack

- **Frontend Framework**: React 18 with Vite
- **Styling**: SCSS with modern design system
- **HTTP Client**: Axios for API communication
- **State Management**: React hooks
- **Build Tool**: Vite for fast development and optimized builds

## 📋 Prerequisites

- Node.js 18+ and npm
- Backend API server running (see voosh-rag-backend)

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/voosh-rag-frontend.git
   cd voosh-rag-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your backend API URL:
   ```
   VITE_API_BASE_URL=http://localhost:3001/api
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`

## 🏗 Project Structure

```
src/
├── components/           # React components
│   ├── Chat.jsx         # Main chat container
│   ├── Header.jsx       # App header with reset button
│   ├── Message.jsx      # Individual message component
│   ├── MessageList.jsx  # Message list container
│   ├── MessageInput.jsx # Message input form
│   └── *.scss          # Component styles
├── services/            # API services
│   └── apiService.js    # Backend API integration
├── styles/              # Global styles
│   ├── index.scss       # Global styles and design system
│   └── App.scss         # App component styles
├── App.jsx              # Main application component
└── main.jsx             # Application entry point
```

## 🎨 Design System

The application uses a comprehensive design system with:

- **Colors**: Primary blue (#2563eb), semantic colors, and neutral grays
- **Spacing**: 8px grid system (--space-1 to --space-16)
- **Typography**: System font stack with proper line heights
- **Shadows**: Subtle elevation with --shadow-sm/md/lg
- **Animations**: Smooth transitions and micro-interactions

## 🔗 API Integration

The frontend communicates with the backend through these endpoints:

- `POST /api/session` - Create new chat session
- `POST /api/chat` - Send message and get response
- `GET /api/history/:sessionId` - Retrieve chat history
- `POST /api/reset/:sessionId` - Clear session history

## 📱 Responsive Design

The interface adapts to different screen sizes:

- **Desktop** (>768px): Full-width layout with sidebar space
- **Mobile** (<768px): Stack layout with optimized touch targets
- **Typography**: Responsive font sizing
- **Touch-friendly**: 44px minimum touch targets

## 🚀 Production Build

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Preview production build**
   ```bash
   npm run preview
   ```

## 🌐 Deployment

### Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard:
   - `VITE_API_BASE_URL`: Your backend API URL
3. Deploy automatically on push to main branch

### Netlify Deployment

1. Connect repository to Netlify
2. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Set environment variables in Netlify dashboard

## 🛠 Development

- **ESLint**: Code quality and consistency
- **Hot Module Replacement**: Instant updates during development
- **Modern JavaScript**: ES6+ features with Vite optimization
- **Component Architecture**: Modular, reusable components

## 🧪 Features in Detail

### Session Management
- Automatic session creation on first visit
- Session ID stored in localStorage for persistence
- Seamless session restoration on page reload

### Message Handling
- Real-time message display with animations
- Support for multiline messages
- Automatic scrolling to latest messages
- Typing indicators during bot responses

### Error Handling
- Network error recovery
- User-friendly error messages
- Graceful degradation for offline scenarios

## 🔧 Configuration

### Environment Variables

- `VITE_API_BASE_URL`: Backend API base URL (required)

### Customization

The design system can be customized by modifying CSS custom properties in `src/styles/index.scss`.

## 📖 Usage

1. **Start Conversation**: Open the app to automatically create a new session
2. **Ask Questions**: Type questions about news topics in the input field
3. **View Sources**: Bot responses include relevant source citations
4. **Reset Chat**: Use the reset button to start a new conversation
5. **Mobile Use**: Fully responsive for mobile devices

This frontend provides a polished, professional interface for interacting with the RAG-powered news chatbot system.