# Quick Start Guide

This guide will get you up and running with the Google Drive MCP Server in 5 minutes.

## Step 1: Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google Drive API**
4. Create **OAuth 2.0 Client ID** credentials:
   - Application type: Web application
   - Authorized redirect URI: `http://localhost:3000/oauth/callback`
5. Copy your Client ID and Client Secret

## Step 2: Configure Environment

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
PORT=3000
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth/callback
```

## Step 3: Start the Server

### Option A: Local (recommended for development)

```bash
# Install dependencies
pnpm install

# Build and start
pnpm run build
pnpm start
```

### Option B: Docker (recommended for production)

```bash
# Start with docker-compose
docker-compose up -d

# Check logs
docker-compose logs -f
```

## Step 4: Authenticate

1. Get the OAuth URL:
   ```bash
   curl http://localhost:3000/oauth/url
   ```

2. Open the returned URL in your browser

3. Sign in with Google and authorize the application

4. You'll be redirected to a success page

5. Verify authentication:
   ```bash
   curl http://localhost:3000/health
   ```

## Step 5: Start Using the API

List your files:
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "list_files",
    "arguments": {
      "pageSize": 10
    }
  }'
```

Create a test file:
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "create_file",
    "arguments": {
      "name": "hello.txt",
      "content": "Hello from MCP!",
      "mimeType": "text/plain"
    }
  }'
```

Search files:
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "search_files",
    "arguments": {
      "query": "hello"
    }
  }'
```

## Quick Commands with Make

If you're using the Makefile:

```bash
# Install and build
make install
make build

# Start server
make start

# Or with Docker
make docker-up
make docker-logs

# Get auth URL
make auth

# Check health
make health

# Run tests
make test
```

## Troubleshooting

**Server won't start?**
- Check if port 3000 is available
- Verify `.env` file exists and has valid credentials

**Can't authenticate?**
- Make sure redirect URI in Google Cloud Console matches your .env
- Try getting a fresh OAuth URL

**Docker issues?**
- Run `docker-compose logs` to see errors
- Check that `.env` file is in the same directory as docker-compose.yml

## Next Steps

- Check out the full [README.md](./README.md) for all available tools
- Review [Tool Reference](./README.md#tool-reference) for detailed API documentation
- Run the test suite: `./test-api.sh`

## Support

If you encounter issues:
1. Check the logs (local: console, Docker: `docker-compose logs`)
2. Verify OAuth tokens in `.tokens.json`
3. Review Google Cloud Console for API quotas/errors
