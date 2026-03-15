// Quick test script to verify database connection
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'shopsphere_pk'
    });

    console.log('✅ Successfully connected to MySQL database!');
    
    // Test query
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM product');
    console.log(`✅ Database connection verified! Found ${rows[0].count} products.`);
    
    await connection.end();
    process.exit(0);
  } catch (error) {
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('❌ Access denied! Please check your MySQL password in .env file.');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('❌ Database "shopsphere_pk" not found! Please run your SQL script to create it.');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('❌ Connection refused! Make sure MySQL is running on localhost:3306');
    } else {
      console.error('❌ Connection error:', error.message);
    }
    process.exit(1);
  }
}

testConnection();
