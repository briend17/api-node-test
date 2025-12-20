const express = require('express');

const router = express.Router();

const parseInteger = (value) => {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }
  if (!/^-?\d+$/.test(value.trim())) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
};

const parseNumbersList = (value) => {
  if (typeof value !== 'string') {
    return null;
  }
  const parts = value.split(',').map((item) => item.trim()).filter(Boolean);
  if (parts.length === 0) {
    return null;
  }
  const numbers = [];
  for (const part of parts) {
    const parsed = parseInteger(part);
    if (parsed === null) {
      return null;
    }
    numbers.push(parsed);
  }
  return numbers;
};

const gcd = (a, b) => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
};

const lcmTwo = (a, b) => {
  if (a === 0 || b === 0) {
    return 0;
  }
  const divisor = gcd(a, b);
  const result = Math.abs((a / divisor) * b);
  return Number.isSafeInteger(result) ? result : null;
};

router.get('/lcm', (req, res) => {
  const numbers = parseNumbersList(req.query.numbers);
  if (!numbers) {
    return res.status(400).json({ error: 'numbers must be a comma-separated list of integers' });
  }

  let result = numbers[0];
  for (let i = 1; i < numbers.length; i += 1) {
    result = lcmTwo(result, numbers[i]);
    if (result === null) {
      return res.status(400).json({ error: 'numbers produce overflow' });
    }
  }

  return res.json({ result });
});

router.get('/next', (req, res) => {
  const number = parseInteger(req.query.number);
  if (number === null) {
    return res.status(400).json({ error: 'number must be an integer' });
  }

  return res.json({ result: number + 1 });
});

module.exports = router;
