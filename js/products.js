/* Soléa — product grid renderer.
 *
 * The cards are built from data/products.json (via data/products.js, produced by
 * `node build.js`). Nothing about a product — name, price, photo, order link —
 * is written in the HTML: change the JSON, run the build, the page follows.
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

  function render(data) {
    grid.innerHTML = '';
    var frag = document.createDocumentFragment();
    data.products.forEach(function (p, i) { frag.appendChild(card(p, data, i)); });
    grid.appendChild(frag);
    grid.classList.add('is-ready');
    wireTouch(grid);
  }

  if (window.SOLEA_PRODUCTS) { render(window.SOLEA_PRODUCTS); return; }

  // fallback for a served copy where data/products.js has not been built yet
  fetch('data/products.json')
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function () {
      grid.innerHTML = '<li class="card card--empty">مش قادرين نحمّل المنتجات — افتح الصفحة من فولدر الموقع كامل.</li>';
    });
})();
