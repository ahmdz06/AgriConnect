import React from "react";
import { Link } from "react-router-dom";

export default function SignupRole() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h1 className="text-xl font-semibold text-slate-900 mb-1">
          Create your account
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Choose how you want to use AgriConnect.
        </p>

        <div className="grid md:grid-cols-2 gap-4">
          <Link
            to="/signup/farmer"
            className="border border-agri-light rounded-xl p-4 hover:border-agri-green hover:shadow-sm transition flex flex-col"
          >
            <span className="text-xs font-semibold text-agri-dark mb-1">
              Register as a Farmer
            </span>
            <p className="text-xs text-slate-600 flex-1">
              Publish what you are growing, set prices, and let nearby buyers
              contact you directly by call or WhatsApp.
            </p>
          </Link>

          <Link
            to="/signup/buyer"
            className="border border-slate-200 rounded-xl p-4 hover:border-agri-green hover:shadow-sm transition flex flex-col"
          >
            <span className="text-xs font-semibold text-slate-800 mb-1">
              Register as a Normal Buyer
            </span>
            <p className="text-xs text-slate-600 flex-1">
              Discover farmers around you, filter by area and city, and connect
              with them for fresh produce.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}

