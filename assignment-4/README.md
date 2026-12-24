# Pandora E-Commerce Clone | Assignment 3

* **Student Name:** Momina Kashif
* **Roll Number:** FA24-BCS-057
* **Course:** Web Technologies (CSC336 — COMSATS University, Lahore Campus)

## Reference Website
Same reference site as Assignment 2:
* **Brand:** Pandora
* **Target URL:** [https://us.pandora.net](https://us.pandora.net)

## Features Implemented (Plain JavaScript — Lectures 11–15)
* **Dynamic Product Loading (`products.json` + Fetch API):** Products are loaded at page load using `fetch("products.json")` and rendered into `#product-grid` with `Array.prototype.map()`.
* **Interactive Cart (`index.html`, `product.html`, `cart.html`):** Clicking "Add to Cart" / "Add to Bag" updates the cart array, persists it via `localStorage` (`JSON.stringify` / `JSON.parse`), and updates the header badge count with `reduce()`.
* **Cart Management (`cart.html`):** Lists items dynamically, supports quantity updates (`+` / `-`) and item removal using `map()` and `filter()`, and recalculates the running total using `reduce()`.
* **Checkout Form Validation (`cart.html`):** Validates Name, Email, Phone, and Address using client-side regular expressions, displaying clear field-level errors and blocking submission on invalid input.

## Project Files
* `index.html`: Homepage with dynamic product grid and live cart badge.
* `product.html`: Doctor Doom Mask Charm detail page with working "Add to Bag" button.
* `cart.html`: Shopping bag page with quantity controls, running total, and regex-validated checkout form.
* `products.json`: Product catalog data for the 8 Marvel x Pandora items.
* `script.js`: All client-side JavaScript logic.
* `style.css`: Custom stylesheet from Assignment 2.