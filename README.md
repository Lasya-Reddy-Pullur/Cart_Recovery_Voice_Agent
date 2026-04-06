# Cart Recovery Insurance Voice Assistant

A voice-enabled AI assistant designed to recover abandoned life insurance applications through intelligent, conversational outreach.

## Overview

This application is a voice AI system that calls customers who started but didn't complete their life insurance application. The AI agent (Zara) engages in a natural conversation to:

1. Confirm the caller's identity
2. Review their application details
3. Answer questions about coverage
4. Guide them to complete their application

## Architecture

```
Cart-Recovery-Insurance/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── config/         # Constants and configuration
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Error handling
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   └── utils/          # Helper functions
│   └── package.json
│
└── frontend/               # React + Vite application
    ├── src/
    │   ├── components/     # UI components
    │   ├── hooks/          # Voice engine hook
    │   ├── pages/          # Voice assistant page
    │   └── services/       # API client
    └── package.json
```

## Conversation Flow

The conversation follows this structured flow:

1. **Identity Confirmation**: "Hi, am I speaking with [Name]?"
2. **Introduction & Consent**: Explain purpose and ask if it's a good time
3. **Profile Confirmation**: Verify age, location, family status, mortgage
4. **Will/Estate Question**: Ask about existing estate planning
5. **Goal Assessment**: Determine primary insurance goals
6. **Estimate Presentation**: Provide coverage and premium estimates
7. **Completion Method**: Offer online or agent-assisted completion
8. **Transfer/Conclusion**: Connect to agent or provide next steps

## Test Customer Profiles

| ID | Name | Age | Location | Mortgage |
|----|------|-----|----------|----------|
| SID001 | Sai Kiran | 45 | New York | $400,000 |
| JOHN002 | John | 38 | California | $350,000 |
| SARAH003 | Sarah | 52 | Texas | $250,000 |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Backend Setup**
   ```bash
   cd Cart-Recovery-Insurance/backend
   npm install
   ```

2. **Frontend Setup**
   ```bash
   cd Cart-Recovery-Insurance/frontend
   npm install
   ```

3. **Configure Environment**
   - Copy `.env` in backend and add your ElevenLabs API key for TTS

### Running the Application

1. **Start Backend** (Port 3001)
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend** (Port 5174)
   ```bash
   cd frontend
   npm run dev
   ```

3. Open http://localhost:5174 in your browser

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send/receive messages |
| GET | `/api/customers` | List test customers |
| GET | `/api/health` | Health check |
| POST | `/api/tts` | Text-to-speech |

## Features

- 🎤 **Voice Recognition**: Browser-based speech-to-text
- 🔊 **Text-to-Speech**: Natural voice responses (ElevenLabs or browser)
- 📱 **Mobile UI**: iPhone-style interface simulation
- 💬 **Natural Conversation**: Context-aware dialogue management
- 📊 **Dynamic Estimates**: Real-time coverage calculations
- 🔄 **Agent Transfer**: Seamless handoff to human agents

## Customization

### Adding New Customer Profiles

Edit `backend/src/config/constants.js`:

```javascript
const CUSTOMER_PROFILES = {
    'CUSTOM001': {
        name: 'Jane',
        age: 35,
        location: 'Florida',
        maritalStatus: 'married',
        children: 2,
        mortgageRemaining: 300000,
        phone: '5551234567'
    }
};
```

### Modifying Conversation Flow

Edit `backend/src/services/chatService.js` to:
- Add new conversation states
- Modify response messages
- Change calculation logic

## License

Internal use only - Brilyant Life Insurance
