/* Shop cart: adds "Add to Cart" beside each Buy button and a View Cart bar. The cart page is checkout.html. */
(function () {
  var KEY = 'alsCart', paid = 'alsPaid';
  function read() { try { var c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
  if (/shop-thank-you/.test(location.pathname)) {
    try { if (localStorage.getItem(paid)) { localStorage.removeItem(KEY); localStorage.removeItem(paid); } } catch (e) {}
    return;
  }
  var st = document.createElement('style');
  st.textContent = '.add-cart{display:block;width:100%;min-height:48px;margin-top:10px;padding:11px;border:2px solid var(--green-dark);border-radius:8px;background:#fff;color:var(--green-dark);font:inherit;font-weight:700;cursor:pointer}.add-cart:hover{background:var(--green-dark);color:#fff}' +
    '.cart-bar{position:fixed;left:16px;bottom:22px;z-index:900;display:flex;align-items:center;min-height:52px;padding:0 22px;border-radius:26px;background:var(--green-dark);color:#fff;font-weight:700;text-decoration:none;box-shadow:0 4px 18px rgba(0,0,0,.35)}.cart-bar[hidden]{display:none}';
  document.head.appendChild(st);
  var bar = document.createElement('a');
  bar.className = 'cart-bar'; bar.href = 'checkout.html'; bar.setAttribute('aria-live', 'polite');
  document.body.appendChild(bar);
  function show() {
    var n = read().reduce(function (t, l) { return t + (+l.q || 0); }, 0);
    bar.hidden = !n; bar.textContent = 'View Cart (' + n + ')';
  }
  var page = (location.pathname.match(/\/shop-([a-z0-9-]+?)(?:\.html)?$/) || [])[1];
  document.querySelectorAll('.buy-btn').forEach(function (a) {
    var card = a.closest('.shop-card'), id = card ? card.id : page;
    if (!id) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'add-cart'; b.textContent = 'Add to Cart';
    b.setAttribute('aria-label', 'Add ' + a.dataset.item + ' to cart');
    b.addEventListener('click', function () {
      var c = read(), l = c.find(function (x) { return x.i === id; });
      if (l) l.q = Math.min(20, l.q + 1); else c.push({ i: id, q: 1, s: [] });
      if (!write(c)) { location.href = 'checkout.html?products=' + id + '%3A1'; return; }
      show(); b.textContent = 'Added';
      setTimeout(function () { b.textContent = 'Add to Cart'; }, 1500);
      (window.dataLayer = window.dataLayer || []).push({ event: 'shop_add_to_cart', item_name: a.dataset.item, value: parseFloat(a.dataset.price), currency: 'USD' });
    });
    /* Buy Now: keep what is already in the cart, make sure this item is in it, then go to checkout. */
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      var c = read();
      if (!c.some(function (x) { return x.i === id; })) c.push({ i: id, q: 1, s: [] });
      if (write(c)) { e.preventDefault(); location.href = 'checkout.html'; }
    });
    a.insertAdjacentElement('afterend', b);
  });
  show(); window.addEventListener('pageshow', show);
})();
