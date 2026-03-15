// Quick script to check if server is responding and database is connected
const axios = require('axios');

async function checkServer() {
  try {
    console.log('Checking server health...');
    const response = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Server is healthy:', response.data);
    
    console.log('\nChecking products endpoint...');
    const productsResponse = await axios.get('http://localhost:5000/api/products');
    console.log(`✅ Products endpoint working! Found ${productsResponse.data.length} products`);
    
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      console.error('❌ Server is not running on port 5000');
      console.log('💡 Start the server with: npm start');
    } else {
      console.error('❌ Error:', error.response?.data || error.message);
      if (error.response?.status === 500) {
        console.log('\n💡 The server is running but there might be a database connection issue.');
        console.log('💡 Check the server console for error messages.');
        console.log('💡 Make sure:');
        console.log('   1. MySQL is running');
        console.log('   2. Database "shopsphere_pk" exists');
        console.log('   3. .env file has correct DB_PASSWORD');
      }
    }
  }
}

checkServer();
