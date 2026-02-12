import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Login from "./pages/Login.jsx";
import SignupRole from "./pages/SignupRole.jsx";
import FarmerSignup from "./pages/FarmerSignup.jsx";
import BuyerSignup from "./pages/BuyerSignup.jsx";
import FarmerDashboard from "./pages/FarmerDashboard.jsx";
import BuyerDashboard from "./pages/BuyerDashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<BuyerDashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignupRole />} />
          <Route path="/signup/farmer" element={<FarmerSignup />} />
          <Route path="/signup/buyer" element={<BuyerSignup />} />
          <Route
            path="/farmer"
            element={
              <ProtectedRoute role="farmer">
                <FarmerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/buyer"
            element={
              <ProtectedRoute role="buyer">
                <BuyerDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 text-[11px] text-slate-500 flex justify-between">
          <span>© {new Date().getFullYear()} AgriConnect</span>
          <span>Built with React & Tailwind CSS</span>
        </div>
      </footer>
    </div>
  );
}

