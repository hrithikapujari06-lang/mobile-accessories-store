/* ==========================================================
   shop.js - product catalog: search, filters, sorting, views
   ========================================================== */
(function () {
  const VIEWS = [
    ['all', 'All Products'], ['new', 'New Arrivals'], ['best', 'Best Sellers'], ['featured', 'Featured'],
    ['offers', 'Discounted (40%+ off)'], ['recent', 'Recently Viewed'], ['wishlist', 'My Wishlist']
  ];
  const VIEW_FN = {
    all: () => true,
    new: p => p.isNew,
    best: p => p.best,
    featured: p => p.featured,
    offers: p => p.discount >= 40,
    recent: p => getRecent().some(r => r.id === p.id),
    wishlist: p => getWish().includes(p.id)
  };

  const state = {
    q: qs.get('q') || '', cat: qs.get('cat') || '', brand: qs.get('brand') || '',
    view: VIEW_FN[qs.get('view')] ? qs.get('view') : 'all',
    min: '', max: '', color: '', rating: 0, sort: qs.get('sort') || 'popularity'
  };

  const el = id => document.getElementById(id);

  /* ----- build filter controls ----- */
  el('fcat').innerHTML = '<option value="">All categories</option>' + CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  el('fbrand').innerHTML = '<option value="">All brands</option>' + BRANDS.map(b => `<option>${b}</option>`).join('');
  const allColors = [...new Set(PRODUCTS.flatMap(p => p.colors))].sort();
  el('fcolor').innerHTML = '<option value="">Any color</option>' + allColors.map(c => `<option>${c}</option>`).join('');
  el('viewTabs').innerHTML = VIEWS.map(([k, l]) => `<button type="button" class="chip" data-view="${k}">${l}</button>`).join('');

  el('fq').value = state.q; el('fcat').value = state.cat; el('fbrand').value = state.brand; el('fsort').value = state.sort;

  /* ----- filtering ----- */
  function haystack(p) {
    return [p.name, p.brand, CAT_MAP[p.category].name, p.category, p.models.join(' '), p.colors.join(' ')].join(' ').toLowerCase();
  }
  function getList() {
    const terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const min = parseFloat(state.min), max = parseFloat(state.max);
    let list = PRODUCTS.filter(p =>
      VIEW_FN[state.view](p) &&
      (!state.cat || p.category === state.cat) &&
      (!state.brand || p.brand === state.brand) &&
      (!state.color || p.colors.includes(state.color)) &&
      p.rating >= state.rating &&
      (isNaN(min) || p.sale >= min) && (isNaN(max) || p.sale <= max) &&
      terms.every(t => haystack(p).includes(t)));
    const sorters = {
      popularity: (a, b) => b.reviews - a.reviews,
      'price-asc': (a, b) => a.sale - b.sale,
      'price-desc': (a, b) => b.sale - a.sale,
      newest: (a, b) => b.date.localeCompare(a.date),
      rating: (a, b) => b.rating - a.rating
    };
    return list.sort(sorters[state.sort] || sorters.popularity);
  }

  function title() {
    if (state.q) return `Search results for “${state.q}”`;
    if (state.cat) return CAT_MAP[state.cat] ? CAT_MAP[state.cat].name : 'Shop';
    if (state.brand) return `${state.brand} Products`;
    return (VIEWS.find(v => v[0] === state.view) || VIEWS[0])[1].replace(/ \(.*\)/, '');
  }

  function render() {
    const list = getList();
    el('shopTitle').textContent = title();
    el('resultCount').textContent = `${list.length} product${list.length === 1 ? '' : 's'} found`;
    $$('#viewTabs .chip').forEach(c => c.classList.toggle('active', c.dataset.view === state.view));
    renderGrid('#shopGrid', list);
    const empty = el('emptyState');
    empty.classList.toggle('d-none', list.length > 0);
    if (!list.length) {
      const msg = state.view === 'wishlist' ? 'Your wishlist is empty. Tap the heart on any product to save it.' :
        state.view === 'recent' ? 'You have not viewed any products yet.' : 'Try changing your search or clearing some filters.';
      el('emptyMsg').textContent = msg;
    }
    /* keep the URL shareable */
    const u = new URLSearchParams();
    if (state.q) u.set('q', state.q); if (state.cat) u.set('cat', state.cat); if (state.brand) u.set('brand', state.brand);
    if (state.view !== 'all') u.set('view', state.view);
    try { history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); } catch (e) { }
  }

  /* ----- events ----- */
  const bind = (id, key, ev = 'input', conv = v => v) => el(id).addEventListener(ev, e => { state[key] = conv(e.target.value); render(); });
  bind('fq', 'q'); bind('fcat', 'cat', 'change'); bind('fbrand', 'brand', 'change'); bind('fmin', 'min'); bind('fmax', 'max');
  bind('fcolor', 'color', 'change'); bind('frating', 'rating', 'change', Number); bind('fsort', 'sort', 'change');
  el('viewTabs').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { state.view = b.dataset.view; render(); } });
  el('searchForm').addEventListener('submit', e => e.preventDefault());
  function clearAll() {
    Object.assign(state, { q: '', cat: '', brand: '', view: 'all', min: '', max: '', color: '', rating: 0, sort: 'popularity' });
    ['fq', 'fmin', 'fmax'].forEach(i => el(i).value = ''); ['fcat', 'fbrand', 'fcolor'].forEach(i => el(i).value = '');
    el('frating').value = '0'; el('fsort').value = 'popularity';
    $$('#site-header input[name="q"]').forEach(i => i.value = '');
    render();
  }
  el('fclear').addEventListener('click', clearAll);
  el('emptyClear').addEventListener('click', clearAll);
  document.addEventListener('wishchanged', () => { if (state.view === 'wishlist') render(); });

  render();
})();
