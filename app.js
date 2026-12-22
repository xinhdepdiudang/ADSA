(function kqMain() {
  'use strict';
  var VERSION = '1.41';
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
#kq-ov .kq-title{font-weight:800;font-size:22px;line-height:1.15;margin:0;flex:0 1 auto}
#kq-ov .kq-evwrap{overflow-x:auto;margin-top:6px}
#kq-ov .kq-evt{width:100%;min-width:760px;border-collapse:collapse;table-layout:fixed;font-size:13.5px;line-height:1.45}
#kq-ov .kq-evt.m{min-width:0;font-size:13px}
#kq-ov .kq-evt th,#kq-ov .kq-evt td{border:1px solid rgba(55,65,81,.12);padding:7px 9px;vertical-align:top;text-align:left;overflow-wrap:break-word;background:rgba(255,255,255,.6)}
#kq-ov .kq-evt thead th{background:var(--clay-well);font-weight:800;vertical-align:middle}
#kq-ov .kq-evt th.kq-evg{background:#E3EEF9;color:#1E3A5F;font-weight:800}
#kq-ov .kq-evt tr.kq-evfirst>*{border-top:2px solid rgba(55,65,81,.28)}
#kq-ov .kq-evt td.kq-evsubc{font-weight:700;background:var(--clay-well)}
#kq-ov .kq-evt .kq-evres,#kq-ov .kq-evt .kq-evresh{text-align:center;font-weight:700}
#kq-ov .kq-evt .kq-evres.ok{color:#237347}#kq-ov .kq-evt .kq-evres.weak{color:#B45309}
#kq-ov .kq-evnx{font-size:13px}#kq-ov .kq-evnx>b{display:block;margin-top:2px}#kq-ov .kq-evnx ul{margin:2px 0 6px;padding-left:18px}#kq-ov .kq-evnx li{margin:1px 0}
#kq-ov .kq-evt tr.kq-evgrow th{background:#E3EEF9;color:#1E3A5F;font-weight:800}
#kq-ov .kq-evt tr.kq-evsub td{font-weight:700;background:var(--clay-well);padding:5px 9px}
#kq-ov .kq-evt.m .kq-evresh{width:34%}#kq-ov .kq-evnxh{display:block;margin-bottom:2px}
#kq-ov .kq-evmeta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;color:var(--clay-muted)}#kq-ov .kq-evmeta a{color:#6D28D9;font-weight:700}
#kq-ov .kq-evmsg{margin:8px 0;color:var(--clay-muted)}
#kq-ov .kq-head{display:flex;align-items:center;gap:12px;flex:0 1 auto;min-width:0}
#kq-ov .kq-head .kq-act{flex:none}
#kq-ov .kq-head .kq-title{min-width:0}
#kq-ov .kq-acts{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-left:auto}
#kq-ov .kq-act{font:inherit;font-weight:700;padding:8px 18px;border-radius:1rem;border:var(--clay-rim);background:var(--clay-peach);color:var(--clay-text);cursor:pointer;transition:transform 200ms ease-out}
#kq-ov .kq-act[data-a="reload"]{background:var(--clay-blue)}
#kq-ov .kq-act[data-a="save"]{background:var(--clay-mint)}
#kq-ov .kq-act[data-a="hw"]{background:var(--clay-sage)}
#kq-ov .kq-act:disabled{opacity:.55;cursor:default}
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
#kq-ov .kq-ver{margin:18px 0 2px;text-align:center;font-size:12px;color:var(--clay-muted)}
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
#kq-ov .kq-rankbox{margin-top:18px;padding:14px 16px;border:var(--clay-rim);border-radius:1rem;background:rgba(255,255,255,.55)}#kq-ov .kq-rankbox h2{font-size:16px;margin:0 0 4px}#kq-ov .kq-rankbox p{font-size:13px;color:var(--clay-muted);margin:0}#kq-ov .kq-rankacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#kq-ov .kq-rankbox .kq-btn:disabled{opacity:.5;cursor:default;transform:none}#kq-ov .kq-rankmsg:not(:empty){margin-top:8px;color:var(--clay-text)}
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
  ov.innerHTML = '<div class="kq-wrap"><div class="kq-bar"><div class="kq-head"><h1 class="kq-title">Thay đổi qua các bài kiểm tra</h1>' +
    (SNAP ? '</div></div>' : '<button class="kq-act" data-a="hw" type="button" disabled>Xem bài về nhà</button></div><div class="kq-acts"><button class="kq-act" data-a="save" type="button" disabled>📱 Lưu bản xem trên điện thoại</button>' +
    '<button class="kq-act" data-a="reload" type="button">↻ Tải lại</button><button class="kq-act" data-a="close" type="button">✕ Đóng</button></div></div>') +
    '<p class="kq-meta"></p><div class="kq-saved" role="status" aria-live="polite"></div><div class="kq-body"></div><p class="kq-ver">Phiên bản ' + VERSION + '</p></div>';
  document.body.appendChild(ov);
  var prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  var body = ov.querySelector('.kq-body'), meta = ov.querySelector('.kq-meta');
  var savedMsg = ov.querySelector('.kq-saved'), saveBtn = ov.querySelector('[data-a="save"]'), hwBtn = ov.querySelector('[data-a="hw"]');
  if (!SNAP) {
    ov.querySelector('[data-a="close"]').onclick = function () { ov.style.display = 'none'; document.documentElement.style.overflow = prevOverflow; };
    ov.querySelector('[data-a="reload"]').onclick = function () { if (state.screen === 'hw') openHW(true); else { EV.list = {}; EV.rep = {}; EV.busy = {}; EV.q = []; load(); } };
    hwBtn.onclick = function () { if (state.screen === 'hw') closeHW(); else openHW(false); };
    saveBtn.onclick = function () { saveSnapshot(); };
  }
  if (!SNAP) window.__kqApp = { open: function () { ov.style.display = ''; document.documentElement.style.overflow = 'hidden'; }, rows: function () { return ROWS; }, hw: function () { return HW; }, _t: function () { return { hwParseDay: hwParseDay, hwBuild: hwBuild, hwKind: hwKind, hwWeekOf: hwWeekOf, hwDate: hwDate, hwBookName: hwBookName, hwOtherCat: hwOtherCat }; } };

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
      var isOld = it.survey_date && it.survey_date < oldDay;
      if (c && c.total_count && c.position_rank && isOld) { it._detail = c; done++; return; }      // an entry without a rank is read again
      var params = { study_academic_year_id: it.study_academic_year_id, study_course_id: it.study_course_id };
      var body = { ohke_prefix: 'field-x' + it.id, master_key: it.id, master_object_class_name: 'study_assessment', master_object_class_code: 'DOCTYPE-708', data_query_id: 'xitmcwqikxdd', ':field_subform_id': 226848, ':master_readonly': false, father_master_key: null, media: 'screen', params: params, arguments: [], ':exchange': { p2c: params, c2p: {} } };
      it._detail = null;
      try {
        var r = await post(base + 'x37620_Viewer', body, false);
        var re = /<script type="application\/json" id="data-[a-z0-9]+">([\s\S]*?)<\/script>/g, m;
        while ((m = re.exec(r.t))) { if (m[1].indexOf('total_count') >= 0) { try { var dj = JSON.parse(m[1]); if (!it._detail || (dj.position_rank && !it._detail.position_rank)) it._detail = dj; } catch (e) {} } }
      } catch (e) {}
      // aschool stops giving ranks for tests of past school years, so every rank read is kept in this browser and used
      // whenever the server no longer returns one; ranks of tests marked more than 45 days ago are not read again
      if (it._detail && it._detail.total_count && it._detail.position_rank) {
        var d = it._detail; cache.detail[ck] = { position_rank: d.position_rank, total_count: d.total_count, average_test_score: d.average_test_score };
      } else if (c && c.position_rank) it._detail = c;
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
  var d3, F, state = { student: null, group: null, year: 'all', subject: 'Toán', view: 'score', fopen: false, screen: 'scores' }, ROWS = [], CH = new Map();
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
    var years = Array.from(new Set(mine.map(yearOf).concat(state.group === EVG && EV.list[EV.site[state.student.split('|')[0]]] ? EV.list[EV.site[state.student.split('|')[0]]].map(evYear) : []).filter(function (y) { return y != null; }))).sort(function (a, b) { return b - a; });
    if (state.year !== 'all' && years.indexOf(+state.year) < 0) state.year = 'all';
    mine = mine.filter(function (r) { return state.year === 'all' || yearOf(r) === +state.year; });
    var groups = GROUPS.filter(function (g) { return mine.some(function (r) { return r.group === g; }); });
    var myCode = state.student.split('|')[0];
    if (!SNAP && !CAPTURE && EV.site[myCode]) groups.push(EVG);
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
    if (state.group !== EVG) flt.appendChild(el('span', 'kq-flabel', 'Môn học'));
    if (state.group !== EVG) flt.appendChild(btnRow(subjects.length > 1 ? subjects.concat(['all']) : subjects, state.subject, function (m) { return m === 'all' ? 'Tất cả môn' : m; }, function (m) { state.subject = m; }));
    if (MOBILE) {
      var stick = el('div', 'kq-sticky'), sbar = el('div', 'kq-sbar');
      var fs = el('button', 'kq-fsum'); fs.type = 'button'; fs.setAttribute('aria-expanded', String(state.fopen)); fs.setAttribute('aria-label', 'Bộ lọc');
      var yTxt = state.year === 'all' ? 'Tất cả các năm' : yearLabel(+state.year);
            var short = name.split(/\s+/).slice(-2).join(' ');
      fs.appendChild(el('span', '', (state.group === EVG ? [short, state.group, yTxt] : [short, state.subject === 'all' ? 'Tất cả môn' : state.subject, state.group, yTxt]).join(' · ')));
      fs.appendChild(el('i', '', state.fopen ? 'Đóng ▴' : 'Đổi ▾'));
      fs.onclick = function () { state.fopen = !state.fopen; rerender(true); };
      var vw = el('div', 'kq-view'); vw.setAttribute('role', 'group'); vw.setAttribute('aria-label', 'Xem theo');
      [['score', 'Điểm'], ['rank', 'Hạng']].forEach(function (v) {
        var b = el('button', '', v[1]); b.type = 'button'; b.setAttribute('aria-pressed', String(state.view === v[0]));
        b.setAttribute('aria-label', v[0] === 'score' ? 'Xem theo điểm số' : 'Xem theo thứ hạng');
        b.onclick = function () { state.view = v[0]; rerender(true); }; vw.appendChild(b);
      });
      sbar.appendChild(fs); if (state.group !== EVG) sbar.appendChild(vw); stick.appendChild(sbar);
      flt.hidden = !state.fopen; stick.appendChild(flt); body.appendChild(stick);
    } else body.appendChild(flt);
    if (state.group === EVG) { evView(flt, MOBILE, myCode); return; }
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
    if (!SNAP && !CAPTURE) body.appendChild(rankBox());
    var det = el('details'); det.appendChild(el('summary', '', 'Về công cụ này'));
    det.appendChild(el('p', '', 'Công cụ chạy hoàn toàn trong trình duyệt của bạn, dùng phiên đăng nhập id.aschool.edu.vn hiện tại để đọc trang Bài Kiểm Tra của từng con. Không gửi điểm hay mật khẩu đi đâu. Phiên bản ' + VERSION + '.'));
    body.appendChild(det);
  }

// <<EV-CORE
  // ---------- Đánh giá định kỳ (site_worker_student_eval_program) ----------
  function evEnt(e) { try { return JSON.parse(e.getAttribute('data-entity')); } catch (x) { return null; } }
  function evText(node) {                       // text with the line breaks the teacher typed
    var c = node.cloneNode(true);
    c.querySelectorAll('style,script,input').forEach(function (x) { x.remove(); });
    c.querySelectorAll('br').forEach(function (x) { x.replaceWith('\n'); });
    c.querySelectorAll('div,p,li,tr,h1,h2,h3,h4').forEach(function (x) { x.append('\n'); });
    return c.textContent.replace(/ /g, ' ').split('\n').map(function (l) { return l.replace(/\s+/g, ' ').trim(); })
      .filter(function (l, i, a) { return l || (i > 0 && a[i - 1]); }).join('\n').trim();
  }
  async function evList(site) {
    var h = await (await fetch('/' + site + '/appstart/site_worker_student_eval_program', { credentials: 'same-origin' })).text();
    var doc = new DOMParser().parseFromString(h, 'text/html'), out = [], seen = {};
    doc.querySelectorAll('[data-entity]').forEach(function (n) {
      var e = evEnt(n); if (!e || !e.student_evaluation_voucher_id || seen[e.student_evaluation_voucher_id]) return; seen[e.student_evaluation_voucher_id] = 1;
      out.push({ id: e.student_evaluation_voucher_id, name: (e.eval_campaign_name || '').trim(), date: (e.evaluation_date || e.start_date || '').slice(0, 10),
        start: (e.start_date || '').slice(0, 10), year: e.academic_year_name || e.study_academic_year_name || '', code: e.student_code || '' });
    });
    return out.sort(function (a, b) { return (b.start || b.date).localeCompare(a.start || a.date); });
  }
  // the report page fills itself in: each ".dynamic-content" box names the Model call that returns its HTML
  async function evLoad(site, vid, code) {
    var base = '/' + site + '/appstart/site_worker_student_eval_program/', ref = location.origin + base + 'Viewer/' + vid;
    var html = await (await fetch(base + 'Viewer/' + vid, { credentials: 'same-origin' })).text();
    var doc = new DOMParser().parseFromString(html, 'text/html'), model = {}, done = new Set(), ctx = { student_code: code || '' };
    // the Model call of a box sits either in data-field-domain or in its LoadForm script
    var learn = function (txt) { var re = /ojs\['([\w-]+)'\]\s*=\s*\{\s*LoadForm\s*:\s*function\s*\(\)\s*\{\s*let url = `\$\{inno\.env\.appUrl\}\/(x[0-9A-F]+_Model)`/g, m; while ((m = re.exec(txt))) model[m[1]] = m[2]; };
    learn(html);
    for (var round = 0; round < 8; round++) {
      var boxes = Array.from(doc.querySelectorAll('.dynamic-content[data-env]')).filter(function (e) {
        if (done.has(e) || !/study_program/.test(e.getAttribute('data-env'))) return false;
        var d = e.getAttribute('data-field-domain'); return (d && /^x[0-9A-F]+_$/.test(d)) || model[e.id];
      });
      if (!boxes.length) break;
      await Promise.all(boxes.map(async function (e) {
        done.add(e);
        var env = JSON.parse(e.getAttribute('data-env')), params = null, d = e.getAttribute('data-field-domain');
        try { params = JSON.parse(e.getAttribute('data-params') || 'null'); } catch (x) {}
        if (!params) { params = {}; try { (JSON.parse(e.getAttribute('data-exchange') || '{}').p2c || []).forEach(function (x) { params[x.child] = ctx[x.parent] != null ? ctx[x.parent] : null; }); } catch (x) {} }
        if (params.student_code) ctx.student_code = params.student_code;
        var body = Object.assign({}, env, { params: params, arguments: [], ':referrer': ref, ':exchange': { p2c: params, c2p: {} } });
        var r = await fetch(base + (d && /^x[0-9A-F]+_$/.test(d) ? d + 'Model' : model[e.id]), { method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json;charset=UTF-8', 'ohke-ajax': '1', 'X-Requested-With': 'XMLHttpRequest' }, body: JSON.stringify(body) });
        var t = await r.text(); learn(t); e.innerHTML = t;
      }));
    }
    return doc;
  }
  // -> [{ title, subjects:[{ title, rows:[{name, sub, result}], comment, overall, other }] }]
  function evParse(doc) {
    var secs = [];
    doc.querySelectorAll('.list-item[data-entity]').forEach(function (n) {
      var e = evEnt(n); if (!e) return;
      if (e.module_anchor_ids !== undefined || (e.item_display_mode !== undefined && e.title)) { secs.push({ title: (e.title || e.name || '').trim(), subjects: [] }); return; }
      if (e.module_name === undefined || !secs.length) return;
      var s = { title: (e.title || e.module_name || '').replace(/\s+/g, ' ').trim(), rows: [], comment: '', overall: (e.qualitative_result || e.quantitative_result || '').toString().trim(), other: '' };
      n.querySelectorAll('.eval-point-name').forEach(function (pn) {
        var scope = pn.closest('table') || pn.parentNode, nm = pn.cloneNode(true), subEl = nm.querySelector('.media-rich-text'), sub = '';
        if (subEl) { sub = evText(subEl); subEl.remove(); }
        var name = evText(nm), res = scope.querySelector('[class*="eval-result-content"]'), val;
        if (res) val = evText(res);
        else val = Array.from(scope.querySelectorAll('td')).filter(function (td) { return !td.contains(pn) && !td.querySelector('td'); }).map(evText).join(' ').replace(/\s*\/\s*/g, ' / ').trim();
        if (/^nh(?:ận|ân) xét/i.test(name)) { if (val) s.comment = (s.comment ? s.comment + '\n\n' : '') + val; }
        else s.rows.push({ name: name, sub: sub, result: val });
      });
      if (!s.rows.length && !s.comment && !s.overall) s.other = evText(n).replace(s.title, '').trim().slice(0, 600);
      secs[secs.length - 1].subjects.push(s);
    });
    return secs;
  }
// EV-CORE>>
// <<EV-UI
  // "Đánh giá định kỳ": one report of the school's periodic evaluation, as one table (Môn học | Nội dung | Kết quả | Nhận xét chung)
  var EVG = 'Đánh giá định kỳ', EV = { site: {}, list: {}, rep: {}, pick: {}, busy: {} };
  var EV_NAMES = { 'toán': 'Toán', 'tiếng việt': 'Tiếng Việt', 'tiếng anh': 'Tiếng Anh', 'đạo đức': 'Đạo đức', 'tin học': 'Tin học', 'công nghệ': 'Công nghệ', 'khoa học': 'Khoa học', 'âm nhạc': 'Âm nhạc', 'mĩ thuật': 'Mĩ thuật' };
  function evClean(t) { return String(t || '').replace(/\s+/g, ' ').replace(/^\s*(?:[IVX]+\s*\.|\d+(?:\s*\.\s*\d+)*\s*\.?)\s*/, '').trim(); }
  function evCase(t) { t = evClean(t); return t !== t.toUpperCase() ? t : t.charAt(0) + t.slice(1).toLowerCase(); }
  function evSubjKey(t) {
    return evClean(t).replace(/đ[ịi]nh k[ìỳ]/gi, 'định kì').replace(/^(?:nhận xét|đánh giá định kì|mức đạt được)\s*/i, '').replace(/^môn\s+/i, '').trim().toLowerCase();
  }
  function evShort(c) {
    var t = String(c.name || '').replace(/^\s*ĐÁNH GIÁ\s*/i, '').replace(/\s+/g, ' ').replace(/\s+[-–]\s+(?=năm học)/i, ', ').trim();
    t = t.split(' ').map(function (w) { return /^(?:I|II|III|IV|HK\d?|HKI+)[,.]?$/i.test(w) ? w.toUpperCase() : w.toLowerCase(); }).join(' ');
    t = t.charAt(0).toUpperCase() + t.slice(1);
    if (!/\d{4}\s*[-–]\s*\d{4}/.test(t) && /^\d{4}$/.test(String(c.year))) t += ', năm học ' + c.year + '-' + (+c.year + 1);
    return t;
  }
  function evYear(c) { if (/^\d{4}$/.test(String(c.year))) return +c.year; var d = c.start || c.date; if (!d) return null; var y = +d.slice(0, 4), m = +d.slice(5, 7); return m >= 8 ? y : y - 1; }
  // Toán, Tiếng Việt, Tiếng Anh, the other subjects, năng lực - phẩm chất, danh hiệu, nhận xét chung of the whole period
  function evRank(g) {
    if (g.kind === 1) return 2;
    if (g.kind === 0) return /toán$/i.test(g.label) ? 0 : /tiếng việt$/i.test(g.label) ? 1 : 3;
    return /nhận xét chung/i.test(g.label) ? 6 : /danh hiệu/i.test(g.label) ? 5 : 4;
  }
  // -> [{ label, kind:0 subject | 1 English | 2 conduct / general / title, rows:[{c1, c2?, res, note?, ov?}], comments:[] }]
  function evGroups(secs) {
    var groups = [], byKey = {};
    var grp = function (key, label, kind) { if (!byKey[key]) { byKey[key] = { label: label, kind: kind, rows: [], comments: [] }; groups.push(byKey[key]); } return byKey[key]; };
    secs.forEach(function (sec) {
      var english = /TIẾNG ANH|NGOẠI NGỮ/i.test(sec.title);
      sec.subjects.forEach(function (s) {
        var key = evSubjKey(s.title), g;
        if (english) g = grp('tiếng anh', 'Tiếng Anh', 1);
        else if (!s.title || /năng lực|phẩm chất|rèn luyện|nhận xét chung|danh hiệu/i.test(s.title)) { var lb = evCase(s.title || sec.title); g = grp('#' + lb.toLowerCase(), lb, 2); }
        else g = grp(key, key === 'tiếng anh' ? 'Tiếng Anh' : 'Môn ' + (EV_NAMES[key] || evClean(s.title).replace(/^(?:nhận xét|đánh giá đ[ịi]nh k[ìỳ]|mức đạt được)\s*/i, '').replace(/^môn\s+/i, '')), key === 'tiếng anh' ? 1 : 0);
        s.rows.forEach(function (r) {
          var name = r.name.replace(/^[-–•]\s*/, ''), row;
          if (english && !/^điểm/i.test(name)) row = { c1: evClean(s.title) === s.title ? s.title : s.title, c2: name + (r.sub ? ' (' + r.sub + ')' : ''), res: r.result };
          else if (/^(?:mức đạt được|đánh giá đ[ịi]nh k[ìỳ].*)$/i.test(name)) row = { c1: name, res: r.result, ov: true };
          else row = { c1: name, res: r.result };
          if (row.res && row.res.length > 80) { row.note = row.res; row.res = ''; }
          g.rows.push(row);
        });
        if (!s.rows.length && s.overall) g.rows.push({ c1: 'Đánh giá định kì', res: s.overall, ov: true });
        if (s.comment) g.comments.push(s.comment);
      });
    });
    groups.forEach(function (g) { if (g.rows.length && g.rows.every(function (r) { return r.ov; })) g.rows.forEach(function (r) { r.c1 = ''; }); });
    return groups.filter(function (g) { return g.rows.length || g.comments.length; })
      .map(function (g, i) { g.i = i; return g; }).sort(function (a, b) { return evRank(a) - evRank(b) || a.i - b.i; });
  }
  // a comment as in the template: "Tốt:" and "Cần cải thiện:", one sentence per line
  var EV_WEAK = /(?:^|[\s,;(])(?:cần|chưa|vẫn còn|còn (?:chậm|hay|nhầm|sai|lỗi|ít|thiếu|rụt|nhút|mắc|quên)|hạn chế|cố gắng hơn|lưu ý|tuy nhiên)(?=$|[\s,.;:)!])/iu;
  var EV_WEAK2 = /^hãy\s|(?:con|cũng) nên\s|đôi khi|đôi lúc|thỉnh thoảng|thiếu (?:chú ý|tập trung|cẩn thận|tự tin)|con còn\s|cố gắng(?:\s[^\s,.;:!?]+){0,3}\s(?:hơn|thêm)(?=$|[\s,.;:!])|(?:tập trung|chú ý|cẩn thận|nhanh|tích cực|mạnh dạn) hơn(?=$|[\s,.;:!])/iu;
  function evComment(text) {
    var box = el('div', 'kq-evnx'), good = [], weak = [];
    String(text || '').split('\n').forEach(function (l) {
      l = l.replace(/^\s*[-–•+*]\s*/, '').trim(); if (!l || /^(?:tốt|cần cải thiện)\s*:?$/i.test(l)) return;
      l.replace(/([.!?…])\s+(?=[\p{Lu}"“])/gu, '$1\n').split('\n').forEach(function (x) { x = x.trim(); if (x) (EV_WEAK.test(x) || EV_WEAK2.test(x) ? weak : good).push(x); });
    });
    [['Tốt:', good], ['Cần cải thiện:', weak]].forEach(function (p) {
      if (!p[1].length) return; box.appendChild(el('b', '', p[0])); var ul = el('ul');
      p[1].forEach(function (x) { ul.appendChild(el('li', '', x)); }); box.appendChild(ul);
    });
    return box;
  }
  function evRes(td, t) { td.textContent = t || ''; td.className = 'kq-evres' + (/chưa|cần cố gắng|không đạt/i.test(t) ? ' weak' : /tốt|xuất sắc|linh hoạt|đạt/i.test(t) ? ' ok' : ''); }
  function evTable(groups, MOBILE) {
    var t = el('table', 'kq-evt' + (MOBILE ? ' m' : ''));
    if (MOBILE) {
      var h = t.createTHead().insertRow(); h.appendChild(el('th', '', 'Nội dung')); h.appendChild(el('th', 'kq-evresh', 'Kết quả'));
      var b = t.createTBody();
      groups.forEach(function (g) {
        var gr = b.insertRow(); gr.className = 'kq-evgrow'; var gh = el('th', '', g.label); gh.colSpan = 2; gr.appendChild(gh);
        var last = null;
        g.rows.forEach(function (r) {
          if (r.c2 !== undefined && r.c1 !== last) { var sr = b.insertRow(); sr.className = 'kq-evsub'; var st = sr.insertCell(); st.colSpan = 2; st.textContent = r.c1; }
          last = r.c2 !== undefined ? r.c1 : null;
          var tr = b.insertRow(), c = tr.insertCell(); c.textContent = r.c2 !== undefined ? r.c2 : r.c1;
          if (r.note) { c.colSpan = 2; c.appendChild(evComment(r.note)); } else evRes(tr.insertCell(), r.res);
        });
        if (g.comments.length) { var nr = b.insertRow(), nc = nr.insertCell(); nr.className = 'kq-evnxrow'; nc.colSpan = 2; nc.appendChild(el('b', 'kq-evnxh', 'Nhận xét chung')); nc.appendChild(evComment(g.comments.join('\n'))); }
      });
      return t;
    }
    var cg = el('colgroup'); ['14%', '11%', '31%', '14%', '30%'].forEach(function (w) { var c = el('col'); c.style.width = w; cg.appendChild(c); }); t.appendChild(cg);
    var hr = t.createTHead().insertRow();
    hr.appendChild(el('th', '', 'Môn học/Hoạt động giáo dục')); var hn = el('th', '', 'Nội dung'); hn.colSpan = 2; hr.appendChild(hn);
    hr.appendChild(el('th', 'kq-evresh', 'Kết quả')); hr.appendChild(el('th', '', 'Nhận xét chung'));
    var tb = t.createTBody();
    groups.forEach(function (g) {
      var rows = g.rows.length ? g.rows : [{ c1: '', res: '' }], perRow = rows.some(function (r) { return r.note; });
      rows.forEach(function (r, i) {
        var tr = tb.insertRow(); if (i === 0) tr.className = 'kq-evfirst';
        if (i === 0) { var th = el('th', 'kq-evg', g.label); th.rowSpan = rows.length; tr.appendChild(th); }
        if (r.c2 !== undefined) {
          if (i === 0 || rows[i - 1].c1 !== r.c1 || rows[i - 1].c2 === undefined) {
            var n = 1; while (i + n < rows.length && rows[i + n].c2 !== undefined && rows[i + n].c1 === r.c1) n++;
            var c1 = tr.insertCell(); c1.className = 'kq-evsubc'; c1.textContent = r.c1; c1.rowSpan = n;
          }
          tr.insertCell().textContent = r.c2;
        } else { var c = tr.insertCell(); c.colSpan = 2; c.textContent = r.c1; }
        evRes(tr.insertCell(), r.res);
        if (perRow) { var nd = tr.insertCell(); if (r.note) nd.appendChild(evComment(r.note)); if (i === 0 && g.comments.length) nd.appendChild(evComment(g.comments.join('\n'))); }
        else if (i === 0) { var nx = tr.insertCell(); nx.rowSpan = rows.length; if (g.comments.length) nx.appendChild(evComment(g.comments.join('\n'))); }
      });
    });
    return t;
  }
  // the reports are read a few at a time; each one appears as soon as it is loaded
  EV.q = []; EV.run = 0;
  function evPump() {
    while (EV.run < 3 && EV.q.length) {
      var t = EV.q.shift(); EV.run++;
      t.job().catch(function (e) { EV.busy[t.key] = 'err:' + (e && e.message ? e.message : e); }).then(function () {
        EV.run--; if (EV.busy[t.key] === 1) delete EV.busy[t.key];
        if (state.group === EVG && state.screen !== 'hw') rerender(true);
        evPump();
      });
    }
  }
  function evEnqueue(key, job) { if (EV.busy[key]) return; EV.busy[key] = 1; EV.q.push({ key: key, job: job }); evPump(); }
  function evFail(key) { return typeof EV.busy[key] === 'string' ? EV.busy[key].slice(4) : null; }
  // one period: title, date, link to the original sheet and its table
  function evCard(c, site, code, MOBILE) {
    var wrap = el('section', 'kq-card kq-ev'), head = el('div', 'kq-card-head'); head.appendChild(el('h2', '', evShort(c)));
    var meta = el('div', 'kq-evmeta'), dd = c.date || c.start;
    if (dd) meta.appendChild(el('span', '', 'Ngày đánh giá: ' + dd.slice(8, 10) + '/' + dd.slice(5, 7) + '/' + dd.slice(0, 4)));
    var a = el('a', '', 'Mở phiếu gốc trên aschool ↗'); a.href = '/' + site + '/appstart/site_worker_student_eval_program/Viewer/' + c.id; a.target = '_blank'; a.rel = 'noopener'; meta.appendChild(a);
    head.appendChild(meta); wrap.appendChild(head);
    var key = 'r' + c.id, rep = EV.rep[c.id];
    if (!rep) {
      if (evFail(key)) { wrap.appendChild(el('p', 'kq-evmsg', 'Không đọc được phiếu đánh giá: ' + evFail(key) + '. Hãy bấm "Tải lại".')); return wrap; }
      wrap.appendChild(el('p', 'kq-evmsg', 'Đang tải phiếu đánh giá…'));
      evEnqueue(key, async function () { EV.rep[c.id] = evGroups(evParse(await evLoad(site, c.id, c.code || code))); });
      return wrap;
    }
    if (!rep.length) { wrap.appendChild(el('p', 'kq-evmsg', 'Phiếu này không có nội dung đánh giá chi tiết trên aschool.')); return wrap; }
    var box = el('div', 'kq-evwrap'); box.appendChild(evTable(rep, MOBILE)); wrap.appendChild(box);
    return wrap;
  }
  // the screen under the filters when "Đánh giá định kỳ" is the test type
  function evView(flt, MOBILE, code) {
    var site = EV.site[code], hold = el('section', 'kq-card kq-ev');
    if (!EV.list[site]) {
      body.appendChild(hold);
      if (evFail('l' + site)) { hold.appendChild(el('p', 'kq-evmsg', 'Không đọc được danh sách kỳ đánh giá: ' + evFail('l' + site) + '. Hãy bấm "Tải lại".')); return; }
      hold.appendChild(el('p', 'kq-evmsg', 'Đang tải danh sách kỳ đánh giá…'));
      evEnqueue('l' + site, async function () { EV.list[site] = await evList(site); });
      return;
    }
    var list = EV.list[site].filter(function (c) { return state.year === 'all' || evYear(c) === +state.year; });
    if (!list.length) { body.appendChild(hold); hold.appendChild(el('p', 'kq-evmsg', state.year === 'all' ? 'Chưa có kỳ đánh giá định kỳ nào của con trên aschool.' : 'Năm học này chưa có kỳ đánh giá định kỳ nào. Hãy chọn năm học khác.')); return; }
    var cur = EV.pick[site] || list[0].id; if (cur !== 'all' && !list.some(function (c) { return c.id === cur; })) cur = list[0].id; EV.pick[site] = cur;      // default: the latest period
    flt.appendChild(el('span', 'kq-flabel', 'Kỳ đánh giá'));
    var sel = document.createElement('select'); sel.setAttribute('aria-label', 'Kỳ đánh giá');
    sel.appendChild(new Option('Tất cả các kỳ', 'all')); list.forEach(function (c) { sel.appendChild(new Option(evShort(c), c.id)); }); sel.value = cur;
    sel.onchange = function () { EV.pick[site] = sel.value; state.fopen = false; rerender(false); }; flt.appendChild(sel);
    list.filter(function (c) { return cur === 'all' || c.id === cur; }).forEach(function (c) { body.appendChild(evCard(c, site, code, MOBILE)); });
  }
// EV-UI>>
// <<HW-PARSE
  // ---------- Bài về nhà: parsing of announcements (pure functions, no DOM) ----------
  // JavaScript's \b only knows ASCII letters, so Vietnamese words need explicit boundaries: L = "not a letter or digit".
  var HW_L = '(?:^|[^\\p{L}\\p{N}])', HW_E = '(?![\\p{L}\\p{N}])';
  var HW_SUBJ = [
    ['Toán', new RegExp('^(?:môn\\s+)?toán' + HW_E, 'iu')], ['Tiếng Việt', new RegExp('^(?:môn\\s+)?(?:tiếng việt|tv)' + HW_E, 'iu')],
    ['Tiếng Anh', new RegExp('^(?:môn\\s+)?(?:tiếng anh|english|ta)' + HW_E, 'iu')], ['Khoa học', new RegExp('^(?:môn\\s+)?khoa học' + HW_E, 'iu')],
    ['Mĩ thuật', new RegExp('^(?:môn\\s+)?m[ĩỹ] thuật' + HW_E, 'iu')], ['Tin học', new RegExp('^(?:môn\\s+)?tin học' + HW_E, 'iu')]
  ];
  function hwHeader(line) {
    // "Toán: ...", "Môn Tiếng Việt", "Tiếng Anh:" -> { subj, rest }. A bare subject word must be followed by ":" or end of line.
    for (var i = 0; i < HW_SUBJ.length; i++) {
      var m = HW_SUBJ[i][1].exec(line); if (!m) continue;
      var after = line.slice(m[0].length), hasMon = /^môn\s/i.test(line);
      if (!hasMon && !/^\s*(?::|$)/.test(after)) continue;
      return { subj: HW_SUBJ[i][0], rest: after.replace(/^\s*:?\s*/, '') };
    }
    return null;
  }
  function hwText(h) {
    return String(h || '').replace(/\r/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p|li|tr|h\d|ul|ol|table)>/gi, '\n').replace(/<\/(td|th)>/gi, '\n')
      .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&')
      .replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
  }
  // The homework part of a daily announcement: after "2. Bài tập về nhà", or after the last "Dặn dò" / "BTVN".
  function hwSection(text) {
    var m = /(?:^|\n)\s*(?:2\.\s*)?Bài tập về nhà\s*:?/i.exec(text);
    if (m) return text.slice(m.index + m[0].length);
    var idx = -1, re = /Dặn dò/gi, mm; while ((mm = re.exec(text))) idx = mm.index + mm[0].length;
    if (idx >= 0) return text.slice(idx).replace(/^\s*(?:ngày\s*)?\d{1,2}\s*[\/.-]\s*\d{1,2}(?:\s*[\/.-]\s*\d{2,4})?/i, '');
    var b = /BTVN\s*:?/i.exec(text); if (b) return text.slice(b.index + b[0].length);
    return '';
  }
  // Number expression -> "155–163", "56, 57"
  function hwNum(s) {
    return s.replace(/\s*(?:->|=>|→|–|—|-|đến)\s*/g, '–').replace(/\s*(?:[,;&]|\s+và\s+)\s*/g, ', ').replace(/\s+/g, ' ').replace(/^[,\s–]+|[,\s–]+$/g, '');
  }
  var NUMX = '\\d+[a-z]?(?:\\s*(?:->|=>|→|–|—|-|,|;|đến|\\s+và\\s+)\\s*\\d+[a-z]?)*';
  // Pages named explicitly: "p.95 - 98", "(p120 - 123)", "tr.107", "trang 56, 57", "page 61"
  function hwMarked(t) {
    var out = [], m, re = new RegExp('(?:^|[^\\p{L}\\p{N}])(?:pp?|tr|trang|pages?)(?:\\.|\\s)*(' + NUMX + ')', 'giu');
    while ((m = re.exec(t))) out.push(hwNum(m[1]));
    return out.join(', ');
  }
  function hwPages(t) {
    var mk = hwMarked(t); if (mk) return mk;
    var b = new RegExp('(?:^|[^\\p{L}\\p{N}])bài\\s*(' + NUMX + ')(?:\\s*\\(?\\s*tiết\\s*(' + NUMX + ')\\)?)?', 'iu').exec(t);   // VBT: "bài 26 (tiết 3,4)"
    if (b) return 'bài ' + hwNum(b[1]) + (b[2] ? ' (tiết ' + hwNum(b[2]).replace(/, /g, ',') + ')' : '');
    var u = t.replace(/tuần\s*\d+/gi, ' ').replace(/\([^)]*\)/g, ' ').replace(/(?:^|[^\p{L}\p{N}])[A-Za-zĐđ]{1,4}\s?\d+[a-z]?(?![\p{L}\p{N}])/gu, ' ').replace(/\*/g, ' ');   // drop codes such as OD4, R7, G6, B101
    var g = [], m, rg = new RegExp(NUMX, 'gi'); while ((m = rg.exec(u))) g.push(hwNum(m[0]));
    return g.join(', ');
  }
  var HW_SHEET = new RegExp('phiếu|\\bPCT\\b|\\bPHT\\b|\\bTRS\\b|\\bRS\\s*\\d|\\bWS\\b|worksheet|revision|rà soát|chữ kí|kí xác nhận|kí rs|advanced|mock test|(?:reading|writing|listening|grammar)\\s*(?:ws\\s*)?\\d', 'iu');
  // Series of an English book: OD4, OPW3, MOET
  function hwSeries(t) { var m = /(?:^|[^\p{L}\p{N}])(OPW\d?|OD\d?|MOET)(?![\p{L}\p{N}])/iu.exec(t); return m ? m[1].toUpperCase() : ''; }
  // Which book an item names, and for which subject
  function hwBook(t, subj, series) {
    var m, s = subj || '', sr = hwSeries(t) || series || '';
    if (/(?:^|[^\p{L}\p{N}])(?:HDH|hướng dẫn học)(?![\p{L}])/iu.test(t)) {
      if ((m = /(?:HDH|hướng dẫn học)\s*(toán|tv|tiếng việt|tiếng anh|kh|khoa học)(?![\p{L}])/iu.exec(t))) s = /toán/i.test(m[1]) ? 'Toán' : /tv|việt/i.test(m[1]) ? 'Tiếng Việt' : /anh/i.test(m[1]) ? 'Tiếng Anh' : 'Khoa học';
      else if (/\bHDH\s*[RVGWLS]\d/i.test(t)) s = 'Tiếng Anh';
      return { subj: s, book: 'HDH' };
    }
    if (/\bVBT\b|vở bài tập/i.test(t)) { if ((m = /VBT\s*(toán|tv|tiếng việt)/iu.exec(t))) s = /toán/i.test(m[1]) ? 'Toán' : 'Tiếng Việt'; return { subj: s, book: 'VBT' }; }
    if (/\bSGK\b|sách giáo khoa/i.test(t)) return { subj: s, book: 'SGK' };
    if (/study guide/i.test(t)) return { subj: 'Tiếng Anh', book: 'Study Guide' };
    if (/\b(?:WB|workbook)\b/i.test(t)) return { subj: 'Tiếng Anh', book: 'Workbook' + (sr ? ' ' + sr : '') };
    if (/grammar book/i.test(t)) return { subj: 'Tiếng Anh', book: 'Grammar book' };
    if (/student book/i.test(t)) return { subj: 'Tiếng Anh', book: 'Student Book' + (sr ? ' ' + sr : '') };
    if (/sách bài tập/iu.test(t)) return { subj: s || 'Tiếng Anh', book: 'Workbook' + (sr ? ' ' + sr : '') };
    if (/sách\s*(?:KH|khoa học)(?![\p{L}])/iu.test(t)) return { subj: 'Khoa học', book: 'Sách Khoa học' };
    if (/\bLTC\b/i.test(t)) return { subj: s, book: 'Vở LTC' };
    // "trang 90-91, OD1": the book with its number, so it lands on the same row as the weekly file's "Oxford Discover 1"
    if ((m = /\b(OD\d?)\b/i.exec(t))) { var od = m[1].toUpperCase(); return { subj: 'Tiếng Anh', book: 'Student Book ' + (od === 'OD' && /^OD\d/.test(sr) ? sr : od), bare: true }; }
    return null;
  }
  // Split on ";" and on " + " that are not inside brackets
  function hwSplit(line) {
    var out = [], depth = 0, cur = '', i, c;
    for (i = 0; i < line.length; i++) {
      c = line[i];
      if (c === '(') depth++; else if (c === ')') depth = Math.max(0, depth - 1);
      if (!depth && (c === ';' || (c === '+' && /\s/.test(line[i - 1] || ' ') && /\s/.test(line[i + 1] || ' ')))) { out.push(cur); cur = ''; continue; }
      cur += c;
    }
    out.push(cur); return out;
  }
  var HW_BARENUM = new RegExp('^' + NUMX + '$', 'i');
  // One daily announcement -> { items:[{subj,book,val}], sheets:[{subj,text}], other:[{subj,text}] }
  var HW_LEADIN = /^(?:các )?(?:con|em|hs|học sinh) (?:hãy |cần |nhớ |cố gắng |về nhà )?(?:hoàn thành|làm|thực hiện)\s+(?:các |những |đầy đủ (?:các )?)?(?:bài tập|btvn|bt|nhiệm vụ|việc|bài)(?: về nhà| học tập| được giao)?(?:\s+(?:sau(?: đây)?|dưới đây))?\s*[:.!]?$/i;
  function hwParseDay(html, whole) {
    var out = { items: [], sheets: [], other: [] };
    var txt = hwText(html), sec = hwSection(txt) || (whole ? txt : ''); if (!sec) return out;
    var cur = '', raw = sec.split('\n'), skip = 0, BUL = /^\s*[-–•+*·]\s*/;
    raw.forEach(function (ln, i) {
      if (skip) { skip--; return; }
      ln = ln.replace(/^[\s\-–•+*·]+/, '').replace(/^\d{1,2}[.)]\s+(?=\D)/, '').trim();
      // a lead-in such as "Con hoàn thành các bài tập sau:" / "Con hoàn thành các nhiệm vụ sau:" only introduces the list
      if (HW_LEADIN.test(ln)) return;
      // "ÔN TẬP KĨ CÁC ĐOẠN VĂN SAU:" + "- Tả đồ chơi" + "- Kể về …" is one paragraph, not three tasks: keep it whole
      if (/:$/.test(ln) && BUL.test(raw[i + 1] || '')) {
        var h0 = hwHeader(ln), head = h0 ? h0.rest : ln, bl = [];
        for (var j = i + 1; j < raw.length && BUL.test(raw[j]); j++) bl.push(raw[j].replace(/^[\s\-–•+*·]+/, '').replace(/[.;\s]+$/, '').trim());
        bl = bl.filter(Boolean);
        if (head && bl.length && !bl.some(function (b) { return hwBook(b, cur) || HW_SHEET.test(b) || hwHeader(b) || /https?:\/\//.test(b); })) {
          if (h0) cur = h0.subj;
          var para = head + '\n' + bl.map(function (b) { return '- ' + b; }).join('\n');
          out.other.push({ subj: /đoạn văn|bài văn|tập làm văn|văn (?:tả|kể|miêu tả)/iu.test(para) ? 'Tiếng Việt' : cur, text: para });
          skip = j - i - 1; return;
        }
      }
      if (!ln || /^(?:BTVN|Môn học|Nội dung|Dặn dò)\s*:?$/i.test(ln) || /https?:\/\//.test(ln)) return;
      if (/^(?:kính (?:gửi|chào|thưa)|thân (?:gửi|chào)|chào (?:các|quý|bố mẹ|phụ huynh|cả nhà)|dear\b|trân trọng|(?:cô |giáo viên |gvcn )?(?:xin )?(?:chân thành )?cảm ơn)/i.test(ln)) return;      // greetings and thanks are not tasks
      var h = hwHeader(ln);
      if (h) { cur = h.subj; ln = h.rest; if (!ln) return; }
      ln = ln.replace(/^BTVN\s*:?\s*/i, '');
      var lineSeries = hwSeries(ln), prev = null, last = null;
      hwSplit(ln).forEach(function (part) {
        part = part.replace(/^[\s\-–•+*·]+/, '').replace(/[.\s]+$/, '').trim(); if (!part) return;
        if (prev && HW_BARENUM.test(part)) { prev.val += ', ' + hwNum(part); return; }   // "VBT Toán bài 1 + 2"
        if (last && HW_BARENUM.test(part)) { last.text += ', ' + hwNum(part); return; }   // "đề luyện 19 + 20"
        var bare = part.replace(/\([^)]*\)/g, ' ');      // "(Phiếu cô gửi trong nhóm lớp)" only says where a file is, it is not the task
        var b = hwBook(part, cur, lineSeries), pg = hwPages(part), sheetWord = /phiếu|\bPCT\b|\bPHT\b|worksheet/i.test(bare);
        if (b && !(sheetWord && !/\b(?:HDH|VBT|SGK)\b/.test(part)) && !(b.bare && !hwMarked(part))) {
          var cm = /(?:^|[^\p{L}\p{N}])((?:unit\s*\d+|U\d+|[VRGWLS]\d))(?![\p{L}\p{N}])/iu.exec(part);
          var val = pg || (cm ? cm[1].replace(/^u(?=\d)/i, 'Unit ') : '✓');
          prev = { subj: b.subj, book: b.book, val: val }; out.items.push(prev); return;
        }
        prev = null;
        if (HW_SHEET.test(bare)) { last = { subj: cur, text: part }; out.sheets.push(last); return; }
        if (!b && pg && /vào (?:vở|sách)\s*(?:HDH|hdh)/i.test(part)) { prev = { subj: cur, book: 'HDH', val: pg }; out.items.push(prev); return; }
        last = { subj: cur, text: part }; out.other.push(last);
      });
    });
    return out;
  }

  // ---------- Weekly content PDF ----------
  // Two layouts exist: grade 2 has a "Day" column (Mon..Fri) and merged day cells; grade 5 has no days (tasks for the whole week).
  var HW_DAYS = { mon: 1, tue: 2, tues: 2, wed: 3, thu: 4, thur: 4, thurs: 4, fri: 5 };
  async function hwPdfPages(lib, data) {
    var doc = await lib.getDocument({ data: data }).promise, pages = [];
    for (var n = 1; n <= doc.numPages; n++) {
      var pg = await doc.getPage(n), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
      pages.push({ w: vp.width, h: vp.height, items: tc.items.filter(function (i) { return i.str && i.str.trim(); }).map(function (i) { return { s: i.str.trim(), x: i.transform[4], w: i.width, y: vp.height - i.transform[5] }; }) });
    }
    return pages;
  }
  function hwLines(items, tol) {      // items -> [{y, x, s}] one per visual line, left to right
    var ls = [];
    items.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; }).forEach(function (it) {
      var l = ls[ls.length - 1];
      if (l && Math.abs(it.y - l.y) <= (tol || 2.5)) { l.parts.push(it); l.y = (l.y * (l.parts.length - 1) + it.y) / l.parts.length; } else ls.push({ y: it.y, parts: [it] });
    });
    return ls.map(function (l) { l.parts.sort(function (a, b) { return a.x - b.x; }); var s = ''; l.parts.forEach(function (p, i) { s += (i && p.x - (l.parts[i - 1].x + l.parts[i - 1].w) > 1.5 ? ' ' : '') + p.s; }); return { y: l.y, x: l.parts[0].x, s: s.replace(/\s+/g, ' ') }; });
  }
  var HW_MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function hwPdfRange(pages, year) { return hwRangeText(hwLines(pages[0].items.filter(function (i) { return i.y < 115; })).map(function (l) { return l.s; }).join(' '), year); }
  function hwRangeText(txt, year) {
    var m = /(\d{1,2})(?:st|nd|rd|th)?\s*([A-Za-z]{3,9})?\s*[–-]\s*(\d{1,2})(?:st|nd|rd|th)?\s*([A-Za-z]{3,9})/.exec(txt), wk = /WEEK\s*(\d+)/i.exec(txt);
    if (!m) return { no: wk ? +wk[1] : null, from: null };
    var mo = HW_MONTHS[(m[2] || m[4]).slice(0, 3).toLowerCase()]; if (!mo) return { no: wk ? +wk[1] : null, from: null };
    return { no: wk ? +wk[1] : null, from: year + '-' + String(mo).padStart(2, '0') + '-' + String(+m[1]).padStart(2, '0') };
  }
  // Homework cell lines -> entries (a "- " bullet starts a new entry; without bullets every line is one entry)
  function hwEntries(lines) {
    var bullets = lines.some(function (l) { return /^[-–•]\s*/.test(l.s); }), out = [];
    lines.forEach(function (l) {
      var t = l.s.replace(/^[-–•]\s*/, ''), isNew = /^[-–•]\s*/.test(l.s), prev = out[out.length - 1];
      var cont = prev && !isNew && (bullets ? true : (/^[a-z0-9(,]/.test(t) || /[,\-–]$/.test(prev.text)) && l.y - prev.yEnd < 13);
      if (cont) { prev.text += ' ' + t; prev.yEnd = l.y; } else out.push({ text: t, y: l.y, yEnd: l.y });
    });
    out.forEach(function (e) { e.c = (e.y + e.yEnd) / 2; });
    return out;
  }
  function hwEntryToItem(text, subj, series) {
    var b = hwBook(text, subj, series), pg = hwPages(text);
    if (/^review\b/i.test(text)) return null;
    if (/phiếu|worksheet|\bWS\b|revision|advanced|(?:reading|writing|listening|grammar)\s*\d/i.test(text) && !(b && pg)) return { sheet: text };
    if (b && /^(?:Workbook|Study Guide|Grammar book|Student Book|Sách bài tập|HDH|SGK|VBT)/.test(b.book)) {
      var cm = /(?:^|[^\p{L}\p{N}])((?:unit\s*\d+|[VRGWLS]\d))(?![\p{L}\p{N}])/iu.exec(text);
      return { subj: b.subj, book: b.book, val: pg || (cm ? cm[1] : '✓') };
    }
    return null;
  }
  function hwSeriesFromBook(s) { s = s.toLowerCase(); var m; if ((m = /oxford discover\s*(\d)/.exec(s))) return 'OD' + m[1]; if ((m = /phonics world\s*(\d)/.exec(s))) return 'OPW' + m[1]; if (/moet/.test(s)) return 'MOET'; return ''; }
  function hwSubjFromBook(s) { return /math|toán/i.test(s) ? 'Toán' : /văn|việt/i.test(s) ? 'Tiếng Việt' : 'Tiếng Anh'; }

  // Monotone assignment of table rows to day labels: minimise distance between each day label and the centre of its block of rows.
  function hwAssignRows(rows, labels) {
    var n = rows.length, m = labels.length, INF = 1e9, i, j, k;
    var top = rows.map(function (r, a) { return a === 0 ? (n > 1 ? r.c - (rows[1].c - r.c) / 2 : r.c - 20) : (rows[a - 1].c + r.c) / 2; });
    var bot = rows.map(function (r, a) { return a === n - 1 ? (n > 1 ? r.c + (r.c - rows[a - 1].c) / 2 : r.c + 20) : (r.c + rows[a + 1].c) / 2; });
    var dp = [], from = [];
    for (j = 0; j <= m; j++) { dp.push(new Array(n + 1).fill(INF)); from.push(new Array(n + 1).fill(-1)); }
    dp[0][0] = 0;
    for (j = 1; j <= m; j++) for (i = 0; i <= n; i++) for (k = 0; k <= i; k++) {      // label j takes rows k..i-1
      if (dp[j - 1][k] >= INF) continue;
      var cost = k === i ? 25 : Math.abs((top[k] + bot[i - 1]) / 2 - labels[j - 1].y);
      if (dp[j - 1][k] + cost < dp[j][i]) { dp[j][i] = dp[j - 1][k] + cost; from[j][i] = k; }
    }
    var asg = new Array(n), end = n;
    for (j = m; j >= 1; j--) { var st = from[j][end]; for (i = st; i < end; i++) asg[i] = labels[j - 1].day; end = st; }
    return asg;
  }
  // -> { range:{no,from}, days:{1..5:[item]}, week:[item], hasDays }   item = {subj,book,val} | {sheet} | {other}
  // "Razkids" book names and the online-practice links of a weekly file (grade 5: "Name: ... (level P)" + a Links cell with
  // the printed addresses; grade 2: a numbered "Names / Level" table under the day rows)
  function hwRazNorm(t) {
    t = String(t).replace(/^[-–•]\s*/, '').trim();
    var m = /^(.*?)\s*(?:\(\s*level\s*([A-Za-z]{1,2})\s*\)|[-–]\s*level\s*([A-Za-z]{1,2}))\s*$/i.exec(t);
    return m ? m[1].replace(/[\s\-–]+$/, '') + ' (level ' + (m[2] || m[3]).toUpperCase().replace(/^AA$/, 'Aa') + ')' : t;
  }
  function hwExtras(all, hdr) {
    var out = { raz: [], links: [] }, rz = all.filter(function (i) { return /^Razkids$/i.test(i.s) && i.y > hdr.y; })[0]; if (!rz) return out;
    var names = all.filter(function (i) { return /^Names$/i.test(i.s) && i.y > hdr.y; })[0], lvl = all.filter(function (i) { return /^Level$/i.test(i.s) && i.y > hdr.y; })[0];
    if (names && lvl) {
      var col = all.filter(function (i) { return i.y > names.y + 4 && i.y < names.y + 170 && i.x < lvl.x - 6 && i.x > rz.x + rz.w; });
      hwLines(col, 3).forEach(function (l) {
        var m = /^\d+\s*\.\s*(.+)$/.exec(l.s); if (!m) return;
        var lv = all.filter(function (i) { return Math.abs(i.y - l.y) <= 4 && Math.abs(i.x + i.w / 2 - (lvl.x + lvl.w / 2)) < 24 && /^[A-Za-z]{1,2}$/.test(i.s); })[0];
        out.raz.push(hwRazNorm(m[1].trim() + (lv ? ' (level ' + lv.s + ')' : '')));
      });
      return out;
    }
    var nm = all.filter(function (i) { return Math.abs(i.y - rz.y) <= 4 && /^Name:?$/i.test(i.s) && i.x > rz.x; })[0];
    if (!nm) return out;
    var line = all.filter(function (i) { return Math.abs(i.y - rz.y) <= 4 && i.x >= nm.x; }).sort(function (x, y) { return x.x - y.x; }).map(function (i) { return i.s; }).join(' ');
    var t = hwRazNorm(line.replace(/^Name\s*:?\s*/i, '')); if (t) out.raz.push(t);
    var stop = all.filter(function (i) { return /^(?:RESOURCES?|Content)$/i.test(i.s) && i.y > rz.y + 60; }).sort(function (x, y) { return x.y - y.y; })[0], limit = stop ? stop.y - 2 : rz.y + 160, cx = rz.x + rz.w + 25;
    var cur = null, label = '';
    hwLines(all.filter(function (i) { return i.y > rz.y + 4 && i.y < limit && i.x >= cx && !/^(?:Links?|Content|Scan for details)$/i.test(i.s); }), 3).forEach(function (l) {
      if (/^https?:\/\//i.test(l.s)) { cur = { label: label || 'Link', url: l.s }; out.links.push(cur); }
      else if (cur && !/\s/.test(l.s) && !/:$/.test(l.s)) cur.url += l.s;
      else { label = l.s.replace(/^\d+\s*\.\s*/, '').replace(/^Link\s+/i, '').replace(/[\s:]+$/, ''); label = label.charAt(0).toUpperCase() + label.slice(1); cur = null; }
    });
    return out;
  }
  // The words of a row's Lesson Content cell ("Vocabulary: warm, hot, …", "Words: moon, zoo" + "Extra words: roof, pool"):
  // a list goes on while the next line starts in lower case ("… eat ice" / "cream, drink …" / "flowers")
  var HW_WLAB = /^(Vocabulary|New words|Words|Extra words)\s*:\s*(.*)$/i;
  function hwRowWords(items, top, bottom, maxX) {
    var inRow = items.filter(function (i) { return i.y >= top - 3 && i.y <= bottom + 3 && i.x < maxX; });
    var lab = inRow.filter(function (i) { return HW_WLAB.test(i.s); }).sort(function (a, b) { return a.x - b.x; })[0]; if (!lab) return '';
    var out = [], cur = null;
    hwLines(inRow.filter(function (i) { return i.x >= lab.x - 2; }), 3).forEach(function (l) {
      var m = HW_WLAB.exec(l.s);
      if (m) { cur = { k: m[1], w: m[2] }; out.push(cur); return; }
      if (cur && Math.abs(l.x - lab.x) <= 15 && (!cur.w || /^[a-z]/.test(l.s) || /,\s*$/.test(cur.w))) { cur.w += (cur.w ? ' ' : '') + l.s; return; }
      cur = null;
    });
    out = out.filter(function (x) { return x.w.trim(); });
    return out.map(function (x) { return (out.length > 1 && /extra/i.test(x.k) ? 'Extra words: ' : '') + x.w.replace(/\s+/g, ' ').replace(/[,.\s]+$/, ''); }).join('; ');
  }
  async function hwParsePdf(lib, data, year) {
    var pages = await hwPdfPages(lib, data), res = { range: hwPdfRange(pages, year), days: { 1: [], 2: [], 3: [], 4: [], 5: [] }, week: [], hasDays: false, razkids: null, links: [] };
    var seenRazkids = false;
    pages.forEach(function (pg) {
      var all = pg.items, hdr = all.filter(function (i) { return /^Homework$/i.test(i.s); })[0];
      if (all.some(function (i) { return /razkids/i.test(i.s); })) seenRazkids = true;
      // the Razkids / Links box may sit on a page of its own, without the Homework table (grade 5, week 15)
      var ex = hwExtras(all, hdr || { y: -1e9 }); if (ex.raz.length && !res.razkids) res.razkids = ex.raz; ex.links.forEach(function (l) { res.links.push(l); });
      if (!hdr) return;
      var pgH = all.filter(function (i) { return /^Page$/i.test(i.s) && i.y > hdr.y - 8 && i.y < hdr.y + 8; })[0];
      var hx = pgH ? pgH.x + pgH.w + 6 : hdr.x - 60, limit = 1e9;
      var names = all.filter(function (i) { return /^Names$/i.test(i.s) && i.y > hdr.y; })[0]; if (names) limit = names.y - 4;
      var hw = all.filter(function (i) { return i.x >= hx && i.y > hdr.y + 4 && i.y < limit && !/^(?:Homework|Scan for details|Content|Note|Level)$/i.test(i.s); });
      var ents = hwEntries(hwLines(hw));
      var dayLab = all.filter(function (i) { return HW_DAYS[i.s.toLowerCase()] && i.y > hdr.y; }).map(function (i) { return { day: HW_DAYS[i.s.toLowerCase()], y: i.y, x: i.x }; });
      if (dayLab.length) {
        res.hasDays = true;
        var dayHdr = all.filter(function (i) { return /^Day$/i.test(i.s); })[0], bx = dayHdr ? dayHdr.x + dayHdr.w + 10 : 54;
        var body = all.filter(function (i) { return i.x >= bx && i.x < hx - 4 && i.y > hdr.y + 4 && i.y < limit; });
        var rows = [], ls = hwLines(body, 3);
        ls.forEach(function (l) { var r = rows[rows.length - 1]; if (r && l.y - r.bottom <= 15) { r.bottom = l.y; r.lines.push(l); } else rows.push({ top: l.y, bottom: l.y, lines: [l] }); });
        var bookH = all.filter(function (i) { return /^Book$/i.test(i.s) && i.y < hdr.y + 8; })[0], bc = bookH ? bookH.x + bookH.w / 2 : bx + 45;
        rows.forEach(function (r) { r.c = (r.top + r.bottom) / 2; r.items = []; });
        // each Book-column word belongs to the nearest row (a merged cell sits between its rows)
        body.filter(function (i) { return Math.abs(i.x + i.w / 2 - bc) <= 48; }).forEach(function (i) {
          var k = 0, best = 1e9; rows.forEach(function (r, a) { var d = Math.abs(r.c - i.y); if (d < best) { best = d; k = a; } }); if (rows[k]) rows[k].items.push(i);
        });
        rows.forEach(function (r) { r.book = r.items.sort(function (a, b) { return a.y - b.y || a.x - b.x; }).map(function (i) { return i.s; }).join(' '); });
        var asg = hwAssignRows(rows, dayLab.sort(function (a, b) { return a.y - b.y; }));
        // a row without its own book name (merged cell) takes the series of the nearest row of the same day
        rows.forEach(function (r, a) { r.series = r.own = hwSeriesFromBook(r.book); r.day = asg[a]; });
        rows.forEach(function (r) {
          if (r.series) return; var best = 1e9;
          rows.forEach(function (o) { if (o !== r && o.day === r.day && o.series && Math.abs(o.c - r.c) < best) { best = Math.abs(o.c - r.c); r.series = o.series; } });
        });
        ents.forEach(function (e) {
          var k = 0, best = 1e9; rows.forEach(function (r, a) { var d = Math.abs(r.c - e.c); if (d < best) { best = d; k = a; } });
          var r = rows[k], day = asg[k]; if (!r || !day) return;
          var it = hwEntryToItem(e.text, hwSubjFromBook(r.book), r.series);
          if (it) { if (it.book) it.subj = it.subj || hwSubjFromBook(r.book); res.days[day].push(it); }
          // every other line of the Homework column is a task too ("Review the worksheets", "Write each new word 2 lines",
          // "Record a video and send it to your teacher"): keep it, with the book of its own row (a borrowed one could be wrong)
          else if (e.text.replace(/[^\p{L}]/gu, '').length > 2) {
            var ot = e.text, wl = /^write each (?:new )?words?\b/i.test(ot) ? hwRowWords(body, r.top, r.bottom, pgH ? pgH.x - 12 : hx - 12) : '';
            if (wl) ot = ot.replace(/[.\s]+$/, '') + ': ' + wl;      // which words: from the Lesson Content cell of the same row
            res.days[day].push({ other: ot, series: r.own || '' });
          }
        });
      } else {
        // no day column: section headings give the book series
        var series = '', merged = hwLines(all.filter(function (i) { return i.y > hdr.y + 4 && i.y < limit; }), 3), secs = [];
        merged.forEach(function (l) { var m; if ((m = /^OXFORD DISCOVER\s*(\d)/i.exec(l.s))) secs.push({ y: l.y, series: 'OD' + m[1] }); else if (/^MOET$/i.test(l.s)) secs.push({ y: l.y, series: 'MOET' }); else if (/ADVANCED GRAMMAR|EXTRA ACTIVITIES|MOCK TEST/i.test(l.s)) secs.push({ y: l.y, series: '' }); });
        ents.forEach(function (e) {
          series = ''; secs.forEach(function (s) { if (s.y <= e.c) series = s.series; });
          var it = hwEntryToItem(e.text, 'Tiếng Anh', series);
          if (it) res.week.push(it); else if (e.text.length > 2) res.week.push({ other: e.text });
        });
      }
    });
    if (res.razkids) res.week.push({ razkids: res.razkids }); else if (seenRazkids) res.week.push({ other: 'Razkids' });
    res.links.forEach(function (l) { res.week.push({ link: l }); });
    return res;
  }
  // ---------- Weekly content as PowerPoint (.pptx) ----------
  // Some weeks the cô attaches the slide itself instead of a PDF: a zip of XML. The tables give the same rows as the PDF.
  async function hwUnzip(buf, want) {
    var dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), e = buf.length - 22, out = {}, dec = new TextDecoder();
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('not a zip');
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true);
    for (var k = 0; k < n; k++) {
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
      var name = dec.decode(buf.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      if (!want(name)) continue;
      var ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = buf.subarray(ds, ds + csize);
      if (method === 0) out[name] = dec.decode(raw);
      else if (method === 8) out[name] = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    return out;
  }
  function hwXmlText(x) {
    return x.replace(/<a:br\s*\/>|<\/a:p>/g, '\n').replace(/<a:t>([^<]*)<\/a:t>|<[^>]+>/g, function (_, t) { return t || ''; })
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (_, c) { return String.fromCharCode(+c); }).replace(/&amp;/g, '&');
  }
  // a cell -> { paras:[text], span, rowSpan, merged }
  function hwPptCells(tr) {
    var out = [], re = /<a:tc(\s[^>]*)?(?:\/>|>([\s\S]*?)<\/a:tc>)/g, m;
    while ((m = re.exec(tr))) {
      var at = m[1] || '', body = m[2] || '', paras = [];
      (body.match(/<a:p>[\s\S]*?<\/a:p>/g) || []).forEach(function (pp) { hwXmlText(pp).split('\n').forEach(function (t) { t = t.replace(/\s+/g, ' ').trim(); if (t) paras.push(t); }); });
      var g = /gridSpan="(\d+)"/.exec(at), rs = /rowSpan="(\d+)"/.exec(at);
      out.push({ paras: paras, text: paras.join(' '), span: g ? +g[1] : 1, rowSpan: rs ? +rs[1] : 1, merged: /hMerge="1"|vMerge="1"/.test(at), vMerge: /vMerge="1"/.test(at) });
    }
    return out;
  }
  async function hwParsePptx(buf, year) {
    var files = await hwUnzip(buf, function (n) { return /^ppt\/slides\/slide\d+\.xml$/.test(n); });
    var names = Object.keys(files).sort(function (a, b) { return +/\d+/.exec(a)[0] - +/\d+/.exec(b)[0]; });
    var res = { range: { no: null, from: null }, days: { 1: [], 2: [], 3: [], 4: [], 5: [] }, week: [], hasDays: false, razkids: null, links: [] };
    names.forEach(function (nm, si) {
      var x = files[nm];
      if (!si) {
        var head = (x.replace(/<a:tbl>[\s\S]*?<\/a:tbl>/g, ' ').match(/<p:sp>[\s\S]*?<\/p:sp>/g) || []).map(function (sp) { return hwXmlText(sp).replace(/\s+/g, ' '); }).join(' ');
        res.range = hwRangeText(head, year);
      }
      (x.match(/<a:tbl>[\s\S]*?<\/a:tbl>/g) || []).forEach(function (tbl) {
        var rows = (tbl.match(/<a:tr[\s>][\s\S]*?<\/a:tr>/g) || []).map(hwPptCells); if (!rows.length) return;
        // Razkids / Links box: first column names the row
        rows.forEach(function (r) {
          if (!r.length) return; var k = r[0].text, rest = r.slice(1);
          if (/^Razkids$/i.test(k)) {
            var books = []; rest.forEach(function (c) { c.paras.forEach(function (t) { t = t.replace(/^Name\s*:?\s*/i, '').replace(/^[-–•]\s*/, '').trim(); if (t) books.push(hwRazNorm(t)); }); });
            if (books.length && !res.razkids) res.razkids = books;
          } else if (/^Links?$/i.test(k)) rest.forEach(function (c) { c.paras.forEach(function (t) { var m = /^(.*?)\s*:?\s*(https?:\/\/\S+)/.exec(t); if (m) res.links.push({ label: (m[1].replace(/^\d+\s*\.\s*/, '').replace(/[\s:]+$/, '') || 'Link'), url: m[2] }); }); });
        });
        var hdr = rows[0].map(function (c) { return c.text; }), hwCol = hdr.findIndex(function (t) { return /^Homework$/i.test(t); }); if (hwCol < 0) return;
        var dayCol = hdr.findIndex(function (t) { return /^Day$/i.test(t); }), bookCol = hdr.findIndex(function (t) { return /^Book$/i.test(t); }), conCol = hdr.findIndex(function (t) { return /^Content$/i.test(t); });
        var series = '', day = 0, book = '', bookLeft = 0;
        rows.slice(1).forEach(function (r) {
          var live = r.filter(function (c) { return !c.merged || c.vMerge; }), whole = r.length && r[0].span >= hdr.length;
          if (whole) {          // a section heading across the table: "OXFORD DISCOVER 4", "MOET", "EXTRA ACTIVITIES"
            var t = r[0].text, m;
            if ((m = /^OXFORD DISCOVER\s*(\d)/i.exec(t))) series = 'OD' + m[1]; else if (/^MOET\b/i.test(t)) series = 'MOET'; else if (/ADVANCED GRAMMAR|EXTRA ACTIVITIES|MOCK TEST/i.test(t)) series = '';
            return;
          }
          if (live.length < 2) return;
          if (dayCol >= 0 && r[dayCol]) { if (!r[dayCol].vMerge) { var d = HW_DAYS[(r[dayCol].text || '').toLowerCase().slice(0, 4).replace(/[^a-z]/g, '')] || HW_DAYS[(r[dayCol].text || '').toLowerCase().slice(0, 3)]; if (d) day = d; } }
          if (bookCol >= 0 && r[bookCol]) { if (!r[bookCol].vMerge) { book = r[bookCol].text; bookLeft = r[bookCol].rowSpan; } }
          var own = bookCol >= 0 ? hwSeriesFromBook(book) : series, cell = r[hwCol]; if (!cell) return;
          var ents = []; cell.paras.forEach(function (t) { var b = /^[-–•]\s*/.test(t); t = t.replace(/^[-–•]\s*/, '').trim(); if (!t || /^[-–]$/.test(t)) return; if (!b && ents.length && /^[a-z(]/.test(t)) ents[ents.length - 1] += ' ' + t; else ents.push(t); });
          ents.forEach(function (t) {
            var it = hwEntryToItem(t, bookCol >= 0 ? hwSubjFromBook(book) : 'Tiếng Anh', own);
            if (!it) {
              if (t.replace(/[^\p{L}]/gu, '').length <= 2) return;
              if (/^write each (?:new )?words?\b/i.test(t) && conCol >= 0 && r[conCol]) {        // which words: the Content cell of the same row
                var wl = []; r[conCol].paras.forEach(function (q) { var m = HW_WLAB.exec(q); if (m && m[2]) wl.push((/extra/i.test(m[1]) ? 'Extra words: ' : '') + m[2].replace(/[,.\s]+$/, '')); });
                if (wl.length) t = t.replace(/[.\s]+$/, '') + ': ' + wl.join('; ');
              }
              it = { other: t, series: own || '' };
              if (bookCol < 0 && hwCol > 0 && r[0] && r[0].text && !/^[-–]$/.test(r[0].text)) it.lesson = r[0].text;      // the Lesson cell names it: "MOCK TEST 07" | "Do Mock Test 07 again"
            }
            if (dayCol >= 0 && day) { res.hasDays = true; res.days[day].push(it); } else res.week.push(it);
          });
        });
      });
    });
    if (res.razkids) res.week.push({ razkids: res.razkids });
    res.links.forEach(function (l) { res.week.push({ link: l }); });
    return res;
  }
// HW-PARSE>>
// <<HW-UI
  // ---------- Bài về nhà: data + screen ----------
  var HW_CSS = '' +
    '#kq-ov .kq-hwbar{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:4px 0 12px}' +
    '#kq-ov .kq-hwweek{display:flex;align-items:center;gap:8px;flex-wrap:wrap}' +
    '#kq-ov .kq-hwweek .kq-btn{padding:4px 12px}' +
    '#kq-ov .kq-hwrange{font-weight:800;font-size:16px;font-variant-numeric:tabular-nums;padding:0 4px}' +
    '#kq-ov .kq-hwnote{font-size:13px;color:var(--clay-muted);margin:0 0 10px}' +
    '#kq-ov .kq-hwnote a{color:#6D28D9;font-weight:700}' +
    '#kq-ov .kq-hwcard{background:var(--clay-lavender);border:var(--clay-rim);border-radius:1.5rem;padding:1rem}' +
    '#kq-ov .kq-hwt{table-layout:fixed;width:100%;min-width:735px;font-size:13px}#kq-ov .kq-hwt thead th.kq-hwsubjh{width:104px}#kq-ov .kq-hwt thead th.kq-hwbookh{width:345px}' +
    '#kq-ov .kq-hwt th,#kq-ov .kq-hwt td{vertical-align:middle;border:1px solid rgba(55,65,81,.1);padding:7px 8px}' +
    '#kq-ov .kq-hwt thead th{text-align:center;white-space:nowrap;line-height:1.25;background:var(--clay-well)}' +
    '#kq-ov .kq-hwt thead th small{display:block;font-weight:600;color:var(--clay-muted)}' +
    '#kq-ov .kq-hwt thead th.kq-hwsubjh,#kq-ov .kq-hwt thead th.kq-hwbookh{text-align:left}' +
    '#kq-ov .kq-hwt td{text-align:center;background:rgba(255,255,255,.55)}' +
    '#kq-ov .kq-hwt .kq-hwl{text-align:left;font-weight:700;white-space:normal;word-break:break-word;background:var(--clay-well)}#kq-ov .kq-hwt .kq-hwsubj{text-align:left;vertical-align:top;font-weight:800;background:#E3EEF9;color:#1E3A5F;white-space:normal;word-break:break-word}' +
    '#kq-ov .kq-hwt .kq-hwg th{background:var(--clay-blue);text-align:left;font-weight:800;padding:5px 8px}' +
    '#kq-ov .kq-hwt .kq-hwg.sheet th{background:var(--clay-pink)}#kq-ov .kq-hwt .kq-hwg.wk th{background:var(--clay-sage)}' +
    '#kq-ov .kq-hwt .kq-today{background:#FFF7E0}#kq-ov .kq-hwt thead .kq-today{background:var(--clay-peach)}' +
    '#kq-ov .kq-hwt .kq-v{display:block;font-weight:700;font-variant-numeric:tabular-nums}' +
    '#kq-ov .kq-hwt .kq-vo{display:block;font-size:12px;color:var(--clay-muted);text-align:left;line-height:1.3;white-space:pre-line}' +
    '#kq-ov .kq-hwt .kq-vbk{color:var(--clay-text);margin-top:3px}' +
    '#kq-ov .kq-hwt .kq-hwwk{background:#F1FBF6;text-align:center;font-weight:700}' +
    '#kq-ov .kq-hwt .kq-done{display:flex;justify-content:flex-end;margin:-3px -4px 1px 0;cursor:pointer}#kq-ov .kq-hwt .kq-done input{width:16px;height:16px;margin:0;accent-color:#237347;cursor:pointer}' +
    '#kq-ov .kq-hwt td.kq-isdone{background:#DDF3E4}#kq-ov .kq-hwt td.kq-isdone>:not(.kq-done){opacity:.5;text-decoration:line-through}#kq-ov .kq-hwt .kq-hwwk .kq-done{float:right;margin:0 0 0 6px}#kq-ov .kq-hwitem .kq-done{margin-left:auto;padding-left:6px}#kq-ov .kq-hwitem .kq-done input{width:18px;height:18px;accent-color:#237347}#kq-ov .kq-hwitem.kq-isdone>:not(.kq-done){opacity:.5;text-decoration:line-through}' +
    '#kq-ov .kq-hwt .kq-hwdue{display:inline-block;margin:2px 6px;padding:1px 8px;border-radius:999px;background:#FDE68A;color:#78350F;font-size:12px;font-weight:800}' +
    '#kq-ov .kq-hwi{display:inline-block;font-size:20px;line-height:1;text-decoration:none;padding:2px 3px;border-radius:.5rem}' +
    '#kq-ov .kq-hwi:hover{background:#fff;transform:scale(1.15)}' +
    '#kq-ov .kq-hwlink{color:#6D28D9;font-weight:700;text-decoration:underline}#kq-ov .kq-hwwk .kq-v{font-weight:600}' +
    '#kq-ov.kq-hw .kq-wrap{padding-top:4px}#kq-ov.kq-hw .kq-bar{margin-bottom:4px;row-gap:4px}#kq-ov.kq-hw .kq-hwbar{margin:0 0 4px;row-gap:4px}#kq-ov.kq-hw .kq-hwnote{margin:0 0 4px}#kq-ov.kq-hw .kq-hwblock{margin-top:4px}#kq-ov.kq-hw .kq-hwcard .kq-table-wrap{margin-top:0}' +
    '#kq-ov .kq-hwempty{padding:28px 12px;text-align:center;color:var(--clay-muted)}' +
    '#kq-ov .kq-hwsheetx{font-size:12px;padding:2px 0;color:var(--clay-text);display:block;text-align:left;line-height:1.3}' +
    '#kq-ov .kq-hwdiag{font-size:12.5px;color:var(--clay-muted);text-align:center;margin:-8px 16px 18px;line-height:1.45}' +
    '#kq-ov .kq-hwt .kq-hwall{display:block;font-size:10.5px;font-weight:600;color:#237347}#kq-ov .kq-hwt .kq-hwtag{display:block;font-size:11px;font-weight:800;color:#6D28D9;text-transform:uppercase;letter-spacing:.02em;margin-bottom:1px}#kq-ov .kq-hwt tr.kq-hwfirst>*{border-top:2px solid rgba(55,65,81,.28)}#kq-ov .kq-hwsheet{display:block;font-size:12px;line-height:1.3;text-align:left;color:#6D28D9;font-weight:600;text-decoration:none;padding:2px 0}#kq-ov .kq-hwsheet:hover{text-decoration:underline}#kq-ov .kq-hwt .kq-hwg.oth th{background:var(--clay-peach)}#kq-ov .kq-hwblock h4{margin:8px 0 2px;font-size:12px;color:var(--clay-muted)}' +
    '@media (max-width:600px){#kq-ov .kq-hwt{font-size:11.5px;min-width:0;width:100%}#kq-ov .kq-hwt thead th.kq-hwsubjh{width:12%}#kq-ov .kq-hwt thead th.kq-hwbookh{width:33%}#kq-ov .kq-hwt .kq-hwsubj{font-size:10.5px;padding:5px 3px;overflow-wrap:break-word}#kq-ov .kq-hwt .kq-hwl{overflow-wrap:break-word;word-break:normal}#kq-ov .kq-hwt th,#kq-ov .kq-hwt td{padding:5px 2px;overflow-wrap:anywhere}#kq-ov .kq-hwt .kq-hwl{position:static;white-space:normal;font-size:11px;padding:5px 4px}#kq-ov .kq-hwt thead th{padding:5px 1px;font-size:11px}#kq-ov .kq-hwt thead th small{font-size:9.5px}#kq-ov .kq-hwcard{padding:.5rem}#kq-ov .kq-hwcard .kq-table-wrap{overflow-x:visible}#kq-ov .kq-hwi{font-size:16px;padding:0}#kq-ov .kq-hwrange{font-size:14px}' +
    '#kq-ov .kq-hwblock{margin-top:12px;background:rgba(255,255,255,.55);border-radius:1rem;padding:8px 10px}#kq-ov .kq-hwblock.wk{background:#F1FBF6}#kq-ov .kq-hwblock h3{margin:0 0 6px;font-size:13px}#kq-ov .kq-hwitem{display:flex;gap:8px;font-size:12px;padding:4px 0;border-top:1px solid rgba(55,65,81,.1);align-items:baseline}#kq-ov .kq-hwitem.col{flex-direction:column;gap:2px}#kq-ov .kq-hwitem b{white-space:nowrap}#kq-ov .kq-hwitem.col b{white-space:normal}#kq-ov .kq-hwitem .kq-vo{color:var(--clay-text);white-space:pre-line}#kq-ov .kq-hwval .kq-v{display:block;font-weight:600}}';
  style.textContent += HW_CSS;

  var HW = { sites: [], ann: {}, pdf: {}, names: {}, count: {}, pdfP: {}, kid: null, week: null, stamp: '', busy: false, seq: 0 };
  var PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
  var D = 864e5;
  function dKey(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dMs(k) { var p = k.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function dAdd(k, n) { return dKey(dMs(k) + n * D); }
  function dWday(k) { return new Date(dMs(k)).getUTCDay(); }                       // 0 = Sunday
  function dMonday(k) { var w = dWday(k); return dAdd(k, w === 0 ? -6 : 1 - w); }
  function dFmt(k) { var p = k.split('-'); return p[2] + '/' + p[1]; }
  function dToday() { var n = new Date(); return n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate()); }

  var RE_DAILY = /nh[aậ][nt] x[eé]t (?:h[oọ]c sinh|buổi học) ng[aà]y/i, RE_WEEKLY = /tuần|week/i, RE_WEEKLY_STRICT = /nội dung học tập tuần|weekly (?:lesson )?content/i, RE_WEEKLY_EN = /weekly (?:lesson )?content/i;
  function hwKind(it) { var s = it.announcement_subject || ''; return RE_DAILY.test(s) ? 'daily' : RE_WEEKLY.test(s) ? 'weekly' : 'notice'; }
  // any other notice of the class sits on the day it is dated; one posted on Saturday or Sunday belongs to the coming Monday
  function hwNoticeDay(it) { var d = hwDate(it), w = dWday(d); return w === 6 ? dAdd(d, 2) : w === 0 ? dAdd(d, 1) : d; }
  function hwDate(it) {
    var s = it.announcement_subject || '', c = String(it.create_time || '').slice(0, 10), m, k = null;
    if ((m = /(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(20\d{2})/.exec(s)) || (m = /ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(20\d{2})/i.exec(s))) k = m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]);
    if (!k || !c || Math.abs(dMs(k) - dMs(c)) > 60 * D) return c || k;
    return k;
  }
  function hwWeekOf(it) {     // Monday of the week an announcement belongs to
    if (it._week) return it._week;
    var kind = hwKind(it), d = hwDate(it), m;
    if (kind === 'daily') return (it._week = dMonday(d));
    if (kind === 'notice') return (it._week = dMonday(hwNoticeDay(it)));
    if ((m = /từ\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*đến\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(20\d{2})/i.exec(it.announcement_subject || ''))) {
      var y = +m[5] - (+m[2] > +m[4] ? 1 : 0); return (it._week = dMonday(y + '-' + pad(+m[2]) + '-' + pad(+m[1])));
    }
    var c = String(it.create_time || '').slice(0, 10), w = dWday(c);               // posted Mon-Wed: this week; Thu-Sun: the coming week
    return (it._week = dMonday(w >= 1 && w <= 3 ? c : dAdd(c, 7)));
  }
  // a sheet gets the 📄 link only when its notice carries an attached file; a photo is a sheet of its own (🖼️, shown apart), and a sheet
  // that is only named (handed out in class) stays plain text
  function hwHasFile(it) { return !!(it && it.attachment_file); }
  // the week's content notice: any title with "tuần" / "week" (one class calls it "Luyện tập tại nhà tuần 18"); when a week has several,
  // the one named like "Nội dung học tập tuần" / "Weekly Lesson Content" wins, else the latest
  function hwPickWeekly(list) {
    var w = list.filter(function (it) { return hwKind(it) === 'weekly'; }).sort(function (a, b) { return String(b.create_time).localeCompare(String(a.create_time)); });
    // "Nội dung học tập tuần" / "Weekly Lesson Content" first, then the one with the weekly file ("Kế hoạch học tập … tuần 20"
    // carries the PDF, "Luyện tập tại nhà tuần 19" only links), then the latest
    return w.filter(function (it) { return RE_WEEKLY_STRICT.test(it.announcement_subject || ''); })[0] || w.filter(hwHasFile)[0] || w[0] || null;
  }
  function hwSite(site) { return HW.ann[site] || (HW.ann[site] = { items: [], page: 0, done: false }); }
  // the list of announcements is read with the query id its own page uses; the id known from other accounts is the fallback
  async function hwQids(site) {
    var a = hwSite(site); if (a.qids) return a.qids;
    var ids = [];
    try {
      var h = await fetch('/' + site + '/appstart/site_worker_student_announcement', { credentials: 'same-origin' }).then(function (r) { return r.text(); });
      var m = /data_query_id(?:"|&quot;):(?:"|&quot;)([a-z0-9]{8,})/.exec(h); if (m) ids.push(m[1]);
    } catch (e) {}
    if (ids.indexOf('3cnvtmo3iloo') < 0) ids.push('3cnvtmo3iloo');
    return (a.qids = ids);
  }
  async function hwPage(site, qid, page) {
    var r = await post('/' + site + '/appstart/site_worker_student_announcement/Model', { filter_name: '', filter_data: '', filter_text: '', id: null, ohke_prefix: null, master_object_class_name: null, master_object_class_code: null, ':field_subform_id': null, data_query_id: qid, ':master_readonly': null, master_key: null, father_master_key: null, params: [], page: page }, true);       // aschool counts list pages from 0
    return entities(r.j && r.j.data && r.j.data.body ? r.j.data.body : r.t);
  }
  async function hwFetch(site, pages) {
    var a = hwSite(site), qids = await hwQids(site);
    while (!a.done && a.page < pages) {
      var ents = [];
      if (a.page === 0 && !a.qid) {          // first page: use the first query id that returns announcements
        for (var q = 0; q < qids.length && !ents.length; q++) { try { ents = await hwPage(site, qids[q], 0); } catch (e) { ents = []; } if (ents.length) a.qid = qids[q]; }
        a.tried = qids.length;
      } else ents = await hwPage(site, a.qid || qids[0], a.page);
      a.page++; a.items = a.items.concat(ents); if (ents.length < 20) a.done = true;
    }
  }
  function hwOldest(site) { var a = hwSite(site), ks = a.items.map(function (it) { return hwKind(it) ? hwWeekOf(it) : null; }).filter(Boolean).sort(); return ks[0] || null; }
  async function hwEnsureWeek(site, monday) {        // load older pages until the week is covered
    var a = hwSite(site), guard = 0;
    while (!a.done && guard++ < 40) { var o = hwOldest(site); if (o && o <= monday) break; await hwFetch(site, a.page + 1); }
  }
  function hwWeeks(site) { var o = {}; hwSite(site).items.forEach(function (it) { if (hwKind(it)) o[hwWeekOf(it)] = 1; }); return Object.keys(o).sort(); }
  function hwDefaultWeek(site) { return dMonday(dToday()); }      // always the current calendar week (it shows an empty note if nothing is posted yet)
  function hwLink(site, id) { return '/' + site + '/appstart/site_worker_student_announcement/Viewer/' + id; }

  // pdf.js is loaded from the CDN only when a weekly file has to be read
  var pdfLibP = null;
  function hwPdfLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    return pdfLibP || (pdfLibP = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = PDFJS;
      s.onload = function () {
        fetch(PDFJS_WORKER).then(function (r) { return r.text(); }).then(function (code) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([code], { type: 'application/javascript' })); res(window.pdfjsLib);
        }).catch(rej);
      };
      s.onerror = function () { pdfLibP = null; rej(new Error('Không tải được thư viện đọc PDF.')); };
      document.head.appendChild(s);
    }));
  }
  function hwLoadPdf(site, it) {       // one download per file, even when the week is opened again while it is still loading
    var key = site + ':' + it.id;
    if (HW.pdf[key] && HW.pdf[key].state !== 'loading') return Promise.resolve(HW.pdf[key]);
    return HW.pdfP[key] || (HW.pdfP[key] = hwLoadPdf1(site, it, key));
  }
  async function hwLoadPdf1(site, it, key) {
    HW.pdf[key] = { state: 'loading' };
    try {
      if (!it.attachment_file) throw new Error('no file');
      var page = await fetch(hwLink(site, it.id), { credentials: 'same-origin' }).then(function (r) { return r.text(); });
      var m = /https:\/\/id\.aschool\.edu\.vn\/\d+\/appstart\/reader\/[^"'\s]+\/cso:8:\d+/.exec(page); if (!m) throw new Error('no link');
      var resp = await fetch(m[0], { credentials: 'same-origin' }), ct = resp.headers.get('content-type') || '', yr = +hwDate(it).slice(0, 4), data;
      if (/presentationml/i.test(ct) || /\.pptx\b/i.test(resp.headers.get('content-disposition') || '')) data = await hwParsePptx(new Uint8Array(await resp.arrayBuffer()), yr);      // the slide itself, not a PDF
      else if (/pdf/i.test(ct)) data = await hwParsePdf(await hwPdfLib(), new Uint8Array(await resp.arrayBuffer()), yr);
      else throw new Error('not pdf');
      data.state = 'ok'; HW.pdf[key] = data;
      if (data.range && data.range.from) { var mon = dMonday(data.range.from); if (mon !== hwWeekOf(it)) it._week = mon; }   // the file knows its own week
    } catch (e) { HW.pdf[key] = { state: 'error' }; }
    return HW.pdf[key];
  }
  // When a weekend task is handed in: "mang nộp … vào thứ Hai tuần tới", "để thứ 2 nộp", "Thứ 4 tuần sau, cô sẽ thu chấm"
  // -> 0..4 (Monday..Friday of the week the weekly notice is for), else null
  var HW_DOW = { '2': 0, hai: 0, '3': 1, ba: 1, '4': 2, 'tư': 2, '5': 3, 'năm': 3, '6': 4, 'sáu': 4 };
  function hwDue(t) {
    var D = 'thứ\\s*(2|3|4|5|6|hai|ba|tư|năm|sáu)(?![\\p{L}\\d])';
    var m = new RegExp(D + '[^.\\n]{0,40}?(?:nộp|thu)|(?:nộp|thu)[^.\\n]{0,40}?' + D, 'iu').exec(t || '');
    if (!m) return null; var k = (m[1] || m[2]).toLowerCase(); return k in HW_DOW ? HW_DOW[k] : null;
  }
  function hwWeeklyText(html) {      // "Nhiệm vụ cuối tuần": the lines that start with "Con ..." are the week's tasks
    var t = hwText(html), a = /Nhiệm vụ cuối tuần\s*:?/i.exec(t); if (!a) return [];
    var rest = t.slice(a.index + a[0].length), e = /(?:^|\n)[^\n]*Cô đính kèm/i.exec(rest); if (e) rest = rest.slice(0, e.index);
    var out = [], lines = rest.split('\n');
    // since Week 18 every task is a numbered heading ("2. Story Fun 2 – Unit 2") and the lines under it only explain it
    var HEAD = /^\d{1,2}\s*[.)]\s+(\S.{1,90})$/, heads = [];
    lines.forEach(function (l, i) { var m = HEAD.exec(l.trim()); if (m && !/https?:\/\//.test(l)) heads.push({ i: i, t: m[1].replace(/[\s:.]+$/, '') }); });
    if (heads.length >= 2) {
      heads.forEach(function (h, k) {
        var body = lines.slice(h.i + 1, k + 1 < heads.length ? heads[k + 1].i : lines.length).join(' '), m;
        if (/raz-?\s*kids/i.test(h.t)) return out.push({ other: 'Razkids' });
        if (/live\s*work\s*sheets?|bài tập bổ trợ online|\blinks?\b/i.test(h.t)) { if ((m = /(\d+)\s*link/i.exec(body))) out.push({ other: m[1] + ' link luyện online (cô gửi trong thông báo)' }); return; }
        if (/weekend\s*work\s*sheet|phiếu cuối tuần/i.test(h.t)) return out.push({ sheet: h.t, due: hwDue(body) });
        // a heading that names no part (pages, unit, lesson), such as "Oxford Discover 1 - Workbook" or "File tài liệu", only
        // introduces the teacher's remarks on how the class is doing: it is not a task of the week
        if (hwStory(h.t) || /(?:^|[^\p{L}])(?:p\.?|pages?|trang|unit|lesson|bài|tiết)\s*\d/iu.test(h.t)) out.push({ other: h.t, due: hwDue(body) });
      });
      return out.slice(0, 8);
    }
    lines.forEach(function (l) {
      l = l.replace(/^[\s\-–•+*]+/, '').trim(); if (!/^Con\s/i.test(l) || /https?:\/\//.test(l)) return;
      var m;
      if (/razkids/i.test(l)) return out.push({ other: 'Razkids' });
      if ((m = /(\d+)\s*link/i.exec(l))) return out.push({ other: m[1] + ' link luyện online (cô gửi trong thông báo)' });
      var due = hwDue(l);
      if ((m = /phiếu[^.,;]*?\d+/i.exec(l))) return out.push({ sheet: m[0].charAt(0).toUpperCase() + m[0].slice(1), due: due });
      l = l.replace(/^Con\s+(?:bắt đầu\s+)?(?:hoàn thành|làm tiếp|làm|đọc|ôn)\s+/i, '').split(/\.\s|\s\(|\s(?:và|để)\s/)[0].replace(/[.\s]+$/, '');
      if (l) out.push({ other: l, due: due });
    });
    return out.slice(0, 8);
  }
  // Story Fun 1 / 2 / 3 supplementary readers: the cô shared one Drive folder per book (book, audio and answer key)
  var HW_STORYFUN = { 1: 'https://drive.google.com/drive/folders/1QPJDOK52mZrCsuuirsjGcYtjnAgfpe4U?usp=sharing', 2: 'https://drive.google.com/drive/folders/19nNZPmYhbBRhqK5_0pT9ARgMldrXIGI0?usp=sharing', 3: 'https://drive.google.com/drive/folders/1eJ_8TTtA2tLVQ-wEMHbhnhSkiIlVx864?usp=sharing' };
  function hwStory(text) { var m = /story\s*fun\s*([123])/i.exec(text || ''); return m ? { n: m[1], url: HW_STORYFUN[m[1]] } : null; }
  function hwLinks(html) {            // every link of an announcement with the words written in front of it
    // the address written on the page is what the cô means; the hidden href is sometimes a leftover from last week's copy
    var h = String(html || '').replace(/<a\s[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, function (_, u, inner) {
      var shown = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim();
      return '\u0001' + (/^https?:\/\/\S+$/i.test(shown) ? shown : u.replace(/&amp;/g, '&')) + '\u0002';
    }), out = [], seen = {}, sec = '', SEC = /(?:^|[^\p{L}\p{N}])[A-HĐ]\s*[.)]\s+([^\n:\u0001]{3,70})/gu;
    hwText(h).split('\n').forEach(function (l) {
      var s1; SEC.lastIndex = 0; while ((s1 = SEC.exec(l.split('\u0001')[0]))) sec = s1[1].replace(/[\s.:\-–]+$/, '').trim();
      var m = /^(.*?)\u0001([^\u0002]+)\u0002/.exec(l); if (!m || seen[m[2]] || !/^https?:/i.test(m[2])) return; seen[m[2]] = 1;
      var lab = m[1].replace(/[\s:\-–]+$/, '').replace(/^[\s\-–•+*]+/, '').replace(/^\d+\s*\.\s*/, '').trim(), n = /^link\s*(\d*)$/i.exec(lab);
      if ((!lab || n) && sec) lab = sec + (n && n[1] ? ' (' + n[1] + ')' : '');        // "Link 1:" under "A. Ôn tập Phonics – Long u"
      out.push({ label: lab || 'Link', url: m[2] });
    });
    return out;
  }
  // Raz-Kids readers shared by the cô as one Drive folder per level (file names are the title without spaces). A level folder may keep
  // its books in subfolders (Level F > Fiction): the index of a level holds the files of the level folder first, then those of its subfolders
  var HW_RAZ_FOLDERS = {"Aa":"1rtGR63FIz4eNcyryj7Ml5ytXbSiyUAPf","A":"1r7gGx-X9H1ZRME6aRg_yZfLPmVo69ypV","B":"1UtP5C8SX0L-J9kzzPfrXVzHNIGRC2INa","C":"1LV9a6avH0bFOIKeldOy6VIVrxFX3FpMp","D":"1TqylsA4oXD0rZIggIVCG8e6xglTqte6f","E":"1Sx256Q34OknSjrmHDHuHA3MfN_laGmqe","F":"120oYFVSrxQkVX4R7GrOHTYtoOX3Iv5Iz","G":"1u6g9POog9sZySB9l0eOW_5w-ucnF_ajl","H":"1Hsw_QXYIAUFbMur_pb2SpinYWnpdiItS","I":"1EBV6W9SORiqRXzhvpm1HLNTyB0CXNa5q","J":"1cHLoYVFGF4seWOtyX-g-hmNskld0yW4A","K":"1IF2_878q7uIEHQBeV0xU9vgJBQ8pqe64","L":"1JyGTUn_70jTxikC9eg4Cj6ulei6Swz6K","M":"1SFcWqDymkPDO7nqOYhJw19xeks8lh8ow","N":"1xmuvClPPUcZhj18aoKEo5QKFQmysKffd","O":"1-DqdHsYLyzVmPJeRh3_k6ZPRQLFh_WpC","P":"1rVNLPGHrT6BNtyHzj88kbayJmX8W0E1p","Q":"1MiPGRhBhlxDeYKiKSyufGwNu3vukvLI4","R":"1sm636rt7y9hT-T_siV7IYjON7zYn3Rmh","S":"1E3EkyA8v2xmDuZC8oR2A9kK2KUE1Xxma","T":"1IGiDFSBj_cDh-zHC4s8pdeeDjHiQ8DHA","U":"1Qj9IrLXz2_2X928uA4A1p1qOPvsMpYD4","V":"1N-gc9uF9RprYLgyN9brjSlii0Qk_2En2","W":"16dxTTFZmK5q75_rTqEV3eBgdc1V2o9J6","X":"1-YpgvP8NsyC-6VZ7ETQ3QbrZYI4WmaHi","Y":"1jf0t2rDruOdB08_abtfPdYcKZwhKhxBY","Z":"15ZepGPavlJQt4OtbxzGZ1_7f3RYG7sHn"};
    var HW_RAZ = {F:"whyexercise:1iSKs32ppgFzyRDTo4S-dPnNL5hC37YkA,whatsinthatshell:19fiLncqbtdNW-rTWWDK8c1HYxqaAqiXT,whitehousepets:1Sgdec1ZTepMU4XjmjR0ya0WmjAgwdt57,tunnels:12quEixPCRGl_7zt6qBMbiYmDdX5BhR77,trucking:10liZYY3hZ15JmQjG-xhaP1da6tv-u4hB,tastethis:1_M4ByA65DE1TjOavQS4DDD5QCAYRYfRZ,sunflowerhut:1v3Brjr05k_HBYDh3kVm0RSZ7CLT8HWe_,somebirdsgo:1o5ejlYeEggDH5PAc5TwnHHG2BQTInDzD,smartcrows:1J6zNhwdSM-KL5pkXCUt5qrQOiDo1cCvL,sleds:12mbyaDRMp6r_fibR-wS3rr4MconO_Xf0,seashells:1bqCD2E1TouFOOKxeJGDPFTLkJqycBR-k,rockclimbing:1QneKhz_LziqnYLIVu1fMjlVeX6WeLXNP,ramadanishere:15_pD5tF2lH9TYSTyXvG28uGWmX51LLwE,pinatasarefun:1n4n-CrM7kZ90rAnHWRn3jdN4n_JltpGd,onmoon:1N3SnA8clImlATM60fcR6TTbQk_jn-Iyd,nightanimals:1rgfwwXEENue5uKEPX6R53B9enRWNbOVw,needsandwants:1hmHP7odrjkfxXaZKPeDHVwgTxxmjxS9C,motorcycles:1FU3UZ-8p2XRYrjl9LH6gi2xmcl9id_RO,manyroads:1VZcbHWbVeeAtLOpaxwcuT0aTaR2qaTUS,lookatfossils:1hzzioz8r8Y-Qh7k0nAEh1408O4Fij3BL,chinesegarden:1M4Y44-u_u1nFprOKBa44mdxInwgYbahC,iamgymnast:1a1uYDqP9eX18G4HbX0FrrddNr6jZDVu8,snowperson:1xYdQAqAjrNlk7WKsaMtfkc50ogfQgp7r,howdotheymove:1q14rcDpUUMYU4GhbzA-Z_HsaA9WnJFWo,hibernation:1Gi7TIg7nCVxRnPBN-BgoyE9oDrUvMr8B,hatchingeggs:1KVsvyiSbV6Excuon1hcf-fIcoXk-i7LX,glassblowing:1g85HT9z9SSYUX5xxHpe7DE9sjoqdvL4H,gaggleherdandpod:1t5vJ3KA6P_PfNhT-NgbU1Do-QkvMqQHM,foodchain:1XsfeA8Txe8YhYObFuMp9cIbAAoLTxkf2,followingdirections:1qOEGn2SeZbk3DViUs-M2ixKLhkXreUJR,fishingwgpa:1bgJP9dVQCw-LVnZOkfhhGB4WSzqLhP9U,firefighters:1qf_ZBwyhRPBU3VvmPvEABIb8AezZQ7c4,electionday:1mRD3xiNM49-sW6-FmKYYABLXC8OyCQHk,doesitsink:1bwEkpMzxfRKK-8E3XlP0M--hOSLNf0iB,communitywork:1T96QVOiuecLfYpJb_y1-uBiCZnfSFPxv,clownface:1iMyIEPeBDN32HgF_mWzYyq_D7_zVFXL-,colorwheelcolors:15mY3GO7Bpa0KUfS7gLfyfyw4f0TKKaaf,seasons:1bdt6y_kOdIBIyzSqwlca4iBF_yUutrcO,cascarones:1vlEO2SBq42Zkf9BWDHgAprnZeBsPrSTC,bestoffriends:1zWvI00CGZPIs3yguYuX4QU_W_55MfFGs,baldeagle:1buKjRg4Gha2vIsOkei9DT3e-A_aWuLhx,batterypower:1lM-r08jWDAzymrTRRuyHQWcU7XIByvjc,atwateringhole:1_aBXywVMN5kU9fpwrw1O7DMzhQSZgG2H,atmovies:1aeLR5c60Wq0dfQYCrm15phh-pn1LGO1k,atairport:1rrAtIee0wZC2VSCqptb14ZlddMRrNAd-,areyoufromindia:1ThnavxCh0z5W1EXDaqD3Vu3IsPQ1zuwk,areyoufrombrazil:1CCHaxk4I_1rf0ZQH1VA8-zUKs_KP371H,animaldads:1hZrUvAv8z0gNBNfWaGahZ5ErWPmlpiCo,zotshelpsout:1voYAuRzVxr0KH7SBWCweg34s27tnN7Mu,whoneedsrain:1bWOLDXE6UZ8ig7FuvS2XET-KAs7iLIR4,whereiscub:1ZvPe91HruNcPlU3mSywxGAjB0o5oQ9xS,doyoga:198-0iARQI_qzfkmQgWPvkgFHf4rHLsAR,usinglessenergy:15sKfC6tLPaq64fyFIDY9c7Arq3ZYwc66,twomeoneyou:1KhMgMiIhpCURq1cz4RLQ4s55zuySmoVv,tortoiseandhare:1oATocaUXHspF53YCMCXNf-Sr0ZH75DF9,threelittlepigs:1Vyf1pc7NCrmym9LwjeZqDq-Ou0K7CQX8,thankyoueveryone:1-533sOxo3t-_ZIDY9C9eZ54q-qkcajqq,superzero:17QGzs55aof_sZdniB31EQy47qB3quBqm,superthrift:1sLO6rTqu2A5P-2LJSTTLGglICh5Ai1mS,stopitzots:11F9RlieLW_AGlYzGekha0L0aht8pVW5g,stellastoryteller:1UT-QNKXTTyZxmpLcKwy601bhYrKsMkfD,thesnowstorm:1cFRRgeR7mUaHu2RxwkkfJxaP0axgGjyL,sirsuffix:12EFeSIAIsXQwm_kgcALZRaEtF5clAV_r,scaredycrow:1L8Q6kuVeObHdLg0Ah874znwohl7F79IZ,princessprefix:15zmdQ9y5zaGAsuAt4R8xEIirBytI1Cso,apetforjupe:1CIm1LeyrrhR27mR1AldQ5GN1nFKGFTLs,ourclassflag:1Af2emoe366cI2Nfeu97lLaD1-Ew5heoV,ourcampingtrip:1URATZgOtgyTyBBY9Lq5GaiUaBDUKEILb,mothersday:1ARlxSSZrWZ3vbjEGDys3P-6oTXJal5Bq,readingbuddies:18mlkBlaTf_WZ9jmssxD3cddnz4m1P5fE,lousflu:1lfZVG-T-nqKfqmaupS1BfpZRL6BpG0bK,lastpieceofcake:1aMm2lWDbd17oVW7H8HPThkE4PfC5N6fG,joshglasses:1FA2G7oGspsw7MIxlp-VSwTqeTG6tHGHH,jobsjames:1xU_I3mzseM6X_8rGgCWkuFU-AngPDU45,ineedsnowday:1nxbCeCMPdwVFDxBzO5GWZLqPIdhzBveJ,theweather:16I0XrEYw8Uwa_FJ9UuRxqf77pviNg3l3,hideandseek:1Sna943ICMSxF9W2TSGVXmEnCJ7XUPBn1,giantturnip:1Sxt6pybuT0jWKZxNsr_wGve9yYeA4Nw2,friendsinstars:1CVFXZ-70ZGA-F9wWjIfvCNOLKvXaXRT1,fourfriends:1RwSsYgQZuV0Y2CLALzCK-1vw3tHkPYST,followingmap:1S8G2y3amMBHyxyMGLhlnobuAzck59ZV2,flashlightshadowshow:1ATher7rb1RJ-FihivUWgNz9yU-RtkU76,fishtankfun:1lDaQSmdb9FSh6eYcaXcWbjYdc4tm-Bwd,farmfriends:19IBuxFU71tmIZ6MPNLRY-Qb9EGZibw7v,eatlikepig:1F_ULHs1LKIfoK6E97l6z1DKQMRG_G63e,doubleit:1lRB15pVs4JwaTE28TlZzR1pAQ7veCRU2,cleaningmyroom:1d1j4CNQoG2t1vnreF7Us-UmZ7jOb7NWW,bakesale:1RfjTD0ub4IMA9_1zOkqPlb6ew9zLUqly,areyouokay:1vx23-MeJxh6cbbjC6I5KP_g5ZdqHq5su",C:"abbyandzots:1EFayoQnIlgFFEC-IC5Q1xqyhgvefJ-uV,airplanes:19ea4nU0pj6weUhHywaYTgZANwJRJSjVp,allaboutearthworms:1nUrk0wEKMjVw8iqDdYdyWrY6vCzHoxGP,allaboutpenguins:1VGHfiRYrAD1Rxyx5Uq9_M0e7bjvXdo0W,allaboutspiders:1-gsM9AreO9uOTQ0txe7FToQBGJAIOdqP,allieandollie:1ShO72gntw5RsZGt4585Gn5PXtWRJCzpn,animalsofcanada:1Wo25Hx4n0DhZHeQ37dPd5U5xH5EIEag8,animalsthatsting:1Qw6SEKTLJjewXXRzElIZRNnofsT9-LSG,appletree:1m65tPTB54txIVAHVJ9OQ3icmdZTyHoJ9,areallpeople:1ivoHg2U5v6S56d6sMX0PVZld5DTyvw00,birthdayparty:1qHk1vvy8EL9VBuG6m7eF7Mg7kQx3HqGB,box:1x6WFweAlerPv4V2W9ycqWchugM3DVQfU,buildingroad:1X-yUxr6EThUsK29axmp8Njzxrq-g4Ahm,buildworld:1pxQcjobSBkbmHACrq-FQ_8NHkgHhd5fF,busyatschool:1RZKN-TlpXwFAmyja29ZrNUVaON8Nm0-q,buy:1_wh4zhrr8C0siLFEH525YrTLQTVM5jX3,cityshapes:1f15Pi-BkklRe0eopg9YelTDyG7h5HsJI,differentkindsofsharks:1jxweaQSEyz9n-2OCmNQAW4CSFyEJZvMz,easteregghunt:1CiKQSuQU2Yhkd0Yuk_53J3wHTiCmdUbI,elephantcarwash:1MZRpJPq7WlfM_J0-w3dy1nUxuK6QaO3z,fall:1SJfBWZVk49CKgk_1WjXXKj_l8-UCh0JF,fallfun:1Ocwc1q4p-dariaIUBNBExW_NYqr5w2-E,feelings:1qebzIriIH7OErekq7wiKyfZWmcgFDHlR,festivaloflights:1Qs2Dx7i0KyGlJ1qJhEHnRcvaXxKOBK-E,getin:1j7NZukxQf-X06JebDr_jhC3QKBxJF-ST,goawaylily:1UGT9fviDkU9Y-uNNBn3-nt96hYiqhK4a,goingaway:1EhaTyU4IqG6b6afdOzwZ6_msvNvnxp47,howfrogsgrow:1mnqHtvYxIuy3shSI6CPUqZUYSP1a0qKA,howmany:1ipyfoY0uNvNBgmRgrxBqHzMmW9dwhpOc,howmanywheels:1rzcbynVqDlmsdqLnzHNBelayTf8cLlo2,icanbe:1iMgWBPHdPEpp5YAAGww2Bw1ZEB26qTwy,ice:13oNUe911smuuEeZpG_Rbi1ghEKmAu9fc,ilookedevery:1aewpOvpfqeTNFgLUPjnzoJRFOn2vC6DX,iwanttobecat:1yo5N4Td53aOS53cIffBPQHcZTLAK-q4z,iwonder:1-z6x1vyFMwDLI2XfE5645vIDQYSx6rob,iwont:1G4J20Z3Cft1qy0OPkgfl2-kbxJqERK7O,jackandlilysfavoritefood:1Ic5dH9CUmvYCWCQAS9zMxQZA-BmE45rm,learningaboutpast:1JS1pr7mlH_V1wjdOLplMOcOV3BK97vs9,learntoswim:1_9jp7x-uFY2Oe1IsOFFz0BTyphTdlAPO,lucydidit:1qv0T-mPt6HJiXmINSGs7kT2VAtjSpGo0,machinesathome:18yO2Tkj7fZ9zB9ddt240XR8iiY9S9xuI,makegoodchoices:1vtYVOzD6RA4SEh3l5jZ4oTsGchiRLLXY,makingmusic:1lg9OR7JdxP2eMFO5-MEhCmN92cjWbP8Y,makingsalsa:19qKtjdh8lD7InEbT6ZUBcGK3cwCfqazh,manykindsofdinosaurs:1AkF4Pxvnp5zqLJJOtLQEzBtdlPTSA6PD,mashpotatoes:1W4jW15UuEZj4h9MEgEa7GtSHc34J3pXj,momsdosomuch:1dpSABAHD1GLztozXpYFcJZkMLpG_gaX7,mongoandcutie:1W-7mTlROnXG644RtrP-fmtm9a4rLRPfb,moon:1cROl33a3BVx_3yv4cjEVV2oVDHP7RjSA,morebabyanimals:1NtStC_0wACdnrHU7XN5s90kTjAMAYSLH,myclothesaretoosmall:1yFbreJEQc82wIc1kqA39ij0HTyWFm1v-,myteacher:1AyRQ_IPWz9SbYJMD3YS2K5ndTnWUSsWl,mytreehouse:1gZLUfD8yK3SuIc9bBf94gLXvVP1uw_7k,newagain:1XieS1XhJzzwdDjBpBb0ygynW_bnbv4aZ,onestubbonhorse:1-r1lQfpa96JiGnlIcnlgTZdi3tyFvVHN,openclose:1fKC-36kcHVXlblAqk4T668Y5rX0DnV84,pickme:1RNd8K810HZun55eJF80WA3_SzFC-oxs7,placecalledhome:1KCgk3fQ0uq_noKE5Kx_b9pA3Sh-oCnES,quietorloud:1oCcdb3KYfbIX6NPJ7hAZOgbUaD5JXZ6A,roadtrip:1X9cQjPg_v-0l-8n6ucd44wYOMKWbYcU3,rocks:1iYvh8Oo828wYXFEuAcH14QOQlSFbFgMd,shadows:1X0jnbWkm6ByZZkkKZqL0nB43jU9GG1pT,shermansureisshy:1vxDxCWAdGjkHpWc2b4jAVOpqf8mvq1l7,snowfalls:1b5gDW02pnt49A5fHwXDGdHm7ooXIRUnK,space:15LPVBrVlcvxna2yA2b9L_05y-C5BKJub,spiralsspiralseverywhere:1oC2D5ElZZhkcPUEbN2ZVeiYN6HCtzelN,springcleaning:1J2eY7aqZxli8NRbQoSRdqjQJk_nnAz2j,strangeanimals:1ubEswUlpIeXHrFI4mv8azqaCPjy5m7y0,takebite:10-Dn-1AAD8maFpcQMitMGH7DsChFirfr,takingturns:1J_C7MTv5H2Q0e8GbTydqDRyXk6WCA3t9,teethbrushingfun:1C0IN8YWqLVSSYS9QZPqV-JxtUvpsPYzx,thatsfruit:13j6l1iBlnJ38ZIgBnT2ymjkacshn2TSA,thenandnow:1avPQMPsVJEh7b-KlMGGgHNlx3K2ynwaA,thereismouseinhouse:1vU78bSo0OjwT7ayG9M_2ie1uVSeUMgpZ,toohot:1sFFrs2lORID3qAVvnJwhFqGhVgdvN80v,tools:1rgZn2sm2DxSXF3ZKFs6zG6U6VGdRxTYc,washyourhands:1_ms7P0xkk_0QlsHYalQVPQd53rNOdRM4,waterfight:1lOPFuVQ7V3WS-N0MGMzln_nq5Kv2S-FA,wecount:1OvoJjHr7XG9SrVUoPByScJp4uKtZz_Tc,wemakesnowman:1HmTxzF_nG0AOG7O3nkNll72reXRvM7vG,whatanieat:1plVFEzaaIl9Ukxq8XoJCObOmwDU3mlhx,whatatzoo:18f9OqNTjyN0nKvvv_wW4B1_NcWy7butP,whatcandraw:1EaUdfnsGY2M19M_1GCI3fYIdHOaC5OWd,whatcanibe:1BxiCddbvf4-Zrv_FV4sPYTQJy0VTZ2cY,whatdoeswindmove:12GFoR-4jcsSbvUWYVEkbLiGd183G8Dy7,whatdoiwear:16uUCmeCVQjVs3kBz9W86TZk68OKs72MW,whatiwant:1YTkE6KWqhzphFaFHNEaYLH2MR41g6M1c,whatsbreakfast:17GDaxz00pcOobUnPBaaO45yXwLGRzb4L,whatseasonisit:1ampvU1HFEJ0NhOtT8r_skS8r7frkIqar,whatsmyjob:1bnv_1ckKpp8gbXvewU5ZshDv2n6IxLfs,whennight:1Ljv8hkMh1B1d5nCzkeLFKzNUWzOkTfOB,whostolenorthpole:1dy8y0qWvzdB5N9YDWni_XaVGIR96xwMo,whowhowho:1xLWZqjQCT60M3END8NR95EjCmD36tQFv,winterhats:1yP3hPHBGP4qzB8-ZahQf7nD4-cf0snYv,woodsybandjam:1bgcZM8-mSo2s5S17sn-9MCZEHWMEbR7J,yummy:1YIUfxTmabIcJNItYp2yeVzOGVMFHIG1i",D:"allaboutfoxes:1Hoe66HUeRj17wv-cAQ0Lf8IpCr6ux2t3,amazingplacestowork:1Lzp8fwb5GOxt9GGA3Hw4PBAlkI2rwCv4,animalcostumes:1T76Kl0a7HKGZ474MjsBCP_-cpZQ8YvL6,animalhorns:16c0C8NgGZQPnFqQMJgHrcO9n5eVDqyjv,animaltongues:13ZchPEBMj6ZuJi04J2z5G18zoX1upmkw,atfallfair:1Gt_JHM9a7tKAGm84v3t7bxkhgjPoHfYo,atlibrary:1egx-9li4MKgTI_a2Nu3jpseAA3lNTLGA,backyardcamping:15czJKI7Dl9qD_HYkJGJF5_3HTghcmQVo,batsdayandnight:1H5TAy5Tz5pW64fa0XPakT2vGUDGoKM34,becauseyourecycle:1Q_5nya-xpR95ul4MdMOLB1Y1J_FoRJnE,beesfeedme:1ASov5ja6JHTVXitTJqjn_m6_6V5SgJ-z,bestfriendsqandu:1YQ6JwpzC5OWyPGijWExtj2HZBN7xdO7E,bubbles:1a38w2pTOHcefaGq89QygKb2qtNAAa6Zw,caretakers:1_x6_hb-QYNmM0bRDVo6ByhvRSWiVfoyQ,clouds:1UDnLjdgewtcegSTUO86vikGuZeOzvv0f,commhelpers:1WczQWb87CCToX0oXoMt-XFYR4eH-pzAb,countryplaces:1Kzu33vYgEAq299tFkiWI0lu0zefyZfrF,cranberries:1LJLf2hWxHpsqnDDQqSTOsW8qn6QPrppo,daydad:1Q-VHCgb7NKjBPMDSugu5OBs73l9Ld24Z,dollarsandcents:17PnUSHm9mCJDpAJDsyb1K05YhRqthsBk,donoteatthat:1muxpcrTt26GTXvwhtAgyuSee_dM8-t7a,fog:1IiIIH-MjYPTkAAcLF7RkEijh5PZ-nVoV,frogishungry:1T8T5_ZsfPiI5xbtOUURuO1ZMTzTtkyQj,futureflowers:1aQWaIT6yD3brUvUoxcghR1XGMJMhCTSk,getaround:13xCiF5-CZmUoHrxhmEURuT87AUmXDtGy,giveaway:1f8RCJL8NNDzq7gkXQk7gLFmBNaxvb8LD,givethemback:1TpxJIC369RnUYpII2j51r9vpp1k_j5aQ,greaterthan:1bDsqGEOO7fkWMkzgok7jwHDc87dmBNJX,growveggrow:1OfmKnBlcYxGk341_v2Y71UJmPNmCRTGO,hobbies:1wZrfE2WfgQQ7fWRYntYP3vfVtfpY8gEK,howdoswim:152nlA9nlqQ7s-OxAI7EZ6J3GchIgaIju,icount100:1UPWiQA9R4lhs56SAzxATDIL3VjlugIV4,ididnotgiveup:1NE32OrHfRu4_9naOj_7TPRrLsbiW3lUQ,ihide:193LTB_nlRNrjZOpjEslO0_CUCieDb8PX,ilikemyhair:1s1YhEmXmtAbrHc3Ru7yY2OpxCnOfg6dO,imaginebeach:1_m_3uczzl-oNFYJvrW82GCby8KNPAQrU,ineederaser:171X6AM6TfgayCCMjNKMvkNKobs84eYEd,insectwings:1CuBim5CSNzYXYyu2t8X66hIkr4WjT32Y,justtrim:1haa2Ks2i0PYW_9jBWeNuRKm2XilIAuma,katieandkatie:1vQKhbvfY3AqOv3nALKyrXJ1mZJRTELF1,lessthan:1OYwLF6KU4nU0twoUWDEymr73zKdXnjT-,letsmakebirdfeeder:13OX3KSeNNHbMnvs383MKFZKU-p8Bh1oJ,lilythecat:1if7wowMZlTV6Ctz-jrehbWlqIPIEXO75,littleloon:1Gm2SGdFy_p_XJOKgfsbyQNV_XBWiPSJQ,mariashalloween:1tPmggUl2WSwnPgfcGwFKQCN3h_3RRw48,mitten:12uuwz78oIYFqrrQ1TOcWlcLG7vODMro9,mudballs:1pHjZxDLRP5BtaKIHeF0JDruUYeNxWARS,myfirstclassplay:1-U9-eqjqlJI5TynXMjb_mROymUno2t3L,myneighborhood:1zTU14ADY-UNk_27JPA276w5ORdzb60GG,mynewcity:1fUirb8em7qjO2thfXkNGM7IGd0sWonCo,mynewschool:1OK67SDIz2YyDZsFZXU5uLht_m4ucy88j,nolilydont:1ku-EvTbqVADCyqsB4wfbMdZpd2o8br8l,nothingscaresme:19_ApF2PNcDCV_EcnGlO6icon6tDPxjMB,ourgoodnightstory:1qJ0JaEP_GqURlO8AKLW8jdz0E7TIW0xN,pickpie:1IQbo6TFESE5WXYijQ7Tbkavo2nK4_pxz,pillowfortpassword:1pvcgYNXtX1uVCL991_HD4-NEBdMkku7z,pollygetsout:1kNogVBfT-GY6aDAnYtJx-G-VkWuCmqqQ,reindeerarereal:1cFmDJlbPnV6eEWaGOQ187d38g1PCNwyG,riverotters:15uyCS4TB3yJDLc2nFgcqDSrqwDxEamwf,senses:1ZW2KwLnwhYkrjkpmOgrM1jnxczeAXbaz,shaveitoff:1sy7cmbY3Op5F8gFPFEb1Hgfa8ShWGC7m,silentiei:1uj6CGjk2X_y0GRa1gEiOEzq-zE_WWnxJ,skyfall:1zvS59XTcya1bqYHYxFCqUku56XUWQ2Th,skyhigh:11J06BFrr-9uW3O2tNvVYQoFc3u8sI4T7,somanyfish:1dc67T5s7SUzvI75rVIS41dZ92s_cp0JF,stonesoup:1ofEjgukWQgw8GQSK9TgezoaoTj58A-g7,swampmusic:1KLW88gY87YmE_jS32l9HhozMAZjcaNli,swamps:1lURa6Rln5f0K9MmRCkOep9804pi6H8Xr,tadpoleteasing:1qhCt5XgoXlXZtfky7GBkFsPsuaO49yfu,thebusypond:1mKWfZlL1twoWd2UJ8Dwnoe3vGkNwlrUg,thesebees:1v4N2rtGooE37_75euLdzmHyQygkJCEwo,theteam:10pnZxu9mDGydmIY5oRUlDV1UYYEVvj8f,tootsiecantalk:1QwJ44vqV7TSvTJNulD2env3mdtcEfgW8,tothestore:1YBDQ1yidwA7Z5UbO_SoUQVigClkekLnU,tothewoods:1eAHse8wUNrLcn-EmdHgbFfnM1WCVdadx,underthatrock:1iUdNin_n2gQh19IPkbVHDHezDT9elYym,wegoouttoeat:1ZL5Sp7-wWJbqwaTcWyTOX2ebsMKbGwos,welcomebackbutterflies:1AFLxoGcH9v1k-zI9IZhx9ax9NjXJt45s,whalewatching:1uHIHaIzRdE9fHC4-WOkq-juGkeTu8Hm8,what:1CgyvvRu9wS12-L48IgxTbMpYoP0b3PlC,whatdoyousee:1vuvWqJRLbe0VIzbYlizOvrtxu0hPEYGK,whattowear:17HoRB5u8iHl67og0uM1UKFIhiKWcMdNZ,whereanilive:1GlqO9E_eHD92S1gsIrTpgCz_7V7JXIP5,whereplantsgrow:1sJaMjsuKcrdpIPgMrns2qEVN4GUpHugp,whorunsfaster:1iU7PUecMUMZ0rSPhT3X4WEu_hylEKo9U,whowantstoplaybasketball:1voBEszpoGxnaI68QuAVt2XbiiNGnJHSJ,whycanti:1oDMXK67ydiBTaQPwCZe_Iy-AE6tFoOWG,whydoesandoctopusneedeightarms:1vT2WFeY_5p35CkOAJ1CCQqPTr1zKdSJd,workers:1i_Bbrgtw1hALT_KiTEPlr_GupK8-lsMk",E:"alivewithlight:1plsy_BWKBqnZQ-jEYRLsvvNMxUHyMNTK,allaboutcoyotes:131fA2V3BfrgGYeUwA1CkRvvJGZZIy9ht,allaboutorcas:1F0Y7eqMtf5v26TvVnhovq-RsmMVDdy9v,allkindsoffactories:1jYxm5ODTu7KvT2oqh3UIoawmqirD_QJU,allkindsoffarms:1lSxU_5bVmbaEgoYNgGZTFxpaiLs3Ffb-,allkindsofmusicalinstruments:1P5TA8ajfACDYIusnjtQs6sowrKUvzkfe,animalsanimals:1202ziKoHtDCg_nmdx2oDsSner7bXDxhK,arcticanimals:1XiDaH4Dl7mOaz2jty2JMu2p8n7zuOgd1,atrodeo:1fIH-HiafhHgyZvtJdbDLcmHJuRs6sRad,avaisvegan:1GqtqS_2Mx2SOZuYt83PwyXwAIQj29X-G,bathtime:1jCuPXTAwd5oV9Hs5vY02rUPZigdS5DQ2,bearandkanga:1s_-lGhIZn1z3W_Me_ds-k1NDOFB8zkjw,boywhocriedwolf:13FzFiJ4xm8DRQrn8z2TnfihhicQod2ZN,brothersg:1F5h9E42wEKAWs2RzPI30YLUGNt3rfYE1,calmingdown:1-OVmFEg-PZrpb0t7hA4kbbBbq7GoZ_l_,caringearth:1rFaBvCUyJoCUyGY4WP4hYt-oSZoEbJt5,carlossfirsthalloween:1s2W7dfdB-LZYp-CD5yzSYYYAUgCsPUSk,cityanimals:1so1SaHXTbiPsbUsKjeGE2CltMDP4vhBW,cityplaces:174mM1x4d1yXLL265Q4OwxS0kKeMV62w-,classpet:1xjsqh5CXACalvuQbB6DDSZp_m0jukSkB,classpets:1fwD9tQ5B_OW8w4E5K9r3MLd4m5Mn0YyP,countryanimals:1AykeKMaKJwM3ID8rtitHIRHkHT09e22T,crazycakes:1AuUhB-9zhN-bEnoHLm8XDWL1CyuSY-yL,dayoffirsts:1s9Qs5WoZmC8bayVaNbe4Zc3dUzd12a0X,drjen:1rju7lULidw3ZIIfByyu7BkHa7bZuE7Gl,fantasticphil:1xx_1p72xRFRKPrM2cYYAWFbB7YBIG_7r,fathersday:1SVq86U3qHB9yL8pcoFp9QgB2lLb9qipa,firststrawberry:1a0VdtYQ0UA2ooTFlQIzEuVW_2NoTH0v6,fivesecondstoblastoff:1mKhGkAWq3jqsm9c2dOKjgQZWFm9Zaxy5,foodtrucks:1BT8zGpiHy6vAqYK0XtBCFMhE_LXc0CTP,fourseasons:1ThnaCSO4wMxkFK5Q1lgLBLnJNGvwBYbl,getreadyschool:1ZkfnW3oD3tKmY0XCUsa-z6qkqt42OmjP,goodbyesnow:15f7TGAz6VFh9s1LsmOdHPo090s9YEkch,grandparentsday:13b-3JZJTe7RFYqE6ChFoSdQQDMGo39vG,happybdaysnag:1Frm6NMUws-PchYsxzUs7yh7HP8oS98-K,hooraythefarmersmarket:1jGpNO-uK_2Ykq727AgAyRCTQG6LNiufv,howmanyteeth:1Ok7n9NDFkGV7B8IwzF0E-ga2tCgkC_nM,howtotieyourshoes:1GZeBV4eZnmC3At24X53mZVowrjRfMfVs,hugs:1Y6HgKcCGo69FaTjpUkmn9oLxpmno2Ib0,iamthankful:1HNx88-Nxd2MvQL4YSj8XPe03fWcYxAaC,iamyournewplant:1sbAEypymcNFn8KYmaR6DjRwUg9UUydON,idliketobe:1xt0kA6wRn-BjJXyPyLJAa9eKLs1jWM_X,igrowup:1pCrZBexpc2yFeFMHzViwHJL1e3SPWsWw,inthemountains:1iG2M25WhqUJrIMwM4Zajj8Mvk490nX2i,iworkatstables:1AuKQWgUPN5zWCDJKT87-0p5lzYr3WYOW,jobsdoatschool:1cal7KGIH6dzDwf1UuOeK_HL7LvLusdQv,kadenskwanzaa:1KC12yYPqCbHy3E5irfC56yaAPet7fo8V,leaningtower:1L5eY_Q3iWmHTrZo9_WkSdH-9D-R2RkzS,letscarvepumpkin:1PfWl7B3go7KwOV8kgvVN7iC1mMltj3li,letsmakelemonade:1nDhU97t5e-s2FPWNx7WChpXOz_UqrqdI,lostandfound:14ArrzN8TB79r6ke5XPkmkyUn8OourpC0,lunchboxes:1csXBKfrDPBzhicHnJS12d1us1gRQzcDw,maddymarch:10bz6D4bfEqlxgvpablEbjJUB9gpHEnqw,maketreefriend:1EAzWagu_ZtboasiXymJJrZH2kYJpHsnY,makingpizza:1Uwa0DClJ0sBITEgvXDI3Fjq1JPy9vCXC,muddyboots:13sFkpJzeN7C-t-izL6Oi0OseM3t-mu-F,notenoughsnow:1sX8mgMmWnhtn-w9lXRsfvwLvAd3BW39H,placesplantsani:1qCxWkANf0btMBrXCKjgWlQ9HOl8JWs4Y,runawaysnowball:1pzMLIZOjnnIw0_yCbZbc7oNMYntYEKNS,saycheese:1Er35Zo-Rs2Cbgv8KPGbvz5Ef_ImK1l9t,sewwho:1TS-izeXhKP09yxxGX4HgXuoN4XeG5DwI,shapestidepool:1FFQmZ-J06yxtxDCUUUl5WAjsUMt7xhcg,shoesmenwear:1Grzl1o7fB8FdijgUjRhJMjNK5hfC9sLi,shoeswomenwear:1C7DQi3WMeaKuCGCXEmDbNYAyuvHdWlLG,sistersc:1GMVBhX8M4vjOz3BPNhu11fWcgGT9F64J,skateboards:1RD9NM_deGLvlMUVhuePe-98LXIzXTwxF,slothwantstosnooze:1J5Tc3wmL5SGhCvEh5pyEoTp9YG341FlT,stopsnoring:1OBVSPfhSWorof7ehUZr7CQGiPoUYTHbv,sweettale:1h5xpYLFCABqRPCkx_NZ7Spn93ptFOjKc,thecontest:1oAu91fYqXjYcfZldaDtgOVe706Y-jKUl,thestorm:1ASCTNb3ijf2Tn6r5bnOB45Etm3UK5v0x,timebed:1C9uy0jJTuUB6sQeE0i9XIOC_Iev1BIEU,tinytugboat:1vpco4DI1XIH9NaOZfA4u5l_mvIwCbpXI,toomuchwork:1EEcFjOhSOduAQONDAt5uIu3QDhBYJC6g,trytryagain:1_6CGT2iUNi_lJBd8MMuLF9tvBvdGEfvb,wakeupbear:1nA0JM6ZN4TY6MME1350Ki9Wlfdna_dk0,walkawhile:1QTWdpcY7-LTubLfx4_-TM7HdEL7M5J9c,walkwithmom:13pZgLRUl2jRslyMB82g3J7qbJF0Sa36V,wandasworstday:1RmCFbTWxCE8FzFiFfbzxQm4Wx-0sFji2,weekwithgrandpa:18uDZscUWceP3LzviPNcCS-a39L4DzUUW,whatisinbox:1NmPL1ox3Rjc-GGDRVakYB-7wk0IEyrcb,whatsfordinner:13IDYZemk7XkSN1TlKfWtFIlRyfoUV_Wr,whatsinthatpouch:1cksqT6Cl6pBu3OzkrMylkUFVXXORgLKb,wherearemythings:15ef4GgEaqNCDT6n7W45elKBbgDQF-LMa,whichtree:1w5-diFdezEOlKBJ_DhoQgRAaob6fHMj2,wintersports:1XpIfRdbE_MPnlObG3mJKya4wX-L0KTXQ,zotsgoestoschool:1JT23ow64VSEsAcDtvVdoTmCvnKs8wQH6,zotslearnstoplay:1y0lq7TqYDXHIPgj4CrCJWBMy9rUAS0rg",G:"allkindsofhomes:17pn0CS8jphStnUkhCnNj5SVuFlM7386E,amazingmummies:13SnqKW6xW9KeayZ0sVWzB9e7wAFTFbo1,americansymbols:1crIVTdIPwP-4EDtSK-l_uoZBLQKdc__J,animaleyes:1VlRl7ARYcv0aDLX2Da4fgX0YlsBX1zhH,antsantsandmoreants:1cIM_VzRjr8t6og2RDHBzNVlPUUya7CpC,areyoufromaustralia:13Tupebp0VaFBLsld7vKpGNNKko-k8RV9,aseedgrows:1I2LNoyEIDsJ_rOqbgJzOD9SDbrDuJ451,beaniemissing:1DeHxCeRVZmdjO7P4wNXQ3p1Xn04Beurv,beingleftie:1ZZXMm8tnI5GlWAdMWKZKdOFsFmORUneK,billygetslost:1TFuym0EDHXOk-6IhcI2ZW9NXhuLHO0ud,bonksbaddream:153pTjCpFV8umyd5Ios0vpy2D378z7Rjk,bonkstooth:1qfLe5iVHQwklNewIhQiKR3pR46AiAiSA,buildinghouse:10iUXTYuh2eYTZETG29wuRwgn7lw7XaHD,buildrobot:1cry9EbqVBROTycmcx-UD1x1kJdBxL96I,camelandpig:1wTjAPOF2bsrv4lDg4Zt6VtzSIqGnqz0x,caringyourdog:1qwXQ2kHC-L91IIPS__pMPH8dqZcvFQWP,carlosjoinsteam:1fNgSQavHUz63AoBUZfcWH87CLYQhQ6bY,chase:1gtPlOeVhiT4cvSRqn1mO7djMzJss7jfV,chess:1dt0JIkjFVW33Xi9kR7hZOMQpdTquabus,cockroaches:1lHxbEVWYah7e-BljCPIuKabHMOPTv4az,doingrightthing:1WirYlRKZVZm2Rv3uFblLdfGbTFTzibMU,firesafety:1aGcJdO-JWnG70jWmtcz2D4o7ePe6t5Ho,foodeat:1GKzmwrm0nqH4IoxcvIf09sQIbAeqKVZQ,goingtodentist:1n-ABrVVhU4P5xlNhH__3RNOJHo0tVKtB,goingtodoctor:182EPtLSUasyKHMAVO867E_vpN3_ljj1T,goldenrule:1i-tXTQwiTsHBYUxcwvXjXWmeBqNRUGCl,goodluck:1F5GQMjn3Reu9Z50TBNzNTUcwkHV44jnP,gordonfindsway:1HZ8GU6Ba3ST1J-SPDoF61BDA_N7mtpad,groundhoggoesoutside:1j9Pth1qrzmuVD2aDE55lz6hq40RSoWcz,growtomatoesinsixsteps:1S2wkWVT-707aUawZz01F1_ydq2t-91g9,halloween:12xbedU6eMF_adSSsQ7gqukPcnV2y8wOO,hardfrost:1FYTv226r_Uk_uhIgKOlE9_pKU7eA578B,harriettubman:1Y9mHrPR2eCOyKq8RdqlBZ_b1emZAhVqt,homemadehalloween:1dA-7R4xEu-YxCFQMHTfr70EFsS3oNzpz,howmanyrhymes:1iglwu33KUAf3DN_8lyg0gJjhZfkNOiuD,howtobuildguitar:1WNBHKozurn07tx2pdj91td55BQ0anMv7,ibetican:1DEYeCRuKiAmZ44Roi4Hiy_2gbGBSj7fY,lawskids:16BcMkgcoTGTdvlet3foLqCsp6GRYWRWk,legendofnian:107pw5iJ6n6DPPks4Rfa2yybNVTxoDDsx,letsbuildfairybridge:11PkoILMRpj4vKzd_w6UzgJKxStvr5fcz,letsgocircus:1Mn3rirS7hAGN5EFSrpr7PBNPIL497Gps,littleredhen:1IH4vaMMNn3B3RzVHgbAAUmREmctmKvsZ,livingornonliving:16RFX1vw0e72Z6cYV5D8sbzUdLRVIyN63,longago:11pyEjVIV0W8AQZgCRhBk40OQ0z7FdcMV,lookatthisbook:1_C8484OzqX553fQi6ecXRji2Euk4sFAE,loosetooth:1z-LzlLVux67dFXrMGRS14P2GdiiVQBO6,mariajoinsteam:12YJ23unre9nJbov0_QUcXk2ZzZivfWt7,meetbeetles:18zJzS-ijMZK8UodVzFYN6vL2zxn40U9i,milesnilecrocodile:1Bi0O04t_LdxznXnsGyMApfSRBkkhNrnW,monstersstormy:1rQjro7Oxc_HbcgY2_x1uc34ShpgZ5ib1,movingbridges:12EHhAtWF3Y5QAqUGRY07kzvnpSwP4TWN,myday:1ObA6WCYqsRZdL9IKOQ4ufPb5Zs6OGLVr,mysteryvalentine:1UdaX_pZmfUJwlHHn0FIiUz_tZWhsXwMx,newrule:1OqQQhYOGmyne4UPOTIMiieuZ8m3_atAz,onroof:1RyQPTIoisWQh8cUT18BPLZLUYzmkNYPo,oughistough:1f3xjgbHUDeLgdq2uEIPr-11G2CDocQta,peaceandquiet:1p-jKcrXOuku-uoyNyrrGX9nUi8sFTfmk,pedrosburro:1_K2rWBlzYGJf5LY_UzzeuwQh8bdAN13q,pennyrudepenguin:1y3gqJRhIQ63ZEp1y34PMzFwXuGrdh1Dw,placespeoplelive:1WHA-R0NQdHfRoCsQmFufq0SF6ZIAMU9H,presidentsday:1Al49IGG6CT42efvZmQUFG37RR2dIycTE,queenantsbirthday:11CUYJOvwqwj--omzPGQhjnqKmie5A-bT,readysetbike:1b6hQcKp4dlIiELW-XE3_vmVIyQzVhqmu,reasonsneezing:1W4K55-sjqTBZg8ZhKF7vlatO-TtOEElt,rideclingrun:1F7dVubZ8-nPVJI8Sb0FOgdzoAPGsAXI1,rockhunting:1uKisb8a3euQogPZNR6Z0ibAO0CKLOoZ6,ruderobot:1gW7gIYHrUmPeEGqUtKxcJrt5Q61vZ18Y,sciencefair:1vpUqPG6Zv74HSZNeM-SkTETgdkOQ8Q-k,scorpions:1Op0E3pp2N0j_m72FzjFOk17-1o9W-ZEc,signsareeverywhere:1T_7vErZFtHSHAQUYUJNHp2QuWMcUSUGQ,spidersweb:1pMx0pnpj301kt5hhGluWEK1szruOdpxo,squirrelacrobats:1WeCYMY1PEJerit2rd1iOSFa9iYKCxEpx,starsandstripes:1Ij1IiHUUZ7nKal_t1g1Gmo-x7cTfiVVC,stormingo:1pISaBOaw3xn2sUSOE4CmfStqN4XgNnKU,takingtrain:1ME76C2rF6C8D4yni_QYx43bAACrEv7UJ,tasteblood:1bFzD0lbKf4wNU0Z5RZ7DwNs_FixWQvzu,thisisbird:1Jr1MSgp4y8y49Ju3B9yDSgqIpYjN9pMl,timeofday:1vrSnwaoEm72kuO2HmlVQCFMkE87W8Qy9,triptopetra:1d6i5DGQBUTC-P6H2s-icI7DeIhTKfx6A,trollbridge:178VLBVuRel66-uUUjqyCfuBX1zld1yqA,twodaughters:1ESQClXqLtShI34FWDdl2n1vOaCvPfq4n,whatinworldisthat:1MkbRTbEcMagZuMnrywH7MuM7gEX6B6uy,whoseeggsarethese:1chNloPOhhImUerQDGbxqKa9FQM7Wigqf,whydoleaveschangecolor:1pACdbWXlm-she82weHRBwyBWkBp1VkyL,wigglyworms:1bv7yjQFStslnlzrPSK6eHXG8sPdb7Qoe,zotsgetsclean:1hOXoHH4D_MBA5dZPFfPjt24EMLwyvX0_,zotslearnstoshare:1zDQ5NisG3yOAIxiR1WHqOJ_8QTx5CEYG",N:"abigailadams:1E1caOrUMvllXNwB6o8_Gis9Qk4pf-utN,allaboutkites:1-xJR4bZYtYVjc06f0Kp-IhpiWBf5g4I2,asthma:1-rLi3RD9kC9cDaQ_JeTIYrlmxdlIOMfu,awesomeants:1nhXF_RUeOAb9cRsBgv21_0SLjvrCRSQO,bedbugsbite:1hVG-5hkDzNm4OehSFh5a2v_hKuf5oUVk,beyondfivesenses:1U29kiiuESy-XrvI4hTqKCTqySCo6_EKs,birdbeaks:1iSOnfFXLrGgcgkumdYoV2UXWFsjaBxlo,birthdayblues:1iX7GEX0Wxk4hRcRfSGP5f_5WwdmoAJYX,blackbeardpirate:1dyFa8C96urVLx3M2xV4IVQA04SIufIUi,brainstormbear:1n1YzA9tWM2QDY6XAtNC81ZSvmN0nc9sg,buffalohunt:18_yR1BfbdptyDtbdW1j3oL56yev6xqb7,butterflylifecycle:1cLKjWHi-ijkcm18s97QYtvsMo25hMiNR,celebratingfood:133ZIktX-LY8ZTKdOuWMuSFzsl_HvJU0s,cinderella:1-6G_dkvteNooe4D7j6BWmcRfZa-Sd2_n,codingcamp:1DZnrfdXMQx1cvhbq4N5WecN9d-DNBnbt,colleenleprechaun:1UzZypjEmzYo75lonp0xpwL4uLcuyEJi1,coralreefs:1KPb7RWdt25s4WhYAcXME0MRl6AZQXk3w,crittercrossings:1CRF08FIVigmatDHk1L_9FmiLnG1j5v0Q,crowssharepie:1Yu98xfobxABLIbpLrRj9hoq86sSVuiDh,dadelosmuertos:1txlLzygtR_CClFyWZ5u1Y_3bKAM8vjhB,drkingsmemorial:1_oy7_y98R3bGUcBXIrc0VBC8iYbhNNDr,drum:1P1FriHDqQe01QJTOuCYMrVCn_BbheWlN,earthswater:1NOeu7lmZi2auZ7V0H_Vw4j5ATAwF7-k5,elephants:1hirKhxVoDI31ghuhGM939t6ewe71kW-l,emptypot:1pKMx3xYG6shS56tNgBR2oS1yJct8iDtt,executivebranch:1IF7x2WNlp0ixBt_omFTP4SG-Vk3hS7wN,extremeanimals:1cek_sw1zRwOIqcMP4-wj4kOU-8wbIo1U,fishingderby:1V3kisvXYf4LOv4PTkPZyTQCVyB2XDkt4,fivebrothers:1uGBP_RQOlzpoln1yPVV4FPkqN-0sGqg3,forceofwater:1CWAm7R_n1gd41O8MSUeHw1ETzbPmHDbK,friendsaround:12brI0MaudBGMqRsofaE2BR24jlMX_KSN,gandhi:1e5QrdiSjqBaweZFPty7rE4uVBLfa8igj,goodthurgood:1HU-ejdti3SPoWqbuIFM-pwBmvvo5iPvp,grandcanyon:1WOugFj-SgaUDmFhXZ3X0zmJaG_Nan0Zo,greatmosqueofdjenn:1ucf8wtQhM_uJ515DlVXDaW25YerrkMpW,groundedtoearth:1CTbHLFrmmqBWArPLE0OQHke2YQ02TLRI,hawaiivolcanoesnationalpark:1Jyl8zh2z5hwCmFm-OuMkJAuXBGtj9B4t,horseshoes:1K1CGo7jFjlYZom0XQWQMykG1ikTUgREs,icollectthat:1UGZsO1iDY1M-_FEYtsbwODREK7Fx2vQa,introthepenny:1Kcb1YqlMpGkwqd4QjgU1Qyb9XdNAdNyf,jackierobinson:16q2BNpmo8E_fh7gMcvQPycBrVIMVOi7h,jackolanterns:19yck3fMtvP6qjdYHPYQX53haqwm9JC96,judicialbranch:1i78_SSWxdH6RlKCAsjI3EoarVPEyl6ji,landformsadventure:1-GMzKbyphdWaPqB9T-tJFhOBs_Cb4dZB,leapyearbirthday:1X1v0qvMzB_zxSzRiIotfl0pelWtKxQTN,makesnowflakes:1Y5_m9OZ7yHMl160BgWZ4UnzFUCrZ7hjF,makingrice:1QQRm5iRUPj2sBVJpLNR1JmREISeZo6Yw,memorialday:1X6ugt24tpVDYO_p8T5puwM03-LalAC6M,mightymississippi:1ml6AxxMn4swx90tMreaqxTSqQ96z96GV,mtrushmore:1xwgxQnPWxSBzkN89upuKUXXLbYYld6PI,myasthmaattack:1cBogBDg6R64OsK_bmm-h7A76PWxpCvLe,naturestinks:1mRkBcnFDewCVLSXUEcE1q1vWbadvW7N2,oldfearsnewtrade:1_VFmHn7UrOSowhkzwbtasAwv7GYV_edP,owenandtortoise:1zblsLx2uEqZQs0lUZmY7hZrN65p8WN1C,persephone:1B4AIyTCeEPzaHhQCDQjXE1SaCoV2tIqj,petra:1lr4uevO_PKj3hcrZ3HlzOgtBoKAxCq-x,puppets:1qkiJxeNjLFga6hvCLWi7oOt-3dvjf01W,rapunzel:1aqtp3dpqvkQdkBCBRdPePcQ0Hot8asHW,sammystuffit:1925xGHeEJrb9nFlg5CwgDv6Ahsvg71Re,shepherdfairy:1vExY1wV7KkMTjY-tyrv1UCYk0zJIMOLO,sleddogstorescue:1qKK7hz-P1-59tlZkOuGzPijSoNNDwrgH,slitherysnakes:1iHVNJayG56V41FI2OrnjdCPnE5OnL9ta,smartsavings:1TBVETz3pc-Z8YHYJ-A5FMbN3lWQ8RXP4,snailsandslugs:1bbXvxKoADIOzPD0lFhJzpEdWuKKaGMkx,spareturkey:1vH5Pvwebm9mqdnFXopmr2X3dx1gHRJvr,sparkysmystery:1bIJt3zDtAXoJQojBtTf591963W75uYDI,stonehenge:1Ax0N5AXAV2rAu4FsgBGG0ZPRebWD-C20,stpatricksdaymystery:1-OmA-JAa5-AIqYF1StVWD5mOceqmQM2k,strangeplants:1Er909X_z4jCx4zGegTmr5cheFxyKn2hm,tajmahal:1TWXUhSDg9IneG5P9N5J53d06YHUATrpl,totempoles:1Uux67NhD9-T7-VolfluZ783kUozXNyB-,unclesamsholiday:1bwOSBxEyzDnVc_t498sSAfmH-__hVhTy,updownboy:1vKWQUOOeDWdr3eN21u2TptCgU9oGOs96,usgovernmentatwork:18hgEmlT6LRj_UtMnJYKirYEwBiO7Lgnd,valleyofkings:1UdSzzmiHTCLRLkfECQLSGPQa7olIKFq2,watchingearthfromspace:1-LQk6Twv7vxSlAH9zxB-TpECBJ7Lpsc4,whatbuiltthis:1uZJiVPdGskrYfW2q35YwMZKEhCDvkMPU,whatlivesinthathole:1_tHEp4wlXVIZ0uMnGRtnI6XExjWp5bk6,yellowstoneplaceofwildwonders:11tgtOlrL1fcWkzLEQ1UIAmNzYqLYCT9x",O:"1849californiagoldrush:15ajbRVCMnlqewr5IuMzKKfk5lma139_i,acadianationalpark:15KItg-tJ0XJsJAQQNfcXgQ3XXn2KP49P,adogstale:1CtH1VH5_Vnc1chDBu9Y9nfcQsr6b7cZT,anansiwtrmelon:1GUDtHx6dxMibCA79IGUgzz2SKg9MQN3Y,animalbridge:1BxSSq_jo30S7y26lYEmZ-GjJ8zkwjJih,animaldiscoveries:1amDYB2SUctFk6xXlrilCqNkP67nUzDJZ,annieoakley:1X-XDC7PY9PEHbg_7hivCiQHRvgvtauHD,backpacktax:124oeLy7ZWuCK9_nMsdLTovpGbD6xujFz,badlandsnationalpark:1KdkTNxl-QqCu8lsUnMlXW8nvXCBiloxI,badmovie:1T1ZsVroG9lKoLC6C5y-3sZDwr70rV5Zf,balticrescue:124xp6UwkNarje5_7ILcauAwVWQFmCmYc,barackobama:1wBl1D7UHPRDhuEDifNrg_1PfAvVKFbR4,bats:1plDLpzsOq0N6ZeRoKnhestIU_QT8OLYW,biggerthanmonstertruck:1z9-VSvGlgBkfukbpUO6L0jVMs-epxKbt,blizzards:1VXBDYyt_rDR52ipJKRvvdjUMCD86yRKU,chocolate:10KyCt1683lyKxOcVKRqdOE2gtcIyyE3z,cinderello:1DUHztbfFdzRr2-Cx2GmSKUZfaA_lyU3P,cyandmedusa:1wxSkFbFVn9-3OHuQ6Gpau8a8MVXfisUg,deepinocean:1tQjRP0Q2dlN2wvDzlUffC4xuTNX9R5g-,discoveringdinosaurs:1-4-tzb6ZDI1UIpIVMNYZv4IpEJQlycw3,dragonflies:1ynfnyR_nY_0ay5-nV05ls2ChNZkLtd7i,ediblebugs:1Wvu7oopCFgONbFzD0ROYjcB2kZqRKoAd,electriceels:1D2AkVNF4PDVpnyqutlUQ8nuHxjaBFw9Z,everglades:1EPgm7PP9Gr7FDIk6wZwQT1ihcT-HyUpH,georgewashingtoncarver:1Y_eKS1a7QXUdms8amp8QUFboMuDApwKG,ghosttowns:1KdEi5KRBC2lEvs3PewWDW59LAev2gD-Y,giantpumpkins:1li9ajKNRSQcgOTCcTPb9Fp-i8a9JM-sk,greatlandrun:1EsapeA9FXbm-4twsb2YFHa-HlmW1kQ8C,hanselandgretel:1Z-Cc1ANHsbSQbcidqLKkNqVSKP6G8USa,herecomelocusts:1NZ5mlVEQublBoB5RKQ3vxDmYoXVLBhY0,heroratsratswhosavelives:1xVfcbVSRyTwpT028iY0xHnpC1iK25aJm,hillaryclinton:1jMbVT1LboCdQekQNm7vwjUUhCu_zG5By,ijustwanttogotoschool:1GX62CPenw6exhlq0TneuHLJBVoG5xLYE,irmas:14BT1WQu5cxfnPfi60XIRuOQbKE2HDwab,istanbul:1yM_r1EIBmTrYAhyF5WZYZH-sGi5qSt2P,janegoodall:1hpPl9znk3TXUbM-ZfA1_9CegKXy0P0DC,jennyyoga:17ntIgPuqNtUy78bH3ZrAlsJZi4IzsshN,karate:1nEg5Nuie65WEqJ1StpWQ4RCH4Ef7nvlr,katiesforest:1jy2gFMyBLuJJjJ7ERlUaU4PmBfdnwghi,lastdayofschool:1w3JV4ZfA_GaZ0T0uyNMRiD9BRkOYasAD,legislativebranch:1dFPnaYF_5mrf13m0CSL_ZRn5UBnB6Ddz,licearentnice:1kWdWslUkyKHc00GkfX9TqJDkXXoHFFxh,listangram:12jZtGh27Evr6TjXjumLmkD2sqo_bmzFV,littleredridinghood:1WwIBYCwRATQ8jr8MXSA5PHobxGsB0H_D,littleredssecretsauce:1dYUo3s6x3ClxYoHijPF41ikzr7FveaVT,lookingbigfoot:1KY7mZPVT-vYK-pFDRieRC2zK_tqjd2Bv,loser:144mV6ii9ymmoEBvjE1fmtMKRv0nYwL2v,magicmigration:1TzHMLePOkSjw-sRHfOwS-E3my1IQc3_I,makusani:14YzVG4bhC8BK9puUcEE5G9kvA8aDnyj0,mariatallchiefprimaballerina:1NwijvzeCIccICm_tHD4LAbODiaE5NtI4,meetingfatherinplymouth:140n_TMhv5qD9iVeuHjXMYX3uxSrt1bJH,mysteriousmars:113bI7o-OHPLWEVu7axeo0JYSY5ML8155,newyearcelebrations:1YHcsXhvnyRaLAkcWZXMxo7By30qbjJLk,offtojoincircus:10MWss3yb5sj3EoW6e6e35S9mr03hxXTv,olymlegends:1I6u36gqUng4NHD7gnYmYBt7PDT7ghAvX,owlsoverhead:1ppLJwbT6cXiNPKkUpOD6A-CvgFAfzu2q,parkrangers:14dlAFez6gqn8C8R7t88_IEWL1amrsoiL,paulbunyanandbabeblueox:176q4myj0IEJHhgpWksCQ5tnosZJAsqdL,pecosbillridestornado:1PefMQWT2ddCwqUq2OkOStkSvE-bF9zJy,pepperking:18eSsRfnB2EerGpm-U50H5NScLG8O80FY,plutosnewfriends:15foLzoe53Nxfgm_gklsXziFpp5vH9Ozv,popcornthroughages:1OKkXgUvwzsoByG3hR7XLmqoaVkiA4cyT,rainydaysavings:1klcClCFHhEaAtFknFtCwV8LjaH3wDR5D,roadsideoddities:1tCh7tcnManEN6nQCw9LTrZIrzVgos_IW,rockymountainnationalpark:1xtbE50z8_1hh4S4Y9tOQStqv4Dt2BGE-,sallyride:1pgg8gNs_e1cUILbGHsQkUL1tuAhNyWP5,saltrocks:1fd_mxVlNSovDY2AfdrWYsYN-aZ86brkG,savinglastwildtigers:1uEo_T6ANIaKfad4yBx17aZDrcGSxn0Vd,scottysspringtraining:1VOuTWFYO19bvGoLXBdu4EAxRg07OxgHP,shadowpeople:1IonS3to_cqKbBkZhuUb9_avQOdHEgKBs,spellingbee:1mpMyN9D4FT2bs4ss5IFuaxDBqp15WWpT,spidermonkey:12F0z6kZ4o7XVECBzFSp2sVijLtCq2SJB,storyofmayflower:1yDQ9tZUbU3zO-uS5k4dDnLarn-l1b2Re,thebeekeeper:1L2uaus27h7ewjEe3eqepmGgJnlzbkzd5,thomasedison:1ULJaqePxd7_6nTDLxTdbj3nRlGcTOL4p,threelittlepigswolfsstory:1bhPHime9FWnYwYo8M_ZiEa02EX-d2-ek,troikacaninesuperhero:1RNSvKbLZTB5HpD6sBH3CMk8KlM0lPInd,twomaketwins:1z8oxkvfmKaJJYu-pzkrd6qvaTx22u-QD,usconstitution:1ymlV7Xoz4l-5xxCHAyka5S1wO_knftUz,whales:16zCrzDUX-K-9XpkdWnm67r1alV2ERmdV,whathappenswhenyouflush:1On_GGdmjQKUkSkV1_dIUUAjBpvYP1qf9,wheresyourhair:1pfin_otRvmZsglUn6HOEZGT0IERCn7cq,wildswans:1fSu55G4M9Xgq5BZGMZxn6e2AFWwCVlpV,williamshakespeare:12phj9suK78T_6rR7H6FCD7bO-Z6OBP4z,wondersofnature:1a-t_pIANZgvkxbYX9z_uldpZdWuOmlEN,woodsofwonder:1cqVGA1-yxlNPUJmqaAc7ppbYmgJ7Cy3S,yourejellyfish:1ty3Yu_xvaa4IOsEPSHP25uavBGmTrcoR",P:"100thday:1EZ0yd88-xoYXIVdk79xFFJl4RNZsleKj,abouttrees:18xaL1ylbGTlCNqhCyt-j1Mq-GhSegQrM,acropolisadv:1AribOkI6j4YXFmjQ8Bcr0UlbuvKtIXsB,aesopsfables:19SKgIK0_93kOUWidpV7BcQ-kdsfVZ3G9,agoldentragedy:1Fo6-vBOhjAY4aQmjcs1y9L-pimRZ6B6E,aliaandfurnituretroll:1oD8HCRUN_oA_Z7xBw7DphPUn4-Pv9Mz3,amazingantarctica:1do5l_X0akDR9YwcKNL1ZVFUOFxlD_CtF,aprilfoolsday:1twdNCaavlodoAvOxHL-Uk1UvsvbzXeq8,artaroundus:1wGVPuFZnvcF0z5Oaiat2Ym_xhPzIsTxJ,beckyspuzzle:1lBQqNxgwuyBNHza7dxu7RbQU-jhFHPKZ,birdsnest:1waA_33OSyAx9-F9TVsQ6A3Mh3LqYZ86f,birdsofprey:1cz5vZbFbMf-XQ30TNohCYtJOy3AUSB11,breedsofdogs:16s6_Mf3N4Eo9HqsoH5nTLri0bW7REOAD,codetalkers:1kLCaUg5fHiCupkE_8iIC6KBtEUq9n1eE,covidbirthday:18b1UHD7xyllK3-T8UucDQTrBaj1FIBzB,coyoteandstar:1tOJxcD1AAfe7X9D2to6DH9Eo0QVyHxa0,creatureconstitution:1ZxKAp6QutBIj7Gnl-c1UEqgDLUTNCN-T,deepincopper:19pd9GPqMttw5CJDK1u-uFpq2WftEE7nj,diamaria:1PoirvIKuQFe4N-mvppJ0ySWOCY17CEk7,dictionarydave:1ud5ddwE1qAJWWZS7uAkpES7End5iGjZm,dinosaurs:1jWsBj9YPazkRc5nSr8U5jyAFXK66djSz,dogsatwork:1TOyP7E1cd8X1cBZHTHsKl3XSANnwTntZ,fallforwardspringback:1bkfUFtydvRH16OYzgjNFqHyAqpHuwSdh,flyingmachines:1BvhrvjCjIv7DxDnZgTHcvOFYtESsW19a,galileo:1RHc_z0n3vV9e11AMJzqHfKoBmzWL-8Y2,giantpandas:1K7uyPcaOLmq6g72GFRyfwYTbftKp-Yyg,gottagetawayfromgravity:1jMkLrnsMkx0p71IORHicr9kz2voM_5Bp,guardiandogspenguinprotectors:1wA8TzU9nNVaYT7S3xzy2bC9C9OtCI_bh,helenkeller:1xyvZfWKN7q5R7F0WypJQXxKQ8M7h0Glr,historytochew:1tshUrWungEnxEe5_mRqXF61FCDwyyfLv,hopediamond:1iZ6scw5JaqRO5Pyf6Ww5zwE3v_2WFNVW,ichirosuzuki:1C_1Ao9Yg96L7xODcGH2WerVJ1ZCwgSW5,imsmallone:1Zbn2OAZXNApIPiDaE52ut8lqfcXtyhat,incredibleplacestostay:1lnpZC4zqcoNZrf3V9CxlSKEt3p2lNLS8,insidebeast:1X4kdR-K-AQuq93ovriNKRrPS6aEdTZR0,laborday:1rxFUk8cwTrEp9YohXDo6nZnzY2pX3vVl,landonspumpkins:1VdF7pATQY_9rFAYeccENlr2Q2OY2-qvi,latenightchatwithparakeet:1NNuEVM7GUoKW1HJ_SBPAQUUo7HHy_W8J,legendofgiantscauseway:1HpwRqSVrh2LwbbIlnqicE68rQ390QGQQ,legendofsleepyhollow:1mcEV-WMdnGpn6bn381-Ap2xLn5c4gzvs,livingindeserts:1imjXPJtz4LDQLrLNVKbiyyG5mvd1ce1z,magnetism:1IyN8fH-GD-BdzoK_JJwz1Y3yqXx7MUEO,manatees:1ERpRKHeebnM4C9VBx0kRJkY1LpAgli3g,martinlutherkingjr:1kgk1EweOGDiU8vDHrQuleCWzLFEROjcH,monalisamystery:1QG0kxn9s_ATIXjwodbVX-x4EaXCl0KsO,mudruns:1xZfYnD8npGd6pl4NHT3e5Rs1rdd15PVj,musicinst:1r_clxPqop3ncNP0K05dy3ZMABA0DMw8S,mythicalcreaturesofancientgreece:1BhnHScnHcT1JBhvKTavsWN7cPPB6Y8Lx,myuncleisfirefighter:12I4NKT2uohdINm0JGkzRpS4dAl-S0hwZ,nationonwheels:1eEH7Lsl4X-FvEE4ABXxflmUbftijiG_g,oceananimals:1i0JlrAe21txsMKTgAinbQW640ossoGoM,onlookout:1Lhe1iyo3T3ouz4hFaxmiciLOuaYGDbD3,otherbookofworldrecords:1Yt0NM2njdF-9tvj9IHSioH9mumWvpbeB,otherthreebears:1NWT89vrpyYFQTDll-07ahboIilpwidV6,pictureday:1t52tFyQiPK6d26lHRjLCCbtbtffmySii,piratesubstitute:1-utCO8t4n6wUUHrcLo0Y1Yq3MCZl_Uro,rainbows:1lOKnEt0Bj0jsxFDqZthohKBXJyzERFOL,rentllama:1v5Orq0SCE3aMy8NkTN3fXs4dA-17X2Ph,rockinrhythmandsweetharmony:10Muft70m6qH6_8t_P4Vbk-u8ULuL4tYg,sallytakayamasworstdayever:1DCG5cP8xdRs5gczp2UBNkOUqcMrWrPNF,scienceofhiccups:1sCS3c6DT07AYY-nZmNFgdXs449h8IBTP,sealssealions:15EjFTyQLTrxD3BCjAYtawGsSrcCuTp2q,seedsowers:1Dde37UdhZQ9SbYaloEX5G6QR1ocl1BOK,shelterpetsarebest:1BSLEno_R6SD_A_1GXZotdX_riRt9BoCd,soniajoinssupremecourt:1iyWSn-iU34QrY5xuw9S9wAMYj56HzPS9,statehermitage:1iMLEPbfpkIOsusJRArSSh37A5_-bu5AW,steamengine:1UJv2KnHBBbMnFCFWCiFbRYTCpXy_0k45,storyofstatue:1N3ZEiL3TmMZQiVqqjKCfWBi6nW8CQH1N,sugarsugareverywhere:1LGkzBGfSm-Q5eesh5isFX7imiXA2-1LB,threebears:12AgRJyDStllqDlzQZ12ctqJrlNRE9aUT,tornadoes:1G-jILYbTkCc84BFcxBVasKqxK1tGkMrV,triptorio:1Hqnalb1ITEtFig9m4k4P3y09oWYMdZtF,voyagersinspace:1QR_yFtK8wnsQMK7av1XhFN-D5Qr1aCep,whysleep:1LjnvS4hJ-UL8DtLnp_h_WuOr89SD0YZz,womenofsupremecourt:1Ly3rycT9YSU-1OpVJiKh7rrQzgONug7d,worldcupsoccer:1zlbNA--TiI-qIgkTe0ZKwgVQipw3cW1U,worldtraveleribnbattuta:1aUfqed30WzrpZCQwcoC3jTb3CS7yLxMz",Q:"ameliaearhartlegendinflight:1iqC_IfJ71EeJJy3M7jSXuI-EIEORizgK,americanfootball:1uOV62ypJ_qtVWgKDO6x9_7WSD2svPnqJ,antinphotograph:17gHRX7kl4R8Yn8r4QepOGXonEKSuAdUg,arthurbadday:1H2lpA__ySk_-NnobjiG-kXzmBPXzcytY,avisitkittpeak:1_1RiQZwm4QelC_cHs3K1nMMIzQNdGkTB,awesomeants:1RdzqouX15cZTgsN1pBx1miBP5pQFJ0Ww,buffalosoldiers:1qeLY2cav_28n6pMaz8Mp3s_4U7MBVfYJ,buildingtunnels:1VKspFbKWbFDkse9b_v1AR9j5wt8vCRus,castawaypines:1mfqPFuiwS-lqSKZDcUB-xDyRX-z0ARtl,castles:1YsoUCMH21bviM9_cEVQW17GMBjfJSHtB,caveoflost:1mgujtnl9EZ5TsK8us25JKGLzeMKPIieQ,cesarchavezmigranthero:1T-BDKgucrvPJeBd5vqhfcn_MYXIWX_IE,chilipepper:1DCvYUaNiwZkjy4Xxg3XtXuqNeRKP_KY5,china:1Xdsro5uodGyovwIZm8GFA-80_yce5jsF,colorblindness:1vjqcU8RIZtdgfCdfbrFJsNKOp0---6z8,coralreefs:1ZVHmxQ6N80Br4EcVcvioYGyoRjo0988y,dadelosmuertos:1GK3m8o1ZFLxW50E75OBOHxrJP2fwouO-,earthquakes:1pQEf6OsQNrheAxo5h5eu5I-T9Ts2hTUk,eleventeen:1HN0lAe89pFsuy3L6gciGzTRFE886qZi8,emily:1qgrmqXwiaZm4P9Sr20c4X8VawGlbRWRs,eurovisionsongcontest:1Ha4YdxZBBBwe_POnhL0t4nN42G9akMKv,extremeanimals:1WyRChwlDDMMEdOVX_px3ks0J32oYmKBa,famous1stladies:1QXveMxvV3WYvDET_T0L07kgbA3xIYrLU,fireworks:1oGdyANAF-TqrohnNgW_uM5VSU4IHYkUg,firstdayschool:162RjKFup9866YvwD47BULEk_B7tXHJwE,gandhi:14wSdqpQcy4OPXoFIpmUrTg7Lmc7py0yo,goldenflute:1fgDicVr5cmafM0EJZ0yhikzXbCOkvf7J,goliathbirdeatingspidersgiantarachnids:1DGWFDV5RAjgMwF3lkfdTKxMAIwvrk-DV,goodthurgood:1l22UrWsZcYBhkXOwm5aa0s9ZDif5Zpwk,hattieinattic:1IpdgDCPyWG_aD7rXc36OfpbGyZsjLVpl,hisbiggestfan:1UewGl5s9mI8vCKVyc4ICGKpZpZf-MLer,historyofpiano:1uipNmdHnKgb08JMEqylU0fMg5nbZJHL1,hollow:15gBbIWBMYUYTHjuO2GFb9zv7WH59AUzw,horseshoes:1Q2Fb-Fiaby5mZliWaZ47OqJKzM6Tzoa7,howmemoryworks:1uVgdbdoYTrh39zqdT9gRdFhskmpQOrkj,hulaheartbeatofhawaii:1Vk3KtER0lVznH6gylt-wzyPRg7zb1Ytq,icytent:1EfxAId1zj3Sw8sMT3anixhj-zt3kwxmt,jackierobinson:1B9CYPLpEe0Ll0CcTe1ODksRABfjGj9k9,jackolanterns:1z-EBpbe_gOyX46o9wF6iYiuM25lyu2R4,kidwhocouldntsave:1CCsglEIY7XW2oai8LKI3ybnCfiQs8yeA,kingdomofhappiness:18Hwv_CjbpepCGQuJh-Lfab8mQVGXI22H,komododragonsgiantreptiles:1o88qTcLSoYPTqi3EEVGzupbL0jZE6tQz,landfillswhatloadofgarbage:18ZJ0sl-Af_t1_sebbbK85YYpk5ZFM4t7,landformsadventure:1sUo_Iuwsh-UBH3dXuDX3QgPVBhi1AMl6,legendofnessie:1JIDFrvGooMLh5M8KvYdFFsPYYvMH76Wo,littlefirtree:1mt7Yc5Ty5IZQ48j87mdGUNnFCqamm_Aq,lostcities:1H3RQQBAmx0BX7N5h0UOrwAZKenrou_WV,marchmadness:1rONUvrAYNjQz4Q-1L5onR1Ukzyc6xEmz,mermaid:1SsjkZEH5_yxo4zQutt6rTwUMI7-gCtxz,mikevanzee:1uRo9ManjBwhrqdOh85IVmkJ0Wwbrj-nX,mortyandwalkathon:1VH7_2NbOMyeI-488AoMeB6OBu6TuN2BO,mortyapples:1EWP9068yDUfkMVrFtYwlD0cSkDx4R5HT,mortyoatmeal:1Vq9YrCr4QfYCdZTUGcuA38Ey70IUdZIC,mortysswimsurprise:1hzMF3eN8guvSPUb0e3I24JQs5RkWpYtt,mortysuitcase:1qkW5NAIB2I6fuidpjdTbYEzD9vxYse7H,myearthdaybirthday:1uhuUeBOFF6HRG3UUV8dNVpX6d5UjbBbv,mysteryatcamp:18haQDX7n5LZOpyzs9K4FiSKmfk0Sqka9,newsoccerball:1A9pV2kXtguiaaj9UXndfuzg2DkHvbbc4,oneagleriver:1999NhTs5eEDAZP8q9z_eY_TeR8-Zr9Kx,plightpolarbear:1HMAWNRUq9rh9gG4AyByMqF0PZh9oGWjH,powerofwind:1u2Jan3rm8pxqJVrUNWnd_7eVqMepqtJV,puffins:1cJ7Xw_5NJBVzvoHtVx2VqjRq8yEmaHJn,queenelizabethi:1efAo-BVmlu2UeT6gSe2hzJb9357zqspj,ramsesii:1iBn4eji_lh9ixdrN2bbvHR-_jIMu6YOx,returnofjaguar:1m8fnQ_1VXjwL8JtfJgvdGVtuJv29tcYa,route66:1Hmu_RtMKIR-bNBEM6IPYc1WxBjwxESTQ,salmon:1L5ctCEQJySD4G8QRzYOM8F1WOuswGboi,sharks:17TEq82n8Gy6p6lKmHt5rwP_9-15TnVvt,sinkholescience:1xP1fNRNcKoZbMUGEGPREmAxHuilYQTk-,slitherysnakes:15UohwnE7cH_0SpJoMVdbf9KPicJaV9qh,soccer:1IYEwbBMpMRJ9_sMUru4NYi1ebv9bAeZu,speedierthanmeteor:13J3nw6E7gzSObrpUhqYZl0rCXmbPs7tW,sprak:1wjKZW_zOCrvJlsjbbewbmRkQf7dnOokr,strangeplants:1zuPRMkfAb4BI6B_JxmPVaqITjJ-hIYmQ,summerolympicsevents:1o6P7Ng_Cm8WHugrsNoxhuhEQtjqZfNeG,surfing:1jabW0rVLSHp6wxbGmSW7LIXsQNLJtKqh,terryfoxstory:1QvlmcWfM3a2JaMhmTRhiMaRvrKwO0XmO,thefootprint:1UW1FJA6ZZkxwBR7QeUJvD5kROGgscm9n,thegreatlemonbakeoff:1yRP80YgwDmw-9PXDjiaaO5VpZLztm6al,threerplan:1EZ1B0IPYYGt8Kbifp9sExLfRudnCwqAK,throughmicroscope:1rP5hTqXeC9uECg0hCodYUCFWsnQRpM2T,vincentsbed:1Wt9ZpxlRqHhmzFpfUG1nQxQQrHem1EuA,walkinginroman:1yI2BINE4giwjOyeGGLbQBNNW0jF3GCqS,weatherbotwarning:1k7RlTheLfmM9W7IJ0jwJTuSYdZECDklT,weatherwizardsfloods:1k3gn1YM7RSEywixBSZBQod4fNQyPPMan,wholikeslemonade:1iJiXv2ckbZBOkgsHF15a-rYrL7QNHtg_,whyabelincolngrewbeard:1UEpZx7-3kVu2YB0XV6X0LE3NpJVoT2xK,yoyoma:1iHQ43ZAuD_ldgE-rFPF62CySuJuGnUQr,zookeeping:1cEwfL2l9S8j-h5Xbv9gIIsVcxiIlxtkR",R:"1849californiagoldrush:1Zxq8JWNt0-RCwuF63twzwoM-83UuQ0wM,alaskalastfrontier:1_O8lW7GZfkapQGjPyKpeuTNgqKqUgkoA,alexandergreat:1KU0q-zAON2n19ypLWu-RekjG0TsDcmX2,allaboutchocolate:1MzxcT6-2lucGI5xVIMrZwX7SCIqx29QV,allaboutkites:1R5ALPrHQimc8tmzRrjuntGyGWK0X_wqZ,alwaysrememberseptember11:1GG_rkerWH9USyz069vQnDtCdYFaHuG-B,animaldiscoveries:1lBwRSqB7_RYLagaILnl3roKd7wKdK6Hs,appleaday:1zYx1qol5C5bVKXErpb_0cC48q7DLNodx,aprilfools:1C560dtI__9qOA4-DqpzWP6m0dTi88rpW,arrows:1frP9-GngGXejQNgBlepKk1qMjElmuVBF,basketball:1KUsXFyep1k6KLbR62qoZCKIYCSSqKSqp,bessiecoleman:1i3RFHyqGOp-0A5Jmi_yQtcL7mQFiuCCk,birdbeaks:19f0ATZ6xUCJGI78zGyO3o3o7mdWZh5pb,bluewhalesgiantmammals:1uCwS7EpeGnnE7MWLJva4tMpVRCOA2Vcj,charlenessea:1Bso-BNepUcKYU-c0mv4COgeIJCRY9GOa,charlydances:1N0_91ecariKfn1cKL10_tn6BCzAdN9at,charlydidit:1_zGSRzl9-dmB-LMgwl75-oR1IQ_4yzlT,charlynewyear:1iG1QleiCtWZ8KlKdkjgBCQ9vYWMM7vES,craftyescape:1ZeX7kgazWJBU9Sn_7Y7-Xik96nNBgCzT,deepinocean:1SKO54IqbgDP0A2rcyBCsEMevyl3e7vP0,electriceels:1-KNTo7VxksDECF-TXgp9vTOacU4ra8_d,elephantsgiantmammals:1D5Y0rHlqcCgSazM9YRCmYCCOdywGOoZi,expedition25subtropics:1lgkpuEl69Q5-SaZw8vljRXfO4U2249Zy,expedition40secretofseasons:1LuEJqhdMcfUnfQWBVvSkdNDUSexacc8H,expedition60subarctic:18J05G319vbA8peBakfAX4fySvQN7fBZB,expeditionzero:1x5vT1Dn92YG4MGyA8dPC_ql2bUfdI2nk,explorersguidetoworldweather:1kEpwGk7RsSWRQy-WV62kttl4wP8RCY6V,fishingsimplicity:1hQIRB1ElWywzjOp5YqN62dWIoX2N76-K,foodsaroundworld:1_L9OVFaaEqs7X9qzks8a1pqVBadnILLC,geniusoftesla:1wUxiem998IoprWUVA6gwHl37wTb2ejAC,georgewashingtoncarver:1RO6ygMFELeIE3QU5H7d2YTznR-xrZviH,ghosttowns:18j_EXpLtoh_uLoDtTWOdrg8hQSJc8Le8,glowinthedarkanimals:1FlvRZcDZuaHhm-PqnEwy2auAfbNid7yk,goingtosuperbowl:1eT301EmWOvzfz3qwtiPKIyNUUqfbVDac,golf:1y0pO5zDO4UXjy6kqq8TiEQNRxe8V5UdV,guestranch:1vTFIF4KXnjql4cd2Ydl0Lu9H8iwNQakr,hanselandgretel:1wmQdMXm6d8iKCj-MRxceusXXffNkMGnX,hardstuffbones:1GVukQ2SVyTE5TU83kN6ecGMDSkii4aqv,hikingappalachiantrail:1Gdk4Dw3qq8VDbiqcj0AFXdrKsAMRilE0,hillaryclinton:1ISPXoTuRyvOqCfQFamrMVR7YQu0FUqVx,historyofhalloween:1TeGdo7YgodcAL5bL2mn6aodwX5RXBa6q,hockey:1Br3dL1KENy53I7pnvsodyxWdpi5GBUku,huntingtrip:1ZCeW5vyJXwfzeTsLF6qITQjrr1nz0B1J,inventions:1BPW2PpXVmi2PJrgYgGnJwuct9oGFagaV,itchingandscratching:13fGEbR5DXVsORdw-BZ2zFxlUAu6qV5ou,kinggeorgeiii:1M4_UoVqD8gQONuM8G7Qe5T2Ld3IbCU1_,luciasnewschool:1h8YSY_aGUTsVDhEsHBpMED2zyBmsEgcu,mariatallchiefprimaballerina:1tpNhMVRAxsY3ILkQBQOZQam9X6WR42BE,mortyandcharmingtheo:1muXxfXFec_EtL2BYZAJ2ZiSOVo1eCn_e,mortyandmonstertruckmadness:1QnfnsbLZ04-OjwuYV-c1ElbdOMZqERV3,mortyandtwicefitmice:1JAHZUxz01-ulxsp-S2lam2m9-2GWhSIo,mortyroadside:13eE7HfIMc_EzDrwVFvlUwxgxIUGNUalh,mortytakeswoodennickel:1eavPyDPclLpFAzOO00MqlmOMJExLC4Gf,mozart:1aHKvh0782mEbWWJ8Oa2eBvumetzAE6Xi,murdochspath:1kl4cHsyGCOYsunNluUujpwcTGBtYTI3q,naturereusesandrecycles:1M4QicA-_nIvyAc6EMAxT_7aKXPP-3kcS,newyearcelebrations:1DcQmryluCq0nZOTc1evxUPtxiA1Fx-nF,noreaster:1RSiZEpdIiLLXh1dyVWeyG1JL5uUtLdhe,piday:1QoApT3iBA1vSWXS-CwK0bpqwt0mdsFEw,rainingcatsdogs:16HmjyVr8-SV-iwCjPd1WD4HeY_wTMaSI,rattlers:1mTJ1n2q6V1QCFAdgpfLEwFJQXfmvA_C0,recessrevolt:1aUz-iq_YycsPQkCyKpKZQEVMCTulUGsI,recipedisaster:1pBQnzJmymwREBwoQhdSRblrUJtrOK_u0,robinfire:1wLxVni04BFPjIEpooGCen4OPoHS0TbNf,sayitwithpictures:1JMiZuLLxXEmox67xNGWu6ZMIIH3eVONV,scaredycamp:1GJzfKyxx9nWQEVlovwsRSipyX2DCl1CJ,seaturtles:1mHv6LbwECHGTTmfnkzDHks-avrSdzgP6,seedsandsunflowers:1LOH813uCQrnILts0WPIPLA881-WjNaAo,shipsandboats:18gMTqXXhz68GJXzF6Lwfw5x0faTRg78O,skydiving:1rStYVQFoZ46mQwaQOQseWTLZuVTMaqBF,speed:1fjbrYvW9UldhiZl3-FeT7sN2otCMUuln,stanleycup:16T7tHkGrz4yAMycZPasAldJowacfVCMG,stormchasers:1R35rZPB9b3zwXBLXoRgDQoCWLB5t_6Jn,superschoolbussystem:1KgYfEzAf2R8cMDEI9k1AbducFz5l1HX3,theolympics:13RGMfMJl8-PMkrp-vsDK7w0-QMOoAH4r,thesaurus:1RZDSv4bjna9dlMorVd0FT4q9-dFEFxxU,thomasedison:1B9U9PWT25D-nNjJDHHzj31qsWB5kocLf,tidepools:1xvNeO8jE-KMDgTMRVlHawbAssNwM7JWP,treasurefound:16xmA3MEnpRo51DFBVxw4D-gxUs7WzMt9,trickortreat:1SdN5CfHqgAZQIPox7BFW1-OxV6iGZtGh,troublewithexoticpets:1xjfq9mSvptkXiPbdW-PNeyaIe4AQfSPL,turtletom:1Cx5Hx50nbcXIPiNM9lCWPnhB-qhQK3_e,twoartists:1tkFyYfsLzV9S4kPAYxatt4l9FPe0XfeR,watercities:1lrLM-mLVVdHXmmpqbobJnfDUf2gnQHys,weatherwizardshighwinds:1OdcKlSPWivckg5nGY-VB4brcndTAetqv,wereinbusiness:1zTpWsoIgCs9yMcAg5mEehrmxhtoaiND6,whalesharksgiantfish:1QjAZ2pL-iJeBPjSV1P-m0dPr8YmA-rs4,whathappenswhenyouflush:1LeesKI_-CNlyXFaDFVaz18UuS4O64_bj,wildliferescue:1ITkP8q_-_oiDefz94D0UvJUF8Bg548I9,wondersofnature:1DEeET0M0l1sev4mWvzanIvOVLVq6uMjZ,woodsofwonder:1a2_wXBQ7lmqSrDnB_1nuMu0Mr33CjHtX"};
  function hwRazUrl(line) {
    var m = /^(.*?)\s*\(level\s+([A-Za-z]+)\)\s*$/.exec(hwRazNorm(line || '')); if (!m) return null;
    var lv = m[2].toUpperCase() === 'AA' ? 'Aa' : m[2].toUpperCase(), tok = m[1].toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ').trim().split(/\s+/);
    var folder = HW_RAZ_FOLDERS[lv] ? 'https://drive.google.com/drive/folders/' + HW_RAZ_FOLDERS[lv] : null;
    if (!HW_RAZ[lv]) return folder;
    if (typeof HW_RAZ[lv] === 'string') { var o = {}; HW_RAZ[lv].split(',').forEach(function (kv) { var i = kv.indexOf(':'); o[kv.slice(0, i)] = kv.slice(i + 1); }); HW_RAZ[lv] = o; }
    var idx = HW_RAZ[lv], tries = [tok, tok.filter(function (w) { return w !== 'for'; }), tok.filter(function (w) { return !/^(?:for|the|a|an)$/.test(w); }), tok.filter(function (w) { return w !== 'the'; })], id = null;
    tries.forEach(function (t) { var k = t.join(''); if (!id && idx[k]) id = idx[k]; });
    if (!id) {                    // the file name may drop some words of the title ("How Do They Swim?" -> howdoswim)
      var hits = Object.keys(idx).filter(function (k) {
        var pos = 0, used = 0; tok.forEach(function (w) { if (k.indexOf(w, pos) === pos) { pos += w.length; used++; } });
        return pos === k.length && used >= 2;
      });
      if (hits.length === 1) id = idx[hits[0]];
    }
    if (!id) { var k0 = tok.join(''), h2 = Object.keys(idx).filter(function (k) { return k.indexOf(k0) === 0 || (k.length > 5 && k0.indexOf(k) === 0); }); if (h2.length === 1) id = idx[h2[0]]; }
    return id ? 'https://drive.google.com/file/d/' + id + '/view' : folder;
  }
  function hwHost(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'link'; } }
  function hwNums(v) {
    if (!/^[\d\s,–-]+$/.test(v)) return null; var s = {}, any = false;
    v.split(/\s*,\s*/).forEach(function (p) { var m = /^(\d+)\s*[–-]\s*(\d+)$/.exec(p); if (m) { if (+m[2] - +m[1] <= 200) for (var i = +m[1]; i <= +m[2]; i++) { s[i] = 1; any = true; } } else if (/^\d+$/.test(p)) { s[+p] = 1; any = true; } });
    return any ? s : null;
  }
  function hwSub(a, b) { return Object.keys(a).every(function (k) { return b[k]; }); }
  function hwRuns(s) {
    var n = Object.keys(s).map(Number).sort(function (x, y) { return x - y; }), out = [], i = 0;
    while (i < n.length) { var j = i; while (j + 1 < n.length && n[j + 1] === n[j] + 1) j++; out.push(j > i ? n[i] + '–' + n[j] : String(n[i])); i = j + 1; }
    return out.join(', ');
  }
  var HW_IMGREF = /(?:các|những)\s+bài\s+(?:sau|dưới)|dưới đây|như sau|(?:trong|theo|xem)\s+(?:ảnh|hình)|ảnh\s+(?:đính kèm|dưới|bên dưới)/i;
  // Which subject a loose sheet belongs to: the heading it was written under, else its name (English-team files default to Tiếng Anh)
  function hwSheetSubj(subj, text, dflt) {
    if (subj) return subj;
    var t = text || '';
    if (/toán|(?:^|[^\p{L}])(?:PCT|TRS)(?![\p{L}])|phép tính|bảng nhân/iu.test(t)) return 'Toán';
    if (/tiếng việt|(?:^|[^\p{L}])TV(?![\p{L}])|đoạn văn|chính tả|tập làm văn/iu.test(t)) return 'Tiếng Việt';
    if (/tiếng anh|english|worksheet|(?:^|[^\p{L}])(?:WS|MOET|OD\d?|OPW\d?)(?![\p{L}])|revision|reading|writing|listening|grammar|vocabulary|mock test/iu.test(t)) return 'Tiếng Anh';
    return dflt || 'Khác';
  }
  // Everything shown for one child and one week
  var HW_NOTICE_HW = /bài tập|btvn|về nhà|dặn dò|homework|nhiệm vụ học tập/i;
  // a notice is homework when its text has a homework part ("Bài tập về nhà", "Dặn dò", "BTVN"), when its title says so,
  // or when two or more of its lines start with a subject ("Toán: …", "Tiếng Việt: …")
  function hwNoticeParse(it) {
    if (it._p) return it._p;
    var txt = hwText(it.announcement_text), heads = txt.split('\n').filter(function (l) { return hwHeader(l.replace(/^[\s\-–•+*·]+/, '').replace(/^\d{1,2}[.)]\s+(?=\D)/, '').trim()); }).length;
    return (it._p = hwParseDay(it.announcement_text, HW_NOTICE_HW.test(it.announcement_subject || '') || heads >= 2));
  }
  function hwBuild(site, monday) {
    var days = [0, 1, 2, 3, 4].map(function (i) { return dAdd(monday, i); }), items = hwSite(site).items.filter(function (it) { return hwKind(it) && hwWeekOf(it) === monday; });
    var byTime = function (a, b) { return String(a.create_time).localeCompare(String(b.create_time)); };
    var daily = items.filter(function (it) { return hwKind(it) === 'daily'; }).sort(byTime), notes = items.filter(function (it) { return hwKind(it) === 'notice'; }).sort(byTime);
    var wk = hwPickWeekly(items);
    // the other "tuần" notices are read like any notice, unless they were posted before the week (Thu-Sun): their links join the week's
    var wkx = items.filter(function (it) { return hwKind(it) === 'weekly' && it !== wk; });
    notes = notes.concat(wkx.filter(function (it) { return days.indexOf(hwNoticeDay(it)) >= 0; })).sort(byTime);
    wkx = wkx.filter(function (it) { return days.indexOf(hwNoticeDay(it)) < 0; });
    if (daily.some(function (it) { return dWday(hwDate(it)) === 6; })) days.push(dAdd(monday, 5));
    var out = { monday: monday, days: days, groups: {}, sheets: days.map(function () { return []; }), others: days.map(function () { return []; }), notices: days.map(function () { return []; }), weekly: [], weeklyAnn: wk, pdf: null, hasData: !!items.length };
    // English books are one row per series ("Oxford Discover 1"), the cell naming the part: "Workbook 74–75", "Student Book 58–59",
    // next to the other tasks of that book ("Write each new word 2 lines")
    function cell(subj, book, di, v) {
      var pre = '', m = subj === 'Tiếng Anh' && /^(.+?) (OD\d?|OPW\d?|MOET)$/.exec(book);
      if (m) { book = m[2]; pre = m[1] + ' '; }
      var g = out.groups[subj || 'Khác'] || (out.groups[subj || 'Khác'] = {}), r = g[book] || (g[book] = days.map(function () { return []; })), c = r[di];
      var mark = pre ? pre.trim() : '✓';                  // a book named without pages
      if (v === '✓') { if (!c.some(function (x) { return x === mark || (pre && x.indexOf(pre) === 0); }) && (pre || !c.length)) c.push(mark); return; }
      var i = c.indexOf(mark); if (i >= 0) c.splice(i, 1);
      if (!pre && (i = c.indexOf('✓')) >= 0) c.splice(i, 1);
      var ns = hwNums(v);
      if (ns) {                                  // the same pages from the daily note and the weekly file are shown once
        for (var j = 0; j < c.length; j++) {
          if (pre && c[j].indexOf(pre) !== 0) continue;
          var es = hwNums(c[j].slice(pre.length)); if (!es) continue;
          if (hwSub(ns, es)) return;
          if (hwSub(es, ns)) { c[j] = pre + v; return; }
          var u = Object.assign({}, es, ns); c[j] = pre + hwRuns(u); return;
        }
      }
      if (c.indexOf(pre + v) < 0) c.push(pre + v);
    }
    function addNote(it, di, p) {
      p.items.forEach(function (x) { cell(x.subj, x.book, di, x.val); });
      p.sheets.forEach(function (x) { out.sheets[di].push({ text: x.text, subj: hwSheetSubj(x.subj, x.text, ''), id: it.id, att: hwHasFile(it) }); });
      var others = p.other;
      if (it.letter_head_image) {               // a photo attached to the note (a page of exercises): it belongs to the line that points to it
        var k = -1; others.forEach(function (x, j) { if (k < 0 && HW_IMGREF.test(x.text)) k = j; });
        if (k >= 0) { out.sheets[di].push({ text: others[k].text, subj: hwSheetSubj(others[k].subj, others[k].text, 'Khác'), id: it.id, img: true }); others = others.filter(function (x, j) { return j !== k; }); }
        else out.sheets[di].push({ text: 'Ảnh cô gửi kèm thông báo', subj: 'Khác', id: it.id, img: true });
      }
      others.forEach(function (x) { out.others[di].push({ text: x.text, id: it.id, subj: x.subj }); });
    }
    daily.forEach(function (it) {
      var di = days.indexOf(hwDate(it)); if (di < 0) return;
      addNote(it, di, it._p || (it._p = hwParseDay(it.announcement_text)));
    });
    // classes name their daily note differently ("Nhận xét…", "Dặn dò…", anything): every other notice whose text has a homework
    // part counts as a daily note; notices without one (fees, menus, meetings) are left out
    var nHw = 0;
    notes.forEach(function (it) {
      var di = days.indexOf(hwNoticeDay(it)); if (di < 0) return;
      var p = hwNoticeParse(it);
      if (p.items.length || p.sheets.length || p.other.length) { addNote(it, di, p); nHw++; }
      else out.notices[di].push({ text: String(it.announcement_subject || '').trim(), id: it.id });
    });
    out.hasData = !!(daily.length || wk || nHw);
    if (wk) {
      var pd = HW.pdf[site + ':' + wk.id]; out.pdf = pd || null;
      var seenUrl = {};
      if (pd && pd.state === 'ok') {
        if (pd.hasDays) [1, 2, 3, 4, 5].forEach(function (n) {
          pd.days[n].forEach(function (x) { if (x.book) cell(x.subj, x.book, n - 1, x.val); else if (x.sheet) out.sheets[n - 1].push({ text: x.sheet, subj: hwSheetSubj(x.subj, x.sheet, 'Tiếng Anh'), id: wk.id, att: false });
            else if (x.other) {        // a task of a book goes in that book's row; only tasks without a book are "Việc khác"
              var ot = x.other.replace(/[.\s]+$/, '');
              if (x.series) cell('Tiếng Anh', x.series, n - 1, ot);
              else if (!out.others[n - 1].some(function (o) { return o.text.toLowerCase() === ot.toLowerCase(); })) out.others[n - 1].push({ text: ot, id: wk.id, subj: 'Tiếng Anh' });
            } });
        });
        else pd.week.forEach(function (x) {
          if (x.book) {
            var bm = /^(.+?) (OD\d?|OPW\d?|MOET)$/.exec(x.book), bl = bm ? bm[2] : x.book, bv = bm ? bm[1] + (x.val === '✓' ? '' : ' ' + x.val) : x.val;      // "Oxford Discover 4 | Workbook 12–15"
            var f = out.weekly.filter(function (w) { return w.label === bl; })[0]; if (!f) out.weekly.push({ label: bl, vals: [bv], id: wk.id, subj: x.subj }); else if (f.vals.indexOf(bv) < 0) f.vals.push(bv);
          }
          else if (x.sheet) out.weekly.push({ label: x.sheet, sheet: true, att: false, id: wk.id });      // the weekly notice's one file is the Weekly Content, not the sheet
          else if (x.other) out.weekly.push(x.lesson ? { label: x.lesson, text: x.other, id: wk.id } : { label: x.other, id: wk.id });
        });
        if (pd.razkids) out.weekly.push({ label: 'Razkids', lines: pd.razkids, id: wk.id });
        (pd.links || []).forEach(function (l) { if (!seenUrl[l.url]) { seenUrl[l.url] = 1; out.weekly.push({ label: l.label, link: l.url, id: wk.id }); } });
      }
      [wk].concat(wkx).forEach(function (a) { hwLinks(a.announcement_text).forEach(function (l) { if (!seenUrl[l.url]) { seenUrl[l.url] = 1; out.weekly.push({ label: l.label, link: l.url, id: a.id }); } }); });
      var hasLinks = out.weekly.some(function (w) { return w.link; });
      var hasRaz = out.weekly.some(function (w) { return w.label === 'Razkids' && w.lines; });
      hwWeeklyText(wk.announcement_text).forEach(function (x) {
        var label = x.sheet || x.other; if (hasLinks && /^\d+ link/i.test(label)) return;
        if (hasRaz && /bài đọc|truyện đọc|reading books?/i.test(label)) return;        // "5 bài đọc của tuần" are the Razkids books listed above
        var same = out.weekly.filter(function (w) { return w.label.toLowerCase() === label.toLowerCase(); })[0];
        if (same) { if (x.due != null && same.due == null) same.due = x.due; return; }
        out.weekly.push({ label: label, sheet: !!x.sheet, att: false, id: wk.id, due: x.due });      // a sheet named in the text is not attached
      });
      // what the weekly file lists in detail need not be repeated as a vague "2 links / Razkid" note in the daily notes
      out.others = out.others.map(function (o) { return o.filter(function (x) { return !/^\+?\s*\d+\s*links?$|^razkids?$/i.test(x.text.trim()); }); });
      // every practice link of the week in one row, one line per link (like the Razkids books)
      var li = out.weekly.filter(function (w) { return w.link; });
      if (li.length) {
        var at = out.weekly.indexOf(li[0]);
        out.weekly = out.weekly.filter(function (w) { return !w.link; });
        out.weekly.splice(at, 0, { label: 'Link bài tập', links: li.map(function (w) { return { label: w.label, url: w.link }; }), id: wk.id });
      }
      // the English team's file is written in English: its weekend sheet keeps the English name
      if (RE_WEEKLY_EN.test(wk.announcement_subject || '')) {
        var en = function (t) { return t.replace(/phiếu cuối tuần/i, 'Weekend worksheet'); };
        out.weekly.forEach(function (w) { if (w.id === wk.id) w.label = en(w.label); });
        out.sheets.forEach(function (d) { d.forEach(function (x) { if (x.id === wk.id) x.text = en(x.text); }); });
      }
    }
    return out;
  }

  // Book names in full: OPW3 -> Oxford Phonics World 3, OD1 -> Oxford Discover 1, MOET -> Sách tiếng Anh BGD
  function hwBookName(b) {
    return String(b).replace(/(^|\s)OPW\s?(\d?)(?=\s|$)/g, function (_, a, n) { return a + 'Oxford Phonics World' + (n ? ' ' + n : ''); })
      .replace(/(^|\s)OD\s?(\d?)(?=\s|$)/g, function (_, a, n) { return a + 'Oxford Discover' + (n ? ' ' + n : ''); })
      .replace(/(^|\s)MOET(?=\s|$)/g, '$1Sách tiếng Anh BGD');
  }
  // "Việc khác" sorted by subject: the subject heading it was written under, else what the words are about
  var HW_OCATS = ['Toán', 'Văn - Tiếng Việt', 'Khác', 'Tiếng Anh'];
  var HW_O_EN = /tiếng anh|english|(?:^|[^\p{L}])(?:unit|story\s*fun|razkids?|vocabulary|spelling|phonics|reading|writing|listening|speaking|grammar|words?|OD\d?|OPW\d?|MOET|liveworksheets?)(?![\p{L}])|từ vựng/iu;
  var HW_O_VN = /tiếng việt|(?:^|[^\p{L}])TV(?![\p{L}])|đoạn văn|bài văn|văn (?:tả|kể|miêu tả)|tập làm văn|chính tả|luyện từ|tập đọc|đọc (?:bài|truyện|sách|hiểu)|học thuộc|bài thơ|đọc thơ|kể chuyện|nhật kí|viết (?:đoạn|bài|chữ|câu)|tập viết/iu;
  var HW_O_MATH = /toán|phép (?:tính|cộng|trừ|nhân|chia)|bảng (?:nhân|chia|cửu chương)|tính nhẩm|đặt tính|hình học|chu vi|diện tích|phân số|số thập phân|\d+\s*[x×:+]\s*\d+/iu;
  function hwOtherCat(x) {
    if (x.subj === 'Toán') return 'Toán';
    if (x.subj === 'Tiếng Việt') return 'Văn - Tiếng Việt';
    if (x.subj === 'Tiếng Anh') return 'Tiếng Anh';
    if (x.subj) return 'Khác';
    var t = x.text || '';
    if (HW_O_MATH.test(t)) return 'Toán';
    if (HW_O_VN.test(t)) return 'Văn - Tiếng Việt';
    if (HW_O_EN.test(t) || (!/[À-ỹĐđ]/.test(t) && /[A-Za-z]{3,}\s+[A-Za-z]{3,}/.test(t))) return 'Tiếng Anh';
    return 'Khác';
  }
  function hwA(site, id, text, title) { var a = el('a', 'kq-hwi', text); a.href = hwLink(site, id); a.target = '_blank'; a.rel = 'noopener'; if (title) a.title = title; return a; }
  // "Đã làm xong" ticks, kept in this browser (localStorage of id.aschool.edu.vn): key -> the day the cell is for, old ones dropped
  var DONE_K = 'kq-done-v1';
  function doneGet() { try { return JSON.parse(localStorage.getItem(DONE_K)) || {}; } catch (e) { return {}; } }
  function doneSet(k, on, day) {
    var m = doneGet(), lim = dAdd(dToday(), -200);
    Object.keys(m).forEach(function (x) { if (!(m[x] >= lim)) delete m[x]; });
    if (on) m[k] = day; else delete m[k];
    try { localStorage.setItem(DONE_K, JSON.stringify(m)); } catch (e) {}
  }
  function renderHW() {
    state.screen = 'hw'; ov.classList.add('kq-hw'); body.innerHTML = '';
    var MOBILE = isMobile(), site = HW.kid;
    ov.querySelector('.kq-title').textContent = 'Bài về nhà'; meta.style.display = 'none'; savedMsg.textContent = '';
    hwBtn.textContent = 'Xem điểm thi'; saveBtn.style.display = 'none';
    if (!HW.sites.length) { status('Không tìm thấy học sinh nào để xem bài về nhà.'); return; }
    if (!HW.week) HW.week = hwDefaultWeek(site);
    var bar = el('div', 'kq-hwbar'), kids = el('div', 'kq-tabs');
    HW.sites.forEach(function (s) {
      var b = el('button', 'kq-btn', HW.names[s] || ('Học sinh ' + s)); b.type = 'button'; b.setAttribute('aria-pressed', String(s === site));
      b.onclick = function () { HW.kid = s; HW.week = null; openWeek(); }; kids.appendChild(b);
    });
    bar.appendChild(kids);
    var wkNav = el('div', 'kq-hwweek');
    var prev = el('button', 'kq-btn', '‹ Tuần trước'), next = el('button', 'kq-btn', 'Tuần sau ›'), latest = el('button', 'kq-btn', 'Tuần này');
    [prev, next, latest].forEach(function (b) { b.type = 'button'; });
    prev.onclick = function () { HW.week = dAdd(HW.week, -7); openWeek(); }; next.onclick = function () { HW.week = dAdd(HW.week, 7); openWeek(); };
    latest.onclick = function () { HW.week = hwDefaultWeek(site); openWeek(); };
    next.disabled = HW.week >= hwDefaultWeek(site); latest.disabled = HW.week === hwDefaultWeek(site);      // nothing to see after the current week
    var a = hwSite(site); prev.disabled = a.done && (hwOldest(site) || HW.week) >= HW.week;
    wkNav.appendChild(prev); wkNav.appendChild(el('span', 'kq-hwrange', dFmt(HW.week) + ' – ' + dFmt(dAdd(HW.week, 4)) + '/' + dAdd(HW.week, 4).slice(0, 4))); wkNav.appendChild(next); wkNav.appendChild(latest);
    bar.appendChild(wkNav); body.appendChild(bar);

    var W = hwBuild(site, HW.week), card = el('div', 'kq-hwcard'), wrap = el('div', 'kq-table-wrap');
    if (W.weeklyAnn) {
      var pd = W.pdf, note = el('p', 'kq-hwnote');
      note.appendChild(document.createTextNode('Nội dung tuần (weekly content): '));
      var l = el('a', '', W.weeklyAnn.announcement_subject); l.href = hwLink(site, W.weeklyAnn.id); l.target = '_blank'; l.rel = 'noopener'; note.appendChild(l);
      if (!pd || pd.state === 'loading') note.appendChild(document.createTextNode(' · đang đọc file PDF…'));
      else if (pd.state === 'error') note.appendChild(document.createTextNode(' · không đọc được file PDF, hãy mở thông báo để xem.'));
      body.appendChild(note);
    }
    if (!W.hasData) {
      card.appendChild(el('div', 'kq-hwempty', HW.busy ? 'Đang tải thông báo của tuần này…' : 'Chưa có thông báo bài về nhà nào trong tuần này.'));
      if (!HW.busy) {          // say what was read, so that "nothing found" can be told from "found, but not in this week"
        var A = hwSite(site), wks = hwWeeks(site), tt = [].concat.apply([], W.notices).map(function (x) { return '"' + x.text.slice(0, 60) + '"'; });
        var dn = !A.items.length ? 'Không đọc được thông báo nào của lớp.'
          : tt.length ? 'Tuần này lớp có ' + tt.length + ' thông báo nhưng không thấy phần bài về nhà (Bài tập về nhà / BTVN / Dặn dò / tên môn học như "Toán:") trong nội dung: ' + tt.slice(0, 5).join('; ') + (tt.length > 5 ? '…' : '.')
          : 'Đã đọc ' + A.items.length + ' thông báo của lớp (từ ' + wks[0].split('-').reverse().slice(0, 2).join('/') + ' trở đi), nhưng không có thông báo nào trong tuần này.';
        card.appendChild(el('div', 'kq-hwdiag', dn));
      }
      body.appendChild(card); return;
    }
    var t = el('table', 'kq-table kq-hwt'), hr = t.createTHead().insertRow(), today = dToday(), ncol = W.days.length + 2;
    hr.appendChild(el('th', 'kq-hwsubjh', MOBILE ? 'Môn' : 'Môn học'));
    hr.appendChild(el('th', 'kq-hwbookh', MOBILE ? 'Sách' : 'Sách / bài tập'));
    var DN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    W.days.forEach(function (d) { var th = el('th', d === today ? 'kq-today' : '', DN[dWday(d)]); th.appendChild(el('small', '', dFmt(d))); hr.appendChild(th); });
    var tb = t.createTBody();
    function groupRow(txt, cls) { var r = tb.insertRow(); r.className = 'kq-hwg' + (cls ? ' ' + cls : ''); var th = el('th', '', txt); th.colSpan = ncol; r.appendChild(th); }
    var DONE = doneGet();
    function doneBox(td, key, day, last) {        // a cell with homework gets a tick box: done or not, remembered when the screen opens again
      var lb = el('label', 'kq-done'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!DONE[key];
      lb.title = 'Đánh dấu đã làm xong'; cb.setAttribute('aria-label', 'Đã làm xong'); lb.appendChild(cb);
      if (last) td.appendChild(lb); else td.insertBefore(lb, td.firstChild); td.classList.toggle('kq-isdone', cb.checked);
      cb.addEventListener('change', function () { td.classList.toggle('kq-isdone', cb.checked); if (cb.checked) DONE[key] = day; else delete DONE[key]; doneSet(key, cb.checked, day); });
    }
    function dayCells(r, fill, key) { W.days.forEach(function (d, i) { var td = r.insertCell(); if (d === today) td.className = 'kq-today'; fill(td, i); if (td.firstChild) doneBox(td, site + '|' + d + '|' + key, d); }); }
    // One block per subject, its name in the "Môn học" column: first the loose sheets (in the subject's own row), then the books,
    // then "Việc khác" sorted to that subject.
    var sheetsOf = function (s, i) { var seen = {}; return W.sheets[i].filter(function (x) { var k = x.text.toLowerCase(); if (x.subj !== s || seen[k]) return false; seen[k] = 1; return true; }); };
    var OGRP = { 'Toán': 'Toán', 'Văn - Tiếng Việt': 'Tiếng Việt', 'Tiếng Anh': 'Tiếng Anh', 'Khác': 'Khác' };
    var othersOf = function (s, i) { return W.others[i].filter(function (x) { return OGRP[hwOtherCat(x)] === s; }); };
    var any = function (f, s) { return W.days.some(function (d, i) { return f(s, i).length; }); };
    var subjSet = {}; Object.keys(W.groups).forEach(function (s) { subjSet[s] = 1; }); W.sheets.forEach(function (d) { d.forEach(function (x) { subjSet[x.subj] = 1; }); });
    if (!MOBILE) W.others.forEach(function (d) { d.forEach(function (x) { subjSet[OGRP[hwOtherCat(x)]] = 1; }); });
    if (W.weekly.length) subjSet['Tiếng Anh'] = 1;        // the weekly content (Weekly Lesson Content / Nội dung học tập tuần) is the English team's
    // Tiếng Anh (with the weekly content) comes last, after every other subject and "Khác"
    var subjRank = function (x) { if (x === 'Tiếng Anh') return 200; if (x === 'Khác') return 100; var i = SUBJ_ORDER.indexOf(x); return i < 0 ? 99 : i; };
    var subjects = Object.keys(subjSet).sort(function (x, y) { return subjRank(x) - subjRank(y); });
    var bookTasks = [];        // phone: a book's tasks in words are listed under the grid, the cell keeps the pages and a ✏️
    subjects.forEach(function (s) {
      var rows = [];
      if (any(sheetsOf, s)) rows.push({ label: '', fill: function (td, i) {
        sheetsOf(s, i).forEach(function (x) {
          var ic = x.img ? '🖼️' : '📄';      // 🖼️: a photo attached to the note
          if (!x.img && !x.att) { if (MOBILE) { var mk = el('span', 'kq-hwi', '📝'); mk.title = x.text; td.appendChild(mk); } else td.appendChild(el('span', 'kq-v kq-hwsheetx', x.text)); return; }
          if (MOBILE) { td.appendChild(hwA(site, x.id, ic, x.text)); return; }      // phone: the names are listed under the grid
          var a = hwA(site, x.id, ic + ' ' + x.text, (x.img ? 'Mở thông báo xem ảnh: ' : 'Mở thông báo có phiếu: ') + x.text); a.className = 'kq-hwsheet'; td.appendChild(a);
        });
      } });
      Object.keys(W.groups[s] || {}).sort().forEach(function (book) {
        var cells = W.groups[s][book];
        var part = function (v) { return /^(?:Workbook|Student Book|Study Guide|Grammar book)\b/.test(v) ? 0 : 1; };      // the book's pages first, then its other tasks
        rows.push({ label: hwBookName(book), fill: function (td, i) { cells[i].slice().sort(function (x, y) { return part(x) - part(y); }).forEach(function (v) {
          // a task in words ("Write each new word 2 lines") is a bullet line, the pages stay bold
          if (s === 'Tiếng Anh' && part(v) && /[A-Za-z]{3,}/.test(v) && !/^(?:unit|bài)\b/i.test(v)) {
            if (!MOBILE) return td.appendChild(el('span', 'kq-vo kq-vbk', '• ' + v));
            bookTasks.push({ book: hwBookName(book), i: i, text: v });
            if (!td.querySelector('.kq-hwi')) { var mk = el('span', 'kq-hwi', '✏️'); mk.title = v; td.appendChild(mk); }
          } else td.appendChild(el('span', 'kq-v', v));
        }); } });
      });
      if (!MOBILE && any(othersOf, s)) rows.push({ label: 'Việc khác', fill: function (td, i) { othersOf(s, i).forEach(function (x) { td.appendChild(otherNode(x)); }); } });
      if (s === 'Tiếng Anh') { var seenW = {}; W.weekly.forEach(function (w) { var k = wLabel(w).toLowerCase(); if (seenW[k] && !w.vals && !w.lines && !w.links) return; seenW[k] = 1; rows.push({ label: wLabel(w), wk: w }); }); }
      var seenL = {};
      rows.forEach(function (row, k) {
        var r = tb.insertRow(), lk = s + '|' + (row.label || 'Phiếu'); seenL[lk] = (seenL[lk] || 0) + 1; if (seenL[lk] > 1) lk += '#' + seenL[lk];
        if (!k) { r.className = 'kq-hwfirst'; var sh = el('th', 'kq-hwsubj', s); sh.rowSpan = rows.length; r.appendChild(sh); }
        var lh = el('th', 'kq-hwl', row.label); r.appendChild(lh);
        if (row.wk) { var td = r.insertCell(); td.colSpan = W.days.length; td.className = 'kq-hwwk'; weeklyValue(td, row.wk); if (td.firstChild) doneBox(td, site + '|' + W.monday + '|tuần|' + lk, W.monday); }
        else dayCells(r, row.fill, lk);
      });
    });
    function otherNode(x) {
      var s = el('span', 'kq-vo', '• ' + x.text), sf = hwStory(x.text); s.title = x.text;
      if (sf) { s.appendChild(document.createTextNode(' ')); var sa = el('a', 'kq-hwlink', 'Story Fun ' + sf.n + ' ↗'); sa.href = sf.url; sa.target = '_blank'; sa.rel = 'noopener'; s.appendChild(sa); }
      return s;
    }
    function weeklyValue(td, w) {
      var sf = hwStory(w.label);
      if (w.lines) w.lines.forEach(function (x) { x = x.replace(/^[-–•]\s*/, ''); var ru = hwRazUrl(x), sp = el('span', 'kq-v'); if (ru) { var ra = el('a', 'kq-hwlink', x); ra.href = ru; ra.target = '_blank'; ra.rel = 'noopener'; ra.title = 'Mở bài đọc trên Google Drive'; sp.appendChild(ra); } else sp.textContent = x; td.appendChild(sp); });
      else if (w.links) w.links.forEach(function (x) { var sp = el('span', 'kq-v'), la = el('a', 'kq-hwlink', (x.label && x.label !== 'Link' ? hwBookName(x.label) : hwHost(x.url)) + ' ↗'); la.href = x.url; la.target = '_blank'; la.rel = 'noopener'; la.title = x.url; sp.appendChild(la); td.appendChild(sp); });
      else if (w.vals) td.appendChild(document.createTextNode(w.vals.join(' · ')));
      else if (w.text) td.appendChild(document.createTextNode(w.text));
      else if (w.link || sf) { var u = w.link || sf.url, la = el('a', 'kq-hwlink', 'Mở ' + hwHost(u) + ' ↗'); la.href = u; la.target = '_blank'; la.rel = 'noopener'; if (sf) la.title = 'Thư mục Story Fun ' + sf.n + ' (sách, audio, đáp án)'; td.appendChild(la); }
      else if (w.sheet && w.att) td.appendChild(hwA(site, w.id, '📄', 'Mở thông báo có phiếu'));
      else if (w.due == null) td.appendChild(document.createTextNode(w.sheet ? 'Hoàn thành phiếu' : '✓'));
      if (w.due != null && W.days[w.due]) { var dd = W.days[w.due]; td.appendChild(el('span', 'kq-hwdue', 'Nộp ' + DN[dWday(dd)] + ' ' + dFmt(dd))); }      // the day the cô collects it
    }
    function wLabel(w) { return (w.sheet && w.att ? '📄 ' : (w.link || w.links) ? '🔗 ' : '') + (w.vals ? hwBookName(w.label) : w.label); }
    var hasOthers = W.others.some(function (o) { return o.length; }), after = [];
    var ocats = HW_OCATS.filter(function (c) { return W.others.some(function (o) { return o.some(function (x) { return hwOtherCat(x) === c; }); }); });
    if (MOBILE) {                    // phone: the grid keeps only the day columns; sheet names and Việc khác are listed under it
      if (W.sheets.some(function (d) { return d.length; })) {
        var sb = el('div', 'kq-hwblock'); sb.appendChild(el('h3', '', 'Phiếu'));
        subjects.forEach(function (s) {
          if (!W.days.some(function (d, i) { return sheetsOf(s, i).length; })) return;
          sb.appendChild(el('h4', '', s));
          W.days.forEach(function (d, i) {
            sheetsOf(s, i).forEach(function (x) {
              var row = el('div', 'kq-hwitem'), a = (x.img || x.att) ? hwA(site, x.id, (x.img ? '🖼️ ' : '📄 ') + x.text, x.img ? 'Mở thông báo xem ảnh' : 'Mở thông báo có phiếu') : el('span', 'kq-hwsheetx', x.text); if (x.img || x.att) a.className = 'kq-hwsheet';
              row.appendChild(el('b', '', DN[dWday(d)] + ' ' + dFmt(d))); row.appendChild(a); sb.appendChild(row);
            });
          });
        });
        after.push(sb);
      }
      if (bookTasks.length) {
        var bb = el('div', 'kq-hwblock'); bb.appendChild(el('h3', '', '✏️ Bài tập theo sách (Tiếng Anh)'));
        bookTasks.map(function (x) { return x.book; }).filter(function (x, k, a) { return a.indexOf(x) === k; }).forEach(function (bk) {
          bb.appendChild(el('h4', '', bk));
          bookTasks.filter(function (x) { return x.book === bk; }).sort(function (x, y) { return x.i - y.i; }).forEach(function (x) {
            var row = el('div', 'kq-hwitem'); row.appendChild(el('b', '', DN[dWday(W.days[x.i])] + ' ' + dFmt(W.days[x.i]))); row.appendChild(el('span', 'kq-vo', '• ' + x.text)); bb.appendChild(row);
          });
        });
        after.push(bb);
      }
      if (hasOthers) {
        var ob = el('div', 'kq-hwblock'); ob.appendChild(el('h3', '', 'Việc khác'));
        ocats.forEach(function (c) {
          ob.appendChild(el('h4', '', c));
          W.days.forEach(function (d, i) { W.others[i].forEach(function (x) { if (hwOtherCat(x) !== c) return; var row = el('div', 'kq-hwitem'); row.appendChild(el('b', '', DN[dWday(d)] + ' ' + dFmt(d))); row.appendChild(otherNode(x)); doneBox(row, site + '|' + d + '|' + OGRP[c] + '|Việc khác|' + x.text, d, true); ob.appendChild(row); }); });
        });
        after.push(ob);
      }
    }
    wrap.appendChild(t); card.appendChild(wrap); after.forEach(function (n) { card.appendChild(n); }); body.appendChild(card);
    var foot = el('p', 'kq-hwnote'); foot.style.marginTop = '10px';
    foot.textContent = 'Bảng được tách tự động từ nội dung thông báo của cô giáo; số trang ghi đúng như trong thông báo. Biểu tượng 📄 là phiếu có file đính kèm trong thông báo, 🖼️ là ảnh cô gửi kèm (bấm để mở thông báo); phiếu không có biểu tượng (trên điện thoại là 📝) là phiếu cô chỉ ghi tên, không gửi file kèm. Nếu thấy thiếu hay sai, hãy mở thông báo gốc để đối chiếu.';
    foot.textContent += ' Ô vuông ở góc mỗi ô: đánh dấu đã làm xong (lưu trên trình duyệt của máy này).';
    body.appendChild(foot);
  }
  async function openWeek() {                      // load what the chosen week needs, then draw (twice if a PDF has to be read)
    var site = HW.kid, my = ++HW.seq;
    try {
      if (!HW.week) { status('Đang đọc thông báo của ' + (HW.names[site] || 'bé') + '…', 0.3); await hwFetch(site, 1); if (my !== HW.seq) return; HW.week = hwDefaultWeek(site); }
      HW.busy = true; renderHW();
      await hwEnsureWeek(site, HW.week);
      HW.busy = false;
      if (my !== HW.seq) return;
      renderHW();
      var wk = hwPickWeekly(hwSite(site).items.filter(function (it) { return hwWeekOf(it) === HW.week; }));
      if (wk && (!HW.pdf[site + ':' + wk.id] || HW.pdf[site + ':' + wk.id].state === 'loading')) {
        var p = hwLoadPdf(site, wk); renderHW(); await p; if (my !== HW.seq) return;
        renderHW();
      }
    } catch (e) { HW.busy = false; status('Có lỗi khi tải bài về nhà: ' + (e && e.message ? e.message : e) + '. Hãy thử "Tải lại".'); }
  }
  async function openHW(fresh) {
    if (fresh) { HW.ann = {}; HW.pdf = {}; HW.pdfP = {}; HW.week = null; }
    state.screen = 'hw'; HW.seq++; ov.classList.add('kq-hw');
    ov.querySelector('.kq-title').textContent = 'Bài về nhà'; meta.style.display = 'none'; hwBtn.textContent = 'Xem điểm thi'; saveBtn.style.display = 'none';
    if (!HW.sites.length) { renderHW(); return; }
    status('Đang đọc thông báo của cô giáo…', 0.1);
    try {
      if (!HW.kid || HW.sites.indexOf(HW.kid) < 0) HW.kid = HW.sites[0];
      HW.stamp = stamp(new Date()); meta.replaceChildren(stampChip('Cập nhật lúc ', HW.stamp), el('span', 'kq-src', 'Dữ liệu từ thông báo trên id.aschool.edu.vn')); meta.style.display = '';
      await openWeek();
    } catch (e) { status('Có lỗi khi tải bài về nhà: ' + (e && e.message ? e.message : e) + '. Hãy thử "Tải lại".'); }
  }
  function closeHW() {
    state.screen = 'scores'; HW.seq++; ov.classList.remove('kq-hw');
    ov.querySelector('.kq-title').textContent = 'Thay đổi qua các bài kiểm tra'; hwBtn.textContent = 'Xem bài về nhà'; saveBtn.style.display = '';
    meta.style.display = ''; meta.replaceChildren(stampChip('Cập nhật lúc ', UPDATED), el('span', 'kq-src', 'Dữ liệu từ id.aschool.edu.vn'));
    if (ROWS.length) rerender(false); else load();
  }
// HW-UI>>

  var resizeT; window.addEventListener('resize', function () { clearTimeout(resizeT); resizeT = setTimeout(function () { if (ov.style.display === 'none') return; if (state.screen === 'hw') { if (HW.sites.length && HW.kid) renderHW(); } else if (ROWS.length) rerender(true); }, 250); });

  async function load(auto) {      // auto: first run after the bookmark is pressed, which opens Bài về nhà
    try {
      if (SNAP) {
        d3 = window.d3; fmt(); ROWS = SNAP.rows; computeChanges(); Object.assign(state, SNAP.state || {});
        meta.replaceChildren(stampChip('Bản lưu lúc ', SNAP.saved), el('span', 'kq-snapnote', 'Muốn xem điểm mới: mở công cụ trên máy tính và lưu bản mới.'));
        render(); return;
      }
      saveBtn.disabled = true; hwBtn.disabled = true; savedMsg.textContent = '';
      status('Đang chuẩn bị…', 0.02);
      d3 = await loadD3(); fmt();
      status('Đang tìm danh sách con trong tài khoản…', 0.05);
      var sites = await discoverSites();
      if (sites === null) { status('Không xác định được tài khoản đang đăng nhập. Hãy đăng nhập id.aschool.edu.vn, mở trang cá nhân của bạn rồi bấm lại nút này.'); return; }
      if (!sites.length) { status('Không tìm thấy không gian học sinh nào trong tài khoản này. Hãy chắc chắn bạn đăng nhập bằng tài khoản phụ huynh.'); return; }
      var all = [], seenCode = {};
      sites = sites.filter(function (s) { return !cache.dup[s]; });
      // Fast start into Bài về nhà: when every child's name is already known from an earlier run, open it right away
      // and read the test scores only if "Xem điểm thi" is pressed.
      if (auto && cache.hw && sites.every(function (s) { return cache.hw[s]; })) {
        sites.forEach(function (s) { HW.names[s] = cache.hw[s].n; HW.count[s] = cache.hw[s].c; });
        HW.sites = sites.filter(function (s) { return HW.count[s]; }).sort(function (x, y) { return String(HW.names[x]).localeCompare(String(HW.names[y]), 'vi'); });
        if (HW.sites.length) { hwBtn.disabled = false; openHW(false); return; }
      }
      for (var i = 0; i < sites.length; i++) {
        var base = i / sites.length, span = 1 / sites.length;
        status('Đang đọc kết quả kiểm tra (' + (i + 1) + '/' + sites.length + ')… Lần đầu có thể mất 2–3 phút, các lần sau nhanh hơn.', 0.05 + 0.95 * base);
        var items = await scrapeSite(sites[i], function (f) { var bar = body.querySelector('.kq-progress i'); if (bar) bar.style.width = Math.round((0.05 + 0.95 * (base + span * f)) * 100) + '%'; });
        var code = items.length ? items[0].candidate_student_code : null;
        if (items.length) { HW.names[sites[i]] = items[0].candidate_name || ''; HW.count[sites[i]] = items.length; }
        if (code && seenCode[code]) {
          // same child in two spaces: keep the space with more tests
          if (items.length > seenCode[code].n) { cache.dup[seenCode[code].site] = 1; all = all.filter(function (it) { return it.candidate_student_code !== code; }); seenCode[code] = { site: sites[i], n: items.length }; all = all.concat(items); }
          else cache.dup[sites[i]] = 1;
        } else { if (code) seenCode[code] = { site: sites[i], n: items.length }; all = all.concat(items); }
      }
      Object.keys(seenCode).forEach(function (c) { EV.site[c] = seenCode[c].site; });      // the space of each child, for Đánh giá định kỳ
      cache.hw = {}; sites.forEach(function (s) { if (!cache.dup[s]) cache.hw[s] = { n: HW.names[s] || '', c: HW.count[s] || 0 }; });
      saveCache();
      ROWS = normalize(all); computeChanges();
      // Last-updated time as a highlighted chip: hh:mm · dd/mm/yyyy
      UPDATED = stamp(new Date());
      meta.replaceChildren(stampChip('Cập nhật lúc ', UPDATED), el('span', 'kq-src', 'Dữ liệu từ id.aschool.edu.vn'));
      HW.sites = sites.filter(function (s) { return !cache.dup[s] && HW.count[s]; }).sort(function (x, y) { return String(HW.names[x]).localeCompare(String(HW.names[y]), 'vi'); }); if (HW.kid && HW.sites.indexOf(HW.kid) < 0) HW.kid = null;
      render(); saveBtn.disabled = !ROWS.length; hwBtn.disabled = !HW.sites.length;
      if (auto && HW.sites.length) openHW(false);
    } catch (e) { status('Có lỗi khi tải dữ liệu: ' + (e && e.message ? e.message : e) + '. Hãy thử "Tải lại".'); }
  }
  // ---------- saved ranks: backup to a file and restore from it ----------
  // aschool no longer gives ranks for tests of past school years, so the ranks this browser has read are the only copy.
  // They can be written to a small file and read back in another browser or after its data was cleared.
  var RANK_FILE_TYPE = 'kq-rank-backup';
  function rankCount() { return Object.keys(cache.detail).filter(function (k) { var d = cache.detail[k]; return d && d.position_rank && d.total_count; }).length; }
  function rankBox() {
    var box = el('section', 'kq-rankbox'), n = rankCount();
    box.appendChild(el('h2', '', 'Thứ hạng đã lưu'));
    box.appendChild(el('p', '', 'Trình duyệt này đang giữ thứ hạng của ' + n + ' bài thi. aschool không còn cung cấp thứ hạng các bài của năm học cũ, nên hãy sao lưu ra tệp để khôi phục khi đổi máy, đổi trình duyệt hoặc lỡ xoá dữ liệu trình duyệt.'));
    var acts = el('div', 'kq-rankacts'), bk = el('button', 'kq-btn', '⬇ Sao lưu thứ hạng'), rs = el('button', 'kq-btn', '⬆ Khôi phục thứ hạng');
    bk.type = rs.type = 'button'; bk.disabled = !n;
    var file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.hidden = true;
    var msg = el('p', 'kq-rankmsg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
    bk.onclick = function () { var r = backupRanks(); msg.replaceChildren(document.createTextNode('Đã lưu tệp '), el('b', '', r.file), document.createTextNode(' (' + r.n + ' thứ hạng) vào thư mục Tải xuống. Giữ tệp này ở nơi an toàn, ví dụ Zalo › Cloud của tôi.')); };
    rs.onclick = function () { file.value = ''; file.click(); };
    file.onchange = function () {
      var f = file.files && file.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var r = restoreRanks(String(rd.result || ''));
        if (r.error) { msg.textContent = r.error; return; }
        if (!r.added) { msg.textContent = 'Tệp có ' + r.total + ' thứ hạng, trình duyệt này đã có đủ, không cần thêm.'; return; }
        msg.textContent = 'Đã khôi phục ' + r.added + ' thứ hạng (tệp có ' + r.total + '). Đang tải lại kết quả…';
        setTimeout(function () { load(); }, 800);
      };
      rd.onerror = function () { msg.textContent = 'Không đọc được tệp. Hãy thử lại.'; };
      rd.readAsText(f);
    };
    acts.appendChild(bk); acts.appendChild(rs); acts.appendChild(file);
    box.appendChild(acts); box.appendChild(msg);
    return box;
  }
  function backupRanks() {
    var detail = {}, n = 0;
    Object.keys(cache.detail).forEach(function (k) { var d = cache.detail[k]; if (d && d.position_rank && d.total_count) { detail[k] = { position_rank: d.position_rank, total_count: d.total_count, average_test_score: d.average_test_score }; n++; } });
    var now = new Date(), two = function (x) { return String(x).padStart(2, '0'); };
    var file = 'thu-hang-aschool-' + now.getFullYear() + two(now.getMonth() + 1) + two(now.getDate()) + '.json';
    var data = JSON.stringify({ type: RANK_FILE_TYPE, ver: VERSION, saved: stamp(now), count: n, detail: detail }, null, 1);
    var url = URL.createObjectURL(new Blob([data], { type: 'application/json;charset=utf-8' }));
    var a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return { file: file, n: n };
  }
  function restoreRanks(text) {
    var j; try { j = JSON.parse(text); } catch (e) { return { error: 'Tệp này không phải tệp sao lưu thứ hạng (không đọc được nội dung).' }; }
    // Accepts the backup file, or a bare copy of the cache's detail object.
    var src = j && j.type === RANK_FILE_TYPE ? j.detail : (j && j.detail && typeof j.detail === 'object' ? j.detail : j);
    if (!src || typeof src !== 'object' || Array.isArray(src)) return { error: 'Tệp này không phải tệp sao lưu thứ hạng.' };
    var isNum = function (v) { return v != null && v !== '' && isFinite(+v) && +v > 0; };
    var total = 0, added = 0;
    Object.keys(src).forEach(function (k) {
      var d = src[k];
      if (!/^\d+-\d+$/.test(k) || !d || !isNum(d.position_rank) || !isNum(d.total_count) || +d.position_rank > +d.total_count) return;
      total++;
      var c = cache.detail[k]; if (c && c.position_rank && c.total_count) return;      // never replace a rank this browser read itself
      cache.detail[k] = { position_rank: String(d.position_rank), total_count: String(d.total_count), average_test_score: d.average_test_score == null ? null : String(d.average_test_score) };
      added++;
    });
    if (!total) return { error: 'Không tìm thấy thứ hạng nào trong tệp này.' };
    if (added) saveCache();
    return { total: total, added: added };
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

  load(true);
})();
