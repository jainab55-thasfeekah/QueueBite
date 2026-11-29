
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap');

:root {
  --bg: #100f18;
  --surface: #191724;
  --surface2: #211e30;
  --purple: #9874ff;
  --purple2: #7650df;
  --text: #f6f3ff;
  --muted: #aaa4bb;
  --border: #302b40;
  --green: #45d6a0;
  --red: #ff7185;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  background: var(--bg);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  line-height: 1.6;
}

button, input, select { font: inherit; }
button { cursor: pointer; }

.topbar {
  height: auto;
  min-height: 76px;
  padding: 14px 5%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  background: rgba(25,23,36,.96);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(14px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 700 23px 'Space Grotesk', sans-serif;
  color: white;
  text-decoration: none;
}

.brand-icon {
  background: linear-gradient(135deg,#b69aff,#7049db);
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border-radius: 12px;
}

nav, .header-right {
  display: flex;
  align-items: center;
  gap: 9px;
}

.nav-btn, .cart-button, .secondary-btn {
  color: var(--muted);
  border: 1px solid transparent;
  background: transparent;
  padding: 10px 14px;
  border-radius: 10px;
}

.nav-btn:hover, .nav-btn.active {
  background: var(--surface2);
  color: white;
}

.cart-button {
  background: var(--surface2);
  color: white;
  border-color: var(--border);
}

#cartCount {
  display: inline-grid;
  place-items: center;
  background: var(--purple);
  color: white;
  border-radius: 20px;
  min-width: 21px;
  height: 21px;
  font-size: 12px;
  margin-left: 5px;
}

#userLabel { color: var(--muted); font-size: 13px; }

main { max-width: 1200px; width: 90%; margin: 0 auto; min-height: 70vh; }

.page { display: none; padding: 45px 0 65px; }
.page.active { display: block; }

.hero {
  min-height: 380px;
  padding: 55px;
  border-radius: 26px;
  background:
    radial-gradient(circle at 85% 20%,rgba(154,116,255,.32),transparent 34%),
    linear-gradient(115deg,#201b35,#171523);
  border: 1px solid #403354;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  overflow: hidden;
}

.hero-content { max-width: 620px; }

.eyebrow {
  color: #b49aff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.hero h1, .page-heading h1 {
  font: 700 clamp(36px,5vw,59px)/1.12 'Space Grotesk', sans-serif;
  margin: 17px 0;
  letter-spacing: -2px;
}

.hero h1 span { color: #ad92ff; }
.hero p, .page-heading p { color: var(--muted); max-width: 540px; }

.hero-card {
  min-width: 225px;
  padding: 28px;
  border-radius: 20px;
  background: rgba(255,255,255,.07);
  border: 1px solid rgba(255,255,255,.13);
  text-align: center;
}

.food-emoji { font-size: 75px; margin-bottom: 10px; }
.hero-card h2 { font: 600 20px 'Space Grotesk'; margin: 12px 0; }
.hero-card p { font-size: 13px; }

.primary-btn {
  background: linear-gradient(135deg,#a88aff,#744de0);
  color: white;
  border: 0;
  padding: 13px 20px;
  border-radius: 11px;
  font-weight: 700;
  box-shadow: 0 7px 24px rgba(130,91,235,.2);
  transition: .2s;
}

.primary-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
.hero .primary-btn { margin-top: 24px; }
.full-btn { width: 100%; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 16px;
  margin: 27px 0 45px;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 17px;
  padding: 22px;
}

.stat-card span { font-size: 23px; }
.stat-card h2 { font: 700 28px 'Space Grotesk'; margin: 6px 0 0; }
.stat-card p { color: var(--muted); font-size: 13px; }

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.section-heading h2, .panel h2, .drawer-heading h2 {
  font: 600 24px 'Space Grotesk';
  margin-top: 5px;
}

.text-btn { background: none; color: #b69aff; border: 0; font-weight: 700; }

.food-grid {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 18px;
}

.food-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  overflow: hidden;
  transition: .2s;
}

.food-card:hover { transform: translateY(-4px); border-color: #7555b8; }
.food-art {
  min-height: 145px;
  display: grid;
  place-items: center;
  font-size: 67px;
  background: radial-gradient(circle at center,#3b3055,#252035);
}

.food-info { padding: 17px; }
.food-info h3 { font: 600 18px 'Space Grotesk'; }
.food-info p { color: var(--muted); font-size: 12px; margin: 5px 0 14px; }
.food-bottom { display: flex; align-items: center; justify-content: space-between; }
.food-price { font-size: 18px; font-weight: 800; }
.add-btn {
  border: 1px solid #795bd1;
  color: #c2adff;
  background: rgba(150,110,255,.12);
  border-radius: 9px;
  padding: 8px 14px;
  font-weight: 700;
}
.add-btn:hover { background: var(--purple2); color: white; }
.sold-out { color: var(--red); font-size: 12px; }

.page-heading { margin-bottom: 28px; }
.page-heading h1 { font-size: 43px; }

.menu-tools { margin-bottom: 25px; }
input, select {
  background: #211e2d;
  border: 1px solid var(--border);
  color: white;
  padding: 12px 14px;
  border-radius: 10px;
  width: 100%;
  outline: none;
}
input:focus, select:focus { border-color: var(--purple); }
input::placeholder { color: #827b92; }
#searchMenu { max-width: 420px; }

.categories {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  margin-top: 15px;
}
.category-btn {
  border: 1px solid var(--border);
  color: var(--muted);
  background: var(--surface);
  border-radius: 20px;
  padding: 8px 16px;
}
.category-btn.active { background: #392c5e; color: #d0beff; border-color: #7454ba; }

.order-list { display: grid; gap: 15px; }
.order-card, .panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 17px;
  padding: 22px;
}
.order-top { display: flex; justify-content: space-between; gap: 15px; }
.token-label { color: #b69aff; font-weight: 800; font-size: 20px; }
.status {
  display: inline-block;
  border-radius: 30px;
  padding: 5px 12px;
  font-size: 11px;
  font-weight: 800;
  background: #3b3152;
  color: #d4c5ff;
}
.status.ready { background: #173e35; color: var(--green); }
.status.completed { background: #20394b; color: #83c6ff; }
.status.cancelled { background: #48252f; color: #ff9cac; }

.empty-state {
  padding: 45px 20px;
  text-align: center;
  background: var(--surface);
  border: 1px dashed #48405c;
  border-radius: 16px;
  color: var(--muted);
}
.empty-state span { font-size: 40px; display: block; margin-bottom: 10px; }

.admin-login {
  max-width: 420px;
  margin: auto;
  background: var(--surface);
  padding: 28px;
  border: 1px solid var(--border);
  border-radius: 17px;
}
.admin-login h2 { font: 600 23px 'Space Grotesk'; }
.admin-login p { color: var(--muted); font-size: 13px; margin: 10px 0 18px; }
.admin-login .primary-btn { width: 100%; margin-top: 14px; }
.admin-login small { display: block; margin-top: 14px; color: var(--muted); }

.admin-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 17px; margin: 20px 0; }
.panel h2 { margin-bottom: 17px; }
.panel form { display: grid; gap: 13px; }
.panel label, .customer-label { display: grid; gap: 7px; color: var(--muted); font-size: 13px; }

.admin-item, .admin-order {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}
.admin-item:last-child, .admin-order:last-child { border: 0; }
.admin-item button, .admin-order button {
  border: 1px solid var(--border);
  background: var(--surface2);
  color: var(--text);
  padding: 7px 10px;
  border-radius: 8px;
}
.danger-btn { color: #ff8a9b !important; }
.secondary-btn { border: 1px solid var(--border); margin: 18px 0; }

.drawer {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.65);
  z-index: 30;
  display: none;
  justify-content: flex-end;
}
.drawer.open { display: flex; }
.drawer-panel {
  width: min(430px,100%);
  height: 100%;
  overflow-y: auto;
  background: #191724;
  padding: 27px;
  box-shadow: -10px 0 40px #0006;
}
.drawer-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
.close-btn { border: 0; background: none; color: white; font-size: 22px; }
.cart-row { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-bottom: 1px solid var(--border); }
.cart-row .cart-emoji { font-size: 30px; }
.cart-row .cart-details { flex: 1; }
.cart-row small { color: var(--muted); }
.quantity-controls { display: flex; align-items: center; gap: 8px; }
.quantity-controls button { border: 1px solid var(--border); background: var(--surface2); color: white; border-radius: 6px; width: 26px; height: 26px; }
.cart-total { display: flex; justify-content: space-between; border-top: 1px solid var(--border); padding: 18px 0; margin-top: 15px; }
.customer-label { margin-bottom: 16px; }
.small-note { color: var(--muted); font-size: 11px; text-align: center; margin-top: 12px; }

.modal {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.8);
  z-index: 40;
  display: none;
  place-items: center;
  padding: 20px;
}
.modal.open { display: grid; }
.modal-card {
  position: relative;
  background: var(--surface);
  border: 1px solid #51416e;
  border-radius: 23px;
  padding: 36px;
  text-align: center;
  width: min(390px,100%);
}
.modal-card .close-btn { position: absolute; right: 17px; top: 13px; }
.token-icon { font-size: 48px; margin: 20px 0 5px; }
.modal-card h1 { font: 700 43px 'Space Grotesk'; color: #b69aff; margin: 8px 0; }
.modal-card p { color: var(--muted); margin-bottom: 14px; }

footer {
  text-align: center;
  padding: 35px 15px;
  color: var(--muted);
  border-top: 1px solid var(--border);
  margin-top: 20px;
}
footer strong { color: white; font: 700 20px 'Space Grotesk'; }
footer p { font-size: 13px; margin: 5px 0; }
footer small { font-size: 11px; }

[hidden] { display: none !important; }

@media(max-width:850px) {
  .topbar { justify-content: center; }
  nav { order: 3; width: 100%; justify-content: center; flex-wrap: wrap; }
  .hero { padding: 35px; }
  .hero-card { min-width: 180px; }
  .food-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media(max-width:600px) {
  main { width: 92%; }
  .topbar { gap: 10px; }
  nav { gap: 3px; }
  .nav-btn { padding: 8px; font-size: 12px; }
  .header-right { font-size: 12px; }
  .hero { padding: 28px 22px; }
  .hero-card { display: none; }
  .hero h1 { font-size: 39px; }
  .stats-grid { gap: 9px; }
  .stat-card { padding: 14px; }
  .stat-card h2 { font-size: 21px; }
  .stat-card p { font-size: 11px; }
  .food-grid { grid-template-columns: 1fr; }
  .admin-columns { grid-template-columns: 1fr; }
  .page-heading h1 { font-size: 34px; }
}
