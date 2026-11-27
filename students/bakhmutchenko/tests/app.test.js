const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health повертає status ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.strictEqual(res.status, 200);
  const body = await res.json();
  assert.strictEqual(body.status, 'ok');
});

test('GET /api/quotes/random повертає пораду з текстом і автором', async () => {
  const res = await fetch(`${baseUrl}/api/quotes/random`);
  assert.strictEqual(res.status, 200);
  const quote = await res.json();
  assert.ok(quote.text.length > 0);
  assert.ok(quote.author.length > 0);
});

test('POST /api/quotes додає нову пораду', async () => {
  const res = await fetch(`${baseUrl}/api/quotes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Тестова порада', author: 'Тест' }),
  });
  assert.strictEqual(res.status, 201);

  const all = await (await fetch(`${baseUrl}/api/quotes`)).json();
  assert.ok(all.some((q) => q.text === 'Тестова порада'));
});

test('POST /api/quotes без тексту повертає 400', async () => {
  const res = await fetch(`${baseUrl}/api/quotes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Без тексту' }),
  });
  assert.strictEqual(res.status, 400);
});

test('GET / віддає HTML-сторінку', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.strictEqual(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
});
