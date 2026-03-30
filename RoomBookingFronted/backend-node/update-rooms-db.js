require('dotenv').config();
const { getDb } = require('./db-sqlite');
const db = getDb();

const rooms = [
    ['R 101', 'DELUXE', 30000, 'Luxe Room', 1, '/rooms/2.jpeg'],
    ['R 102', 'DELUXE', 30000, 'Luxe Room', 1, '/rooms/2a.jpeg'],
    ['R 103', 'DELUXE', 30000, 'Luxe Room', 1, '/rooms/2b.jpeg'],
    ['R 104', 'STANDARD', 20000, 'Standard Room', 1, '/rooms/1.jpeg'],
    ['R 105', 'STANDARD', 20000, 'Standard Room', 1, '/rooms/1a.jpeg'],
    ['R 106', 'DELUXE', 25000, 'Deluxe Room', 1, '/rooms/2c.jpeg'],
    ['R 107', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1b.jpeg'],
    ['R 108', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1.jpeg'],
    ['R 109', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1a.jpeg'],
    ['R 110', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1b.jpeg'],
    ['R 111', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1.jpeg'],
    ['R 112', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1a.jpeg'],
    ['R 113', 'SUITE', 50000, 'Suite Room', 1, '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM.jpeg'],
    ['R 114', 'SUITE', 50000, 'Suite Room', 1, '/rooms/WhatsApp Image 2026-03-30 at 2.55.29 AM.jpeg'],
    ['R 115', 'SUITE', 50000, 'Suite Room', 1, '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM (1).jpeg'],
    ['R 116', 'SUITE', 40000, 'Suite Room', 1, '/rooms/WhatsApp Image 2026-03-30 at 2.55.31 AM.jpeg'],
    ['R 117', 'DELUXE', 25000, 'Deluxe Room', 1, '/rooms/2d.jpeg'],
    ['R 118', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1b.jpeg'],
    ['R 119', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1.jpeg'],
    ['R 120', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1a.jpeg'],
    ['R 121', 'STANDARD', 15000, 'Standard Room', 1, '/rooms/1b.jpeg'],
    ['R 122', 'STANDARD', 20000, 'Standard Room', 1, '/rooms/1.jpeg']
];

db.serialize(() => {
    console.log('🧹 Clearing existing rooms check...');
    db.run("DELETE FROM rooms", (err) => {
        if (err) {
            console.error('❌ Failed to clear rooms table:', err.message);
            process.exit(1);
        }
        console.log('✅ Rooms table cleared');

        const stmt = db.prepare("INSERT INTO rooms (name, roomType, pricePerNight, description, available, imageUrl) VALUES (?, ?, ?, ?, ?, ?)");
        rooms.forEach((r, index) => {
            stmt.run(r, (err) => {
                if (err) {
                    console.error(`❌ Failed to insert room ${r[0]}:`, err.message);
                }
                if (index === rooms.length - 1) {
                    stmt.finalize();
                    console.log(`✅ Successfully seeded ${rooms.length} rooms`);
                    db.close();
                }
            });
        });
    });
});
