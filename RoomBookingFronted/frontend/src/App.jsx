import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ManagementLayout from './components/ManagementLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Rooms from './pages/Rooms'
import RoomBooking from './pages/RoomBooking'
import Restaurant from './pages/Restaurant'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import MyBookings from './pages/MyBookings'
import MyOrders from './pages/MyOrders'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminRooms from './pages/admin/AdminRooms'
import AdminMenu from './pages/admin/AdminMenu'
import AdminBookings from './pages/admin/AdminBookings'
import AdminOrders from './pages/admin/AdminOrders'
import AdminUsers from './pages/admin/AdminUsers'
import WaiterDashboard from './pages/waiter/WaiterDashboard'
import WaiterActiveServices from './pages/waiter/WaiterActiveServices'
import WaiterOrderForm from './pages/waiter/WaiterOrderForm'
import WaiterMenu from './pages/waiter/WaiterMenu'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import ManagerStaff from './pages/manager/ManagerStaff'
import ManagerMenu from './pages/manager/ManagerMenu'
import ManagerActivity from './pages/manager/ManagerActivity'
import ManagerTransactions from './pages/manager/ManagerTransactions'
import CashierDashboard from './pages/cashier/CashierDashboard'
import { useAuth } from './context/AuthContext'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-screen">Loading...</div>
  if (!user) return <Navigate to="/login" replace />

  // Force password change if required
  const mustChange = user?.requiresPasswordChange === true ||
    user?.requiresPasswordChange === 'true' ||
    user?.tempFlag === true // Just in case backend uses another name

  if (mustChange) {
    console.warn('ProtectedRoute: Permission Denied! User must change password.', user?.email)
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="rooms/:id/book" element={<RoomBooking />} />
        <Route path="restaurant" element={<Restaurant />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
        
        {/* Management Routes with Sidebar Shell */}
        <Route element={<ManagementLayout />}>
          <Route path="admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="admin/rooms" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminRooms /></ProtectedRoute>} />
          <Route path="admin/menu" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminMenu /></ProtectedRoute>} />
          <Route path="admin/bookings" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminBookings /></ProtectedRoute>} />
          <Route path="admin/orders" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminOrders /></ProtectedRoute>} />
          <Route path="admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
          <Route path="manager" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><ManagerDashboard /></ProtectedRoute>} />
          <Route path="manager/staff" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><ManagerStaff /></ProtectedRoute>} />
          <Route path="manager/menu" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><ManagerMenu /></ProtectedRoute>} />
          <Route path="manager/activity" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><ManagerActivity /></ProtectedRoute>} />
          <Route path="manager/transactions" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><ManagerTransactions /></ProtectedRoute>} />
          <Route path="manager/bookings" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><AdminBookings /></ProtectedRoute>} />
          <Route path="manager/orders" element={<ProtectedRoute allowedRoles={['MANAGER', 'ADMIN']}><AdminOrders /></ProtectedRoute>} />
          <Route path="cashier" element={<ProtectedRoute allowedRoles={['CASHIER']}><CashierDashboard /></ProtectedRoute>} />
          
          {/* Waiter Specific Tools also in Sidebar Shell */}
          <Route path="waiter" element={<ProtectedRoute allowedRoles={['WAITER']}><WaiterDashboard /></ProtectedRoute>} />
          <Route path="waiter/services" element={<ProtectedRoute allowedRoles={['WAITER']}><WaiterActiveServices /></ProtectedRoute>} />
          <Route path="waiter/order" element={<ProtectedRoute allowedRoles={['WAITER']}><WaiterOrderForm /></ProtectedRoute>} />
          <Route path="waiter/menu" element={<ProtectedRoute allowedRoles={['WAITER']}><WaiterMenu /></ProtectedRoute>} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
