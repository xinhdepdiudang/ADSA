(function kqMain() {
  'use strict';
  var VERSION = '1.18';
  // A saved copy ("bản lưu") carries its data in window.__KQ_SNAP and opens anywhere, offline, without aschool.
  var SNAP = window.__KQ_SNAP || null;
  if (SNAP) { var old = document.getElementById('kq-ov'); if (old) old.remove(); }
  else if (window.__kqApp) { window.__kqApp.open(); return; }
  if (!SNAP && location.hostname !== 'id.aschool.edu.vn') { alert('Hãy mở trang id.aschool.edu.vn, đăng nhập tài khoản phụ huynh, rồi bấm lại nút này.'); return; }
  if (!SNAP && (/\/login/.test(location.pathname) || document.querySelector('#username, #login-submit-btn'))) { alert('Bạn chưa đăng nhập. Hãy đăng nhập id.aschool.edu.vn rồi bấm lại nút này.'); return; }
  // Works from any aschool page. The account's own space is read from the home page (/) in discoverSites(): after login
  // aschool may land on another space (e.g. a school's /23642/appstart/about), so the page's own space is only a fallback.
  var siteMatch = location.pathname.match(/^\/(\d+)\/appstart/);
  var HOME_SITE = null;
  var PAGE_SITES = Array.from(new Set(Array.from(document.documentElement.innerHTML.matchAll(/\/(\d{3,7})\/appstart/g), function (m) { return m[1]; })));

  // ---------- styles ----------
  // Clay colours on flat surfaces: no shadows, thin rims, 200ms soft press.
  var CSS = `
#kq-ov{--clay-peach:#FDBCB4;--clay-blue:#ADD8E6;--clay-mint:#98FF98;--clay-lavender:#E6E6FA;--clay-pink:#FFD1DC;--clay-sage:#B5EAD7;--clay-pink-deep:#EC4899;--clay-bg:#F0E6FA;--clay-text:#374151;--clay-muted:#4B5563;--clay-well:#FAF8FF;--clay-rim:1.5px solid rgba(55,65,81,.14)}
#kq-ov{position:fixed;inset:0;z-index:2147483000;background:var(--clay-bg);overflow:auto;font-family:"Nunito",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--clay-text);font-size:15px;line-height:1.5;-webkit-text-size-adjust:100%}
#kq-ov *{box-sizing:border-box}
#kq-ov h1,#kq-ov h2,#kq-ov h3{font-weight:700}
#kq-ov .kq-wrap{margin:0;padding:20px clamp(12px,2vw,24px) 32px}
#kq-ov .kq-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px}
#kq-ov .kq-title{font-weight:800;font-size:22px;line-height:1.15;margin:0;flex:1 1 auto}
#kq-ov .kq-act{font:inherit;font-weight:700;padding:8px 18px;border-radius:1rem;border:var(--clay-rim);background:var(--clay-peach);color:var(--clay-text);cursor:pointer;transition:transform 200ms ease-out}
#kq-ov .kq-act[data-a="reload"]{background:var(--clay-blue)}
#kq-ov .kq-act[data-a="save"]{background:var(--clay-mint)}
#kq-ov .kq-act[disabled]{opacity:.6;cursor:progress;transform:none}
#kq-ov .kq-saved{margin:0 0 12px;padding:12px 16px;border-radius:1rem;border:var(--clay-rim);background:#fff;font-size:14px}
#kq-ov .kq-saved:empty{display:none}
#kq-ov .kq-saved b{font-weight:800}
#kq-ov .kq-snapnote{margin-left:10px;color:var(--clay-muted)}
#kq-ov.kq-static .kq-scroll{direction:rtl}
#kq-ov.kq-static .kq-scroll svg{direction:ltr}
#kq-ov.kq-static details.kq-sec{margin:0 0 16px;color:var(--clay-text);font-size:15px}
#kq-ov.kq-static details.kq-sec>summary{font-size:18px;font-weight:800;padding:12px 18px;background:var(--clay-pink);border:var(--clay-rim);border-radius:1.5rem;margin-bottom:14px}
#kq-ov .kq-meta{color:var(--clay-muted);font-size:13px;margin:6px 0 14px;display:flex;flex-wrap:wrap;align-items:center;row-gap:8px}
#kq-ov .kq-updated{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:1rem;border:var(--clay-rim);background:var(--clay-mint);color:var(--clay-text);font-size:14px;font-weight:700}
#kq-ov .kq-updated svg{flex:none}
#kq-ov .kq-updated b{font-weight:800;font-size:16px;font-variant-numeric:tabular-nums}
#kq-ov .kq-src{margin-left:10px;color:var(--clay-muted)}
#kq-ov .kq-seg,#kq-ov .kq-tabs{display:flex;flex-wrap:wrap;gap:8px}
#kq-ov .kq-btn{font:inherit;font-weight:700;font-size:14px;line-height:1.3;padding:4px 14px;border-radius:1rem;border:var(--clay-rim);background:rgba(255,255,255,.75);color:var(--clay-text);cursor:pointer;transition:transform 200ms ease-out,background-color 200ms ease-out}
#kq-ov .kq-btn[aria-pressed="true"]{background:var(--clay-mint)}
#kq-ov .kq-btn[aria-pressed="true"]::before{content:"✓ "}
#kq-ov .kq-btn:hover,#kq-ov .kq-act:hover{transform:scale(1.05)}
#kq-ov .kq-btn:active,#kq-ov .kq-act:active{transform:scale(.97)}
#kq-ov .kq-btn:focus-visible,#kq-ov .kq-act:focus-visible,#kq-ov select:focus-visible,#kq-ov summary:focus-visible{outline:3px solid #6D28D9;outline-offset:4px}
#kq-ov .kq-divider{display:none}
#kq-ov .kq-filters{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:10px 16px;align-items:center;margin-bottom:12px;padding:1.25rem;background:var(--clay-pink);border:var(--clay-rim);border-radius:1.5rem}
#kq-ov .kq-flabel{color:var(--clay-text);font-size:14px;font-weight:800}
#kq-ov .kq-filters select{font:inherit;font-weight:700;font-size:14px;color:var(--clay-text);background:var(--clay-blue);border:var(--clay-rim);border-radius:1rem;line-height:1.3;padding:3px 34px 3px 12px;min-height:30px;cursor:pointer;justify-self:start;-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1.5 1.5l4.5 4.5 4.5-4.5' fill='none' stroke='%23374151' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;background-size:12px 8px}
@media (max-width:600px){#kq-ov .kq-filters{grid-template-columns:minmax(0,1fr);gap:6px;padding:1rem}#kq-ov .kq-flabel:not(:first-child){margin-top:10px}#kq-ov .kq-title{font-size:19px}#kq-ov .kq-meta{margin-bottom:4px}#kq-ov .kq-sticky{padding-top:6px;padding-bottom:8px}}
#kq-ov .kq-note{color:var(--clay-muted);font-size:13px;margin:0 0 18px}
#kq-ov .kq-note span{display:block}
#kq-ov .kq-card{background:var(--clay-lavender);border:var(--clay-rim);border-radius:1.5rem;padding:1.25rem;margin-bottom:14px}
#kq-ov .kq-card-head{display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:baseline;gap:4px 14px;margin-bottom:12px}
#kq-ov .kq-card-head h2{font-size:22px;font-weight:800;margin:0}
#kq-ov .kq-latest{color:var(--clay-muted);font-size:13px}
#kq-ov .kq-latest b{color:var(--clay-text)}
#kq-ov .kq-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px}
#kq-ov .kq-col{min-width:0}
#kq-ov .kq-col h3{font-size:15px;margin:0 0 2px}
#kq-ov .kq-cap{color:var(--clay-muted);font-size:13px;margin:0 0 6px}
#kq-ov .kq-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--clay-muted);margin-bottom:6px}
#kq-ov .kq-legend span{display:inline-flex;align-items:center;gap:6px}
#kq-ov .kq-sw{width:16px;height:0;border-top:3px solid #6D28D9;border-radius:2px;display:inline-block}
#kq-ov .kq-sw.dash{border-top:2px dashed #6B7280}
#kq-ov .kq-chart{position:relative;min-height:226px;background:var(--clay-well);border:1px solid rgba(55,65,81,.08);border-radius:1rem}
#kq-ov .kq-chart svg{display:block}
#kq-ov .kq-scroll{overflow-x:auto;overflow-y:hidden;border-radius:0 1rem 1rem 0}
#kq-ov .kq-chart text{font-family:inherit;font-size:12px}
#kq-ov .kq-chart .tick text,#kq-ov .kq-chart .kq-mlabel{fill:var(--clay-muted)}
#kq-ov .kq-chart .kq-ylabel{fill:var(--clay-text);font-weight:800}
#kq-ov .kq-chart .grid line{stroke:rgba(55,65,81,.1)}
#kq-ov .kq-chart .grid .domain{display:none}
#kq-ov .kq-chart .kq-pt text{font-size:11px;font-weight:700;fill:var(--clay-text);paint-order:stroke;stroke:#FAF8FF;stroke-width:3px;stroke-linejoin:round}
#kq-ov .kq-chart .end-label{fill:var(--clay-text);font-weight:700}
#kq-ov .kq-tip{position:absolute;pointer-events:none;z-index:5;background:#fff;border:var(--clay-rim);border-radius:1rem;padding:10px 12px;font-size:13px;max-width:250px}
#kq-ov .kq-tip .t1{font-weight:800;margin-bottom:2px}
#kq-ov .kq-tip .t2{color:var(--clay-muted)}
#kq-ov .kq-table-wrap{overflow-x:auto;margin-top:12px;background:var(--clay-well);border:1px solid rgba(55,65,81,.08);border-radius:1rem;padding:0 6px 4px}
#kq-ov .kq-table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}
#kq-ov .kq-table th{background:var(--clay-well);text-align:left;font-weight:800;color:var(--clay-muted);padding:8px 6px;border-bottom:2px solid var(--clay-lavender);white-space:nowrap}
#kq-ov .kq-table td{padding:6px;border-bottom:1px solid rgba(55,65,81,.08);vertical-align:top}
#kq-ov .kq-table .num{text-align:right;white-space:nowrap}
#kq-ov .kq-table .name{min-width:150px}
#kq-ov .kq-up{color:#047857;font-weight:700}#kq-ov .kq-down{color:#B91C1C;font-weight:700}#kq-ov .kq-flat{color:#6B7280}
#kq-ov .kq-status{background:var(--clay-lavender);border:var(--clay-rim);border-radius:1.5rem;padding:28px;text-align:center;color:var(--clay-text);font-weight:700}
#kq-ov .kq-progress{height:1rem;background:rgba(255,255,255,.7);border:var(--clay-rim);border-radius:9999px;overflow:hidden;margin:14px auto 0;max-width:360px}
#kq-ov .kq-progress i{display:block;height:100%;width:0;border-radius:9999px;background:linear-gradient(90deg,var(--clay-pink),var(--clay-pink-deep));transition:width .3s ease-out}
#kq-ov details{color:var(--clay-muted);font-size:13px;margin-top:10px}
#kq-ov summary{cursor:pointer;color:var(--clay-text);font-weight:700;border-radius:.5rem}
#kq-ov .kq-sticky{position:sticky;top:0;z-index:20;margin:0 calc(-1 * clamp(12px,2vw,24px)) 14px;padding:10px clamp(12px,2vw,24px);background:var(--clay-bg);border-bottom:1px solid rgba(55,65,81,.12)}
#kq-ov .kq-sbar{display:flex;flex-direction:column;gap:8px;align-items:stretch}
#kq-ov .kq-fsum{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;text-align:left;font:inherit;font-size:13px;font-weight:700;line-height:1.3;padding:8px 12px;border-radius:1rem;border:var(--clay-rim);background:var(--clay-pink);color:var(--clay-text);cursor:pointer}
#kq-ov .kq-fsum span{flex:1 1 auto;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#kq-ov .kq-fsum i{font-style:normal;font-weight:800;flex:none}
#kq-ov .kq-view{display:flex;gap:4px;padding:3px;border-radius:1rem;background:rgba(255,255,255,.6);border:var(--clay-rim)}
#kq-ov .kq-view button{flex:1 1 0;font:inherit;font-size:13px;font-weight:800;min-height:34px;padding:4px 12px;border:0;border-radius:.75rem;background:transparent;color:var(--clay-text);cursor:pointer}
#kq-ov .kq-view button[aria-pressed="true"]{background:var(--clay-mint)}
#kq-ov .kq-fsum:focus-visible,#kq-ov .kq-view button:focus-visible{outline:3px solid #6D28D9;outline-offset:2px}
#kq-ov .kq-filters[hidden]{display:none}
#kq-ov .kq-sticky .kq-filters{margin:8px 0 0;max-height:70vh;overflow:auto;padding:10px 14px;gap:0}
#kq-ov .kq-sticky .kq-flabel{font-size:12px;margin-top:8px;margin-bottom:3px}
#kq-ov .kq-sticky .kq-flabel:first-child{margin-top:0}
#kq-ov .kq-sticky .kq-tabs{flex-wrap:wrap;overflow:visible;gap:6px;padding:0}
#kq-ov .kq-sticky .kq-btn{flex:none;padding:3px 11px;font-size:13px}
#kq-ov .kq-sticky .kq-filters select{min-height:28px;font-size:13px;margin:0}
#kq-ov .kq-thsub{display:block;white-space:nowrap}
#kq-ov .kq-table th{vertical-align:bottom;line-height:1.25}
@media (max-width:600px){#kq-ov .kq-table .name{display:none}#kq-ov .kq-card{padding:.85rem}#kq-ov .kq-table-wrap{padding:0 2px 4px}#kq-ov .kq-table{font-size:12px}#kq-ov .kq-table th,#kq-ov .kq-table td{padding:6px 4px}}
@media (max-width:360px){#kq-ov .kq-table th,#kq-ov .kq-table td{padding:6px 2px}}
@media (prefers-reduced-motion:reduce){#kq-ov .kq-btn,#kq-ov .kq-act,#kq-ov .kq-progress i{transition:none}#kq-ov .kq-btn:hover,#kq-ov .kq-act:hover,#kq-ov .kq-btn:active,#kq-ov .kq-act:active{transform:none}}
`;
  var COLOR = '#6D28D9', MUTED = '#6B7280', AXIS = 'rgba(55,65,81,.28)', REF = '#9CA3AF';
  var GROUPS = ['Thi tháng & rà soát', 'Thi học kỳ', 'Đội tuyển', 'Khảo sát năng lực tiếng Anh', 'Khác'];
  // Each test type is shown on its own common scale, so tests with different maximum scores can be compared.
  var SCALES = { 'Thi tháng & rà soát': { max: 20, ticks: [0, 5, 10, 15, 20], unit: '' }, 'Thi học kỳ': { max: 10, ticks: [0, 2, 4, 6, 8, 10], unit: '' }, 'Đội tuyển': { max: 100, ticks: [0, 25, 50, 75, 100], unit: '' },
    'Khảo sát năng lực tiếng Anh': { max: 15, ticks: [0, 3, 6, 9, 12, 15], unit: ' khiên' }, 'Khác': { max: 10, ticks: [0, 2, 4, 6, 8, 10], unit: '' } };
  function scaleOf(g) { return SCALES[g] || SCALES['Khác']; }
  var SUBJ_ORDER = ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Khoa học', 'Tin học', 'Tổng hợp'];

  // ---------- overlay shell ----------
  var style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  var font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&display=swap'; document.head.appendChild(font);
  var ov = document.createElement('div'); ov.id = 'kq-ov'; ov.setAttribute('lang', 'vi');
  ov.innerHTML = '<div class="kq-wrap"><div class="kq-bar"><h1 class="kq-title">Thay đổi qua các bài kiểm tra</h1>' +
    (SNAP ? '</div>' : '<button class="kq-act" data-a="save" type="button" disabled>📱 Lưu bản xem trên điện thoại</button>' +
    '<button class="kq-act" data-a="reload" type="button">↻ Tải lại</button><button class="kq-act" data-a="close" type="button">✕ Đóng</button></div>') +
    '<p class="kq-meta"></p><div class="kq-saved" role="status" aria-live="polite"></div><div class="kq-body"></div></div>';
  document.body.appendChild(ov);
  var prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  var body = ov.querySelector('.kq-body'), meta = ov.querySelector('.kq-meta');
  var savedMsg = ov.querySelector('.kq-saved'), saveBtn = ov.querySelector('[data-a="save"]');
  if (!SNAP) {
    ov.querySelector('[data-a="close"]').onclick = function () { ov.style.display = 'none'; document.documentElement.style.overflow = prevOverflow; };
    ov.querySelector('[data-a="reload"]').onclick = function () { load(); };
    saveBtn.onclick = function () { saveSnapshot(); };
  }
  if (!SNAP) window.__kqApp = { open: function () { ov.style.display = ''; document.documentElement.style.overflow = 'hidden'; }, rows: function () { return ROWS; } };

  function status(msg, pct) {
    body.innerHTML = '';
    var d = document.createElement('div'); d.className = 'kq-status';
    var p = document.createElement('div'); p.textContent = msg; d.appendChild(p);
    if (pct != null) { var bar = document.createElement('div'); bar.className = 'kq-progress'; var i = document.createElement('i'); i.style.width = Math.round(pct * 100) + '%'; bar.appendChild(i); d.appendChild(bar); }
    body.appendChild(d);
  }

  var D3_URL = 'https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js';
  function loadD3() {
    if (window.d3 && window.d3.scaleUtc && window.d3.formatLocale) return Promise.resolve(window.d3);
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = D3_URL;
      s.onload = function () { res(window.d3); }; s.onerror = function () { rej(new Error('Không tải được thư viện vẽ biểu đồ (d3).')); };
      document.head.appendChild(s);
    });
  }

  // ---------- aschool API ----------
  var dec = function (s) { return JSON.parse(s.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')); };
  var entities = function (html) { var out = [], re = /data-entity="([^"]+)"/g, m; while ((m = re.exec(html))) { try { out.push(dec(m[1])); } catch (e) {} } return out; };
  function post(url, data, list) {
    var h = { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
    if (list) { h['ohke-list-search'] = '1'; h['ohke-body-only'] = '1'; h['inno-json-body'] = '1'; }
    var attempt = function (a) {
      return fetch(url, { method: 'POST', headers: h, body: JSON.stringify(data), credentials: 'same-origin' })
        .then(function (r) { if (r.status >= 500 && a < 3) throw new Error('retry'); return r.text(); })
        .then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { t: t, j: j }; })
        .catch(function (e) { if (a < 3) return new Promise(function (z) { setTimeout(z, 1200 * (a + 1)); }).then(function () { return attempt(a + 1); }); throw e; });
    };
    return attempt(0);
  }
  async function pool(items, n, fn) { var i = 0, out = new Array(items.length); async function w() { while (i < items.length) { var k = i++; out[k] = await fn(items[k], k); } } await Promise.all(Array.from({ length: Math.min(n, items.length) }, w)); return out; }

  async function discoverSites() {
    // the home page of a signed-in account links to the account's own space first
    try { var home = await fetch('/', { credentials: 'same-origin' }).then(function (r) { return r.text(); }); var hm = home.match(/\/(\d{3,7})\/appstart/); if (hm) HOME_SITE = hm[1]; } catch (e) {}
    var ids;
    if (HOME_SITE) ids = new Set([HOME_SITE]);
    else {
      HOME_SITE = (siteMatch && siteMatch[1]) || PAGE_SITES[0] || null;
      if (!HOME_SITE) return null;
      ids = new Set([HOME_SITE].concat(PAGE_SITES));
    }
    try {
      var r = await post('/' + HOME_SITE + '/appstart/workspaces/x335CA_Model', { ohke_prefix: 'field-kqws', master_key: null, master_object_class_name: '', master_object_class_code: '', data_query_id: null, ':field_subform_id': 210378, ':master_readonly': null, father_master_key: null, media: 'screen', params: {}, arguments: [] });
      entities(r.j && r.j.data && r.j.data.body ? r.j.data.body : r.t).forEach(function (e) { if (e.id && /^\d+$/.test(String(e.id))) ids.add(String(e.id)); });
    } catch (e) {}
    try {
      var h = await fetch('/' + HOME_SITE + '/appstart/about', { credentials: 'same-origin' }).then(function (r) { return r.text(); });
      var re = /\/(\d{3,7})\/appstart\?source=deeplink/g, m; while ((m = re.exec(h))) ids.add(m[1]);
    } catch (e) {}
    var list = Array.from(ids);
    var ok = await pool(list, 6, async function (s) {
      try { var t = await fetch('/' + s + '/appstart/site_worker_student_assessments/', { credentials: 'same-origin' }).then(function (r) { return r.text(); });
        return /site-student-assessments|x3734F_/.test(t) ? s : null; } catch (e) { return null; }
    });
    return ok.filter(Boolean);
  }

  // Local cache (only in this browser): which year ids hold tests for a site, and rank details of older tests.
  var CK = 'kq-cache-v2';
  var cache = (function () { try { return JSON.parse(localStorage.getItem(CK)) || {}; } catch (e) { return {}; } })();
  cache.years = cache.years || {}; cache.detail = cache.detail || {}; cache.dup = cache.dup || {}; cache.items = cache.items || {};
  function saveCache() { try { localStorage.setItem(CK, JSON.stringify(cache)); } catch (e) {} }

  async function scrapeSite(site, onStep) {
    var base = '/' + site + '/appstart/site_worker_student_assessments/';
    var items = {};
    var listReq = function (y, page) { return { ohke_prefix: 'field-tr' + y, master_key: null, master_object_class_name: 'study_academic_year', master_object_class_code: 'DOCTYPE-687', data_query_id: 'nhxykdma34kr', ':field_subform_id': 226201, ':master_readonly': null, father_master_key: y, media: 'screen', params: { study_academic_year_id: y }, arguments: [], ':exchange': { p2c: { study_academic_year_id: y }, c2p: {} }, page: page }; };
    // Year ids are shared by every school space. The first run probes 1..150; later runs re-read only the two newest
    // years that hold tests plus the ids just above the newest one, and take older years from this browser's cache.
    var known = cache.years[site], years, keepOld = {};
    var allHits = []; Object.keys(cache.years).forEach(function (s) { allHits = allHits.concat(cache.years[s].hits.map(Number)); });
    var top = allHits.length ? Math.max.apply(null, allHits) : 0;
    if (known && top) {
      var hs = known.hits.map(Number).sort(function (a, b) { return a - b; }), recent = hs.slice(-2);
      years = []; recent.forEach(function (y) { years.push(String(y)); });
      for (var k = top - 1; k <= top + 15; k++) if (years.indexOf(String(k)) < 0) years.push(String(k));
      hs.forEach(function (y) { if (years.indexOf(String(y)) < 0) { var c = cache.items[site + ':' + y]; if (c) keepOld[y] = c; else years.push(String(y)); } });
    } else years = Array.from({ length: 150 }, function (_, i) { return String(i + 1); });
    var hits = Object.keys(keepOld), probed = 0, byYear = {};
    Object.keys(keepOld).forEach(function (y) { keepOld[y].forEach(function (e) { items[e.id] = e; }); });
    async function readYear(y) {
      var page = 0, got = [];
      while (page <= 20) {
        // two pages at a time: each page with data takes the server several seconds
        var rs = await Promise.all([post(base + 'x37399_Model', listReq(y, page), true), post(base + 'x37399_Model', listReq(y, page + 1), true)]);
        var stop = false;
        rs.forEach(function (r) {
          if (stop) return;
          var html = r.j ? (r.j.data && r.j.data.body) || '' : r.t;
          var ents = entities(html).filter(function (e) { return e && e.survey_name !== undefined; });
          got = got.concat(ents);
          var m = r.j && r.j.data && r.j.data.data;
          if (!ents.length || !(m && m.has_more_result)) stop = true;
        });
        if (stop) break; page += 2;
      }
      return got;
    }
    await pool(years, 16, async function (y) {
      var got = await readYear(y);
      if (got.length) { hits.push(y); byYear[y] = got; got.forEach(function (e) { items[e.id] = e; }); }
      probed++; if (probed % 4 === 0) onStep(0.5 * probed / years.length);
    });
    cache.years[site] = { hits: hits.sort(function (a, b) { return a - b; }) };
    var list = Object.values(items);
    var done = 0, oldDay = new Date(Date.now() - 45 * 864e5).toISOString().slice(0, 10);
    await pool(list, 12, async function (it) {
      var ck = site + '-' + it.id, c = cache.detail[ck];
      if (c && c.total_count) { it._detail = c; done++; return; }
      var params = { study_academic_year_id: it.study_academic_year_id, study_course_id: it.study_course_id };
      var body = { ohke_prefix: 'field-x' + it.id, master_key: it.id, master_object_class_name: 'study_assessment', master_object_class_code: 'DOCTYPE-708', data_query_id: 'xitmcwqikxdd', ':field_subform_id': 226848, ':master_readonly': false, father_master_key: null, media: 'screen', params: params, arguments: [], ':exchange': { p2c: params, c2p: {} } };
      it._detail = null;
      try {
        var r = await post(base + 'x37620_Viewer', body, false);
        var re = /<script type="application\/json" id="data-[a-z0-9]+">([\s\S]*?)<\/script>/g, m;
        while ((m = re.exec(r.t))) { if (m[1].indexOf('total_count') >= 0) { try { it._detail = JSON.parse(m[1]); } catch (e) {} } }
      } catch (e) {}
      // ranks of tests marked more than 45 days ago no longer change: keep them
      if (it._detail && it._detail.total_count && it.survey_date && it.survey_date < oldDay) {
        var d = it._detail; cache.detail[ck] = { position_rank: d.position_rank, total_count: d.total_count, average_test_score: d.average_test_score };
      }
      done++; if (done % 5 === 0) onStep(0.5 + 0.5 * done / list.length);
    });
    var F_KEEP = ['id', 'survey_name', 'examination_name', 'examination_start_date', 'survey_date', 'assessment_total_point', 'assessment_maximum_point', 'candidate_name', 'candidate_student_code', 'study_academic_year_id', 'study_course_id', '_detail'];
    var newest = hits.map(Number).sort(function (a, b) { return a - b; }).slice(-2).map(String);
    Object.keys(byYear).forEach(function (y) {
      if (newest.indexOf(y) >= 0) return;
      cache.items[site + ':' + y] = byYear[y].map(function (e) { var o = {}; F_KEEP.forEach(function (f) { if (e[f] !== undefined) o[f] = e[f]; }); return o; });
    });
    saveCache();
    return list;
  }

  // ---------- normalize ----------
  var low = function (s) { return (s || '').normalize('NFC').toLowerCase(); };
  function subjectOf(n) { n = low(n);
    if (n.includes('tiếng anh') || n.includes('cambridge')) return 'Tiếng Anh';
    if (n.includes('tiếng việt') || n.includes('tiếng viêt')) return 'Tiếng Việt';
    if (n.includes('toán')) return 'Toán';
    if (n.includes('khoa học')) return 'Khoa học';
    if (n.includes('tin học')) return 'Tin học';
    return 'Tổng hợp'; }
  function groupOf(it) { var s = low(it.survey_name), n = s + ' | ' + low(it.examination_name);
    if (/giữa (học )?k[iìỳy]|cuối (học )?k[iìỳy]|cu[ôo]i học kì|học k[iì] 2 môn|\bck2\b|\bck1\b/.test(s)) return 'Thi học kỳ';
    if (n.includes('năng lực tiếng anh') || n.includes('cambridge') || n.includes('tham chiếu châu âu')) return 'Khảo sát năng lực tiếng Anh';
    if (s.includes('đội tuyển') || s.includes('nâng cao')) return 'Đội tuyển';
    if (s.includes('đhqt')) return 'Khác';
    return 'Thi tháng & rà soát'; }
  var pad = function (n) { return String(n).padStart(2, '0'); };
  function periodOf(it) { if (it.examination_start_date) return it.examination_start_date.slice(0, 7);
    var s = low(it.survey_name) + ' ' + low(it.examination_name), ref = it.survey_date, m;
    m = s.match(/(?:t|tháng)\s*(\d{1,2})\s*\/\s*(20\d{2})/); if (m) return m[2] + '-' + pad(+m[1]);
    m = s.match(/ngày\s*\d{1,2}\/(\d{1,2})\/(20\d{2})/); if (m) return m[2] + '-' + pad(+m[1]);
    m = s.match(/tháng\s*(\d{1,2})\b/);
    if (m && ref) { var mo = +m[1], y = +ref.slice(0, 4); if (mo > +ref.slice(5, 7) + 1) y -= 1; return y + '-' + pad(mo); }
    return ref ? ref.slice(0, 7) : null; }
  var num = function (x) { return (x === null || x === undefined || x === '' || isNaN(+x)) ? null : +x; };
  function normalize(items) {
    var rows = [];
    items.forEach(function (it) {
      var g = groupOf(it); if (!g) return;
      var de = it._detail || {}, sc = num(it.assessment_total_point), mx = num(it.assessment_maximum_point);
      if (sc === null || !mx) return;
      var avg = num(de.average_test_score), rank = num(de.position_rank), tot = num(de.total_count), per = periodOf(it);
      rows.push({ id: (it.candidate_student_code || '') + '-' + it.id, student: it.candidate_name || 'Học sinh', code: it.candidate_student_code || '', group: g,
        subject: subjectOf(it.survey_name + ' ' + it.examination_name), period: per,
        test_date: it.examination_start_date || (per ? per + '-15' : it.survey_date),
        test_name: String(it.survey_name).replace(/\s+/g, ' ').trim(),
        score: sc, max_score: mx, score_s: Math.round(sc / mx * scaleOf(g).max * 100) / 100,
        avg_s: avg === null ? null : Math.round(avg / mx * scaleOf(g).max * 100) / 100,
        rank: rank || null, total: tot || null, top_pct: rank && tot ? Math.round(rank / tot * 1000) / 10 : null });
    });
    var seen = {}; return rows.filter(function (r) { if (seen[r.id]) return false; seen[r.id] = 1; return true; });
  }

  // ---------- render ----------
  var d3, F, state = { student: null, group: null, year: 'all', subject: 'Toán', view: 'score', fopen: false }, ROWS = [], CH = new Map();
  function fmt() {
    var L = d3.formatLocale({ decimal: ',', thousands: '.', grouping: [3], currency: ['', ''], minus: '-' });
    F = { n: function (v) { return (v == null || isNaN(v)) ? '—' : L.format(',.4~f')(Math.round(v * 100) / 100); },
      p: function (v) { return (v == null || isNaN(v)) ? '—' : L.format(',.1~f')(v) + '%'; },
      signed: function (v, d) { return (v == null || isNaN(v)) ? '' : (v > 0 ? '+' : '') + L.format(',.' + d + '~f')(v); },
      month: function (p) { return p ? p.slice(5, 7) + '/' + p.slice(0, 4) : '—'; } };
  }
  function computeChanges() {
    CH = new Map();
    d3.group(ROWS, function (r) { return r.student + '|' + r.code + '|' + r.group + '|' + r.subject; }).forEach(function (rows) {
      var s = rows.slice().sort(function (a, b) { return d3.ascending(a.test_date, b.test_date); });
      s.forEach(function (r, i) { var p = s[i - 1];
        CH.set(r.id, { score_change: p ? Math.round((r.score_s - p.score_s) * 100) / 100 : null,
          top_pct_change: p && r.top_pct != null && p.top_pct != null ? Math.round((r.top_pct - p.top_pct) * 10) / 10 : null }); });
    });
  }
  // School year starts in August: a test in 08/2025..07/2026 belongs to 2025–2026.
  function yearOf(r) { var d = r.test_date || (r.period ? r.period + '-15' : ''); if (!d) return null; var y = +d.slice(0, 4), m = +d.slice(5, 7); return m >= 8 ? y : y - 1; }
  function yearLabel(y) { return y + '\u2013\u2060' + (y + 1); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function line(box, rows, opt) {
    var H = 226, mt = 14, mb = 42, MONTH_W = 24;
    var y = d3.scaleLinear().domain(opt.yDomain).range([H - mb, mt]);
    var axisSvg = d3.select(box).append('svg').attr('height', H).style('position', 'absolute').style('left', 0).style('top', 0).attr('aria-hidden', 'true');
    var tmp = axisSvg.append('g').attr('class', 'tick'), ml = 0;
    opt.yTicks.forEach(function (t) { var tx = tmp.append('text').text(opt.yFmt(t)); ml = Math.max(ml, tx.node().getComputedTextLength()); });
    tmp.remove(); ml = Math.ceil(ml) + 10; axisSvg.attr('width', ml);
    axisSvg.append('g').attr('class', 'tick-g').attr('transform', 'translate(' + ml + ',0)')
      .call(d3.axisLeft(y).tickValues(opt.yTicks).tickFormat(opt.yFmt).tickSize(0).tickPadding(6)).call(function (g) { g.select('.domain').remove(); });
    var lastLabel = opt.endFmt(rows[rows.length - 1][opt.yKey]);
    var probe = axisSvg.append('text').attr('class', 'end-label').text(lastLabel), mr = Math.ceil(probe.node().getComputedTextLength()) + 16; probe.remove();
    var dates = rows.map(function (r) { return new Date(r.test_date + 'T00:00:00Z'); });
    var m0 = d3.utcMonth.floor(d3.min(dates)), m1 = d3.utcMonth.offset(d3.utcMonth.floor(d3.max(dates)), 1);
    var months = d3.utcMonth.range(m0, m1);
    var avail = Math.max(120, box.clientWidth - ml), plotW = Math.max(avail - mr, months.length * MONTH_W), W = plotW + mr;
    var scroller = d3.select(box).append('div').attr('class', 'kq-scroll').style('margin-left', ml + 'px');
    var svg = scroller.append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', opt.aria);
    var x = d3.scaleUtc().domain([m0, m1]).range([0, plotW]);
    svg.append('g').attr('class', 'grid').call(d3.axisLeft(y).tickValues(opt.yTicks).tickSize(-plotW).tickFormat(''));
    var ax = svg.append('g').attr('transform', 'translate(0,' + (H - mb) + ')');
    ax.append('line').attr('x1', 0).attr('x2', plotW).style('stroke', AXIS);
    var step = Math.max(1, Math.ceil(28 / Math.max(1, plotW / months.length)));
    months.forEach(function (m, i) {
      ax.append('line').attr('x1', x(m)).attr('x2', x(m)).attr('y2', 4).style('stroke', AXIS);
      if (i % step === 0) ax.append('text').attr('class', 'kq-mlabel').attr('x', x(d3.utcDay.offset(m, 15))).attr('y', 16).attr('text-anchor', 'middle').text('T' + (m.getUTCMonth() + 1));
      if (m.getUTCMonth() === 0 && i > 0) svg.append('line').attr('x1', x(m)).attr('x2', x(m)).attr('y1', mt).attr('y2', H - mb + 36).style('stroke', 'rgba(55,65,81,.15)');
    });
    var years = d3.utcYear.range(d3.utcYear.floor(m0), m1).map(function (yy) { return { yy: yy, xs: x(d3.max([yy, m0])), xe: x(d3.min([d3.utcYear.offset(yy, 1), m1])) }; });
    var yLabels = ax.selectAll('text.kq-ylabel').data(years).join('text').attr('class', 'kq-ylabel').attr('y', 32).text(function (d) { return String(d.yy.getUTCFullYear()); });
    function placeYears() { var sl = scroller.node().scrollLeft; yLabels.each(function (d) { var w = this.getComputedTextLength(); d3.select(this).attr('x', Math.min(Math.max(d.xs, sl) + 2, d.xe - w - 2)).style('display', d.xe - d.xs < w + 4 ? 'none' : null); }); }
    var pts = rows.map(function (r, i) { return { r: r, x: x(dates[i]), y: y(r[opt.yKey]), ya: opt.ctxKey && r[opt.ctxKey] != null ? y(r[opt.ctxKey]) : null }; });
    if (opt.ctxKey) svg.append('path').datum(pts.filter(function (p) { return p.ya != null; })).attr('fill', 'none').style('stroke', MUTED).attr('stroke-width', 1.5).attr('stroke-dasharray', '4 3').attr('d', d3.line().x(function (p) { return p.x; }).y(function (p) { return p.ya; }));
    svg.append('path').datum(pts).attr('fill', 'none').style('stroke', COLOR).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round').attr('d', d3.line().x(function (p) { return p.x; }).y(function (p) { return p.y; }));
    var dots = svg.append('g').selectAll('circle').data(pts).join('circle').attr('cx', function (p) { return p.x; }).attr('cy', function (p) { return p.y; }).attr('r', 5).style('fill', COLOR).style('stroke', '#fff').attr('stroke-width', 2.5);
    // Value of every test written next to its dot: above when the dot sits at or above its neighbours, else below.
    if (opt.ptFmt) {
      var lab = svg.append('g').attr('class', 'kq-pt').attr('aria-hidden', 'true');
      pts.forEach(function (p, i) {
        if (opt.skipLast && i === pts.length - 1) return;
        var nb = [pts[i - 1], pts[i + 1]].filter(Boolean), ny = nb.length ? d3.mean(nb, function (q) { return q.y; }) : p.y;
        var above = p.y <= ny; if (p.y - 18 < 0) above = false; if (p.y + 20 > H - mb) above = true;
        var t = lab.append('text').attr('y', above ? p.y - 10 : p.y + 19).attr('text-anchor', 'middle').text(opt.ptFmt(p.r));
        var hw = t.node().getComputedTextLength() / 2 + 3; t.attr('x', Math.max(hw, Math.min(W - hw, p.x)));
      });
    }
    var last = pts[pts.length - 1];
    svg.append('text').attr('class', 'end-label').attr('x', last.x + 8).attr('y', last.y).attr('dy', '0.35em').text(lastLabel);
    var tip = d3.select(box).append('div').attr('class', 'kq-tip').style('display', 'none');
    var guide = svg.append('line').attr('y1', mt).attr('y2', H - mb).style('stroke', REF).style('display', 'none');
    function hide() { tip.style('display', 'none'); guide.style('display', 'none'); dots.attr('r', 4); }
    svg.append('rect').attr('width', W).attr('height', H - mb).attr('fill', 'transparent').on('pointermove', function (ev) {
      var mx = d3.pointer(ev)[0], p = d3.least(pts, function (q) { return Math.abs(q.x - mx); }); if (!p) return;
      dots.attr('r', function (q) { return q === p ? 6 : 4; }); guide.style('display', null).attr('x1', p.x).attr('x2', p.x);
      tip.style('display', null).selectAll('*').remove();
      tip.append('div').attr('class', 't1').text(F.month(p.r.period) + ' · ' + p.r.test_name);
      opt.tipLines(p.r).forEach(function (l) { tip.append('div').attr('class', 't2').text(l); });
      var bw = box.clientWidth, px = ml + p.x - scroller.node().scrollLeft, tw = tip.node().offsetWidth, th = tip.node().offsetHeight;
      var left = px + 12; if (left + tw > bw) left = px - tw - 12; if (left < 0) left = 0; var top = p.y - th - 8; if (top < 0) top = p.y + 12;
      tip.style('left', left + 'px').style('top', top + 'px');
    }).on('pointerleave', hide);
    scroller.on('scroll', function () { hide(); placeYears(); });
    scroller.node().scrollLeft = scroller.node().scrollWidth; placeYears();
  }
  function table(wrap, rows, cols) {
    var t = el('table', 'kq-table'), hr = t.createTHead().insertRow();
    cols.forEach(function (c) { var th = el('th', (c.num ? 'num' : '') + (c.cls ? ' ' + c.cls : ''), c.label); if (c.sub) th.appendChild(el('span', 'kq-thsub', c.sub)); hr.appendChild(th); });
    var tb = t.createTBody();
    rows.slice().reverse().forEach(function (r) { var tr = tb.insertRow(); cols.forEach(function (c) { var td = tr.insertCell(); if (c.num) td.className = 'num'; c.cell(td, r, CH.get(r.id) || {}); }); });
    wrap.appendChild(t);
  }
  function delta(td, v, goodUp, d) {
    if (v == null) { td.textContent = '—'; td.classList.add('kq-flat'); return; }
    var good = goodUp ? v > 0 : v < 0; td.classList.add(v === 0 ? 'kq-flat' : good ? 'kq-up' : 'kq-down');
    td.textContent = (v === 0 ? '• ' : good ? '▲ ' : '▼ ') + F.signed(v, d);
  }
  function studentsList() { var m = new Map(); ROWS.forEach(function (r) { var k = r.code + '|' + r.student; if (!m.has(k)) m.set(k, { key: k, name: r.student }); }); return Array.from(m.values()).sort(function (a, b) { return a.name.localeCompare(b.name, 'vi'); }); }
  // Phone screens (and the saved copy opened on a phone): filters fold into a sticky bar, and each subject shows either
  // its score or its rank, switched from that bar. CAPTURE draws both, for the pre-drawn pages of the saved copy.
  var CAPTURE = false;
  function isMobile() { return !CAPTURE && !!(window.matchMedia && window.matchMedia('(max-width:600px)').matches); }
  function rerender(keepScroll) {
    var st = ov.scrollTop; render();
    var top = body.getBoundingClientRect().top - ov.getBoundingClientRect().top + ov.scrollTop;
    ov.scrollTop = keepScroll ? st : Math.min(st, top);
  }
  function render() {
    var MOBILE = isMobile();
    body.innerHTML = '';
    var studs = studentsList();
    if (!studs.length) { status('Không tìm thấy bài kiểm tra nào của con trong tài khoản này.'); return; }
    if (!state.student || !studs.some(function (s) { return s.key === state.student; })) state.student = studs[0].key;
    var mine = ROWS.filter(function (r) { return r.code + '|' + r.student === state.student; });
    var years = Array.from(new Set(mine.map(yearOf).filter(function (y) { return y != null; }))).sort(function (a, b) { return b - a; });
    if (state.year !== 'all' && years.indexOf(+state.year) < 0) state.year = 'all';
    mine = mine.filter(function (r) { return state.year === 'all' || yearOf(r) === +state.year; });
    var groups = GROUPS.filter(function (g) { return mine.some(function (r) { return r.group === g; }); });
    if (groups.indexOf(state.group) < 0) state.group = groups[0];
    var inGroup = mine.filter(function (r) { return r.group === state.group; });
    var subjects = Array.from(new Set(inGroup.map(function (r) { return r.subject; }))).sort(function (a, b) { return SUBJ_ORDER.indexOf(a) - SUBJ_ORDER.indexOf(b); });
    if (state.subject !== 'all' && subjects.indexOf(state.subject) < 0) state.subject = subjects.indexOf('Toán') >= 0 ? 'Toán' : (subjects[0] || 'all');
    var rows = inGroup.filter(function (r) { return state.subject === 'all' || r.subject === state.subject; });
    var name = studs.filter(function (s) { return s.key === state.student; })[0].name;

    // Filters in order: student, school year, test type, subject. Each offers only values that have tests under the ones before it.
    var flt = el('div', 'kq-filters');
    function btnRow(items, cur, label, pick) {
      var row = el('div', 'kq-tabs');
      items.forEach(function (it) { var b = el('button', 'kq-btn', label(it)); b.type = 'button'; b.setAttribute('aria-pressed', String(it === cur)); b.onclick = function () { pick(it); state.fopen = false; rerender(false); }; row.appendChild(b); });
      return row;
    }
    flt.appendChild(el('span', 'kq-flabel', 'Học sinh'));
    flt.appendChild(btnRow(studs.map(function (s) { return s.key; }), state.student, function (k) { return studs.filter(function (s) { return s.key === k; })[0].name; }, function (k) { state.student = k; }));
    flt.appendChild(el('span', 'kq-flabel', 'Năm học'));
    var ys = document.createElement('select'); ys.setAttribute('aria-label', 'Năm học');
    ys.appendChild(new Option('Tất cả các năm', 'all')); years.forEach(function (y) { ys.appendChild(new Option(yearLabel(y), String(y))); });
    ys.value = state.year; ys.onchange = function () { state.year = ys.value; state.fopen = false; rerender(false); }; flt.appendChild(ys);
    flt.appendChild(el('span', 'kq-flabel', 'Loại bài thi'));
    flt.appendChild(btnRow(groups, state.group, String, function (g) { state.group = g; }));
    flt.appendChild(el('span', 'kq-flabel', 'Môn học'));
    flt.appendChild(btnRow(subjects.length > 1 ? subjects.concat(['all']) : subjects, state.subject, function (m) { return m === 'all' ? 'Tất cả môn' : m; }, function (m) { state.subject = m; }));
    if (MOBILE) {
      var stick = el('div', 'kq-sticky'), sbar = el('div', 'kq-sbar');
      var fs = el('button', 'kq-fsum'); fs.type = 'button'; fs.setAttribute('aria-expanded', String(state.fopen)); fs.setAttribute('aria-label', 'Bộ lọc');
      var yTxt = state.year === 'all' ? 'Tất cả các năm' : yearLabel(+state.year);
            var short = name.split(/\s+/).slice(-2).join(' ');
      fs.appendChild(el('span', '', [short, state.subject === 'all' ? 'Tất cả môn' : state.subject, state.group, yTxt].join(' · ')));
      fs.appendChild(el('i', '', state.fopen ? 'Đóng ▴' : 'Đổi ▾'));
      fs.onclick = function () { state.fopen = !state.fopen; rerender(true); };
      var vw = el('div', 'kq-view'); vw.setAttribute('role', 'group'); vw.setAttribute('aria-label', 'Xem theo');
      [['score', 'Điểm'], ['rank', 'Hạng']].forEach(function (v) {
        var b = el('button', '', v[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(state.view === v[0]));
        b.setAttribute('aria-label', v[0] === 'score' ? 'Xem theo điểm số' : 'Xem theo thứ hạng');
        b.onclick = function () { state.view = v[0]; rerender(true); }; vw.appendChild(b);
      });
      sbar.appendChild(fs); sbar.appendChild(vw); stick.appendChild(sbar);
      flt.hidden = !state.fopen; stick.appendChild(flt); body.appendChild(stick);
    } else body.appendChild(flt);
    var note = el('p', 'kq-note');
    var SC = scaleOf(state.group), U = '/' + SC.max + SC.unit;
    if (!MOBILE || state.view === 'score') note.appendChild(el('span', '', 'Điểm được quy về thang ' + SC.max + SC.unit + ' để so sánh giữa các bài có thang điểm khác nhau.'));
    if (!MOBILE || state.view === 'rank') note.appendChild(el('span', '', 'Thứ hạng là vị trí trong toàn bộ học sinh có kết quả của bài đó. Top % = hạng ÷ tổng số học sinh, càng nhỏ càng tốt.'));
    body.appendChild(note);


    var bySubj = d3.group(rows, function (r) { return r.subject; });
    var subs = Array.from(bySubj.keys()).sort(function (a, b) { return SUBJ_ORDER.indexOf(a) - SUBJ_ORDER.indexOf(b); });
    var charts = [];
    subs.forEach(function (subj) {
      var list = bySubj.get(subj).slice().sort(function (a, b) { return d3.ascending(a.test_date, b.test_date); }), last = list[list.length - 1];
      var card = el('section', 'kq-card'), head = el('div', 'kq-card-head');
      head.appendChild(el('h2', '', subj));
      var lt = el('div', 'kq-latest'); lt.textContent = 'Lần gần nhất (' + F.month(last.period) + '): ' + F.n(last.score_s) + U + (last.top_pct != null ? ' · Top ' + F.p(last.top_pct) + ' (hạng ' + last.rank + '/' + last.total + ')' : '');
      head.appendChild(lt); card.appendChild(head);
      var pair = el('div', 'kq-pair');
      var cS = el('div', 'kq-col'); cS.appendChild(el('h3', '', 'Điểm số (quy về thang ' + SC.max + SC.unit + ')'));
      var lg = el('div', 'kq-legend'); var a1 = el('span'); a1.appendChild(el('i', 'kq-sw')); a1.appendChild(document.createTextNode('Điểm của con')); var a2 = el('span'); a2.appendChild(el('i', 'kq-sw dash')); a2.appendChild(document.createTextNode('Trung bình khối')); lg.appendChild(a1); lg.appendChild(a2); cS.appendChild(lg);
      var bS = el('div', 'kq-chart'), wS = el('div', 'kq-table-wrap'); cS.appendChild(bS); cS.appendChild(wS);
      var cR = el('div', 'kq-col'); cR.appendChild(el('h3', '', 'Thứ hạng (Top %)')); cR.appendChild(el('p', 'kq-cap', 'Trục đặt ngược: càng lên cao, thứ hạng càng tốt.'));
      var bR = el('div', 'kq-chart'), wR = el('div', 'kq-table-wrap'); cR.appendChild(bR); cR.appendChild(wR);
      if (!MOBILE || state.view === 'score') pair.appendChild(cS);
      if (!MOBILE || state.view === 'rank') pair.appendChild(cR);
      card.appendChild(pair); body.appendChild(card);
      table(wS, list, [
        { label: 'Đợt', cell: function (td, r) { td.textContent = F.month(r.period); } },
        { label: 'Bài thi', cls: 'name', cell: function (td, r) { td.className = 'name'; td.textContent = r.test_name; } },
        { label: 'Điểm', sub: '/Tổng', num: 1, cell: function (td, r) { td.textContent = F.n(r.score) + '/' + F.n(r.max_score); } },
        { label: 'Điểm', sub: '/Thang ' + SC.max, num: 1, cell: function (td, r) { td.textContent = F.n(r.score_s); } },
        { label: 'TB Khối', sub: '/Thang ' + SC.max, num: 1, cell: function (td, r) { td.textContent = F.n(r.avg_s); } },
        { label: '±', num: 1, cell: function (td, r, c) { delta(td, c.score_change, true, 2); } }]);
      table(wR, list, [
        { label: 'Đợt', cell: function (td, r) { td.textContent = F.month(r.period); } },
        { label: 'Hạng', num: 1, cell: function (td, r) { td.textContent = r.rank == null ? '—' : String(r.rank); } },
        { label: 'Số HS', num: 1, cell: function (td, r) { td.textContent = r.total == null ? '—' : String(r.total); } },
        { label: 'Top %', num: 1, cell: function (td, r) { td.textContent = F.p(r.top_pct); } },
        { label: '±', num: 1, cell: function (td, r, c) { delta(td, c.top_pct_change, false, 1); } }]);
      charts.push([bS, bR, list, subj]);
    });
    charts.forEach(function (c) {
      if (c[0].isConnected) line(c[0], c[2], { yKey: 'score_s', ctxKey: 'avg_s', yDomain: [0, SC.max], yTicks: SC.ticks, yFmt: String, endFmt: F.n, ptFmt: function (r) { return F.n(r.score_s); }, skipLast: true,
        aria: 'Điểm môn ' + c[3] + ' qua các bài thi, thang ' + SC.max + SC.unit, tipLines: function (r) { return ['Điểm: ' + F.n(r.score) + '/' + F.n(r.max_score) + ' (= ' + F.n(r.score_s) + U + ')', 'Trung bình khối: ' + F.n(r.avg_s) + U]; } });
      var ranked = c[2].filter(function (r) { return r.top_pct != null; });
      if (ranked.length && c[1].isConnected) line(c[1], ranked, { yKey: 'top_pct', yDomain: [100, 0], yTicks: [0, 25, 50, 75, 100], yFmt: function (v) { return v + '%'; }, endFmt: function (v) { return 'Top ' + F.p(v); }, ptFmt: function (r) { return String(r.rank); },
        aria: 'Thứ hạng môn ' + c[3] + ' theo Top %', tipLines: function (r) { return ['Hạng ' + r.rank + ' / ' + r.total + ' học sinh', 'Top ' + F.p(r.top_pct)]; } });
    });
    // The score and rank tables of a subject sit side by side: give both header rows the taller one's height.
    Array.from(body.querySelectorAll('.kq-pair')).forEach(function (pair) {
      var hr = Array.from(pair.querySelectorAll('.kq-table thead tr')); if (hr.length < 2) return;
      hr.forEach(function (r) { r.style.height = ''; });
      var h = Math.max.apply(null, hr.map(function (r) { return r.getBoundingClientRect().height; }));
      hr.forEach(function (r) { r.style.height = h + 'px'; });
    });
    var det = el('details'); det.appendChild(el('summary', '', 'Về công cụ này'));
    det.appendChild(el('p', '', 'Công cụ chạy hoàn toàn trong trình duyệt của bạn, dùng phiên đăng nhập id.aschool.edu.vn hiện tại để đọc trang Bài Kiểm Tra của từng con. Không gửi điểm hay mật khẩu đi đâu. Phiên bản ' + VERSION + '.'));
    body.appendChild(det);
  }

  var resizeT; window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { if (ROWS.length && ov.style.display !== 'none') rerender(true); }, 250); });

  async function load() {
    try {
      if (SNAP) {
        d3 = window.d3; fmt(); ROWS = SNAP.rows; computeChanges(); Object.assign(state, SNAP.state || {});
        meta.replaceChildren(stampChip('Bản lưu lúc ', SNAP.saved), el('span', 'kq-snapnote', 'Muốn xem điểm mới: mở công cụ trên máy tính và lưu bản mới.'));
        render(); return;
      }
      saveBtn.disabled = true; savedMsg.textContent = '';
      status('Đang chuẩn bị…', 0.02);
      d3 = await loadD3(); fmt();
      status('Đang tìm danh sách con trong tài khoản…', 0.05);
      var sites = await discoverSites();
      if (sites === null) { status('Không xác định được tài khoản đang đăng nhập. Hãy đăng nhập id.aschool.edu.vn, mở trang cá nhân của bạn rồi bấm lại nút này.'); return; }
      if (!sites.length) { status('Không tìm thấy không gian học sinh nào trong tài khoản này. Hãy chắc chắn bạn đăng nhập bằng tài khoản phụ huynh.'); return; }
      var all = [], seenCode = {};
      sites = sites.filter(function (s) { return !cache.dup[s]; });
      for (var i = 0; i < sites.length; i++) {
        var base = i / sites.length, span = 1 / sites.length;
        status('Đang đọc kết quả kiểm tra (' + (i + 1) + '/' + sites.length + ')… Lần đầu có thể mất 2–3 phút, các lần sau nhanh hơn.', 0.05 + 0.95 * base);
        var items = await scrapeSite(sites[i], function (f) { var bar = body.querySelector('.kq-progress i'); if (bar) bar.style.width = Math.round((0.05 + 0.95 * (base + span * f)) * 100) + '%'; });
        var code = items.length ? items[0].candidate_student_code : null;
        if (code && seenCode[code]) {
          // same child in two spaces: keep the space with more tests
          if (items.length > seenCode[code].n) { cache.dup[seenCode[code].site] = 1; all = all.filter(function (it) { return it.candidate_student_code !== code; }); seenCode[code] = { site: sites[i], n: items.length }; all = all.concat(items); }
          else cache.dup[sites[i]] = 1;
        } else { if (code) seenCode[code] = { site: sites[i], n: items.length }; all = all.concat(items); }
      }
      saveCache();
      ROWS = normalize(all); computeChanges();
      // Last-updated time as a highlighted chip: hh:mm · dd/mm/yyyy
      UPDATED = stamp(new Date());
      meta.replaceChildren(stampChip('Cập nhật lúc ', UPDATED), el('span', 'kq-src', 'Dữ liệu từ id.aschool.edu.vn'));
      render(); saveBtn.disabled = !ROWS.length;
    } catch (e) { status('Có lỗi khi tải dữ liệu: ' + (e && e.message ? e.message : e) + '. Hãy thử "Tải lại".'); }
  }
  var UPDATED = '';
  function stamp(d) { var two = function (n) { return String(n).padStart(2, '0'); }; return two(d.getHours()) + ':' + two(d.getMinutes()) + ' · ' + two(d.getDate()) + '/' + two(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function stampChip(label, when) {
    var chip = el('span', 'kq-updated'), tm = el('b', '', when);
    chip.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.5V8l2.5 1.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    chip.appendChild(document.createTextNode(label)); chip.appendChild(tm);
    return chip;
  }

  // ---------- saved copy for a phone ----------
  // One HTML file with the data, d3 and this app inside. With scripts on (Android Chrome, most browsers) it behaves like the
  // tool with its filters; where a viewer runs no scripts (iPhone Files preview) it still shows every type and subject,
  // pre-drawn at phone width, one collapsible section per child and test type.
  function staticViews() {
    var keep = Object.assign({}, state), prevW = ov.style.width, out = [];
    ov.style.width = '400px'; CAPTURE = true;
    try {
      studentsList().forEach(function (s) {
        var mine = ROWS.filter(function (r) { return r.code + '|' + r.student === s.key && (keep.year === 'all' || yearOf(r) === +keep.year); });
        GROUPS.filter(function (g) { return mine.some(function (r) { return r.group === g; }); }).forEach(function (g) {
          state.student = s.key; state.group = g; state.year = keep.year; state.subject = 'all'; render();
          var note = body.querySelector('.kq-note'), cards = Array.from(body.querySelectorAll('.kq-card'));
          out.push({ title: s.name + ' · ' + g, html: (note ? note.outerHTML : '') + cards.map(function (c) { return c.outerHTML; }).join('') });
        });
      });
    } finally { CAPTURE = false; ov.style.width = prevW; Object.assign(state, keep); render(); }
    return out;
  }
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var inScript = function (t) { return t.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--'); };
  async function saveSnapshot() {
    saveBtn.disabled = true; var label = saveBtn.textContent; saveBtn.textContent = 'Đang tạo tệp…';
    try {
      var d3src = await fetch(D3_URL).then(function (r) { if (!r.ok) throw new Error('d3'); return r.text(); });
      var views = staticViews(), now = new Date(), saved = stamp(now);
      var yr = state.year === 'all' ? 'tất cả các năm' : 'năm học ' + yearLabel(+state.year);
      var two = function (n) { return String(n).padStart(2, '0'); };
      var file = 'Arch_Kiemtra_mobile.html';
      var data = JSON.stringify({ rows: ROWS, state: state, saved: saved, ver: VERSION }).replace(/</g, '\\u003c');
      var html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>Xem điểm thi và xếp hạng · bản lưu ' + esc(saved) + '</title><style>body{margin:0}' + CSS + '</style></head><body>' +
        '<div id="kq-ov" class="kq-static" lang="vi"><div class="kq-wrap"><div class="kq-bar"><h1 class="kq-title">Thay đổi qua các bài kiểm tra</h1></div>' +
        '<p class="kq-meta"><span class="kq-updated">Bản lưu lúc <b>' + esc(saved) + '</b></span><span class="kq-snapnote">Kết quả ' + esc(yr) + '. Bấm vào từng mục để mở hoặc thu gọn.</span></p>' +
        views.map(function (v, i) { return '<details class="kq-sec"' + (i === 0 ? ' open' : '') + '><summary>' + esc(v.title) + '</summary>' + v.html + '</details>'; }).join('') +
        '</div></div>' +
        '<script>window.__KQ_SNAP=' + data + ';<\/script><script>' + inScript(d3src) + '<\/script><script>(' + inScript(kqMain.toString()) + ')();<\/script></body></html>';
      var url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      var a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      savedMsg.replaceChildren(document.createTextNode('Đã lưu tệp '), el('b', '', file),
        document.createTextNode(' vào thư mục Tải xuống. Gửi tệp này sang điện thoại của bạn (ví dụ Zalo › Cloud của tôi), rồi mở tệp trên điện thoại. Tệp chứa điểm của con, chỉ nên gửi cho chính bạn.'));
    } catch (e) {
      savedMsg.textContent = 'Chưa lưu được tệp: ' + (e && e.message === 'd3' ? 'không tải được thư viện vẽ biểu đồ.' : (e && e.message ? e.message : e)) + ' Hãy thử lại.';
    } finally { saveBtn.textContent = label; saveBtn.disabled = false; }
  }

  load();
})();
