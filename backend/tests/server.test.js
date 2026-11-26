const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../server');

test('health reports database readiness and CORS allows only configured origins', async (t) => {
  const app = createApp({
    frontendOrigins: ['http://localhost:5173', 'http://localhost:5174'],
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const healthResponse = await fetch(`${baseUrl}/api/health`);
  const health = await healthResponse.json();
  assert.equal(healthResponse.status, 503);
  assert.equal(health.success, false);
  assert.equal(health.database, 'disconnected');

  const allowedResponse = await fetch(`${baseUrl}/api/health`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'GET',
    },
  });
  assert.equal(allowedResponse.headers.get('access-control-allow-origin'), 'http://localhost:5173');

  const deniedResponse = await fetch(`${baseUrl}/api/health`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5175',
      'Access-Control-Request-Method': 'GET',
    },
  });
  assert.equal(deniedResponse.headers.get('access-control-allow-origin'), null);
});
