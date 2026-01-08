#!/bin/bash

# Test script for Google Drive MCP Server
# This script helps you test the server with your AffinityBots tokens

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

SERVER_URL="http://localhost:3002"

echo -e "${YELLOW}Google Drive MCP Server Test Script${NC}\n"

# Test 1: Health Check
echo -e "${GREEN}Test 1: Health Check${NC}"
HEALTH=$(curl -s "$SERVER_URL/health")
echo "$HEALTH" | jq '.'
echo ""

# Test 2: List Tools
echo -e "${GREEN}Test 2: List Available Tools${NC}"
TOOLS=$(curl -s "$SERVER_URL/mcp/tools")
echo "$TOOLS" | jq '.'
echo ""

# Test 3: Execute with tokens (requires user to provide tokens)
echo -e "${GREEN}Test 3: Execute Tool (requires tokens)${NC}"
echo -e "${YELLOW}To test with real tokens, run:${NC}\n"

cat << 'EOF'
curl -X POST http://localhost:3002/mcp/execute \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "list_files",
    "arguments": {
      "pageSize": 5
    },
    "tokens": {
      "access_token": "YOUR_ACCESS_TOKEN",
      "refresh_token": "YOUR_REFRESH_TOKEN"
    }
  }' | jq '.'
EOF

echo ""
echo -e "${YELLOW}Replace YOUR_ACCESS_TOKEN and YOUR_REFRESH_TOKEN with real tokens from AffinityBots${NC}"
echo ""

# Test 4: Test error handling (no tokens)
echo -e "${GREEN}Test 4: Error Handling (no tokens)${NC}"
ERROR_TEST=$(curl -s -X POST "$SERVER_URL/mcp/execute" \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "list_files",
    "arguments": {
      "pageSize": 5
    }
  }')
echo "$ERROR_TEST" | jq '.'
echo ""

echo -e "${GREEN}✓ All tests complete!${NC}"

