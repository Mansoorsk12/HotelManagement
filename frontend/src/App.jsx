import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import DashboardPage from "./pages/DashboardPage";
import Rooms from "./pages/admin/Rooms";
import Customers from "./pages/admin/Customers";
import Bookings from "./pages/admin/Bookings";
import MyBookings from "./pages/customer/MyBookings";

const STAFF = ["ADMIN", "STAFF"];
const CUSTOMER = ["CUSTOMER"];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/customers" element={<RoleRoute roles={STAFF}><Customers /></RoleRoute>} />
        <Route path="/bookings" element={<RoleRoute roles={STAFF}><Bookings /></RoleRoute>} />
        <Route path="/my-bookings" element={<RoleRoute roles={CUSTOMER}><MyBookings /></RoleRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}