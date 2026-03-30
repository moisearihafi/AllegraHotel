const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, '../backend-node/database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Checking rooms in SQLite...');
db.all('SELECT * FROM rooms', (err, rows) => {
    if (err) {
        console.error('Error reading rooms:', err.message);
    } else {
        console.log(`Found ${rows.length} rooms.`);
        rows.forEach(r => {
            console.log(`ID: ${r.id}, Name: ${r.name}, Price: ${r.pricePerNight}, Type: ${r.roomType}`);
        });
    }
    db.close();
});
