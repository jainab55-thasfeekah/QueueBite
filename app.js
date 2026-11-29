
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  query,
  where
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyAN5HqGDgUzVaRkQPD-SL_omNMZaGRxia4",
  authDomain: "queuebite-bbe43.firebaseapp.com",
  projectId: "queuebite-bbe43",
  storageBucket: "queuebite-bbe43.firebasestorage.app",
  messagingSenderId: "367024279542",
  appId: "1:367024279542:web:5ff1e53601e9ece8f481d7",
  measurementId: "G-F406WVLEBR"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);

const DEFAULT_MENU = [
  {id:1,name:"Veg Burger",price:60,category:"Snacks",emoji:"🍔"},
  {id:2,name:"Cheese Sandwich",price:55,category:"Snacks",emoji:"🥪"},
  {id:3,name:"Veg Fried Rice",price:90,category:"Meals",emoji:"🍚"},
  {id:4,name:"Masala Dosa",price:50,category:"Breakfast",emoji:"🥞"},
  {id:5,name:"Fresh Lime Juice",price:35,category:"Drinks",emoji:"🍋"},
  {id:6,name:"Cold Coffee",price:60,category:"Drinks",emoji:"🥤"},
  {id:7,name:"Paneer Roll",price:75,category:"Snacks",emoji:"🌯"},
  {id:8,name:"Mini Meals",price:100,category:"Meals",emoji:"🍱"},
  {id:9,name:"Idli Sambar",price:40,category:"Breakfast",emoji:"🥘"}
];

function load(key,fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function save(key,value) {
  localStorage.setItem(key,JSON.stringify(value));
}

let menu = load("qb_menu",DEFAULT_MENU);
let cart = load("qb_cart",[]);
let orders = [];
let activeCategory = "All";
let currentUser = null;
let isAdmin = false;
let pendingCheckout = null;
let stopOrdersListener = null;
let authReady = false;

const money = n => "₹" + Number(n || 0).toFixed(0);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g,c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function showPage(page) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active",p.id === page);
  });

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active",b.dataset.page === page);
  });

  if (page === "orders") renderOrders();
  if (page === "admin") renderAdmin();

  window.scrollTo({top:0,behavior:"smooth"});
}

document.addEventListener("click",e => {
  const nav = e.target.closest("[data-page]");
  const go = e.target.closest("[data-go]");

  if (nav) showPage(nav.dataset.page);
  if (go) showPage(go.dataset.go);
});

function foodCard(item) {
  return `
    <article class="food-card">
      <div class="food-art">${escapeHTML(item.emoji)}</div>
      <div class="food-info">
        <h3>${escapeHTML(item.name)}</h3>
        <p>${escapeHTML(item.category)}</p>
        <div class="food-bottom">
          <span class="food-price">${money(item.price)}</span>
          <button class="add-btn" data-add="${item.id}">+ Add</button>
        </div>
      </div>
    </article>`;
}

function renderMenu() {
  const search = $("searchMenu").value.toLowerCase();

  const filtered = menu.filter(item =>
    (activeCategory === "All" || item.category === activeCategory) &&
    item.name.toLowerCase().includes(search)
  );

  $("menuGrid").innerHTML = filtered.map(foodCard).join("") ||
    `<div class="empty-state">No food items found.</div>`;

  $("featuredMenu").innerHTML = menu.slice(0,3).map(foodCard).join("");
  $("homeMenuCount").textContent = menu.length;
  $("homeOrderCount").textContent = orders.length;

  const categories = ["All",...new Set(menu.map(x => x.category))];

  $("categories").innerHTML = categories.map(category => `
    <button class="category-btn ${activeCategory === category ? "active" : ""}"
      data-category="${escapeHTML(category)}">
      ${escapeHTML(category)}
    </button>
  `).join("");
}

$("searchMenu").addEventListener("input",renderMenu);

$("categories").addEventListener("click",e => {
  const button = e.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  renderMenu();
});

document.addEventListener("click",e => {
  const button = e.target.closest("[data-add]");
  if (!button) return;

  const item = menu.find(x => x.id === Number(button.dataset.add));
  if (!item) return;

  const existing = cart.find(x => x.id === item.id);

  if (existing) existing.qty++;
  else cart.push({...item,qty:1});

  save("qb_cart",cart);
  renderCart();
  $("cartDrawer").classList.add("open");
});

function getCartTotal() {
  return cart.reduce((sum,item) => sum + item.price * item.qty,0);
}

function renderCart() {
  $("cartCount").textContent =
    cart.reduce((sum,item) => sum + item.qty,0);

  $("cartTotal").textContent = money(getCartTotal());

  $("cartItems").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-row">
      <span class="cart-emoji">${escapeHTML(item.emoji)}</span>
      <div class="cart-details">
        <strong>${escapeHTML(item.name)}</strong><br>
        <small>${money(item.price)} each</small>
      </div>
      <div class="quantity-controls">
        <button data-qty="${item.id}" data-change="-1">−</button>
        <span>${item.qty}</span>
        <button data-qty="${item.id}" data-change="1">+</button>
      </div>
    </div>
  `).join("") : `<div class="empty-state">🛒<br>Your cart is empty.</div>`;
}

$("cartItems").addEventListener("click",e => {
  const button = e.target.closest("[data-qty]");
  if (!button) return;

  const item = cart.find(x => x.id === Number(button.dataset.qty));
  if (!item) return;

  item.qty += Number(button.dataset.change);

  if (item.qty <= 0) {
    cart = cart.filter(x => x.id !== item.id);
  }

  save("qb_cart",cart);
  renderCart();
});

$("cartButton").onclick = () => $("cartDrawer").classList.add("open");
$("closeCart").onclick = () => $("cartDrawer").classList.remove("open");

// Always make sure a student has an anonymous Firebase account.
async function ensureStudentLogin() {
  if (auth.currentUser && auth.currentUser.isAnonymous) {
    currentUser = auth.currentUser;
    return currentUser;
  }

  if (auth.currentUser && !auth.currentUser.isAnonymous) {
    await signOut(auth);
  }

  const result = await signInAnonymously(auth);
  currentUser = result.user;
  isAdmin = false;

  return currentUser;
}

// CHECKOUT
$("checkoutButton").onclick = async () => {
  if (!cart.length) {
    alert("Your cart is empty.");
    return;
  }

  const name = $("customerName").value.trim();

  if (!name) {
    alert("Please enter your name.");
    $("customerName").focus();
    return;
  }

  const button = $("checkoutButton");
  button.disabled = true;

  try {
    await ensureStudentLogin();

    pendingCheckout = {
      name,
      items: cart.map(item => ({...item})),
      total: getCartTotal()
    };

    $("paymentAmount").textContent = money(pendingCheckout.total);
    $("paymentReference").value = "";

    $("cartDrawer").classList.remove("open");
    $("paymentModal").classList.add("open");

  } catch (error) {
    console.error("Student login error:",error);
    alert("Could not connect to Firebase: " + error.message);
  } finally {
    button.disabled = false;
  }
};

function closePayment() {
  $("paymentModal").classList.remove("open");
}

$("closePayment").onclick = closePayment;
$("cancelPayment").onclick = closePayment;

// SUBMIT ORDER TO FIRESTORE
$("confirmPayment").onclick = async () => {
  if (!pendingCheckout) {
    alert("Your checkout session has expired. Please try again.");
    return;
  }

  const button = $("confirmPayment");
  button.disabled = true;
  button.textContent = "Submitting order...";

  try {
    // Confirm the current Firebase user before writing.
    const student = await ensureStudentLogin();

    const token = "QB-" + Date.now().toString().slice(-6);
    const reference = $("paymentReference").value.trim();

    const orderData = {
      token: token,
      userId: student.uid,
      name: pendingCheckout.name,
      items: pendingCheckout.items,
      total: Number(pendingCheckout.total),
      reference: reference,
      paymentStatus: "Claim submitted - verify manually",
      status: "Pending",
      date: new Date().toLocaleString("en-IN"),
      createdAt: serverTimestamp()
    };

    // This line actually creates the order in Firestore.
    const savedOrder = await addDoc(collection(db,"orders"),orderData);

    console.log("QueueBite order saved. Firestore ID:",savedOrder.id);

    cart = [];
    save("qb_cart",cart);
    renderCart();
    renderMenu();

    pendingCheckout = null;
    closePayment();

    $("tokenNumber").textContent = token;
    $("tokenMessage").textContent =
      "Your order has been submitted. Payment is awaiting manual verification.";

    $("tokenModal").classList.add("open");

  } catch (error) {
    console.error("QUEUEBITE ORDER ERROR:",error);

    alert(
      "ORDER NOT SAVED.\n\n" +
      "Firebase error: " + error.code + "\n\n" +
      error.message +
      "\n\nPlease check the Firestore rules."
    );

  } finally {
    button.disabled = false;
    button.textContent = "Submit payment claim (demo)";
  }
};

$("closeToken").onclick = () => $("tokenModal").classList.remove("open");

$("viewOrdersButton").onclick = () => {
  $("tokenModal").classList.remove("open");
  showPage("orders");
};

// REAL-TIME ORDERS
function listenForOrders(user,admin) {
  if (stopOrdersListener) {
    stopOrdersListener();
    stopOrdersListener = null;
  }

  const ordersRef = collection(db,"orders");

  const orderQuery = admin
    ? ordersRef
    : query(ordersRef,where("userId","==",user.uid));

  stopOrdersListener = onSnapshot(orderQuery,snapshot => {
    orders = snapshot.docs.map(item => ({
      id:item.id,
      ...item.data()
    }));

    orders.sort((a,b) => {
      const timeA = a.createdAt?.toMillis?.() || 0;
      const timeB = b.createdAt?.toMillis?.() || 0;
      return timeB - timeA;
    });

    renderOrders();
    renderMenu();

    if (isAdmin) renderAdmin();

  },error => {
    console.error("Order listener error:",error);
    alert("Could not load orders: " + error.message);
  });
}

function renderOrders() {
  $("orderList").innerHTML = orders.length ? orders.map(order => `
    <article class="order-card">
      <div class="order-top">
        <div>
          <span class="token-label">${escapeHTML(order.token)}</span>
          <p>${escapeHTML(order.date)}</p>
        </div>
        <span class="status ${String(order.status || "").toLowerCase()}">
          ${escapeHTML(order.status)}
        </span>
      </div>
      <p><strong>Customer:</strong> ${escapeHTML(order.name)}</p>
      <p>${(order.items || []).map(item =>
        `${escapeHTML(item.name)} × ${item.qty}`
      ).join(", ")}</p>
      <p><strong>Total:</strong> ${money(order.total)}</p>
      <p><strong>Payment:</strong> ${escapeHTML(order.paymentStatus)}</p>
      ${order.reference
        ? `<p><strong>Reference:</strong> ${escapeHTML(order.reference)}</p>`
        : ""}
    </article>
  `).join("") : `
    <div class="empty-state">
      🎟️<br>No orders yet. Visit the menu to place your first order.
    </div>`;
}

// ADMIN LOGIN
$("adminLoginButton").onclick = async () => {
  const email = $("adminEmail").value.trim();
  const password = $("adminPassword").value;

  if (!email || !password) {
    alert("Enter the administrator email and password.");
    return;
  }

  const button = $("adminLoginButton");
  button.disabled = true;

  try {
    const result = await signInWithEmailAndPassword(auth,email,password);
    const adminDoc = await getDoc(doc(db,"admins",result.user.uid));

    if (!adminDoc.exists()) {
      await signOut(auth);
      alert("Admin access not found. Check that the admins document ID exactly matches this user's Firebase UID.");
      return;
    }

    currentUser = result.user;
    isAdmin = true;
    listenForOrders(currentUser,true);
    renderAdmin();

  } catch (error) {
    console.error("Admin login error:",error);
    alert("Admin login failed: " + error.message);
  } finally {
    button.disabled = false;
  }
};

$("adminPassword").addEventListener("keydown",e => {
  if (e.key === "Enter") $("adminLoginButton").click();
});

function renderAdmin() {
  $("adminLogin").hidden = isAdmin;
  $("adminPanel").hidden = !isAdmin;

  if (!isAdmin) return;

  $("adminOrders").textContent = orders.length;

  $("pendingOrders").textContent = orders.filter(order =>
    order.status === "Pending" || order.status === "Preparing"
  ).length;

  $("totalSales").textContent = money(
    orders.filter(order => order.paymentStatus === "Verified")
      .reduce((sum,order) => sum + Number(order.total || 0),0)
  );

  $("adminMenuList").innerHTML = menu.map(item => `
    <div class="admin-item">
      <span>${escapeHTML(item.emoji)} ${escapeHTML(item.name)} — ${money(item.price)}</span>
      <button class="danger-btn" data-delete-food="${item.id}">Delete</button>
    </div>
  `).join("") || "No menu items.";

  $("adminOrderList").innerHTML = orders.map(order => `
    <div class="admin-order">
      <div>
        <strong>${escapeHTML(order.token)} — ${escapeHTML(order.name)}</strong>
        <p>${money(order.total)} · ${escapeHTML(order.paymentStatus)}</p>
        <small>${escapeHTML(order.date)}
          ${order.reference ? " · Reference: " + escapeHTML(order.reference) : ""}
        </small>
      </div>
      <div class="admin-actions">
        <select data-order-status="${order.id}">
          ${["Pending","Preparing","Ready","Completed","Cancelled"].map(status => `
            <option ${order.status === status ? "selected" : ""}>${status}</option>
          `).join("")}
        </select>
        <select data-payment-status="${order.id}">
          ${[
            "Claim submitted - verify manually",
            "Verified",
            "Rejected"
          ].map(status => `
            <option ${order.paymentStatus === status ? "selected" : ""}>${status}</option>
          `).join("")}
        </select>
      </div>
    </div>
  `).join("") || "No orders have been placed.";
}

// UPDATE ORDER STATUS / PAYMENT STATUS
$("adminOrderList").addEventListener("change",async e => {
  const status = e.target.closest("[data-order-status]");
  const payment = e.target.closest("[data-payment-status]");

  const id = status?.dataset.orderStatus ||
             payment?.dataset.paymentStatus;

  if (!id) return;

  try {
    const changes = {};

    if (status) changes.status = status.value;
    if (payment) changes.paymentStatus = payment.value;

    await updateDoc(doc(db,"orders",id),changes);

  } catch (error) {
    console.error(error);
    alert("Could not update order: " + error.message);
  }
});

// ADD FOOD ITEM (saved in this browser only)
$("addFoodForm").onsubmit = e => {
  e.preventDefault();

  const item = {
    id:Date.now(),
    name:$("foodName").value.trim(),
    price:Number($("foodPrice").value),
    category:$("foodCategory").value,
    emoji:$("foodEmoji").value.trim() || "🍽️"
  };

  if (!item.name || item.price <= 0) {
    alert("Enter a valid food name and price.");
    return;
  }

  menu.push(item);
  save("qb_menu",menu);

  $("addFoodForm").reset();
  $("foodEmoji").value = "🍽️";

  renderMenu();
  renderAdmin();
};

$("adminMenuList").addEventListener("click",e => {
  const button = e.target.closest("[data-delete-food]");
  if (!button) return;

  if (!confirm("Remove this food item from this browser's menu?")) return;

  menu = menu.filter(item => item.id !== Number(button.dataset.deleteFood));
  save("qb_menu",menu);

  renderMenu();
  renderAdmin();
});

// ADMIN LOGOUT
$("adminLogout").onclick = async () => {
  isAdmin = false;

  if (stopOrdersListener) {
    stopOrdersListener();
    stopOrdersListener = null;
  }

  try {
    await signOut(auth);
  } catch (error) {
    console.error(error);
  }

  renderAdmin();
};

// AUTH STATE
onAuthStateChanged(auth,async user => {
  if (!user) {
    currentUser = null;
    authReady = false;

    try {
      await signInAnonymously(auth);
    } catch (error) {
      console.error("Anonymous sign-in error:",error);
      alert("Student sign-in failed: " + error.message);
    }

    return;
  }

  currentUser = user;
  authReady = true;

  if (user.isAnonymous) {
    isAdmin = false;
    listenForOrders(user,false);
    renderAdmin();
    return;
  }

  try {
    const adminDoc = await getDoc(doc(db,"admins",user.uid));

    if (adminDoc.exists()) {
      isAdmin = true;
      listenForOrders(user,true);
      renderAdmin();
    } else {
      isAdmin = false;
      await signOut(auth);
      alert("This account is not registered as a QueueBite administrator.");
    }
  } catch (error) {
    console.error("Admin verification error:",error);
    alert("Could not verify administrator: " + error.message);
  }
});

// START WEBSITE
function init() {
  renderMenu();
  renderCart();
  renderOrders();
  renderAdmin();
}

init();
