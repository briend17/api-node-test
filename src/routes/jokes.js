const express = require('express');

const {
  getRandomJoke,
  createJoke,
  updateJoke,
  deleteJoke
} = require('../services/jokesService');
const { fetchChuckJoke, fetchDadJoke } = require('../services/externalJokes');

const router = express.Router();

const parsePositiveInt = (value) => {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

router.get('/', async (req, res, next) => {
  try {
    const joke = await getRandomJoke();
    if (!joke) {
      return res.status(404).json({ error: 'No jokes found' });
    }
    return res.json(joke);
  } catch (error) {
    return next(error);
  }
});

router.get('/:source', async (req, res) => {
  const source = req.params.source.toLowerCase();
  try {
    if (source === 'chuck') {
      const text = await fetchChuckJoke();
      return res.json({ source: 'chuck', text });
    }
    if (source === 'dad') {
      const text = await fetchDadJoke();
      return res.json({ source: 'dad', text });
    }

    return res.status(400).json({ error: 'Invalid joke source' });
  } catch (error) {
    return res.status(502).json({ error: 'Failed to fetch external joke' });
  }
});

router.post('/', async (req, res, next) => {
  const text = req.body && req.body.text;
  if (typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'Text is required' });
  }

  try {
    const created = await createJoke(text.trim());
    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
});

router.put('/:number', async (req, res, next) => {
  const id = parsePositiveInt(req.params.number);
  const text = req.body && req.body.text;

  if (!id) {
    return res.status(400).json({ error: 'Invalid joke number' });
  }
  if (typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'Text is required' });
  }

  try {
    const updated = await updateJoke(id, text.trim());
    if (!updated) {
      return res.status(404).json({ error: 'Joke not found' });
    }
    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:number', async (req, res, next) => {
  const id = parsePositiveInt(req.params.number);
  if (!id) {
    return res.status(400).json({ error: 'Invalid joke number' });
  }

  try {
    const deleted = await deleteJoke(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Joke not found' });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
