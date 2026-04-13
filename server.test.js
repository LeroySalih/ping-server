import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from './server.js';

before(() => new Promise((resolve) => server.listen(8080, resolve)));
after(() => new Promise((resolve) => server.close(resolve)));

// Helper: make a GET request and return { statusCode, body }
function get(path) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: 'localhost', port: 8080, path }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          reject(new Error(`Failed to parse response body as JSON: ${raw}`));
        }
      });
    });
    req.on('error', reject);
  });
}

test('GET /ping returns 200 with PONG body', async () => {
  const { statusCode, body } = await get('/ping');
  assert.equal(statusCode, 200);
  assert.deepEqual(body, { status: 200, msg: 'PONG' });
});

test('GET /unknown returns 404', async () => {
  const { statusCode, body } = await get('/unknown');
  assert.equal(statusCode, 404);
  assert.deepEqual(body, { status: 404, msg: 'Not Found' });
});
