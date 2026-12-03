const { Pool } = require('pg');
const { config } = require('../config');
const logger = require('../utils/logger');

const pool = new Pool({
  connectionString: config.databaseUrl,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  logger.error('Unexpected PostgreSQL pool error', { error: err.message });
});

async function query(text, params) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (duration > 500) {
      logger.warn('Slow query', { duration, text: text.substring(0, 80) });
    }
    return res;
  } catch (err) {
    logger.error('Database query error', { error: err.message, text: text.substring(0, 80) });
    throw err;
  }
}

async function getClient() {
  return pool.connect();
}

async function testConnection() {
  const res = await query('SELECT NOW() as now');
  return res.rows[0].now;
}

module.exports = { pool, query, getClient, testConnection };
