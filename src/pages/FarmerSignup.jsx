import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function FarmerSignup() {
  const { registerFarmer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    whatsapp: "",
    area: "",
    city: "",
    pincode: "",
    address: "",
  });

  const [otpState, setOtpState] = useState({
    sent: false,
    code: "",
    input: "",
    verified: false,
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "phone" && !prev.whatsapp
        ? { whatsapp: value }
        : null),
    }));
  };

  const sendOtp = () => {
    if (!form.phone) {
      setError("Please enter phone number before requesting OTP.");
      return;
    }
    const code = generateOtp();
    setOtpState({
      sent: true,
      code,
      input: "",
      verified: false,
    });
    setError("");
  };

  const verifyOtp = () => {
    if (otpState.input.trim() === otpState.code) {
      setOtpState((prev) => ({ ...prev, verified: true }));
      setError("");
    } else {
      setError("Invalid OTP. Please check and try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password || !form.phone) {
      setError("Name, email, password and phone are required.");
      return;
    }

    if (!otpState.verified) {
      setError("Please verify your phone number by OTP before registering.");
      return;
    }

    const email = form.email.trim().toLowerCase();
    const payload = {
      name: form.name.trim(),
      email,
      password: form.password,
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim() || form.phone.trim(),
      area: form.area.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      address: form.address.trim(),
    };

    try {
      setSubmitting(true);
      await registerFarmer(payload);
      setSubmitting(false);
      navigate("/farmer");
    } catch (err) {
      setSubmitting(false);
      setError(err.message || "Registration failed.");
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h1 className="text-xl font-semibold text-slate-900 mb-1">
          Register as a Farmer
        </h1>
        <p className="text-sm text-slate-600 mb-4">
          Create your profile so buyers can find your farm and contact you.
        </p>

        {error && (
          <div className="mb-3 rounded-md bg-red-50 text-red-700 text-sm px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="Farmer name"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="Choose a strong password"
            />
          </div>

          <div className="md:col-span-2 grid md:grid-cols-[1.5fr_1fr] gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone number (OTP verification)
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
                placeholder="10-digit mobile number"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={sendOtp}
                className="w-full px-3 py-2.5 rounded-lg border border-agri-light text-xs font-semibold text-agri-dark hover:bg-agri-light/60"
              >
                {otpState.sent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>
          </div>

          {otpState.sent && (
            <div className="md:col-span-2 space-y-2">
              <p className="text-[11px] text-slate-500">
                For real deployment you would send this OTP via SMS. For now this
                demo shows the generated code here so you can test the flow.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-agri-light text-agri-dark text-xs font-semibold px-2 py-1">
                  Demo OTP code: {otpState.code}
                </span>
                <input
                  type="text"
                  maxLength={6}
                  value={otpState.input}
                  onChange={(e) =>
                    setOtpState((prev) => ({
                      ...prev,
                      input: e.target.value,
                    }))
                  }
                  className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-agri-green focus:border-agri-green"
                  placeholder="Enter OTP"
                />
                <button
                  type="button"
                  onClick={verifyOtp}
                  className="px-3 py-1.5 rounded-lg bg-agri-green text-white text-xs font-semibold hover:bg-agri-dark"
                >
                  Verify OTP
                </button>
                {otpState.verified && (
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    Phone number verified
                  </span>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              WhatsApp number
            </label>
            <input
              type="tel"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="Can be same as phone number"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Area
            </label>
            <input
              type="text"
              name="area"
              value={form.area}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="Village / area"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              City
            </label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="City / town"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Pincode
            </label>
            <input
              type="text"
              name="pincode"
              value={form.pincode}
              onChange={handleChange}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
              placeholder="Postal code"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Full address
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={2}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green resize-none"
              placeholder="Landmark, street, etc."
            />
          </div>

          <div className="md:col-span-2 flex items-center justify-between mt-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-agri-green text-white text-sm font-semibold hover:bg-agri-dark"
            >
              {submitting ? "Creating account..." : "Register as Farmer"}
            </button>
            <p className="text-[11px] text-slate-600">
              Already registered?{" "}
              <Link to="/login" className="font-semibold text-agri-green">
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

