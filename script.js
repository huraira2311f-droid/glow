/* =========================
   GLOW WEBSITE JAVASCRIPT
========================= */

const products = [
    {
        id: 1,
        name: "Radiance Serum",
        category: "Skincare",
        price: 32,
        icon: "✨",
        description: "A lightweight serum for a fresh, luminous-looking complexion."
    },
    {
        id: 2,
        name: "Silk Lip Tint",
        category: "Makeup",
        price: 22,
        icon: "💄",
        description: "A soft and comfortable lip tint with a beautiful natural finish."
    },
    {
        id: 3,
        name: "Cloud Cream",
        category: "Skincare",
        price: 28,
        icon: "☁️",
        description: "A rich yet lightweight moisturizer for soft and hydrated skin."
    },
    {
        id: 4,
        name: "Glow Mist",
        category: "Skincare",
        price: 25,
        icon: "💧",
        description: "A refreshing face mist that adds instant-looking freshness."
    },
    {
        id: 5,
        name: "Velvet Blush",
        category: "Makeup",
        price: 24,
        icon: "🌸",
        description: "A buildable blush for a naturally flushed and radiant look."
    },
    {
        id: 6,
        name: "Silk Hair Oil",
        category: "Haircare",
        price: 30,
        icon: "🌿",
        description: "A nourishing hair oil designed to leave hair smooth and glossy."
    },
    {
        id: 7,
        name: "Bloom Perfume",
        category: "Fragrance",
        price: 45,
        icon: "🌷",
        description: "A soft floral fragrance created for everyday elegance."
    },
    {
        id: 8,
        name: "Golden Highlighter",
        category: "Makeup",
        price: 27,
        icon: "🌟",
        description: "A silky highlighter that gives your skin a radiant finish."
    }
];

let cart = JSON.parse(localStorage.getItem("glowCart")) || [];

let currentProduct = null;

/* =========================
   DOM ELEMENTS
========================= */

const productGrid = document.getElementById("productGrid");
const cartPanel = document.getElementById("cartPanel");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const overlay = document.getElementById("overlay");

const productModal = document.getElementById("productModal");
const modalName = document.getElementById("modalName");
const modalCategory = document.getElementById("modalCategory");
const modalDescription = document.getElementById("modalDescription");
const modalPrice = document.getElementById("modalPrice");
const modalImage = document.getElementById("modalImage");

const toast = document.getElementById("toast");

/* =========================
   LOADER
========================= */

window.addEventListener("load", () => {

    setTimeout(() => {
        document.getElementById("loader").classList.add("hide");
    }, 900);

    renderProducts();
    updateCart();
    setupRevealAnimation();

});

/* =========================
   PRODUCT RENDER
========================= */

function renderProducts(category = "All", search = "") {

    let filtered = products.filter(product => {

        const categoryMatch =
            category === "All" ||
            product.category === category;

        const searchMatch =
            product.name.toLowerCase().includes(search.toLowerCase()) ||
            product.category.toLowerCase().includes(search.toLowerCase());

        return categoryMatch && searchMatch;
    });

    productGrid.innerHTML = "";

    if (filtered.length === 0) {

        productGrid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:70px">
                <h3 style="font-family:var(--serif);font-size:30px">
                    No products found
                </h3>
                <p style="color:var(--muted);margin-top:10px">
                    Try another search.
                </p>
            </div>
        `;

        return;
    }

    filtered.forEach((product, index) => {

        const isLiked =
            JSON.parse(localStorage.getItem("glowWishlist") || "[]")
                .includes(product.id);

        const card = document.createElement("article");

        card.className = "product-card";

        card.style.animationDelay = `${index * 70}ms`;

        card.innerHTML = `

            <div class="product-image">

                <button
                    class="wishlist ${isLiked ? "liked" : ""}"
                    data-wishlist="${product.id}"
                >
                    ${isLiked ? "♥" : "♡"}
                </button>

                <div class="product-art"></div>

                <span
                    style="
                    position:absolute;
                    bottom:15px;
                    font-size:32px;
                    opacity:.75;
                    "
                >
                    ${product.icon}
                </span>

            </div>

            <div class="product-info">

                <div class="product-category">
                    ${product.category}
                </div>

                <h3 class="product-name">
                    ${product.name}
                </h3>

                <p class="product-description">
                    ${product.description}
                </p>

                <div class="product-bottom">

                    <strong class="product-price">
                        $${product.price.toFixed(2)}
                    </strong>

                    <button
                        class="add-btn"
                        data-add="${product.id}"
                        aria-label="Add to cart"
                    >
                        +
                    </button>

                </div>

            </div>
        `;

        productGrid.appendChild(card);
    });

    document.querySelectorAll("[data-add]").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.add);

            addToCart(id);

        });

    });

    document.querySelectorAll("[data-wishlist]").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.wishlist);

            toggleWishlist(id, button);

        });

    });

    document.querySelectorAll(".product-card").forEach(card => {

        card.addEventListener("click", event => {

            if (
                event.target.closest("[data-add]") ||
                event.target.closest("[data-wishlist]")
            ) {
                return;
            }

            const name =
                card.querySelector(".product-name").textContent;

            const product =
                products.find(item => item.name === name);

            if (product) {
                openProductModal(product);
            }

        });

    });
}

/* =========================
   FILTERS
========================= */

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter")
            .forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");

        renderProducts(button.dataset.filter);

    });

});

/* =========================
   CATEGORY CARDS
========================= */

document.querySelectorAll(".category-card").forEach(button => {

    button.addEventListener("click", () => {

        const category = button.dataset.category;

        document.querySelectorAll(".filter")
            .forEach(btn => btn.classList.remove("active"));

        const filter =
            document.querySelector(
                `.filter[data-filter="${category}"]`
            );

        if (filter) {
            filter.classList.add("active");
        }

        renderProducts(category);

        document.getElementById("shop")
            .scrollIntoView({ behavior: "smooth" });

    });

});

/* =========================
   CART
========================= */

function addToCart(id) {

    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();

    updateCart();

    showToast(`${product.name} added to your bag ✨`);

}

function updateCart() {

    const totalItems = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalItems;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">

                <div>🛍️</div>

                <h3>Your bag is empty</h3>

                <p>Add something beautiful.</p>

            </div>
        `;

    } else {

        cartItems.innerHTML = "";

        cart.forEach(item => {

            const element = document.createElement("div");

            element.className = "cart-item";

            element.innerHTML = `

                <div class="cart-item-image">
                    ${item.icon}
                </div>

                <div>

                    <div class="cart-item-name">
                        ${item.name}
                    </div>

                    <div class="cart-item-price">
                        $${item.price.toFixed(2)}
                    </div>

                    <div class="quantity">

                        <button
                            data-minus="${item.id}"
                        >
                            −
                        </button>

                        <span>
                            ${item.quantity}
                        </span>

                        <button
                            data-plus="${item.id}"
                        >
                            +
                        </button>

                    </div>

                </div>

                <button
                    class="remove-item"
                    data-remove="${item.id}"
                >
                    Remove
                </button>
            `;

            cartItems.appendChild(element);

        });

    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartTotal.textContent = `$${total.toFixed(2)}`;

    attachCartEvents();

}

function attachCartEvents() {

    document.querySelectorAll("[data-plus]").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.plus);

            const item = cart.find(item => item.id === id);

            if (item) {
                item.quantity++;
            }

            saveCart();
            updateCart();

        });

    });

    document.querySelectorAll("[data-minus]").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.minus);

            const item = cart.find(item => item.id === id);

            if (!item) return;

            item.quantity--;

            if (item.quantity <= 0) {

                cart = cart.filter(
                    cartItem => cartItem.id !== id
                );

            }

            saveCart();
            updateCart();

        });

    });

    document.querySelectorAll("[data-remove]").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.remove);

            cart = cart.filter(
                item => item.id !== id
            );

            saveCart();
            updateCart();

        });

    });

}

function saveCart() {

    localStorage.setItem(
        "glowCart",
        JSON.stringify(cart)
    );

}

/* =========================
   CART OPEN/CLOSE
========================= */

document.getElementById("cartBtn")
    .addEventListener("click", openCart);

document.getElementById("closeCart")
    .addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);

function openCart() {

    cartPanel.classList.add("open");
    overlay.classList.add("active");
    document.body.classList.add("no-scroll");

}

function closeCart() {

    cartPanel.classList.remove("open");
    overlay.classList.remove("active");
    document.body.classList.remove("no-scroll");

}

/* =========================
   PRODUCT MODAL
========================= */

function openProductModal(product) {

    currentProduct = product;

    modalName.textContent = product.name;

    modalCategory.textContent =
        product.category.toUpperCase();

    modalDescription.textContent =
        product.description;

    modalPrice.textContent =
        `$${product.price.toFixed(2)}`;

    modalImage.textContent =
        product.icon;

    productModal.classList.add("open");

    document.body.classList.add("no-scroll");

}

document.getElementById("modalClose")
    .addEventListener("click", closeProductModal);

productModal.addEventListener("click", event => {

    if (event.target === productModal) {
        closeProductModal();
    }

});

function closeProductModal() {

    productModal.classList.remove("open");

    document.body.classList.remove("no-scroll");

}

document.getElementById("modalAdd")
    .addEventListener("click", () => {

        if (!currentProduct) return;

        addToCart(currentProduct.id);

        closeProductModal();

        openCart();

    });

/* =========================
   WISHLIST
========================= */

function toggleWishlist(id, button) {

    let wishlist =
        JSON.parse(
            localStorage.getItem("glowWishlist") || "[]"
        );

    if (wishlist.includes(id)) {

        wishlist =
            wishlist.filter(item => item !== id);

        button.classList.remove("liked");
        button.textContent = "♡";

        showToast("Removed from wishlist");

    } else {

        wishlist.push(id);

        button.classList.add("liked");
        button.textContent = "♥";

        showToast("Added to wishlist ❤️");

    }

    localStorage.setItem(
        "glowWishlist",
        JSON.stringify(wishlist)
    );

}

/* =========================
   SEARCH
========================= */

const searchBox = document.getElementById("searchBox");
const searchInput = document.getElementById("searchInput");

document.getElementById("searchBtn")
    .addEventListener("click", () => {

        searchBox.classList.add("open");

        setTimeout(() => {
            searchInput.focus();
        }, 300);

    });

document.getElementById("closeSearch")
    .addEventListener("click", () => {

        searchBox.classList.remove("open");

        searchInput.value = "";

        renderProducts();

    });

searchInput.addEventListener("input", () => {

    document.querySelectorAll(".filter")
        .forEach(btn => btn.classList.remove("active"));

    document.querySelector(".filter[data-filter='All']")
        .classList.add("active");

    renderProducts("All", searchInput.value);

});

/* =========================
   MOBILE MENU
========================= */

const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");

menuBtn.addEventListener("click", () => {

    nav.classList.toggle("open");

});

document.querySelectorAll(".nav a").forEach(link => {

    link.addEventListener("click", () => {

        nav.classList.remove("open");

    });

});

/* =========================
   NEWSLETTER
========================= */

document.getElementById("newsletterForm")
    .addEventListener("submit", event => {

        event.preventDefault();

        const email =
            event.target.querySelector("input").value;

        if (email) {

            showToast("Welcome to the Glow community ✨");

            event.target.reset();

        }

    });

/* =========================
   CHECKOUT
========================= */

document.getElementById("checkoutBtn")
    .addEventListener("click", () => {

        if (cart.length === 0) {

            showToast("Your shopping bag is empty.");

            return;
        }

        showToast(
            "Checkout is ready to connect to your backend."
        );

    });

/* =========================
   TOAST
========================= */

let toastTimer;

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}

/* =========================
   SCROLL REVEAL
========================= */

function setupRevealAnimation() {

    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");

                        observer.unobserve(entry.target);

                    }

                });

            },
            {
                threshold: 0.12
            }
        );

    document
        .querySelectorAll(".reveal")
        .forEach(element => {

            observer.observe(element);

        });

}

/* =========================
   ESCAPE KEY
========================= */

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeCart();
        closeProductModal();

        searchBox.classList.remove("open");

    }

});