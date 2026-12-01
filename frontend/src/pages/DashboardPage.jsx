import useAuth from "../hooks/useAuth";
import Dashboard from "./admin/Dashboard";
import CustomerDashboard from "./customer/CustomerDashboard";

export default function DashboardPage() {
  const { user } = useAuth();
  return user.role === "CUSTOMER" ? <CustomerDashboard /> : <Dashboard />;
}