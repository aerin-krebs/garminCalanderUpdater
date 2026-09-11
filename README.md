# AI Training Schedule Manager with Garmin Integration

A full-stack React application that integrates with Garmin Connect to automatically fetch your training data, uses Claude AI to generate optimized training schedules, and syncs them to Google Calendar.

## Features

- **Garmin Connect Integration**: Automatically fetch your activities, heart rate data, and health metrics
- **Claude AI Optimization**: Generate personalized training schedules based on your actual performance data
- **Google Calendar Sync**: Create a new calendar and automatically populate it with your training plan
- **Physiological Data Analysis**: Uses HR zones, training load, sleep scores, and readiness metrics for smart recommendations

## Architecture

```
┌─────────────────────┐
│   React Frontend    │  (Vite + TypeScript)
│   Port: 5173        │
└──────────┬──────────┘
           │ HTTP
           ▼
┌─────────────────────┐
│  Express Backend    │  (Node.js + TypeScript)
│   Port: 3001        │
└──────────┬──────────┘
           │ stdio
           ▼
┌─────────────────────┐
│  Garmin MCP Server  │  (Python)
│   garmin-mcp        │
└─────────────────────┘
```

## Prerequisites

### Backend
- Node.js 18+ and npm
- Python 3.12+
- `uvx` (install via `pip install uv`)
- Garmin Connect account

### Frontend
- Node.js 18+ and npm
- Claude API key from [Anthropic Console](https://console.anthropic.com/)
- Google Cloud Project with Calendar API enabled

## Setup

### 1. Authenticate with Garmin (First Time Setup)

Before running the backend, you need to authenticate with Garmin Connect:

```bash
# Install and run the Garmin MCP authentication
uvx --python 3.12 --from git+https://github.com/Taxuspt/garmin_mcp garmin-mcp-auth

# Follow the prompts to enter:
# - Garmin email
# - Garmin password
# - MFA code (if enabled)

# Tokens will be saved to ~/.garminconnect
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env

# Edit .env if needed (defaults should work for local development)

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
# From project root
npm install
cp .env.example .env

# Edit .env and add:
# - VITE_GOOGLE_CLIENT_ID (from Google Cloud Console)
# - VITE_BACKEND_URL=http://localhost:3001 (already set)

# Start the frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google Calendar API:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Web application"
   - Add authorized JavaScript origins: `http://localhost:5173`
   - Add authorized redirect URIs: `http://localhost:5173`
   - Copy the Client ID to your `.env` file

## Usage

### Workflow

1. **Connect Accounts**
   - Click "Connect to Garmin" (backend must already be authenticated via CLI)
   - Enter your Claude API key
   - Sign in with Google for calendar access

2. **Load Training Data**
   - Select date range for your training history
   - Enter target event details (name, date, type, distance)
   - Click "Fetch Training Data"
   - Review your activities and health metrics

3. **Generate Schedule**
   - Click "Generate Training Schedule"
   - Claude AI analyzes your data and creates an optimized plan
   - Review the generated schedule

4. **Sync to Calendar**
   - Download as CSV (optional)
   - Click "Sync to Google Calendar"
   - New calendar will be created with all training events

### What Data is Used?

The app fetches from Garmin:
- **Activities**: Date, type, duration, distance, pace, heart rate (avg/max)
- **Health Metrics**: Training readiness, HRV, sleep scores, resting HR
- **Training Load**: CTL, ATL, TSB (if available)

Claude AI uses this data to:
- Understand your current fitness level
- Identify training patterns
- Assess recovery needs
- Prescribe appropriate workout intensities
- Build progressive overload
- Plan proper taper before your event

## API Endpoints

### Backend (Port 3001)

```
GET  /health                           # Health check
POST /api/garmin/init                  # Initialize MCP connection
GET  /api/garmin/activities            # Get activities (?start=YYYY-MM-DD&end=YYYY-MM-DD)
GET  /api/garmin/stats                 # Get daily stats (?date=YYYY-MM-DD)
GET  /api/garmin/training-readiness    # Get training readiness score
GET  /api/garmin/sleep                 # Get sleep data (?date=YYYY-MM-DD)
GET  /api/garmin/hrv                   # Get HRV data
POST /api/garmin/upload-workout        # Upload workout to Garmin
```

## Project Structure

```
garminCalanderUpdater/
├── backend/                    # Express backend
│   ├── src/
│   │   ├── routes/            # API routes
│   │   ├── services/          # Garmin MCP service
│   │   ├── types/             # TypeScript types
│   │   └── server.ts          # Express app
│   ├── package.json
│   └── tsconfig.json
├── src/                        # React frontend
│   ├── components/
│   │   ├── ClaudeAuth.tsx     # Claude API key input
│   │   ├── GoogleAuth.tsx     # Google OAuth
│   │   ├── GarminConnect.tsx  # Garmin connection
│   │   └── GarminDataFetcher.tsx  # Data fetching UI
│   ├── services/
│   │   ├── claudeService.ts   # Claude API integration
│   │   ├── garminService.ts   # Backend API calls
│   │   └── googleCalendarService.ts
│   ├── contexts/
│   │   └── AuthContext.tsx    # Authentication state
│   ├── types/
│   │   └── index.ts           # TypeScript types
│   ├── App.tsx                # Main app component
│   └── App.css                # Styling
├── package.json
├── vite.config.ts
└── README.md
```

## Development

### Run Both Services

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
npm run dev
```

### Build for Production

```bash
# Frontend
npm run build

# Backend
cd backend
npm run build
```

## Troubleshooting

### Garmin Connection Issues

**Error: "Failed to initialize Garmin MCP"**
- Make sure you've run `garmin-mcp-auth` first
- Check that tokens exist in `~/.garminconnect`
- Verify backend server is running
- Check backend logs for detailed error messages

### Claude API Errors

**401 Unauthorized**
- Verify your API key is correct
- Check API key hasn't expired
- Ensure you have credits in your Anthropic account

### Google Calendar Errors

**403 Forbidden**
- Verify Calendar API is enabled in Google Cloud Console
- Check OAuth consent screen is configured
- Ensure correct redirect URIs are set

### Backend Won't Start

```bash
# Check if port 3001 is already in use
lsof -i :3001

# Install Python dependencies manually if needed
pip install uv
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Backend**: Node.js, Express, TypeScript
- **AI**: Claude 3.5 Sonnet (Anthropic API)
- **MCP**: Garmin MCP Server (Python)
- **APIs**: Google Calendar API, Garmin Connect API
- **Styling**: Custom CSS with responsive design

## Security Notes

- Claude API keys stored in browser localStorage
- Garmin OAuth tokens stored server-side only (`~/.garminconnect`)
- Google OAuth handled client-side via official SDK
- Backend uses session-based authentication
- Never commit `.env` files or expose API keys

## Future Enhancements

- [ ] Multi-sport support (cycling, swimming, triathlon)
- [ ] Workout upload to Garmin Connect
- [ ] Training analytics and visualizations
- [ ] Strava integration
- [ ] Mobile app version
- [ ] Coach sharing features
- [ ] Race day performance prediction

## License

MIT

## Credits

- Built with [Claude](https://www.anthropic.com/claude)
- Garmin integration via [garmin-mcp](https://github.com/Taxuspt/garmin_mcp)
- Google Calendar API

---

**Need help?** Check the troubleshooting section above or open an issue on GitHub.
