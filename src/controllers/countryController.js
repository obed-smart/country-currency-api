import fs from 'fs';
import path from 'path';

import axios from 'axios';
import pool from '../config/db.js';
import generateSummaryImage from '../utils/generateImage.js';

const config = {
  api: {
    countries:
      'https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies',
    exchange: 'https://open.er-api.com/v6/latest/USD',
  },
  queries: {
    insertCountry: `
      INSERT INTO countries (
        name, capital, region, population,
        currency_code, exchange_rate, estimated_gdp, flag_url, last_refreshed_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE
        capital = VALUES(capital),
        region = VALUES(region),
        population = VALUES(population),
        currency_code = VALUES(currency_code),
        exchange_rate = VALUES(exchange_rate),
        estimated_gdp = VALUES(estimated_gdp),
        flag_url = VALUES(flag_url),
        last_refreshed_at = NOW();
    `,
    updateMeta: `
      INSERT INTO meta (id, last_refreshed_at)
      VALUES (1, NOW())
      ON DUPLICATE KEY UPDATE last_refreshed_at = NOW();
    `,
  },
  randomMultiplierRange: { min: 1000, max: 2000 },
};

export const refreshCountries = async (req, res) => {
  try {
    // Fetch data concurrently
    const [countriesRes, exchangeRes] = await Promise.all([
      axios.get(config.api.countries),
      axios.get(config.api.exchange),
    ]);

    const countries = countriesRes.data;
    const rates = exchangeRes.data.rates;
    const conn = await pool.getConnection();

    let processed = 0;

    for (const c of countries) {
      const data = {
        name: c.name,
        capital: c.capital || null,
        region: c.region || null,
        population: c.population || 0,
        flag: c.flag || null,
        currencyCode: c.currencies?.[0]?.code || null,
      };

      const rate = data.currencyCode ? rates[data.currencyCode] || null : null;

      const { min, max } = config.randomMultiplierRange;
      const multiplier = Math.floor(Math.random() * (max - min + 1)) + min;

      let estimatedGDP = 0;
      if (!data.currencyCode) estimatedGDP = 0;
      else if (!rate) estimatedGDP = null;
      else estimatedGDP = (data.population * multiplier) / rate;

      await conn.query(config.queries.insertCountry, [
        data.name,
        data.capital,
        data.region,
        data.population,
        data.currencyCode,
        rate,
        estimatedGDP,
        data.flag,
      ]);

      processed++;
      if (processed % 50 === 0)
        console.log(`Processed ${processed} countries...`);
    }

    await conn.query(config.queries.updateMeta);
    conn.release();

    await generateSummaryImage();

    return res.status(200).json({
      message: 'Countries refreshed successfully',
      total_processed: processed,
    });
  } catch (error) {
    console.error('Refresh failed:', error.message);

    return res.status(503).json({
      error: 'External data source unavailable',
      details: error.config?.url?.includes('restcountries')
        ? 'Could not fetch data from restcountries API'
        : 'Could not fetch data from exchange rate API',
    });
  }
};

export const getCountries = async (req, res) => {
  try {
    const { region, currency, sort } = req.query;

    let query = 'SELECT * FROM countries WHERE 1=1';

    const params = [];

    if (region) {
      query += ' AND region = ?';
      params.push(region);
    }

    if (currency) {
      query += ' AND currency_code = ?';
      params.push(currency);
    }

    if (sort) {
      switch (sort) {
        case 'gdp_desc':
          query += ' ORDER BY estimated_gdp DESC';
          break;
        case 'gdp_asc':
          query += ' ORDER BY estimated_gdp ASC';
          break;
        case 'population_desc':
          query += ' ORDER BY population DESC';
          break;
        case 'population_asc':
          query += ' ORDER BY population ASC';
          break;
        default:
          query += ' ORDER BY name ASC';
      }
    } else {
      query += ' ORDER BY name ASC';
    }

    const [row] = await pool.query(query, params);
    if (!row.length) {
      return res.status(404).json({
        error: 'No countries found',
      });
    }

    res.status(200).json(row);
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
    });
  }
};

export const getCountryByName = async (req, res) => {
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        error: 'Validation failed',
        details: { name: 'is required' },
      });
    }

    const [rows] = await pool.query(
      'SELECT * FROM countries WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [name]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Country not found' });
    }

    res.status(200).json(rows[0]);
  } catch (error) {
    console.error('Error fetching country:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getStatus = async (req, res) => {
  try {
    const [[countRow]] = await pool.query(
      'SELECT COUNT(*) AS total_countries FROM countries'
    );
    const [[metaRow]] = await pool.query(
      'SELECT last_refreshed_at FROM meta WHERE id = 1'
    );

    res.status(200).json({
      total_countries: countRow.total_countries,
      last_refreshed_at: metaRow?.last_refreshed_at || null,
    });
  } catch (error) {
    console.error('Error fetching status:', error.message);
    res.status(500).json({
      error: 'Internal server error',
    });
  }
};

export const deleteCountry = async (req, res) => {
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        error: 'Validation failed',
        details: { name: 'is required' },
      });
    }

    const [result] = await pool.query(
      'DELETE FROM countries WHERE LOWER(name) = LOWER(?)',
      [name]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Country not found' });
    }

    res.status(200).json({
      message: `Country '${name}' deleted successfully`,
    });
  } catch (error) {
    console.error('Error deleting country:', error.message);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSummaryImage = async (req, res) => {
  const imagePath = path.resolve('cache/summary.png');
  if (!fs.existsSync(imagePath)) {
    return res.status(404).json({
      error: 'Summary image not found',
    });
  }
  res.setHeader('Content-Type', 'image/png');
  fs.createReadStream(imagePath).pipe(res);
};
