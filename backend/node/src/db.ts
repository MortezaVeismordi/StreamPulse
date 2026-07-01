import pg from 'pg'
import { config } from './config.js'
import { logger } from './utils/logger.js'

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
})

pool.on('error', (err) => logger.error({ err }, 'pg pool error'))

export async function testDb() {
  const r = await pool.query('SELECT 1')
  return r.rowCount === 1
}
