import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const linkStyle = ({ isActive }) => ({
  marginRight: 16,
  textDecoration: "none",
  fontWeight: isActive ? "bold" : "normal",
  color: isActive ? "#1d4ed8" : "#333",
});

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={{ display: "flex", alignItems: "center", padding: "1rem 2rem", borderBottom: "1px solid #ddd" }}>
      {user ? (
        <>
          <NavLink to="/rooms" style={linkStyle}>Rooms</NavLink>
          <NavLink to="/customers" style={linkStyle}>Customers</NavLink>
          <NavLink to="/bookings" style={linkStyle}>Bookings</NavLink>
          <span style={{ marginLeft: "auto" }}>
            {user.fullName} ({user.role})
          </span>
          <button onClick={handleLogout} style={{ marginLeft: 12 }}>Logout</button>
        </>
      ) : (
        <>
          <NavLink to="/login" style={linkStyle}>Login</NavLink>
          <NavLink to="/register" style={linkStyle}>Register</NavLink>
        </>
      )}
    </nav>
  );
}