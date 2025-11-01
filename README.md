# Cosmic Garden 🌱

A mystical game where you cultivate seeds into powerful gods through careful nurturing and strategic choices.

## 🎮 About

Cosmic Garden is an innovative game that combines elements of cultivation, strategy, mysticism, and progression. Players plant mystical seeds, nurture them through various growth stages, and guide them to achieve godhood with unique abilities.

## 🚀 Quick Start

### Prerequisites

- Node.js (v18.0.0 or higher)
- Python (v3.8 or higher)
- Docker and Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/cosmic-garden/cosmic-garden.git
   cd cosmic-garden
   ```

2. **Set up the development environment**
   ```bash
   # Run the automated setup script
   python scripts/setup_dev.py
   
   # Or manually:
   npm install
   pip install -r requirements.txt
   pre-commit install
   ```

3. **Start the development environment**
   ```bash
   docker-compose up -d
   ```

4. **Verify everything is running**
   ```bash
   python scripts/dev_utils.py status
   ```

### Access Points

- **Main Application**: http://localhost:3847
- **Documentation**: http://localhost:3848
- **Redis**: localhost:3849
- **PostgreSQL**: localhost:3850

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run start            # Start production server

# Testing
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting

# Documentation
npm run docs:build       # Build documentation
npm run docs:serve       # Serve documentation locally

# Docker
npm run docker:build     # Build Docker images
npm run docker:up        # Start Docker services
npm run docker:down      # Stop Docker services
npm run docker:logs      # View Docker logs
```

### Development Utilities

The project includes Python utilities for common development tasks:

```bash
# Service management
python scripts/dev_utils.py start      # Start all services
python scripts/dev_utils.py stop       # Stop all services
python scripts/dev_utils.py restart    # Restart all services
python scripts/dev_utils.py status     # Show service status
python scripts/dev_utils.py logs       # Show logs

# Development tasks
python scripts/dev_utils.py test       # Run tests
python scripts/dev_utils.py lint       # Run linter
python scripts/dev_utils.py format     # Format code
python scripts/dev_utils.py typecheck  # Run type checking
python scripts/dev_utils.py docs:build # Build documentation
python scripts/dev_utils.py clean      # Clean up Docker resources
```

## 📚 Documentation

Comprehensive documentation is available at http://localhost:3848 when running locally, or visit our [GitHub Pages](https://cosmic-garden.github.io/cosmic-garden/).

### Documentation Structure

- **[Getting Started](docs/getting-started/)** - Installation and quick start guides
- **[Game Design](docs/game-design/)** - Core concepts and mechanics
- **[Development](docs/development/)** - Technical documentation and API reference
- **[Deployment](docs/deployment/)** - Production deployment guides

## 🏗️ Architecture

### Tech Stack

- **Backend**: Node.js with Express
- **Database**: PostgreSQL with Redis caching
- **Containerization**: Docker & Docker Compose
- **Documentation**: MkDocs with Material theme
- **Testing**: Jest for unit tests
- **Code Quality**: ESLint, Prettier, Ruff, ty, Pre-commit hooks
- **CI/CD**: GitHub Actions

### Project Structure

```
cosmic-garden/
├── src/                    # Main application code
├── docs/                   # Documentation source
├── tests/                  # Test files
├── scripts/                # Development scripts
├── .github/workflows/      # GitHub Actions
├── docker-compose.yml      # Docker services configuration
├── Dockerfile             # Application container
├── package.json           # Node.js dependencies
├── requirements.txt       # Python dependencies
└── mkdocs.yml            # Documentation configuration
```

### Unique Ports

To avoid conflicts with other services, Cosmic Garden uses non-standard ports:

- **Main Application**: 3847
- **Documentation**: 3848
- **Redis**: 3849
- **PostgreSQL**: 3850

## 🧪 Testing

The project uses Jest for testing with comprehensive coverage requirements:

- **Unit Tests**: Individual component testing
- **Integration Tests**: API endpoint testing
- **Coverage**: Minimum 80% coverage required

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

## 🔧 Code Quality

The project enforces high code quality standards:

- **ESLint**: JavaScript linting with custom rules
- **Prettier**: JavaScript/TypeScript code formatting
- **Ruff**: Python linting and formatting (replaces Black, isort, Flake8)
- **ty**: Python type checking (replaces MyPy)
- **Pre-commit Hooks**: Automated quality checks

## 🚀 Deployment

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Considerations

- Environment variables for configuration
- Health checks for all services
- Proper logging and monitoring
- Security headers and CORS configuration

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](docs/development/contributing.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Features

- **Cultivation System**: Nurture seeds through growth stages
- **God Evolution**: Transform seeds into powerful deities
- **Strategic Gameplay**: Make critical decisions affecting outcomes
- **Modern Architecture**: Built with best practices and scalability in mind
- **Comprehensive Documentation**: Detailed guides for developers and players
- **Docker Support**: Easy deployment and development setup

---

*Begin your cosmic journey today and discover what lies beyond the stars!* ✨
