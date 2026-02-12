import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const goToDashboard = () => {
    if (!currentUser) return;
    if (currentUser.role === "farmer") {
      navigate("/farmer");
    } else {
      navigate("/buyer");
    }
  };

  return (
    <nav className="w-full bg-white shadow-sm sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-agri-light text-agri-dark font-bold">
            AG
          </span>
          <span className="font-semibold text-lg text-slate-800">
            AgriConnect
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {!currentUser && (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-agri-dark"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 text-sm font-semibold text-white bg-agri-green hover:bg-agri-dark rounded-lg shadow-sm"
              >
                Sign up
              </Link>
            </>
          )}

          {currentUser && (
            <>
              <button
                onClick={goToDashboard}
                className="px-4 py-2 text-sm font-medium text-agri-dark bg-agri-light rounded-lg hover:bg-emerald-200"
              >
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

