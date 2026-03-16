import productTemplate from "../../templates/pages/product.hbs";
import productCardTemplate from "../../templates/components/product-card.hbs";
import reviewCardTemplate from "../../templates/components/review-card.hbs";
import { fetchProductById, fetchProductsByCategory } from "../api/products";
import { addToCart } from "../utils/cart";
import { showModal } from "../utils/modal";

export async function renderProduct(container, params = {}) {
  const productId = params.id;
  container.innerHTML = productTemplate();

  const content = document.querySelector("#product-detail-content");
  const loading = document.querySelector("#product-loading");
  const errorMsg = document.querySelector("#product-error");

  loading.classList.remove("u-hide");

  try {
    const product = await fetchProductById(productId);
    loading.classList.add("u-hide");
    content.classList.remove("u-hide");

    document.querySelector("#product-title").innerText = product.title;
    document.querySelector("#product-breadcrumb-name").innerText =
      product.title;
    document.querySelector("#product-description").innerText =
      product.description;
    document.querySelector("#product-rating-value").innerText =
      `${product.rating}/5`;

    const starsContainer = document.querySelector("#product-stars");
    starsContainer.innerHTML = Array(5)
      .fill(0)
      .map((_, i) => {
        const starClass =
          i < Math.floor(product.rating)
            ? "bi-star-fill"
            : i < product.rating
              ? "bi-star-half"
              : "bi-star";
        return `<i class="bi ${starClass} rating-star"></i>`;
      })
      .join("");

    const pricing = document.querySelector("#product-pricing");
    if (product.discountPercentage > 0) {
      const disc = Math.round(
        product.price - (product.price * product.discountPercentage) / 100,
      );
      pricing.innerHTML = `
        <span class="price">$${disc}</span>
        <span class="price-original">$${product.price}</span>
        <span class="badge-discount">-${Math.round(product.discountPercentage)}%</span>
      `;
    } else {
      pricing.innerHTML = `<span class="price">$${product.price}</span>`;
    }

    const mainImg = document.querySelector("#product-main-img");
    const thumbs = document.querySelector("#product-thumbs");
    mainImg.src = product.images[0];

    thumbs.innerHTML = product.images
      .map(
        (img, i) => `
      <div class="product-detail__thumb ${i === 0 ? "active" : ""}" data-index="${i}">
        <img src="${img}" alt="Thumbnail ${i}" class="product-detail__thumb-img" loading="lazy" />
      </div>
    `,
      )
      .join("");

    thumbs.onclick = (e) => {
      const thumb = e.target.closest(".product-detail__thumb");
      if (thumb) {
        mainImg.src = product.images[thumb.dataset.index];
        thumbs
          .querySelectorAll(".product-detail__thumb")
          .forEach((t) => t.classList.remove("active"));
        thumb.classList.add("active");
      }
    };

    let qty = 1;
    const qtyVal = document.querySelector("#detail-qty-value");
    document.querySelector("#detail-qty-increase").onclick = () => {
      qty++;
      qtyVal.innerText = qty;
    };
    document.querySelector("#detail-qty-decrease").onclick = () => {
      if (qty > 1) {
        qty--;
        qtyVal.innerText = qty;
      }
    };

    document.querySelector("#add-to-cart-btn").onclick = () => {
      addToCart({
        id: product.id,
        name: product.title,
        srcUrl: product.thumbnail,
        price: product.price,
        discount: { percentage: product.discountPercentage },
        quantity: qty,
      });
      showModal("Success", "Product added to cart!");
    };

    const tabs = document.querySelector("#product-tabs");
    tabs.classList.remove("u-hide");
    tabs.querySelectorAll(".product-tabs__tab").forEach((btn) => {
      btn.onclick = () => {
        tabs
          .querySelectorAll(".product-tabs__tab")
          .forEach((b) => b.classList.remove("active"));
        tabs
          .querySelectorAll(".product-tabs__panel")
          .forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document
          .querySelector(`#tab-${btn.dataset.tab}`)
          .classList.add("active");
      };
    });

    const reviewsGrid = document.querySelector("#tab-reviews-grid");
    const dummyReviews = [
      {
        id: 1,
        user: "Samantha D.",
        rating: 5,
        content:
          "I absolutely love this t-shirt! The fabric feels so comfortable.",
        date: "August 14, 2023",
      },
      {
        id: 2,
        user: "Ethan R.",
        rating: 4,
        content:
          "Great design, though the shipping took a bit longer than expected.",
        date: "August 15, 2023",
      },
    ];
    reviewsGrid.innerHTML = dummyReviews
      .map((r) => reviewCardTemplate(r))
      .join("");

    const relatedGrid = document.querySelector("#related-products-grid");
    const related = await fetchProductsByCategory(product.category, 4);
    relatedGrid.innerHTML = related.products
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
        }),
      )
      .join("");

    setupImageZoom();
  } catch (err) {
    console.error("Error rendering product:", err);
    loading.classList.add("u-hide");
    container.innerHTML += `<p class="error">Product not found.</p>`;
  }
}

function setupImageZoom() {
  const container = document.querySelector("#zoom-img-container");
  const img = document.querySelector("#product-main-img");
  const lens = document.querySelector("#zoom-lens");

  if (!container || !img || !lens) return;

  const zoomLevel = 2.5;

  const getCursorPos = (e) => {
    const rect = container.getBoundingClientRect();
    const x = e.pageX - rect.left - window.scrollX;
    const y = e.pageY - rect.top - window.scrollY;
    return { x, y };
  };

  const moveLens = (e) => {
    const pos = getCursorPos(e);

    let x = pos.x - lens.offsetWidth / 2;
    let y = pos.y - lens.offsetHeight / 2;

    const maxX = container.offsetWidth - lens.offsetWidth;
    const maxY = container.offsetHeight - lens.offsetHeight;

    if (x > maxX) x = maxX;
    if (x < 0) x = 0;
    if (y > maxY) y = maxY;
    if (y < 0) y = 0;

    lens.style.left = `${x}px`;
    lens.style.top = `${y}px`;

    const bgX = pos.x * zoomLevel - lens.offsetWidth / 2;
    const bgY = pos.y * zoomLevel - lens.offsetHeight / 2;

    lens.style.backgroundPosition = `-${bgX}px -${bgY}px`;
  };

  const updateLensBackground = () => {
    lens.style.backgroundImage = `url('${img.src}')`;

    lens.style.backgroundSize = `${container.offsetWidth * zoomLevel}px ${container.offsetHeight * zoomLevel}px`;
  };

  const showZoom = (e) => {
    if (window.innerWidth <= 1024) return;
    updateLensBackground();
    lens.classList.add("is-active");
    moveLens(e);
  };

  const hideZoom = () => {
    lens.classList.remove("is-active");
  };

  container.addEventListener("mousemove", (e) => {
    if (lens.classList.contains("is-active")) {
      moveLens(e);
    }
  });

  container.addEventListener("mouseenter", showZoom);
  container.addEventListener("mouseleave", hideZoom);

  const observer = new MutationObserver(() => {
    if (lens.classList.contains("is-active")) {
      updateLensBackground();
    }
  });
  observer.observe(img, { attributes: true, attributeFilter: ["src"] });
}
