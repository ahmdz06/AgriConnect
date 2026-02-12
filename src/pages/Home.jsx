import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="inline-flex px-3 py-1 rounded-full bg-agri-light text-agri-dark text-xs font-semibold mb-4">
            Direct from farm to your kitchen
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Connect farmers and buyers in your local area.
          </h1>
          <p className="text-slate-600 mb-6">
            AgriConnect helps farmers publish what they grow and lets nearby
            buyers discover fresh produce by area and city, then contact farmers
            instantly via phone or WhatsApp.
          </p>

          <div className="flex flex-wrap gap-3 mb-6">
            <Link
              to={currentUser ? (currentUser.role === "farmer" ? "/farmer" : "/buyer") : "/signup"}
              className="px-5 py-2.5 rounded-lg bg-agri-green text-white font-semibold hover:bg-agri-dark"
            >
              {currentUser ? "Go to dashboard" : "Get started"}
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Login
            </Link>
          </div>

          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Farmers publish crops with price and quantity.</li>
            <li>• Buyers filter by area and city to find nearby produce.</li>
            <li>• One tap to call or WhatsApp the farmer.</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h2 className="font-semibold text-slate-800 mb-4">
            How it works
          </h2>
          <ol className="space-y-4 text-sm text-slate-600">
            <li>
              <span className="font-semibold text-agri-dark">1. Farmers</span>{" "}
              register, verify phone by OTP, and share what they grow.
            </li>
            <li>
              <span className="font-semibold text-agri-dark">2. Buyers</span>{" "}
              sign up and see produce available around their location.
            </li>
            <li>
              <span className="font-semibold text-agri-dark">3. Connect</span>{" "}
              directly with farmers via call or WhatsApp.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

