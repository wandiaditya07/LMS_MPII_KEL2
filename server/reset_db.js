const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function resetDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    multipleStatements: true
  });

  const sql = fs.readFileSync(path.join(__dirname, 'database.sql'), 'utf8');
  
  try {
    await connection.query(sql);
    console.log('Database reset successfully according to PDF schema!');
  } catch (error) {
    console.error('Error resetting database:', error);
  } finally {
    await connection.end();
  }
}

resetDatabase();
