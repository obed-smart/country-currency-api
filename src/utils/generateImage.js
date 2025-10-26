import { createCanvas } from 'canvas';
import fs from 'fs';
import pool from '../config/db.js';

export default async function generateSummaryImage() {
  const [countries] = await pool.query(
    `SELECT name, estimated_gdp FROM countries 
     ORDER BY estimated_gdp DESC LIMIT 5`
  );

  const [[meta]] = await pool.query(
    `SELECT last_refreshed_at FROM meta WHERE id = 1`
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM countries`
  );

  const canvas = createCanvas(800, 400);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 800, 400);

  // Title
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 26px Sans';
  ctx.fillText('🌍 Country Summary', 30, 50);

  // Total
  ctx.font = '20px Sans';
  ctx.fillText(`Total Countries: ${total}`, 30, 100);
  ctx.fillText(`Last Refresh: ${meta?.last_refreshed_at || 'N/A'}`, 30, 130);

  // Top 5
  ctx.fillText('Top 5 by GDP:', 30, 180);
  ctx.font = '18px Sans';
  countries.forEach((c, i) => {
    const gdp = Number(c.estimated_gdp) || 0; // convert DECIMAL string to number
    ctx.fillText(`${i + 1}. ${c.name} — ${gdp.toFixed(2)}`, 50, 210 + i * 30);
  });

  // Save to cache directory
  if (!fs.existsSync('cache')) fs.mkdirSync('cache');
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync('cache/summary.png', buffer);

  console.log('✅ Summary image generated');
}
