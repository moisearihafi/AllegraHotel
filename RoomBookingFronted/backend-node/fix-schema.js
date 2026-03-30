require('dotenv').config();
const { execute } = require('./db-postgres');

async function fixSchema() {
  try {
    console.log('Adding totalPrice column to bookings...');
    await execute('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS totalPrice DECIMAL(10,2) NOT NULL DEFAULT 0.00');
    console.log('✅ Added totalPrice successfully!');
    process.exit(0);
  } catch (error) {
    // It might throw if the column already exists depending on Postgres version, but IF NOT EXISTS handles it 
    console.error('Error:', error.message);
    process.exit(1);
  }
}

fixSchema();
