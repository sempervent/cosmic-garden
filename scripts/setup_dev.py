#!/usr/bin/env python3
"""
Development environment setup script for Cosmic Garden.
This script helps set up the development environment with proper configurations.
"""

import os
import sys
import subprocess
import json
from pathlib import Path


def run_command(command, description):
    """Run a command and handle errors."""
    print(f"🔄 {description}...")
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {description} completed successfully")
        return result.stdout
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed: {e.stderr}")
        return None


def check_docker():
    """Check if Docker is running."""
    print("🐳 Checking Docker...")
    try:
        subprocess.run(["docker", "--version"], check=True, capture_output=True)
        subprocess.run(["docker-compose", "--version"], check=True, capture_output=True)
        print("✅ Docker is available")
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ Docker is not available. Please install Docker and Docker Compose.")
        return False


def check_ports():
    """Check if required ports are available."""
    import socket
    
    ports = [3847, 3848, 3849, 3850]
    available_ports = []
    
    for port in ports:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        try:
            sock.bind(('localhost', port))
            available_ports.append(port)
            print(f"✅ Port {port} is available")
        except OSError:
            print(f"❌ Port {port} is already in use")
        finally:
            sock.close()
    
    return len(available_ports) == len(ports)


def setup_environment():
    """Set up the development environment."""
    print("🌱 Setting up Cosmic Garden development environment...")
    
    # Check prerequisites
    if not check_docker():
        return False
    
    if not check_ports():
        print("⚠️  Some required ports are in use. Please free them up or modify docker-compose.yml")
        return False
    
    # Install Node.js dependencies
    if not run_command("npm install", "Installing Node.js dependencies"):
        return False
    
    # Install Python dependencies
    if not run_command("pip install -r requirements.txt", "Installing Python dependencies"):
        return False
    
    # Verify Ruff installation
    if not run_command("ruff --version", "Verifying Ruff installation"):
        print("⚠️  Ruff installation verification failed")
    
    # Verify ty installation
    if not run_command("ty --version", "Verifying ty installation"):
        print("⚠️  ty installation verification failed")
    
    # Set up pre-commit hooks
    if not run_command("pre-commit install", "Setting up pre-commit hooks"):
        return False
    
    # Create necessary directories
    directories = ["src", "tests", "logs", "data"]
    for directory in directories:
        Path(directory).mkdir(exist_ok=True)
        print(f"✅ Created directory: {directory}")
    
    # Create basic source files
    create_basic_files()
    
    print("\n🎉 Development environment setup complete!")
    print("\nNext steps:")
    print("1. Start the development environment: docker-compose up -d")
    print("2. Check the application: http://localhost:3847")
    print("3. View documentation: http://localhost:3848")
    print("4. Run tests: npm test")
    
    return True


def create_basic_files():
    """Create basic source files if they don't exist."""
    # Create basic index.js
    index_js = """const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Cosmic Garden! 🌱',
    version: '0.1.0',
    status: 'running'
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌱 Cosmic Garden server running on port ${PORT}`);
});

module.exports = app;
"""
    
    if not Path("src/index.js").exists():
        with open("src/index.js", "w") as f:
            f.write(index_js)
        print("✅ Created src/index.js")
    
    # Create healthcheck.js
    healthcheck_js = """const http = require('http');

const options = {
  hostname: 'localhost',
  port: process.env.PORT || 3000,
  path: '/health',
  method: 'GET',
  timeout: 2000
};

const req = http.request(options, (res) => {
  if (res.statusCode === 200) {
    process.exit(0);
  } else {
    process.exit(1);
  }
});

req.on('error', () => {
  process.exit(1);
});

req.on('timeout', () => {
  req.destroy();
  process.exit(1);
});

req.end();
"""
    
    if not Path("healthcheck.js").exists():
        with open("healthcheck.js", "w") as f:
            f.write(healthcheck_js)
        print("✅ Created healthcheck.js")
    
    # Create basic test file
    test_js = """const request = require('supertest');
const app = require('../src/index');

describe('Cosmic Garden API', () => {
  test('GET / should return welcome message', async () => {
    const response = await request(app)
      .get('/')
      .expect(200);
    
    expect(response.body.message).toContain('Welcome to Cosmic Garden');
  });
  
  test('GET /health should return health status', async () => {
    const response = await request(app)
      .get('/health')
      .expect(200);
    
    expect(response.body.status).toBe('healthy');
  });
});
"""
    
    if not Path("tests/app.test.js").exists():
        with open("tests/app.test.js", "w") as f:
            f.write(test_js)
        print("✅ Created tests/app.test.js")


if __name__ == "__main__":
    success = setup_environment()
    sys.exit(0 if success else 1)
