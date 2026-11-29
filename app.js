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
  try{
    const value=JSON.parse(localStorage.getItem(key));
    return value===null?fallback:value;
  }catch(e){return fallback;}
}
function save(key,value){localStorage.setItem(key,JSON.stringify(value));}
let menu=load("qb_menu",DEFAULT_MENU);
let orders=load("qb_orders",[]);
let cart=load("qb_cart",[]);
let activeCategory="All";
let isAdmin=false;
let pendingCheckout=null;

const money=n=>"₹"+Number(n).toFixed(0);
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function showPage(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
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
  return `<article class="food-card">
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
  $("menuGrid").innerHTML=menu.filter(item=>
    (activeCategory==="All"||item.category===activeCategory)&&
    item.name.toLowerCase().includes($("searchMenu").value.toLowerCase())
  ).map(foodCard).join("")||`<div class="empty-state">No food items found.</div>`;

  $("featuredMenu").innerHTML=menu.slice(0,3).map(foodCard).join("");
  $("homeMenuCount").textContent=menu.length;
  $("homeOrderCount").textContent=orders.length;

  const cats=["All",...new Set(menu.map(x=>x.category))];
  $("categories").innerHTML=cats.map(c=>
    `<button class="category-btn ${activeCategory===c?"active":""}" data-category="${escapeHTML(c)}">${escapeHTML(c)}</button>`
  ).join("");
}

$("searchMenu").addEventListener("input",renderMenu);

$("categories").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category]");
  if(!btn)return;
  activeCategory=btn.dataset.category;
  renderMenu();
});

document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");
  if(!add)return;
  const item=menu.find(x=>x.id===Number(add.dataset.add));
  if(!item)return;
  const existing=cart.find(x=>x.id===item.id);
  if(existing)existing.qty++;
  else cart.push({...item,qty:1});
  save("qb_cart",cart);
  renderCart();
  $("cartDrawer").classList.add("open");
});

function cartTotal(){return cart.reduce((sum,x)=>sum+x.price*x.qty,0);}

function renderCart(){
  $("cartCount").textContent=cart.reduce((sum,x)=>sum+x.qty,0);
  $("cartTotal").textContent=money(cartTotal());
  $("cartItems").innerHTML=cart.length?cart.map(x=>`
    <div class="cart-row">
      <span class="cart-emoji">${escapeHTML(x.emoji)}</span>
      <div class="cart-details"><strong>${escapeHTML(x.name)}</strong><br><small>${money(x.price)} each</small></div>
      <div class="quantity-controls">
        <button data-qty="${x.id}" data-change="-1">−</button>
        <span>${x.qty}</span>
        <button data-qty="${x.id}" data-change="1">+</button>
      </div>
    </div>`).join(""):`<div class="empty-state">🛒<br>Your cart is empty.</div>`;
}

$("cartItems").addEventListener("click",e=>{
  const btn=e.target.closest("[data-qty]");
  if(!btn)return;
  const item=cart.find(x=>x.id===Number(btn.dataset.qty));
  if(!item)return;
  item.qty+=Number(btn.dataset.change);
  if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);
  save("qb_cart",cart);
  renderCart();
});

$("cartButton").onclick=()=>$("cartDrawer").classList.add("open");
$("closeCart").onclick=()=>$("cartDrawer").classList.remove("open");

$("checkoutButton").onclick=()=>{
  if(!cart.length){alert("Your cart is empty.");return;}
  const name=$("customerName").value.trim();
  if(!name){alert("Please enter your name.");$("customerName").focus();return;}
  pendingCheckout={name,items:cart.map(x=>({...x})),total:cartTotal()};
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

$("confirmPayment").onclick=()=>{
  if(!pendingCheckout)return;
  const reference=$("paymentReference").value.trim();
  const nextNumber=orders.length+1;
  const order={
    id:Date.now(),
    token:"QB-"+String(nextNumber).padStart(3,"0"),
    name:pendingCheckout.name,
    items:pendingCheckout.items,
    total:pendingCheckout.total,
    reference:reference,
    paymentStatus:"Claim submitted - verify manually",
    status:"Pending",
    date:new Date().toLocaleString()
  };
  orders.unshift(order);
  save("qb_orders",orders);
  cart=[];
  save("qb_cart",cart);
  renderCart();
  renderMenu();
  closePayment();
  $("tokenNumber").textContent=order.token;
  $("tokenMessage").textContent="Your order was submitted. Payment is awaiting manual verification by the canteen administrator.";
  $("tokenModal").classList.add("open");
  pendingCheckout=null;
};

$("closeToken").onclick=()=>$("tokenModal").classList.remove("open");
$("viewOrdersButton").onclick=()=>{
  $("tokenModal").classList.remove("open");
  showPage("orders");
};

function renderOrders(){
  $("orderList").innerHTML=orders.length?orders.map(o=>`
    <article class="order-card">
      <div class="order-top">
        <div><span class="token-label">${escapeHTML(o.token)}</span><p>${escapeHTML(o.date)}</p></div>
        <span class="status ${o.status.toLowerCase()}">${escapeHTML(o.status)}</span>
      </div>
      <p><strong>Customer:</strong> ${escapeHTML(o.name)}</p>
      <p>${o.items.map(i=>`${escapeHTML(i.name)} × ${i.qty}`).join(", ")}</p>
      <p><strong>Total:</strong> ${money(o.total)}</p>
      <p><strong>Payment:</strong> ${escapeHTML(o.paymentStatus)}</p>
      ${o.reference?`<p><strong>Reference:</strong> ${escapeHTML(o.reference)}</p>`:""}
    </article>`).join(""):`<div class="empty-state"><span>🎟️</span>No orders yet. Visit the menu to place your first order.</div>`;
}

$("adminLoginButton").onclick=()=>{
  if($("adminPassword").value==="QueueBite@123"){
    isAdmin=true;
    $("adminPassword").value="";
    renderAdmin();
  }else alert("Incorrect admin password.");
};
$("adminPassword").addEventListener("keydown",e=>{
  if(e.key==="Enter")$("adminLoginButton").click();
});

function renderAdmin(){
  $("adminLogin").hidden=isAdmin;
  $("adminPanel").hidden=!isAdmin;
  if(!isAdmin)return;

  $("adminOrders").textContent=orders.length;
  $("pendingOrders").textContent=orders.filter(o=>o.status==="Pending"||o.status==="Preparing").length;
  $("totalSales").textContent=money(orders.filter(o=>o.paymentStatus==="Verified").reduce((s,o)=>s+o.total,0));

  $("adminMenuList").innerHTML=menu.map(x=>`
    <div class="admin-item">
      <span>${escapeHTML(x.emoji)} ${escapeHTML(x.name)} — ${money(x.price)}</span>
      <button class="danger-btn" data-delete-food="${x.id}">Delete</button>
    </div>`).join("")||"No menu items.";

  $("adminOrderList").innerHTML=orders.map(o=>`
    <div class="admin-order">
      <div>
        <strong>${escapeHTML(o.token)} — ${escapeHTML(o.name)}</strong>
        <p>${money(o.total)} · ${escapeHTML(o.paymentStatus)}</p>
        ${o.reference?`<small>Reference: ${escapeHTML(o.reference)}</small>`:""}
      </div>
      <div class="admin-actions">
        <select data-order-status="${o.id}">
          ${["Pending","Preparing","Ready","Completed","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}
        </select>
        <select data-payment-status="${o.id}">
          ${["Claim submitted - verify manually","Verified","Rejected"].map(s=>`<option ${o.paymentStatus===s?"selected":""}>${s}</option>`).join("")}
        </select>
      </div>
    </div>`).join("")||"No orders have been placed.";
}

$("addFoodForm").onsubmit=e=>{
  e.preventDefault();
  const item={
    id:Date.now(),
    name:$("foodName").value.trim(),
    price:Number($("foodPrice").value),
    category:$("foodCategory").value,
    emoji:$("foodEmoji").value.trim()||"🍽️"
  };
  if(!item.name||item.price<=0){alert("Enter a valid food name and price.");return;}
  menu.push(item);
  save("qb_menu",menu);
  $("addFoodForm").reset();
  $("foodEmoji").value="🍽️";
  renderMenu();
  renderAdmin();
};

$("adminMenuList").addEventListener("click",e=>{
  const btn=e.target.closest("[data-delete-food]");
  if(!btn)return;
  if(!confirm("Remove this food item from the menu?"))return;
  menu=menu.filter(x=>x.id!==Number(btn.dataset.deleteFood));
  save("qb_menu",menu);
  renderMenu();
  renderAdmin();
});

$("adminOrderList").addEventListener("change",e=>{
  const status=e.target.closest("[data-order-status]");
  const payment=e.target.closest("[data-payment-status]");
  if(status){
    const order=orders.find(o=>o.id===Number(status.dataset.orderStatus));
    if(order)order.status=status.value;
  }
  if(payment){
    const order=orders.find(o=>o.id===Number(payment.dataset.paymentStatus));
    if(order)order.paymentStatus=payment.value;
  }
  save("qb_orders",orders);
  renderOrders();
  renderAdmin();
});

$("adminLogout").onclick=()=>{
  isAdmin=false;
  renderAdmin();
};

function init(){
  renderMenu();
  renderCart();
  renderOrders();
  renderAdmin();
}
init();
