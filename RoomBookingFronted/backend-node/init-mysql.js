require('dotenv').config();
const mysql = require('mysql2/promise');

const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
};

const databaseName = process.env.DB_NAME || 'hotel_booking';

const schema = `
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
    requiresPasswordChange TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    roomType VARCHAR(50) NOT NULL,
    pricePerNight DECIMAL(10,2) NOT NULL,
    description TEXT,
    imageUrl TEXT,
    floor INTEGER DEFAULT 1,
    roomNumber INTEGER,
    available TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    imageUrl TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT NOT NULL,
    roomId BIGINT NOT NULL,
    checkInDate DATE NOT NULL,
    checkOutDate DATE NOT NULL,
    numberOfGuests INTEGER NOT NULL,
    paymentStatus VARCHAR(50) DEFAULT 'PENDING',
    cashierId BIGINT,
    actualCheckIn DATETIME,
    actualCheckOut DATETIME,
    totalPrice DECIMAL(10,2),
    status VARCHAR(50) NOT NULL DEFAULT 'CONFIRMED',
    FOREIGN KEY (userId) REFERENCES users(id),
    FOREIGN KEY (roomId) REFERENCES rooms(id)
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId BIGINT NOT NULL,
    totalAmount DECIMAL(10,2) NOT NULL,
    paymentStatus VARCHAR(50) DEFAULT 'PENDING',
    cashierId BIGINT,
    status VARCHAR(50) NOT NULL DEFAULT 'PLACED',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    orderId BIGINT NOT NULL,
    menuItemId BIGINT NOT NULL,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menuItemId) REFERENCES menu_items(id)
);

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    orderId BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (orderId) REFERENCES orders(id)
);

CREATE TABLE IF NOT EXISTS expenses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`;

async function initDb() {
    let connection;
    try {
        console.log('Connecting to MySQL...');
        connection = await mysql.createConnection(config);
        
        console.log(`Creating database ${databaseName} if not exists...`);
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${databaseName}`);
        await connection.query(`USE ${databaseName}`);

        console.log('Initializing MySQL schema...');
        // Split schema by semicolon and execute each statement
        const statements = schema.split(';').filter(s => s.trim() !== '');
        for (let statement of statements) {
            await connection.query(statement);
        }
        console.log('✅ MySQL schema initialized successfully');

        // Seed initial room data
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM rooms');
        if (rows[0].count === 0) {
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
                await connection.query(
                    'INSERT INTO rooms (name, roomType, pricePerNight, description, available, imageUrl) VALUES (?, ?, ?, ?, ?, ?)',
                    r
                );
            }
            console.log('✅ Room data seeded');
        } else {
            console.log('✅ Initial room data already exists');
        }
    } catch (err) {
        console.error('❌ Failed to initialize MySQL schema:');
        console.error(err);
    } finally {
        if (connection) await connection.end();
    }
}

initDb();
