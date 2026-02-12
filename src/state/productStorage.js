const PRODUCTS_KEY = "agri_products";

function readProducts() {
  const raw = localStorage.getItem(PRODUCTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getAllProducts() {
  return readProducts();
}

export function getProductsByFarmerEmail(email) {
  return readProducts().filter((p) => p.farmerEmail === email);
}

export function addProduct(product) {
  const current = readProducts();
  const next = [
    ...current,
    {
      id: Date.now().toString(),
      ...product,
    },
  ];
  writeProducts(next);
  return next;
}

export function updateProductById(id, updates) {
  const current = readProducts();
  const next = current.map((p) =>
    p.id === id
      ? {
          ...p,
          ...updates,
        }
      : p
  );
  writeProducts(next);
  return next;
}

export function deleteProductById(id) {
  const current = readProducts();
  const next = current.filter((p) => p.id !== id);
  writeProducts(next);
  return next;
}

