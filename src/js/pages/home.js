import homeTemplate from "../../templates/pages/home.hbs";
import productCardTemplate from "../../templates/components/product-card.hbs";
import reviewCardTemplate from "../../templates/components/review-card.hbs";
import { fetchProducts } from "../api/products";

export async function renderHome(container) {
  container.innerHTML = homeTemplate();

  const newArrivalsGrid = document.querySelector("#new-arrivals-grid");
  const topSellingGrid = document.querySelector("#top-selling-grid");
  const reviewsTrack = document.querySelector("#reviews-track");

  const skeletonHtml =
    '<div class="skeleton-card"><div class="skeleton-card__image"></div><div class="skeleton-card__title"></div><div class="skeleton-card__price"></div></div>';
  newArrivalsGrid.innerHTML = skeletonHtml.repeat(4);
  topSellingGrid.innerHTML = skeletonHtml.repeat(4);

  try {
    const [arrivalsData, topSellingData] = await Promise.all([
      fetchProducts({ limit: 4, skip: 0 }),
      fetchProducts({ limit: 4, skip: 4 }),
    ]);

    const mapProduct = (p) =>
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
          p.discountPercentage > 0 ? Math.round(p.discountPercentage) : null,
      });

    newArrivalsGrid.innerHTML = arrivalsData.products.map(mapProduct).join("");
    topSellingGrid.innerHTML = topSellingData.products.map(mapProduct).join("");
  } catch (err) {
    console.error("Failed to load products:", err);
    newArrivalsGrid.innerHTML = "<p>Error loading products.</p>";
    topSellingGrid.innerHTML = "<p>Error loading products.</p>";
  }

  const reviews = [
    {
      id: 1,
      user: "Sarah M.",
      rating: 5,
      content:
        "I'm blown away by the quality and style of the clothes I received from Shop.co. From casual wear to elegant dresses, every piece I've bought has exceeded my expectations.",
    },
    {
      id: 2,
      user: "Alex K.",
      rating: 5,
      content:
        "Finding clothes that align with my personal style used to be a challenge until I discovered Shop.co. The range of options they offer is truly remarkable.",
    },
    {
      id: 3,
      user: "James L.",
      rating: 5,
      content:
        "As someone who's always on the lookout for unique fashion pieces, I'm thrilled to have stumbled upon Shop.co. The selection of clothes is not only diverse but also on-point.",
    },
    {
      id: 4,
      user: "Moore R.",
      rating: 4.5,
      content:
        "I was skeptical at first, but after trying a few items, I'm now a loyal customer. Great quality, solid fit, and quick delivery every time.",
    },
    {
      id: 5,
      user: "Maria T.",
      rating: 5,
      content:
        "Shop.co made it easy to refresh my wardrobe with stylish essentials. Every order has looked exactly like the photos.",
    },
  ];

  reviewsTrack.innerHTML = reviews
    .map((r) => `<div class="reviews__item">${reviewCardTemplate(r)}</div>`)
    .join("");

  initCarousel();
  initCounters();
}

function initCarousel() {
  const track = document.querySelector("#reviews-track");
  const prev = document.querySelector("#reviews-prev");
  const next = document.querySelector("#reviews-next");
  if (!track || !prev || !next) return;

  const items = track.children;
  if (items.length === 0) return;

  let index = 0;

  function getVisibleCount() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function updateTrack() {
    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, items.length - visibleCount);

    if (index > maxIndex) index = maxIndex;
    if (index < 0) index = 0;

    const itemWidth = items[0].offsetWidth;
    const gap = 20;
    const moveAmount = index * (itemWidth + gap);

    track.style.transform = `translateX(-${moveAmount}px)`;

    prev.disabled = index === 0;
    next.disabled = index >= maxIndex;
  }

  next.addEventListener("click", () => {
    const visibleCount = getVisibleCount();
    const maxIndex = Math.max(0, items.length - visibleCount);
    if (index < maxIndex) {
      index++;
      updateTrack();
    }
  });

  prev.addEventListener("click", () => {
    if (index > 0) {
      index--;
      updateTrack();
    }
  });

  updateTrack();

  window.addEventListener("resize", updateTrack);
}

function initCounters() {
  const stats = document.querySelectorAll(".hero__stat-item-value");
  stats.forEach((el) => {
    const target = parseInt(el.dataset.countTo);
    let count = 0;
    const interval = setInterval(() => {
      count += Math.ceil(target / 50);
      if (count >= target) {
        el.innerText = target.toLocaleString() + "+";
        clearInterval(interval);
      } else {
        el.innerText = count.toLocaleString() + "+";
      }
    }, 30);
  });
}
