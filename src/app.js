const express = require('express');

const jokesRouter = require('./routes/jokes');
const mathRouter = require('./routes/math');

const app = express();

app.use(express.json());

app.use('/jokes', jokesRouter);
app.use('/math', mathRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
