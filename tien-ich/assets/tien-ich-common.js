/* =====================================================================
   TIỆN ÍCH HỌC TẬP — hàm dùng chung (gochoctap.vn/tien-ich), 08/12/2026
   window.TI:
     TI.toanManHinh(phanTu)   bật/tắt toàn màn hình (Fullscreen API; iPhone không hỗ trợ thì phóng khung kín cửa sổ)
     TI.am.click/ok/sai/ting/chuong/tach   âm thanh phản hồi bằng Web Audio API (không dùng tệp mp3)
     TI.am.bat / TI.am.doi()  bật/tắt âm, nhớ trong localStorage
     TI.luu(khoa, giaTri) / TI.doc(khoa, macDinh)   lưu/đọc JSON trong localStorage (khoá tự thêm tiền tố "ti:")
     TI.noi(chu, ngonNgu)     đọc thành tiếng (speechSynthesis), ví dụ 'vi-VN', 'en-US', 'en-GB'
     TI.bao(chu)              thông báo nhỏ ở đáy màn hình
     TI.taiXuong(blob, ten)   tải tệp về máy
     TI.e(chu)                thoát ký tự HTML
   Nút có thuộc tính data-ti-tmh tự bật toàn màn hình cho khung .ti-tool gần nhất.
   ===================================================================== */
(function () {
  'use strict';
  var TI = window.TI = window.TI || {};
  var TIEN_TO = 'ti:';

  TI.e = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };

  /* ---------- localStorage an toàn (chế độ riêng tư / đầy bộ nhớ thì bỏ qua) ---------- */
  TI.doc = function (khoa, macDinh) {
    try { var v = localStorage.getItem(TIEN_TO + khoa); return v == null ? macDinh : JSON.parse(v); } catch (e) { return macDinh; }
  };
  TI.luu = function (khoa, giaTri) {
    try { localStorage.setItem(TIEN_TO + khoa, JSON.stringify(giaTri)); return true; } catch (e) { return false; }
  };
  TI.xoa = function (khoa) { try { localStorage.removeItem(TIEN_TO + khoa); } catch (e) {} };

  /* ---------- Thông báo nhỏ ---------- */
  var henBao = 0;
  TI.bao = function (chu) {
    var el = document.getElementById('tiBao');
    if (!el) { el = document.createElement('div'); el.id = 'tiBao'; el.className = 'ti-bao'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = chu; el.classList.add('hien');
    clearTimeout(henBao); henBao = setTimeout(function () { el.classList.remove('hien'); }, 2200);
  };

  /* ---------- Âm thanh Web Audio ---------- */
  var ctx = null;
  function layCtx() {
    if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  TI.layAudio = layCtx;
  function not(f, luc, dai, kieu, to, f2) {
    if (!TI.am.bat) return;
    var a = layCtx(); if (!a) return;
    var t = a.currentTime + (luc || 0), o = a.createOscillator(), g = a.createGain();
    o.type = kieu || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dai);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(to || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dai + 0.03);
  }
  TI.am = {
    bat: TI.doc('am', true) !== false,
    doi: function () { TI.am.bat = !TI.am.bat; TI.luu('am', TI.am.bat); return TI.am.bat; },
    click: function () { not(660, 0, 0.06, 'triangle', 0.08); },
    tach: function () { not(1800, 0, 0.025, 'square', 0.05); },
    ok: function () { not(660, 0, 0.12, 'sine', 0.12); not(990, 0.08, 0.16, 'sine', 0.1); },
    sai: function () { not(220, 0, 0.18, 'triangle', 0.1, 160); },
    ting: function () { not(1318, 0, 0.35, 'sine', 0.12); not(1760, 0.06, 0.4, 'sine', 0.07); },
    chuong: function (lan) {   /* chuông báo hết giờ: 3 hồi rõ, đủ to cho máy chiếu */
      lan = lan || 3;
      for (var i = 0; i < lan; i++) { not(880, i * 0.7, 0.6, 'sine', 0.22); not(1320, i * 0.7 + 0.02, 0.55, 'sine', 0.12); not(660, i * 0.7 + 0.25, 0.45, 'triangle', 0.12); }
    },
    thang: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { not(f, i * 0.12, 0.4, 'triangle', 0.1); }); }
  };

  /* ---------- Đọc thành tiếng ---------- */
  var giong = [];
  function napGiong() { try { giong = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { giong = []; } }
  if (window.speechSynthesis) { napGiong(); try { speechSynthesis.onvoiceschanged = napGiong; } catch (e) {} }
  TI.coGiong = function (ngonNgu) {
    if (!giong.length) napGiong();
    var g = ngonNgu.toLowerCase();
    return giong.some(function (v) { return (v.lang || '').toLowerCase().replace('_', '-').indexOf(g) === 0; });
  };
  TI.noi = function (chu, ngonNgu, tocDo) {
    if (!window.speechSynthesis) { TI.bao('Trình duyệt chưa hỗ trợ đọc thành tiếng'); return false; }
    ngonNgu = ngonNgu || 'vi-VN';
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(chu); u.lang = ngonNgu; u.rate = tocDo || (ngonNgu === 'vi-VN' ? 0.95 : 0.9);
      if (!giong.length) napGiong();
      var hop = giong.filter(function (v) { return (v.lang || '').toLowerCase().replace('_', '-') === ngonNgu.toLowerCase(); });
      if (!hop.length) hop = giong.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(ngonNgu.slice(0, 2).toLowerCase()) === 0; });
      if (hop.length) u.voice = hop[0];
      else if (ngonNgu === 'vi-VN' && giong.length) TI.bao('Máy chưa có giọng đọc tiếng Việt, có thể đọc chưa chuẩn');
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  };

  /* ---------- Toàn màn hình ---------- */
  function dangTmh() { return !!(document.fullscreenElement || document.webkitFullscreenElement) || !!document.querySelector('.gia-toan-mh'); }
  TI.dangToanManHinh = dangTmh;
  TI.toanManHinh = function (el) {
    var d = document;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
      var gia = d.querySelector('.gia-toan-mh');
      if (gia) { gia.classList.remove('gia-toan-mh'); d.body.style.overflow = ''; capNhatNutTmh(); return; }
      var f = el.requestFullscreen || el.webkitRequestFullscreen;
      if (f) { var kq = f.call(el); if (kq && kq.catch) kq.catch(function () { giaLap(el); }); }
      else giaLap(el);
    } catch (e) { giaLap(el); }
  };
  function giaLap(el) { el.classList.add('gia-toan-mh'); document.body.style.overflow = 'hidden'; capNhatNutTmh(); }
  var BIEU_MO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var BIEU_THU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  function capNhatNutTmh() {
    var dang = dangTmh();
    document.querySelectorAll('[data-ti-tmh]').forEach(function (b) {
      b.innerHTML = (dang ? BIEU_THU : BIEU_MO) + '<span>' + (dang ? 'Thoát toàn màn hình' : 'Toàn màn hình') + '</span>';
      b.setAttribute('aria-pressed', dang ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('ti-toan-man-hinh', { detail: { dang: dang } }));
  }
  document.addEventListener('fullscreenchange', capNhatNutTmh);
  document.addEventListener('webkitfullscreenchange', capNhatNutTmh);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var g = document.querySelector('.gia-toan-mh'); if (g) { g.classList.remove('gia-toan-mh'); document.body.style.overflow = ''; capNhatNutTmh(); } }
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ti-tmh]'); if (!b) return;
    var khung = b.closest('.ti-tool') || document.querySelector('.ti-tool'); if (khung) TI.toanManHinh(khung);
  });

  /* ---------- Tải tệp ---------- */
  TI.taiXuong = function (blob, ten) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  };

  /* ---------- Trộn mảng (Fisher–Yates) ---------- */
  TI.tron = function (mang) {
    var a = mang.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  /* ---------- Đầu trang gọn trên điện thoại (20/12/2026): đoạn giới thiệu 3 dòng + nút Xem thêm ---------- */
  function heroGon() {
    var p = document.querySelector('.ti-hero p, .bc-hero p, .gt-hero p, .ct-hero p'); if (!p || p.dataset.gon) return;
    p.dataset.gon = '1';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ti-hero-them'; b.setAttribute('aria-expanded', 'false'); b.textContent = 'Xem thêm';
    p.insertAdjacentElement('afterend', b);
    function kiem() { if (p.classList.contains('mo')) return; b.hidden = p.scrollHeight <= p.clientHeight + 2; }
    b.addEventListener('click', function () {
      var mo = p.classList.toggle('mo'); b.textContent = mo ? 'Thu gọn' : 'Xem thêm'; b.setAttribute('aria-expanded', mo ? 'true' : 'false');
    });
    kiem(); window.addEventListener('resize', kiem);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(kiem);
  }
  function khoiDong() { capNhatNutTmh(); heroGon(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong); else khoiDong();
})();
