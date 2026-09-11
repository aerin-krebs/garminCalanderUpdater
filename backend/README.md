# Garmin Training Backend

Express backend that integrates with Garmin Connect via MCP (Model Context Protocol).

## Prerequisites

- Node.js 18+
- Python 3.12+
- Garmin Connect account
- `uvx` installed (`pip install uv`)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Authenticate with Garmin:**
   ```bash
   # Run garmin-mcp-auth to authenticate
   uvx --python 3.12 --from git+https://github.com/Taxuspt/garmin_mcp garmin-mcp-auth
   
   # Follow prompts to enter Garmin email and password
   # Tokens will be saved to ~/.garminconnect
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

4. **Start server:**
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /health` - Health check
- `POST /api/garmin/init` - Initialize MCP connection
- `GET /api/garmin/activities?start=YYYY-MM-DD&end=YYYY-MM-DD` - Get activities
- `GET /api/garmin/stats?date=YYYY-MM-DD` - Get daily stats
- `GET /api/garmin/training-readiness` - Get training readiness score
- `GET /api/garmin/sleep?date=YYYY-MM-DD` - Get sleep data
- `GET /api/garmin/hrv` - Get HRV data
- `POST /api/garmin/upload-workout` - Upload workout to Garmin

## Testing

```bash
# Health check
curl http://localhost:3001/health

# Initialize MCP
curl -X POST http://localhost:3001/api/garmin/init

# Get activities
curl "http://localhost:3001/api/garmin/activities?start=2024-12-01&end=2024-12-31"
```
