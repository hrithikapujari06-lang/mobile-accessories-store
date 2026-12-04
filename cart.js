/* ==========================================================
   cart.js - shopping cart page
   ========================================================== */
(function () {
  const itemsEl = document.getElementById('cartItems');
  const savedEl = document.getElementById('savedItems');
  const sumEl = document.getElementById('cartSummary');
  const getSaved = () => store.get(KEYS.saved, []);

  function row(i, saved) {
    const p = getProduct(i.id); if (!p) return '';
    const d = `data-id="${i.id}" data-color="${esc(i.color)}"`;
    return `
    <div class="cart-item">
      <a href="product-details.html?id=${p.id}"><img src="${productImage(p)}" alt="${esc(p.name)}"></a>
      <div class="flex-fill">
        <div class="d-flex justify-content-between gap-2">
          <div><a class="ci-title" href="product-details.html?id=${p.id}">${esc(p.name)}</a>
            <div class="ci-meta">${p.brand} · Color: ${esc(i.color)}</div></div>
          <div class="text-end"><div class="fw-bold">${fmt(p.sale * (saved ? 1 : i.qty))}</div><del class="small text-muted">${fmt(p.price * (saved ? 1 : i.qty))}</del></div>
        </div>
        <div class="d-flex align-items-center gap-3 flex-wrap mt-2">
          ${saved ? `<button class="btn btn-outline-primary btn-sm" data-act="move" ${d}><i class="bi bi-cart-plus"></i> Move to cart</button>
                     <button class="link-btn danger" data-act="removeSaved" ${d}><i class="bi bi-trash"></i> Remove</button>`
        : `<div class="qty-box sm"><button data-act="dec" ${d} aria-label="Decrease">−</button><input type="number" min="1" max="10" value="${i.qty}" data-act="qty" ${d} aria-label="Quantity"><button data-act="inc" ${d} aria-label="Increase">+</button></div>
                     <button class="link-btn" data-act="save" ${d}><i class="bi bi-bookmark"></i> Save for later</button>
                     <button class="link-btn danger" data-act="remove" ${d}><i class="bi bi-trash"></i> Remove</button>`}
        </div>
      </div>
    </div>`;
  }

  function render() {
    const t = calcTotals();
    const saved = getSaved();
    document.getElementById('cartCount').textContent = t.count ? `${t.count} item${t.count > 1 ? 's' : ''}` : '';

    if (!t.cart.length) {
      itemsEl.innerHTML = `<div class="empty-state"><i class="bi bi-cart-x"></i><h4>Your cart is empty</h4><p>Looks like you have not added anything yet.</p><a class="btn btn-primary" href="products.html"><i class="bi bi-shop"></i> Start shopping</a></div>`;
    } else itemsEl.innerHTML = t.cart.map(i => row(i, false)).join('');

    document.getElementById('savedWrap').classList.toggle('d-none', !saved.length);
    savedEl.innerHTML = saved.map(i => row(i, true)).join('');

    if (!t.cart.length) { sumEl.classList.add('d-none'); return; }
    sumEl.classList.remove('d-none');
    const left = Math.max(0, FREE_SHIP_MIN - (t.subtotal - t.discount));
    sumEl.innerHTML = `
      <h5 class="mb-3">Order Summary</h5>
      <div class="mb-3 small">${left > 0 ? `Add <strong>${fmt(left)}</strong> more for <strong>free shipping</strong>` : '<i class="bi bi-check-circle-fill text-success"></i> You get <strong>free shipping</strong>!'}
        <div class="ship-progress mt-1"><div style="width:${Math.min(100, ((t.subtotal - t.discount) / FREE_SHIP_MIN) * 100)}%"></div></div></div>
      <form id="couponForm" class="mb-2" novalidate><label class="form-label small fw-semibold">Have a coupon?</label>
        <div class="input-group"><input class="form-control text-uppercase" id="couponInput" placeholder="Enter code" value="${t.code || ''}" aria-label="Coupon code"><button class="btn btn-dark" type="submit">Apply</button></div>
        <div id="couponMsg" class="coupon-msg ${t.couponOk ? 'ok' : (t.couponMsg ? 'err' : '')}">${t.couponMsg ? esc(t.couponMsg) : ''}</div>
        ${t.code ? '<button type="button" class="link-btn" id="couponRemove">Remove coupon</button>' : '<div class="small text-muted mt-1">Try: SAVE10, WELCOME15, FLAT200, FREESHIP</div>'}</form>
      <hr>
      <div class="sum-row"><span>Price (${t.count} item${t.count > 1 ? 's' : ''}, MRP)</span><span>${fmt(t.mrp)}</span></div>
      <div class="sum-row"><span>Product discount</span><span class="green">− ${fmt(t.productSavings)}</span></div>
      <div class="sum-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
      ${t.discount ? `<div class="sum-row"><span>Coupon discount</span><span class="green">− ${fmt(t.discount)}</span></div>` : ''}
      <div class="sum-row"><span>GST (18%)</span><span>${fmt(t.gst)}</span></div>
      <div class="sum-row"><span>Shipping</span><span>${t.shipping ? fmt(t.shipping) : '<span class="green">FREE</span>'}</span></div>
      <div class="sum-row total"><span>Grand Total</span><span>${fmt(t.total)}</span></div>
      <div class="small text-success mt-1">You save ${fmt(t.productSavings + t.discount)} on this order</div>
      <a href="checkout.html" class="btn btn-primary w-100 mt-3 btn-lg">Proceed to Checkout <i class="bi bi-arrow-right"></i></a>
      <a href="products.html" class="btn btn-link w-100 mt-1">Continue shopping</a>`;
  }

  /* find an item in an array by id+color */
  const match = (arr, d) => arr.find(i => i.id === +d.id && i.color === d.color);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
    const d = b.dataset, act = d.act;
    let cart = getCart(), saved = getSaved();
    const it = match(cart, d);
    if (act === 'inc' && it) it.qty = Math.min(10, it.qty + 1);
    else if (act === 'dec' && it) it.qty = Math.max(1, it.qty - 1);
    else if (act === 'remove') { cart = cart.filter(i => i !== it); toast('Item removed from cart'); }
    else if (act === 'save' && it) { cart = cart.filter(i => i !== it); if (!match(saved, d)) saved.push({ ...it, qty: 1 }); store.set(KEYS.saved, saved); toast('Saved for later'); }
    else if (act === 'move') { const s = match(saved, d); if (s) { saved = saved.filter(i => i !== s); store.set(KEYS.saved, saved); addToCart(s.id, 1, s.color); toast('Moved to cart'); cart = getCart(); } }
    else if (act === 'removeSaved') { saved = saved.filter(i => i !== match(saved, d)); store.set(KEYS.saved, saved); toast('Removed'); }
    else return;
    saveCart(cart); render();
  });
  document.addEventListener('change', e => {
    const b = e.target; if (b.dataset.act !== 'qty') return;
    const cart = getCart(), it = match(cart, b.dataset);
    if (it) { let v = parseInt(b.value, 10); it.qty = isNaN(v) ? 1 : Math.max(1, Math.min(10, v)); saveCart(cart); render(); }
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'couponForm') return;
    e.preventDefault();
    const r = applyCoupon(document.getElementById('couponInput').value);
    render();
    const m = document.getElementById('couponMsg');
    if (!r.ok) { m.textContent = r.msg; m.className = 'coupon-msg err'; } else toast(r.msg);
  });
  document.addEventListener('click', e => { if (e.target.id === 'couponRemove') { store.set(KEYS.coupon, null); render(); } });

  render();
})();
