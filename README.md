# AI Training Schedule Manager

A React application that uses Claude AI to generate personalized training schedules and syncs them to Google Calendar. Upload your target event, past training history, and recent feedback to get an optimized training plan tailored to your goals.

## Features

- **Dual Authentication**: Sign in with Claude API and Google OAuth
- **Smart Schedule Generation**: Claude AI analyzes your training history and feedback to create personalized schedules
- **Google Calendar Integration**: Automatically create a new calendar and sync all training events
- **CSV Export**: Download your training schedule as a CSV file
- **Beautiful UI**: Modern, responsive design with step-by-step workflow

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Claude API key from [Anthropic Console](https://console.anthropic.com/)
- Google Cloud Project with Calendar API enabled

## Setup Instructions

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd garminCalanderUpdater
npm install
```

### 2. Get Claude API Key

1. Visit [Anthropic Console](https://console.anthropic.com/)
2. Create an account or sign in
3. Navigate to API Keys
4. Create a new API key and save it securely

### 3. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Calendar API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth client ID"
   - Choose "Web application"
   - Add authorized JavaScript origins: `http://localhost:5173`
   - Add authorized redirect URIs: `http://localhost:5173`
   - Save your Client ID

### 4. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your Google Client ID:

```
VITE_GOOGLE_CLIENT_ID=your_actual_google_client_id_here
```

### 5. Run the Application

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`

## Usage Guide

### Step 1: Authentication

1. **Claude API**: Enter your Claude API key in the first authentication card
2. **Google Calendar**: Click the Google sign-in button and authorize calendar access

### Step 2: Upload Training Data

Prepare three files:

1. **Target Event (CSV)**: Your goal race/event
   ```csv
   name,date,type,distance
   Half Marathon,2025-03-15,Race,13.1 miles
   ```

2. **Past Training Schedule (CSV)**: Your historical training activities
   ```csv
   date,activity,duration,distance,notes
   2024-12-01,Easy Run,30 min,3 miles,Felt good
   2024-12-03,Tempo Run,40 min,5 miles,Strong effort
   ```

3. **Week Feedback (TXT)**: How your last week went
   ```
   This past week went really well overall. I completed all scheduled runs...
   ```

Example files are provided in the `examples/` directory.

### Step 3: Generate Schedule

Click "Generate Schedule with Claude" to create your personalized training plan. Claude will analyze:
- Your target event and timeline
- Your past training patterns and volume
- Your recent feedback and performance
- Appropriate progression and taper periods

### Step 4: Review & Sync

1. Review the generated training schedule
2. Download as CSV for offline use
3. Click "Sync to Google Calendar" to create a new calendar with all events

## File Format Specifications

### Target Event CSV

Required columns:
- `name`: Event name (e.g., "Boston Marathon")
- `date`: Event date in YYYY-MM-DD format
- `type`: Event type (e.g., "Race", "Training Event")
- `distance`: Distance (optional, e.g., "26.2 miles")

### Past Schedule CSV

Required columns:
- `date`: Activity date in YYYY-MM-DD format
- `activity`: Activity type (e.g., "Easy Run", "Long Run", "Intervals")
- `duration`: Duration (optional, e.g., "45 min", "1 hour")
- `distance`: Distance (optional, e.g., "5 miles", "10K")
- `notes`: Additional notes (optional)

### Week Feedback TXT

Free-form text describing:
- How the week went
- Energy levels
- Any injuries or concerns
- Performance highlights
- Areas for improvement

## Technical Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **AI**: Anthropic Claude API (Sonnet 3.5)
- **Authentication**: Google OAuth 2.0
- **APIs**: Google Calendar API
- **Styling**: Custom CSS with responsive design
- **CSV Processing**: PapaParse

## Important Notes

### Security Considerations

- **API Keys**: Never commit your `.env` file or expose API keys
- **Browser Usage**: The Claude SDK is configured with `dangerouslyAllowBrowser: true` for demo purposes. In production, use a backend proxy to secure API calls
- **Local Storage**: Credentials are stored in browser localStorage. Clear them when using shared computers

### Google Calendar Permissions

The app requests the following scopes:
- `https://www.googleapis.com/auth/calendar`: Create and manage calendars and events

### Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- Cookies and localStorage enabled

## Project Structure

```
garminCalanderUpdater/
├── src/
│   ├── components/        # React components
│   │   ├── ClaudeAuth.tsx
│   │   ├── GoogleAuth.tsx
│   │   └── FileUpload.tsx
│   ├── contexts/          # React contexts
│   │   └── AuthContext.tsx
│   ├── services/          # API services
│   │   ├── claudeService.ts
│   │   └── googleCalendarService.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   ├── utils/             # Utility functions
│   │   └── csvUtils.ts
│   ├── App.tsx            # Main app component
│   ├── App.css            # Styles
│   └── main.tsx           # App entry point
├── examples/              # Sample data files
│   ├── target_event.csv
│   ├── past_schedule.csv
│   └── week_feedback.txt
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Troubleshooting

### Claude API Errors

- **401 Unauthorized**: Check your API key is correct
- **Rate Limit**: Wait a few moments and try again
- **Invalid Response**: Ensure your input data is properly formatted

### Google Calendar Errors

- **401 Unauthorized**: Re-authenticate with Google
- **403 Forbidden**: Check Calendar API is enabled in Google Cloud Console
- **Failed to Create Calendar**: Verify you have calendar creation permissions

### File Upload Issues

- **Parse Error**: Ensure CSV files have proper headers and format
- **Empty Data**: Check file has content and is not corrupted
- **Encoding Issues**: Save files in UTF-8 encoding

## Development

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Type Checking

```bash
npm run type-check
```

## Future Enhancements

- [ ] Support for multiple sports (cycling, swimming, triathlon)
- [ ] Integration with Garmin, Strava, and other fitness platforms
- [ ] Historical training analytics and visualizations
- [ ] Weather-aware schedule adjustments
- [ ] Mobile app version
- [ ] Coach collaboration features

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.

---

Built with Claude AI and Google Calendar API
