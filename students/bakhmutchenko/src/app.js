const path = require('path');
const express = require('express');
const { createQuoteStore } = require('./quotes');

function createApp(store = createQuoteStore()) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // Перевірка стану сервісу (для моніторингу й CI/CD)
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: process.env.APP_VERSION || 'dev' });
  });

  // Усі поради
  app.get('/api/quotes', (req, res) => {
    res.json(store.all());
  });

  // Випадкова порада дня
  app.get('/api/quotes/random', (req, res) => {
    res.json(store.random());
  });

  // Додати власну пораду
  app.post('/api/quotes', (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const author = typeof req.body?.author === 'string' ? req.body.author.trim() : '';

    if (!text) {
      return res.status(400).json({ error: 'Поле "text" є обов\'язковим' });
    }
    if (text.length > 280) {
      return res.status(400).json({ error: 'Порада має бути не довшою за 280 символів' });
    }

    res.status(201).json(store.add(text, author));
  });

  return app;
}

module.exports = { createApp };
