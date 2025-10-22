.PHONY: help install build start dev docker-build docker-up docker-down docker-logs test clean

help: ## Show this help message
	@echo "Usage: make [target]"
	@echo ""
	@echo "Available targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-20s %s\n", $$1, $$2}'

install: ## Install dependencies
	pnpm install

build: ## Build TypeScript code
	pnpm run build

start: build ## Build and start the server
	pnpm start

dev: ## Run in development mode with hot reload
	pnpm run dev

docker-build: ## Build Docker image
	docker-compose build

docker-up: ## Start Docker container
	docker-compose up -d
	@echo "Server started at http://localhost:3000"
	@echo "Check health at http://localhost:3000/health"

docker-down: ## Stop Docker container
	docker-compose down

docker-logs: ## View Docker logs
	docker-compose logs -f

docker-restart: docker-down docker-up ## Restart Docker container

test: ## Run API tests
	./test-api.sh

clean: ## Clean build files
	rm -rf dist node_modules

auth: ## Get OAuth authentication URL
	@echo "Visit this URL to authenticate:"
	@curl -s http://localhost:3000/oauth/url | jq -r '.authUrl'

health: ## Check server health
	@curl -s http://localhost:3000/health | jq '.'
