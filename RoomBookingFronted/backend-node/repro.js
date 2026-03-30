const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database(':memory:');

db.serialize(() => {
    db.run("CREATE TABLE orders (id INTEGER PRIMARY KEY, status TEXT NOT NULL)");
    db.run("INSERT INTO orders (id, status) VALUES (1, 'PLACED')");

    const status = null;
    const id = 1;

    // This is what the backend does
    const query = "UPDATE orders SET status = COALESCE($status, status) WHERE id = $id";
    const params = { '$status': status, '$id': id };

    db.run(query, params, function(err) {
        if (err) {
            console.error('❌ Update failed:', err.message);
        } else {
            console.log('✅ Update succeeded, changes:', this.changes);
            db.get("SELECT * FROM orders WHERE id = 1", (err, row) => {
                console.log('Row after update:', row);
                db.close();
            });
        }
    });
});
