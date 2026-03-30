// Storage Helpers
const getStorageItem = (key, defaultVal) => {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : defaultVal
  } catch (err) {
    console.error(`Error parsing localStorage key "${key}":`, err)
    return defaultVal
  }
}

const setStorageItem = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data))
}

// Initial Data
const INITIAL_ROOMS = [
  // Floor 1
  { id: 101, name: 'R 101', description: 'Luxe Room', pricePerNight: 30000, roomType: 'DELUXE', floor: 1, roomNumber: 1, available: true, imageUrl: '/rooms/2.jpeg' },
  { id: 102, name: 'R 102', description: 'Luxe Room', pricePerNight: 30000, roomType: 'DELUXE', floor: 1, roomNumber: 2, available: true, imageUrl: '/rooms/2a.jpeg' },
  { id: 103, name: 'R 103', description: 'Luxe Room', pricePerNight: 30000, roomType: 'DELUXE', floor: 1, roomNumber: 3, available: true, imageUrl: '/rooms/2b.jpeg' },
  { id: 104, name: 'R 104', description: 'Standard Room', pricePerNight: 20000, roomType: 'STANDARD', floor: 1, roomNumber: 4, available: true, imageUrl: '/rooms/1.jpeg' },
  { id: 105, name: 'R 105', description: 'Standard Room', pricePerNight: 20000, roomType: 'STANDARD', floor: 1, roomNumber: 5, available: true, imageUrl: '/rooms/1a.jpeg' },
  { id: 106, name: 'R 106', description: 'Deluxe Room', pricePerNight: 25000, roomType: 'DELUXE', floor: 1, roomNumber: 6, available: true, imageUrl: '/rooms/2c.jpeg' },
  { id: 107, name: 'R 107', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 7, available: true, imageUrl: '/rooms/1b.jpeg' },
  { id: 108, name: 'R 108', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 8, available: true, imageUrl: '/rooms/1.jpeg' },
  { id: 109, name: 'R 109', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 9, available: true, imageUrl: '/rooms/1a.jpeg' },
  { id: 110, name: 'R 110', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 10, available: true, imageUrl: '/rooms/1b.jpeg' },
  { id: 111, name: 'R 111', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 11, available: true, imageUrl: '/rooms/1.jpeg' },
  { id: 112, name: 'R 112', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 1, roomNumber: 12, available: true, imageUrl: '/rooms/1a.jpeg' },

  // Floor 2
  { id: 113, name: 'R 113', description: 'Suite Room', pricePerNight: 50000, roomType: 'SUITE', floor: 2, roomNumber: 1, available: true, imageUrl: '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM.jpeg' },
  { id: 114, name: 'R 114', description: 'Suite Room', pricePerNight: 50000, roomType: 'SUITE', floor: 2, roomNumber: 2, available: true, imageUrl: '/rooms/WhatsApp Image 2026-03-30 at 2.55.29 AM.jpeg' },
  { id: 115, name: 'R 115', description: 'Suite Room', pricePerNight: 50000, roomType: 'SUITE', floor: 2, roomNumber: 3, available: true, imageUrl: '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM (1).jpeg' },
  { id: 116, name: 'R 116', description: 'Suite Room', pricePerNight: 40000, roomType: 'SUITE', floor: 2, roomNumber: 4, available: true, imageUrl: '/rooms/WhatsApp Image 2026-03-30 at 2.55.31 AM.jpeg' },
  { id: 117, name: 'R 117', description: 'Deluxe Room', pricePerNight: 25000, roomType: 'DELUXE', floor: 2, roomNumber: 5, available: true, imageUrl: '/rooms/2d.jpeg' },
  { id: 118, name: 'R 118', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 2, roomNumber: 6, available: true, imageUrl: '/rooms/1b.jpeg' },
  { id: 119, name: 'R 119', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 2, roomNumber: 7, available: true, imageUrl: '/rooms/1.jpeg' },
  { id: 120, name: 'R 120', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 2, roomNumber: 8, available: true, imageUrl: '/rooms/1a.jpeg' },
  { id: 121, name: 'R 121', description: 'Standard Room', pricePerNight: 15000, roomType: 'STANDARD', floor: 2, roomNumber: 9, available: true, imageUrl: '/rooms/1b.jpeg' },
  { id: 122, name: 'R 122', description: 'Standard Room', pricePerNight: 20000, roomType: 'STANDARD', floor: 2, roomNumber: 10, available: true, imageUrl: '/rooms/1.jpeg' }
]

const INITIAL_MENU = [
  { id: 1, name: 'Eggs Benedict', category: 'Breakfast', description: 'Two poached eggs on an English muffin with ham and hollandaise sauce.', price: 15000, imageUrl: 'https://images.unsplash.com/photo-1600326145359-3a44909d1a39?w=400&q=80' },
  { id: 2, name: 'Classic Steak', category: 'Dinner', description: 'Grilled ribeye steak served with mashed potatoes and seasonal vegetables.', price: 35000, imageUrl: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=400&q=80' },
  { id: 3, name: 'Caesar Salad', category: 'Lunch', description: 'Crisp romaine lettuce, croutons, parmesan cheese, and Caesar dressing.', price: 12000, imageUrl: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&q=80' },
  { id: 4, name: 'Iced Latte', category: 'Drinks', description: 'Chilled espresso with fresh milk and a hint of vanilla.', price: 6000, imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&q=80' }
]

// Initialize Storage
// Force reset if rooms are missing or outdated distribution (less than 18 rooms)
const existingRooms = getStorageItem('rooms', [])
if (existingRooms.length < 18) {
  setStorageItem('rooms', INITIAL_ROOMS)
}
if (!localStorage.getItem('menu')) setStorageItem('menu', INITIAL_MENU)
if (!localStorage.getItem('bookings')) setStorageItem('bookings', [])
if (!localStorage.getItem('orders')) setStorageItem('orders', [])
if (!localStorage.getItem('expenses')) setStorageItem('expenses', [])
const initialUsers = [
  { id: 1, name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'ADMIN' },
  { id: 2, name: 'John Waiter', email: 'waiter@example.com', password: 'waiter123', role: 'WAITER' },
  { id: 3, name: 'Sarah Manager', email: 'manager@example.com', password: 'manager123', role: 'MANAGER' },
  { id: 4, name: 'Alice Cashier', email: 'cashier@example.com', password: 'cashier123', role: 'CASHIER' }
]

const currentUsers = getStorageItem('users', [])
initialUsers.forEach(iu => {
  const existingIdx = currentUsers.findIndex(u => u.email === iu.email)
  if (existingIdx === -1) {
    currentUsers.push(iu)
  } else {
    // Force update to ensure role and password match our latest initialUsers (like adding Alice Cashier)
    currentUsers[existingIdx] = { ...currentUsers[existingIdx], ...iu }
  }
})
setStorageItem('users', currentUsers)

const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

export const mockAuthApi = {
  login: async (email, password) => {
    await delay()
    const users = getStorageItem('users', [])
    const user = users.find(u => u.email === email && u.password === password)
    console.log('mockAuthApi: logging in user', email, 'Stored flag:', user.requiresPasswordChange)
    const token = 'mock-jwt-token-' + user.id
    localStorage.setItem('token', token)
    localStorage.setItem('currentUser', JSON.stringify(user))
    return {
      token,
      user: { ...user } // Return the full user object including current flag
    }
  },
  register: async (body) => {
    await delay()
    const users = getStorageItem('users', [])
    if (users.find(u => u.email === body.email)) throw new Error('Email already exists')
    const newUser = { ...body, id: Date.now(), role: body.role || 'USER', requiresPasswordChange: false }
    users.push(newUser)
    setStorageItem('users', users)
    return { message: 'Registration successful', user: newUser }
  },
  me: async () => {
    await delay(100)
    const user = JSON.parse(localStorage.getItem('currentUser'))
    if (!user) throw new Error('Not authenticated')
    return user
  },
  changePassword: async (currentPassword, newPassword) => {
    await delay()
    const currentUser = JSON.parse(localStorage.getItem('currentUser'))
    const users = getStorageItem('users', [])
    const idx = users.findIndex(u => u.id === currentUser.id)
    if (idx === -1) throw new Error('User not found')
    if (users[idx].password !== currentPassword) throw new Error('Invalid current password')

    users[idx].password = newPassword
    users[idx].requiresPasswordChange = false
    setStorageItem('users', users)
    localStorage.setItem('currentUser', JSON.stringify(users[idx]))
    return { message: 'Password changed successfully' }
  }
}

export const mockRoomsApi = {
  list: async (params) => {
    await delay()
    let rooms = getStorageItem('rooms', [])
    if (params?.roomType) {
      rooms = rooms.filter(r => r.roomType === params.roomType)
    }
    if (params?.floor) {
      rooms = rooms.filter(r => r.floor == params.floor)
    }
    return rooms
  },
  getById: async (id) => {
    await delay()
    const rooms = getStorageItem('rooms', [])
    return rooms.find(r => r.id == id)
  },
  create: async (body) => {
    await delay()
    const rooms = getStorageItem('rooms', [])
    const newRoom = { ...body, id: Date.now() }
    rooms.push(newRoom)
    setStorageItem('rooms', rooms)
    return newRoom
  },
  update: async (id, body) => {
    await delay()
    const rooms = getStorageItem('rooms', [])
    const idx = rooms.findIndex(r => r.id == id)
    if (idx === -1) throw new Error('Room not found')
    rooms[idx] = { ...rooms[idx], ...body }
    setStorageItem('rooms', rooms)
    return rooms[idx]
  },
  delete: async (id) => {
    await delay()
    let rooms = getStorageItem('rooms', [])
    rooms = rooms.filter(r => r.id != id)
    setStorageItem('rooms', rooms)
    return { message: 'Room deleted' }
  }
}

export const mockBookingsApi = {
  create: async (body) => {
    await delay()
    const bookings = getStorageItem('bookings', [])
    const newBooking = { ...body, id: Date.now(), status: 'PENDING', createdAt: new Date().toISOString() }
    bookings.push(newBooking)
    setStorageItem('bookings', bookings)
    return newBooking
  },
  myBookings: async () => {
    await delay()
    const user = JSON.parse(localStorage.getItem('currentUser'))
    const bookings = getStorageItem('bookings', [])
    return bookings.filter(b => b.userEmail === user?.email || b.userId == user?.id)
  },
  all: async () => {
    await delay()
    return getStorageItem('bookings', [])
  },
  updateStatus: async (id, status, paymentStatus, cashierId) => {
    await delay()
    const bookings = getStorageItem('bookings', [])
    const idx = bookings.findIndex(b => b.id == id)
    if (idx === -1) throw new Error('Booking not found')
    if (status) bookings[idx].status = status
    if (paymentStatus) {
      bookings[idx].paymentStatus = paymentStatus
      if (paymentStatus === 'PAID') {
        bookings[idx].paidAt = new Date().toISOString()
        if (cashierId) bookings[idx].cashierId = cashierId
      }
    }
    setStorageItem('bookings', bookings)
    return bookings[idx]
  }
}

export const mockMenuApi = {
  categories: async () => ['Breakfast', 'Lunch', 'Dinner', 'Drinks'],
  byCategory: async (category) => {
    await delay()
    const menu = getStorageItem('menu', [])
    return menu.filter(m => m.category === category)
  },
  all: async () => {
    await delay()
    return getStorageItem('menu', [])
  },
  create: async (body) => {
    await delay()
    const menu = getStorageItem('menu', [])
    const newItem = { ...body, id: Date.now() }
    menu.push(newItem)
    setStorageItem('menu', menu)
    return newItem
  },
  update: async (id, body) => {
    await delay()
    const menu = getStorageItem('menu', [])
    const idx = menu.findIndex(m => m.id == id)
    if (idx === -1) throw new Error('Item not found')
    menu[idx] = { ...menu[idx], ...body }
    setStorageItem('menu', menu)
    return menu[idx]
  },
  delete: async (id) => {
    await delay()
    let menu = getStorageItem('menu', [])
    menu = menu.filter(m => m.id != id)
    setStorageItem('menu', menu)
    return { message: 'Item deleted' }
  }
}

export const mockOrdersApi = {
  create: async (body) => {
    await delay()
    const orders = getStorageItem('orders', [])
    const newOrder = { ...body, id: Date.now(), status: 'PREPARING', createdAt: new Date().toISOString() }
    orders.push(newOrder)
    setStorageItem('orders', orders)
    return newOrder
  },
  myOrders: async () => {
    await delay()
    const user = JSON.parse(localStorage.getItem('currentUser'))
    const orders = getStorageItem('orders', [])
    return orders.filter(o => o.userEmail === user?.email || o.userId == user?.id)
  },
  all: async () => {
    await delay()
    return getStorageItem('orders', [])
  },
  updateStatus: async (id, status, paymentStatus, cashierId) => {
    await delay()
    const orders = getStorageItem('orders', [])
    const idx = orders.findIndex(o => o.id == id)
    if (idx === -1) throw new Error('Order not found')
    if (status) orders[idx].status = status
    if (paymentStatus) {
      orders[idx].paymentStatus = paymentStatus
      if (paymentStatus === 'PAID') {
        orders[idx].paidAt = new Date().toISOString()
        if (cashierId) orders[idx].cashierId = cashierId
      }
    }
    setStorageItem('orders', orders)
    return orders[idx]
  }
}

export const mockUsersApi = {
  list: async () => {
    await delay()
    return getStorageItem('users', [])
  },
  create: async (body) => {
    await delay()
    const users = getStorageItem('users', [])
    if (users.find(u => u.email === body.email)) throw new Error('Email exists')
    const newUser = {
      ...body,
      id: Date.now(),
      password: 'welcome@123', // Default password for admin-created users
      requiresPasswordChange: true // Force password change for admin-created users
    }
    users.push(newUser)
    setStorageItem('users', users)
    return newUser
  },
  update: async (id, body) => {
    await delay()
    const users = getStorageItem('users', [])
    const idx = users.findIndex(u => u.id == id)
    if (idx === -1) throw new Error('User not found')
    users[idx] = { ...users[idx], ...body }
    setStorageItem('users', users)
    return users[idx]
  },
  delete: async (id) => {
    await delay()
    let users = getStorageItem('users', [])
    users = users.filter(u => u.id != id)
    setStorageItem('users', users)
    return { message: 'User deleted' }
  }
}

export const mockAdminApi = {
  getFinancialReport: async () => {
    await delay()
    const bookings = getStorageItem('bookings', [])
    const orders = getStorageItem('orders', [])
    const expenses = getStorageItem('expenses', [])

    const bookingRevenue = bookings.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0)
    const orderRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)
    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
    const totalRevenue = bookingRevenue + orderRevenue

    return {
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit: totalRevenue - totalExpenses
      },
      details: { bookingRevenue, orderRevenue }
    }
  },
  getCustomerActivity: async () => {
    await delay()
    const bookings = getStorageItem('bookings', [])
    const orders = getStorageItem('orders', [])

    const activities = [
      ...bookings.map(b => ({ ...b, type: 'BOOKING', date: b.checkInDate })),
      ...orders.map(o => ({ ...o, type: 'ORDER', date: o.createdAt }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date))

    return activities
  },
  addExpense: async (expense) => {
    await delay()
    const expenses = getStorageItem('expenses', [])
    const newExpense = { ...expense, id: Date.now(), createdAt: new Date().toISOString() }
    expenses.push(newExpense)
    setStorageItem('expenses', expenses)
    return newExpense
  }
}

export const mockManagerApi = {
  getStaffPerformance: async (period) => {
    await delay()
    const users = getStorageItem('users', [])
    const orders = getStorageItem('orders', [])
    const staff = users.filter(u => ['WAITER', 'CASHIER'].includes(u.role))

    const now = new Date()
    let filteredOrders = orders

    if (period === 'daily') {
      filteredOrders = orders.filter(o => new Date(o.createdAt).toDateString() === now.toDateString())
    } else if (period === 'weekly') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      filteredOrders = orders.filter(o => new Date(o.createdAt) > weekAgo)
    } else if (period === 'monthly') {
      filteredOrders = orders.filter(o => new Date(o.createdAt).getMonth() === now.getMonth() && new Date(o.createdAt).getFullYear() === now.getFullYear())
    }

    return staff.map(s => {
      const staffOrders = filteredOrders.filter(o => o.waiterId === s.id || o.cashierId === s.id)
      return {
        ...s,
        customersServed: staffOrders.length,
        totalRevenue: staffOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0)
      }
    })
  },
  addExpense: async (expense) => {
    await delay()
    const expenses = getStorageItem('expenses', [])
    const newExpense = { ...expense, id: Date.now(), createdAt: new Date().toISOString() }
    expenses.push(newExpense)
    setStorageItem('expenses', expenses)
    return newExpense
  }
}

export const mockPaymentsApi = {
  create: async (body) => {
    await delay()
    return { success: true, message: 'Payment processed' }
  }
}
