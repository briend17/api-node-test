const { query } = require('../db');

const getRandomJoke = async () => {
  const result = await query('SELECT id, text FROM jokes ORDER BY RANDOM() LIMIT 1');
  return result.rows[0] || null;
};

const createJoke = async (text) => {
  const result = await query(
    'INSERT INTO jokes (text) VALUES ($1) RETURNING id, text',
    [text]
  );
  return result.rows[0];
};

const updateJoke = async (id, text) => {
  const result = await query(
    'UPDATE jokes SET text = $2 WHERE id = $1 RETURNING id, text',
    [id, text]
  );
  return result.rows[0] || null;
};

const deleteJoke = async (id) => {
  const result = await query('DELETE FROM jokes WHERE id = $1 RETURNING id', [id]);
  return result.rowCount > 0;
};

module.exports = {
  getRandomJoke,
  createJoke,
  updateJoke,
  deleteJoke
};
