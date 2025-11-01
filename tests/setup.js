// Test setup file for Cosmic Garden
// This file is run before each test file

// Set test environment
process.env.NODE_ENV = 'test';

// Increase timeout for integration tests
jest.setTimeout(10000);

// Global test utilities
global.testUtils = {
  // Helper to create test data
  createTestUser: () => ({
    id: 'test-user-123',
    name: 'Test User',
    email: 'test@example.com',
    createdAt: new Date().toISOString(),
  }),
  
  // Helper to create test seed
  createTestSeed: () => ({
    id: 'test-seed-123',
    name: 'Cosmic Seed',
    type: 'mystical',
    stage: 'germination',
    createdAt: new Date().toISOString(),
  }),
  
  // Helper to wait for async operations
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
};

// Mock console methods in tests to reduce noise
const originalConsole = console;
global.console = {
  ...originalConsole,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});
