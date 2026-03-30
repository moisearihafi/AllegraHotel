const mockData = {
    users: [
        { id: 1, fullName: 'Admin User', email: 'admin@test.com', password: 'hashed_password', role: 'ADMIN' },
        { id: 2, fullName: 'John Doe', email: 'john@test.com', password: 'hashed_password', role: 'CUSTOMER' }
    ],
    rooms: [
        { id: 1, name: 'Deluxe Suite', roomType: 'DELUXE', pricePerNight: 250.00, description: 'Luxury suite with ocean view', imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427', available: 1 },
        { id: 2, name: 'Standard Room', roomType: 'STANDARD', pricePerNight: 120.00, description: 'Comfortable room for two', imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a', available: 1 },
        { id: 3, name: 'Penthouse', roomType: 'LUXURY', pricePerNight: 500.00, description: 'Top floor exclusive suite', imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b', available: 0 }
    ],
    menu_items: [
        { id: 1, name: 'Grilled Salmon', category: 'MAIN_COURSE', price: 28.00, description: 'Fresh salmon with asparagus', imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288' },
        { id: 2, name: 'Caesar Salad', category: 'APPETIZER', price: 12.00, description: 'Classic caesar with parmesan', imageUrl: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9' }
    ],
    bookings: [],
    orders: [],
    order_items: [],
    payments: [],
    expenses: []
};

async function query(queryText, params = {}) {
    console.log('[MockDB] Query:', queryText, params);

    // Basic query routing logic
    const lowerQuery = queryText.toLowerCase();

    if (lowerQuery.includes('from rooms')) {
        return mockData.rooms;
    }
    if (lowerQuery.includes('from menu_items')) {
        return mockData.menu_items;
    }
    if (lowerQuery.includes('from users')) {
        const email = params.email;
        if (email) {
            const user = mockData.users.find(u => u.email === email);
            return user ? [user] : [];
        }
        return mockData.users;
    }

    return [];
}

async function execute(queryText, params = {}) {
    console.log('[MockDB] Execute:', queryText, params);

    // Handle inserts for auth/registration if needed
    if (queryText.toLowerCase().includes('insert into users')) {
        const newUser = {
            id: mockData.users.length + 1,
            fullName: params.fullName,
            email: params.email,
            password: params.password,
            role: 'CUSTOMER'
        };
        mockData.users.push(newUser);
        return { recordset: [newUser], rowsAffected: [1] };
    }

    return { rowsAffected: [1] };
}

module.exports = { query, execute, mockData };
