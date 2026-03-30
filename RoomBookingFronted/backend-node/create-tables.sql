-- SQL Script to create tables for Hotel Booking System
-- Run this in SQL Server Management Studio connected to hotel_booking database

USE hotel_booking;
GO

-- Users table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        fullName NVARCHAR(255) NOT NULL,
        email NVARCHAR(255) NOT NULL UNIQUE,
        password NVARCHAR(255) NOT NULL,
        role NVARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
        requiresPasswordChange BIT NOT NULL DEFAULT 0
    );
    PRINT 'Table users created.';
END
ELSE
    PRINT 'Table users already exists.';
GO

-- Rooms table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'rooms')
BEGIN
    CREATE TABLE rooms (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        roomType NVARCHAR(50) NOT NULL,
        pricePerNight DECIMAL(10,2) NOT NULL,
        description NVARCHAR(1000),
        imageUrl NVARCHAR(500),
        available BIT NOT NULL DEFAULT 1
    );
    PRINT 'Table rooms created.';
END
ELSE
    PRINT 'Table rooms already exists.';
GO

-- Menu Items table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'menu_items')
BEGIN
    CREATE TABLE menu_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        category NVARCHAR(100) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        description NVARCHAR(500),
        imageUrl NVARCHAR(500)
    );
    PRINT 'Table menu_items created.';
END
ELSE
    PRINT 'Table menu_items already exists.';
GO

-- Bookings table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'bookings')
BEGIN
    CREATE TABLE bookings (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        userId BIGINT NOT NULL,
        roomId BIGINT NOT NULL,
        checkInDate DATE NOT NULL,
        checkOutDate DATE NOT NULL,
        numberOfGuests INT NOT NULL,
        totalPrice DECIMAL(10,2) NOT NULL,
        status NVARCHAR(50) NOT NULL DEFAULT 'CONFIRMED',
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (roomId) REFERENCES rooms(id)
    );
    PRINT 'Table bookings created.';
END
ELSE
    PRINT 'Table bookings already exists.';
GO

-- Orders table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'orders')
BEGIN
    CREATE TABLE orders (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        userId BIGINT NOT NULL,
        totalAmount DECIMAL(10,2) NOT NULL,
        status NVARCHAR(50) NOT NULL DEFAULT 'PLACED',
        createdAt DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY (userId) REFERENCES users(id)
    );
    PRINT 'Table orders created.';
END
ELSE
    PRINT 'Table orders already exists.';
GO

-- Order Items table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'order_items')
BEGIN
    CREATE TABLE order_items (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        orderId BIGINT NOT NULL,
        menuItemId BIGINT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (menuItemId) REFERENCES menu_items(id)
    );
    PRINT 'Table order_items created.';
END
ELSE
    PRINT 'Table order_items already exists.';
GO

-- Payments table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'payments')
BEGIN
    CREATE TABLE payments (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        orderId BIGINT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        method NVARCHAR(50) NOT NULL,
        status NVARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
        createdAt DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY (orderId) REFERENCES orders(id)
    );
    PRINT 'Table payments created.';
END
ELSE
    PRINT 'Table payments already exists.';
-- Expenses table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'expenses')
BEGIN
    CREATE TABLE expenses (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        description NVARCHAR(255) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        category NVARCHAR(100) NOT NULL,
        createdAt DATETIME NOT NULL DEFAULT GETDATE()
    );
    PRINT 'Table expenses created.';
END
ELSE
    PRINT 'Table expenses already exists.';
GO

PRINT 'Database setup completed!';
PRINT '';
PRINT 'Note: Create admin user through the API:';
PRINT '1. Register a user via POST /api/auth/register';
PRINT '2. Update role: UPDATE users SET role = ''ADMIN'' WHERE email = ''your-email@example.com'';';
GO
