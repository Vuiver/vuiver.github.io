/* =====================================================================
   Ô TÌM KIẾM TOÀN TRANG – gochoctap.vn (19/12/2026)
   Bấm nút có thuộc tính data-tim-kiem (nút kính lúp trên đầu trang chủ, thanh tìm trên điện thoại),
   hoặc phím Ctrl/⌘ + K, hoặc phím "/" để mở hộp tìm kiếm.
   Dữ liệu: /tim-kiem.json do Deploy/tim_kiem_gochoctap.py dựng lúc triển khai (chuyên mục, môn học,
   bài Toán, bài Tiếng Việt, Unit Tiếng Anh, đề kiểm tra, đề cương ôn tập, phiếu bài tập, trò chơi, tiện ích, hướng dẫn).
   Tìm không cần gõ dấu ("phan so" ra "phân số"), gõ thiếu chữ cuối vẫn ra ("nhan vo" ra "nhân với").
   Kiểu dáng: tim-kiem.css.
   ===================================================================== */
(function () {
  'use strict';
  if (window.TimKiem) return;

  var URL_CHI_MUC = '/tim-kiem.json';
  var KHOA_GAN_DAY = 'gc_tim_gan_day';
  var MOI_NHOM = 5;            // số kết quả mỗi nhóm trước khi bấm "Xem thêm"
  var TOI_DA_NHOM = 400;       // bấm "Xem thêm" thì hiện hết (chặn trên cho chắc)
  /* Điểm cộng theo nhóm: cùng mức khớp thì chuyên mục, môn học lên trước bài lẻ */
  var TRONG_SO = { cm: 9, mh: 8, sach: 5, tc: 5, ti: 4, pbt: 4, de: 4, dc: 4, toan: 3, tv: 3, ta: 3, hd: 2 };
  var MAU_NHOM = {
    cm: 'xanh', mh: 'xanh', toan: 'cam', tv: 'hong', ta: 'tim', de: 'la', dc: 'cam', pbt: 'lam',
    tc: 'vang', ti: 'lam', hd: 'tim', sach: 'la'
  };
  var DI_NHANH = [
    ['Toán lớp 1', '/toan-lop-1', 'toan'], ['Toán lớp 2', '/toan-lop-2', 'toan'], ['Toán lớp 3', '/toan-lop-3', 'toan'],
    ['Toán lớp 4', '/toan-lop-4', 'toan'], ['Toán lớp 5', '/toan-lop-5', 'toan'],
    ['Tiếng Việt 1–5', '/tieng-viet', 'tv'], ['Đề kiểm tra', '/de-thi', 'de'], ['Đề cương ôn tập', '/de-cuong-on-tap', 'dc'], ['Thi TIMO lớp 1', '/timo', 'cm'],
    ['Kangaroo IKMC', '/ikmc', 'cm'], ['Phiếu bài tập', '/phieu-bai-tap', 'pbt'], ['Trò chơi tư duy', '/tu-duy', 'tc'],
    ['Tiện ích', '/tien-ich', 'ti']
  ];
  var GOI_Y_TIM = ['phân số', 'bảng cửu chương', 'số thập phân', 'chính tả', 'Unit 1', 'sudoku', 'đề cuối kì 1', 'đồng hồ'];

  /* ---------- Biểu tượng ---------- */
  var SVG = {
    kinh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    xoa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    lui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    mui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
    dong_ho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    cm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
    mh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 2.5 8.5 12 13l9.5-4.5L12 4z"/><path d="M6.5 10.8v4.4c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.4"/></svg>',
    toan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 4.5v6M4 7.5h6M14.5 7.5h6M14.8 15.2l5.4 5.4M20.2 15.2l-5.4 5.4M4 15.5h6M4 19.5h6"/></svg>',
    tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5c2.8-1 5.5-.8 8 1 2.5-1.8 5.2-2 8-1v13c-2.8-1-5.5-.8-8 1-2.5-1.8-5.2-2-8-1z"/><path d="M12 6.5v13"/></svg>',
    ta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h9v7H8l-4 3z"/><path d="M13 9h7v7.5l-3-2h-4.5"/></svg>',
    de: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 11.5h4.5M9 15.8l1.8 1.8 3.7-3.7"/></svg>',
    dc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/></svg>',
    pbt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8.5" rx="2"/><path d="M7 14h10v6.5H7z"/></svg>',
    tc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 8.5h9a4.5 4.5 0 0 1 4.3 5.8l-.9 3a2.4 2.4 0 0 1-4 .9L13.8 16h-3.6l-2.1 2.2a2.4 2.4 0 0 1-4-.9l-.9-3a4.5 4.5 0 0 1 4.3-5.8z"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M17.5 13.5h.01"/></svg>',
    ti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17"/></svg>',
    hd: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/></svg>',
    sach: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h11.5"/></svg>'
  };

  /* ---------- Chữ: bỏ dấu, chuẩn hoá ---------- */
  function boDau(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  }
  /* "kì/kỳ", "tỉ/tỷ", "lí/lý", "mĩ/mỹ", "kĩ/kỹ", "sĩ/sỹ", "hi/hy": hai cách viết đều đúng, coi là một */
  function iY(s) { return s.replace(/(^| )([hklmst])i(?= |$)/g, '$1$2y'); }
  /* Chuỗi dùng để so khớp: chữ thường không dấu, chỉ chữ cái, chữ số; tách số dính sau vài chữ hay gõ liền
     ("lop3" → "lop 3", "bai38" → "bai 38", "tv3" → "tv 3"); "A4", "Pre A1" thì giữ nguyên */
  function chuan(s) {
    var t = boDau(s).replace(/[^a-z0-9]+/g, ' ').replace(/\b(lop|bai|tap|tuan|tiet|unit|toan|tv|ta|de|ky|ki)(\d)/g, '$1 $2').trim();
    t = iY(iY(t));
    return t ? ' ' + t + ' ' : ' ';
  }
  /* Cùng độ dài với chuỗi gốc (từng ký tự một) để tô sáng đúng chỗ */
  function chuanViTri(s) {
    var kq = '';
    for (var i = 0; i < s.length; i++) {
      var c = boDau(s.charAt(i));
      kq += (c.length === 1 && /[a-z0-9]/.test(c)) ? c : ' ';
    }
    return iY(iY(kq));
  }
  var TU_VIET_TAT = { tv: 'tieng viet', ta: 'tieng anh', gk: 'giua ky', ck: 'cuoi ky', hk: 'hoc ky', sgk: 'sach giao khoa', pbt: 'phieu bai tap' };
  function tachTu(q) {
    var ds = chuan(q).trim().split(' ').filter(Boolean), kq = [];
    ds.forEach(function (t) { (TU_VIET_TAT[t] ? TU_VIET_TAT[t].split(' ') : [t]).forEach(function (x) { kq.push(x); }); });
    return kq;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (k) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k]; });
  }

  /* ---------- Dữ liệu ---------- */
  var DL = null, dangTai = null, loiTai = false;
  function taiChiMuc() {
    if (DL) return Promise.resolve(DL);
    if (dangTai) return dangTai;
    loiTai = false;
    dangTai = fetch(URL_CHI_MUC, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var nhom = j.nhom || {};
        DL = {
          nhom: nhom,
          ds: (j.ds || []).map(function (d, i) {
            return {
              i: i, n: d[0], ten: d[1], phu: d[2] || '', url: d[3], ic: d[5] || '',
              T: chuan(d[1]), E: chuan(d[1] + ' ' + (d[2] || '') + ' ' + (d[4] || '') + ' ' + (nhom[d[0]] || ''))
            };
          }).map(function (m) {
            /* Lớp của mục: đúng một lớp 1–5 thì ghi lại ("Toán lớp 4", "Lớp 3"); "lớp 1–5" hay không nói lớp thì để trống */
            var ds = {}, re = / lop ([1-5])( [1-5])? /g, k;
            while ((k = re.exec(m.E))) { if (k[2]) { ds = null; break; } ds[k[1]] = 1; re.lastIndex--; }
            var c = ds ? Object.keys(ds) : [];
            m.lop = c.length === 1 ? c[0] : '';
            return m;
          })
        };
        dangTai = null;
        return DL;
      })
      .catch(function (e) { dangTai = null; loiTai = true; throw e; });
    return dangTai;
  }

  /* ---------- Chấm điểm ---------- */
  var coDau = '', lopTim = '', baiSo = '';
  function diemMuc(m, tu, chiTron) {
    var d = 0;
    for (var k = 0; k < tu.length; k++) {
      var t = tu[k], laSo = /^\d+$/.test(t), w = ' ' + t + ' ', p = ' ' + t;
      if (m.T.indexOf(w) >= 0) d += 10;
      else if (!(laSo && chiTron) && m.T.indexOf(p) >= 0) d += 6;
      else if (m.E.indexOf(w) >= 0) d += 4;
      else if (!(laSo && chiTron) && m.E.indexOf(p) >= 0) d += 2.5;
      else if (!laSo && t.length >= 3 && m.E.indexOf(t) >= 0) d += 1;
      else return -1;
    }
    for (k = 0; k < tu.length - 1; k++) {                            // hai chữ liền nhau như đã gõ
      var cap = ' ' + tu[k] + ' ' + tu[k + 1];
      if (m.T.indexOf(cap) >= 0) d += 5; else if (m.E.indexOf(cap) >= 0) d += 2;
    }
    if (baiSo && m.T.indexOf(' bai ' + baiSo + ' ') === 0) d += 14;   // "bài 5": đúng bài số 5 lên đầu
    var cum = ' ' + tu.join(' ');
    if (tu.length > 1 || cum.length > 3) {
      if (m.T.indexOf(cum) === 0) d += 12;
      else if (m.T.indexOf(cum) > 0) d += 7;
      else if (m.E.indexOf(cum) >= 0) d += 3;
    }
    if (coDau && m.ten.toLowerCase().indexOf(coDau) >= 0) d += 6;   // gõ có dấu, khớp đúng nguyên văn
    if (lopTim && m.lop) d += m.lop === lopTim ? 8 : -8;              // "toán 4", "lớp 3", "tv3": đúng lớp lên trước
    return d + (TRONG_SO[m.n] || 0) - Math.min(m.ten.length, 90) / 45;
  }
  function tim(q) {
    var tu = tachTu(q);
    if (!tu.length || !DL) return [];
    var nguyen = String(q).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    coDau = (nguyen !== boDau(nguyen) && nguyen.length >= 2) ? nguyen : '';
    lopTim = ''; baiSo = '';
    for (var j = 0; j < tu.length - 1; j++) if (tu[j] === 'bai' && /^\d+$/.test(tu[j + 1])) { baiSo = tu[j + 1]; break; }
    for (var i = 0; i < tu.length - 1; i++) if (/^(lop|toan|viet|anh)$/.test(tu[i]) && /^[1-5]$/.test(tu[i + 1])) { lopTim = tu[i + 1]; break; }
    var coSo = tu.some(function (t) { return /^\d+$/.test(t); });
    function chay(chiTron) {
      var kq = [];
      for (var i = 0; i < DL.ds.length; i++) {
        var d = diemMuc(DL.ds[i], tu, chiTron);
        if (d >= 0) kq.push({ m: DL.ds[i], d: d });
      }
      return kq;
    }
    /* Số phải khớp trọn ("lớp 3" không ra "Bài 30"); không có gì mới cho khớp phần đầu ("bài 3" đang gõ dở ra "Bài 38") */
    var kq = chay(coSo);
    if (coSo && !kq.length) kq = chay(false);
    kq.sort(function (a, b) { return b.d - a.d || a.m.i - b.m.i; });
    return kq;
  }
  /* Tô sáng: thấy nguyên cụm đã gõ thì chỉ tô cụm đó, không thì tô từng chữ (đầu từ) */
  function toSang(ten, tu) {
    var n = chuanViTri(ten), danh = new Array(ten.length + 1).join('0').split('');
    function to(t) {
      var co = false, i = n.indexOf(t);
      while (i >= 0) {
        var hetSo = !/^\d+$/.test(t) || !/\d/.test(n.charAt(i + t.length));   // số thì tô trọn số: "2" không tô trong "28"
        if ((i === 0 || n.charAt(i - 1) === ' ') && hetSo) { co = true; for (var k = i; k < i + t.length; k++) danh[k] = '1'; }
        i = n.indexOf(t, i + 1);
      }
      return co;
    }
    if (!(tu.length > 1 && toCum(tu))) tu.forEach(function (t) { if (t) to(t); });
    function toCum(ds) {
      /* cụm các chữ liền nhau (giữa hai chữ chỉ có dấu câu, khoảng trắng): tô liền một khối */
      var re = new RegExp('(^| )' + ds.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join(' +'), 'g'), m, co = false;
      while ((m = re.exec(n))) {
        co = true;
        for (var k = m.index + m[1].length; k < m.index + m[0].length; k++) danh[k] = '1';
        if (re.lastIndex === m.index) re.lastIndex++;
      }
      return co;
    }
    var kq = '', mo = false;
    for (var i = 0; i < ten.length; i++) {
      var on = danh[i] === '1';
      if (on && !mo) { kq += '<mark>'; mo = true; }
      if (!on && mo) { kq += '</mark>'; mo = false; }
      kq += esc(ten.charAt(i));
    }
    return kq + (mo ? '</mark>' : '');
  }

  /* ---------- Tìm gần đây ---------- */
  function docGanDay() {
    try { var a = JSON.parse(localStorage.getItem(KHOA_GAN_DAY) || '[]'); return Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }).slice(0, 6) : []; }
    catch (e) { return []; }
  }
  function ghiGanDay(q) {
    q = String(q || '').trim().slice(0, 60);
    if (!q) return;
    try {
      var a = docGanDay().filter(function (x) { return chuan(x) !== chuan(q); });
      a.unshift(q);
      localStorage.setItem(KHOA_GAN_DAY, JSON.stringify(a.slice(0, 6)));
    } catch (e) { }
  }
  function xoaGanDay() { try { localStorage.removeItem(KHOA_GAN_DAY); } catch (e) { } }

  /* ---------- Hộp tìm kiếm ---------- */
  var hop, o, ds, dem, nutXoa, nutMo = null, moRong = {}, chon = -1, hen = 0;

  function dung() {
    if (hop) return;
    hop = document.createElement('div');
    hop.className = 'tk-phu';
    hop.hidden = true;
    hop.innerHTML =
      '<div class="tk-hop" role="dialog" aria-modal="true" aria-label="Tìm kiếm trên Góc Học Tập">'
      + '<div class="tk-dau">'
      + '<button type="button" class="tk-lui" data-tk-dong aria-label="Đóng tìm kiếm">' + SVG.lui + '</button>'
      + '<label class="tk-o"><span class="tk-o-ic">' + SVG.kinh + '</span>'
      + '<input type="search" id="tkO" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"'
      + ' placeholder="Tìm bài học, trò chơi, đề kiểm tra…" role="combobox" aria-expanded="false" aria-controls="tkDs" aria-autocomplete="list">'
      + '<button type="button" class="tk-xoa" aria-label="Xoá chữ đã gõ" hidden>' + SVG.xoa + '</button></label>'
      + '<button type="button" class="tk-esc" data-tk-dong aria-label="Đóng tìm kiếm"><kbd>Esc</kbd></button>'
      + '</div>'
      + '<div class="tk-than" id="tkDs" role="listbox" aria-label="Kết quả tìm kiếm"></div>'
      + '<div class="tk-chan"><span class="tk-phim"><kbd>↑</kbd><kbd>↓</kbd> chọn <kbd>Enter</kbd> mở <kbd>Esc</kbd> đóng</span><span class="tk-dem" aria-live="polite"></span></div>'
      + '</div>';
    document.body.appendChild(hop);
    o = hop.querySelector('#tkO');
    ds = hop.querySelector('.tk-than');
    dem = hop.querySelector('.tk-dem');
    nutXoa = hop.querySelector('.tk-xoa');

    hop.addEventListener('mousedown', function (e) { hop._nen = e.target === hop; });
    hop.addEventListener('click', function (e) {
      if (e.target === hop && hop._nen) { dong(); return; }
      if (e.target.closest('[data-tk-dong]')) { dong(); return; }
      var g = e.target.closest('[data-tk-goi-y]');
      if (g) { o.value = g.getAttribute('data-tk-goi-y'); nhap(); o.focus(); return; }
      var x = e.target.closest('[data-tk-them]');
      if (x) { moRong[x.getAttribute('data-tk-them')] = true; ve(); o.focus(); return; }
      if (e.target.closest('[data-tk-xoa-gan-day]')) { xoaGanDay(); ve(); o.focus(); return; }
      var a = e.target.closest('a.tk-muc, a.tk-nhanh');
      if (a && o.value.trim() && a.classList.contains('tk-muc')) ghiGanDay(o.value);
    });
    nutXoa.addEventListener('click', function () { o.value = ''; nhap(); o.focus(); });
    o.addEventListener('input', function () { clearTimeout(hen); hen = setTimeout(nhap, 60); });
    o.addEventListener('keydown', phimO);
    hop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dong(); return; }
      if (e.key === 'Tab') giuTieuDiem(e);
    });
    ds.addEventListener('mousemove', function (e) {
      var m = e.target.closest('.tk-muc');
      if (!m) return;
      var tat = ds.querySelectorAll('.tk-muc'), i = [].indexOf.call(tat, m);
      if (i >= 0 && i !== chon) danhDau(i, false);
    });
  }

  function nhap() { moRong = {}; chon = -1; ve(); }

  function giuTieuDiem(e) {
    var dsF = [].filter.call(hop.querySelectorAll('a[href],button:not([hidden]),input'), function (x) { return x.offsetParent !== null && !x.disabled; });
    if (!dsF.length) return;
    var dau = dsF[0], cuoi = dsF[dsF.length - 1];
    if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus(); }
    else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
  }

  function phimO(e) {
    var tat = ds.querySelectorAll('.tk-muc');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!tat.length) return;
      e.preventDefault();
      var i = chon + (e.key === 'ArrowDown' ? 1 : -1);
      if (i < 0) i = tat.length - 1;
      if (i >= tat.length) i = 0;
      danhDau(i, true);
    } else if (e.key === 'Enter') {
      if (e.isComposing) return;
      var a = tat[chon >= 0 ? chon : 0];
      if (!a) return;
      e.preventDefault();
      if (o.value.trim()) ghiGanDay(o.value);
      a.click();
    }
  }

  function danhDau(i, cuon) {
    var tat = ds.querySelectorAll('.tk-muc');
    if (chon >= 0 && tat[chon]) { tat[chon].classList.remove('dang'); tat[chon].setAttribute('aria-selected', 'false'); }
    chon = i;
    var m = tat[i];
    if (!m) { o.removeAttribute('aria-activedescendant'); return; }
    m.classList.add('dang'); m.setAttribute('aria-selected', 'true');
    o.setAttribute('aria-activedescendant', m.id);
    if (cuon) m.scrollIntoView({ block: 'nearest' });
  }

  function htmlIc(m) {
    if (m.ic) return '<span class="tk-ic anh"><img src="' + esc(m.ic) + '" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="tk-ic ' + (MAU_NHOM[m.n] || 'xanh') + '">' + (SVG[m.n] || SVG.cm) + '</span>';
  }

  function veTrong() {
    var gd = docGanDay(), h = '';
    if (gd.length) {
      h += '<div class="tk-nhom"><div class="tk-nhom-dau"><b>Tìm gần đây</b><button type="button" class="tk-xoa-gd" data-tk-xoa-gan-day>Xoá</button></div><div class="tk-chip-ds">'
        + gd.map(function (q) { return '<button type="button" class="tk-chip gd" data-tk-goi-y="' + esc(q) + '">' + SVG.dong_ho + '<span>' + esc(q) + '</span></button>'; }).join('')
        + '</div></div>';
    }
    h += '<div class="tk-nhom"><div class="tk-nhom-dau"><b>Đi nhanh tới</b></div><div class="tk-nhanh-ds">'
      + DI_NHANH.map(function (x) {
        return '<a class="tk-nhanh" href="' + esc(x[1]) + '"><span class="tk-ic nho ' + (MAU_NHOM[x[2]] || 'xanh') + '">' + SVG[x[2]] + '</span><span>' + esc(x[0]) + '</span></a>';
      }).join('')
      + '</div></div>'
      + '<div class="tk-nhom"><div class="tk-nhom-dau"><b>Gợi ý tìm</b></div><div class="tk-chip-ds">'
      + GOI_Y_TIM.map(function (q) { return '<button type="button" class="tk-chip" data-tk-goi-y="' + esc(q) + '">' + SVG.kinh + '<span>' + esc(q) + '</span></button>'; }).join('')
      + '</div></div>';
    ds.innerHTML = h;
    dem.textContent = '';
    o.setAttribute('aria-expanded', 'false');
    o.removeAttribute('aria-activedescendant');
  }

  function ve() {
    if (!hop) return;
    var q = o.value;
    nutXoa.hidden = !q;
    if (!q.trim()) { veTrong(); return; }
    if (!DL) {
      ds.innerHTML = loiTai
        ? '<div class="tk-bao"><b>Chưa tải được dữ liệu tìm kiếm</b><span>Kiểm tra kết nối mạng rồi thử lại nhé.</span><button type="button" class="tk-thu-lai">Thử lại</button></div>'
        : '<div class="tk-bao tk-dang-tai"><i class="tk-xoay" aria-hidden="true"></i><span>Đang tải dữ liệu tìm kiếm…</span></div>';
      var nt = ds.querySelector('.tk-thu-lai');
      if (nt) nt.onclick = function () { loiTai = false; ve(); taiChiMuc().then(ve, ve); };
      return;
    }
    var tu = tachTu(q), kq = tim(q);
    if (!kq.length) {
      ds.innerHTML = '<div class="tk-bao"><span class="tk-bao-hinh" aria-hidden="true">🔍</span><b>Chưa tìm thấy “' + esc(q.trim()) + '”</b>'
        + '<span>Thử gõ ngắn hơn, hoặc gõ tên bài, tên trò chơi. Không cần gõ dấu.</span>'
        + '<div class="tk-chip-ds giua">' + GOI_Y_TIM.slice(0, 5).map(function (g) { return '<button type="button" class="tk-chip" data-tk-goi-y="' + esc(g) + '">' + SVG.kinh + '<span>' + esc(g) + '</span></button>'; }).join('') + '</div></div>';
      dem.textContent = 'Không có kết quả';
      o.setAttribute('aria-expanded', 'false');
      o.removeAttribute('aria-activedescendant');
      return;
    }
    /* Gom theo nhóm; nhóm nào có kết quả tốt nhất thì đứng trước */
    var nhom = {}, thuTu = [];
    kq.forEach(function (x) {
      if (!nhom[x.m.n]) { nhom[x.m.n] = []; thuTu.push(x.m.n); }
      nhom[x.m.n].push(x.m);
    });
    var h = '', so = 0;
    thuTu.forEach(function (n) {
      var tat = nhom[n], hien = tat.slice(0, moRong[n] ? TOI_DA_NHOM : MOI_NHOM);
      h += '<div class="tk-nhom" role="group" aria-label="' + esc(DL.nhom[n] || '') + '"><div class="tk-nhom-dau"><b>' + esc(DL.nhom[n] || '') + '</b><small>' + tat.length + '</small></div>';
      hien.forEach(function (m) {
        h += '<a class="tk-muc" id="tkM' + (so++) + '" role="option" aria-selected="false" href="' + esc(m.url) + '">' + htmlIc(m)
          + '<span class="tk-chu"><b>' + toSang(m.ten, tu) + '</b>' + (m.phu ? '<small>' + esc(m.phu) + '</small>' : '') + '</span>'
          + '<span class="tk-mui" aria-hidden="true">' + SVG.mui + '</span></a>';
      });
      if (tat.length > hien.length) {
        var con = Math.min(tat.length, TOI_DA_NHOM) - hien.length;
        if (con > 0) h += '<button type="button" class="tk-them" data-tk-them="' + n + '">Xem thêm ' + con + ' kết quả ' + esc((DL.nhom[n] || '').toLowerCase()) + '</button>';
      }
      h += '</div>';
    });
    ds.innerHTML = h;
    ds.scrollTop = 0;
    dem.textContent = kq.length + ' kết quả';
    o.setAttribute('aria-expanded', 'true');
    chon = -1;
    danhDau(0, false);
  }

  function khoaCuon(b) {
    document.documentElement.classList.toggle('tk-dang-mo', b);
  }

  function mo(nut) {
    dung();
    if (!hop.hidden) { o.focus(); return; }
    nutMo = nut || document.activeElement;
    o.placeholder = window.innerWidth < 400 ? 'Tìm bài, trò chơi, đề thi…' : 'Tìm bài học, trò chơi, đề kiểm tra…';
    hop.hidden = false;
    khoaCuon(true);
    hop.querySelector('.tk-phim').hidden = !window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    o.value = '';
    ve();
    try { o.focus({ preventScroll: true }); } catch (e) { o.focus(); }   /* ngay trong lượt bấm: iPhone mới bật bàn phím */
    requestAnimationFrame(function () { hop.classList.add('hien'); });
    taiChiMuc().then(function () { if (!hop.hidden) ve(); }, function () { if (!hop.hidden) ve(); });
  }
  function dong() {
    if (!hop || hop.hidden) return;
    hop.classList.remove('hien');
    hop.hidden = true;
    khoaCuon(false);
    clearTimeout(hen);
    if (nutMo && nutMo.focus && document.contains(nutMo)) { try { nutMo.focus({ preventScroll: true }); } catch (e) { nutMo.focus(); } }
    nutMo = null;
  }

  /* ---------- Mở hộp ---------- */
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('[data-tim-kiem]');
    if (!n) return;
    e.preventDefault();
    mo(n);
  });
  function dangGo(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }
  function coHopKhac() {
    return [].some.call(document.querySelectorAll('[aria-modal="true"]'), function (x) { return x !== (hop && hop.firstChild) && x.offsetParent !== null; });
  }
  document.addEventListener('keydown', function (e) {
    if (hop && !hop.hidden) return;
    var ctrlK = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K');
    var gach = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !dangGo(document.activeElement);
    if (!ctrlK && !gach) return;
    if (!document.querySelector('[data-tim-kiem]') || coHopKhac()) return;
    e.preventDefault();
    mo(null);
  });
  /* Rê chuột vào nút hoặc chạm nút: tải sẵn dữ liệu để mở hộp là có kết quả ngay */
  ['pointerover', 'focusin', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (e.target.closest && e.target.closest('[data-tim-kiem]')) taiChiMuc().catch(function () { });
    }, { passive: true, capture: true });
  });

  /* Quay lại trang bằng nút Back (trang lấy từ bộ nhớ đệm): đóng hộp đang mở dở */
  window.addEventListener('pageshow', function (e) { if (e.persisted) dong(); });

  window.TimKiem = { mo: mo, dong: dong, tim: function (q) { return tim(q).map(function (x) { return x.m; }); }, tai: taiChiMuc };
})();
