# Installation

This guide will help you set up the Cosmic Garden development environment on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **Python** (v3.8 or higher)
- **Docker** and **Docker Compose**
- **Git**

## Quick Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/cosmic-garden/cosmic-garden.git
   cd cosmic-garden
   ```

2. **Install dependencies**
   ```bash
   # Install Node.js dependencies
   npm install
   
   # Install Python dependencies
   pip install -r requirements.txt
   ```

3. **Set up pre-commit hooks**
   ```bash
   pre-commit install
   ```

4. **Start the development environment**
   ```bash
   # Build and start all services
   docker-compose up -d
   
   # Or start individual services
   npm run docker:up
   ```

## Verification

Once everything is running, you can verify the installation:

- **Main Application**: http://localhost:3847
- **Documentation**: http://localhost:3848
- **Redis**: localhost:3849
- **PostgreSQL**: localhost:3850

## Development Commands

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run linting
npm run lint

# Format code
npm run format

# Build documentation
npm run docs:build

# Serve documentation locally
npm run docs:serve
```

## Troubleshooting

### Port Conflicts
If you encounter port conflicts, check that ports 3847-3850 are available:
```bash
# Check if ports are in use
lsof -i :3847
lsof -i :3848
lsof -i :3849
lsof -i :3850
```

### Docker Issues
If Docker containers fail to start:
```bash
# Rebuild containers
docker-compose build --no-cache

# Check container logs
docker-compose logs cosmic-garden
```

### Permission Issues
On Linux/macOS, you might need to fix permissions:
```bash
# Fix Docker permissions
sudo chown -R $USER:$USER .
```

## Next Steps

Once installation is complete, check out the [Quick Start Guide](quick-start.md) to begin developing!
