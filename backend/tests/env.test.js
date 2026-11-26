const test = require('node:test');
const assert = require('node:assert/strict');
const loadConfig = require('../config/env');

const developmentEnv = {
  MONGO_URI: 'mongodb+srv://example.test/placement',
  JWT_SECRET: 'development-secret',
  NODE_ENV: 'development',
};

test('requires database and token secrets without exposing their values', () => {
  assert.throws(() => loadConfig({ ...developmentEnv, MONGO_URI: '' }), /MONGO_URI/);
  assert.throws(() => loadConfig({ ...developmentEnv, JWT_SECRET: ' ' }), /JWT_SECRET/);
});

test('defaults the local frontend origin and accepts a valid port in development', () => {
  assert.deepEqual(loadConfig({ ...developmentEnv, PORT: '5050' }), {
    port: 5050,
    frontendOrigins: ['http://localhost:5173'],
  });
});

test('allows an explicit list of exact frontend origins', () => {
  assert.deepEqual(loadConfig({
    ...developmentEnv,
    FRONTEND_URL: 'http://localhost:5173, http://localhost:5174',
  }), {
    port: 5000,
    frontendOrigins: ['http://localhost:5173', 'http://localhost:5174'],
  });
});

test('normalizes a production frontend URL to its HTTPS origin', () => {
  assert.deepEqual(loadConfig({
    ...developmentEnv,
    NODE_ENV: 'production',
    JWT_SECRET: 'a'.repeat(32),
    FRONTEND_URL: 'https://portal.example.com/',
    PORT: '8080',
  }), {
    port: 8080,
    frontendOrigins: ['https://portal.example.com'],
  });
});

test('rejects weak production secrets, missing frontend origins, and insecure origins', () => {
  const productionEnv = {
    ...developmentEnv,
    NODE_ENV: 'production',
    JWT_SECRET: 'short',
    FRONTEND_URL: 'https://portal.example.com',
  };

  assert.throws(() => loadConfig(productionEnv), /at least 32 bytes/);
  assert.throws(() => loadConfig({
    ...productionEnv,
    JWT_SECRET: 'a'.repeat(32),
    FRONTEND_URL: '',
  }), /FRONTEND_URL must be set/);
  assert.throws(() => loadConfig({
    ...productionEnv,
    JWT_SECRET: 'a'.repeat(32),
    FRONTEND_URL: 'http://portal.example.com',
  }), /must use HTTPS/);
  assert.throws(() => loadConfig({
    ...productionEnv,
    JWT_SECRET: 'a'.repeat(32),
    FRONTEND_URL: 'https://portal.example.com, http://localhost:5173',
  }), /Every FRONTEND_URL entry must use HTTPS/);
});

test('rejects frontend paths and invalid ports', () => {
  assert.throws(() => loadConfig({ ...developmentEnv, FRONTEND_URL: 'https://portal.example.com/app' }), /without a path/);
  assert.throws(() => loadConfig({ ...developmentEnv, PORT: '70000' }), /PORT must be an integer/);
});
