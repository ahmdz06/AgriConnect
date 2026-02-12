import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";
import { apiRequest } from "../api/client.js";

function normalize(value) {
  return (value || "").trim().toLowerCase();
}

export default function BuyerDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [allProducts, setAllProducts] = useState([]);
  const [filters, setFilters] = useState({
    area: "",
    city: "",
    sortByLocation: true,
  });

  useEffect(() => {
    apiRequest("/products")
      .then((data) => {
        setAllProducts(
          data.map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            price: p.price,
            quantity: p.quantity,
            unit: p.unit,
            area: p.area,
            city: p.city,
            pincode: p.pincode,
            farmerName: p.farmer_name,
            farmerEmail: p.farmer_email,
            phone: p.phone,
            whatsapp: p.whatsapp,
            imageData: p.image_url || "",
          }))
        );
      })
      .catch((err) => {
        console.error("Failed to load products from API:", err);
      });
  }, []);

  const areas = useMemo(() => {
    const set = new Set();
    allProducts.forEach((p) => {
      if (p.area) {
        set.add(p.area);
      }
    });
    return Array.from(set);
  }, [allProducts]);

  const cities = useMemo(() => {
    const set = new Set();
    allProducts.forEach((p) => {
      if (p.city) {
        set.add(p.city);
      }
    });
    return Array.from(set);
  }, [allProducts]);

  const filteredProducts = useMemo(() => {
    let results = [...allProducts];
    const areaNorm = normalize(filters.area);
    const cityNorm = normalize(filters.city);

    if (areaNorm) {
      results = results.filter((p) => normalize(p.area) === areaNorm);
    }
    if (cityNorm) {
      results = results.filter((p) => normalize(p.city) === cityNorm);
    }

    if (filters.sortByLocation && currentUser) {
      const userArea = normalize(currentUser.area);
      const userCity = normalize(currentUser.city);
      results.sort((a, b) => {
        const aAreaMatch = normalize(a.area) === userArea;
        const bAreaMatch = normalize(b.area) === userArea;
        if (aAreaMatch !== bAreaMatch) return aAreaMatch ? -1 : 1;

        const aCityMatch = normalize(a.city) === userCity;
        const bCityMatch = normalize(b.city) === userCity;
        if (aCityMatch !== bCityMatch) return aCityMatch ? -1 : 1;

        return 0;
      });
    }

    return results;
  }, [allProducts, filters, currentUser]);

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      area: "",
      city: "",
      sortByLocation: true,
    });
  };

  const requireAuth = () => {
    if (!currentUser) {
      navigate("/login");
      return false;
    }
    return true;
  };

  const openWhatsApp = (product) => {
    if (!requireAuth()) return;
    const phone = (product.whatsapp || product.phone || "").replace(
      /[^0-9]/g,
      ""
    );
    if (!phone) return;
    const message = encodeURIComponent(
      `Hi ${product.farmerName || "farmer"}, I am interested in your product "${product.name}" listed on AgriConnect.`
    );
    const url = `https://wa.me/${phone}?text=${message}`;
    window.open(url, "_blank");
  };

  const callFarmer = (product) => {
    if (!requireAuth()) return;
    const phone = (product.phone || "").replace(/[^0-9]/g, "");
    if (!phone) return;
    window.location.href = `tel:${phone}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 mb-1">
            Browse products near you
          </h1>
          <p className="text-sm text-slate-600">
            Showing products from farmers around{" "}
            <span className="font-semibold text-agri-dark">
              {currentUser?.area || "your area"},{" "}
              {currentUser?.city || "your city"}
            </span>
            . Filter by area and city to narrow down.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
          <span className="px-2 py-1 rounded-full bg-agri-light text-agri-dark font-semibold">
            Farmers listed:{" "}
            {new Set(allProducts.map((p) => p.farmerEmail)).size}
          </span>
          <span className="px-2 py-1 rounded-full bg-slate-100 font-semibold">
            Products available: {allProducts.length}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-6">
        <div className="grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Filter by area
            </label>
            <select
              name="area"
              value={filters.area}
              onChange={handleFilterChange}
              className="w-full border border-slate-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
            >
              <option value="">All areas</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Filter by city
            </label>
            <select
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              className="w-full border border-slate-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
            >
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                name="sortByLocation"
                checked={filters.sortByLocation}
                onChange={handleFilterChange}
                className="h-4 w-4 text-agri-green border-slate-300 rounded"
              />
              Prioritize my area / city
            </label>
            <button
              type="button"
              onClick={handleClearFilters}
              className="self-start px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 && (
        <p className="text-sm text-slate-600">
          No products found for the selected filters. Try clearing filters or
          check back later as farmers publish new items.
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 flex flex-col justify-between"
          >
            <div>
              {p.imageData && (
                <div className="mb-2">
                  <img
                    src={p.imageData}
                    alt={p.name}
                    className="w-full h-32 object-cover rounded-lg border border-slate-100"
                  />
                </div>
              )}
              <div className="flex justify-between items-start mb-1.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  {p.name}
                </h2>
                <span className="text-xs font-semibold text-agri-dark bg-agri-light rounded-full px-2 py-0.5">
                  ₹{p.price.toLocaleString()} / {p.unit}
                </span>
              </div>
              {p.description && (
                <p className="text-xs text-slate-600 mb-2">{p.description}</p>
              )}
              <div className="flex justify-between text-[11px] text-slate-500 mb-2">
                <span>
                  Quantity: {p.quantity} {p.unit}
                </span>
                <span>
                  {p.area && `${p.area}, `} {p.city}
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Farmer:{" "}
                <span className="font-semibold text-slate-700">
                  {p.farmerName || p.farmerEmail}
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => callFarmer(p)}
                className="flex-1 min-w-[90px] px-3 py-1.5 rounded-lg bg-agri-green text-white text-xs font-semibold hover:bg-agri-dark"
              >
                Contact (Call)
              </button>
              <button
                type="button"
                onClick={() => openWhatsApp(p)}
                className="flex-1 min-w-[90px] px-3 py-1.5 rounded-lg border border-emerald-300 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Contact via WhatsApp
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

