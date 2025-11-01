#!/usr/bin/env python3
"""
Development utilities for Cosmic Garden.
This module provides various utility functions for development tasks.
"""

import os
import sys
import json
import subprocess
import time
from pathlib import Path
from typing import Dict, List, Optional


class DevUtils:
    """Development utilities for Cosmic Garden."""
    
    def __init__(self):
        self.project_root = Path(__file__).parent.parent
        self.ports = {
            'app': 3847,
            'docs': 3848,
            'redis': 3849,
            'postgres': 3850
        }
    
    def check_services(self) -> Dict[str, bool]:
        """Check if all services are running."""
        import socket
        
        status = {}
        for service, port in self.ports.items():
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.settimeout(1)
                result = sock.connect_ex(('localhost', port))
                sock.close()
                status[service] = result == 0
            except Exception:
                status[service] = False
        
        return status
    
    def start_services(self) -> bool:
        """Start all Docker services."""
        print("🐳 Starting Docker services...")
        try:
            subprocess.run(
                ["docker-compose", "up", "-d"],
                cwd=self.project_root,
                check=True
            )
            print("✅ Services started successfully")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to start services: {e}")
            return False
    
    def stop_services(self) -> bool:
        """Stop all Docker services."""
        print("🛑 Stopping Docker services...")
        try:
            subprocess.run(
                ["docker-compose", "down"],
                cwd=self.project_root,
                check=True
            )
            print("✅ Services stopped successfully")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to stop services: {e}")
            return False
    
    def restart_services(self) -> bool:
        """Restart all Docker services."""
        print("🔄 Restarting Docker services...")
        if self.stop_services():
            time.sleep(2)
            return self.start_services()
        return False
    
    def show_logs(self, service: Optional[str] = None) -> None:
        """Show logs for services."""
        cmd = ["docker-compose", "logs", "-f"]
        if service:
            cmd.append(service)
        
        try:
            subprocess.run(cmd, cwd=self.project_root)
        except KeyboardInterrupt:
            print("\n📋 Log viewing stopped")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to show logs: {e}")
    
    def run_tests(self, watch: bool = False) -> bool:
        """Run tests."""
        cmd = ["npm", "test"]
        if watch:
            cmd = ["npm", "run", "test:watch"]
        
        print(f"🧪 Running tests{' in watch mode' if watch else ''}...")
        try:
            subprocess.run(cmd, cwd=self.project_root, check=True)
            print("✅ Tests passed")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Tests failed: {e}")
            return False
    
    def lint_code(self) -> bool:
        """Run linting on the codebase."""
        print("🔍 Running linter...")
        try:
            # Run JavaScript linting
            subprocess.run(["npm", "run", "lint"], cwd=self.project_root, check=True)
            
            # Run Python linting with Ruff
            subprocess.run(["ruff", "check", "."], cwd=self.project_root, check=True)
            
            print("✅ Linting passed")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Linting failed: {e}")
            return False
    
    def format_code(self) -> bool:
        """Format code using Prettier and Ruff."""
        print("🎨 Formatting code...")
        try:
            # Format JavaScript/TypeScript with Prettier
            subprocess.run(["npm", "run", "format"], cwd=self.project_root, check=True)
            
            # Format Python with Ruff
            subprocess.run(["ruff", "format", "."], cwd=self.project_root, check=True)
            
            print("✅ Code formatted")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Formatting failed: {e}")
            return False
    
    def type_check(self) -> bool:
        """Run type checking with ty."""
        print("🔍 Running type checking...")
        try:
            subprocess.run(["ty", "check"], cwd=self.project_root, check=True)
            print("✅ Type checking passed")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Type checking failed: {e}")
            return False
    
    def build_docs(self) -> bool:
        """Build documentation."""
        print("📚 Building documentation...")
        try:
            subprocess.run(["npm", "run", "docs:build"], cwd=self.project_root, check=True)
            print("✅ Documentation built")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Documentation build failed: {e}")
            return False
    
    def serve_docs(self) -> None:
        """Serve documentation locally."""
        print("📖 Serving documentation at http://localhost:3848...")
        try:
            subprocess.run(["npm", "run", "docs:serve"], cwd=self.project_root)
        except KeyboardInterrupt:
            print("\n📚 Documentation server stopped")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to serve documentation: {e}")
    
    def clean_docker(self) -> bool:
        """Clean up Docker resources."""
        print("🧹 Cleaning up Docker resources...")
        try:
            # Stop and remove containers
            subprocess.run(["docker-compose", "down", "-v"], cwd=self.project_root, check=True)
            
            # Remove unused images
            subprocess.run(["docker", "image", "prune", "-f"], check=True)
            
            # Remove unused volumes
            subprocess.run(["docker", "volume", "prune", "-f"], check=True)
            
            print("✅ Docker cleanup completed")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Docker cleanup failed: {e}")
            return False
    
    def show_status(self) -> None:
        """Show current status of all services."""
        print("📊 Cosmic Garden Development Status")
        print("=" * 40)
        
        status = self.check_services()
        for service, is_running in status.items():
            status_icon = "✅" if is_running else "❌"
            port = self.ports[service]
            print(f"{status_icon} {service.capitalize()}: localhost:{port}")
        
        print("\n🔗 Quick Links:")
        if status['app']:
            print(f"   Application: http://localhost:{self.ports['app']}")
        if status['docs']:
            print(f"   Documentation: http://localhost:{self.ports['docs']}")
        
        print("\n📋 Docker Status:")
        try:
            subprocess.run(["docker-compose", "ps"], cwd=self.project_root)
        except subprocess.CalledProcessError:
            print("❌ Failed to get Docker status")


def main():
    """Main CLI interface."""
    if len(sys.argv) < 2:
        print("Usage: python scripts/dev_utils.py <command>")
        print("\nAvailable commands:")
        print("  start       - Start all services")
        print("  stop        - Stop all services")
        print("  restart     - Restart all services")
        print("  status      - Show service status")
        print("  logs        - Show logs (optionally specify service)")
        print("  test        - Run tests")
        print("  test:watch  - Run tests in watch mode")
        print("  lint        - Run linter")
        print("  format      - Format code")
        print("  typecheck   - Run type checking")
        print("  docs:build  - Build documentation")
        print("  docs:serve  - Serve documentation")
        print("  clean       - Clean up Docker resources")
        return
    
    utils = DevUtils()
    command = sys.argv[1]
    
    if command == "start":
        utils.start_services()
    elif command == "stop":
        utils.stop_services()
    elif command == "restart":
        utils.restart_services()
    elif command == "status":
        utils.show_status()
    elif command == "logs":
        service = sys.argv[2] if len(sys.argv) > 2 else None
        utils.show_logs(service)
    elif command == "test":
        utils.run_tests()
    elif command == "test:watch":
        utils.run_tests(watch=True)
    elif command == "lint":
        utils.lint_code()
    elif command == "format":
        utils.format_code()
    elif command == "typecheck":
        utils.type_check()
    elif command == "docs:build":
        utils.build_docs()
    elif command == "docs:serve":
        utils.serve_docs()
    elif command == "clean":
        utils.clean_docker()
    else:
        print(f"❌ Unknown command: {command}")


if __name__ == "__main__":
    main()
