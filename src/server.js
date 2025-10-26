import express from 'express';
import dotenv from 'dotenv';
import pool from './config/db.js';
import { initDB } from "./model/initDB.js";
import app from './app.js'

dotenv.config();


const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
     const connection = await pool.getConnection();
    console.log("MySQL connected successfully");
    connection.release();

    await initDB()

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  }
}

startServer();
