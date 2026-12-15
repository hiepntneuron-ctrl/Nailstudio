// Nails Studio — đo lường quảng cáo (Meta, Google, TikTok).
// Dán mã vào 3 dòng dưới. Để trống dòng nào thì nền tảng đó không được tải.
var NS_PIXELS = {
  meta:   '',   // Meta Pixel ID, ví dụ '123456789012345'  (Events Manager → Data sources)
  google: '',   // Google tag ID, ví dụ 'G-XXXXXXX' (GA4) hoặc 'AW-XXXXXXX' (Google Ads)
  tiktok: ''    // TikTok Pixel ID, ví dụ 'CXXXXXXXXXXXXXXX' (TikTok Ads → Events Manager)
};

(function (P) {
  var ITEM = { item_id: 'chu-decor-3d', item_name: 'Chữ decor 3D in liền khối', price: 300000, quantity: 1 };
  var CUR = 'VND';

  // ---- nạp thư viện của từng nền tảng (chỉ khi có mã) ----
  if (P.meta) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', P.meta); fbq('track', 'PageView');
  }
  if (P.google) {
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + P.google; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', P.google);
  }
  if (P.tiktok) {
    !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.load = function (e) { var n = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = n; ttq._t = ttq._t || {}; ttq._t[e] = +new Date;
        var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = n + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a) };
      ttq.load(P.tiktok); ttq.page() }(window, document, 'ttq');
  }

  // ---- 4 sự kiện, gửi cùng lúc tới cả 3 nền tảng ----
  var MAP = {   // tên GA4  →  [tên Meta, tên TikTok]
    view_item:      ['ViewContent',      'ViewContent'],
    add_to_cart:    ['AddToCart',        'AddToCart'],
    begin_checkout: ['InitiateCheckout', 'InitiateCheckout'],
    purchase:       ['Purchase',         'CompletePayment']
  };
  window.track = function (name, extra) {
    var m = MAP[name]; if (!m) return;
    var value = (extra && extra.value) || ITEM.price, cur = (extra && extra.currency) || CUR;
    try { if (window.fbq) fbq('track', m[0], { value: value, currency: cur, content_ids: [ITEM.item_id], content_type: 'product' }); } catch (_) {}
    try { if (window.gtag) gtag('event', name, Object.assign({ value: value, currency: cur, items: [ITEM], transport_type: 'beacon' }, extra || {})); } catch (_) {}
    try { if (window.ttq) ttq.track(m[1], { value: value, currency: cur, content_id: ITEM.item_id, content_type: 'product' }); } catch (_) {}
  };

  // view_item: khách xem tới phần bảng giá (đã thật sự xem sản phẩm, không chỉ mở trang)
  var price = document.getElementById('bang-gia');
  if (price && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { track('view_item'); io.disconnect(); } }, { threshold: .3 });
    io.observe(price);
  }
  // begin_checkout cũng tính khi khách bấm thẳng Messenger / WhatsApp / gọi điện
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', method = /m\.me\//.test(h) ? 'messenger' : /wa\.me\//.test(h) ? 'whatsapp' : /^tel:/.test(h) ? 'phone' : '';
    if (method && !a.hasAttribute('data-lead-open')) track('begin_checkout', { method: method });
  }, true);
})(NS_PIXELS);
