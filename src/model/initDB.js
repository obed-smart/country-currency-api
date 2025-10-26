import pool from '../config/db.js';

export async function initDB() {
  const createCountriesTable = `
    CREATE TABLE IF NOT EXISTS countries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      capital VARCHAR(100),
      region VARCHAR(100),
      population BIGINT NOT NULL,
      currency_code VARCHAR(10),
      exchange_rate DECIMAL(15, 4),
      estimated_gdp DECIMAL(20, 2),
      flag_url VARCHAR(255),
      last_refreshed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `;

  const createMetaTable = `
    CREATE TABLE IF NOT EXISTS meta (
      id INT PRIMARY KEY,
      last_refreshed_at TIMESTAMP
    );
  `;

  try {
    const conn = await pool.getConnection();
    await conn.query(createCountriesTable);
    await conn.query(createMetaTable);
    conn.release();
    console.log('Database tables ready');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    process.exit(1);
  }
}
