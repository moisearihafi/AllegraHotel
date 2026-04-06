const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const fetchWithAuth = async (url, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${BASE_URL}${url}`, {
        ...options,
        headers,
    });

    const data = await response.json();
    if (!response.ok) {
        const errorMsg = data.error || data.message || 'Something went wrong';
        throw new Error(errorMsg);
    }
    return data;
};

export const authApi = {
    login: (email, password) => fetchWithAuth('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    }),
    register: (payload) => fetchWithAuth('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
    }),
    me: () => fetchWithAuth('/auth/me'),
    changePassword: (currentPassword, newPassword) => fetchWithAuth('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
    }),
};

export const roomsApi = {
    list: (params) => {
        const query = new URLSearchParams(params).toString();
        return fetchWithAuth(`/rooms?${query}`);
    },
    getById: (id) => fetchWithAuth(`/rooms/${id}`),
    create: (body) => fetchWithAuth('/rooms', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    update: (id, body) => fetchWithAuth(`/rooms/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
    }),
    delete: (id) => fetchWithAuth(`/rooms/${id}`, {
        method: 'DELETE',
    }),
};

export const bookingsApi = {
    create: (body) => fetchWithAuth('/bookings', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    myBookings: () => fetchWithAuth('/bookings/my-bookings'),
    all: () => fetchWithAuth('/bookings'),
    updateStatus: (id, status, paymentStatus, cashierId) => fetchWithAuth(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, paymentStatus, cashierId }),
    }),
    checkIn: (id) => fetchWithAuth(`/bookings/${id}/check-in`, {
        method: 'PATCH'
    }),
    checkOut: (id) => fetchWithAuth(`/bookings/${id}/check-out`, {
        method: 'PATCH'
    }),
};

export const menuApi = {
    categories: () => fetchWithAuth('/menu/categories'),
    byCategory: (category) => fetchWithAuth(`/menu/category/${category}`),
    all: () => fetchWithAuth('/menu'),
    create: (body) => fetchWithAuth('/menu', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    update: (id, body) => fetchWithAuth(`/menu/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
    }),
    delete: (id) => fetchWithAuth(`/menu/${id}`, {
        method: 'DELETE',
    }),
};

export const ordersApi = {
    create: (body) => fetchWithAuth('/orders', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    myOrders: () => fetchWithAuth('/orders/my-orders'),
    all: () => fetchWithAuth('/orders'),
    updateStatus: (id, status, paymentStatus, cashierId) => fetchWithAuth(`/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, paymentStatus, cashierId }),
    }),
};

export const usersApi = {
    list: () => fetchWithAuth('/admin/users'),
    create: (body) => fetchWithAuth('/admin/users', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
    update: (id, body) => fetchWithAuth(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
    }),
    delete: (id) => fetchWithAuth(`/admin/users/${id}`, {
        method: 'DELETE',
    }),
};

export const adminApi = {
    getFinancialReport: () => fetchWithAuth('/admin/reports/financial'),
    getCustomerActivity: () => fetchWithAuth('/admin/customers/activity'),
    getStaffPerformance: (period) => fetchWithAuth(`/admin/reports/staff-performance?period=${period}`),
    addExpense: (expense) => fetchWithAuth('/admin/expenses', {
        method: 'POST',
        body: JSON.stringify(expense),
    }),
};

export const managerApi = {
    getStaffPerformance: (period) => fetchWithAuth(`/admin/reports/staff-performance?period=${period}`),
    addExpense: (expense) => fetchWithAuth('/admin/expenses', {
        method: 'POST',
        body: JSON.stringify(expense),
    }),
};

export const paymentsApi = {
    create: (body) => fetchWithAuth('/payments', {
        method: 'POST',
        body: JSON.stringify(body),
    }),
};
