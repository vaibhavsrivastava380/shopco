# Shop.co E-Commerce

A modern E-Commerce application built with a high-performance frontend stack.

## Technical Stack

- **Bundler:** Webpack 5
- **Templating:** Handlebars (.hbs)
- **Styling:** SCSS (Sass) + Bootstrap 5 (Grid & Utilities only)
- **Language:** ES6 JavaScript (Vanilla)
- **API:** [DummyJSON](https://dummyjson.com/docs/products)
- **State Management:** localStorage (Cart persistence)
- **Git Hooks:** Husky

## Project Structure

```text
shopco-webpack/
├── src/
│   ├── assets/            # Static images & icons
│   ├── js/                # ES6 Logic
│   │   ├── api/           # fetch() wrappers
│   │   ├── hbs-helpers/   # Handlebars logic (stars, formatters)
│   │   ├── pages/         # Page-specific logic
│   │   └── utils/         # Router, Cart state, helper functions
│   ├── scss/              # Modular SCSS
│   │   ├── base/          # Variables, reset, typography
│   │   ├── components/    # Reusable component styles
│   │   ├── layout/        # Navbar, Footer, Banner
│   │   └── main.scss      # Main entry point (imports everything)
│   ├── templates/         # Handlebars Views
│   │   ├── components/    # Reusable snippets (cards, navbar)
│   │   └── pages/         # Full page layouts
│   └── index.html         # HTML shell
├── .husky/                # Git hooks
├── webpack.config.js      # Webpack environment config
└── package.json           # Dependencies and scripts
```

## How to Run

1. Install dependencies: `npm install`
2. Start development server: `npm run dev` (Runs at http://localhost:3001)
3. Build for production: `npm run build`
# shopco
