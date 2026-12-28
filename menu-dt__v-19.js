/* =====================================================================
   MENU DÙNG CHUNG CỦA CÁC TRANG CON – gochoctap.vn (đi cùng menu-dt.css)
   Dùng cho /lop-1…5, /tieng-viet, /tieng-viet-lop-1…5, /de-thi, /ikmc, /phieu-bai-tap, /de-cuong-on-tap, /tien-ich và các công cụ.
   23/12/2026 (v16): đầu trang và menu của trang con theo đúng kiểu thanh menu trang chủ (giao-dien-2.js `thanhNav`,
   giao-dien-2.css khối .g2-nav): logo trong viên trắng, nút viên trắng, mục đang mở tô xanh, bảng thả Học tập / Luyện thi nằm
   ngay dưới nút, điện thoại (≤ 760 px) bấm ☰ mở bảng chuyên mục, nhóm mở tại chỗ. Mọi kiểu dáng nằm ở /menu-dt.css
   (trang nạp sẵn trong <head>; trang nào chưa có thì tệp này tự nạp rồi mới dựng).
   23/12/2026 (v17): nút Trang chủ có thêm chữ “Trang chủ” cạnh hình ngôi nhà, như trang chủ (kiểu ở menu-dt.css ?v=2);
   nấc gọn đầu tiên khi dãy nút thiếu chỗ là mdt-hep0 = nút Trang chủ chỉ còn hình ngôi nhà.
   23/12/2026 (v18): bảng thả Học tập – Luyện nghe, Luyện giao tiếp mở /hoc-tap?mon=… (trang Học tập ở đúng tab môn, như
   Toán và Tiếng Anh) thay vì vào thẳng trang học; chữ “Trang chủ” chỉ giữ khi hai bên dãy nút còn dư ít nhất 32 px (như trang chủ).
   Việc tệp này làm với đầu trang viết sẵn trong HTML (header .mdt-dau > div .mdt-trong > a .mdt-logo + nav .mdt-ds):
     1. thay danh sách liên kết trong nav bằng 6 mục gom nhóm như trang chủ: Trang chủ · Học tập ▾ · Luyện thi ▾ ·
        Trò chơi tư duy · Tiện ích (sửa mục ở NHOM / bangHocTap / bangLuyenThi bên dưới);
     2. gắn nút ☰ (button.mdt-nut, con trực tiếp của khung trong: tieng-viet-engine.js chèn nút tài khoản ngay trước nút này)
        và lớp nền mờ; 3. đánh dấu trang đang mở; 4. mở/đóng nhóm bằng chuột, chạm, bàn phím
        (Enter/Space/↓ mở nhóm và vào mục đầu, ↑↓ chuyển mục, Esc đóng); 5. màn hẹp mà dãy nút không đủ chỗ thì gắn lớp mdt-hep0…6.
   Trang còn HTML cũ (header .lp-top / .dt-top / .pbt-top / .tv-top với -brand, -nav) cũng được đổi sang các lớp trên.
   ===================================================================== */
(function () {
  'use strict';
  var TEP_CSS = '/menu-dt.css?v=2';
  var IC = {
    toan: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 28V5l23 23z" fill="#ffc531" stroke="#f08a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 23v-6l6 6z" fill="#fff"/><path d="M4 10h3M4 15h4M4 20h3" stroke="#f08a00" stroke-width="1.6"/></svg>',
    nghe: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 19v-3a10 10 0 0 1 20 0v3" fill="none" stroke="#7c4ddb" stroke-width="3" stroke-linecap="round"/><rect x="3.5" y="17" width="7" height="11" rx="3" fill="#ff7a8a"/><rect x="21.5" y="17" width="7" height="11" rx="3" fill="#ff7a8a"/></svg>',
    giaotiep: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-8l-5 4v-4a4 4 0 0 1-3-4z" fill="#2f7cf6"/><path d="M13 17a4 4 0 0 0 4 4h6l5 4v-4a3 3 0 0 0 2-3v-5a4 4 0 0 0-4-4h-2v4a4 4 0 0 1-4 4z" fill="#f97316"/><circle cx="9" cy="10" r="1.4" fill="#fff"/><circle cx="13" cy="10" r="1.4" fill="#fff"/><circle cx="17" cy="10" r="1.4" fill="#fff"/></svg>',
    tienich: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11.5 11V8.2A2.2 2.2 0 0 1 13.7 6h4.6a2.2 2.2 0 0 1 2.2 2.2V11" fill="none" stroke="#b45309" stroke-width="2.6"/><rect x="3" y="10.5" width="26" height="17" rx="4.5" fill="#f59e0b"/><path d="M3 16.5h26" stroke="#d97706" stroke-width="2.4"/><rect x="12.8" y="13.8" width="6.4" height="6" rx="1.6" fill="#fff" stroke="#b45309" stroke-width="1.6"/></svg>',
    nha: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 4l12 11" fill="none" stroke="#f97316" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 13.5V27h17V13.5L16 6z" fill="#ffc83d"/><rect x="13" y="18" width="6" height="9" rx="1.5" fill="#f97316"/><rect x="21" y="5" width="3.4" height="6" rx="1" fill="#f97316"/></svg>',
    hoc: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9c-3.5-2.6-8-3.2-12.5-2.4v18c4.5-.8 9-.2 12.5 2.4 3.5-2.6 8-3.2 12.5-2.4v-18C24 5.8 19.5 6.4 16 9z" fill="#2f7cf6"/><path d="M16 9c-3-2-6.6-2.5-10-2v15.6c3.4-.5 7 0 10 2zM16 9c3-2 6.6-2.5 10-2v15.6c-3.4-.5-7 0-10 2z" fill="#fff"/><path d="M16 9v15.6" stroke="#2f7cf6" stroke-width="1.6"/><path d="M8.5 12h4.5M8.5 15.5h4.5M8.5 19h4.5M19 12h4.5M19 15.5h4.5M19 19h4.5" stroke="#9cc3ff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    tuduy: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 9h13c3.6 0 6 2.4 6.6 6.2l1 6.6c.5 3.2-2.5 5.2-5 3.2L21.8 22h-11.6l-3.3 3C4.4 27 1.4 25 1.9 21.8l1-6.6C3.5 11.4 5.9 9 9.5 9z" fill="#8b5cf6"/><path d="M9.5 13v6M6.5 16h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="21.5" cy="14.5" r="1.8" fill="#ffd43b"/><circle cx="25" cy="17.8" r="1.8" fill="#4ade80"/><circle cx="18.2" cy="17.8" r="1.8" fill="#38bdf8"/><circle cx="21.5" cy="21" r="1.8" fill="#fb7185"/></svg>',
    sach: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="21" width="24" height="6" rx="1.6" fill="#22c55e"/><rect x="6" y="14.5" width="21" height="6" rx="1.6" fill="#f97316"/><rect x="5" y="8" width="22" height="6" rx="1.6" fill="#3b82f6"/><path d="M8 24h17M9 17.5h15M8 11h16" stroke="#fff" stroke-width="1.3" opacity=".8"/><path d="M22 4v5l1.6-1.2L25.2 9V4z" fill="#ef4444"/></svg>',
    iq: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="4" width="26" height="24" rx="6" fill="#1B365D" stroke="#C5A059" stroke-width="2"/><g fill="none" stroke="#F5D78E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 11.5v9M8.8 11.5h3.4M8.8 20.5h3.4"/><circle cx="19" cy="16" r="4.3"/><path d="M20.2 17.8l3.1 3.1"/></g></svg>',
    tv: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="24" rx="5" fill="#e11d48"/><rect x="8.5" y="8" width="15" height="16" rx="2.5" fill="#fff"/><text x="16" y="20" text-anchor="middle" fill="#e11d48" font-family="Baloo 2,sans-serif" font-weight="800" font-size="11">TV</text></svg>',
    decuong: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="3" width="22" height="26" rx="4.5" fill="#f97316"/><rect x="8.5" y="7" width="15" height="18" rx="2" fill="#fff"/><path d="M11 11.5h10M11 15h10M11 18.5h6" stroke="#ea580c" stroke-width="1.8" stroke-linecap="round"/><path d="M19.5 18.5h4.5v8l-2.25-1.7-2.25 1.7z" fill="#1668e3"/></svg>',
    phieu: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="4" width="18" height="8" rx="2" fill="#64748b"/><rect x="4" y="10" width="24" height="13" rx="4" fill="#2563eb"/><rect x="8" y="16" width="16" height="12" rx="2" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><path d="M11 20h10M11 23.5h7" stroke="#1d4ed8" stroke-width="1.8" stroke-linecap="round"/></svg>',
    de: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="24" rx="4" fill="#10b981"/><rect x="8.5" y="8" width="15" height="16" rx="2" fill="#fff"/><path d="M11 12.5h10M11 16.5h7" stroke="#059669" stroke-width="2" stroke-linecap="round"/><path d="M11.5 20.5l2 2 4.5-4.5" fill="none" stroke="#1668e3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ikmc: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="8" fill="#0f766e"/><path d="M7.500 23.500h5.500v-4.500h5.500v-4.500h5.500V10" fill="none" stroke="#fde047" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 6.500l1.300 2.600 2.900.400-2.100 2 .500 2.900L11 13l-2.600 1.400.500-2.900-2.100-2 2.900-.400z" fill="#fff"/></svg>',
    timo: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="8" fill="#3b2a8c"/><path d="M16 6.500c4.300 3.200 5.900 8 4.900 13.500h-9.800c-1-5.500.600-10.300 4.900-13.500z" fill="#f8fafc"/><path d="M16 6.500c1.800 1.300 3.100 3 3.900 5h-7.800c.800-2 2.100-3.700 3.900-5z" fill="#ef4444"/><circle cx="16" cy="14.500" r="2.300" fill="#38bdf8" stroke="#0369a1" stroke-width="1"/><path d="M11.200 17.500l-3.200 4.300 3.800-.800zM20.800 17.500l3.200 4.300-3.800-.800z" fill="#ef4444"/><path d="M14.300 21.500c0 2.200 1.700 2.800 1.700 5 0-2.200 1.700-2.800 1.700-5z" fill="#fb923c"/></svg>'
  };

  var MUI_XUONG = '<svg class="mdt-mui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var MUI_PHAI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';

  /* ---------- Trang đang mở ---------- */
  var P = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/+$/, '') || '/';
  function nhomCuaTrang() {
    if (P === '/hoc-tap' || /^\/lop-\d$/.test(P) || P === '/tieng-viet' || /^\/tieng-viet-lop-\d$/.test(P)) return 'hoc-tap';
    if (P === '/de-thi' || P === '/timo' || /^\/ikmc(-\d-\d)?$/.test(P) || P === '/kiem-tra-iq' || P === '/phieu-bai-tap' || P === '/de-cuong-on-tap') return 'luyen-thi';
    return '';
  }
  function dangO(href) {
    var h = href.split('?')[0];
    if (h === '/tien-ich') return P === '/tien-ich' || P.indexOf('/tien-ich/') === 0;
    if (h === '/tieng-viet') return P === '/tieng-viet' || /^\/tieng-viet-lop-\d$/.test(P);
    if (h === '/ikmc') return /^\/ikmc(-\d-\d)?$/.test(P);
    return h === P;
  }
  var DANG = ' chon" aria-current="page';

  /* ---------- Dựng HTML (cùng cấu trúc với thanhNav của trang chủ) ---------- */
  function nut(href, ic, ten, ngan, them) {
    var nhan = ngan ? '<span><span class="mdt-dai">' + ten + '</span><span class="mdt-ngan">' + ngan + '</span></span>' : '<span>' + ten + '</span>';
    return '<a class="mdt-nav-nut' + (them ? ' ' + them : '') + (dangO(href) ? DANG : '') + '" href="' + href + '"><i class="mdt-nav-ic">' + IC[ic] + '</i>' + nhan + '</a>';
  }
  function muc(href, ic, ten, moTa, lop, moi) {
    return '<a class="mdt-muc' + (lop ? ' ' + lop : '') + (dangO(href) ? DANG : '') + '" href="' + href + '"><i class="mdt-muc-ic">' + IC[ic] + '</i><span><b>' + ten
      + (moi ? '<em class="mdt-moi">Mới</em>' : '') + '</b>' + (moTa ? '<small>' + moTa + '</small>' : '') + '</span>' + (lop === 'mdt-muc-dau' ? MUI_PHAI : '') + '</a>';
  }
  function bangHocTap() {
    return muc('/hoc-tap', 'hoc', 'Tất cả môn học', 'Toán, Tiếng Việt, Tiếng Anh lớp 1–5', 'mdt-muc-dau')
      + '<div class="mdt-td">Theo lớp</div><div class="mdt-lop">'
      + [1, 2, 3, 4, 5].map(function (l) { return '<a class="l' + l + (P === '/lop-' + l ? DANG : '') + '" href="/lop-' + l + '"><i>' + l + '</i>Lớp ' + l + '</a>'; }).join('')
      + '</div><div class="mdt-td">Theo môn</div><div class="mdt-mon">'
      + muc('/hoc-tap?mon=toan', 'toan', 'Toán', '', 'gon') + muc('/tieng-viet', 'tv', 'Tiếng Việt', '', 'gon')
      + muc('/hoc-tap?mon=tieng-anh', 'hoc', 'Tiếng Anh', '', 'gon') + muc('/hoc-tap?mon=tieng-anh-nghe', 'nghe', 'Luyện nghe', '', 'gon')
      + muc('/hoc-tap?mon=tieng-anh-giao-tiep', 'giaotiep', 'Luyện giao tiếp', '', 'gon') + '</div>';
  }
  function bangLuyenThi() {
    return '<div class="mdt-td" style="padding-top:4px">Đề thi &amp; kiểm tra</div>'
      + muc('/de-thi', 'de', 'Đề kiểm tra', 'Giữa kì, cuối kì lớp 1–5, có đáp án')
      + muc('/timo', 'timo', 'Thi TIMO lớp 1', 'Luyện từng dạng, thi thử 25 câu')
      + muc('/ikmc', 'ikmc', 'Thi Kangaroo IKMC', 'Lớp 1–2, 3–4 và 5–6, đề các năm')
      + muc('/kiem-tra-iq', 'iq', 'Kiểm tra IQ', 'Đánh giá tư duy theo lứa tuổi')
      + '<div class="mdt-td">Ôn tập &amp; in bài</div>'
      + muc('/de-cuong-on-tap', 'decuong', 'Đề cương ôn tập', 'Tóm tắt SGK, trộn đề &amp; in&nbsp;A4', '', true)
      + muc('/phieu-bai-tap', 'phieu', 'Phiếu bài tập', 'Kho phiếu luyện tập theo lớp, môn, học&nbsp;kỳ');
  }
  /* mã nhóm: [tên, biểu tượng, cách canh bảng thả (trai | phai | '' = giữa; rong = bảng 400 px), hàm dựng ruột bảng] */
  var NHOM = { 'hoc-tap': ['Học tập', 'hoc', 'trai rong', bangHocTap], 'luyen-thi': ['Luyện thi', 'de', '', bangLuyenThi] };
  function nhom(ma) {
    var n = NHOM[ma];
    return '<div class="mdt-nhom' + (n[2] ? ' ' + n[2] : '') + '" data-nhom="' + ma + '">'
      + '<button type="button" class="mdt-nav-nut mdt-mo' + (nhomCuaTrang() === ma ? ' chon' : '') + '" aria-haspopup="true" aria-expanded="false">'
      + '<span class="mdt-nav-ic">' + IC[n[1]] + '</span><span>' + n[0] + '</span>' + MUI_XUONG + '</button>'
      + '<div class="mdt-bang" role="group" aria-label="' + n[0] + '">' + n[3]() + '</div></div>';
  }
  function htmlMenu() {
    return nut('/', 'nha', 'Trang chủ', '', 'mdt-nha') + nhom('hoc-tap') + nhom('luyen-thi')
      /* 25/12/2026: nút Thư viện sách tạm bỏ (Sách giáo khoa ghi anTren: 'gochoctap' trong DS_MUC của game-chung.js).
         Hiện lại thì chèn giữa hai nút dưới: + nut('/thu-vien', 'sach', 'Thư viện sách', 'Thư viện') */
      + nut('/tu-duy', 'tuduy', 'Trò chơi tư duy', 'Trò chơi') + nut('/tien-ich', 'tienich', 'Tiện ích');
  }

  /* ---------- Gắn vào đầu trang ---------- */
  function dung(hd) {
    var trong = hd.firstElementChild;
    if (!trong || hd.classList.contains('mdt-san')) return;
    var nav = trong.querySelector('nav');
    if (!nav) return;
    /* HTML cũ: đổi sang lớp mới (CSS cũ của trang không còn bám vào logo và dãy nút) */
    hd.classList.add('mdt-dau', 'mdt');
    trong.classList.add('mdt-trong');
    var logo = trong.querySelector('a.mdt-logo, a.lp-brand, a.dt-brand, a.pbt-brand, a.tv-brand');
    if (logo) logo.className = 'mdt-logo';
    nav.className = 'mdt-ds';
    if (!nav.id) nav.id = 'mdtMenu';
    nav.innerHTML = htmlMenu();

    var nutMenu = document.createElement('button');
    nutMenu.type = 'button';
    nutMenu.className = 'mdt-nut';
    nutMenu.setAttribute('aria-label', 'Mở menu');
    nutMenu.setAttribute('aria-expanded', 'false');
    nutMenu.setAttribute('aria-controls', nav.id);
    nutMenu.innerHTML = '<i></i><i></i><i></i>';
    trong.appendChild(nutMenu);
    var nen = document.createElement('i');
    nen.className = 'mdt-nen';
    nen.setAttribute('aria-hidden', 'true');
    hd.appendChild(nen);
    hd.classList.add('mdt-san');

    var dienThoai = function () { return window.innerWidth <= 760; };
    function datNhom(nh, mo) {
      nh.classList.toggle('mo', mo);
      var b = nh.querySelector('.mdt-mo'); if (b) b.setAttribute('aria-expanded', mo ? 'true' : 'false');
    }
    function dongNhom(tru) {
      [].forEach.call(nav.querySelectorAll('.mdt-nhom.mo'), function (nh) { if (nh !== tru) datNhom(nh, false); });
    }
    function datMenu(mo) {
      hd.classList.toggle('mo', mo);
      nutMenu.setAttribute('aria-expanded', mo ? 'true' : 'false');
      nutMenu.setAttribute('aria-label', mo ? 'Đóng menu' : 'Mở menu');
    }
    function dongMenu() { dongNhom(); datMenu(false); }

    hd.addEventListener('click', function (e) {
      var nutNhom = e.target.closest('.mdt-mo');
      if (nutNhom) {
        var nh = nutNhom.parentNode, mo = !nh.classList.contains('mo');
        dongNhom(nh); datNhom(nh, mo);
        return;
      }
      if (e.target.closest('.mdt-ds a')) { dongMenu(); return; }
      if (!e.target.closest('.mdt-bang')) dongNhom();
      if (e.target.closest('.mdt-nut')) { datMenu(!hd.classList.contains('mo')); return; }
      if (e.target.closest('.mdt-nen')) dongMenu();
    });
    document.addEventListener('click', function (e) { if (!hd.contains(e.target)) dongNhom(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var nh = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.mdt-nhom') : null;
      var dangMo = hd.classList.contains('mo');
      dongMenu();
      if (nh && hd.contains(nh)) { var b = nh.querySelector('.mdt-mo'); if (b) b.focus(); }
      else if (dangMo) nutMenu.focus();
    });
    /* Bàn phím trong nhóm: Enter/Space/↓ trên nút nhóm mở bảng và vào mục đầu; trong bảng ↑↓ chuyển mục; rời nhóm bằng Tab thì bảng đóng */
    [].forEach.call(nav.querySelectorAll('.mdt-nhom'), function (nh) {
      var b = nh.querySelector('.mdt-mo'), bang = nh.querySelector('.mdt-bang');
      var mucs = function () { return [].slice.call(bang.querySelectorAll('a')); };
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || ((e.key === 'Enter' || e.key === ' ') && !nh.classList.contains('mo'))) {
          e.preventDefault(); dongNhom(nh); datNhom(nh, true);
          var ds = mucs(); if (!ds.length) return;
          ds[0].focus();
          if (document.activeElement !== ds[0]) setTimeout(function () { ds[0].focus(); }, 40);   // bảng chưa kịp hiện thì thử lại
        }
      });
      bang.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var ds = mucs(), i = ds.indexOf(document.activeElement);
        e.preventDefault(); ds[(i + (e.key === 'ArrowDown' ? 1 : -1) + ds.length) % ds.length].focus();
      });
      nh.addEventListener('focusout', function (e) {
        if (dienThoai() || !nh.classList.contains('mo')) return;
        if (e.relatedTarget && !nh.contains(e.relatedTarget)) datNhom(nh, false);
      });
    });

    /* Màn hẹp: đo dãy nút, thiếu chỗ thì gắn thêm từng nấc gọn hơn (mdt-hep0…6, xem menu-dt.css) */
    var HEP = ['mdt-hep0', 'mdt-hep1', 'mdt-hep2', 'mdt-hep3', 'mdt-hep4', 'mdt-hep5', 'mdt-hep6'], dangDo = 0;
    var KHE = 32;     // chữ “Trang chủ” chỉ giữ khi hai bên dãy nút còn dư tổng cộng ít nhất chừng này px (cùng mức với trang chủ)
    function vua() {
      dangDo = 0;
      HEP.forEach(function (l) { hd.classList.remove(l); });
      if (dienThoai()) return;
      for (var i = 0; i < HEP.length; i++) {
        var con = nav.children, dau = con[0].getBoundingClientRect(), cuoi = con[con.length - 1].getBoundingClientRect();
        /* nấc đầu (hep0: bỏ chữ “Trang chủ”) cần còn dư KHE px; các nấc sau chỉ cần vừa khít */
        if (cuoi.right - dau.left <= nav.getBoundingClientRect().width + (i ? 0.5 : -KHE)) break;
        hd.classList.add(HEP[i]);
      }
    }
    function henVua() { if (!dangDo) dangDo = requestAnimationFrame(vua); }
    vua();
    /* Đổi cỡ màn: đo ngay ở khung hình kế tiếp, rồi đo lại một lần nữa khi đã yên (nút tài khoản đổi bề rộng theo mốc 1100 px
       của tai-khoan-hs.css; lần đo đầu có thể rơi vào lúc bố cục chưa xong) */
    var henYen = 0;
    window.addEventListener('resize', function () { if (!dienThoai()) dongMenu(); henVua(); clearTimeout(henYen); henYen = setTimeout(henVua, 180); });
    window.addEventListener('load', henVua);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(henVua);
    /* nút tài khoản (trang Tiếng Việt) được chèn và đổi nội dung sau: đo lại */
    if (window.MutationObserver) {
      new MutationObserver(function (ds) {
        for (var i = 0; i < ds.length; i++) { if (!nav.contains(ds[i].target)) { henVua(); return; } }
      }).observe(trong, { childList: true, subtree: true, characterData: true });
    }
  }

  function gan() {
    var hd = document.querySelector('header.mdt-dau, header.lp-top, header.dt-top, header.pbt-top, header.tv-top');
    if (!hd || hd.getAttribute('data-mdt')) return;
    hd.setAttribute('data-mdt', '1');
    if (document.querySelector('link[href*="/menu-dt.css"]')) { dung(hd); return; }
    /* Trang chưa nạp menu-dt.css (HTML cũ còn trong bộ nhớ đệm): nạp xong mới dựng; nạp lỗi thì giữ nguyên đầu trang cũ */
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = TEP_CSS;
    l.onload = function () { dung(hd); };
    document.head.appendChild(l);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', gan);
  else gan();
})();
