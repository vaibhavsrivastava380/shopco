export function registerHelpers(Handlebars) {

  Handlebars.registerHelper("renderStars", function (rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    let html = "";
    for (let i = 0; i < fullStars; i++) {
      html += '<i class="bi bi-star-fill rating-star"></i>';
    }
    if (halfStar) {
      html += '<i class="bi bi-star-half rating-star"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
      html += '<i class="bi bi-star rating-star"></i>';
    }
    return new Handlebars.SafeString(html);
  });

  Handlebars.registerHelper("formatRating", function (rating) {
    return Number(rating).toFixed(1);
  });

  Handlebars.registerHelper("eq", function (a, b) {
    return a === b;
  });

  Handlebars.registerHelper("times", function (n, block) {
    let accum = "";
    for (let i = 1; i <= n; ++i) accum += block.fn(i);
    return accum;
  });
}
