// Assignment 4 | Momina Kashif (FA24-BCS-057)

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let allProducts = [];

// Show Login/Register links or logged-in user name at the top of every page
function renderAuthBar() {
    const token = localStorage.getItem("token");
    const userName = localStorage.getItem("userName");

    const bar = document.createElement("div");
    bar.className = "bg-dark text-white small py-1 px-4 d-flex justify-content-end align-items-center gap-3 position-relative";
    bar.style.zIndex = "9999";

    if (token && userName) {
        bar.innerHTML = `
            <span>Signed in as <strong>${userName}</strong></span>
            <button id="logout-btn" class="btn btn-sm btn-outline-light py-0 px-2 rounded-0">Logout</button>
        `;
    } else {
        bar.innerHTML = `
            <a href="login.html" class="text-white text-decoration-none">Log In</a>
            <span>|</span>
            <a href="register.html" class="text-white text-decoration-none">Register</a>
        `;
    }

    document.body.insertAdjacentElement("afterbegin", bar);

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("token");
            localStorage.removeItem("userName");
            window.location.reload();
        });
    }
}
// Save cart to localStorage and update the header badge
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
}

// Update total item count in header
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

// Fetch products from Express + MongoDB REST API (/api/products)
async function loadProducts() {
    try {
        const response = await fetch("/api/products");
        if (!response.ok) {
            throw new Error("Failed to load products from API");
        }
        allProducts = await response.json();

        const productGrid = document.getElementById("product-grid");
        if (productGrid) {
            renderProducts(allProducts);
        }

        // Also fetch single product details from /api/products/:id when on product.html
        const productAddBtn = document.getElementById("product-add-btn");
        if (productAddBtn) {
            const id = Number(productAddBtn.dataset.id);
            await fetch(`/api/products/${id}`);
        }
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

// Build product cards dynamically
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
                        ${titleBlock} <p class="card-text">$${product.price.toFixed(2)}</p>
                        <button class="btn btn-outline-dark rounded-0 w-100 py-2 text-uppercase small fw-bold mt-auto add-to-cart-btn" data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    productGrid.innerHTML = cardsHTML;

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

// Render cart items and running total on cart.html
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
                        <h6 class="mb-1">${item.name}</h6> <p class="small text-muted mb-0">$${item.price.toFixed(2)} each</p>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <button class="btn btn-sm btn-outline-dark rounded-0 qty-decrease" data-id="${item.id}">-</button>
                    <span class="px-2 fw-semibold">${item.quantity}</span>
                    <button class="btn btn-sm btn-outline-dark rounded-0 qty-increase" data-id="${item.id}">+</button> </div> <div class="text-end"> <p class="fw-bold mb-1">$${subtotal}</p>
                    <button class="btn btn-sm btn-link text-danger p-0 text-decoration-none remove-btn" data-id="${item.id}">Remove</button> </div> </div> `; }).join("");  cartContainer.innerHTML = rowsHTML;  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0); cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;

    document.querySelectorAll(".qty-increase").forEach((btn) => {
        btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), 1));
    });

    document.querySelectorAll(".qty-decrease").forEach((btn) => {
        btn.addEventListener("click", () => changeQuantity(Number(btn.dataset.id), -1));
    });

    document.querySelectorAll(".remove-btn").forEach((btn) => {
        btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.id)));
    });
}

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

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
}

// Validate checkout form and send order to protected POST /api/orders endpoint
function setupCheckoutForm() {
    const form = document.getElementById("checkout-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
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

        nameError.textContent = "";
        emailError.textContent = "";
        phoneError.textContent = "";
        addressError.textContent = "";
        statusBox.innerHTML = "";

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

        if (!isValid) return;

        // Check that the user is logged in before sending the order
        const token = localStorage.getItem("token");
        if (!token) {
            statusBox.innerHTML = `<div class="alert alert-warning rounded-0 small">Please <a href="login.html">log in</a> before placing an order.</div>`;
            return;
        }

        try {
            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    customerName: nameInput,
                    customerEmail: emailInput,
                    customerPhone: phoneInput,
                    shippingAddress: addressInput,
                    items: cart
                })
            });

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("userName");
                statusBox.innerHTML = `<div class="alert alert-warning rounded-0 small">Session expired. Please <a href="login.html">log in</a> again.</div>`;
                return;
            }

            if (!response.ok) {
                statusBox.innerHTML = `<div class="alert alert-danger rounded-0 small">${data.message}</div>`;
                return;
            }

            cart = [];
            saveCart();
            renderCart();
            form.reset();
            statusBox.innerHTML = `<div class="alert alert-success rounded-0 small">Thank you, ${nameInput}! Order #${data.orderId} has been placed successfully.</div>`;
        } catch (error) {
            console.error("Order error:", error);
            statusBox.innerHTML = `<div class="alert alert-danger rounded-0 small">Could not reach the server. Make sure node server.js is running.</div>`;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderAuthBar();
    updateCartCount();
    loadProducts();
    renderCart();
    setupCheckoutForm();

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