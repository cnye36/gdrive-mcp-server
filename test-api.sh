#!/bin/bash

# Google Drive MCP Server - Test Script
# This script demonstrates how to interact with the MCP server

BASE_URL="http://localhost:3000"

echo "=================================="
echo "Google Drive MCP Server Test Suite"
echo "=================================="
echo ""

# Function to make API calls
call_tool() {
  local tool_name=$1
  local args=$2
  
  echo "Testing: $tool_name"
  echo "---"
  
  curl -s -X POST "$BASE_URL/mcp/execute" \
    -H "Content-Type: application/json" \
    -d "{
      \"tool\": \"$tool_name\",
      \"arguments\": $args
    }" | jq '.'
  
  echo ""
  echo ""
}

# Check health
echo "1. Health Check"
echo "---"
curl -s "$BASE_URL/health" | jq '.'
echo ""
echo ""

# List available tools
echo "2. Available Tools"
echo "---"
curl -s "$BASE_URL/mcp/tools" | jq '.'
echo ""
echo ""

# Test list files
echo "3. List Files"
call_tool "list_files" '{"pageSize": 5}'

# Test search
echo "4. Search Files"
call_tool "search_files" '{"query": "document", "pageSize": 3}'

# Test create file
echo "5. Create File"
call_tool "create_file" '{
  "name": "test-file.txt",
  "content": "This is a test file created by the MCP server",
  "mimeType": "text/plain"
}'

# Test create folder
echo "6. Create Folder"
call_tool "create_folder" '{"name": "MCP Test Folder"}'

echo "=================================="
echo "Test suite completed!"
echo "=================================="
