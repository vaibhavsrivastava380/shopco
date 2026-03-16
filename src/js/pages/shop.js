import shopTemplate from "../../templates/pages/shop.hbs";
import productCardTemplate from "../../templates/components/product-card.hbs";
import { fetchProducts, fetchCategories } from "../api/products";

let currentPage = 1;
const itemsPerPage = 9;
let currentCategory = "";
let currentSort = "most-popular";
let currentSearch = "";

export async function renderShop(container, params = {}) {
  currentCategory = params.category || "";
  currentSearch = params.q || "";
  currentPage = 1;

  container.innerHTML = shopTemplate();

  const grid = document.querySelector("#shop-products-grid");
  const catList = document.querySelector("#filter-categories");
  const mobileCatList = document.querySelector("#mobile-filter-categories");
  const countLabel = document.querySelector("#shop-count-label");
  const sortSelect = document.querySelector("#sort-select");
  const searchInput = document.querySelector("#nav-search");
  const dropdownSearchInput = document.querySelector(
    "#nav-search-dropdown-input",
  );

  if (sortSelect) {
    sortSelect.value = currentSort;
  }

  if (searchInput) searchInput.value = currentSearch;
  if (dropdownSearchInput) dropdownSearchInput.value = currentSearch;

  try {
    const categories = await fetchCategories();
    const catHtml = categories
      .map(
        (cat) => `
      <div class="filters__category-item ${currentCategory === cat ? "active" : ""}" data-cat="${cat}">
        ${cat.replace(/-/g, " ")}
        <i class="bi bi-chevron-right"></i>
      </div>
    `,
      )
      .join("");
    catList.innerHTML = catHtml;
    mobileCatList.innerHTML = catHtml;

    [catList, mobileCatList].forEach((list) => {
      list.addEventListener("click", (e) => {
        const item = e.target.closest(".filters__category-item");
        if (item) {
          const clickedCat = item.dataset.cat;
          const isActive = item.classList.contains("active");

          if (isActive) {
            currentCategory = "";
          } else {
            currentCategory = clickedCat;
          }

          currentSearch = "";
          if (searchInput) searchInput.value = "";
          if (dropdownSearchInput) dropdownSearchInput.value = "";

          const url = new URL(window.location);
          url.searchParams.delete("q");
          if (currentCategory) {
            url.searchParams.set("category", currentCategory);
          } else {
            url.searchParams.delete("category");
          }
          window.history.replaceState({}, "", url);

          [catList, mobileCatList].forEach((lst) => {
            lst.querySelectorAll(".filters__category-item").forEach((i) => {
              i.classList.toggle("active", i.dataset.cat === currentCategory);
            });
          });

          currentPage = 1;
          loadProducts();
        }
      });
    });
  } catch (err) {
    console.error("Cats fetch error", err);
  }

  async function loadProducts() {
    grid.innerHTML = '<div class="skeleton-card"></div>'.repeat(itemsPerPage);

    try {
      const skip = (currentPage - 1) * itemsPerPage;

      let apiSortBy = "";
      let apiOrder = "";

      if (currentSort === "price-low") {
        apiSortBy = "price";
        apiOrder = "asc";
      } else if (currentSort === "price-high") {
        apiSortBy = "price";
        apiOrder = "desc";
      } else if (currentSort === "newest") {
        apiSortBy = "id";
        apiOrder = "desc";
      }

      const responseParams = {
        limit: itemsPerPage,
        skip: skip,
        sortBy: apiSortBy,
        order: apiOrder,
      };

      if (currentSearch) {
        responseParams.q = currentSearch;
      } else if (currentCategory) {
        responseParams.category = currentCategory;
      }

      const data = await fetchProducts(responseParams);

      let products = [...data.products];

      if (currentSort === "most-popular") {
        products.sort((a, b) => b.rating - a.rating);
      }

      if (products.length === 0) {
        grid.innerHTML = `<div class="shop-page__empty-search">
          <p class="shop-page__empty-text">No products found for "${currentSearch}".</p>
          <button class="shop-page__clear-btn" id="clear-search-btn">Clear Search</button>
        </div>`;
        const clearBtn = document.querySelector("#clear-search-btn");
        if (clearBtn) {
          clearBtn.onclick = () => {
            currentSearch = "";
            if (searchInput) searchInput.value = "";
            if (mobileSearchInput) mobileSearchInput.value = "";
            if (dropdownSearchInput) dropdownSearchInput.value = "";
            const url = new URL(window.location);
            url.searchParams.delete("q");
            window.history.replaceState({}, "", url);
            loadProducts();
          };
        }
        countLabel.innerText = "No results found";
        renderPagination(0);
        return;
      }

      grid.innerHTML = products
        .map((p) =>
          productCardTemplate({
            id: p.id,
            title: p.title,
            srcUrl: p.thumbnail,
            price: p.price,
            rating: p.rating,
            discountedPrice:
              p.discountPercentage > 0
                ? Math.round(p.price - (p.price * p.discountPercentage) / 100)
                : null,
            discountPercent:
              p.discountPercentage > 0
                ? Math.round(p.discountPercentage)
                : null,
          }),
        )
        .join("");

      const pageTitle = document.querySelector("#shop-page-title");
      if (pageTitle) {
        if (currentSearch) {
          pageTitle.innerText = `Search results for "${currentSearch}"`;
        } else {
          pageTitle.innerText = currentCategory
            ? currentCategory.replace(/-/g, " ")
            : "All Products";
        }
      }

      countLabel.innerText = `Showing ${skip + 1}-${Math.min(skip + products.length, data.total)} of ${data.total} Products`;

      renderPagination(data.total);
    } catch (err) {
      grid.innerHTML = "<p>Error loading products.</p>";
    }
  }

  function renderPagination(total) {
    const pContainer = document.querySelector("#pagination-pages");
    const prevBtn = document.querySelector("#page-prev");
    const nextBtn = document.querySelector("#page-next");
    const pWrapper = document.querySelector("#shop-pagination");

    if (!pContainer) return;

    if (total <= itemsPerPage) {
      if (pWrapper) pWrapper.classList.add("u-hide");
      return;
    } else {
      if (pWrapper) pWrapper.classList.remove("u-hide");
    }

    const totalPages = Math.ceil(total / itemsPerPage);
    let html = "";

    for (let i = 1; i <= totalPages; i++) {
      if (
        i <= 3 ||
        i === totalPages ||
        (i >= currentPage - 1 && i <= currentPage + 1)
      ) {
        html += `<button class="pagination-custom__page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
      } else if (i === 4 && totalPages > 5) {
        html += "<span>...</span>";
      }
    }

    pContainer.innerHTML = html;
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;

    pContainer.onclick = (e) => {
      const btn = e.target.closest("button");
      if (btn) {
        currentPage = parseInt(btn.dataset.page);
        window.scrollTo(0, 0);
        loadProducts();
      }
    };

    prevBtn.onclick = () => {
      if (currentPage > 1) {
        currentPage--;
        loadProducts();
      }
    };
    nextBtn.onclick = () => {
      if (currentPage < totalPages) {
        currentPage++;
        loadProducts();
      }
    };
  }

  loadProducts();

  const searchListener = (e) => {
    currentSearch = e.detail.q;

    if (searchInput) searchInput.value = currentSearch;
    if (dropdownSearchInput) dropdownSearchInput.value = currentSearch;

    if (currentSearch) {
      currentCategory = "";
      [catList, mobileCatList].forEach((lst) => {
        lst
          .querySelectorAll(".filters__category-item")
          .forEach((i) => i.classList.remove("active"));
      });
    }
    currentPage = 1;
    loadProducts();
  };
  window.addEventListener("shop:search", searchListener);

  sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    loadProducts();
  });

  const mobileBtn = document.querySelector("#mobile-filter-btn");
  const mobileDrawer = document.querySelector("#mobile-filters-drawer");
  const mobileClose = document.querySelector("#mobile-filter-close");

  if (mobileBtn) {
    mobileBtn.addEventListener("click", () => {
      mobileDrawer.classList.remove("u-hide");
      setTimeout(() => {
        mobileDrawer.classList.add("open");
      }, 10);
    });
  }

  const closeDrawer = () => {
    mobileDrawer.classList.remove("open");
    setTimeout(() => {
      mobileDrawer.classList.add("u-hide");
    }, 400);
  };

  if (mobileClose) mobileClose.addEventListener("click", closeDrawer);

  if (mobileDrawer) {
    mobileDrawer.addEventListener("click", (e) => {
      if (e.target === mobileDrawer) {
        closeDrawer();
      }
    });
  }
}
