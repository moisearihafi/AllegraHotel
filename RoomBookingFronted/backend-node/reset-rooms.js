require('dotenv').config();
const { getPool } = require('./db-postgres');
const pool = getPool();

async function resetRooms() {
    try {
        console.log('🗑️ Truncating rooms table...');
        await pool.query('TRUNCATE TABLE rooms RESTART IDENTITY CASCADE');
        console.log('✅ Rooms table truncated');
        
        console.log('🌱 Re-seeding room data...');
        const rooms = [
            ['R 101', 'DELUXE', 30000, 'Luxe Room', true, '/rooms/2.jpeg'],
            ['R 102', 'DELUXE', 30000, 'Luxe Room', true, '/rooms/2a.jpeg'],
            ['R 103', 'DELUXE', 30000, 'Luxe Room', true, '/rooms/2b.jpeg'],
            ['R 104', 'STANDARD', 20000, 'Standard Room', true, '/rooms/1.jpeg'],
            ['R 105', 'STANDARD', 20000, 'Standard Room', true, '/rooms/1a.jpeg'],
            ['R 106', 'DELUXE', 25000, 'Deluxe Room', true, '/rooms/2c.jpeg'],
            ['R 107', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1b.jpeg'],
            ['R 108', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1.jpeg'],
            ['R 109', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1a.jpeg'],
            ['R 110', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1b.jpeg'],
            ['R 111', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1.jpeg'],
            ['R 112', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1a.jpeg'],
            ['R 113', 'SUITE', 50000, 'Suite Room', true, '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM.jpeg'],
            ['R 114', 'SUITE', 50000, 'Suite Room', true, '/rooms/WhatsApp Image 2026-03-30 at 2.55.29 AM.jpeg'],
            ['R 115', 'SUITE', 50000, 'Suite Room', true, '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM (1).jpeg'],
            ['R 116', 'SUITE', 40000, 'Suite Room', true, '/rooms/WhatsApp Image 2026-03-30 at 2.55.31 AM.jpeg'],
            ['R 117', 'DELUXE', 25000, 'Deluxe Room', true, '/rooms/2d.jpeg'],
            ['R 118', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1b.jpeg'],
            ['R 119', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1.jpeg'],
            ['R 120', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1a.jpeg'],
            ['R 121', 'STANDARD', 15000, 'Standard Room', true, '/rooms/1b.jpeg'],
            ['R 122', 'STANDARD', 20000, 'Standard Room', true, '/rooms/1.jpeg']
        ];
        
        for (let r of rooms) {
            await pool.query(
                'INSERT INTO rooms (name, roomType, pricePerNight, description, available, imageUrl) VALUES ($1, $2, $3, $4, $5, $6)',
                r
            );
        }
        console.log('✅ Room data re-seeded successfully');
    } catch (err) {
        console.error('❌ Error resetting rooms:', err.message);
    } finally {
        await pool.end();
    }
}

resetRooms();
