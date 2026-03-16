const STORAGE_KEY = "shopco_cart";

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw
      ? JSON.parse(raw)
      : { items: [], totalQuantities: 0, promoCode: null };
  } catch {
    return { items: [], totalQuantities: 0, promoCode: null };
  }
}

function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));

  window.dispatchEvent(new CustomEvent("cart:update", { detail: cart }));
}

export function getCart() {
  return loadCart();
}

export function addToCart(item) {
  const cart = loadCart();

  const existing = cart.items.find((i) => i.id === item.id);

  if (existing) {
    existing.quantity += item.quantity || 1;
    cart.totalQuantities += item.quantity || 1;
  } else {
    cart.items.push({ ...item, quantity: item.quantity || 1 });
    cart.totalQuantities += item.quantity || 1;
  }

  saveCart(cart);
  return cart;
}

export function decreaseQuantity(id) {
  const cart = loadCart();
  const existing = cart.items.find((i) => i.id === id);

  if (!existing) return cart;

  if (existing.quantity <= 1) {
    cart.items = cart.items.filter((i) => i.id !== id);
    cart.totalQuantities = Math.max(0, cart.totalQuantities - 1);
  } else {
    existing.quantity -= 1;
    cart.totalQuantities -= 1;
  }

  saveCart(cart);
  return cart;
}

export function increaseQuantity(id) {
  return addToCart({ id, quantity: 1 });
}

export function removeFromCart(id) {
  const cart = loadCart();
  const item = cart.items.find((i) => i.id === id);

  if (!item) return cart;

  cart.totalQuantities = Math.max(0, cart.totalQuantities - item.quantity);
  cart.items = cart.items.filter((i) => i.id !== id);

  saveCart(cart);
  return cart;
}

export function clearCart() {
  const empty = { items: [], totalQuantities: 0, promoCode: null };
  saveCart(empty);
  return empty;
}

export function applyPromoCode(code) {
  const cart = loadCart();
  const validCodes = {
    VAIBHAV15: 15,
  };

  const upperCode = code.toUpperCase();
  if (validCodes[upperCode]) {
    cart.promoCode = {
      code: upperCode,
      percentage: validCodes[upperCode],
    };
    saveCart(cart);
    return { success: true, discount: validCodes[upperCode] };
  }

  return { success: false, message: "Invalid promo code" };
}

export function removePromoCode() {
  const cart = loadCart();
  cart.promoCode = null;
  saveCart(cart);
}

export function getCartTotals() {
  const cart = loadCart();

  let subtotal = 0;
  let discountedItemsTotal = 0;

  cart.items.forEach((item) => {
    const originalPrice = item.price * item.quantity;
    let unitDiscountedPrice = item.price;

    if (item.discount?.percentage > 0) {
      unitDiscountedPrice = Math.round(
        item.price - (item.price * item.discount.percentage) / 100,
      );
    } else if (item.discount?.amount > 0) {
      unitDiscountedPrice = Math.round(item.price - item.discount.amount);
    }

    subtotal += originalPrice;
    discountedItemsTotal += unitDiscountedPrice * item.quantity;
  });

  const itemDiscount = subtotal - discountedItemsTotal;
  let finalTotal = discountedItemsTotal;

  let promoDiscount = 0;
  if (cart.promoCode) {
    promoDiscount = (discountedItemsTotal * cart.promoCode.percentage) / 100;
    finalTotal = discountedItemsTotal - promoDiscount;
  }

  const totalDiscount = itemDiscount + promoDiscount;
  const discountPct =
    subtotal > 0 ? Math.round((totalDiscount / subtotal) * 100) : 0;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    itemDiscount: parseFloat(itemDiscount.toFixed(2)),
    promoDiscount: parseFloat(promoDiscount.toFixed(2)),
    discountPct,
    total: parseFloat(finalTotal.toFixed(2)),
    totalQuantities: cart.totalQuantities,
    promoCode: cart.promoCode,
  };
}

export function getCartCount() {
  return loadCart().totalQuantities;
}
