// Nails Studio — đăng nhập, mã giới thiệu, lưu lead.
// Cần nạp trước: supabase-config.js và thư viện supabase-js.
(function () {
  var C = window.NS_SUPABASE;
  var REF_KEY = 'ns_ref';
  var REF_DAYS = 60;              // khớp "Số ngày lưu mã trên trình duyệt" mặc định

  // --- 1. Lưu mã ?ref= khi khách mở link giới thiệu ---
  try {
    var q = new URLSearchParams(location.search).get('ref');
    if (q && /^[A-Za-z0-9]{4,16}$/.test(q)) {
      localStorage.setItem(REF_KEY, JSON.stringify({ code: q.toUpperCase(), until: Date.now() + REF_DAYS * 864e5 }));
    }
  } catch (_) {}

  function getRef() {
    try {
      var r = JSON.parse(localStorage.getItem(REF_KEY) || 'null');
      if (r && r.until > Date.now()) return r.code;
      localStorage.removeItem(REF_KEY);
    } catch (_) {}
    return null;
  }

  var sb = (window.supabase && C) ? window.supabase.createClient(C.url, C.key) : null;
  var session = null;

  var NS = window.NS = {
    sb: sb,
    getRef: getRef,
    session: function () { return session; },

    signIn: function (provider) {
      if (!sb) return;
      return sb.auth.signInWithOAuth({
        provider: provider || 'google',
        options: { redirectTo: location.origin + '/tai-khoan.html' }
      });
    },

    signOut: function () {
      if (!sb) return Promise.resolve();
      return sb.auth.signOut().then(function () { location.href = 'index.html'; });
    },

    // Lưu lead. Dùng fetch keepalive để vẫn gửi xong khi trang chuyển sang Messenger.
    saveLead: function (lead) {
      if (!C) return;
      var row = Object.assign({ source: 'popup', ref_code: getRef() }, lead);
      if (session) row.user_id = session.user.id;
      var headers = { apikey: C.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
      if (session) headers.Authorization = 'Bearer ' + session.access_token;
      try {
        fetch(C.url + '/rest/v1/leads', { method: 'POST', headers: headers, body: JSON.stringify(row), keepalive: true })
          .catch(function () {});
      } catch (_) {}
    }
  };

  // --- 2. Theo dõi trạng thái đăng nhập ---
  function paintNav() {
    document.querySelectorAll('[data-acc]').forEach(function (a) {
      var label = a.querySelector('[data-acc-label]') || a;
      label.textContent = session ? 'Tài khoản' : 'Đăng nhập';
    });
  }

  if (!sb) { NS.ready = Promise.resolve(null); paintNav(); return; }

  // Trang khác dùng NS.ready.then(...) để biết khách đã đăng nhập chưa
  NS.ready = sb.auth.getSession().then(function (r) {
    session = r.data.session;
    paintNav();
    return session;
  });

  sb.auth.onAuthStateChange(function (event, s) {
    session = s;
    paintNav();
    // Vừa đăng nhập: gắn người giới thiệu nếu có mã đã lưu
    if (event === 'SIGNED_IN' && s) {
      var code = getRef();
      if (code) {
        sb.rpc('claim_referral', { code: code }).then(function (r) {
          if (r.data && r.data !== 'invalid_code' && r.data !== 'program_off') localStorage.removeItem(REF_KEY);
        });
      }
    }
  });
})();
