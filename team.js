// Nails Studio — mục Đội ngũ trên trang chủ (VI và EN).
// Dữ liệu sửa trong /admin → Đội ngũ. Không có ai đang hiện thì mục này ẩn luôn.
(function () {
  var C = window.NS_SUPABASE, grid = document.getElementById('teamGrid');
  if (!C || !grid || !window.fetch) return;
  var sec = grid.closest('section');
  var en = document.documentElement.lang === 'en';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  fetch(C.url + '/rest/v1/team_members?select=name,role_vi,role_en,bio_vi,bio_en,photo_path&visible=eq.true&order=sort_order.asc,id.asc',
        { headers: { apikey: C.key } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) {
      if (!list || !list.length) return;
      grid.innerHTML = list.map(function (m) {
        var role = en ? (m.role_en || m.role_vi) : m.role_vi;
        var bio = en ? (m.bio_en || m.bio_vi) : m.bio_vi;
        var ph = m.photo_path
          ? '<img loading="lazy" src="' + esc(C.url + '/storage/v1/object/public/team/' + m.photo_path.split('/').map(encodeURIComponent).join('/')) + '" alt="' + esc(m.name) + '">'
          : '<span aria-hidden="true">' + esc((m.name || '?').trim().split(/\s+/).pop().charAt(0).toUpperCase()) + '</span>';
        return '<article class="tm"><div class="tm-ph">' + ph + '</div><div class="tm-b"><h3>' + esc(m.name) + '</h3>' +
          (role ? '<div class="tm-role">' + esc(role) + '</div>' : '') + (bio ? '<p>' + esc(bio) + '</p>' : '') + '</div></article>';
      }).join('');
      sec.hidden = false;
      document.querySelectorAll('[data-team-link]').forEach(function (a) { a.hidden = false; });
    })
    .catch(function () {});
})();
