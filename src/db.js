require('dotenv').config();

const { Pool } = require('pg');

const connectionString =
  process.env.NODE_ENV === 'test' && process.env.DATABASE_URL_TEST
    ? process.env.DATABASE_URL_TEST
    : process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const pool = new Pool({ connectionString });

const query = (text, params) => pool.query(text, params);

const initDb = async () => {
  await query(
    `CREATE TABLE IF NOT EXISTS jokes (
      id SERIAL PRIMARY KEY,
      text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );`
  );
};

const close = () => pool.end();

module.exports = {
  query,
  initDb,
  close
};
