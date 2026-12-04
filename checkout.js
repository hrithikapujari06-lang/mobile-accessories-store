/* ==========================================================
   checkout.js - checkout form, validation and simulated order
   No real payment is processed and no card details are collected.
   ========================================================== */
(function () {
  const form = document.getElementById('checkoutForm');
  const wrap = document.getElementById('checkoutWrap');
  const emptyBox = document.getElementById('checkoutEmpty');
  const sumEl = document.getElementById('orderSummary');
  const ship = () => (document.querySelector('input[name="ship"]:checked') || {}).value || 'standard';

  if (!getCart().length) { wrap.classList.add('d-none'); emptyBox.classList.remove('d-none'); return; }

  const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  form.state.innerHTML = '<option value="">Select state</option>' + STATES.map(s => `<option>${s}</option>`).join('');

  /* ----- order summary ----- */
  function renderSummary() {
    const t = calcTotals(ship());
    sumEl.innerHTML = `
      <h5 class="mb-3">Order Summary</h5>
      <div>${t.cart.map(i => { const p = getProduct(i.id); return p ? `<div class="mini-item"><img src="${productImage(p)}" alt=""><div class="flex-fill"><div class="fw-semibold">${esc(p.name)}</div><small class="text-muted">Qty ${i.qty} × ${fmt(p.sale)} · ${esc(i.color)}</small></div><strong>${fmt(p.sale * i.qty)}</strong></div>` : ''; }).join('')}</div>
      <div class="mt-3">
      <div class="sum-row"><span>Subtotal</span><span>${fmt(t.subtotal)}</span></div>
      <div class="sum-row"><span>Discount</span><span class="${t.discount ? 'green' : ''}">${t.discount ? '− ' + fmt(t.discount) : fmt(0)}</span></div>
      <div class="sum-row"><span>GST (18%)</span><span>${fmt(t.gst)}</span></div>
      <div class="sum-row"><span>Shipping (${ship() === 'express' ? 'Express' : 'Standard'})</span><span>${t.shipping ? fmt(t.shipping) : '<span class="green">FREE</span>'}</span></div>
      <div class="sum-row total"><span>Grand Total</span><span>${fmt(t.total)}</span></div></div>`;
    const m = document.getElementById('coMsg');
    m.textContent = t.couponMsg || ''; m.className = 'coupon-msg ' + (t.couponOk ? 'ok' : (t.couponMsg ? 'err' : ''));
    document.getElementById('coRemove').classList.toggle('d-none', !t.code);
    document.getElementById('coInput').value = t.code || document.getElementById('coInput').value;
  }
  renderSummary();

  document.getElementById('coApply').addEventListener('click', () => {
    const r = applyCoupon(document.getElementById('coInput').value);
    renderSummary();
    const m = document.getElementById('coMsg'); m.textContent = r.msg; m.className = 'coupon-msg ' + (r.ok ? 'ok' : 'err');
  });
  document.getElementById('coRemove').addEventListener('click', () => { store.set(KEYS.coupon, null); document.getElementById('coInput').value = ''; renderSummary(); });
  $$('input[name="ship"]').forEach(r => r.addEventListener('change', renderSummary));

  /* payment: simulated only */
  const payNotes = {
    cod: 'Pay in cash when your order is delivered. A small COD handling fee is not charged in this demo.',
    upi: 'Demo only: you will not be redirected to any UPI app, and no UPI ID is collected.',
    card: 'Demo only: no card number, expiry or CVV is collected on this website.',
    netbanking: 'Demo only: you will not be redirected to any bank, and no bank login is requested.'
  };
  function showPayNote() { const v = (document.querySelector('input[name="pay"]:checked') || {}).value; document.getElementById('payNote').textContent = payNotes[v] || ''; }
  $$('input[name="pay"]').forEach(r => r.addEventListener('change', showPayNote)); showPayNote();

  /* ----- validation ----- */
  const rules = {
    name: v => /^[A-Za-z][A-Za-z .'-]{1,59}$/.test(v),
    mobile: v => /^[6-9]\d{9}$/.test(v),
    email: v => EMAIL_RE.test(v),
    address: v => v.length >= 8,
    city: v => /^[A-Za-z][A-Za-z .'-]{1,39}$/.test(v),
    state: v => v !== '',
    pin: v => /^[1-9]\d{5}$/.test(v)
  };
  function validateField(n) { const f = form[n]; const ok = rules[n](f.value.trim()); f.classList.toggle('is-invalid', !ok); f.classList.toggle('is-valid', ok); return ok; }
  Object.keys(rules).forEach(n => form[n].addEventListener('blur', () => validateField(n)));
  Object.keys(rules).forEach(n => form[n].addEventListener('input', () => { if (form[n].classList.contains('is-invalid')) validateField(n); }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = Object.keys(rules).map(validateField);
    const payOk = !!document.querySelector('input[name="pay"]:checked');
    document.getElementById('payErr').classList.toggle('d-none', payOk);
    const terms = document.getElementById('terms'); terms.classList.toggle('is-invalid', !terms.checked);
    if (!results.every(Boolean) || !payOk || !terms.checked) {
      const first = form.querySelector('.is-invalid'); if (first) first.focus({ preventScroll: false });
      toast('Please fix the highlighted fields', 'danger'); return;
    }
    placeOrder();
  });

  /* ----- simulated confirmation ----- */
  function placeOrder() {
    const t = calcTotals(ship());
    const id = 'GN' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 90 + 10);
    const pay = document.querySelector('input[name="pay"]:checked').value;
    const eta = new Date(); eta.setDate(eta.getDate() + (ship() === 'express' ? 2 : 6));
    const order = {
      id, date: new Date().toISOString(), total: t.total, payment: pay, shipping: ship(),
      customer: { name: form.name.value.trim(), city: form.city.value.trim(), state: form.state.value, pin: form.pin.value.trim() },
      items: t.cart.map(i => ({ id: i.id, qty: i.qty, color: i.color }))
    };
    const orders = store.get(KEYS.orders, []); orders.unshift(order); store.set(KEYS.orders, orders);
    const payLabel = { cod: 'Cash on Delivery', upi: 'UPI', card: 'Credit/Debit Card', netbanking: 'Net Banking' }[pay];
    wrap.classList.add('d-none');
    const ok = document.getElementById('orderSuccess'); ok.classList.remove('d-none');
    ok.innerHTML = `<div class="success-wrap">
      <div class="success-icon"><i class="bi bi-check-lg"></i></div>
      <h2>Order Confirmed!</h2>
      <p class="text-muted">Thank you, <strong>${esc(order.customer.name)}</strong>. This is a simulated order; no payment was taken.</p>
      <div class="summary-card text-start mx-auto my-4" style="max-width:480px">
        <div class="sum-row"><span>Order ID</span><strong>${id}</strong></div>
        <div class="sum-row"><span>Amount</span><strong>${fmt(t.total)}</strong></div>
        <div class="sum-row"><span>Payment</span><span>${payLabel}</span></div>
        <div class="sum-row"><span>Deliver to</span><span class="text-end">${esc(order.customer.city)}, ${esc(order.customer.state)} - ${esc(order.customer.pin)}</span></div>
        <div class="sum-row"><span>Estimated delivery</span><span>${eta.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
      </div>
      <a href="index.html" class="btn btn-primary me-2">Back to Home</a><a href="products.html" class="btn btn-outline-dark">Continue Shopping</a></div>`;
    saveCart([]); store.set(KEYS.coupon, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
