import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import './Navbar.css';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            ShopSphere PK
          </Link>
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            {user ? (
              <>
                {user.type === 'customer' && (
                  <>
                    <Link to="/cart">Cart</Link>
                    <Link to="/orders">My Orders</Link>
                  </>
                )}
                {user.type === 'admin' && (
                  <Link to="/admin/dashboard">Admin Dashboard</Link>
                )}
                <span>Hello, {user.name || user.email}</span>
                <button onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
                <Link to="/admin/login">Admin</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
