import React, { useEffect, useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";
import { apiRequest } from "../api/client.js";

export default function FarmerDashboard() {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    id: null,
    name: "",
    description: "",
    price: "",
    quantity: "",
    unit: "kg",
    imageData: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    apiRequest("/products/my")
      .then((data) => {
        setProducts(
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
            farmerEmail: p.farmer_email,
            farmerName: p.farmer_name,
            phone: p.phone,
            whatsapp: p.whatsapp,
            imageData: p.image_url || "",
          }))
        );
      })
      .catch((err) => {
        console.error("Failed to load farmer products:", err);
      });
  }, [currentUser]);

  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      description: "",
      price: "",
      quantity: "",
      unit: "kg",
      imageData: "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        imageData: reader.result || "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.price || !form.quantity) {
      setError("Product name, price and quantity are required.");
      return;
    }

    const priceValue = parseFloat(form.price);
    if (Number.isNaN(priceValue) || priceValue <= 0) {
      setError("Price must be a positive number.");
      return;
    }

    const quantityValue = parseFloat(form.quantity);
    if (Number.isNaN(quantityValue) || quantityValue <= 0) {
      setError("Quantity must be a positive number.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: priceValue,
      quantity: quantityValue,
      unit: form.unit,
      image_url: form.imageData,
      area: currentUser?.area || "",
      city: currentUser?.city || "",
      pincode: currentUser?.pincode || "",
    };

    setSaving(true);
    try {
      if (form.id) {
        await apiRequest(`/products/${form.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      const refreshed = await apiRequest("/products/my");
      setProducts(
        refreshed.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          price: p.price,
          quantity: p.quantity,
          unit: p.unit,
          area: p.area,
          city: p.city,
          pincode: p.pincode,
          farmerEmail: p.farmer_email,
          farmerName: p.farmer_name,
          phone: p.phone,
          whatsapp: p.whatsapp,
          imageData: p.image_url || "",
        }))
      );
      resetForm();
    } catch (err) {
      console.error("Failed to save product:", err);
      setError(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      unit: product.unit || "kg",
      imageData: product.imageData || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    // Simple confirmation – in real world you might use a nicer UI dialog
    // eslint-disable-next-line no-restricted-globals
    const ok = window.confirm("Delete this product permanently?");
    if (!ok) return;
    try {
      await apiRequest(`/products/${id}`, { method: "DELETE" });
      const refreshed = await apiRequest("/products/my");
      setProducts(
        refreshed.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          price: p.price,
          quantity: p.quantity,
          unit: p.unit,
          area: p.area,
          city: p.city,
          pincode: p.pincode,
          farmerEmail: p.farmer_email,
          farmerName: p.farmer_name,
          phone: p.phone,
          whatsapp: p.whatsapp,
          imageData: p.image_url || "",
        }))
      );
      if (form.id === id) {
        resetForm();
      }
    } catch (err) {
      console.error("Failed to delete product:", err);
      setError(err.message || "Failed to delete product.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900 mb-1">
          Farmer dashboard
        </h1>
        <p className="text-sm text-slate-600">
          Publish what you are selling so buyers in{" "}
          <span className="font-semibold text-agri-dark">
            {currentUser?.area || "your area"},{" "}
            {currentUser?.city || "your city"}
          </span>{" "}
          can contact you directly.
        </p>
      </div>

      <div className="grid md:grid-cols-[1.2fr_1fr] gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-800 mb-3">
            {form.id ? "Update product" : "Add product"}
          </h2>

          {error && (
            <div className="mb-3 rounded-md bg-red-50 text-red-700 text-xs px-3 py-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                What are you selling?
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
                placeholder="Example: Tomatoes, Sugarcane, Basmati rice"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Product image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="block w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-agri-light file:text-agri-dark hover:file:bg-emerald-200"
              />
              {form.imageData && (
                <div className="mt-2">
                  <p className="text-[11px] text-slate-500 mb-1">
                    Preview:
                  </p>
                  <img
                    src={form.imageData}
                    alt="Preview"
                    className="h-24 w-32 object-cover rounded-md border border-slate-200"
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={2}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green resize-none"
                placeholder="Quality, variety, harvesting date, etc."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Price
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
                placeholder="Price per unit"
              />
            </div>

            <div className="grid grid-cols-[1.2fr_auto] gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Quantity available
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="quantity"
                  value={form.quantity}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
                  placeholder="Quantity"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Unit
                </label>
                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-lg px-2 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-agri-green focus:border-agri-green"
                >
                  <option value="kg">kg</option>
                  <option value="ton">ton</option>
                  <option value="quintal">quintal</option>
                  <option value="bag">bag</option>
                  <option value="litre">litre</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2 mt-1 flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-agri-green text-white text-sm font-semibold hover:bg-agri-dark"
              >
                {saving
                  ? "Saving..."
                  : form.id
                  ? "Update product"
                  : "Publish product"}
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
          <h2 className="text-sm font-semibold text-slate-800 mb-3">
            Your published products
          </h2>
          {products.length === 0 && (
            <p className="text-xs text-slate-500">
              No products published yet. Add your first product using the form on
              the left.
            </p>
          )}
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {products.map((p) => (
              <div
                key={p.id}
                className="border border-slate-100 rounded-lg px-3 py-2 text-xs flex gap-3"
              >
                {p.imageData && (
                  <img
                    src={p.imageData}
                    alt={p.name}
                    className="h-16 w-20 object-cover rounded-md border border-slate-200 flex-shrink-0"
                  />
                )}
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <div className="font-semibold text-slate-800">
                      {p.name}
                    </div>
                    <div className="font-semibold text-agri-dark">
                      ₹{p.price.toLocaleString()} / {p.unit}
                    </div>
                  </div>
                  {p.description && (
                    <p className="text-slate-600 mb-1 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                    <span>
                      Quantity: {p.quantity} {p.unit}
                    </span>
                    <span>
                      {p.area && `${p.area}, `} {p.city}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => handleEdit(p)}
                      className="px-2 py-1 rounded-md border border-slate-200 text-[11px] text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="px-2 py-1 rounded-md border border-red-200 text-[11px] text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

