const { execute, query } = require('./db');

async function test() {
    process.env.DB_TYPE = 'sqlite';
    process.env.SQLITE_PATH = 'database.sqlite';

    try {
        console.log('--- Current Rooms ---');
        const rooms = await query('SELECT * FROM rooms');
        console.log(rooms);

        if (rooms.length === 0) {
            console.log('No rooms to test with.');
            return;
        }

        const roomToUpdate = rooms[0];
        console.log('\n--- Updating Room ID:', roomToUpdate.id, '---');

        const payload = {
            id: roomToUpdate.id,
            name: roomToUpdate.name + ' (Updated)',
            roomType: 'SUITE',
            pricePerNight: 999,
            description: 'New Description',
            imageUrl: 'https://example.com/new-image.jpg',
            floor: 3,
            roomNumber: 303,
            available: 1
        };

        const result = await execute(
            `UPDATE rooms 
             SET name = @name, roomType = @roomType, pricePerNight = @pricePerNight,
                 description = @description, imageUrl = @imageUrl, floor = @floor,
                 roomNumber = @roomNumber, available = @available
             OUTPUT INSERTED.*
             WHERE id = @id`,
            payload
        );

        console.log('\n--- Update Result ---');
        console.log(JSON.stringify(result, null, 2));

        const updatedRoom = await query('SELECT * FROM rooms WHERE id = @id', { id: roomToUpdate.id });
        console.log('\n--- Verified in DB ---');
        console.log(updatedRoom);

    } catch (err) {
        console.error('Test failed:', err);
    }
}

test();
