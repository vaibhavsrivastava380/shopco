export class Router {
  constructor(routes, mountPoint) {
    this.routes = routes;
    this.mountPoint = mountPoint;
    this.init();
  }

  init() {

    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[data-route]");
      if (link) {
        e.preventDefault();
        const route = link.getAttribute("data-route");
        const params = {};

        if (route === "product") {
          params.id = link.getAttribute("data-product-id");
        }

        this.navigate(route, params);
      }
    });

    window.addEventListener("popstate", () => {
      this.handleCurrentLocation();
    });

    this.handleCurrentLocation();
  }

  navigate(route, params = {}) {
    let path = "/";
    switch (route) {
      case "home":
        path = "/";
        break;
      case "shop":
        path = "/shop";
        break;
      case "cart":
        path = "/cart";
        break;
      case "product":
        path = `/product/${params.id}`;
        break;
      default:
        path = "/";
    }

    window.history.pushState(params, "", path);
    this.render(route, params);
    window.scrollTo(0, 0);
  }

  handleCurrentLocation() {
    const path = window.location.pathname;
    const search = new URLSearchParams(window.location.search);

    if (path === "/" || path === "/index.html") {
      this.render("home");
    } else if (path.startsWith("/shop")) {
      const category = search.get("category") || "";
      const q = search.get("q") || "";
      this.render("shop", { category, q });
    } else if (path.startsWith("/cart")) {
      this.render("cart");
    } else if (path.startsWith("/product/")) {
      const id = path.split("/").pop();
      this.render("product", { id });
    } else {
      this.render("home");
    }
  }

  render(route, params = {}) {
    const pageHandler = this.routes[route];
    if (pageHandler) {

      this.mountPoint.innerHTML = "";
      pageHandler(this.mountPoint, params);

      document
        .querySelectorAll(".navbar__menu-item, .navbar__drawer-nav a")
        .forEach((el) => {
          el.classList.toggle(
            "active",
            el.getAttribute("data-route") === route,
          );
        });
    }
  }
}
