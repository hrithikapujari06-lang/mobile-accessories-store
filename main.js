/* ==========================================================
   main.js - shared logic for every page
   storage, cart/wishlist helpers, header/footer, product cards,
   toasts, newsletter, home page and contact page.
   ========================================================== */

/* ---------- localStorage wrapper (falls back to memory) ---------- */
const KEYS = { cart: 'mas_cart', saved: 'mas_saved', wish: 'mas_wishlist', recent: 'mas_recent', coupon: 'mas_coupon', orders: 'mas_orders', news: 'mas_newsletter' };
const _mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return k in _mem ? _mem[k] : d; } },
  set(k, v) { _mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
};

/* ---------- Small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');
const getProduct = id => PRODUCTS.find(p => p.id === +id);
const qs = new URLSearchParams(location.search);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function stars(r) {
  let h = '';
  for (let i = 1; i <= 5; i++) h += `<i class="bi ${r >= i ? 'bi-star-fill' : (r >= i - 0.5 ? 'bi-star-half' : 'bi-star')}"></i>`;
  return `<span class="stars" aria-label="${r} out of 5">${h}</span>`;
}

/* ---------- Toast ---------- */
function toast(msg, type = 'success') {
  let box = $('#toastBox');
  if (!box) { box = document.createElement('div'); box.id = 'toastBox'; box.className = 'toast-box'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast-lite ' + type;
  t.innerHTML = `<i class="bi ${type === 'danger' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}"></i><span>${esc(msg)}</span>`;
  box.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
}

/* ---------- Cart ---------- */
const getCart = () => store.get(KEYS.cart, []);
const saveCart = c => { store.set(KEYS.cart, c); updateBadges(); };

function addToCart(id, qty = 1, color) {
  const p = getProduct(id);
  if (!p || p.stock <= 0) { toast('Sorry, this item is out of stock', 'danger'); return false; }
  color = color || p.colors[0];
  const cart = getCart();
  const it = cart.find(i => i.id === p.id && i.color === color);
  if (it) it.qty = Math.min(it.qty + qty, 10); else cart.push({ id: p.id, qty: Math.min(qty, 10), color });
  saveCart(cart);
  return true;
}

/* Central price calculation used by cart and checkout */
function calcTotals(ship = 'standard') {
  const cart = getCart();
  let subtotal = 0, mrp = 0, count = 0;
  cart.forEach(i => { const p = getProduct(i.id); if (!p) return; subtotal += p.sale * i.qty; mrp += p.price * i.qty; count += i.qty; });
  const code = store.get(KEYS.coupon, null);
  let discount = 0, freeShip = false, couponOk = false, couponMsg = '';
  if (code && COUPONS[code]) {
    const c = COUPONS[code];
    if (subtotal >= c.min && count > 0) {
      couponOk = true;
      if (c.type === 'percent') discount = Math.min(Math.round(subtotal * c.value / 100), c.max);
      else if (c.type === 'flat') discount = Math.min(c.value, subtotal);
      else if (c.type === 'ship') freeShip = true;
      couponMsg = `${code} applied: ${c.desc}`;
    } else if (count > 0) couponMsg = `Add ${fmt(c.min - subtotal)} more to use ${code}`;
  }
  const taxable = subtotal - discount;
  const gst = Math.round(taxable * GST_RATE);
  let shipping = 0;
  if (count > 0) shipping = ship === 'express' ? EXPRESS_FEE : ((taxable >= FREE_SHIP_MIN || freeShip) ? 0 : STD_FEE);
  return { cart, count, mrp, subtotal, productSavings: mrp - subtotal, discount, gst, shipping, total: taxable + gst + shipping, code, couponOk, couponMsg };
}

/* Returns {ok,msg}. Stores coupon on success. */
function applyCoupon(raw) {
  const code = (raw || '').trim().toUpperCase();
  if (!code) return { ok: false, msg: 'Please enter a coupon code.' };
  const c = COUPONS[code];
  if (!c) return { ok: false, msg: 'Invalid coupon code.' };
  const t = calcTotals();
  if (t.subtotal < c.min) return { ok: false, msg: `Add ${fmt(c.min - t.subtotal)} more to use ${code}.` };
  store.set(KEYS.coupon, code);
  return { ok: true, msg: `${code} applied: ${c.desc}` };
}

/* ---------- Wishlist & recently viewed ---------- */
const getWish = () => store.get(KEYS.wish, []);
function toggleWish(id) {
  id = +id;
  let w = getWish();
  const had = w.includes(id);
  w = had ? w.filter(x => x !== id) : [...w, id];
  store.set(KEYS.wish, w);
  updateBadges();
  $$(`.wish-btn[data-id="${id}"]`).forEach(b => {
    b.classList.toggle('active', !had);
    const i = $('i', b); if (i) i.className = 'bi ' + (!had ? 'bi-heart-fill' : 'bi-heart');
  });
  toast(had ? 'Removed from wishlist' : 'Added to wishlist');
  return !had;
}
function addRecent(id) {
  const r = store.get(KEYS.recent, []).filter(x => x !== +id);
  r.unshift(+id);
  store.set(KEYS.recent, r.slice(0, 12));
}
const getRecent = () => store.get(KEYS.recent, []).map(getProduct).filter(Boolean);

function updateBadges() {
  const n = getCart().reduce((s, i) => s + i.qty, 0);
  $$('.js-cart-count').forEach(e => { e.textContent = n; e.classList.toggle('d-none', n === 0); });
  const w = getWish().length;
  $$('.js-wish-count').forEach(e => { e.textContent = w; e.classList.toggle('d-none', w === 0); });
}

/* ---------- Product card ---------- */
function productCard(p) {
  const wished = getWish().includes(p.id);
  return `
  <div class="col">
    <article class="product-card h-100">
      <div class="pc-media">
        <a href="product-details.html?id=${p.id}" aria-label="${esc(p.name)}">
          <img src="${productImage(p)}" alt="${esc(p.name)}" loading="lazy" onerror="this.onerror=null;this.src=FALLBACK_IMG">
        </a>
        <span class="badge-discount">${p.discount}% OFF</span>
        ${p.isNew ? '<span class="badge-new">NEW</span>' : ''}
        <button class="wish-btn ${wished ? 'active' : ''}" data-action="wish" data-id="${p.id}" aria-label="Add to wishlist"><i class="bi ${wished ? 'bi-heart-fill' : 'bi-heart'}"></i></button>
      </div>
      <div class="pc-body">
        <div class="pc-brand">${p.brand}</div>
        <h3 class="pc-title"><a href="product-details.html?id=${p.id}">${esc(p.name)}</a></h3>
        <div class="pc-rating">${stars(p.rating)} <small>${p.rating} (${p.reviews.toLocaleString('en-IN')})</small></div>
        <div class="pc-price"><span class="sale">${fmt(p.sale)}</span><del>${fmt(p.price)}</del><span class="off">${p.discount}% off</span></div>
        <div class="pc-actions">
          <button class="btn btn-primary btn-sm flex-fill" data-action="add" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}><i class="bi bi-cart-plus"></i> Add to Cart</button>
          <a class="btn btn-outline-dark btn-sm" href="product-details.html?id=${p.id}" title="View details"><i class="bi bi-eye"></i><span class="d-none d-xl-inline"> View</span></a>
        </div>
      </div>
    </article>
  </div>`;
}
function renderGrid(el, list) {
  if (typeof el === 'string') el = $(el);
  if (!el) return;
  el.innerHTML = list.length ? list.map(productCard).join('') : '';
}

/* ---------- Header & footer (injected so every page stays in sync) ---------- */
const NAV = [
  { label: 'Home', href: 'index.html', key: 'index.html' },
  { label: 'Shop', href: 'products.html', key: 'products.html|' },
  { label: 'Categories', href: 'categories.html', key: 'categories.html' },
  { label: 'New Arrivals', href: 'products.html?view=new', key: 'products.html|new' },
  { label: 'Best Sellers', href: 'products.html?view=best', key: 'products.html|best' },
  { label: 'Offers', href: 'products.html?view=offers', key: 'products.html|offers' },
  { label: 'About Us', href: 'about.html', key: 'about.html' },
  { label: 'Contact Us', href: 'contact.html', key: 'contact.html' }
];

function renderHeader() {
  const host = $('#site-header'); if (!host) return;
  const file = location.pathname.split('/').pop() || 'index.html';
  const view = qs.get('view') || '';
  const curKey = file === 'products.html' ? `products.html|${view === 'all' ? '' : view}` : file;
  const links = NAV.map(n => `<li class="nav-item"><a class="nav-link ${n.key === curKey ? 'active' : ''}" href="${n.href}">${n.label}</a></li>`).join('');
  const suggestions = [...new Set([...PRODUCTS.map(p => p.name), ...BRANDS, ...CATEGORIES.map(c => c.name)])].map(s => `<option value="${esc(s)}">`).join('');
  host.innerHTML = `
  <div class="topbar"><div class="container d-flex justify-content-between align-items-center">
    <span><i class="bi bi-truck"></i> Free shipping on orders above ${fmt(FREE_SHIP_MIN)}</span>
    <span class="d-none d-md-inline">Use code <strong>SAVE10</strong> for 10% off</span>
  </div></div>
  <header class="site-header sticky-top">
    <div class="container">
      <div class="header-main">
        <a class="brand" href="index.html" aria-label="${STORE_NAME} home"><span class="logo-mark"><i class="bi bi-lightning-charge-fill"></i></span><span>Gadget<b>Nest</b></span></a>
        <form class="search-form" action="products.html" method="get" role="search">
          <input class="form-control" type="search" name="q" list="searchList" placeholder="Search products, brands, phone models..." aria-label="Search" value="${esc(qs.get('q') || '')}">
          <datalist id="searchList">${suggestions}</datalist>
          <button class="btn btn-primary" type="submit" aria-label="Search"><i class="bi bi-search"></i></button>
        </form>
        <div class="header-icons">
          <button class="icon-btn" data-action="account" aria-label="Account"><i class="bi bi-person"></i><span class="d-none d-lg-inline">Account</span></button>
          <a class="icon-btn" href="products.html?view=wishlist" aria-label="Wishlist"><i class="bi bi-heart"></i><span class="count-badge js-wish-count d-none">0</span></a>
          <a class="icon-btn" href="cart.html" aria-label="Cart"><i class="bi bi-cart3"></i><span class="count-badge js-cart-count d-none">0</span></a>
          <button class="navbar-toggler d-lg-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation"><i class="bi bi-list"></i></button>
        </div>
      </div>
    </div>
    <nav class="navbar navbar-expand-lg main-nav" aria-label="Main navigation">
      <div class="container"><div class="collapse navbar-collapse" id="mainNav"><ul class="navbar-nav mx-auto">${links}</ul></div></div>
    </nav>
  </header>`;
}

function renderFooter() {
  const host = $('#site-footer'); if (!host) return;
  const cats = CATEGORIES.slice(0, 7).map(c => `<li><a href="products.html?cat=${c.id}">${c.name}</a></li>`).join('');
  host.innerHTML = `
  <footer class="site-footer">
    <div class="container">
      <div class="row g-4">
        <div class="col-lg-4">
          <a class="brand text-white mb-3" href="index.html"><span class="logo-mark"><i class="bi bi-lightning-charge-fill"></i></span><span>Gadget<b>Nest</b></span></a>
          <p class="text-white-50">Your one-stop shop for genuine mobile accessories: cases, chargers, audio, wearables and more, from brands you trust.</p>
          <div class="social"><a href="#" aria-label="Facebook"><i class="bi bi-facebook"></i></a><a href="#" aria-label="Instagram"><i class="bi bi-instagram"></i></a><a href="#" aria-label="X"><i class="bi bi-twitter-x"></i></a><a href="#" aria-label="YouTube"><i class="bi bi-youtube"></i></a><a href="#" aria-label="LinkedIn"><i class="bi bi-linkedin"></i></a></div>
        </div>
        <div class="col-6 col-lg-2"><h5>Quick Links</h5><ul class="f-links">
          <li><a href="index.html">Home</a></li><li><a href="products.html">Shop</a></li><li><a href="categories.html">Categories</a></li><li><a href="products.html?view=offers">Offers</a></li><li><a href="about.html">About Us</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>
        <div class="col-6 col-lg-2"><h5>Categories</h5><ul class="f-links">${cats}</ul></div>
        <div class="col-6 col-lg-2"><h5>Support</h5><ul class="f-links">
          <li><a href="cart.html">My Cart</a></li><li><a href="products.html?view=wishlist">My Wishlist</a></li><li><a href="contact.html">Track Order</a></li><li><a href="contact.html">Returns &amp; Refunds</a></li><li><a href="contact.html">Warranty Help</a></li></ul></div>
        <div class="col-6 col-lg-2"><h5>Contact</h5><ul class="f-links contact-list">
          <li><i class="bi bi-geo-alt"></i> Pune, Maharashtra, India</li><li><i class="bi bi-telephone"></i> +91 98765 43210</li><li><i class="bi bi-envelope"></i> support@gadgetnest.in</li></ul></div>
      </div>
      <div class="footer-news">
        <div><h5 class="mb-1">Subscribe to our newsletter</h5><small class="text-white-50">Get deals and new launches in your inbox.</small></div>
        <form class="newsletter-form" novalidate><div class="input-group"><input type="email" class="form-control" placeholder="Your email address" aria-label="Email"><button class="btn btn-primary" type="submit">Subscribe</button></div><div class="invalid-feedback d-block-if-invalid">Please enter a valid email address.</div></form>
      </div>
      <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${STORE_NAME}. All rights reserved. This is a demo store; no real orders are placed.</span>
        <span class="pay-icons"><i class="bi bi-credit-card-2-front"></i> <i class="bi bi-bank"></i> <i class="bi bi-cash-coin"></i> <i class="bi bi-phone"></i></span></div>
    </div>
  </footer>`;
}

/* ---------- Newsletter (all .newsletter-form) ---------- */
function initNewsletter() {
  $$('.newsletter-form').forEach(f => {
    f.addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('input', f); const fb = $('.invalid-feedback', f);
      const v = inp.value.trim();
      if (!EMAIL_RE.test(v)) { inp.classList.add('is-invalid'); if (fb) fb.style.display = 'block'; return; }
      inp.classList.remove('is-invalid'); if (fb) fb.style.display = 'none';
      const list = store.get(KEYS.news, []); if (!list.includes(v)) list.push(v); store.set(KEYS.news, list);
      inp.value = ''; toast('Thanks for subscribing! Check your inbox for offers.');
    });
  });
}

/* ---------- Global click handlers (data-action) ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]'); if (!el) return;
  const a = el.dataset.action;
  if (a === 'wish') { e.preventDefault(); toggleWish(el.dataset.id); document.dispatchEvent(new CustomEvent('wishchanged')); }
  else if (a === 'add') { const p = getProduct(el.dataset.id); if (addToCart(el.dataset.id)) toast(`${p.name.split(' ').slice(0, 4).join(' ')} added to cart`); }
  else if (a === 'account') toast('Sign-in is not available in this demo store', 'danger');
  else if (a === 'copy') { const code = el.dataset.code; (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).catch(() => { }); toast(`Coupon ${code} copied`); }
});

/* Fallback image handling for any <img data-fallback> */
document.addEventListener('error', e => { if (e.target.tagName === 'IMG' && e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG; }, true);

/* ==========================================================
   HOME PAGE
   ========================================================== */
function initHome() {
  const byRating = (a, b) => b.rating - a.rating;
  renderGrid('#featuredGrid', PRODUCTS.filter(p => p.featured).slice(0, 8));
  renderGrid('#newGrid', PRODUCTS.filter(p => p.isNew).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4));
  renderGrid('#bestGrid', PRODUCTS.filter(p => p.best).sort((a, b) => b.reviews - a.reviews).slice(0, 8));
  renderGrid('#trendingGrid', PRODUCTS.filter(p => p.trending).sort(byRating).slice(0, 4));

  $('#homeCats').innerHTML = CATEGORIES.slice(0, 8).map(c => `
    <div class="col"><a class="cat-tile" href="products.html?cat=${c.id}"><span class="cat-ico" style="--h:${c.hue}"><i class="bi ${c.icon}"></i></span><span>${c.name}</span></a></div>`).join('');

  $('#offerCards').innerHTML = Object.entries(COUPONS).map(([code, c], i) => `
    <div class="col-sm-6 col-lg-3"><div class="offer-card o${i}">
      <i class="bi bi-ticket-perforated"></i>
      <h4>${code}</h4><p>${c.desc}</p>
      <button class="btn btn-light btn-sm" data-action="copy" data-code="${code}"><i class="bi bi-clipboard"></i> Copy code</button>
    </div></div>`).join('');

  $('#brandRow').innerHTML = BRANDS.map(b => `<div class="col"><a class="brand-tile" href="products.html?brand=${encodeURIComponent(b)}">${b}</a></div>`).join('');

  const rec = getRecent();
  if (rec.length) { $('#recentSection').classList.remove('d-none'); renderGrid('#recentGrid', rec.slice(0, 4)); }
}

/* ==========================================================
   CONTACT PAGE
   ========================================================== */
function initContact() {
  const f = $('#contactForm'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.message.value.trim();
    const phone = f.phone.value.trim();
    const ok = { name: name.length >= 2, email: EMAIL_RE.test(email), phone: !phone || /^[6-9]\d{9}$/.test(phone), subject: f.subject.value.trim().length >= 3, message: msg.length >= 10 };
    Object.keys(ok).forEach(k => f[k].classList.toggle('is-invalid', !ok[k]));
    if (Object.values(ok).every(Boolean)) { f.reset(); toast('Thanks! Your message has been sent. We will reply within 24 hours.'); }
  });
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderHeader(); renderFooter(); initNewsletter(); updateBadges();
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  if (page === 'contact') initContact();
});
