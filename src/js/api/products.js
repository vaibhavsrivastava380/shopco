const BASE_URL = "https://dummyjson.com";

export async function fetchProducts({
  q = "",
  category = "",
  limit = 9,
  skip = 0,
  select = "",
  sortBy = "",
  order = "",
} = {}) {
  let url;

  if (q) {
    url = `${BASE_URL}/products/search?q=${encodeURIComponent(q)}&limit=${limit}&skip=${skip}`;
  } else if (category) {
    url = `${BASE_URL}/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`;
  } else {
    url = `${BASE_URL}/products?limit=${limit}&skip=${skip}`;
  }

  if (select) {
    url += `&select=${select}`;
  }

  if (sortBy) {
    url += `&sortBy=${sortBy}&order=${order || "asc"}`;
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch products: ${res.status}`);
  return res.json();
}

export async function fetchProductById(id) {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (!res.ok) throw new Error(`Product not found: ${res.status}`);
  return res.json();
}

export async function fetchCategories() {
  const res = await fetch(`${BASE_URL}/products/category-list`);
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}

export async function fetchProductsByCategory(category, limit = 9) {
  const res = await fetch(
    `${BASE_URL}/products/category/${encodeURIComponent(category)}?limit=${limit}`,
  );
  if (!res.ok)
    throw new Error(`Failed to fetch category products: ${res.status}`);
  return res.json();
}
