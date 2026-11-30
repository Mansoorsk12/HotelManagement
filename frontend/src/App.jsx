import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Rooms from "./pages/admin/Rooms";
import Customers from "./pages/admin/Customers";
import Bookings from "./pages/admin/Bookings";
import UiTest from "./pages/UiTest";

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
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/ui-test" element={<UiTest />} />
      </Route>

      <Route path="*" element={<Navigate to="/rooms" replace />} />
    </Routes>
  );
}
