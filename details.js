/* ==========================================================
   details.js - single product page
   ========================================================== */
(function () {
  const root = document.getElementById('detailRoot');
  const p = getProduct(qs.get('id'));
  if (!p) {
    root.innerHTML = `<div class="empty-state"><i class="bi bi-emoji-frown"></i><h4>Product not found</h4><p>The product you are looking for does not exist.</p><a class="btn btn-primary" href="products.html">Browse all products</a></div>`;
    return;
  }
  document.title = `${p.name} | ${STORE_NAME}`;
  addRecent(p.id);

  const cat = CAT_MAP[p.category];
  const wished = getWish().includes(p.id);
  const inStock = p.stock > 0;
  const stockHtml = !inStock ? '<span class="text-danger fw-semibold"><i class="bi bi-x-circle"></i> Out of stock</span>'
    : p.stock <= 10 ? `<span class="text-warning fw-semibold"><i class="bi bi-exclamation-circle"></i> Only ${p.stock} left, order soon</span>`
      : '<span class="text-success fw-semibold"><i class="bi bi-check-circle"></i> In stock</span>';

  /* Deterministic sample reviews */
  const reviews = [0, 1, 2, 3].map(i => {
    const r = REVIEW_POOL[(p.id + i * 3) % REVIEW_POOL.length];
    const rate = Math.max(3, Math.min(5, Math.round(p.rating + (i === 2 ? -1 : (i === 3 ? -0.4 : 0.3)))));
    return { ...r, rate, date: ['2 weeks ago', '1 month ago', '2 months ago', '3 months ago'][i] };
  });
  const dist = [5, 4, 3, 2, 1].map(s => ({ s, pct: Math.round(Math.max(2, 100 - Math.abs(p.rating - s) * 38) / 2.2) }));

  root.innerHTML = `
  <nav aria-label="breadcrumb"><ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="index.html">Home</a></li>
    <li class="breadcrumb-item"><a href="products.html?cat=${cat.id}">${cat.name}</a></li>
    <li class="breadcrumb-item active" aria-current="page">${esc(p.brand)}</li></ol></nav>
  <div class="row g-4 g-lg-5">
    <div class="col-lg-6">
      <div class="gallery-main"><img id="mainImg" src="${productImage(p, 0)}" alt="${esc(p.name)}"></div>
      <div class="thumbs" id="thumbs">${[0, 1, 2, 3].map(i => `<button type="button" class="${i === 0 ? 'active' : ''}" data-v="${i}" aria-label="Image ${i + 1}"><img src="${productImage(p, i)}" alt=""></button>`).join('')}</div>
    </div>
    <div class="col-lg-6">
      <div class="pc-brand">${p.brand} · ${cat.name}</div>
      <h1 class="h3 mt-1">${esc(p.name)}</h1>
      <div class="d-flex align-items-center gap-2 my-2">${stars(p.rating)} <strong>${p.rating}</strong> <a href="#reviews" class="small text-muted">${p.reviews.toLocaleString('en-IN')} ratings</a></div>
      <div class="detail-price my-3"><span class="sale">${fmt(p.sale)}</span><del>${fmt(p.price)}</del><span class="off">${p.discount}% off</span>
        <div class="small text-muted">Inclusive of ${Math.round(GST_RATE * 100)}% GST on checkout summary</div></div>
      <p class="mb-2">${stockHtml}</p>
      <p class="text-muted">${esc(p.desc)}</p>

      <div class="mb-3"><div class="fw-semibold mb-2">Color: <span id="colorName" class="text-muted fw-normal">${p.colors[0]}</span></div>
        <div class="d-flex gap-2 flex-wrap" id="swatches">${p.colors.map((c, i) => `<button type="button" class="swatch ${i === 0 ? 'active' : ''}" data-color="${c}" style="background:${COLOR_HEX[c] || '#999'}" title="${c}" aria-label="${c}"></button>`).join('')}</div></div>

      <div class="mb-3"><div class="fw-semibold mb-2">Compatible with</div>${p.models.map(m => `<span class="model-chip">${esc(m)}</span>`).join('')}</div>

      <div class="d-flex align-items-center gap-3 flex-wrap mb-3">
        <div class="qty-box" role="group" aria-label="Quantity"><button type="button" id="qMinus" aria-label="Decrease">−</button><input id="qty" type="number" value="1" min="1" max="${Math.min(10, p.stock)}" aria-label="Quantity"><button type="button" id="qPlus" aria-label="Increase">+</button></div>
        <small class="text-muted">Max ${Math.min(10, p.stock)} per order</small>
      </div>
      <div class="d-flex gap-2 flex-wrap mb-4">
        <button class="btn btn-primary btn-lg flex-fill" id="addBtn" ${inStock ? '' : 'disabled'}><i class="bi bi-cart-plus"></i> Add to Cart</button>
        <button class="btn btn-dark btn-lg flex-fill" id="buyBtn" ${inStock ? '' : 'disabled'}><i class="bi bi-lightning-charge"></i> Buy Now</button>
        <button class="btn btn-outline-dark btn-lg wish-btn-lg ${wished ? 'active' : ''}" id="wishBtn" data-action="wish" data-id="${p.id}" aria-label="Add to wishlist"><i class="bi ${wished ? 'bi-heart-fill text-danger' : 'bi-heart'}"></i></button>
      </div>
      <div class="info-badges">
        <div><i class="bi bi-shield-check"></i><span>${esc(p.warranty)}</span></div>
        <div><i class="bi bi-truck"></i><span>Free delivery above ${fmt(FREE_SHIP_MIN)}</span></div>
        <div><i class="bi bi-arrow-repeat"></i><span>7-day easy returns</span></div>
        <div><i class="bi bi-patch-check"></i><span>100% genuine product</span></div>
      </div>
    </div>
  </div>

  <div class="detail-nav"><a href="#description">Description</a><a href="#specs">Specifications</a><a href="#reviews">Customer Reviews</a></div>
  <section id="description" class="mb-4"><h4>Description</h4><p class="text-muted">${esc(p.desc)} ${esc(p.brand)} products are backed by a ${esc(p.warranty.toLowerCase())}.</p>
    <p class="mb-0"><strong>Warranty:</strong> ${esc(p.warranty)}</p></section>
  <section id="specs" class="mb-4"><h4>Technical Specifications</h4>
    <div class="table-responsive"><table class="table table-bordered spec-table"><tbody>
      <tr><th>Brand</th><td>${p.brand}</td></tr><tr><th>Category</th><td>${cat.name}</td></tr>
      ${Object.entries(p.specs).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}
      <tr><th>Available Colors</th><td>${p.colors.join(', ')}</td></tr>
      <tr><th>Compatible Models</th><td>${esc(p.models.join(', '))}</td></tr></tbody></table></div></section>
  <section id="reviews" class="mb-5"><h4>Customer Reviews</h4>
    <div class="row g-4"><div class="col-md-4"><div class="text-center mb-3"><div class="display-5 fw-bold">${p.rating}</div>${stars(p.rating)}<div class="small text-muted">${p.reviews.toLocaleString('en-IN')} ratings</div></div>
      ${dist.map(d => `<div class="bar-row"><span>${d.s}★</span><div class="progress"><div class="progress-bar" style="width:${d.pct}%"></div></div><span>${d.pct}%</span></div>`).join('')}</div>
      <div class="col-md-8">${reviews.map(r => `<div class="review"><div class="d-flex justify-content-between flex-wrap"><strong>${esc(r.title)}</strong><small class="text-muted">${r.date}</small></div>${stars(r.rate)}<p class="mb-1 mt-1">${esc(r.text)}</p><small class="text-muted">${esc(r.name)}, ${esc(r.city)} · <span class="text-success"><i class="bi bi-patch-check-fill"></i> Verified purchase</span></small></div>`).join('')}</div></div></section>`;

  /* ----- interactions ----- */
  let color = p.colors[0];
  const qty = document.getElementById('qty'), max = Math.min(10, p.stock);
  const clamp = () => { let v = parseInt(qty.value, 10); if (isNaN(v) || v < 1) v = 1; if (v > max) v = max; qty.value = v; return v; };
  document.getElementById('qMinus').onclick = () => { qty.value = clamp() - 1; clamp(); };
  document.getElementById('qPlus').onclick = () => { qty.value = clamp() + 1; clamp(); };
  qty.addEventListener('change', clamp);

  document.getElementById('thumbs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#thumbs button').forEach(x => x.classList.toggle('active', x === b));
    document.getElementById('mainImg').src = productImage(p, +b.dataset.v);
  });
  document.getElementById('swatches').addEventListener('click', e => {
    const b = e.target.closest('.swatch'); if (!b) return;
    color = b.dataset.color; document.getElementById('colorName').textContent = color;
    $$('#swatches .swatch').forEach(x => x.classList.toggle('active', x === b));
  });
  document.getElementById('addBtn').onclick = () => { if (addToCart(p.id, clamp(), color)) toast('Added to cart'); };
  document.getElementById('buyBtn').onclick = () => { if (addToCart(p.id, clamp(), color)) location.href = 'checkout.html'; };
  document.addEventListener('wishchanged', () => {
    const on = getWish().includes(p.id), i = document.querySelector('#wishBtn i');
    if (i) i.className = 'bi ' + (on ? 'bi-heart-fill text-danger' : 'bi-heart');
  });

  /* ----- related products ----- */
  const related = PRODUCTS.filter(x => x.id !== p.id && (x.category === p.category || x.brand === p.brand))
    .sort((a, b) => (b.category === p.category) - (a.category === p.category) || b.rating - a.rating).slice(0, 4);
  const filler = PRODUCTS.filter(x => x.id !== p.id && !related.includes(x)).sort((a, b) => b.reviews - a.reviews);
  renderGrid('#relatedGrid', [...related, ...filler].slice(0, 4));
})();
