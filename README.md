# Idea Expander System

A full-stack application that transforms ideas into polished content using a 4-agent AI workflow powered by the Xero AI API (ROMA-powered).

## 🏗️ Architecture

The system uses a sequential 4-agent architecture:

1. **idea_extractor** → Identifies core idea, intent, context, and constraints
2. **expansion_synthesizer** → Generates structured expansion outline with detailed sections
3. **style_trainer** → Learns tone, voice, and writing texture from user examples
4. **final_writer** → Produces polished final content using all previous agent outputs

## 📁 Project Structure

```
.
├── src/
│   ├── server.js                 # Express server entry point
│   ├── config/
│   │   └── env.js                # Environment configuration
│   ├── routes/
│   │   └── expander.route.js     # API routes
│   ├── controllers/
│   │   └── expander.controller.js # Request handlers
│   ├── services/
│   │   ├── xero.service.js       # Xero API integration
│   │   └── ideaExpander.service.js # 4-agent orchestration
│   └── utils/
│       └── formatMessages.js     # Message formatting utilities
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main React component
│   │   ├── App.css               # Styles
│   │   ├── index.js              # React entry point
│   │   └── index.css             # Global styles
│   ├── public/
│   │   └── index.html            # HTML template
│   └── package.json              # Frontend dependencies
├── package.json                  # Backend dependencies
├── .env.example                  # Environment variables template
└── README.md                     # This file
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Xero AI API key

### Backend Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Xero API key:

   ```env
   XERO_API_KEY="your-api-key-here"
   XERO_PROXY_URL="https://api-sentient-roma-rex.ddnsfree.com/proxy/research"
   PORT=3000
   NODE_ENV=development
   ```

3. **Start the server:**

   ```bash
   npm start
   ```

   Or for development with auto-reload:

   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory:**

   ```bash
   cd frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure API URL (optional):**

   Create a `.env` file in the `frontend` directory:

   ```env
   REACT_APP_API_URL=http://localhost:3000/api
   ```

4. **Start the development server:**

   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000` (or another port if 3000 is taken)

## 📡 API Endpoints

### POST `/api/expand`

Expands an idea using the 4-agent workflow.

**Request Body:**

```json
{
  "user_input": "A mobile app that helps people track their daily water intake",
  "tone_description": "Professional, friendly, and informative",
  "example_texts": [
    "Example text 1 that demonstrates the desired style...",
    "Example text 2 that shows the tone...",
    "Example text 3 with similar voice..."
  ]
}
```

**Response:**

```json
{
  "success": true,
  "final_output": "Polished final content...",
  "steps": {
    "extractor": "Idea analysis from extractor...",
    "synthesizer": "Expansion outline from synthesizer...",
    "style": "Style blueprint from trainer...",
    "final": "Final polished content..."
  }
}
```

**Error Response:**

```json
{
  "error": "Validation failed",
  "details": ["user_input is required and must be a non-empty string"]
}
```

### GET `/health`

Health check endpoint that verifies server and Xero API connectivity.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "xero": {
    "status": "healthy",
    "message": "Xero API is accessible and authenticated"
  }
}
```

## 🔧 Environment Variables

| Variable         | Description             | Required | Default                                                     |
| ---------------- | ----------------------- | -------- | ----------------------------------------------------------- |
| `XERO_API_KEY`   | Your Xero AI API key    | Yes      | -                                                           |
| `XERO_PROXY_URL` | Xero API proxy endpoint | Yes      | `https://api-sentient-roma-rex.ddnsfree.com/proxy/research` |
| `PORT`           | Server port             | No       | `3000`                                                      |
| `NODE_ENV`       | Environment mode        | No       | `development`                                               |

## 🎯 Usage Examples

### Using cURL

```bash
curl -X POST http://localhost:3000/api/expand \
  -H "Content-Type: application/json" \
  -d '{
    "user_input": "A platform for connecting freelance designers with clients",
    "tone_description": "Professional and approachable",
    "example_texts": [
      "We believe in creating meaningful connections...",
      "Our platform empowers creative professionals..."
    ]
  }'
```

### Using JavaScript (Fetch API)

```javascript
const response = await fetch('http://localhost:3000/api/expand', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    user_input: 'Your idea here',
    tone_description: 'Desired tone',
    example_texts: ['Example 1', 'Example 2'],
  }),
})

const data = await response.json()
console.log(data.final_output)
```

## 🏭 Production Deployment

1. **Set environment variables** on your hosting platform
2. **Build the frontend:**
   ```bash
   cd frontend
   npm run build
   ```
3. **Serve the frontend** using a static file server or integrate with your backend
4. **Start the backend** using a process manager like PM2:
   ```bash
   pm2 start src/server.js --name idea-expander
   ```

## 🛠️ Development

The codebase follows these principles:

- **Modular architecture** with clear separation of concerns
- **TypeScript-like structure** in JavaScript (JSDoc comments, type checking)
- **Async/await** throughout for clean asynchronous code
- **Production-grade error handling** with descriptive messages
- **Scalable design** ready for additional agents or features

## 📝 Notes

- The system makes sequential API calls to Xero's `/research` endpoint
- Each agent receives context from previous agents
- The `formatMessages()` utility constructs Xero's required topic string format: `[ROLE]: CONTENT`
- All API calls include proper error handling and validation

## 🐛 Troubleshooting

**Issue: "XERO_API_KEY is required"**

- Ensure your `.env` file exists and contains `XERO_API_KEY`

**Issue: "Xero API call failed"**

- Verify your API key is valid
- Check that `XERO_PROXY_URL` is correct
- Ensure network connectivity to the Xero API

**Issue: Frontend can't connect to backend**

- Verify backend is running on the correct port
- Check `REACT_APP_API_URL` in frontend `.env`
- Ensure CORS is properly configured

## 📄 License

ISC

## 🤝 Contributing

This is a production-ready system designed for scalability and maintainability. Feel free to extend it with additional features or optimizations.
