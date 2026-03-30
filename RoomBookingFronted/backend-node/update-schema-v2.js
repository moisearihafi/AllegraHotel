require('dotenv').config();
const { execute } = require('./db-postgres');

async function updateSchema() {
  try {
    console.log('Adding actualCheckIn and actualCheckOut columns to bookings...');
    await execute('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS actualCheckIn TIMESTAMP');
    await execute('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS actualCheckOut TIMESTAMP');
    console.log('✅ Schema updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating schema:', error.message);
    process.exit(1);
  }
}

updateSchema();
