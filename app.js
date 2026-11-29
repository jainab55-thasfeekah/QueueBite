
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyAN5HqGDgUzVaRkQPD-SL_omNMZaGRxia4",
  authDomain: "queuebite-bbe43.firebaseapp.com",
  projectId: "queuebite-bbe43",
  storageBucket: "queuebite-bbe43.firebasestorage.app",
  messagingSenderId: "367024279542",
  appId: "1:367024279542:web:5ff1e53601e9ece8f481d7",
  measurementId: "G-F406WVLEBR"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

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

function load(key,fallback){
  try {
    const v=JSON.parse(localStorage.getItem(key));
    return v===null?fallback:v;
  } catch {
    return fallback;
  }
}

function save(key,value){
  localStorage.setItem(key,JSON.stringify(value));
}

let menu=load("qb_menu",DEFAULT_MENU);
let cart=load("qb_cart",[]);
let orders=[];
let activeCategory="All";
let isAdmin=false;
let currentUser=null;
let pendingCheckout=null;
let stopOrdersListener=null;

const money=n=>"₹"+Number(n||0).toFixed(0);

const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({
  "&":"&amp;",
  "<":"&lt;",
  ">":"&gt;",
  '"':"&quot;",
  "'":"&#39;"
}[c]));

function showPage(page){
  document.querySelectorAll(".page").forEach(p=>{
    p.classList.toggle("active",p.id===page);
  });

  document.querySelectorAll(".nav-btn").forEach(b=>{
    b.classList.toggle("active",b.dataset.page===page);
  });

  if(page==="orders")renderOrders();
  if(page==="admin")renderAdmin();

  window.scrollTo({top:0,behavior:"smooth"});
}

document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-page]");
  const go=e.target.closest("[data-go]");

  if(nav)showPage(nav.dataset.page);
  if(go)showPage(go.dataset.go);
});

function foodCard(item){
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

function renderMenu(){
  const search=$("searchMenu").value.toLowerCase();

  $("menuGrid").innerHTML=menu.filter(x=>
    (activeCategory==="All"||x.category===activeCategory)&&
    x.name.toLowerCase().includes(search)
  ).map(foodCard).join("")||
  `<div class="empty-state">No food items found.</div>`;

  $("featuredMenu").innerHTML=menu.slice(0,3).map(foodCard).join("");

  $("homeMenuCount").textContent=menu.length;
  $("homeOrderCount").textContent=orders.length;

  const cats=["All",...new Set(menu.map(x=>x.category))];

  $("categories").innerHTML=cats.map(c=>`
    <button class="category-btn ${activeCategory===c?"active":""}"
      data-category="${escapeHTML(c)}">${escapeHTML(c)}</button>
  `).join("");
}

$("searchMenu").addEventListener("input",renderMenu);

$("categories").addEventListener("click",e=>{
  const b=e.target.closest("[data-category]");
  if(!b)return;

  activeCategory=b.dataset.category;
  renderMenu();
});

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-add]");
  if(!b)return;

  const item=menu.find(x=>x.id===Number(b.dataset.add));
  if(!item)return;

  const old=cart.find(x=>x.id===item.id);

  if(old)old.qty++;
  else cart.push({...item,qty:1});

  save("qb_cart",cart);
  renderCart();

  $("cartDrawer").classList.add("open");
});

function cartTotal(){
  return cart.reduce((s,x)=>s+x.price*x.qty,0);
}

function renderCart(){
  $("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
  $("cartTotal").textContent=money(cartTotal());

  $("cartItems").innerHTML=cart.length?cart.map(x=>`
    <div class="cart-row">
      <span class="cart-emoji">${escapeHTML(x.emoji)}</span>

      <div class="cart-details">
        <strong>${escapeHTML(x.name)}</strong><br>
        <small>${money(x.price)} each</small>
      </div>

      <div class="quantity-controls">
        <button data-qty="${x.id}" data-change="-1">−</button>
        <span>${x.qty}</span>
        <button data-qty="${x.id}" data-change="1">+</button>
      </div>
    </div>
  `).join("") :
  `<div class="empty-state">🛒<br>Your cart is empty.</div>`;
}

$("cartItems").addEventListener("click",e=>{
  const b=e.target.closest("[data-qty]");
  if(!b)return;

  const item=cart.find(x=>x.id===Number(b.dataset.qty));
  if(!item)return;

  item.qty+=Number(b.dataset.change);

  if(item.qty<=0){
    cart=cart.filter(x=>x.id!==item.id);
  }

  save("qb_cart",cart);
  renderCart();
});

$("cartButton").onclick=()=>$("cartDrawer").classList.add("open");
$("closeCart").onclick=()=>$("cartDrawer").classList.remove("open");

$("checkoutButton").onclick=()=>{
  if(!cart.length){
    alert("Your cart is empty.");
    return;
  }

  const name=$("customerName").value.trim();

  if(!name){
    alert("Please enter your name.");
    $("customerName").focus();
    return;
  }

  if(!currentUser){
    alert("Connecting to QueueBite. Please wait and try again.");
    return;
  }

  pendingCheckout={
    name,
    items:cart.map(x=>({...x})),
    total:cartTotal()
  };

  $("paymentAmount").textContent=money(pendingCheckout.total);
  $("paymentReference").value="";

  $("cartDrawer").classList.remove("open");
  $("paymentModal").classList.add("open");
};

function closePayment(){
  $("paymentModal").classList.remove("open");
}

$("closePayment").onclick=closePayment;
$("cancelPayment").onclick=closePayment;

// SAVE ORDER TO FIREBASE
$("confirmPayment").onclick=async()=>{
  if(!pendingCheckout||!currentUser)return;

  const button=$("confirmPayment");
  button.disabled=true;

  try{
    const reference=$("paymentReference").value.trim();

    const token="QB-"+Date.now().toString().slice(-6);

    const order={
      token,
      userId:currentUser.uid,
      name:pendingCheckout.name,
      items:pendingCheckout.items,
      total:pendingCheckout.total,
      reference,
      paymentStatus:"Claim submitted - verify manually",
      status:"Pending",
      date:new Date().toLocaleString(),
      createdAt:serverTimestamp()
    };

    await addDoc(collection(db,"orders"),order);

    cart=[];
    save("qb_cart",cart);

    renderCart();
    renderMenu();
    closePayment();

    $("tokenNumber").textContent=token;

    $("tokenMessage").textContent=
      "Your order was saved. Payment is awaiting manual verification by the canteen administrator.";

    $("tokenModal").classList.add("open");

    pendingCheckout=null;

  }catch(err){
    console.error(err);

    alert(
      "Order could not be saved. Check Firebase rules and internet connection. "+
      err.message
    );

  }finally{
    button.disabled=false;
  }
};

$("closeToken").onclick=()=>$("tokenModal").classList.remove("open");

$("viewOrdersButton").onclick=()=>{
  $("tokenModal").classList.remove("open");
  showPage("orders");
};

// REAL-TIME FIRESTORE ORDER LISTENER
function listenForOrders(user,admin){
  if(stopOrdersListener){
    stopOrdersListener();
    stopOrdersListener=null;
  }

  const ordersRef=collection(db,"orders");

  const q=admin
    ?ordersRef
    :query(ordersRef,where("userId","==",user.uid));

  stopOrdersListener=onSnapshot(q,snapshot=>{
    orders=snapshot.docs.map(d=>({
      id:d.id,
      ...d.data()
    }));

    orders.sort((a,b)=>{
      const at=a.createdAt?.toMillis?.()||0;
      const bt=b.createdAt?.toMillis?.()||0;
      return bt-at;
    });

    renderOrders();
    renderMenu();

    if(isAdmin)renderAdmin();

  },err=>{
    console.error("Order listener:",err);
    alert("Could not load orders: "+err.message);
  });
}

function renderOrders(){
  $("orderList").innerHTML=orders.length?orders.map(o=>`
    <article class="order-card">
      <div class="order-top">
        <div>
          <span class="token-label">${escapeHTML(o.token)}</span>
          <p>${escapeHTML(o.date)}</p>
        </div>

        <span class="status ${String(o.status||"").toLowerCase()}">
          ${escapeHTML(o.status)}
        </span>
      </div>

      <p><strong>Customer:</strong> ${escapeHTML(o.name)}</p>

      <p>
        ${(o.items||[]).map(i=>
          `${escapeHTML(i.name)} × ${i.qty}`
        ).join(", ")}
      </p>

      <p><strong>Total:</strong> ${money(o.total)}</p>

      <p><strong>Payment:</strong> ${escapeHTML(o.paymentStatus)}</p>

      ${o.reference?
        `<p><strong>Reference:</strong> ${escapeHTML(o.reference)}</p>`:""}
    </article>
  `).join("") :
  `<div class="empty-state">
    <span>🎟️</span>No orders yet. Visit the menu to place your first order.
  </div>`;
}

// FIREBASE ADMIN LOGIN
$("adminLoginButton").onclick=async()=>{
  const email=$("adminEmail").value.trim();
  const password=$("adminPassword").value;

  if(!email||!password){
    alert("Enter the administrator email and password.");
    return;
  }

  try{
    $("adminLoginButton").disabled=true;

    const credential=await signInWithEmailAndPassword(
      auth,email,password
    );

    const adminDoc=await getDoc(
      doc(db,"admins",credential.user.uid)
    );

    if(!adminDoc.exists()){
      await signOut(auth);

      alert(
        "This account is not registered as a QueueBite admin. "+
        "The admins document ID must exactly match the account User UID."
      );

      return;
    }

    currentUser=credential.user;
    isAdmin=true;

    listenForOrders(currentUser,true);
    renderAdmin();

  }catch(err){
    console.error(err);
    alert("Admin login failed: "+err.message);

  }finally{
    $("adminLoginButton").disabled=false;
  }
};

$("adminPassword").addEventListener("keydown",e=>{
  if(e.key==="Enter")$("adminLoginButton").click();
});

function renderAdmin(){
  $("adminLogin").hidden=isAdmin;
  $("adminPanel").hidden=!isAdmin;

  if(!isAdmin)return;

  $("adminOrders").textContent=orders.length;

  $("pendingOrders").textContent=orders.filter(o=>
    o.status==="Pending"||o.status==="Preparing"
  ).length;

  $("totalSales").textContent=money(
    orders.filter(o=>o.paymentStatus==="Verified")
    .reduce((s,o)=>s+Number(o.total||0),0)
  );

  $("adminMenuList").innerHTML=menu.map(x=>`
    <div class="admin-item">
      <span>${escapeHTML(x.emoji)} ${escapeHTML(x.name)} — ${money(x.price)}</span>
      <button class="danger-btn" data-delete-food="${x.id}">Delete</button>
    </div>
  `).join("")||"No menu items.";

  $("adminOrderList").innerHTML=orders.map(o=>`
    <div class="admin-order">
      <div>
        <strong>${escapeHTML(o.token)} — ${escapeHTML(o.name)}</strong>
        <p>${money(o.total)} · ${escapeHTML(o.paymentStatus)}</p>
        <small>
          ${escapeHTML(o.date)}
          ${o.reference?" · Reference: "+escapeHTML(o.reference):""}
        </small>
      </div>

      <div class="admin-actions">
        <select data-order-status="${o.id}">
          ${["Pending","Preparing","Ready","Completed","Cancelled"].map(s=>`
            <option ${o.status===s?"selected":""}>${s}</option>
          `).join("")}
        </select>

        <select data-payment-status="${o.id}">
          ${[
            "Claim submitted - verify manually",
            "Verified",
            "Rejected"
          ].map(s=>`
            <option ${o.paymentStatus===s?"selected":""}>${s}</option>
          `).join("")}
        </select>
      </div>
    </div>
  `).join("")||"No orders have been placed.";
}

// ADMIN UPDATES ORDER STATUS
$("adminOrderList").addEventListener("change",async e=>{
  const status=e.target.closest("[data-order-status]");
  const payment=e.target.closest("[data-payment-status]");

  const id=status?.dataset.orderStatus||
           payment?.dataset.paymentStatus;

  if(!id)return;

  try{
    const changes={};

    if(status)changes.status=status.value;
    if(payment)changes.paymentStatus=payment.value;

    await updateDoc(doc(db,"orders",id),changes);

  }catch(err){
    console.error(err);
    alert("Could not update this order: "+err.message);
  }
});

// ADD FOOD ITEM
$("addFoodForm").onsubmit=e=>{
  e.preventDefault();

  const item={
    id:Date.now(),
    name:$("foodName").value.trim(),
    price:Number($("foodPrice").value),
    category:$("foodCategory").value,
    emoji:$("foodEmoji").value.trim()||"🍽️"
  };

  if(!item.name||item.price<=0){
    alert("Enter a valid food name and price.");
    return;
  }

  menu.push(item);
  save("qb_menu",menu);

  $("addFoodForm").reset();
  $("foodEmoji").value="🍽️";

  renderMenu();
  renderAdmin();
};

$("adminMenuList").addEventListener("click",e=>{
  const b=e.target.closest("[data-delete-food]");
  if(!b)return;

  if(!confirm("Remove this food item from this browser's menu?"))return;

  menu=menu.filter(x=>x.id!==Number(b.dataset.deleteFood));

  save("qb_menu",menu);

  renderMenu();
  renderAdmin();
});

// ADMIN LOGOUT
$("adminLogout").onclick=async()=>{
  isAdmin=false;

  if(stopOrdersListener){
    stopOrdersListener();
    stopOrdersListener=null;
  }

  try{
    await signOut(auth);
  }catch(err){
    console.error(err);
  }

  renderAdmin();
};

// AUTHENTICATION STATE
onAuthStateChanged(auth,async user=>{
  if(!user){
    currentUser=null;

    try{
      await signInAnonymously(auth);
    }catch(err){
      console.error("Anonymous sign-in failed:",err);

      alert(
        "Student sign-in failed. Check that Anonymous sign-in is enabled."
      );
    }

    return;
  }

  currentUser=user;

  if(user.isAnonymous){
    isAdmin=false;
    listenForOrders(user,false);
    renderAdmin();

  }else{
    try{
      const adminDoc=await getDoc(
        doc(db,"admins",user.uid)
      );

      if(adminDoc.exists()){
        isAdmin=true;
        listenForOrders(user,true);
        renderAdmin();

      }else{
        isAdmin=false;
        await signOut(auth);

        alert(
          "This signed-in account is not registered in the Firestore admins collection."
        );
      }

    }catch(err){
      console.error(err);
      alert("Could not verify admin access: "+err.message);
    }
  }
});

// START QUEUEBITE
function init(){
  renderMenu();
  renderCart();
  renderOrders();
  renderAdmin();
}

init();
