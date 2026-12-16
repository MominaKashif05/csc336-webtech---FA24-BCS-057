// Assignment 3 | Momina Kashif (FA24-BCS-057)

// Load saved cart from localStorage, or start with an empty array (Lecture 14: JSON)
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];

// Save cart to localStorage and update the header badge
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

// Lecture 12 (reduce) + Lecture 13 (DOM): Update total item count in header
function updateCartCount() {
    const countElement = document.getElementById("cart-count");
    if (!countElement) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = totalItems;
}

// Add a product to the cart by its ID
function addToCart(productId) {
    const product = allProducts.find((item) => item.id === productId);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
}

// Lecture 15 (Fetch API + async/await): Load products from products.json
async function loadProducts() {
    try {
        const response = await fetch("products.json");
        if (!response.ok) {
            throw new Error("Failed to load products.json");
        }
        allProducts = await response.json();

        // Render product grid if we are on index.html
        const productGrid = document.getElementById("product-grid");
        if (productGrid) {
            renderProducts(allProducts);
        }
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

// Lecture 12 (map) + Lecture 13 (DOM & Events): Build product cards dynamically
function renderProducts(products) {
    const productGrid = document.getElementById("product-grid");

    const cardsHTML = products.map((product) => {
        const imageBlock = product.id === 1
            ? `<a href="product.html"><img src="${product.image}" class="card-img-top rounded-0" alt="${product.name}"></a>`
            : `<img src="${product.image}" class="card-img-top rounded-0" alt="${product.name}">`;

        const titleBlock = product.id === 1
            ? `<a href="product.html" class="text-decoration-none text-dark"><h6 class="card-title">${product.name}</h6></a>`
            : `<h6 class="card-title">${product.name}</h6>`;

        return `
            <div class="col">
                <div class="card h-100 border-0 product-card">
                    <div class="card-img-wrapper position-relative">
                        <i class="fa-regular fa-heart position-absolute top-0 end-0 m-3 text-secondary fs-5"></i>
                        ${imageBlock}
                    </div>
                    <div class="card-body d-flex flex-column">
                        ${titleBlock}
                        <p class="card-text">$${product.price.toFixed(2)}</p>
                        <button class="btn btn-outline-dark rounded-0 w-100 py-2 text-uppercase small fw-bold mt-auto add-to-cart-btn" data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    productGrid.innerHTML = cardsHTML;

    // Attach click events to all dynamically created "Add to Cart" buttons
    const buttons = document.querySelectorAll(".add-to-cart-btn");
    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            const id = Number(button.dataset.id);
            addToCart(id);
            button.textContent = "Added!";
            setTimeout(() => {
                button.textContent = "Add to Cart";
            }, 800);
        });
    });
}

// Lecture 12 (map, filter, reduce): Render cart items and running total on cart.html
function renderCart() {
    const cartContainer = document.getElementById("cart-items");
    const cartTotalElement = document.getElementById("cart-total");
    if (!cartContainer || !cartTotalElement) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="text-muted py-4">Your shopping bag is currently empty.</p>`;
        cartTotalElement.textContent = "$0.00";
        return;
    }

    const rowsHTML = cart.map((item) => {
        const subtotal = (item.price * item.quantity).toFixed(2);
        return `
            <div class="d-flex align-items-center justify-content-between border-bottom py-3 gap-3">
                <div class="d-flex align-items-center gap-3">
                    <img src="${item.image}" alt="${item.name}" width="70" height="70" class="object-fit-contain bg-light p-1">
                    <div>
                        <h6 class="mb-1">${item.name}</h6>
                        <p class="small text-muted mb-0">$${item.price.toFixed(2)} each</p>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-outline-dark rounded-0 qty-decrease" data-id="${item.id}">-</button>
                    <span class="px-2 fw-semibold">${item.quantity}</span>
                    <button class="btn btn-sm btn-outline-dark rounded-0 qty-increase" data-id="${item.id}">+</button>
                </div>
                <div class="text-end">
                    <p class="fw-bold mb-1">$${subtotal}</p>
                    <button class="btn btn-sm btn-link text-danger p-0 text-decoration-none remove-btn" data-id="${item.id}">Remove</button>
                </div>
            </div>
        `;
    }).join("");

    cartContainer.innerHTML = rowsHTML;

    // Running total computed with reduce()
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;

    // Quantity increase buttons
    document.querySelectorAll(".qty-increase").forEach((btn) => {
        btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), 1));
    });

    // Quantity decrease buttons
    document.querySelectorAll(".qty-decrease").forEach((btn) => {
        btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), -1));
    });

    // Remove item buttons
    document.querySelectorAll(".remove-btn").forEach((btn) => {
        btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)));
    });
}

// Change item quantity; remove item if quantity reaches 0 using filter()
function changeQuantity(productId, delta) {
    cart = cart.map((item) => {
        if (item.id === productId) {
            return { ...item, quantity: item.quantity + delta };
        }
        return item;
    });

    cart = cart.filter((item) => item.quantity > 0);
    saveCart();
    renderCart();
}

// Remove an item completely using filter()
function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
}

// Lecture 14 (Regular Expressions): Validate checkout form
function setupCheckoutForm() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const nameInput = document.getElementById("customer-name").value.trim();
        const emailInput = document.getElementById("customer-email").value.trim();
        const phoneInput = document.getElementById("customer-phone").value.trim();
        const addressInput = document.getElementById("customer-address").value.trim();

        const nameError = document.getElementById("name-error");
        const emailError = document.getElementById("email-error");
        const phoneError = document.getElementById("phone-error");
        const addressError = document.getElementById("address-error");
        const statusBox = document.getElementById("order-status");

        // Clear old messages
        nameError.textContent = "";
        emailError.textContent = "";
        phoneError.textContent = "";
        addressError.textContent = "";
        statusBox.innerHTML = "";

        // Regex patterns
        const nameRegex = /^[a-zA-Z\s]{2,50}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^\+?[0-9\s-]{10,15}$/;
        const addressRegex = /^.{5,}$/;

        let isValid = true;

        if (cart.length === 0) {
            statusBox.innerHTML = `<div class="alert alert-warning rounded-0 small">Your cart is empty. Add an item before checking out.</div>`;
            return;
        }

        if (!nameRegex.test(nameInput)) {
            nameError.textContent = "Please enter a valid name (letters and spaces only, at least 2 characters).";
            isValid = false;
        }

        if (!emailRegex.test(emailInput)) {
            emailError.textContent = "Please enter a valid email address (e.g., name@example.com).";
            isValid = false;
        }

        if (!phoneRegex.test(phoneInput)) {
            phoneError.textContent = "Please enter a valid phone number (10–15 digits, e.g., 0300-1234567).";
            isValid = false;
        }

        if (!addressRegex.test(addressInput)) {
            addressError.textContent = "Please enter a complete delivery address (at least 5 characters).";
            isValid = false;
        }

        if (isValid) {
            cart = [];
            saveCart();
            renderCart();
            form.reset();
            statusBox.innerHTML = `<div class="alert alert-success rounded-0 small">Thank you, ${nameInput}! Your order has been placed successfully.</div>`;
        }
    });
}

// Run when the page finishes loading
document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    loadProducts();
    renderCart();
    setupCheckoutForm();

    // Wire up the "Add to Bag" button on product.html
    const productAddBtn = document.getElementById("product-add-btn");
    if (productAddBtn) {
        productAddBtn.addEventListener("click", () => {
            const id = Number(productAddBtn.dataset.id);
            addToCart(id);
            productAddBtn.textContent = "Added to Bag!";
            setTimeout(() => {
                productAddBtn.textContent = "Add to Bag";
            }, 800);
        });
    }
});