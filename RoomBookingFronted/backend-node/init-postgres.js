require('dotenv').config();
const { getPool } = require('./db-postgres');
const pool = getPool();

const schema = `
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
    requiresPasswordChange BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roomType VARCHAR(50) NOT NULL,
    pricePerNight DECIMAL(10,2) NOT NULL,
    description TEXT,
    imageUrl TEXT,
    floor INTEGER DEFAULT 1,
    roomNumber INTEGER,
    available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS menu_items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    imageUrl TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    userId INTEGER NOT NULL REFERENCES users(id),
    roomId INTEGER NOT NULL REFERENCES rooms(id),
    checkInDate DATE NOT NULL,
    checkOutDate DATE NOT NULL,
    numberOfGuests INTEGER NOT NULL,
    paymentStatus VARCHAR(50) DEFAULT 'PENDING',
    cashierId INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'CONFIRMED'
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    userId INTEGER NOT NULL REFERENCES users(id),
    totalAmount DECIMAL(10,2) NOT NULL,
    paymentStatus VARCHAR(50) DEFAULT 'PENDING',
    cashierId INTEGER,
    status VARCHAR(50) NOT NULL DEFAULT 'PLACED',
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    orderId INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menuItemId INTEGER NOT NULL REFERENCES menu_items(id),
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    orderId INTEGER NOT NULL REFERENCES orders(id),
    amount DECIMAL(10,2) NOT NULL,
    method VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

async function initDb() {
    try {
        console.log('Initializing PostgreSQL schema...');
        await pool.query(schema);
        console.log('✅ PostgreSQL schema initialized successfully');

        // Seed initial room data
        const res = await pool.query('SELECT COUNT(*) as count FROM rooms');
        if (parseInt(res.rows[0].count) === 0) {
            console.log('🌱 Seeding room data...');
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
            console.log('✅ Room data seeded');
        } else {
            console.log('✅ Initial room data already exists');
        }
    } catch (err) {
        console.error('❌ Failed to initialize PostgreSQL schema:', err.message);
    } finally {
        await pool.end();
    }
}

initDb();
