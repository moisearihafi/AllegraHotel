const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking schema for orders and bookings...');

db.all("SELECT name, sql FROM sqlite_master WHERE type='table' AND (name='orders' OR name='bookings')", [], (err, rows) => {
    if (err) {
        console.error('Error fetching schema:', err.message);
    } else {
        rows.forEach(row => {
            console.log(`\nTable: ${row.name}`);
            console.log(`SQL: ${row.sql}`);
            
            db.all(`PRAGMA table_info(${row.name})`, [], (err, cols) => {
                if (err) {
                    console.error(`Error fetching columns for ${row.name}:`, err.message);
                } else {
                    console.table(cols);
                }
            });
        });
    }
    // Give it some time to print everything
    setTimeout(() => db.close(), 2000);
});
