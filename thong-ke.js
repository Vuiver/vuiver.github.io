/* ============================================================
   THỐNG KÊ TRUY CẬP — gia phả & Góc học tập (bản 2, 23/12/2026)
   ------------------------------------------------------------
   Mỗi lần mở trang (kể cả chuyển trang bằng pushState) gửi MỘT gói nhỏ
   tới Apps Script (lệnh tkGhi). Không gửi họ tên, tài khoản hay nội dung
   người dùng nhập; chỉ có:
     - khách : mã ngẫu nhiên lưu trong localStorage của trình duyệt
     - phiên : mới sau 30 phút không hoạt động hoặc sang ngày mới
     - ip    : địa chỉ IP công khai của đường truyền (từ bản 2). Apps Script
               không cho biết IP của nơi gọi, nên trình duyệt tự hỏi một dịch
               vụ “IP của tôi” (IP_NGUON bên dưới) rồi gửi kèm. Kết quả nhớ
               10 phút trong localStorage (tk_ip). Tra không được (mất mạng,
               bị tiện ích chặn) thì gói vẫn gửi như cũ, chỉ để trống ip,
               2 phút sau mới thử tra lại.
   Không tính: /update (quản trị), trình duyệt tự động/bot, localhost,
   trang nằm trong khung (iframe) khi trang cha đã đếm, và máy đã bấm
   "Không tính máy này" (mở bất kỳ trang nào với ?tk=tat, bật lại ?tk=bat).
   Tệp được deploy_firebase.py chèn vào mọi trang HTML lúc triển khai,
   kèm data-site="giapha" hoặc "gocontap"; tệp gốc trong Data/ không đổi.
   ============================================================ */
(function () {
  'use strict';
  if (window.__tk5su) return;
  window.__tk5su = 1;

  var API = 'https://script.google.com/macros/s/AKfycbwzZKqLzO2A5pX-25h36nSwihcVWDOxYy-K5TiSvgEaXenEjsnXv2PoilWx6JDYnkdTMQ/exec';
  var PHIEN_PHUT = 30;
  var TOI_DA_MOI_TRANG = 60;

  // Địa chỉ IP công khai: hỏi lần lượt từng nguồn, nguồn đầu tiên trả được IP thì dùng, không hỏi tiếp.
  // Hai nguồn đầu chỉ chạy trên IPv4 nên trả IPv4; nguồn cuối nhận cả máy chỉ có IPv6.
  // Phần tử thứ hai: biểu thức lấy IP khi nguồn trả nhiều dòng (null = cả nội dung là IP).
  var IP_NGUON = [
    ['https://ipv4.icanhazip.com/', null],
    ['https://api.ipify.org/', null],
    ['https://www.cloudflare.com/cdn-cgi/trace', /^ip=(.+)$/m]
  ];
  var IP_HAN_MS = 2500;         // mỗi nguồn chờ tối đa bấy nhiêu
  var IP_CHO_MS = 1500;         // gói lượt xem chờ IP tối đa bấy nhiêu rồi vẫn gửi (để trống ip)
  var IP_NHO_MS = 10 * 60000;   // nhớ kết quả 10 phút, khỏi hỏi lại ở mỗi trang
  var IP_LOI_MS = 2 * 60000;    // tra không được thì 2 phút sau mới thử lại

  var the = document.currentScript;
  var SITE = (the && the.getAttribute('data-site')) || (/gochoctap|gocontap/i.test(location.hostname) ? 'gocontap' : 'giapha');

  function doc(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ghi(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function xoa(k) { try { localStorage.removeItem(k); } catch (e) { } }

  // Bật / tắt đếm cho máy này: ?tk=tat hoặc ?tk=bat
  try {
    var lenh = new URLSearchParams(location.search).get('tk');
    if (lenh === 'tat') ghi('tk_bo_qua', '1');
    else if (lenh === 'bat') xoa('tk_bo_qua');
  } catch (e) { }

  var ua = navigator.userAgent || '';
  if (doc('tk_bo_qua') === '1') return;
  if (navigator.webdriver) return;
  if (/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|prerender|facebookexternalhit|preview/i.test(ua)) return;
  if (location.protocol === 'file:' || /^(localhost|127\.|10\.|192\.168\.|\[?::1)/.test(location.hostname)) return;
  // Trang con trong khung: trang cha đã có bộ đếm thì thôi, tránh đếm hai lần
  try { if (window.top !== window && window.top.__tk5su) return; } catch (e) { }

  function maNgauNhien() {
    var s = '';
    try {
      var a = new Uint8Array(10);
      (window.crypto || window.msCrypto).getRandomValues(a);
      for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36);
    } catch (e) {
      s = (Math.random().toString(36) + Math.random().toString(36)).replace(/[^a-z0-9]/g, '');
    }
    return (s + Date.now().toString(36)).slice(0, 16);
  }

  function ngayVN(ms) {
    return new Date(ms + 7 * 3600000).toISOString().slice(0, 10);
  }

  function thietBi() {
    if (/iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
        (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'tb';
    if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return 'dt';
    return 'mt';
  }
  function heDieuHanh() {
    if (/Windows/i.test(ua)) return 'Windows';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'iOS';
    if (/Android/i.test(ua)) return 'Android';
    if (/CrOS/i.test(ua)) return 'ChromeOS';
    if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Khác';
  }
  function trinhDuyet() {
    if (/Zalo/i.test(ua)) return 'Zalo';
    if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';
    if (/coc_coc_browser/i.test(ua)) return 'Cốc Cốc';
    if (/Edg(e|A|iOS)?\//i.test(ua)) return 'Edge';
    if (/OPR\/|Opera/i.test(ua)) return 'Opera';
    if (/SamsungBrowser/i.test(ua)) return 'Samsung Internet';
    if (/Firefox|FxiOS/i.test(ua)) return 'Firefox';
    if (/Chrome|CriOS|Chromium/i.test(ua)) return 'Chrome';
    if (/Safari/i.test(ua)) return 'Safari';
    return 'Khác';
  }

  function duongDan() {
    var p = location.pathname || '/';
    try { p = decodeURI(p); } catch (e) { }
    p = p.toLowerCase().replace(/\/index(\.html)?$/, '/').replace(/\.html$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return (p || '/').slice(0, 120);
  }

  function nguon() {
    var r = '';
    try {
      if (document.referrer) {
        var h = new URL(document.referrer).hostname.toLowerCase();
        if (h && h !== location.hostname.toLowerCase()) r = h;
      }
    } catch (e) { }
    if (!r && /Zalo/i.test(ua)) r = 'zalo.app';
    if (!r && /FBAN|FBAV|FB_IAB/i.test(ua)) r = 'facebook.app';
    try {
      var u = new URLSearchParams(location.search).get('utm_source');
      if (u) r = 'utm:' + u.toLowerCase().slice(0, 40);
    } catch (e) { }
    return r.slice(0, 80);
  }

  // Khách & phiên
  var khach = doc('tk_k'), khachMoi = false;
  if (!khach || !/^[a-z0-9]{8,24}$/.test(khach)) { khach = maNgauNhien(); ghi('tk_k', khach); khachMoi = true; }

  function layPhien(epMoi) {
    var t = Date.now(), p = null;
    try { p = JSON.parse(doc('tk_p') || 'null'); } catch (e) { p = null; }
    var moi = epMoi || !p || !p.id || !p.t || t - p.t > PHIEN_PHUT * 60000 || ngayVN(p.t) !== ngayVN(t);
    if (moi) p = { id: maNgauNhien(), t: t };
    p.t = t;
    ghi('tk_p', JSON.stringify(p));
    return { id: p.id, moi: moi };
  }

  // ---- Địa chỉ IP công khai (bản 2) ----
  var ip = null;                // null: chưa biết · '': tra không được · còn lại: IP đã có
  var ipLuc = 0, ipDangTra = false;
  var hangCho = [], henCho = null;   // các gói lượt xem đang chờ IP

  function ipHopLe(s) {
    s = String(s == null ? '' : s).replace(/\s+/g, '').toLowerCase();
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(s)) return s;
    if (s.length <= 39 && /^[0-9a-f:]+$/.test(s) && s.split(':').length > 2) return s;
    return '';
  }

  function ipConMoi() {
    var tuoi = Date.now() - ipLuc;
    return ip !== null && tuoi >= 0 && tuoi < (ip ? IP_NHO_MS : IP_LOI_MS);
  }

  try {
    var ipNho = JSON.parse(doc('tk_ip') || 'null');
    if (ipNho && typeof ipNho.v === 'string' && typeof ipNho.t === 'number') {
      ip = ipHopLe(ipNho.v);
      ipLuc = ipNho.t;
      if (!ipConMoi()) ip = null;
    }
  } catch (e) { ip = null; }

  function xongIp(v) {
    ipDangTra = false;
    ip = v;
    ipLuc = Date.now();
    ghi('tk_ip', JSON.stringify({ v: v, t: ipLuc }));
    xaHang();
  }

  function thuNguon(i) {
    if (i >= IP_NGUON.length) { xongIp(''); return; }
    var het = false, ctl = null, henNguon = null;
    function chot(kq) {           // kq: IP hợp lệ, hoặc '' để sang nguồn kế
      if (het) return;
      het = true;
      clearTimeout(henNguon);
      if (kq) xongIp(kq); else thuNguon(i + 1);
    }
    try { ctl = new AbortController(); } catch (e) { ctl = null; }
    henNguon = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) { } chot(''); }, IP_HAN_MS);
    try {
      var tuy = { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' };
      if (ctl) tuy.signal = ctl.signal;
      fetch(IP_NGUON[i][0], tuy)
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (t) {
          var m = IP_NGUON[i][1] ? IP_NGUON[i][1].exec(t) : [t, t];
          chot(m ? ipHopLe(m[1]) : '');
        })
        .catch(function () { chot(''); });
    } catch (e) { chot(''); }
  }

  // Bảo đảm đang có (hoặc đang tra) một IP còn mới
  function traIp() {
    if (ipDangTra) return;
    if (ipConMoi()) return;
    ip = null;
    if (typeof fetch !== 'function') { xongIp(''); return; }
    ipDangTra = true;
    thuNguon(0);
  }

  function guiDi(goi) {
    var noi = JSON.stringify(goi);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([noi], { type: 'text/plain;charset=UTF-8' }))) return;
    } catch (e) { }
    try {
      fetch(API, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: noi });
    } catch (e) { }
  }

  // Gửi ngay nếu đã biết IP (hoặc đã biết là tra không được); chưa biết thì chờ tối đa IP_CHO_MS
  function phat(goi) {
    traIp();
    if (ip !== null) { if (ip) goi.ip = ip; guiDi(goi); return; }
    hangCho.push(goi);
    if (!henCho) henCho = setTimeout(xaHang, IP_CHO_MS);
  }
  function xaHang() {
    if (henCho) { clearTimeout(henCho); henCho = null; }
    var ds = hangCho;
    hangCho = [];
    for (var i = 0; i < ds.length; i++) { if (ip) ds[i].ip = ip; guiDi(ds[i]); }
  }

  var daGui = 0, duongCuoi = null, hen = null;

  function khongDem(p) { return SITE === 'giapha' && /^\/update(\/|$)/.test(p); }

  function gui() {
    hen = null;
    var p = duongDan();
    if (p === duongCuoi || daGui >= TOI_DA_MOI_TRANG) return;
    if (khongDem(p)) return;
    duongCuoi = p;
    daGui++;
    var dauKhach = khachMoi && daGui === 1;   // khách mới: lượt đầu luôn mở phiên mới
    var ph = layPhien(dauKhach);
    var goi = {
      viec: 'tkGhi',
      s: SITE,
      p: p,
      t: String(document.title || '').replace(/\s+/g, ' ').trim().slice(0, 90),
      k: khach,
      ph: ph.id,
      m: dauKhach ? 2 : (ph.moi ? 1 : 0),
      r: ph.moi ? nguon() : '',
      d: thietBi(),
      b: trinhDuyet(),
      o: heDieuHanh(),
      w: Math.round(window.screen && screen.width || 0)
    };
    phat(goi);
  }

  function hen500() { if (hen) clearTimeout(hen); hen = setTimeout(gui, 500); }

  // Chuyển trang không tải lại (trang chủ Góc học tập, tab gia phả)
  ['pushState', 'replaceState'].forEach(function (ten) {
    var goc = history[ten];
    if (typeof goc !== 'function') return;
    history[ten] = function () {
      var kq = goc.apply(this, arguments);
      hen500();
      return kq;
    };
  });
  window.addEventListener('popstate', hen500);
  // Rời trang khi gói đầu còn chờ: gửi luôn (gói đang chờ IP cũng gửi, để trống ip)
  window.addEventListener('pagehide', function () { if (hen) { clearTimeout(hen); gui(); } xaHang(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') xaHang(); });
  // Vừa có mạng trở lại (đổi Wi-Fi, 4G): IP có thể đã khác, lượt xem sau sẽ tra lại
  window.addEventListener('online', function () { if (!ipDangTra) { ip = null; ipLuc = 0; xoa('tk_ip'); } });

  if (!khongDem(duongDan())) traIp();   // tra IP song song với 500 ms chờ gửi lượt xem đầu
  hen500();
})();
