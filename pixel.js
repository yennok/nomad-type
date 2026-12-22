/* Meta pixel for the Nomad Type ads (22.12.2026).
   PageView on every page. On /thank-you?order=il (where morning / Grow sends an Israeli buyer after paying)
   it also sends a Purchase with the amount charged in ILS, read from ?v= that the checkout worker adds. */
(function () {
  if (window.__ntPixel) return;
  window.__ntPixel = 1;
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1488912893392395');
  fbq('track', 'PageView');
  try {
    var q = new URLSearchParams(location.search);
    if (/thank-you/.test(location.pathname) && q.get('order') === 'il') {
      var v = parseFloat(q.get('v'));
      fbq('track', 'Purchase', { value: v > 0 ? v : 0, currency: 'ILS' });
    }
  } catch (e) {}
})();
