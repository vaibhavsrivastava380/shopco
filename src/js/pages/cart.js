import cartTemplate from "../../templates/pages/cart.hbs";
import cartItemTemplate from "../../templates/components/cart-item.hbs";
import {
  getCart,
  getCartTotals,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  applyPromoCode,
  removePromoCode,
} from "../utils/cart";
import { showModal } from "../utils/modal";

export function renderCart(container) {
  container.innerHTML = cartTemplate();
  updateCartUI();

  container.onclick = (e) => {

    const removeBtn = e.target.closest("[data-remove-id]");
    if (removeBtn) {
      const id = parseInt(removeBtn.dataset.removeId);
      removeFromCart(id);
      updateCartUI();
    }

    const incBtn = e.target.closest('[data-qty-action="increase"]');
    if (incBtn) {
      const id = parseInt(incBtn.dataset.itemId);
      increaseQuantity(id);
      updateCartUI();
    }

    const decBtn = e.target.closest('[data-qty-action="decrease"]');
    if (decBtn) {
      const id = parseInt(decBtn.dataset.itemId);
      decreaseQuantity(id);
      updateCartUI();
    }

    const promoBtn = e.target.closest("#apply-promo-btn");
    if (promoBtn) {
      const input = document.querySelector("#promo-code-input");
      const code = input ? input.value.trim() : "";
      if (code) {
        const result = applyPromoCode(code);
        if (result.success) {
          updateCartUI();
        } else {
          showModal("Promo Code", result.message, false);
        }
      }
    }

    const removePromo = e.target.closest("#remove-promo-btn");
    if (removePromo) {
      removePromoCode();
      updateCartUI();
    }
  };
}

function updateCartUI() {
  const cart = getCart();
  const totals = getCartTotals();

  const emptyState = document.querySelector("#cart-empty-state");
  const cartContent = document.querySelector("#cart-content");
  const list = document.querySelector("#cart-items-list");

  if (cart.items.length === 0) {
    emptyState.classList.remove("u-hide");
    cartContent.classList.add("u-hide");
    return;
  }

  emptyState.classList.add("u-hide");
  cartContent.classList.remove("u-hide");

  list.innerHTML = cart.items
    .map((item) => {

      const templateData = {
        ...item,
        discountedPrice:
          item.discount?.percentage > 0
            ? Math.round(
                item.price - (item.price * item.discount.percentage) / 100,
              )
            : item.discount?.amount > 0
              ? item.price - item.discount.amount
              : null,
        discountPercent: item.discount?.percentage
          ? Math.round(item.discount.percentage)
          : null,
      };
      return cartItemTemplate(templateData);
    })
    .join('<hr class="hr-divider"/>');

  document.querySelector("#order-subtotal").innerText =
    `$${totals.subtotal.toFixed(2)}`;
  document.querySelector("#order-discount").innerText =
    `-$${totals.itemDiscount.toFixed(2)}`;
  document.querySelector("#order-discount-pct").innerText = totals.discountPct;
  document.querySelector("#order-total").innerText =
    `$${totals.total.toFixed(2)}`;

  const promoRow = document.querySelector("#promo-discount-row");
  const promoName = document.querySelector("#promo-code-name");
  const promoVal = document.querySelector("#promo-discount-val");

  if (totals.promoCode) {
    promoRow.classList.remove("u-hide");
    promoName.innerText = totals.promoCode.code;
    promoVal.innerText = `-$${totals.promoDiscount.toFixed(2)}`;
  } else {
    promoRow.classList.add("u-hide");
  }

  const promoWrapper = document.querySelector(".order-summary__promo");
  if (totals.promoCode) {
    promoWrapper.innerHTML = `
      <div class="order-summary__applied-promo">
        <div class="promo-tag">
          <i class="bi bi-tag"></i>
          <span>${totals.promoCode.code} (-${totals.promoCode.percentage}%)</span>
        </div>
        <button id="remove-promo-btn" class="remove-btn">Remove</button>
      </div>
    `;
  } else {
    promoWrapper.innerHTML = `
      <div class="order-summary__promo-input">
        <i class="bi bi-tag"></i>
        <input type="text" id="promo-code-input" placeholder="Add promo code" />
      </div>
      <button class="order-summary__promo-btn" id="apply-promo-btn">Apply</button>
    `;
  }
}
