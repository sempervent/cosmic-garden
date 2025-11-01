# Quick Start

Get up and running with Cosmic Garden development in just a few minutes!

## First Steps

1. **Start the development environment**
   ```bash
   docker-compose up -d
   ```

2. **Verify services are running**
   ```bash
   docker-compose ps
   ```

3. **Check the application**
   - Open http://localhost:3847 in your browser
   - You should see the Cosmic Garden welcome page

## Project Structure

```
cosmic-garden/
├── src/                    # Main application code
├── docs/                   # Documentation
├── tests/                  # Test files
├── scripts/                # Development scripts
├── docker-compose.yml      # Docker services
├── Dockerfile             # Application container
└── package.json           # Node.js dependencies
```

## Your First Change

Let's make a simple change to see the development workflow:

1. **Edit the main application file**
   ```bash
   # Create the main entry point
   echo 'console.log("Welcome to Cosmic Garden! 🌱");' > src/index.js
   ```

2. **The change will be automatically reflected** since we're using volume mounting

3. **Check the logs**
   ```bash
   docker-compose logs -f cosmic-garden
   ```

## Development Workflow

### Making Changes
1. Edit files in the `src/` directory
2. Changes are automatically reflected in the running container
3. Check logs with `docker-compose logs -f cosmic-garden`

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Code Quality
```bash
# Check code style
npm run lint

# Fix code style issues
npm run lint:fix

# Format code
npm run format
```

### Documentation
```bash
# Build documentation
npm run docs:build

# Serve documentation locally
npm run docs:serve
```

## Database Access

The application uses PostgreSQL for data storage:

```bash
# Connect to the database
docker-compose exec postgres psql -U cosmic -d cosmic_garden

# Or use a GUI tool
# Host: localhost
# Port: 3850
# Database: cosmic_garden
# Username: cosmic
# Password: cosmic_secret_password
```

## Redis Access

For caching and session storage:

```bash
# Connect to Redis CLI
docker-compose exec redis redis-cli

# Or use a GUI tool
# Host: localhost
# Port: 3849
```

## Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

## Next Steps

Now that you're set up, explore:
- [Game Design Concepts](game-design/core-concepts.md)
- [API Reference](development/api-reference.md)
- [Contributing Guidelines](development/contributing.md)

Happy coding! 🚀
