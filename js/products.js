/* Soléa — product grid renderer.
 *
 * The cards are built from data/products.json. Nothing about a product — name,
 * price, photo, order link — is written in the HTML.
 *
 * Served over http(s), the page reads data/products.json itself on every load, so
 * an edit to that file (GitHub's web editor included) shows up on the next visit
 * with no build step. Opened straight from the folder, browsers block that fetch,
 * so the built copy in data/products.js is used instead — run `node build.js`
 * after editing the JSON in that case.
 */
(function () {
  'use strict';

  var grid = document.getElementById('productGrid');
  if (!grid) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function orderHref(p, data) {
    var label = [p.name, p.sub].filter(Boolean).join(' ');
    var msg = 'أهلاً ' + (data.brand || 'Soléa') + ' 👋 عايز أطلب: ' +
      label + ' — ' + p.price + ' ' + (data.currency && data.currency.ar ? data.currency.ar : 'جنيه');
    return 'https://wa.me/' + data.whatsapp + '?text=' + encodeURIComponent(msg);
  }

  function card(p, data, index) {
    var li = document.createElement('li');
    li.className = 'card';
    li.dataset.id = p.id;
    li.style.setProperty('--i', index);

    var label = [p.name, p.sub].filter(Boolean).join(' ');
    var alt = p.ar ? label + ' — ' + p.ar : label;

    li.innerHTML =
      '<div class="card__media">' +
        '<img class="card__photo" src="' + esc(p.image) + '" alt="' + esc(alt) + '"' +
          ' width="820" height="1025">' +
        '<span class="card__tag" aria-hidden="true">' +
          '<span class="num">' + esc(p.price) + '</span>' +
          '<span class="cur">' + esc((data.currency && data.currency.ar) || 'جنيه') + '</span>' +
        '</span>' +
      '</div>' +
      '<h3 class="card__name latin" dir="ltr">' + esc(p.name) +
        (p.sub ? ' <span>' + esc(p.sub) + '</span>' : '') + '</h3>' +
      (p.ar ? '<p class="card__ar">' + esc(p.ar) + '</p>' : '') +
      '<p class="card__price"><span class="num">' + esc(p.price) + '</span>' +
        ' <span class="cur">' + esc((data.currency && data.currency.ar) || 'جنيه') + '</span></p>' +
      '<a class="card__order" href="' + esc(orderHref(p, data)) + '" target="_blank" rel="noopener">' +
        'اطلبه <span aria-hidden="true">←</span></a>';

    return li;
  }

  function wireTouch(root) {
    // tap = same gentle reveal as hover, without hijacking the order link
    root.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      if (e.target.closest('a')) return;
      var card = e.target.closest('.card');
      if (!card) return;
      var wasOpen = card.classList.contains('is-open');
      root.querySelectorAll('.card.is-open').forEach(function (c) { c.classList.remove('is-open'); });
      if (!wasOpen) card.classList.add('is-open');
      clearTimeout(card._t);
      card._t = setTimeout(function () { card.classList.remove('is-open'); }, 1600);
    });
  }

  function collectionHref(data, c) {
    var msg = 'أهلاً ' + (data.brand || 'Soléa') + ' 👋 عايز أطلب: The Full Collection — ' +
      c.price + ' ' + (data.currency && data.currency.code ? data.currency.code : 'EGP');
    return 'https://wa.me/' + data.whatsapp + '?text=' + encodeURIComponent(msg);
  }

  // the collection block in the hero follows the same file as the cards
  function applyCollection(data) {
    var c = data.collection || {};
    if (c.price != null) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-collection-price]'), function (el) {
        el.textContent = c.price;
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-collection-order]'), function (a) {
        a.href = collectionHref(data, c);
      });
    }
    if (c.count != null) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-collection-count]'), function (el) {
        el.textContent = c.count;
      });
    }
  }

  function render(data) {
    applyCollection(data);
    grid.innerHTML = '';
    var frag = document.createDocumentFragment();
    data.products.forEach(function (p, i) { frag.appendChild(card(p, data, i)); });
    grid.appendChild(frag);
    grid.classList.add('is-ready');
    wireTouch(grid);
  }

  function fallback() {
    if (window.SOLEA_PRODUCTS) { render(window.SOLEA_PRODUCTS); return; }
    grid.innerHTML = '<li class="card card--empty">مش قادرين نحمّل المنتجات — افتح الصفحة من فولدر الموقع كامل.</li>';
  }

  // file:// — no fetch, use the built copy
  if (location.protocol === 'file:') { fallback(); return; }

  // served — the JSON is the source of truth; the cache-buster makes an edit show up
  fetch('data/products.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      if (!data || !Array.isArray(data.products) || !data.products.length) throw new Error('empty');
      render(data);
    })
    .catch(fallback);
})();
