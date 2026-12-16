/* OLEA DJERBA - single product pages: gallery + zoom, tabs, quantity -> order form. */
(function () {
	'use strict';
	var main = document.querySelector('.olea-gallery-main');
	var thumbs = Array.prototype.slice.call(document.querySelectorAll('.olea-gallery-thumb'));
	var current = 0;                                         // photo 1 is the packshot
	function pick(i) {
		var from = thumbs[i].querySelector('img'), to = main.querySelector('img');
		current = i;
		to.src = from.src; to.alt = from.alt;
		thumbs.forEach(function (t, n) { t.setAttribute('aria-pressed', n === i ? 'true' : 'false'); });
	}
	thumbs.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
	if (main && thumbs.length) pick(0);
	if (main) main.addEventListener('click', function () {
		var $ = window.jQuery;
		if (!$ || !$.magnificPopup) return;
		$.magnificPopup.open({
			type: 'image', gallery: { enabled: true },
			items: thumbs.map(function (b) { return { src: b.querySelector('img').src }; })
		}, current);
	});

	var tabs = Array.prototype.slice.call(document.querySelectorAll('.olea-tabs [role="tab"]'));
	function show(tab) {
		tabs.forEach(function (t) {
			var on = t === tab;
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.parentNode.classList.toggle('active', on);
			document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
		});
	}
	tabs.forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); show(t); }); });
	if (tabs.length) show(tabs[0]);

	var order = document.querySelector('.olea-order-btn'), qty = document.querySelector('.olea-order .qty');
	if (order && qty) order.addEventListener('click', function () {
		var n = parseInt(qty.value, 10), url = new URL(order.href);
		url.searchParams.set('qty', n > 0 ? n : 1);
		order.href = url.href;
	});
})();
