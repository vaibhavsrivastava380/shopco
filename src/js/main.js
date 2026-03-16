import "../scss/main.scss";

import navbarTemplate from "../templates/components/navbar.hbs";
import footerTemplate from "../templates/components/footer.hbs";
import topBannerTemplate from "../templates/components/top-banner.hbs";

import Handlebars from "handlebars/runtime";
import { registerHelpers } from "./hbs-helpers";
import { Router } from "./utils/router";
import { getCartCount } from "./utils/cart";
import { debounce } from "./utils/debounce";
import { showModal } from "./utils/modal";

import { renderHome } from "./pages/home";
import { renderShop } from "./pages/shop";
import { renderProduct } from "./pages/product";
import { renderCart } from "./pages/cart";

registerHelpers(Handlebars);

document.addEventListener("DOMContentLoaded", () => {
  const mountPoint = document.querySelector("#app");
  const navbarMount = document.querySelector("#navbar");
  const footerMount = document.querySelector("#footer");
  const bannerMount = document.querySelector("#top-banner");

  bannerMount.innerHTML = topBannerTemplate();
  navbarMount.innerHTML = navbarTemplate();
  footerMount.innerHTML = footerTemplate();

  const routes = {
    home: renderHome,
    shop: renderShop,
    product: renderProduct,
    cart: renderCart,
  };

  const router = new Router(routes, mountPoint);

  initGlobalListeners();
  initNewsletter();
  updateCartBadge();
});

function initGlobalListeners() {

  const closeBanner = document.querySelector("#close-banner");
  if (closeBanner) {
    closeBanner.onclick = () =>
      document.querySelector("#top-banner-el").classList.add("u-hide");
  }

  const hamburger = document.querySelector("#nav-hamburger");
  const drawer = document.querySelector("#nav-drawer");
  const drawerClose = document.querySelector("#nav-drawer-close");

  if (hamburger && drawer) {
    hamburger.onclick = () => drawer.classList.add("open");
    drawerClose.onclick = () => drawer.classList.remove("open");

    drawer.onclick = (e) => {
      if (e.target.closest("a")) drawer.classList.remove("open");
    };
  }

  const searchInput = document.querySelector("#nav-search");
  const dropdownSearchInput = document.querySelector(
    "#nav-search-dropdown-input",
  );
  const dropdownTrigger = document.querySelector("#nav-search-mobile-trigger");
  const searchDropdown = document.querySelector("#nav-search-dropdown");

  const handleSearch = debounce((e) => {
    const q = e.target.value.trim();
    const isShopPage = window.location.pathname.startsWith("/shop");

    if (searchInput) searchInput.value = e.target.value;
    if (dropdownSearchInput) dropdownSearchInput.value = e.target.value;

    if (isShopPage) {

      window.dispatchEvent(new CustomEvent("shop:search", { detail: { q } }));

      const url = new URL(window.location);
      if (q) {
        url.searchParams.set("q", q);
        url.searchParams.delete("category");
      } else {
        url.searchParams.delete("q");
      }
      window.history.replaceState({}, "", url);
    } else if (q) {

      window.history.pushState({}, "", `/shop?q=${encodeURIComponent(q)}`);
      window.dispatchEvent(new PopStateEvent("popstate"));

      if (searchDropdown) searchDropdown.classList.remove("open");
    }
  }, 400);

  if (searchInput) searchInput.addEventListener("input", handleSearch);
  if (dropdownSearchInput)
    dropdownSearchInput.addEventListener("input", handleSearch);

  if (dropdownTrigger && searchDropdown) {
    dropdownTrigger.onclick = (e) => {
      e.preventDefault();
      searchDropdown.classList.toggle("open");
      if (searchDropdown.classList.contains("open")) {
        setTimeout(() => dropdownSearchInput.focus(), 100);
      }
    };
  }

  window.addEventListener("cart:update", () => {
    updateCartBadge();
  });
}

function updateCartBadge() {
  const count = getCartCount();
  const badge = document.querySelector("#cart-badge");
  if (badge) {
    badge.innerText = count;
    if (count > 0) {
      badge.classList.remove("u-hide");
    } else {
      badge.classList.add("u-hide");
    }
  }
}

function initNewsletter() {
  const form = document.querySelector("#newsletter-form");
  const emailInput = document.querySelector("#newsletter-email");

  if (!form || !emailInput) return;

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      );
  };

  form.onsubmit = (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();

    if (!email) {
      showModal("Input Required", "Please enter an email address.", false);
      return;
    }

    if (!validateEmail(email)) {
      showModal("Invalid Email", "Please enter a valid email address.", false);
      return;
    }

    showModal(
      "Subscription Successful!",
      "Thank you for subscribing! You'll now receive our latest offers and updates.",
    );
    emailInput.value = "";
  };
}
