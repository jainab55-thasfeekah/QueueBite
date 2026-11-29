
"use strict";

/* =========================================
   QUEUEBITE - SMART CANTEEN ORDERING SYSTEM
   ========================================= */

const ADMIN_PASSWORD = "QueueBite@123";

const STORAGE = {
  menu: "queuebite_menu",
  orders: "queuebite_orders",
  cart: "queuebite_cart",
  counter: "queuebite_token_counter"
};

const defaultMenu = [
  { id: 1, name: "Veg Sandwich", price: 45, category: "Snacks", emoji: "🥪", available: true },
  { id: 2, name: "Cheese Burger", price: 70, category: "Snacks", emoji: "🍔", available: true },
  { id: 3, name: "Masala Dosa", price: 55, category: "Breakfast", emoji: "🥞", available: true },
  { id: 4, name: "Idli (2 pcs)", price: 30, category: "Breakfast", emoji: "🍘", available: true },
  { id: 5, name: "Veg Fried Rice", price: 80, category: "Meals", emoji: "🍚", available: true },
  { id: 6, name: "Chicken Rice", price: 100, category: "Meals", emoji: "🍗", available: true },
  { id: 7, name: "Paneer Roll", price: 65, category: "Snacks", emoji: "🌯", available: true },
  { id: 8, name: "French Fries", price: 50, category: "Snacks", emoji: "🍟", available: true },
  { id: 9, name: "Fresh Lime Juice", price: 25, category: "Drinks", emoji: "🍋", available: true },
  { id: 10, name: "Cold Coffee", price: 45, category: "Drinks", emoji: "🥤", available: true },
  { id: 11, name: "Veg Meals", price: 90, category: "Meals", emoji: "🍛", available: true },
  { id: 12, name: "Tea", price: 15, category: "Drinks", emoji: "☕", available: true }
];

function loadData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Storage error:", error);
    return fallback;
  }
}

let menu = loadData(STORAGE.menu, null);
let orders = loadData(STORAGE.orders, []);
let cart = loadData(STORAGE.cart, []);
let adminUnlocked = false;
let activeCategory = "All";

if (!Array.isArray(menu)) menu = null;
if (!Array.isArray(orders)) orders = [];
if (!Array.isArray(cart)) cart = [];

if (!menu) {
  menu = defaultMenu;
  saveData(STORAGE.menu, menu);
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    alert("Unable to save data in this browser. Please check browser storage.");
    console.error(error);
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function money(value) {
  return "₹" + Number(value || 0).toFixed(2).replace(/\.00$/, "");
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" :
    date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
}

function getNextToken() {
  let counter = Number(localStorage.getItem(STORAGE.counter) || 0) + 1;
  localStorage.setItem(STORAGE.counter, String(counter));
  return "QB-" + String(counter).padStart(3, "0");
}

function getTotalCartItems() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function getStatusClass(status) {
  return String(status).toLowerCase().replace(/\s+/g, "-");
}

/* =========================================
   PAGE NAVIGATION
   ========================================= */

function showPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageName);
  });

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageName);
  });

  if (pageName === "orders") renderMyOrders();
  if (pageName === "admin" && adminUnlocked) renderAdmin();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

/* =========================================
   FOOD MENU
   ========================================= */

function foodCard(item) {
  return `
    <article class="food-card">
      <div class="food-art">${escapeHTML(item.emoji)}</div>
      <div class="food-info">
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.category)}</p>
        <div class="food-bottom">
          <span class="food-price">${money(item.price)}</span>
          ${
            item.available
              ? `<button class="add-btn" data-add="${item.id}">+ Add</button>`
              : `<span class="sold-out">Unavailable</span>`
          }
        </div>
      </div>
    </article>
  `;
}

function renderMenu() {
  const searchInput = document.getElementById("searchMenu");
  const search = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = menu.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);

    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const grid = document.getElementById("menuGrid");

  if (grid) {
    grid.innerHTML = filtered.length
      ? filtered.map(foodCard).join("")
      : `<div class="empty-state">🍽️<br>No food items found.</div>`;
  }

  const categories = ["All", ...new Set(menu.map(item => item.category))];
  const categoryContainer = document.getElementById("categories");

  if (categoryContainer) {
    categoryContainer.innerHTML = categories.map(category => `
      <button class="category-btn ${activeCategory === category ? "active" : ""}"
        data-category="${escapeHTML(category)}">
        ${escapeHTML(category)}
      </button>
    `).join("");
  }

  const featured = document.getElementById("featuredMenu");
  if (featured) {
    const popular = menu.filter(item => item.available).slice(0, 3);
    featured.innerHTML = popular.length
      ? popular.map(foodCard).join("")
      : `<div class="empty-state">No food items available.</div>`;
  }

  document.querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => addToCart(Number(button.dataset.add)));
  });

  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderMenu();
    });
  });
}

document.getElementById("searchMenu").addEventListener("input", renderMenu);

/* =========================================
   CART MANAGEMENT
   ========================================= */

function addToCart(id) {
  const food = menu.find(item => item.id === id);

  if (!food || !food.available) {
    alert("This food item is currently unavailable.");
    return;
  }

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: food.id,
      name: food.name,
      price: Number(food.price),
      emoji: food.emoji,
      quantity: 1
    });
  }

  saveData(STORAGE.cart, cart);
  renderCart();
}

function changeQuantity(id, change) {
  const item = cart.find(product => product.id === id);
  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.id !== id);
  }

  saveData(STORAGE.cart, cart);
  renderCart();
}

function renderCart() {
  const count = document.getElementById("cartCount");
  const itemsContainer = document.getElementById("cartItems");
  const total = document.getElementById("cartTotal");

  if (count) count.textContent = getTotalCartItems();

  if (itemsContainer) {
    itemsContainer.innerHTML = cart.length
      ? cart.map(item => `
        <div class="cart-row">
          <span class="cart-emoji">${escapeHTML(item.emoji)}</span>
          <div class="cart-details">
            <strong>${escapeHTML(item.name)}</strong>
            <br><small>${money(item.price)} each</small>
          </div>
          <div class="quantity-controls">
            <button data-minus="${item.id}">−</button>
            <span>${item.quantity}</span>
            <button data-plus="${item.id}">+</button>
          </div>
        </div>
      `).join("")
      : `<div class="empty-state">🛒<br>Your cart is empty.</div>`;
  }

  if (total) total.textContent = money(getCartTotal());

  document.querySelectorAll("[data-minus]").forEach(button => {
    button.addEventListener("click", () =>
      changeQuantity(Number(button.dataset.minus), -1));
  });

  document.querySelectorAll("[data-plus]").forEach(button => {
    button.addEventListener("click", () =>
      changeQuantity(Number(button.dataset.plus), 1));
  });
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);

document.getElementById("cartDrawer").addEventListener("click", event => {
  if (event.target.id === "cartDrawer") closeCart();
});

/* =========================================
   PLACE ORDER
   ========================================= */

function placeOrder() {
  const customerInput = document.getElementById("customerName");
  const customerName = customerInput.value.trim();

  if (!cart.length) {
    alert("Your cart is empty. Please add food items first.");
    return;
  }

  if (!customerName) {
    alert("Please enter your name before placing the order.");
    customerInput.focus();
    return;
  }

  const token = getNextToken();

  const order = {
    id: Date.now(),
    token,
    customer: customerName,
    items: cart.map(item => ({ ...item })),
    total: getCartTotal(),
    status: "Pending",
    createdAt: new Date().toISOString()
  };

  orders.unshift(order);
  saveData(STORAGE.orders, orders);

  cart = [];
  saveData(STORAGE.cart, cart);
  customerInput.value = "";

  renderEverything();
  closeCart();

  document.getElementById("tokenNumber").textContent = token;
  document.getElementById("tokenMessage").textContent =
    "Thank you, " + customerName + "! Your order has been placed successfully.";

  document.getElementById("tokenModal").classList.add("open");
}

document.getElementById("checkoutButton").addEventListener("click", placeOrder);

document.getElementById("closeToken").addEventListener("click", () => {
  document.getElementById("tokenModal").classList.remove("open");
});

document.getElementById("viewOrdersButton").addEventListener("click", () => {
  document.getElementById("tokenModal").classList.remove("open");
  showPage("orders");
});

/* =========================================
   STUDENT ORDER TRACKING
   ========================================= */

function renderMyOrders() {
  const container = document.getElementById("orderList");

  if (!container) return;

  if (!orders.length) {
    container.innerHTML = `
      <div class="empty-state">
        🎟️<br><strong>No orders yet</strong>
        <p>Place your first order from the menu.</p>
      </div>`;
    return;
  }

  container.innerHTML = orders.map(order => `
    <article class="order-card">
      <div class="order-top">
        <div>
          <div class="token-label">${escapeHTML(order.token)}</div>
          <small>${formatDate(order.createdAt)}</small>
        </div>
        <span class="status ${getStatusClass(order.status)}">
          ${escapeHTML(order.status)}
        </span>
      </div>
      <p><strong>Items:</strong> ${
        order.items.map(item =>
          `${escapeHTML(item.name)} × ${item.quantity}`
        ).join(", ")
      }</p>
      <p><strong>Total:</strong> ${money(order.total)}</p>
    </article>
  `).join("");
}

/* =========================================
   ADMIN LOGIN AND DASHBOARD
   ========================================= */

document.getElementById("adminLoginButton").addEventListener("click", unlockAdmin);

document.getElementById("adminPassword").addEventListener("keydown", event => {
  if (event.key === "Enter") unlockAdmin();
});

function unlockAdmin() {
  const password = document.getElementById("adminPassword").value;

  if (password !== ADMIN_PASSWORD) {
    alert("Incorrect administrator password.");
    return;
  }

  adminUnlocked = true;
  document.getElementById("adminLogin").hidden = true;
  document.getElementById("adminPanel").hidden = false;
  document.getElementById("adminPassword").value = "";

  renderAdmin();
}

document.getElementById("adminLogout").addEventListener("click", () => {
  adminUnlocked = false;
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminPanel").hidden = true;
  document.getElementById("adminPassword").value = "";
});

/* =========================================
   ADMIN STATISTICS AND ORDER MANAGEMENT
   ========================================= */

function renderAdmin() {
  if (!adminUnlocked) return;

  const pending = orders.filter(order => order.status === "Pending").length;
  const completedSales = orders
    .filter(order => order.status === "Completed")
    .reduce((sum, order) => sum + Number(order.total), 0);

  document.getElementById("adminOrders").textContent = orders.length;
  document.getElementById("pendingOrders").textContent = pending;
  document.getElementById("totalSales").textContent = money(completedSales);

  renderAdminMenu();
  renderAdminOrders();
}

function renderAdminOrders() {
  const container = document.getElementById("adminOrderList");

  if (!orders.length) {
    container.innerHTML = `<div class="empty-state">📦<br>No orders have been placed yet.</div>`;
    return;
  }

  container.innerHTML = orders.map(order => `
    <div class="admin-order" style="align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:200px">
        <strong class="token-label">${escapeHTML(order.token)}</strong>
        <p><strong>Student:</strong> ${escapeHTML(order.customer)}</p>
        <p><strong>Items:</strong> ${
          order.items.map(item =>
            `${escapeHTML(item.name)} × ${item.quantity}`
          ).join(", ")
        }</p>
        <p><strong>Total:</strong> ${money(order.total)}</p>
        <p><strong>Placed:</strong> ${formatDate(order.createdAt)}</p>
        <p><span class="status ${getStatusClass(order.status)}">${escapeHTML(order.status)}</span></p>
      </div>
      <div style="min-width:145px">
        <label style="display:grid;gap:6px;font-size:12px;color:var(--muted)">
          Update status
          <select data-status="${order.id}">
            ${["Pending", "Preparing", "Ready", "Completed", "Cancelled"].map(status => `
              <option value="${status}" ${order.status === status ? "selected" : ""}>
                ${status}
              </option>
            `).join("")}
          </select>
        </label>
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-status]").forEach(select => {
    select.addEventListener("change", () => {
      const order = orders.find(item => item.id === Number(select.dataset.status));
      if (!order) return;

      order.status = select.value;
      saveData(STORAGE.orders, orders);
      renderEverything();
    });
  });
}

/* =========================================
   ADMIN MENU MANAGEMENT
   ========================================= */

function renderAdminMenu() {
  const container = document.getElementById("adminMenuList");

  container.innerHTML = menu.map(item => `
    <div class="admin-item">
      <div>
        <strong>${escapeHTML(item.emoji)} ${escapeHTML(item.name)}</strong>
        <br><small>${money(item.price)} • ${escapeHTML(item.category)}</small>
        <br><small>${item.available ? "Available" : "Unavailable"}</small>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button data-toggle="${item.id}">
          ${item.available ? "Disable" : "Enable"}
        </button>
        <button class="danger-btn" data-delete="${item.id}">Delete</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const item = menu.find(food => food.id === Number(button.dataset.toggle));
      if (!item) return;

      item.available = !item.available;
      saveData(STORAGE.menu, menu);
      renderEverything();
    });
  });

  document.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.delete);
      const item = menu.find(food => food.id === id);
      if (!item) return;

      if (!confirm(`Delete ${item.name} from the menu?`)) return;

      menu = menu.filter(food => food.id !== id);
      cart = cart.filter(food => food.id !== id);

      saveData(STORAGE.menu, menu);
      saveData(STORAGE.cart, cart);
      renderEverything();
    });
  });
}

document.getElementById("addFoodForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("foodName").value.trim();
  const price = Number(document.getElementById("foodPrice").value);
  const category = document.getElementById("foodCategory").value;
  const emoji = document.getElementById("foodEmoji").value.trim() || "🍽️";

  if (!name || !Number.isFinite(price) || price <= 0) {
    alert("Enter a valid food name and price.");
    return;
  }

  menu.push({
    id: Date.now(),
    name,
    price,
    category,
    emoji,
    available: true
  });

  saveData(STORAGE.menu, menu);
  event.target.reset();
  document.getElementById("foodEmoji").value = "🍽️";

  renderEverything();
  alert("Food item added successfully!");
});

/* =========================================
   HOME STATISTICS AND FULL REFRESH
   ========================================= */

function renderHomeStats() {
  document.getElementById("homeMenuCount").textContent = menu.length;
  document.getElementById("homeOrderCount").textContent = orders.length;
}

function renderEverything() {
  renderHomeStats();
  renderMenu();
  renderCart();
  renderMyOrders();

  if (adminUnlocked) renderAdmin();
}

/* =========================================
   START APPLICATION
   ========================================= */

function startQueueBite() {
  renderEverything();
  showPage("home");
  console.log("QueueBite loaded successfully.");
}

startQueueBite();
