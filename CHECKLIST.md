# Deployment Checklist

Use this checklist to ensure your Google Drive MCP Server is properly configured and deployed.

## Pre-Deployment

### ☐ Google Cloud Setup
- [ ] Created or selected Google Cloud Project
- [ ] Enabled Google Drive API
- [ ] Created OAuth 2.0 Client ID (Web application)
- [ ] Added redirect URI: `http://localhost:3000/oauth/callback`
- [ ] Copied Client ID
- [ ] Copied Client Secret

### ☐ Environment Configuration
- [ ] Created `.env` file from `.env.example`
- [ ] Set `GOOGLE_CLIENT_ID`
- [ ] Set `GOOGLE_CLIENT_SECRET`
- [ ] Set `GOOGLE_REDIRECT_URI`
- [ ] Set `PORT` (default: 3000)
- [ ] Set `NODE_ENV` (development/production)

### ☐ Prerequisites Installed
- [ ] Node.js 20+ installed (if running locally)
- [ ] pnpm installed: `npm install -g pnpm` (if running locally)
- [ ] Docker installed (if using Docker)
- [ ] Docker Compose installed (if using Docker)

## Local Deployment

### ☐ Installation
- [ ] Run `pnpm install`
- [ ] Verify no dependency errors

### ☐ Build
- [ ] Run `pnpm run build`
- [ ] Verify `dist/` directory created
- [ ] Check for TypeScript compilation errors

### ☐ Start Server
- [ ] Run `pnpm start`
- [ ] Server starts without errors
- [ ] See message: "Google Drive MCP HTTP Server running on port 3000"

### ☐ Health Check
- [ ] Visit `http://localhost:3000/health`
- [ ] Response shows `"status": "ok"`
- [ ] Note authentication status (false initially)

## Docker Deployment

### ☐ Docker Build
- [ ] Run `docker-compose build`
- [ ] Build completes successfully
- [ ] No errors in build logs

### ☐ Docker Start
- [ ] Run `docker-compose up -d`
- [ ] Container starts successfully
- [ ] Check logs: `docker-compose logs -f`

### ☐ Container Health
- [ ] Container is running: `docker-compose ps`
- [ ] Health check passes
- [ ] No restart loops

## Authentication Setup

### ☐ Get OAuth URL
- [ ] Request: `curl http://localhost:3000/oauth/url`
- [ ] Receive valid authUrl in response
- [ ] URL includes client_id parameter

### ☐ Complete OAuth Flow
- [ ] Open authUrl in browser
- [ ] Sign in to Google account
- [ ] Grant permissions to app
- [ ] Redirected to success page
- [ ] `.tokens.json` file created

### ☐ Verify Authentication
- [ ] Request: `curl http://localhost:3000/health`
- [ ] Response shows `"authenticated": true`
- [ ] `.tokens.json` contains access_token and refresh_token

## Functional Testing

### ☐ Test List Files
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{"tool": "list_files", "arguments": {"pageSize": 5}}'
```
- [ ] Returns list of files
- [ ] No authentication errors

### ☐ Test Search
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{"tool": "search_files", "arguments": {"query": "test"}}'
```
- [ ] Returns search results
- [ ] Query executes successfully

### ☐ Test Create File
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "create_file",
    "arguments": {
      "name": "test-mcp.txt",
      "content": "Test from MCP",
      "mimeType": "text/plain"
    }
  }'
```
- [ ] File created successfully
- [ ] Receive file ID in response
- [ ] File visible in Google Drive

### ☐ Test Create Folder
```bash
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{"tool": "create_folder", "arguments": {"name": "MCP Test"}}'
```
- [ ] Folder created successfully
- [ ] Receive folder ID
- [ ] Folder visible in Google Drive

### ☐ Run Full Test Suite
- [ ] Execute `./test-api.sh`
- [ ] All tests pass
- [ ] No errors in output

## Production Readiness

### ☐ Security
- [ ] `.env` file not in version control
- [ ] `.tokens.json` not in version control
- [ ] Secrets stored securely
- [ ] OAuth redirect URI matches deployment URL
- [ ] CORS configured appropriately

### ☐ Reliability
- [ ] Health checks working
- [ ] Token refresh working
- [ ] Error handling tested
- [ ] Logs accessible

### ☐ Performance
- [ ] Server responds quickly (<1s)
- [ ] No memory leaks
- [ ] CPU usage reasonable
- [ ] Docker container stable

### ☐ Monitoring
- [ ] Logs being captured
- [ ] Health endpoint monitored
- [ ] Alert system configured (if applicable)

## Integration with Claude

### ☐ MCP Client Configuration
- [ ] Server accessible via HTTP
- [ ] Endpoint: `http://localhost:3000/mcp/execute`
- [ ] Authentication completed
- [ ] All tools available

### ☐ Test with Claude
- [ ] Claude can list files
- [ ] Claude can create files
- [ ] Claude can search files
- [ ] Claude can read file content
- [ ] All operations working

## Troubleshooting Completed

### If Server Won't Start
- [ ] Check port 3000 availability: `lsof -i :3000`
- [ ] Verify `.env` file exists
- [ ] Check for syntax errors in `.env`
- [ ] Review logs for error messages

### If Authentication Fails
- [ ] Verify Google Cloud credentials are correct
- [ ] Check redirect URI matches in Google Console and `.env`
- [ ] Ensure Drive API is enabled in Google Cloud
- [ ] Try deleting `.tokens.json` and re-authenticating

### If Docker Issues
- [ ] Check Docker daemon is running
- [ ] Verify docker-compose.yml syntax
- [ ] Review container logs: `docker-compose logs`
- [ ] Check volume mounts are correct

### If API Calls Fail
- [ ] Verify authentication status
- [ ] Check Google API quotas
- [ ] Review error messages in response
- [ ] Check network connectivity

## Post-Deployment

### ☐ Documentation
- [ ] Team knows how to access server
- [ ] OAuth credentials stored securely
- [ ] Deployment process documented
- [ ] Troubleshooting guide available

### ☐ Backup
- [ ] `.tokens.json` backup strategy in place
- [ ] Environment variables backed up securely
- [ ] Docker volumes backup configured (if needed)

### ☐ Monitoring Plan
- [ ] Know how to check server status
- [ ] Alert system configured
- [ ] Log rotation configured
- [ ] Regular health checks scheduled

---

## Quick Commands Reference

```bash
# Local
make install          # Install dependencies
make build           # Build TypeScript
make start           # Start server
make dev             # Development mode
make health          # Check health
make auth            # Get OAuth URL
make test            # Run tests

# Docker
make docker-build    # Build image
make docker-up       # Start container
make docker-down     # Stop container
make docker-logs     # View logs
make docker-restart  # Restart container
```

## Success Criteria

✅ Server running and accessible
✅ OAuth authentication completed
✅ Health check returns authenticated: true
✅ All test tools execute successfully
✅ Files can be created/read/updated in Google Drive
✅ No errors in logs
✅ Ready for production use or Claude integration

---

**Date Completed:** _______________
**Deployed By:** _______________
**Environment:** [ ] Development  [ ] Production
**Notes:** _______________________________________________
