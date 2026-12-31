const products = [
    {
        id: 1,
        name: "Elegant Lawn Suit",
        price: 3500,
        image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700"
    },
    {
        id: 2,
        name: "Premium Lawn Suit",
        price: 4200,
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAQnq46my6YD6Q3DNpBOEhs-nB7dVBJqhzHP8Ey1ZuOw&s=10"
    },
    {
        id: 3,
        name: "Luxury Lawn Suit",
        price: 5000,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700"
    }
];


let cart = [];

try {
    const saved = JSON.parse(localStorage.getItem("aylaCart"));

    if (Array.isArray(saved)) {
        cart = saved.filter(item =>
            products.some(p => p.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        ).map(item => ({
            id: item.id,
            quantity: item.quantity,
            size: item.size || "",
            color: item.color || ""
        }));
    }
} catch (error) {
    cart = [];
}


let wishlist = [];

try {
    const savedWishlist = JSON.parse(
        localStorage.getItem("aylaWishlist")
    );

    if (Array.isArray(savedWishlist)) {
        wishlist = [...new Set(savedWishlist)].filter(id =>
            products.some(p => p.id === id)
        );
    }
} catch (error) {
    wishlist = [];
}

function saveWishlist() {
    localStorage.setItem(
        "aylaWishlist",
        JSON.stringify(wishlist)
    );
}

function toggleWishlist(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
    } else {
        wishlist.push(id);
    }

    saveWishlist();
    renderWishlistButtons();
    renderWishlist();

    updateWishlistCount();
}

function updateWishlistCount() {
    const count = document.getElementById("wishlist-count");

    if (count) {
        count.textContent = wishlist.length;
    }
}

function renderWishlistButtons() {
    document.querySelectorAll(".product-card").forEach(card => {
        const button = card.querySelector(".wishlist-btn");

        if (!button) return;

        const id = Number(button.dataset.id);
        const isSaved = wishlist.includes(id);

        button.textContent = isSaved ? "♥" : "♡";
        button.classList.toggle("active", isSaved);
        button.setAttribute(
            "aria-label",
            isSaved ? "Remove from wishlist" : "Add to wishlist"
        );
    });
}

function renderWishlist() {
    const wishlistItems = document.getElementById("wishlist-items");

    if (!wishlistItems) return;

    const empty = document.getElementById("empty-wishlist");

    wishlistItems.innerHTML = "";

    if (wishlist.length === 0) {
        if (empty) empty.hidden = false;
        return;
    }

    if (empty) empty.hidden = true;

    wishlist.forEach(id => {
        const product = products.find(p => p.id === id);

        if (!product) return;

        const card = document.createElement("div");
        card.className = "product-card wishlist-card";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            "Rs. " + product.price.toLocaleString("en-PK");

        const view = document.createElement("a");
        view.href = "product.html?id=" + product.id;
        view.textContent = "VIEW DETAILS";
        view.className = "view-btn";

        const remove = document.createElement("button");
        remove.textContent = "Remove ♥";
        remove.className = "remove-btn";

        remove.addEventListener("click", () => {
            toggleWishlist(product.id);
        });

        card.append(img, name, price, view, remove);
        wishlistItems.appendChild(card);
    });
}


function saveCart() {
    localStorage.setItem("aylaCart", JSON.stringify(cart));
}

function updateCount() {
    const countElement = document.getElementById("cart-count");

    if (countElement) {
        countElement.textContent = cart.reduce(
            (sum, item) => sum + item.quantity, 0
        );
    }
}

function addToCart(id, quantity = 1, size = "", color = "") {
    const existing = cart.find(item =>
        item.id === id &&
        item.size === size &&
        item.color === color
    );

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: id,
            quantity: quantity,
            size: size,
            color: color
        });
    }

    saveCart();
    updateCount();

    alert("Product added to your shopping bag!");
}

function changeQuantity(index, amount) {
    if (!cart[index]) return;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

function renderCart() {
    updateCount();

    const cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    const empty = document.getElementById("empty-cart");
    const summary = document.getElementById("cart-summary");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        empty.hidden = false;
        summary.hidden = true;
        return;
    }

    empty.hidden = true;
    summary.hidden = false;

    let total = 0;

    cart.forEach((item, index) => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const itemTotal = product.price * item.quantity;
        total += itemTotal;

        const row = document.createElement("div");
        row.className = "cart-row";

        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        const details = document.createElement("div");
        details.className = "cart-product";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            "Rs. " + product.price.toLocaleString("en-PK");

        const variant = document.createElement("p");
        variant.textContent =
            "Size: " + (item.size || "Not selected") +
            " | Colour: " + (item.color || "Not selected");

        const quantity = document.createElement("div");
        quantity.className = "quantity";

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.addEventListener("click", () =>
            changeQuantity(index, -1)
        );

        const number = document.createElement("span");
        number.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () =>
            changeQuantity(index, 1)
        );

        quantity.append(minus, number, plus);

        const remove = document.createElement("button");
        remove.className = "remove-btn";
        remove.textContent = "Remove";
        remove.addEventListener("click", () =>
            removeFromCart(index)
        );

        details.append(name, price, variant, quantity, remove);

        const itemPrice = document.createElement("div");
        itemPrice.className = "cart-price";
        itemPrice.textContent =
            "Rs. " + itemTotal.toLocaleString("en-PK");

        row.append(img, details, itemPrice);
        cartItems.appendChild(row);
    });

    document.getElementById("cart-subtotal").textContent =
        "Rs. " + total.toLocaleString("en-PK");

    document.getElementById("cart-total").textContent =
        "Rs. " + total.toLocaleString("en-PK");
}


document.querySelectorAll(".product-card").forEach(card => {
    const addButton = card.querySelector(".add-btn");

    if (!addButton) return;

    const id = Number(addButton.dataset.id);

    const heart = document.createElement("button");
    heart.className = "wishlist-btn";
    heart.dataset.id = id;
    heart.type = "button";

    heart.addEventListener("click", () => {
        toggleWishlist(id);
    });

    card.appendChild(heart);
});

renderWishlistButtons();


document.querySelectorAll(".add-btn").forEach(button => {
    button.addEventListener("click", () => {
        addToCart(Number(button.dataset.id));
    });
});


const detailButton = document.getElementById("detail-add-btn");

if (detailButton) {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));
    const product = products.find(p => p.id === id);

    if (product) {
        document.getElementById("detail-name").textContent =
            product.name;

        document.getElementById("detail-price").textContent =
            "Rs. " + product.price.toLocaleString("en-PK");

        document.getElementById("detail-image").src = product.image;
        document.getElementById("detail-image").alt = product.name;

        detailButton.addEventListener("click", () => {
            const size = document.getElementById("size-select").value;
            const color = document.getElementById("color-select").value;

            const quantity = Number(
                document.getElementById("detail-quantity").value
            );

            if (!size || !color) {
                alert("Please select size and colour.");
                return;
            }

            if (!Number.isInteger(quantity) ||
                quantity < 1 || quantity > 10) {
                alert("Please select a quantity from 1 to 10.");
                return;
            }

            addToCart(id, quantity, size, color);
        });
    } else {
        document.getElementById("detail-name").textContent =
            "Product not found";

        detailButton.disabled = true;
    }
}


const searchInput = document.getElementById("search-input");

if (searchInput) {
    searchInput.addEventListener("input", () => {
        const search = searchInput.value.toLowerCase();
        let visible = 0;

        document.querySelectorAll(".product-card").forEach(card => {
            const name =
                card.querySelector("h3").textContent.toLowerCase();

            card.hidden = !name.includes(search);

            if (!card.hidden) visible++;
        });

        document.getElementById("no-results").hidden = visible !== 0;
    });
}


const checkoutButton = document.getElementById("checkout-btn");
const checkoutSection = document.getElementById("checkout-form-section");
const checkoutForm = document.getElementById("checkout-form");

if (checkoutButton && checkoutSection) {
    checkoutButton.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Your shopping bag is empty.");
            return;
        }

        checkoutSection.hidden = false;

        checkoutSection.scrollIntoView({
            behavior: "smooth"
        });
    });
}

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Your shopping bag is empty.");
            return;
        }

        const customerName = document.getElementById("customer-name").value.trim();
        const customerPhone = document.getElementById("customer-phone").value.trim();
        const customerCity = document.getElementById("customer-city").value.trim();
        const customerAddress = document.getElementById("customer-address").value.trim();

        if (!customerName || !customerPhone || !customerCity || !customerAddress) {
            alert("Please complete all required fields.");
            return;
        }

        let total = 0;

        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product) {
                total += product.price * item.quantity;
            }
        });

        const orderData = {
    name: customerName,
    city: customerCity,
    address: customerAddress,
    total: total
};

localStorage.setItem("aylaLastOrder", JSON.stringify(orderData));

cart = [];
saveCart();

checkoutForm.reset();

window.location.href = "confirmation.html";
    });
}

updateCount();
renderCart();
renderWishlist();
updateWishlistCount();
const categoryCards = document.querySelectorAll(".category-card");
const allProducts = document.querySelectorAll(".product-card");

categoryCards.forEach((card, index) => {
    card.addEventListener("click", function (event) {
        event.preventDefault();

        const categories = [
            "new-arrivals",
            "lawn",
            "three-piece",
            "unstitched"
        ];

        const selectedCategory = categories[index];

        allProducts.forEach(product => {
            const productCategory = product.dataset.category;

            product.style.display =
                selectedCategory === "new-arrivals" ||
                productCategory === selectedCategory
                    ? "block"
                    : "none";
        });

        document.querySelector("#collection").scrollIntoView({
            behavior: "smooth"
        });
    });
});
const showAllButton = document.querySelector("#show-all-products");

if (showAllButton) {
    showAllButton.addEventListener("click", function () {
        allProducts.forEach(product => {
            product.style.display = "";
        });

        document.querySelector("#collection").scrollIntoView({
            behavior: "smooth"
        });
    });
}
const sortProducts = document.querySelector("#sort-products");

if (sortProducts) {
    sortProducts.addEventListener("change", function () {
        const grid = document.querySelector("#product-grid");

        const products = Array.from(
            grid.querySelectorAll(".product-card")
        );

        if (this.value === "low-high") {
            products.sort((a, b) => {
                const priceA = Number(a.querySelector(".product-info p").textContent.replace(/[^\d]/g, ""));
                const priceB = Number(b.querySelector(".product-info p").textContent.replace(/[^\d]/g, ""));
                return priceA - priceB;
            });
        }

        if (this.value === "high-low") {
            products.sort((a, b) => {
                const priceA = Number(a.querySelector(".product-info p").textContent.replace(/[^\d]/g, ""));
                const priceB = Number(b.querySelector(".product-info p").textContent.replace(/[^\d]/g, ""));
                return priceB - priceA;
            });
        }

        products.forEach(product => grid.appendChild(product));
    });
}