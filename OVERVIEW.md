# 📦 Google Drive MCP Server - Complete Package

> A production-ready HTTP MCP server for Google Drive with OAuth authentication, comprehensive read/write operations, and Docker deployment.

## 🎯 What You Got

A fully functional, production-ready Google Drive MCP server that includes:

- ✅ **12 MCP Tools** for complete Google Drive operations
- ✅ **OAuth 2.0 Security** with automatic token management
- ✅ **Docker Support** with compose file for one-command deployment
- ✅ **TypeScript** implementation with full type safety
- ✅ **Comprehensive Documentation** including setup guides and examples
- ✅ **Testing Suite** with automated test scripts
- ✅ **Express HTTP Server** with REST endpoints

## 📁 Project Structure

```
google-drive-mcp/
│
├── 📄 Core Application Files
│   ├── src/
│   │   ├── index.ts                    # Express HTTP server + OAuth
│   │   ├── google-drive-client.ts      # Google Drive API wrapper
│   │   └── mcp-server.ts               # MCP server with 12 tools
│   │
│   ├── package.json                     # Dependencies (pnpm ready)
│   └── tsconfig.json                    # TypeScript configuration
│
├── 🐳 Docker Files
│   ├── Dockerfile                       # Production container image
│   ├── docker-compose.yml               # One-command deployment
│   └── .dockerignore                    # Build optimization
│
├── ⚙️ Configuration
│   ├── .env.example                     # Environment template
│   └── .gitignore                       # Git exclusions
│
├── 🛠️ Utilities
│   ├── Makefile                         # Convenient commands
│   └── test-api.sh                      # Automated API tests
│
└── 📚 Documentation
    ├── README.md                        # Complete documentation
    ├── QUICKSTART.md                    # 5-minute setup guide
    ├── SUMMARY.md                       # Project overview
    ├── ARCHITECTURE.md                  # System architecture
    └── CHECKLIST.md                     # Deployment checklist
```

## 🚀 Quick Start (3 Commands)

```bash
# 1. Configure your credentials
cp .env.example .env
# Edit .env with your Google OAuth credentials

# 2. Start with Docker
docker-compose up -d

# 3. Authenticate
curl http://localhost:3000/oauth/url
# Open the returned URL and authorize
```

That's it! You're ready to use all 12 tools.

## 🔧 Available Tools

### Read Operations (5 tools)
1. **list_files** - List files with optional filtering
2. **get_file** - Get detailed file metadata
3. **download_file** - Download file content (supports Google Docs export)
4. **search_files** - Search files by name
5. **get_permissions** - View file sharing permissions

### Write Operations (7 tools)
6. **create_file** - Create new files with content
7. **update_file** - Update existing file content
8. **delete_file** - Delete files permanently
9. **create_folder** - Create new folders
10. **copy_file** - Duplicate files
11. **move_file** - Move files between folders
12. **share_file** - Share files with other users

## 💻 Technology Stack

- **Language:** TypeScript (ES2022)
- **Runtime:** Node.js 20 (Alpine Linux in Docker)
- **Web Framework:** Express.js 4.x
- **MCP SDK:** @modelcontextprotocol/sdk v1.0.4
- **Google APIs:** googleapis v128
- **Package Manager:** pnpm (as you requested!)
- **Container:** Docker with Docker Compose

## 📖 Documentation Guide

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **README.md** | Complete reference with all features and API docs | When you need detailed information |
| **QUICKSTART.md** | Get running in 5 minutes | When you're setting up for the first time |
| **SUMMARY.md** | High-level overview of what's included | When you want to understand the project |
| **ARCHITECTURE.md** | System design and data flow | When you need to understand how it works |
| **CHECKLIST.md** | Step-by-step deployment verification | When deploying to ensure nothing is missed |

## 🎯 Use Cases

### As an MCP Server for Claude
```typescript
// Claude can now:
- List your Google Drive files
- Search for documents
- Read file contents
- Create new documents
- Update existing files
- Organize files and folders
- Share files with others
```

### As a REST API
```bash
# Any HTTP client can interact with Google Drive
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{"tool": "list_files", "arguments": {"pageSize": 10}}'
```

### As a Standalone Service
```yaml
# Deploy as a microservice in your infrastructure
# Connect multiple clients to a single instance
# Centralized Google Drive access with OAuth
```

## 🔐 Security Features

- ✅ OAuth 2.0 authentication flow
- ✅ Secure token storage and automatic refresh
- ✅ Environment-based configuration (no hardcoded secrets)
- ✅ CORS configuration
- ✅ Request validation
- ✅ Error sanitization

## 📊 Example API Call

```bash
# Create a document
curl -X POST http://localhost:3000/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "create_file",
    "arguments": {
      "name": "Meeting Notes.txt",
      "content": "# Team Meeting\n\nDate: 2025-10-21\n\nAgenda:\n1. Project updates\n2. Q4 planning",
      "mimeType": "text/plain"
    }
  }'

# Response
{
  "content": [{
    "type": "text",
    "text": "File created successfully: {...}"
  }]
}
```

## 🎨 Key Features

### Production Ready
- Health checks for monitoring
- Docker containerization
- Automatic token refresh
- Comprehensive error handling
- Logging and debugging support

### Developer Friendly
- TypeScript with full type safety
- Clean, modular architecture
- Well-documented code
- Easy to extend with new tools
- pnpm for fast installs

### Comprehensive
- All major Google Drive operations
- Multiple export formats for Google Docs
- Folder management
- Permission management
- Search functionality

## 📝 What You Need

1. **Google Cloud Account** (free tier works)
2. **OAuth 2.0 Credentials** from Google Cloud Console
3. **Docker** (or Node.js 20+ and pnpm for local dev)

That's all! Full setup instructions are in QUICKSTART.md.

## 🔄 Development Workflow

```bash
# Local development
pnpm install         # Install dependencies
pnpm run dev        # Run with hot reload
pnpm run build      # Build TypeScript
pnpm start          # Run production build

# Docker development
make docker-build   # Build container
make docker-up      # Start container
make docker-logs    # View logs
make test           # Run test suite
```

## 🎓 Learning Resources

- **Start Here:** QUICKSTART.md → Get running in 5 minutes
- **Learn More:** README.md → Full API reference
- **Understand It:** ARCHITECTURE.md → System design
- **Deploy It:** CHECKLIST.md → Verification steps

## 📞 Support

Everything you need is in the documentation:

1. **Setup Issues?** → See QUICKSTART.md
2. **API Questions?** → See README.md (Tool Reference section)
3. **Architecture?** → See ARCHITECTURE.md
4. **Deployment?** → See CHECKLIST.md

## ✨ Next Steps

1. **Setup** your Google OAuth credentials
2. **Configure** your .env file
3. **Deploy** using Docker or local Node.js
4. **Authenticate** via OAuth flow
5. **Start using** all 12 tools!

## 🎉 You're All Set!

This is a complete, production-ready package. Everything is configured and ready to deploy. Just add your Google credentials and you're good to go!

### Maintenance

- Dependencies are production versions
- No experimental features
- Regular security updates available
- Well-tested patterns throughout

### Extension

The codebase is designed to be extended:
- Add new MCP tools in `mcp-server.ts`
- Add new Drive operations in `google-drive-client.ts`
- Add new HTTP endpoints in `index.ts`
- Add new middleware as needed

---

**Built with:** TypeScript + Express + MCP Framework + Google APIs
**Deployment:** Docker Compose (one command!)
**Package Manager:** pnpm (as requested!)
**Status:** ✅ Production Ready

Happy coding! 🚀
