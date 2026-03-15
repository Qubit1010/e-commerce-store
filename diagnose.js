// Quick diagnostic script
require('dotenv').config();
const mysql = require('mysql2/promise');

async function diagnose() {
  console.log('🔍 Diagnosing database connection...\n');
  
  console.log('Environment variables:');
  console.log('  DB_HOST:', process.env.DB_HOST || 'localhost (default)');
  console.log('  DB_USER:', process.env.DB_USER || 'root (default)');
  console.log('  DB_PASSWORD:', process.env.DB_PASSWORD ? '***set***' : '❌ NOT SET');
  console.log('  DB_NAME:', process.env.DB_NAME || 'shopsphere_pk (default)');
  console.log('');
  
  if (!process.env.DB_PASSWORD) {
    console.log('❌ ERROR: DB_PASSWORD is not set in .env file!');
    console.log('💡 Please add your MySQL password to the .env file');
    return;
  }
  
  try {
    console.log('Testing database connection...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'shopsphere_pk'
    });
    
    console.log('✅ Database connection successful!');
    
    // Test query
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM product');
    console.log(`✅ Product table exists with ${rows[0].count} products`);
    
    // Test products query
    const [products] = await connection.execute(
      'SELECT product_id, name, description, price, stock, image_url, created_at FROM product ORDER BY created_at DESC'
    );
    console.log(`✅ Products query successful! Found ${products.length} products`);
    
    await connection.end();
    console.log('\n✅ All checks passed! Your database is ready.');
    console.log('💡 If the server is still showing errors, restart it with: npm start');
    
  } catch (error) {
    console.error('\n❌ Database connection failed!');
    console.error('Error:', error.message);
    console.error('Error code:', error.code);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\n💡 Solution: Check your MySQL password in .env file');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('\n💡 Solution: Run your SQL script to create the shopsphere_pk database');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Solution: Make sure MySQL is running');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('\n💡 Solution: Check if MySQL is running and accessible');
    }
  }
}

diagnose();
