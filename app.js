/* ═══════════════════════════════════════════════════════════
   SOLEY COFFEE ROASTERS — ORDERING SITE
   Everything runs in the browser: menu, cart, roast clock,
   checkout and confirmation. Orders are simulated locally.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const FREE_OVER = 1500;
  const DELIVERY_FEE = 120;

  const PRODUCTS = {
    'first-light':    { name: 'First Light Blend',    meta: '250 g · beans or ground', price: 620 },
    'lagon':          { name: 'Lagon Single Origin',  meta: '250 g · beans or ground', price: 720 },
    'moka-espresso':  { name: 'Moka Espresso',        meta: '250 g · beans or ground', price: 680 },
    'discovery-set':  { name: 'Discovery Set',        meta: '3 × 150 g · First Light, Lagon, Moka', price: 990 },
    'espresso':       { name: 'Espresso',             meta: 'Made to order', price: 120 },
    'long-black':     { name: 'Long black',           meta: 'Made to order', price: 140 },
    'flat-white':     { name: 'Flat white',           meta: 'Made to order', price: 170 },
    'soley-latte':    { name: 'Soley Latte',          meta: 'Made to order', price: 190 },
    'piman-mocha':    { name: 'Piman Mocha',          meta: 'Made to order', price: 210 },
    'soley-iced':     { name: 'Soley Iced',           meta: 'Made to order', price: 190 },
    'cold-brew':      { name: 'Cold Brew',            meta: 'Made to order', price: 180 }
  };

  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── State ─────────────────────────────────────────────── */
  const STORE_KEY = 'soley-cart-v1';
  let cart = loadCart();
  let view = 'page';               // page | cart | checkout | confirm
  let lastFocus = null;
  let activeFilter = 'all';

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(l => l && PRODUCTS[l.id] && Number(l.qty) > 0)
                .map(l => ({ id: l.id, qty: Math.min(99, Math.max(1, Math.round(Number(l.qty)))) }));
    } catch (e) { return []; }
  }
  function saveCart() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {}
  }
  function cartLines() {
    return cart.map(l => Object.assign({ id: l.id, qty: l.qty }, PRODUCTS[l.id], { line: PRODUCTS[l.id].price * l.qty }));
  }
  function cartCount() { return cart.reduce((n, l) => n + l.qty, 0); }
  function cartSubtotal() { return cart.reduce((n, l) => n + PRODUCTS[l.id].price * l.qty, 0); }
  function shipFee(subtotal, method) {
    if (method === 'pickup') return 0;
    return subtotal >= FREE_OVER ? 0 : DELIVERY_FEE;
  }

  /* ── Roast clock ───────────────────────────────────────── */
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function nextRoast(now) {
    now = now || new Date();
    for (let add = 0; add < 15; add++) {
      const roast = new Date(now.getFullYear(), now.getMonth(), now.getDate() + add, 6, 0, 0, 0);
      const wd = roast.getDay();
      if (wd !== 1 && wd !== 4) continue;           // Monday & Thursday
      const cutoff = new Date(roast);
      cutoff.setDate(roast.getDate() - 1);
      cutoff.setHours(18, 0, 0, 0);                  // 6 pm the night before
      if (cutoff > now) {
        const delivery = new Date(roast);
        delivery.setDate(roast.getDate() + 1);
        return { roast: roast, cutoff: cutoff, delivery: delivery };
      }
    }
    return null;
  }
  function timeLabel(d) {
    let h = d.getHours(); const m = d.getMinutes();
    const ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ap;
  }
  function dateLabel(d) { return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()]; }
  function countdownText(ms) {
    if (ms < 0) ms = 0;
    const d = Math.floor(ms / 86400000);
    const h = Math.floor(ms / 3600000) % 24;
    const m = Math.floor(ms / 60000) % 60;
    return (d > 0 ? d + 'd ' : '') + String(h).padStart(2, '0') + 'h ' + String(m).padStart(2, '0') + 'm';
  }

  function updateClock() {
    const now = new Date();
    const nr = nextRoast(now);
    if (!nr) return;
    const roastDay = WD[nr.roast.getDay()];
    const cutoffDay = WD[nr.cutoff.getDay()];
    const roastStr = roastDay + ', ' + timeLabel(nr.roast);
    const cutoffStr = cutoffDay + ', ' + timeLabel(nr.cutoff);
    const left = countdownText(nr.cutoff - now);

    $$('.js-roast').forEach(el => { el.textContent = roastStr; });
    $$('.js-cutoff').forEach(el => { el.textContent = cutoffStr; });
    $$('.js-countdown').forEach(el => { el.textContent = left; });
    const chip = $('#heroChipText'); if (chip) chip.textContent = 'Next roast · ' + roastStr;
    const how = $('#howClockVal'); if (how) how.textContent = roastStr + ' · order by ' + cutoffStr + ' · at your door ' + WD[nr.delivery.getDay()];
    const hint = $('#coRoastHint'); if (hint) hint.textContent = 'Next roast: ' + roastStr + ' · order by ' + cutoffStr + '.';
  }

  /* ── Render cart UI ────────────────────────────────────── */
  const cartBtn = $('#cartBtn');
  const drawer = $('#cartDrawer');
  const drawerItems = $('#drawerItems');
  const drawerFoot = $('#drawerFoot');
  const drawerProgress = $('#drawerProgress');

  function renderCart(bump) {
    const count = cartCount();
    const subtotal = cartSubtotal();
    const fee = shipFee(subtotal, 'delivery');
    const total = subtotal + fee;

    // header
    $('#cartCount').textContent = count;
    cartBtn.classList.toggle('has-items', count > 0);
    cartBtn.setAttribute('aria-label', 'Open cart, ' + count + (count === 1 ? ' item' : ' items'));
    if (bump) {
      cartBtn.classList.remove('bump');
      void cartBtn.offsetWidth;
      cartBtn.classList.add('bump');
    }

    // drawer header + progress
    $('#drawerCount').textContent = count + (count === 1 ? ' item' : ' items');
    drawerProgress.hidden = count === 0;
    if (count > 0) {
      const fill = $('#dpFill');
      const pct = Math.min(100, Math.round(subtotal / FREE_OVER * 100));
      fill.style.width = pct + '%';
      fill.classList.toggle('full', subtotal >= FREE_OVER);
      if (subtotal >= FREE_OVER) {
        $('#dpText').innerHTML = '<span class="unlocked">Free delivery unlocked.</span>';
      } else {
        $('#dpText').innerHTML = 'You’re <b>' + rs(FREE_OVER - subtotal) + '</b> away from free delivery.';
      }
    }

    // drawer items
    if (count === 0) {
      drawerItems.innerHTML =
        '<div class="cart-empty">' +
          '<svg class="mark" viewBox="0 0 72 46" aria-hidden="true"><line x1="6" y1="34" x2="66" y2="34" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M28 34a8 8 0 0 1 16 0Z" fill="var(--sun,#DDA13F)"/></svg>' +
          '<h3>Nothing in the cup yet.</h3>' +
          '<p>Fresh beans, cold brew and a latte with honey. Start with this week’s coffee.</p>' +
          '<button class="btn btn-primary btn-sm" type="button" data-browse>Browse this week’s coffee</button>' +
        '</div>';
      drawerFoot.hidden = true;
    } else {
      drawerItems.innerHTML = cartLines().map(l =>
        '<div class="ci" data-id="' + l.id + '">' +
          '<div>' +
            '<div class="ci-name">' + esc(l.name) + '</div>' +
            '<div class="ci-meta">' + esc(l.meta) + '</div>' +
          '</div>' +
          '<div class="ci-right">' + rs(l.line) + '<span class="ci-unit">' + rs(l.price) + ' each</span></div>' +
          '<div class="ci-ctrl">' +
            '<div class="stepper">' +
              '<button type="button" data-dec="' + l.id + '" aria-label="One less ' + esc(l.name) + '">−</button>' +
              '<span aria-live="polite">' + l.qty + '</span>' +
              '<button type="button" data-inc="' + l.id + '" aria-label="One more ' + esc(l.name) + '">+</button>' +
            '</div>' +
            '<button class="ci-remove" type="button" data-remove="' + l.id + '">Remove</button>' +
          '</div>' +
        '</div>'
      ).join('');
      drawerFoot.hidden = false;
      $('#dfSubtotal').textContent = rs(subtotal);
      $('#dfDelivery').textContent = fee === 0 ? 'Free' : rs(fee);
      $('#dfTotal').textContent = rs(total);
    }

    // mobile bar
    const mCart = $('#mCart');
    mCart.classList.toggle('show', count > 0 && view === 'page');
    $('#mCartCount').textContent = count + (count === 1 ? ' item' : ' items');
    $('#mCartTotal').textContent = rs(total);

    // checkout summary
    renderCheckoutSummary();
  }

  function selectedMethod() {
    const el = $('input[name="method"]:checked');
    return el ? el.value : 'delivery';
  }

  function renderCheckoutSummary() {
    const lines = cartLines();
    const count = cartCount();
    const subtotal = cartSubtotal();
    const method = selectedMethod();
    const fee = shipFee(subtotal, method);
    const total = subtotal + fee;

    $$('.js-ship-fee').forEach(el => { el.textContent = subtotal >= FREE_OVER && subtotal > 0 ? 'Free' : rs(DELIVERY_FEE); });

    const coItems = $('#coItems');
    if (!coItems) return;
    $('#coCount').textContent = count + (count === 1 ? ' item' : ' items');
    coItems.innerHTML = lines.length ? lines.map(l =>
      '<div class="co-item">' +
        '<div><div class="co-item-name">' + esc(l.name) + '</div><div class="co-item-meta">' + esc(l.meta) + ' · × ' + l.qty + '</div></div>' +
        '<div class="co-item-price">' + rs(l.line) + '</div>' +
      '</div>'
    ).join('') : '<div class="co-item"><div class="co-item-meta">Your cart is empty.</div></div>';

    $('#coSubtotal').textContent = rs(subtotal);
    $('#coDelivery').textContent = fee === 0 ? (method === 'pickup' ? 'Free · pickup' : 'Free') : rs(fee);
    $('#coTotal').textContent = rs(total);
    $('#placeOrderBtn').textContent = 'Place order · ' + rs(total);

    const note = $('#coShipNote');
    if (method === 'pickup') {
      note.textContent = 'Pick up from 8 am on roast day · Royal Road, Moka';
    } else if (subtotal > 0 && subtotal < FREE_OVER) {
      note.textContent = rs(FREE_OVER - subtotal) + ' away from free delivery';
    } else if (subtotal >= FREE_OVER) {
      note.textContent = 'Free delivery unlocked';
    } else {
      note.textContent = '';
    }
  }

  /* ── Add to cart ───────────────────────────────────────── */
  function addToCart(id) {
    if (!PRODUCTS[id]) return;
    const line = cart.find(l => l.id === id);
    if (line) line.qty = Math.min(99, line.qty + 1);
    else cart.push({ id: id, qty: 1 });
    saveCart();
    renderCart(true);
    if (view === 'page' || view === 'cart') openDrawer();
  }

  document.addEventListener('click', function (e) {
    const add = e.target.closest('[data-add]');
    if (!add) return;
    const id = add.getAttribute('data-add');
    const original = add.textContent;
    add.textContent = 'Added';
    add.classList.add('added');
    setTimeout(function () { add.textContent = original; add.classList.remove('added'); }, 1100);
    addToCart(id);
  });

  drawerItems.addEventListener('click', function (e) {
    const inc = e.target.closest('[data-inc]');
    const dec = e.target.closest('[data-dec]');
    const rem = e.target.closest('[data-remove]');
    const browse = e.target.closest('[data-browse]');
    if (browse) { closeDrawer(false); scrollToMenu(); return; }
    if (inc) {
      const l = cart.find(x => x.id === inc.getAttribute('data-inc'));
      if (l) l.qty = Math.min(99, l.qty + 1);
    } else if (dec) {
      const id = dec.getAttribute('data-dec');
      const l = cart.find(x => x.id === id);
      if (l) { l.qty -= 1; if (l.qty <= 0) cart = cart.filter(x => x.id !== id); }
    } else if (rem) {
      cart = cart.filter(x => x.id !== rem.getAttribute('data-remove'));
    } else { return; }
    saveCart();
    renderCart(false);
    if (cart.length === 0 && view === 'checkout') { closeCheckout(false); openDrawer(); }
  });

  /* ── Views: drawer, checkout, confirm ──────────────────── */
  const scrim = $('#scrim');
  const checkout = $('#checkout');
  const confirm = $('#confirm');

  function lockBody(locked) { document.body.classList.toggle('locked', locked); }

  function openDrawer() {
    if (view === 'page') lastFocus = document.activeElement;
    view = 'cart';
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    scrim.classList.add('show');
    lockBody(true);
    $('#mCart').classList.remove('show');
    setTimeout(function () { $('#drawerClose').focus({ preventScroll: true }); }, 80);
  }
  function closeDrawer(restoreFocus) {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (view === 'cart') {
      view = 'page';
      scrim.classList.remove('show');
      lockBody(false);
      renderCart(false);
      if (restoreFocus !== false && lastFocus && lastFocus.focus) lastFocus.focus();
    }
  }
  function openCheckout() {
    if (cart.length === 0) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('show');
    view = 'checkout';
    $('#promoMsg').textContent = '';
    $('#promoInput').value = '';
    clearErrors();
    renderCheckoutSummary();
    checkout.classList.add('open');
    checkout.setAttribute('aria-hidden', 'false');
    checkout.scrollTop = 0;
    lockBody(true);
    setTimeout(function () { $('#backToCart').focus({ preventScroll: true }); }, 120);
  }
  function closeCheckout(toCart) {
    checkout.classList.remove('open');
    checkout.setAttribute('aria-hidden', 'true');
    if (toCart) { view = 'page'; openDrawer(); }
    else if (view === 'checkout') { view = 'page'; lockBody(false); renderCart(false); }
  }
  function openConfirm() {
    checkout.classList.remove('open');
    checkout.setAttribute('aria-hidden', 'true');
    view = 'confirm';
    confirm.classList.add('open');
    confirm.setAttribute('aria-hidden', 'false');
    confirm.scrollTop = 0;
    lockBody(true);
    setTimeout(function () { $('#cfBack').focus({ preventScroll: true }); }, 140);
  }
  function closeConfirm() {
    confirm.classList.remove('open');
    confirm.setAttribute('aria-hidden', 'true');
    view = 'page';
    lockBody(false);
    renderCart(false);
    scrollToMenu();
  }

  function scrollToMenu() {
    const target = $('#menu');
    if (target) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  cartBtn.addEventListener('click', function () { if (view === 'page') openDrawer(); });
  $('#drawerClose').addEventListener('click', function () { closeDrawer(true); });
  scrim.addEventListener('click', function () { if (view === 'cart') closeDrawer(true); });
  $('#mCartBtn').addEventListener('click', openDrawer);
  $('#toCheckout').addEventListener('click', openCheckout);
  $('#backToCart').addEventListener('click', function () { closeCheckout(true); });
  $('#coBrand').addEventListener('click', function (e) { e.preventDefault(); closeCheckout(false); scrollToMenu(); });
  $('#cfBack').addEventListener('click', closeConfirm);
  $('#cfCloseTop').addEventListener('click', closeConfirm);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (view === 'confirm') closeConfirm();
    else if (view === 'checkout') closeCheckout(true);
    else if (view === 'cart') closeDrawer(true);
  });

  // method / payment change
  $$('input[name="method"]').forEach(function (r) {
    r.addEventListener('change', function () {
      const pickup = selectedMethod() === 'pickup';
      $('#addrBlock').hidden = pickup;
      if (pickup) { clearFieldError('fAddress'); clearFieldError('fRegion'); }
      renderCheckoutSummary();
    });
  });

  /* ── Filters ───────────────────────────────────────────── */
  const groups = $$('.group[data-group]');
  function setFilter(f) {
    activeFilter = f;
    $$('.pill').forEach(function (p) {
      const on = p.getAttribute('data-filter') === f;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    groups.forEach(function (g) {
      const show = f === 'all' || g.getAttribute('data-group') === f;
      g.hidden = !show;
      if (show) {
        g.classList.remove('enter');
        void g.offsetWidth;
        g.classList.add('enter');
        // make sure cards inside are visible (they may not have been observed while hidden)
        $$('.reveal', g).forEach(function (el) { el.classList.add('in'); });
      }
    });
  }
  $$('.pill').forEach(function (p) {
    p.addEventListener('click', function () { setFilter(p.getAttribute('data-filter')); });
  });
  $$('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function () { setFilter(a.getAttribute('data-jump')); });
  });

  /* ── Promo ─────────────────────────────────────────────── */
  $('#promoApply').addEventListener('click', function () {
    const v = $('#promoInput').value.trim();
    $('#promoMsg').textContent = v ? 'That code isn’t active this week.' : 'Enter a code first.';
  });
  $('#promoInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); $('#promoApply').click(); }
  });

  /* ── Checkout validation + order ───────────────────────── */
  function showFieldError(id, on) {
    const input = $('#' + id);
    if (!input) return;
    input.classList.toggle('invalid', on);
    input.setAttribute('aria-invalid', on ? 'true' : 'false');
    const err = $('.err[data-err="' + id + '"]');
    if (err) err.classList.toggle('show', on);
  }
  function clearFieldError(id) { showFieldError(id, false); }
  function clearErrors() {
    ['fName', 'fPhone', 'fEmail', 'fAddress', 'fRegion'].forEach(clearFieldError);
  }
  ['fName', 'fPhone', 'fEmail', 'fAddress', 'fRegion'].forEach(function (id) {
    const el = $('#' + id);
    if (el) el.addEventListener('input', function () { clearFieldError(id); });
  });

  function validate() {
    let ok = true, first = null;
    function check(id, valid) {
      showFieldError(id, !valid);
      if (!valid) { ok = false; if (!first) first = $('#' + id); }
    }
    check('fName', $('#fName').value.trim().length >= 2);
    check('fPhone', $('#fPhone').value.replace(/\D/g, '').length >= 7);
    check('fEmail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#fEmail').value.trim()));
    if (selectedMethod() === 'delivery') {
      check('fAddress', $('#fAddress').value.trim().length >= 5);
      check('fRegion', !!$('#fRegion').value);
    }
    if (!ok && first) {
      first.focus({ preventScroll: false });
      const top = first.closest('.co-step');
      if (top) top.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return ok;
  }

  function renderConfirm(order) {
    const deliveryDay = order.deliveryDay;
    const roastDay = order.roastDay;
    const pickup = order.method === 'pickup';

    $('#cfStatus').textContent = 'Order #' + order.no + ' · Confirmed';
    $('#cfOrderNo').textContent = 'Order #' + order.no + ' · Confirmed';
    $('#cfTitle').textContent = pickup ? ('Ready ' + roastDay + '.') : ('See you ' + deliveryDay + '.');
    $('#cfAccent').textContent = pickup
      ? ('Roasted ' + roastDay + '. Ready from 8 am.')
      : ('Roasted ' + roastDay + '. At your door ' + deliveryDay + '.');
    $('#cfSub').innerHTML = pickup
      ? 'We’ve emailed your receipt to <b>' + esc(order.email) + '</b>. Your order is booked onto ' + roastDay + '’s roast — collect it from 8 am at Royal Road, Moka. Nothing more to do except pick your mug.'
      : 'We’ve emailed your receipt to <b>' + esc(order.email) + '</b>. Your beans are booked onto ' + roastDay + '’s roast. Nothing more to do except pick your mug.';

    const step3 = pickup
      ? { n: '03', h: 'Pick up at the roastery', w: roastDay + ', from 8 am', p: 'Royal Road, Moka. Bring order #' + order.no + '.' }
      : { n: '03', h: 'At your door', w: deliveryDay + ' morning', p: 'Islandwide delivery. Free over Rs 1,500.' };

    $('#cfSteps').innerHTML =
      '<div class="cf-step"><span class="n">01</span><h3>Order placed</h3><span class="when">Today, ' + esc(order.placedTime) + '</span><p>Your order joins ' + roastDay + '’s roast list.</p></div>' +
      '<div class="cf-step"><span class="n">02</span><h3>Roast day</h3><span class="when">' + esc(dateLabel(order.roastDate)) + ' · 6 am</span><p>We roast and pack your beans, stamped with the date.</p></div>' +
      '<div class="cf-step"><span class="n">' + step3.n + '</span><h3>' + esc(step3.h) + '</h3><span class="when">' + esc(step3.w) + '</span><p>' + esc(step3.p) + '</p></div>';

    $('#cfDeliverLabel').textContent = pickup ? 'Collect from' : 'Delivering to';
    $('#cfName').textContent = order.name;
    const lines = [];
    if (!pickup) {
      lines.push('<strong>' + esc(order.address) + '</strong>');
      lines.push(esc(order.region));
      lines.push(esc(order.phone));
      lines.push(esc(order.email));
      lines.push('Standard delivery · ' + deliveryDay + ' morning');
    } else {
      lines.push('<strong>Royal Road, Moka</strong>');
      lines.push(esc(order.phone));
      lines.push(esc(order.email));
      lines.push('Pick up · ready from 8 am on roast day');
    }
    $('#cfLines').innerHTML = lines.join('<br>');

    $('#cfItems').innerHTML = order.items.map(function (l) {
      return '<div class="co-item">' +
        '<div><div class="co-item-name">' + esc(l.name) + '</div><div class="co-item-meta">' + esc(l.meta) + ' · × ' + l.qty + '</div></div>' +
        '<div class="co-item-price">' + rs(l.line) + '</div>' +
      '</div>';
    }).join('');

    $('#cfSubtotal').textContent = rs(order.subtotal);
    $('#cfDelivery').textContent = order.delivery === 0 ? (pickup ? 'Free · pickup' : 'Free') : rs(order.delivery);
    $('#cfTotal').textContent = rs(order.total);

    const cash = order.payment === 'Cash';
    $('#cfTotalLabel').textContent = cash ? 'Total' : 'Total paid';
    $('#cfPayMethod').textContent = order.payment === 'Juice' ? 'Paid with Juice' : order.payment === 'MCB' ? 'Paid with MCB' : 'Cash on delivery';
    $('#cfPayState').textContent = cash ? 'Pay the rider on arrival' : 'Payment received';
  }

  $('#orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (cart.length === 0) { closeCheckout(false); return; }
    if (!validate()) return;

    const now = new Date();
    const nr = nextRoast(now);
    const method = selectedMethod();
    const payment = ($('input[name="payment"]:checked') || {}).value || 'Juice';
    const subtotal = cartSubtotal();
    const fee = shipFee(subtotal, method);
    const order = {
      no: 'SL-' + Math.floor(2040 + Math.random() * 160),
      placedTime: timeLabel(now),
      roastDate: nr.roast,
      roastDay: WD[nr.roast.getDay()],
      deliveryDay: WD[nr.delivery.getDay()],
      method: method,
      payment: payment,
      name: $('#fName').value.trim(),
      phone: $('#fPhone').value.trim(),
      email: $('#fEmail').value.trim(),
      address: method === 'delivery' ? $('#fAddress').value.trim() : '',
      region: method === 'delivery' ? $('#fRegion').value : '',
      items: cartLines(),
      subtotal: subtotal,
      delivery: fee,
      total: subtotal + fee
    };

    cart = [];
    saveCart();
    renderConfirm(order);
    view = 'confirm';
    renderCart(false);
    openConfirm();
  });

  /* ── Header, reveal, video, misc ───────────────────────── */
  const header = $('#siteHeader');
  function onScroll() { header.classList.toggle('is-stuck', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reveal on scroll
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // hero chip jumps to roast days
  const chip = $('#heroChip');
  if (chip) chip.addEventListener('click', function () {
    const t = $('#roastdays');
    if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  // hero video
  const video = $('#heroVideo');
  const vToggle = $('#videoToggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function syncVideoBtn() {
    if (!vToggle || !video) return;
    const paused = video.paused || reduced;
    vToggle.textContent = paused ? 'Play film' : 'Pause film';
    vToggle.classList.toggle('is-paused', paused);
    vToggle.setAttribute('aria-label', paused ? 'Play the coffee pour film' : 'Pause the coffee pour film');
  }
  if (video) {
    if (reduced) {
      video.removeAttribute('autoplay');
      video.pause();
    } else {
      video.play().catch(function () {});
    }
    video.addEventListener('play', syncVideoBtn);
    video.addEventListener('pause', syncVideoBtn);
    if (vToggle) {
      vToggle.addEventListener('click', function () {
        if (video.paused) { video.play().catch(function () {}); } else { video.pause(); }
        setTimeout(syncVideoBtn, 50);
      });
    }
    const srcEl = video.querySelector('source');
    if (srcEl) srcEl.addEventListener('error', function () { if (vToggle) vToggle.parentElement.style.display = 'none'; });
    syncVideoBtn();
  }

  // opening cart with persisted items on mobile shows the bottom bar
  updateClock();
  setInterval(updateClock, 15000);
  renderCart(false);
})();
