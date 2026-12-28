/* =====================================================================
   TOÁN LỚP 1–5: PHẦN DÙNG CHUNG CỦA CÁC DẠNG BÀI THEO SÁCH GIÁO KHOA (27/12/2026)
   - Dạng bài của từng lớp ở /toan-dang-lop-N.js, khai bằng ToanDang.lop(N, L => { L(số bài, [[tên, mức, hàm], …]) }).
     Mức: 1 dễ, 2 vừa, 3 khó (cũng dùng cho Nâng cao), 4 chỉ dùng cho Nâng cao.
     Hàm trả về câu hỏi dựng bằng cau(đề, hình, đáp án, phương án, thêm).
   - Trang toan-lop-N.html gọi ToanDang.gan({...}) để nối các dạng này vào bộ sinh câu có sẵn, rồi dùng
     ToanDang.xep / deKiemTra / deThi để xếp dạng cho lượt luyện, bài kiểm tra chủ đề, bài thi học kỳ.
   Chạy được trong Node (không đụng DOM) để kiểm: tools/toan/kiem_dang.js
   ===================================================================== */
(function (w) {
  'use strict';
  var T = w.ToanDang = { kho: {}, hinh: {} };

  /* ===================== KIỂU HIỂN THỊ ===================== */
  T.css = '.td-cuon{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}'
    + '#manChoi .pheptinh.td-gon,.khung-dovat .pheptinh.td-gon{font-size:clamp(16px,4.6vw,23px)!important}'
    + '#manChoi .dapan.td-nho:not(.doc) .da .da-chu{font-size:clamp(14px,3.9vw,18.5px);white-space:nowrap;padding-right:0}'
    + '.bang-toan.td-nho th,.bang-toan.td-nho td{padding:6px 9px;font-size:clamp(14px,3.8vw,17px);line-height:1.3}'
    + '.bang-toan.td-nho.td-chat th,.bang-toan.td-nho.td-chat td{padding:6px 4px;font-size:clamp(12.5px,3.45vw,15.5px)}'
    + '.td-the{display:flex;flex-wrap:wrap;gap:8px 9px;justify-content:center;padding:4px 0}'
    + '.td-the>span{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:22px;padding:6px 13px;border-radius:12px;background:#fff;border:2px solid #7dd3fc;color:#0c4a6e;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:clamp(17px,4.8vw,22px);line-height:1.25;box-shadow:0 2px 6px rgba(12,74,110,.12)}'
    + '.td-the>span>b{flex:none;display:inline-flex;align-items:center;justify-content:center;width:25px;height:25px;border-radius:50%;background:#0284c7;color:#fff;font-size:15px;line-height:1}'
    + '.td-the.td-nhan{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.td-the.td-nhan>span{justify-content:flex-start;padding:6px 10px}.td-the.td-mot{grid-template-columns:minmax(0,1fr)}'
    + '.td-the.td-thea{gap:6px 5px}.td-the.td-thea>span{padding:5px 9px;background:#fff3bf;border-color:#f59e0b}.td-the.td-thea>span.td-phep{background:none;border-color:transparent;box-shadow:none;padding:5px 2px}'
    + '.td-the .an,.td-cuon .an{color:#dc2626}'
    + '.vatluoi span.td-mo{filter:grayscale(1)!important;opacity:.3}'
    + '.td-hai{align-items:stretch;gap:9px;flex-wrap:wrap}.td-hai>.ro{flex:1 1 40%;padding:8px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;min-width:0}'
    + '.td-hai .vatluoi{background:none;border:0;box-shadow:none;padding:2px;gap:6px 7px}.td-hai .khung-dovat{margin:0;padding:6px 18px}.td-hai .nhanho{font-size:14px;padding:3px 9px;line-height:1.25}'
    + '.td-hai2{display:flex;flex-direction:column;gap:8px}'
    + '.td-hangngang{display:flex;justify-content:center;gap:3px}.td-hangngang>span{font-size:clamp(27px,8vw,38px);display:inline-flex}.td-hangngang .vat-3d{width:clamp(32px,9.5vw,43px);height:clamp(32px,9.5vw,43px)}'
    + '.td-hangngang i.vat-3d,.td-hai i.vat-3d{background-image:url("/toan-vat-3d.webp?v=1");background-size:1300% 200%;background-repeat:no-repeat;display:inline-block}'
    + '.td-doc>.vatluoi+.vatluoi{margin-top:7px}'
    + '.td-loi{text-align:left;display:grid;gap:7px}.td-loi>div{padding:7px 12px;border-radius:13px;background:#e0f2fe;border:1.5px solid #7dd3fc;font:700 clamp(14px,3.9vw,16.5px)/1.45 "Be Vietnam Pro",sans-serif;color:#0b3866}.td-loi>div:nth-child(2){background:#ffe9ef;border-color:#f9a8c4}.td-loi>div:nth-child(3){background:#e3f8e8;border-color:#86dfa2}.td-loi>div:nth-child(4){background:#fff3d6;border-color:#f3c869}'
    + '.td-ps{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.12;margin:0 .12em;font-weight:800}.td-ps>i{font-style:normal;padding:0 .22em}.td-ps>i:last-child{border-top:.09em solid currentColor}.td-ps>s{position:absolute;width:1px;height:1px;overflow:hidden;opacity:0;text-decoration:none}';
  if (typeof document !== 'undefined' && document.head && document.createElement && !document.getElementById('kieu-toan-dang')) { try { var kieu = document.createElement('style'); kieu.id = 'kieu-toan-dang'; kieu.textContent = T.css; document.head.appendChild(kieu); } catch (e) { /* DOM giả khi trích đề cương */ } }

  /* ===================== NGẪU NHIÊN, SỐ ===================== */
  function nn(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function lay(ds) { return ds[Math.floor(Math.random() * ds.length)]; }
  function co(p) { return Math.random() < (p === undefined ? .5 : p); }
  function tron(ds) {
    ds = ds.slice();
    for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
    return ds;
  }
  /** n phần tử khác nhau của một danh sách */
  function mau(ds, n) { return tron(ds).slice(0, n); }
  /** n số khác nhau trong [a, b], bội của buoc */
  function maySo(n, a, b, buoc) {
    buoc = buoc || 1; var o = [], v = 0;
    while (o.length < n && v++ < 900) { var x = nn(Math.ceil(a / buoc), Math.floor(b / buoc)) * buoc; if (o.indexOf(x) < 0) o.push(x); }
    return o;
  }
  function day(n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o; }
  function tong(ds) { return ds.reduce(function (a, b) { return a + b; }, 0); }
  function gon(x) { return Math.round(x * 1e6) / 1e6; }
  /** Viết số như sách: tách lớp bằng khoảng trắng (không ngắt dòng), dấu phẩy thập phân */
  function so(x) {
    if (typeof x !== 'number') return String(x);
    var p = String(gon(x)).split('.');
    var n = p[0].replace('-', ''); if (n.length > 3) n = n.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return (x < 0 ? '−' : '') + n + (p[1] ? ',' + p[1] : '');
  }
  function hoa(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var DV = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  /** Đọc số tự nhiên đến lớp tỉ theo cách đọc của sách (linh, mươi mốt, mươi tư, mươi lăm) */
  function docBa(n, du) {
    var t = Math.floor(n / 100), c = Math.floor(n / 10) % 10, d = n % 10, o = [];
    if (t || du) o.push(DV[t], 'trăm');
    if (c === 0) { if (d) { if (t || du) o.push('linh'); o.push(d === 4 && (t || du) ? 'tư' : DV[d]); } }
    else {
      if (c === 1) o.push('mười'); else o.push(DV[c], 'mươi');
      if (d) o.push(d === 1 && c > 1 ? 'mốt' : d === 4 && c > 1 ? 'tư' : d === 5 ? 'lăm' : DV[d]);
    }
    return o.join(' ');
  }
  function doc(n) {
    if (n === 0) return 'không';
    if (n === 1000) return 'một nghìn';
    var lop = ['', ' nghìn', ' triệu', ' tỉ'], o = [], i = 0, ds = [];
    while (n > 0) { ds.push(n % 1000); n = Math.floor(n / 1000); }
    for (i = ds.length - 1; i >= 0; i--) if (ds[i]) o.push(docBa(ds[i], i < ds.length - 1) + lop[i]);
    return o.join(' ');
  }

  /** Bốn phương án số: đáp án + các lỗi hay gặp (them) + số gần đáp án */
  function sai(dung, o) {
    o = o || {};
    var nho = o.nho === undefined ? 0 : o.nho, lon = o.lon === undefined ? Infinity : o.lon, n = o.n || 4, buoc = o.buoc;
    if (!buoc) {
      if (!Number.isInteger(dung)) buoc = Math.pow(10, -(String(gon(dung)).split('.')[1] || '').length);
      else buoc = dung >= 1000 && dung % 1000 === 0 ? 1000 : dung >= 100 && dung % 100 === 0 ? 100 : dung >= 20 && dung % 10 === 0 ? 10 : 1;
    }
    var ra = [dung], thu = function (x) { x = gon(x); if (ra.length < n && x >= nho && x <= lon && ra.indexOf(x) < 0) ra.push(x); };
    tron(o.them || []).forEach(function (x) { if (typeof x === 'number' && isFinite(x)) thu(x); });
    for (var i = 0; ra.length < n && i < 200; i++) thu(dung + nn(-(3 + (i >> 4)), 3 + (i >> 4)) * buoc);
    for (i = 1; ra.length < n && i < 60; i++) { thu(dung + i * buoc); thu(dung - i * buoc); }
    if (buoc > 1) for (i = 1; ra.length < n && i < 60; i++) { thu(dung - i * buoc / 10); thu(dung + i * buoc / 10); }
    return tron(ra);
  }

  /* ===================== CÂU HỎI ===================== */
  /** cau(đề, hình, đáp án, phương án?, thêm?). Đáp án là số thì tự sinh phương án số (thêm.nho, lon, buoc, them = lỗi hay gặp).
      thêm.giu: giữ thứ tự phương án; thêm.donvi: đơn vị sau số; thêm.gt: lời giải ngắn. */
  /** Số từ 1 000 đứng trước chữ hay đơn vị đo thì viết tách lớp nghìn như sách; bỏ qua năm ("năm 2024", "2018–2019") */
  function tachLop(x) {
    return typeof x !== 'string' || !/\d{4}/.test(x) ? x : x.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/g).map(function (p, i) {
      return i % 2 ? p : p.replace(/(^|[^\d\u00a0 ,.–-]|[^\d][\u00a0 ])(\d{4,6})(?=[ \u00a0]?[a-zà-ỹA-ZÀ-Ỹ])/g, function (m, a, b, vt, ca) { return /[nN]ăm[ \u00a0]$/.test(ca.slice(0, vt + a.length)) ? m : a + so(+b); });
    }).join('');
  }
  function cau(de, than, dung, chon, o) {
    if (chon && !Array.isArray(chon)) { o = chon; chon = null; }
    o = o || {};
    if (!chon) chon = sai(dung, o);
    else {
      var kq = [dung]; (o.giu ? chon : tron(chon)).forEach(function (x) { if (kq.indexOf(x) < 0 && x !== undefined && x !== null) kq.push(x); });
      if (o.giu) chon = chon.filter(function (x, i) { return chon.indexOf(x) === i; }).slice(0, 4);
      else chon = tron(kq.slice(0, 4));
    }
    if (typeof dung === 'number') { var viet = o.viet || so; chon = chon.map(function (x) { return x < 1000 && Number.isInteger(x) && !o.viet ? x : viet(x); }); dung = dung < 1000 && Number.isInteger(dung) && !o.viet ? dung : viet(dung); }
    de = dinh(tachLop(de)); than = tachLop(than || ''); if (typeof dung === 'string') { dung = dinh(tachLop(dung)); chon = chon.map(function (x) { return typeof x === 'string' ? dinh(tachLop(x)) : x; }); }
    var q = { nv: '🤖', de: de, cau: de, than: than || '', dung: dung, chon: chon, pa: chon };
    if (o.donvi) q.donvi = o.donvi;
    if (o.gt) q.gt = o.gt;
    var dai = Math.max.apply(null, chon.map(function (x) { return String(x).replace(/<[^>]+>/g, '').length; }));
    if (chon.length === 3 && dai < 3 && !o.donvi) q.ba = true;
    if (!o.donvi && (dai > 11 || (dai > 8 && !chon.every(laSoDo) && chon.some(function (x) { return /[a-zA-ZÀ-ỹ]/.test(String(x).replace(/<[^>]+>/g, '')); })))) q.chu = 1;
    return q;
  }
  /** Phương án là nhãn của hình: Hình A, Hình B… (giữ thứ tự) */
  function nhanHinh(n, dungI, ten) { var c = 'ABCDEGHK'.slice(0, n).split('').map(function (x) { return (ten || 'Hình') + ' ' + x; }); return { chon: c, dung: c[dungI] }; }
  var DAU = ['>', '<', '='];
  function dau(a, b) { return a > b ? '>' : a < b ? '<' : '='; }
  /** Bốn lời đọc / bốn dãy… : đáp án + ứng viên */
  function bon(dung, ds) { var o = [dung]; ds.forEach(function (x) { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); }); return o; }
  function dungSai(de, than, la, o) { return cau(de, than, la ? 'Đúng' : 'Sai', ['Đúng', 'Sai'], Object.assign({ giu: 1 }, o || {})); }

  /* ===================== KHUNG CHỮ ===================== */
  /** Số và đơn vị đo không bị tách sang hai dòng */
  function dinh(s) { return String(s).replace(/ < /g, ' &lt; ').replace(/(\d) (?=(?:cm²|dm²|m²|mm²|km²|ha|cm³|dm³|m³|cm|dm|mm|km|m|kg|g|ml|l|°C|giờ|phút|giây|đồng|tấn|tạ|yến|%)(?![a-zà-ỹA-ZÀ-Ỹ]))/g, '$1\u00a0'); }
  function hoi(s) { return dinh(s).replace(/\?/g, '<span class="an">?</span>'); }
  function K(s) { return '<div class="khung-dovat">' + s + '</div>'; }
  function PT(s) { return K('<div class="pheptinh">' + hoi(s) + '</div>'); }
  function PTN(s) { return K('<div class="pheptinh nho' + (String(s).split('td-ps').length > 4 ? ' td-gon' : '') + '">' + hoi(s) + '</div>'); }
  /** Phương án là số đo ngắn như 3/4 dm², 120 cm: xếp hai cột được */
  function laSoDo(x) { var t = String(x).replace(/<[^>]+>/g, ''); return t.length < 11 && /^[\d\s,.\/]+(?:cm|dm|m|mm|km|ha|kg|g|l|ml|tạ|tấn|yến|giờ|phút|giây)?[²³]?$/.test(t); }
  function pt(s, nho) { return '<div class="pheptinh' + (nho ? ' nho' : '') + '">' + hoi(s) + '</div>'; }
  function nhan(s) { return '<div class="nhanho">' + hoi(s) + '</div>'; }
  /** Bảng: hàng đầu (hoặc ô đầu mỗi hàng) là tiêu đề. dau: 'hang' | 'cot' | 'ca' */
  function bang(ds, dau, nho) {
    var rong = Math.max.apply(null, ds.map(function (r) { return r.length; })), chat = nho && (rong > 4 || (rong === 4 && ds.some(function (r) { return r.join('').length > 24; }))); return '<div class="td-cuon"><table class="bang-toan' + (nho ? ' td-nho' : '') + (chat ? ' td-chat' : '') + '">' + ds.map(function (r, i) {
      return '<tr>' + r.map(function (c, j) { var h = (dau !== 'cot' && i === 0) || (dau !== 'hang' && j === 0); return (h ? '<th>' : '<td>') + hoi(c) + (h ? '</th>' : '</td>'); }).join('') + '</tr>';
    }).join('') + '</table></div>';
  }
  /** Các thẻ rời: mỗi thẻ một biểu thức / một số */
  function the(ds, lop) { return '<div class="td-the' + (lop ? ' ' + lop : '') + '">' + ds.map(function (x) { return '<span>' + hoi(x) + '</span>'; }).join('') + '</div>'; }
  /** Đoạn chữ dài (lời thoại, đề toán có nhiều dòng) */
  function doan(s) { return '<div class="khung-bai">' + s + '</div>'; }

  /* đồ vật đếm: dùng hình của trang nếu có (hienThiVat), không thì biểu tượng */
  function vat(e) { try { if (typeof T.hienThiVat === 'function') return T.hienThiVat(e); } catch (_) { } return e; }
  function vats(n, e, mo) { return '<div class="vatluoi">' + day(n, function (i) { return '<span' + (mo && mo(i) ? ' class="td-mo"' : '') + '>' + vat(e) + '</span>'; }).join('') + '</div>'; }
  function nhom(ds, e) { return '<div class="vatluoi">' + ds.map(function (x) { return '<span' + (x.mo ? ' class="td-mo"' : '') + '>' + vat(x.e || e) + '</span>'; }).join('') + '</div>'; }
  /** Hai (ba) nhóm đứng cạnh nhau, có nhãn dưới mỗi nhóm */
  function hai(ds) { var m = ['', ' hong', ' xanhla']; return '<div class="hang td-hai">' + ds.map(function (x, i) { return '<div class="ro' + m[i % 3] + '">' + x[0] + (x[1] ? '<div class="nhanho">' + x[1] + '</div>' : '') + '</div>'; }).join('') + '</div>'; }

  /* ===================== HÌNH VẼ ===================== */
  var N = '#16325c', X = '#4a9bff', D = '#ff5e73', L = '#43c46b', V = '#ffb02e', TIM = '#9b5de5', CHU = '#0c4a6e', DO = '#dc2626';
  T.mau_ = { X: X, D: D, L: L, V: V, TIM: TIM };
  function f1(x) { return Math.round(x * 100) / 100; }
  function svg(w0, h, s, px, ten) {
    return '<svg class="hinhve" viewBox="0 0 ' + f1(w0) + ' ' + f1(h) + '" width="' + Math.round(px || Math.min(w0 * 1.25, 560)) + '"' + (ten ? ' role="img" aria-label="' + ten + '"' : '') + '>' + s + '</svg>';
  }
  function chu(x, y, s, o) {
    o = o || {}; s = String(s);
    return '<text x="' + f1(x) + '" y="' + f1(y) + '" text-anchor="' + (o.neo || 'middle') + '" fill="' + (o.mau || (s === '?' ? DO : CHU)) + '" font-family="' + (o.phong || 'Baloo 2, sans-serif') + '" font-size="' + (o.co || 16) + '" font-weight="' + (o.dam || 800) + '"'
      + (o.xoay ? ' transform="rotate(' + o.xoay + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + '>' + s + '</text>';
  }
  function net(x1, y1, x2, y2, o) { o = o || {}; return '<path d="M' + f1(x1) + ' ' + f1(y1) + 'L' + f1(x2) + ' ' + f1(y2) + '" stroke="' + (o.mau || N) + '" stroke-width="' + (o.day || 2.4) + '" fill="none" stroke-linecap="round"' + (o.dut ? ' stroke-dasharray="' + (o.dut === true ? '5 5' : o.dut) + '"' : '') + '/>'; }
  function chn(x, y, r, c, o) { o = o || {}; return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(r) + '" height="' + f1(c) + '" rx="' + (o.bo === undefined ? 3 : o.bo) + '" fill="' + (o.nen || '#fff') + '" stroke="' + (o.mau || N) + '" stroke-width="' + (o.day || 2.2) + '"' + (o.dut ? ' stroke-dasharray="5 4"' : '') + '/>'; }
  function tr(x, y, r, o) { o = o || {}; return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + (o.nen || '#fff') + '" stroke="' + (o.mau || N) + '" stroke-width="' + (o.day === undefined ? 2.2 : o.day) + '"/>'; }
  function dg(ds, o) { o = o || {}; return '<path d="M' + ds.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + (o.mo ? '' : 'z') + '" fill="' + (o.nen || 'none') + '" stroke="' + (o.mau || N) + '" stroke-width="' + (o.day || 2.2) + '" stroke-linejoin="round"' + (o.dut ? ' stroke-dasharray="5 4"' : '') + '/>'; }
  /** Mũi tên từ (x1,y1) tới (x2,y2) */
  function mten(x1, y1, x2, y2, o) {
    o = o || {}; var g = Math.atan2(y2 - y1, x2 - x1), k = o.dau || 8, m = o.mau || '#0284c7';
    return net(x1, y1, x2 - Math.cos(g) * k * .6, y2 - Math.sin(g) * k * .6, { mau: m, day: o.day || 2.6 })
      + '<path d="M' + f1(x2) + ' ' + f1(y2) + 'L' + f1(x2 - Math.cos(g - .45) * k) + ' ' + f1(y2 - Math.sin(g - .45) * k) + 'L' + f1(x2 - Math.cos(g + .45) * k) + ' ' + f1(y2 - Math.sin(g + .45) * k) + 'z" fill="' + m + '"/>';
  }

  /** Cỡ chữ lớn nhất (không quá co) để chữ t nằm gọn trong bề rộng r: chữ số Baloo 2 đậm rộng khoảng 0,6 cỡ chữ */
  function coVua(t, r, co) { var e = 0; String(t).split('').forEach(function (c) { e += /[\s.,;:il|]/.test(c) ? .3 : /[mMwW%]/.test(c) ? .95 : /[A-ZĐ]/.test(c) ? .7 : .6; }); return +f1(Math.max(7.5, Math.min(co, r / Math.max(e, .6)))); }
  T.coVua = coVua;

  var H = T.hinh;
  /** Đoàn tàu chở số: ds các số, '?' là toa cần điền */
  H.tau = function (ds) {
    var m = [X, L, V, '#ff8fb4', '#8fd3ff', '#b7a6ff'], s = '<g transform="translate(2,14)" stroke="' + N + '" stroke-width="2.2" stroke-linejoin="round"><path d="M8 14h20V2h16v28H8z" fill="#e8344e"/><rect x="31" y="6" width="9" height="8" rx="2" fill="#ffd34d" stroke-width="1.5"/><path d="M12 14V4h7v10z" fill="#9fb0c6"/>' + tr(17, 32, 5.5, { nen: '#3b4657' }) + tr(36, 32, 5.5, { nen: '#3b4657' }) + '</g>';
    var dai = Math.max.apply(null, ds.map(function (x) { return String(x).length; })), b = dai > 6 ? 78 : dai > 4 ? 62 : 50;
    ds.forEach(function (x, i) {
      var a = 52 + i * b; s += net(a - 5, 40, a + 1, 40, { day: 3 }) + chn(a, 14, b - 6, 29, { nen: x === '?' ? '#fff7d6' : m[i % 6], bo: 5 }) + chu(a + (b - 6) / 2, 35, x, { co: coVua(x, (b - 6) * .86, dai > 4 ? 15.5 : String(x).length > 2 ? 16 : 20) }) + tr(a + 11, 46, 5.5, { nen: '#3b4657' }) + tr(a + b - 17, 46, 5.5, { nen: '#3b4657' });
    });
    var r = 56 + ds.length * b; return svg(r, 58, s + net(3, 53, r - 3, 53, { day: 3.4, mau: '#b08a2a' }), r * 1.35);
  };
  /** Dãy ô tròn nối nhau (dãy số) */
  H.dayTron = function (ds, o) {
    o = o || {}; var dai = Math.max.apply(null, ds.map(function (x) { return String(x).length; })), b = o.buoc || (dai > 8 ? 98 : dai > 6 ? 82 : dai > 4 ? 66 : 50), dep = b > 50, rx = dep ? b / 2 - 4 : Math.min(b / 2 - 5, 24), ry = dep ? 20 : rx, x0 = dep ? rx + 5 : 28, s = '', cot = dai > 8 && ds.length > 3 ? Math.ceil(ds.length / 2) : ds.length;
    if (cot < ds.length) { ds.forEach(function (x, i) { var a = x0 + (i % cot) * b, y = 24 + Math.floor(i / cot) * 50; if (i % cot) s = net(a - b, y, a, y, { mau: '#7dd3fc', day: 3 }) + s; s += '<ellipse cx="' + a + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (x === '?' ? '#fff3bf' : '#e0f2fe') + '" stroke="#0284c7" stroke-width="2.2"/>' + chu(a, y + 6, x, { co: 14 }); }); var w2 = 2 * x0 + (cot - 1) * b; return svg(w2, 98, s, w2 * 1.3); }
    ds.forEach(function (x, i) { var a = x0 + i * b, y = 30 + (o.thang ? 0 : i % 2 ? 6 : 0); if (i) s = net(a - b, 30 + (o.thang ? 0 : i % 2 ? 0 : 6), a, y, { mau: '#7dd3fc', day: 3 }) + s; s += '<ellipse cx="' + a + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (x === '?' ? '#fff3bf' : '#e0f2fe') + '" stroke="#0284c7" stroke-width="2.2"/>' + chu(a, y + (dai > 2 && !dep ? 5 : 6), x, { co: dep ? coVua(x, 2 * rx * .8, 15.5) : dai > 3 ? 12.8 : dai > 2 ? 15 : 18 }); });
    var w1 = 2 * x0 + (ds.length - 1) * b; return svg(w1, 66, s, w1 * 1.3);
  };
  /** Những quả bóng có ghi số / phép tính */
  H.bongSo = function (ds, o) {
    o = o || {}; var m = ['#ffd6dc', '#d3e8ff', '#d5f5df', '#ffe9c2', '#e7dcfb', '#ffe1ef', '#d8f3ff', '#fdf3b0'], d = Math.max.apply(null, ds.map(function (x) { return String(x).length; })), r = d > 5 ? 36 : d > 3 ? 31 : 24, cot = o.cot || (ds.length > 6 ? Math.ceil(ds.length / 2) : Math.min(ds.length, d > 5 ? 3 : 4)), s = '';
    ds.forEach(function (x, i) { var a = r + 8 + (i % cot) * (2 * r + 14), y = r + 6 + Math.floor(i / cot) * (2 * r + 12); s += '<ellipse cx="' + a + '" cy="' + y + '" rx="' + r + '" ry="' + (d > 3 ? r * .72 : r) + '" fill="' + m[i % 8] + '" stroke="' + N + '" stroke-width="2"/>' + chu(a, y + 6, x, { co: d > 5 ? 15 : 17 }); });
    var w1 = cot * (2 * r + 14) + 2, h1 = Math.ceil(ds.length / cot) * (2 * r + 12) + (d > 3 ? -r * .3 : 0); return svg(w1, h1, s, w1 * 1.3);
  };
  function cham(n, x, y, k, m) { var p = { 0: [], 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n] || []; return p.map(function (q) { return tr(x + q[0] * k, y + q[1] * k, k * .36, { nen: m || '#e8344e', day: 0 }); }).join(''); }
  T.cham = cham;
  /** Các mặt xúc xắc đứng cạnh nhau */
  H.xucXac = function (ds, giua) { var s = '', b = giua && giua.length > 1 ? 92 : 76; ds.forEach(function (n, i) { var a = 6 + i * b; s += chn(a, 6, 54, 54, { nen: '#fff7d6', bo: 9 }) + cham(n, a + 13, 19, 14); if (giua && i < ds.length - 1) s += chu(a + (b + 54) / 2, 40, giua, { co: giua.length > 1 ? 19 : 24 }); }); var w1 = ds.length * b - (b - 66); return svg(w1, 66, s, w1 * 1.25); };
  /** Tháp số: mỗi viên trên bằng tổng hai viên ngay dưới. tang = [[đỉnh],[…],…] */
  H.thap = function (tang) {
    var n = tang.length, d = Math.max.apply(null, tang.map(function (r) { return Math.max.apply(null, r.map(function (x) { return String(x).length; })); })), b = d > 2 ? 58 : 48, s = '';
    tang.forEach(function (r, i) { r.forEach(function (x, j) { s += chn(6 + (n - r.length) * b / 2 + j * b, 6 + i * 36, b - 2, 34, { nen: x === '?' ? '#fff3bf' : x === '' ? '#f1f5f9' : '#ffd9b0', bo: 4, mau: '#b45309' }) + chu(6 + (n - r.length) * b / 2 + j * b + b / 2 - 1, 29 + i * 36, x, { co: 18 }); }); });
    var w1 = n * b + 10; return svg(w1, n * 36 + 12, s, w1 * 1.35);
  };
  /** Dãy tính theo mũi tên: so0 —(phép)→ ô —(phép)→ ô. o: giá trị các ô sau, '?' là ô cần tìm */
  H.muiTen = function (dau0, phep, o) {
    var ds = [dau0].concat(o), d = Math.max.apply(null, ds.map(function (x) { return String(x).length; })), r = d > 5 ? 76 : d > 3 ? 60 : 46, k = Math.max(44, 14 + Math.max.apply(null, phep.map(function (x) { return String(x).length; })) * 9.5), s = '', x = 4;
    ds.forEach(function (v, i) { s += (i % 2 ? '<ellipse cx="' + (x + r / 2) + '" cy="34" rx="' + r / 2 + '" ry="21" fill="' + (v === '?' ? '#fff3bf' : v === '' ? '#f8fafc' : '#d5f5df') + '" stroke="' + N + '" stroke-width="2.2"/>' : chn(x, 14, r, 40, { nen: v === '?' ? '#fff3bf' : v === '' ? '#f8fafc' : '#d3e8ff', bo: 8 })) + chu(x + r / 2, 40, v, { co: coVua(v, r * .84, 18) }); x += r; if (i < phep.length) { s += mten(x + 3, 34, x + k - 3, 34) + chu(x + k / 2, 23, phep[i], { co: 14.5, mau: '#b45309' }); x += k; } });
    return svg(x + 4, 62, s, Math.min((x + 4) * 1.3, 600));
  };
  /** Sơ đồ tách – gộp: một ô trên, hai (ba) ô dưới */
  H.tach = function (tr0, duoi) {
    var b = Math.max(52, 14 + 11 * Math.max.apply(null, duoi.concat([tr0]).map(function (x) { return String(x).length; }))), w1 = duoi.length * (b + 22) + 10, s = '';
    duoi.forEach(function (x, i) { var a = 5 + i * (b + 22) + 11; s += net(w1 / 2, 40, a + b / 2, 68, { mau: '#0284c7' }); s += chn(a, 68, b, 36, { nen: x === '?' ? '#fff3bf' : '#d5f5df', bo: 9 }) + chu(a + b / 2, 92, x, { co: 19 }); });
    return svg(w1, 110, s + chn(w1 / 2 - b / 2, 5, b, 36, { nen: tr0 === '?' ? '#fff3bf' : '#ffe1b8', bo: 9 }) + chu(w1 / 2, 29, tr0, { co: 19 }), w1 * 1.25);
  };
  /** Ngôi nhà tách số: mái ghi tổng, mỗi tầng hai ô cộng lại bằng số trên mái */
  H.nha = function (n, dong) {
    var s = dg([[8, 40], [68, 6], [128, 40]], { nen: '#ffb3c1' }) + chu(68, 33, n, { co: 20 });
    dong.forEach(function (d, i) { s += chn(16, 40 + i * 31, 52, 31, { nen: d[0] === '?' ? '#fff3bf' : '#e0f2fe', bo: 0 }) + chn(68, 40 + i * 31, 52, 31, { nen: d[1] === '?' ? '#fff3bf' : '#e0f2fe', bo: 0 }) + chu(42, 62 + i * 31, d[0], { co: 18 }) + chu(94, 62 + i * 31, d[1], { co: 18 }); });
    return svg(136, 46 + dong.length * 31, s, 180);
  };
  /** Hình phẳng nhỏ: vuong, tron, tamgiac, cn, thoi (hình vuông đặt nghiêng), thang, sao, ov (hình bầu dục), ngugiac */
  function phang(l, x, y, r, m) {
    var o = { nen: m };
    if (l === 'vuong') return chn(x - r * .8, y - r * .8, r * 1.6, r * 1.6, { nen: m, bo: 1 });
    if (l === 'nghieng') return dg([[x, y - r * 1.05], [x + r * 1.05, y], [x, y + r * 1.05], [x - r * 1.05, y]], o);
    if (l === 'tron') return tr(x, y, r * .9, o);
    if (l === 'cn') return chn(x - r, y - r * .55, r * 2, r * 1.1, { nen: m, bo: 1 });
    if (l === 'cnd') return chn(x - r * .5, y - r, r, r * 2, { nen: m, bo: 1 });
    if (l === 'tamgiac') return dg([[x, y - r * .9], [x + r, y + r * .8], [x - r, y + r * .8]], o);
    if (l === 'tamgiac2') return dg([[x - r * .9, y - r * .9], [x + r * 1.05, y + r * .8], [x - r * .9, y + r * .8]], o);
    if (l === 'tamgiac3') return dg([[x - r * .2, y + r * .9], [x + r, y - r * .8], [x - r, y - r * .5]], o);
    if (l === 'thang') return dg([[x - r * .55, y - r * .6], [x + r * .55, y - r * .6], [x + r, y + r * .6], [x - r, y + r * .6]], o);
    if (l === 'bh') return dg([[x - r * .5, y - r * .6], [x + r, y - r * .6], [x + r * .5, y + r * .6], [x - r, y + r * .6]], o);
    if (l === 'tug') return dg([[x - r, y + r * .7], [x - r * .55, y - r * .75], [x + r * .9, y - r * .5], [x + r * .6, y + r * .85]], o);
    if (l === 'tug2') return dg([[x - r * .8, y + r * .8], [x - r, y - r * .5], [x + r * .5, y - r * .85], [x + r, y + r * .3]], o);
    if (l === 'ov') return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + r + '" ry="' + f1(r * .58) + '" fill="' + m + '" stroke="' + N + '" stroke-width="2.2"/>';
    if (l === 'ngugiac') return dg(day(5, function (i) { var g = -Math.PI / 2 + i * Math.PI * 2 / 5; return [x + Math.cos(g) * r, y + Math.sin(g) * r]; }), o);
    if (l === 'sao') return dg(day(10, function (i) { var g = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; return [x + Math.cos(g) * k, y + Math.sin(g) * k]; }), o);
    if (l === '?') return chn(x - r * .9, y - r * .9, r * 1.8, r * 1.8, { nen: '#fff3bf', dut: 1, mau: '#d97706', bo: 6 }) + chu(x, y + 8, '?', { co: 24 });
    return '';
  }
  T.phang = phang;
  var MAU4 = ['#ff6b7f', '#4a9bff', '#43c46b', '#ffc93c', '#b388ff', '#ff9f5a'];
  T.MAU4 = MAU4;
  /** Hàng hình có nhãn A, B, C… : ds = [{l, m, r?}] */
  H.hinhNhan = function (ds, cot) {
    cot = cot || (ds.length > 5 ? Math.ceil(ds.length / 2) : ds.length); var s = '';
    ds.forEach(function (h, i) { var x = 36 + (i % cot) * 66, y = 32 + Math.floor(i / cot) * 84; s += phang(h.l, x, y, h.r || 24, h.m) + chu(x, y + 46, 'ABCDEGHKLM'[i], { co: 16 }); });
    var w1 = cot * 66 + 6; return svg(w1, Math.ceil(ds.length / cot) * 84 + 2, s, w1 * 1.3);
  };
  /** Dãy hình theo quy luật (ô '?' là chỗ cần tìm) và hàng phương án có nhãn */
  H.quyLuat = function (ds, pa) {
    var b = ds.length > 9 ? 36 : 42, s = ''; ds.forEach(function (h, i) { s += phang(h.l, 24 + i * b, 26, h.r || 15, h.m); });
    var w1 = 12 + ds.length * b, y0 = 92, d = Math.min(74, w1 / pa.length); s += net(4, 54, w1 - 4, 54, { mau: '#bae6fd', day: 2 });
    pa.forEach(function (h, i) { var x = w1 / 2 + (i - (pa.length - 1) / 2) * d; s += phang(h.l, x, y0 - 10, h.r || 17, h.m) + chu(x, y0 + 26, 'ABCD'[i], { co: 15 }); });
    return svg(w1, y0 + 34, s, w1 * 1.35);
  };
  /** Khối: lp (lập phương), hcn (hộp chữ nhật nằm), hcnd (đứng), tru, trun (trụ nằm), cau, lt (lăng trụ tam giác) */
  function toi(m, k) { var n = parseInt(m.slice(1), 16), r = [n >> 16, n >> 8 & 255, n & 255].map(function (c) { return Math.max(0, Math.min(255, Math.round(c * k))); }); return 'rgb(' + r.join(',') + ')'; }
  T.toi = toi;
  function hop(x, y, r, c, s, m, m2, m3) { return chn(x, y + s, r, c, { nen: m, bo: 0, day: 2 }) + dg([[x, y + s], [x + s, y], [x + r + s, y], [x + r, y + s]], { nen: m2 || toi(m, 1.18), day: 2 }) + dg([[x + r, y + s], [x + r + s, y], [x + r + s, y + c], [x + r, y + c + s]], { nen: m3 || toi(m, .78), day: 2 }); }
  T.hop = hop;
  function khoi(l, x, y, r, m) {
    if (l === 'lp') return hop(x - r * .8, y - r * .8, r * 1.2, r * 1.2, r * .42, m);
    if (l === 'hcn') return hop(x - r * 1.05, y - r * .55, r * 1.65, r * .8, r * .42, m);
    if (l === 'hcnd') return hop(x - r * .62, y - r, r * .85, r * 1.55, r * .38, m);
    if (l === 'tru') return '<path d="M' + f1(x - r * .55) + ' ' + f1(y - r * .65) + 'v' + f1(r * 1.35) + 'a' + f1(r * .55) + ' ' + f1(r * .2) + ' 0 0 0 ' + f1(r * 1.1) + ' 0v-' + f1(r * 1.35) + '" fill="' + m + '" stroke="' + N + '" stroke-width="2"/><ellipse cx="' + f1(x) + '" cy="' + f1(y - r * .65) + '" rx="' + f1(r * .55) + '" ry="' + f1(r * .2) + '" fill="' + toi(m, 1.18) + '" stroke="' + N + '" stroke-width="2"/>';
    if (l === 'trun') return '<path d="M' + f1(x - r * .7) + ' ' + f1(y - r * .5) + 'h' + f1(r * 1.35) + 'a' + f1(r * .2) + ' ' + f1(r * .5) + ' 0 0 1 0 ' + f1(r) + 'h-' + f1(r * 1.35) + '" fill="' + m + '" stroke="' + N + '" stroke-width="2"/><ellipse cx="' + f1(x - r * .7) + '" cy="' + f1(y) + '" rx="' + f1(r * .2) + '" ry="' + f1(r * .5) + '" fill="' + toi(m, 1.18) + '" stroke="' + N + '" stroke-width="2"/>';
    if (l === 'cau') return tr(x, y, r * .85, { nen: m }) + '<ellipse cx="' + f1(x - r * .3) + '" cy="' + f1(y - r * .38) + '" rx="' + f1(r * .22) + '" ry="' + f1(r * .13) + '" fill="#fff" opacity=".75"/>';
    if (l === 'lt') return dg([[x - r, y + r * .6], [x - r * .35, y - r * .5], [x + r * .3, y + r * .6]], { nen: m, day: 2 }) + dg([[x - r * .35, y - r * .5], [x + r * .35, y - r * .85], [x + r, y + r * .25], [x + r * .3, y + r * .6]], { nen: toi(m, .8), day: 2 });
    if (l === '?') return phang('?', x, y, r * .9);
    return '';
  }
  T.khoi = khoi;
  H.khoiNhan = function (ds, cot) {
    cot = cot || (ds.length > 4 ? 3 : ds.length); var s = '', ha = Math.max(0, 6 + Math.max.apply(null, ds.map(function (h) { return h.r || 30; })) - 36);
    ds.forEach(function (h, i) { var x = 42 + (i % cot) * 80, y = 36 + ha + Math.floor(i / cot) * 92; s += khoi(h.l, x, y, h.r || 30, h.m) + chu(x, y + 50, 'ABCDEGHK'[i], { co: 16 }); });
    var w1 = cot * 80 + 6; return svg(w1, Math.ceil(ds.length / cot) * 92 + 2 + ha, s, w1 * 1.3);
  };
  H.quyLuatKhoi = function (ds, pa) {
    var b = 48, s = ''; ds.forEach(function (h, i) { s += khoi(h.l, 24 + i * b, 30, h.r || 19, h.m); });
    var w1 = 14 + ds.length * b, d = Math.min(80, w1 / pa.length); s += net(4, 62, w1 - 4, 62, { mau: '#bae6fd', day: 2 });
    pa.forEach(function (h, i) { var x = w1 / 2 + (i - (pa.length - 1) / 2) * d; s += khoi(h.l, x, 92, h.r || 20, h.m) + chu(x, 134, 'ABCD'[i], { co: 15 }); });
    return svg(w1, 142, s, w1 * 1.35);
  };
  /** Xếp khối lập phương nhỏ nhìn từ trước, ds = mảng các hàng (trên xuống dưới), 1 = có khối. nhan: tên hình ghi ở dưới */
  function xepKhoi(ds, x0, y0, a, m) { var s = '', d = a * .38, r = ds.length; for (var i = r - 1; i >= 0; i--) for (var j = 0; j < ds[i].length; j++) if (ds[i][j]) s += hop(x0 + j * a, y0 + i * a, a, a, d, typeof ds[i][j] === 'string' ? ds[i][j] : m); return s; }
  T.xepKhoi = xepKhoi;
  H.cacKhoiXep = function (ds, a) {
    a = a || 24; var s = '', x = 8, cao = Math.max.apply(null, ds.map(function (d) { return d.h.length; }));
    ds.forEach(function (d, i) { var r = Math.max.apply(null, d.h.map(function (z) { return z.length; })); s += xepKhoi(d.h, x, 6 + (cao - d.h.length) * a, a, d.m || '#ffd84d'); if (ds.length > 1 || d.ten) s += chu(x + r * a / 2 + 3, 6 + cao * a + a * .38 + 20, d.ten || 'ABCD'[i], { co: 16 }); x += r * a + a * .38 + 22; });
    return svg(x - 8, 6 + cao * a + a * .38 + (ds.length > 1 || ds[0].ten ? 28 : 6), s, (x - 8) * 1.35);
  };
  /** Khối lập phương lớn ba mặt ba màu (hoặc ba mặt xúc xắc) */
  H.baMat = function (truoc, tren, phai) { return svg(130, 128, hop(10, 6, 78, 78, 32, truoc, tren, phai), 180); };
  H.xucXac3 = function (t, tr0, p) {
    var e = function (a, b, m) { return '<ellipse cx="' + f1(a) + '" cy="' + f1(b) + '" rx="' + m[0] + '" ry="' + m[1] + '" fill="#e8344e"/>'; }, P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
    var s = hop(10, 6, 78, 78, 32, '#fffdf2', '#fff3c4', '#f3e3ae') + P[t].map(function (q) { return e(29 + q[0] * 20, 57 + q[1] * 20, [6, 6]); }).join('')
      + P[tr0].map(function (q) { var u = (q[0] + .75) / 3.5, v = (q[1] + .75) / 3.5; return e(10 + 32 * (1 - v) + 78 * u, 6 + 32 * v, [6, 3.2]); }).join('')
      + P[p].map(function (q) { var u = (q[0] + .75) / 3.5, v = (q[1] + .75) / 3.5; return e(88 + 32 * u, 38 - 32 * u + 78 * v, [3.2, 6]); }).join('');
    return svg(130, 128, s, 180);
  };
  /** Túi một chục quả và quả rời */
  function tui(x, y) { return '<path d="M' + (x + 11) + ' ' + (y + 9) + 'q-14 12 -9 30q14 7 28 0q5 -18 -9 -30z" fill="#e0f2fe" stroke="' + N + '" stroke-width="2"/><path d="M' + (x + 8) + ' ' + (y + 9) + 'h14M' + (x + 11) + ' ' + (y + 9) + 'l-4 -6h16l-4 6" fill="#bae6fd" stroke="' + N + '" stroke-width="2" stroke-linejoin="round"/>' + [[9, 33], [15, 33], [21, 33], [12, 27], [18, 27], [15, 21]].map(function (p) { return tr(x + p[0], y + p[1], 3.2, { nen: '#ff5a4d', day: .8 }); }).join('') + chu(x + 15, y + 52, '10', { co: 11.5 }); }
  function hangTui(c, d, x0, y0) { var s = ''; for (var i = 0; i < c; i++) s += tui(x0 + (i % 5) * 36, y0 + Math.floor(i / 5) * 58); var x1 = x0 + Math.min(c, 5) * 36 + 12; for (i = 0; i < d; i++) s += tr(x1 + (i % 5) * 16, y0 + 18 + Math.floor(i / 5) * 18, 6.5, { nen: '#ff5a4d', day: 1.6 }); return { s: s, w: x1 + (d ? Math.min(d, 5) * 16 : 0) + 4, h: y0 + Math.ceil(Math.max(c, 1) / 5) * 58 + 4 }; }
  H.tuiQua = function (c, d) { var r = hangTui(c, d, 6, 4); return svg(r.w, Math.max(r.h, 62), r.s, r.w * 1.35); };
  T.hangTui = hangTui;
  /** Thẻ que tính: c bó một chục, d que rời */
  H.que = function (c, d) {
    var s = '', i, k; for (i = 0; i < c; i++) { var x = 8 + i * 27; for (k = 0; k < 5; k++) s += chn(x + k * 4.2, 8, 3, 46, { nen: '#f0cf8f', mau: '#b45309', day: .7, bo: 1.5 }); s += chn(x - 2, 27, 24, 7, { nen: '#e8344e', bo: 3, day: 1.4 }); }
    for (i = 0; i < d; i++) s += chn(14 + c * 27 + i * 8, 12, 3.2, 40, { nen: '#8fd3ff', mau: '#0369a1', day: .7, bo: 1.5 });
    var w1 = Math.max(110, 26 + c * 27 + d * 8); return svg(w1, 62, s, w1 * 1.35);
  };
  /** Một phần bảng các số từ 1 đến 100: từ hàng h0 (0 là 1–10), cột c0, r×c ô; hoi: số ở ô '?'; trong: các số để trống */
  H.bang100 = function (h0, c0, r, c, hoiO, trong) { var s = ''; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) { var v = (h0 + i) * 10 + c0 + j + 1, k = hoiO === v, t = trong && trong.indexOf(v) >= 0; s += chn(4 + j * 38, 4 + i * 32, 38, 32, { nen: k ? '#fff3bf' : t ? '#e2e8f0' : (i + j) % 2 ? '#eef7ff' : '#fff', bo: 0, day: 1.4, mau: '#7dd3fc' }) + chu(23 + j * 38, 26 + i * 32, k ? '?' : t ? '' : v, { co: 16.5 }); } return svg(c * 38 + 8, r * 32 + 8, s, (c * 38 + 8) * 1.3); };
  /** Các hình tô trên lưới ô vuông: ds = [{o: [[hàng, cột]…], m}] đặt cạnh nhau, có nhãn */
  H.oLuoi = function (ds, a) {
    a = a || 17; var s = '', x = 8, cao = Math.max.apply(null, ds.map(function (d) { return Math.max.apply(null, d.o.map(function (p) { return p[0]; })) + 1; }));
    ds.forEach(function (d, i) { var r = Math.max.apply(null, d.o.map(function (p) { return p[1]; })) + 1; d.o.forEach(function (p) { s += chn(x + p[1] * a, 6 + p[0] * a, a, a, { nen: d.m, bo: 0, day: 1.5 }); }); if (ds.length > 1) s += chu(x + r * a / 2, 6 + cao * a + 20, 'ABCD'[i], { co: 16 }); x += r * a + 22; });
    return svg(x - 14, cao * a + (ds.length > 1 ? 32 : 12), s, (x - 14) * 1.35);
  };
  /** Thước kẻ cm và đồ vật; tu = vạch đặt đầu trái của vật (0 là đặt đúng) */
  H.thuoc = function (vatDai, o) {
    o = o || {}; var n = o.n || Math.max(10, vatDai + (o.tu || 0) + 1), b = Math.min(26, 300 / n), le = 16, s = '', tu = o.tu || 0;
    s += '<g>' + dg([[le + tu * b, 22], [le + (tu + vatDai) * b - 9, 22], [le + (tu + vatDai) * b, 29], [le + (tu + vatDai) * b - 9, 36], [le + tu * b, 36]], { nen: o.m || V }) + chn(le + tu * b, 22, 9, 14, { nen: '#ff8fb4', bo: 1 }) + '</g>';
    s += chn(le - 9, 46, n * b + 18, 32, { nen: '#ffe27a', bo: 5 }); for (var i = 0; i <= n; i++) s += net(le + i * b, 46, le + i * b, i % 5 ? 53 : 57, { day: 1.6, mau: '#7a5b00' }) + chu(le + i * b, 70, i, { co: b < 20 ? 10.5 : 12, mau: '#7a5b00' });
    s += net(le + tu * b, 38, le + tu * b, 46, { dut: '2 3', day: 1.3, mau: '#64748b' }) + net(le + (tu + vatDai) * b, 31, le + (tu + vatDai) * b, 46, { dut: '2 3', day: 1.3, mau: '#64748b' });
    return svg(n * b + 32, 84, s, Math.min((n * b + 32) * 1.35, 470));
  };
  /** Các băng giấy trên lưới ô vuông 1 cm: ds = [{d: dài, x: cột bắt đầu, m, doc?}] */
  H.bangLuoi = function (ds, cot) {
    cot = cot || 12; var a = 22, r = ds.length * 2 + 1, s = ''; for (var i = 0; i <= cot; i++) s += net(26 + i * a, 4, 26 + i * a, 4 + r * a, { mau: '#bfe0f7', day: 1.1 }); for (i = 0; i <= r; i++) s += net(26, 4 + i * a, 26 + cot * a, 4 + i * a, { mau: '#bfe0f7', day: 1.1 });
    ds.forEach(function (d, k) { s += chn(26 + d.x * a, 4 + (2 * k + 1) * a, d.d * a, a, { nen: d.m, bo: 0, day: 1.8 }) + chu(13, 4 + (2 * k + 1) * a + 17, 'ABCD'[k], { co: 16 }); });
    return svg(30 + cot * a, 8 + r * a, s, (30 + cot * a) * 1.3);
  };
  /** Mặt đồng hồ kim; nhãn ở dưới nếu có */
  function matDongHo(cx, cy, r, g, p, o) {
    o = o || {}; var s = tr(cx, cy, r, { nen: o.vien || '#ffd34d', day: 2.4 }) + tr(cx, cy, r * .86, { day: 1.8 }), i, a;
    for (i = 0; i < 60; i++) { if (i % 5 && r < 50) continue; a = i * Math.PI / 30; var r1 = r * (i % 5 ? .81 : .77); s += net(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1, cx + Math.sin(a) * r * .85, cy - Math.cos(a) * r * .85, { day: i % 5 ? .9 : 1.8 }); }
    for (i = 1; i <= 12; i++) { a = i * Math.PI / 6; s += chu(cx + Math.sin(a) * r * .63, cy - Math.cos(a) * r * .63 + r * .085, i, { co: r * .235, mau: N }); }
    var ag = (g % 12 + p / 60) * Math.PI / 6, ap = p * Math.PI / 30;
    s += net(cx, cy, cx + Math.sin(ag) * r * .42, cy - Math.cos(ag) * r * .42, { day: r * .1, mau: '#e8344e' }) + net(cx, cy, cx + Math.sin(ap) * r * .68, cy - Math.cos(ap) * r * .68, { day: r * .06, mau: '#2563eb' });
    if (o.giay !== undefined) s += net(cx, cy, cx + Math.sin(o.giay * Math.PI / 30) * r * .72, cy - Math.cos(o.giay * Math.PI / 30) * r * .72, { day: r * .025, mau: '#16a34a' });
    return s + tr(cx, cy, r * .07, { nen: N, day: 0 });
  }
  T.matDongHo = matDongHo;
  H.dongHo = function (g, p, o) { return svg(120, 120, matDongHo(60, 60, 56, g, p || 0, o), (o && o.px) || 158); };
  /** Nhiều đồng hồ có nhãn A, B, C hoặc tên riêng */
  H.cacDongHo = function (ds, ten) { var s = ''; ds.forEach(function (d, i) { s += matDongHo(48 + i * 98, 48, 44, d[0], d[1] || 0) + chu(48 + i * 98, 112, ten ? ten[i] : 'ABCD'[i], { co: 16 }); }); return svg(ds.length * 98, 120, s, ds.length * 98 * 1.25); };
  /** Tờ lịch bóc: tháng (có thể bỏ), ngày, thứ */
  H.toLich = function (ds) {
    var s = ''; ds.forEach(function (d, i) { var x = 6 + i * 96; s += chn(x, 12, 80, 86, { bo: 9 }) + '<path d="M' + x + ' 34v-13a9 9 0 0 1 9 -9h62a9 9 0 0 1 9 9v13z" fill="#e8344e" stroke="' + N + '" stroke-width="2.2"/>' + chu(x + 40, 29, d.tren || '', { co: 12.5, mau: '#fff' }) + chu(x + 40, 72, d.ngay, { co: 34, mau: d.ngay === '?' ? DO : '#15284d' }) + chu(x + 40, 91, d.thu || '', { co: 12.5, mau: '#c2182f' }) + tr(x + 22, 10, 3.4, { nen: '#9fb0c6', day: 1.5 }) + tr(x + 58, 10, 3.4, { nen: '#9fb0c6', day: 1.5 }); });
    var w1 = ds.length * 96 - 4; return svg(w1, 104, s, w1 * 1.2);
  };
  /** Tờ lịch tháng: th tháng, soNgay, bd = thứ của ngày 1 (0 thứ Hai … 6 Chủ nhật), khoanh các ngày to[] */
  H.lichThang = function (th, soNgay, bd, to, an) {
    var s = chn(4, 4, 262, 26, { nen: '#e8344e', bo: 5 }) + chu(135, 23, 'Tháng ' + th, { co: 16, mau: '#fff' }), T7 = ['Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'CN'], r = Math.ceil((bd + soNgay) / 7);
    T7.forEach(function (t, i) { s += chu(23 + i * 37.4, 46, t, { co: 12, mau: i > 4 ? '#c2182f' : '#0369a1' }); });
    for (var d = 1; d <= soNgay; d++) { var k = bd + d - 1, x = 23 + (k % 7) * 37.4, y = 68 + Math.floor(k / 7) * 25; if (to && to.indexOf(d) >= 0) s += tr(x, y - 5.5, 12.5, { nen: '#fff3bf', mau: '#d97706', day: 2 }); s += chu(x, y, an && an.indexOf(d) >= 0 ? '?' : d, { co: 14.5, mau: (an && an.indexOf(d) >= 0) ? DO : k % 7 > 4 ? '#c2182f' : CHU }); }
    return svg(270, 62 + r * 25, chn(1, 1, 268, 60 + r * 25, { bo: 8, day: 1.6 }) + s, 350);
  };
  /** Cột tính dọc. Mỗi hàng là chuỗi, '?' là chữ số cần tìm. dung/sai: ghi dấu bên cạnh */
  H.cot = function (a, d, b, kq) {
    if ([a, b, kq].some(function (x) { return (typeof x === 'number' && !Number.isInteger(x)) || /,/.test(String(x)); })) return H.cotTP(a, d, b, kq);
    a = String(a).replace(/\s/g, ''); b = String(b).replace(/\s/g, ''); kq = kq === undefined || kq === null ? null : String(kq).replace(/\s/g, ''); var n = Math.max(a.length, b.length, kq ? kq.length : 0), c = 21, s = '', w1 = 34 + n * c;
    var hang = function (t, y, canh) { for (var i = 0; i < t.length; i++) { var x = w1 - 12 - (t.length - 1 - i) * c; if (t[i] === '?') s += chn(x - 9, y - 19, 18, 23, { nen: '#fff3bf', mau: '#d97706', bo: 4, day: 1.7 }); if (t[i] !== '_') s += chu(x, y, t[i], { co: 24 }); } };
    hang(a, 26); hang(b, 54); if (kq !== null) hang(kq, 90);
    s += chu(13, 42, d, { co: 24, mau: '#d97706' }) + net(8, 63, w1 - 2, 63, { day: 3 });
    return svg(w1 + 4, kq === null ? 72 : 98, s, (w1 + 4) * 1.7);
  };
  /** Cột tính với số thập phân: cộng, trừ thì dấu phẩy thẳng cột; nhân thì thẳng bên phải. o.lech: đặt lệch (thẳng bên phải) để hỏi đúng sai */
  H.cotTP = function (a, d, b, kq, o) {
    o = o || {}; var viet = function (x) { return x === undefined || x === null ? null : String(typeof x === 'number' ? gon(x) : x).replace(/\s/g, '').replace('.', ','); }, R3 = [a, b, kq].map(viet), nhan2 = d === '×' || o.lech, c = 21, tach = function (t) { var p = t.split(','); return [p[0], p[1] || '']; }, P = R3.map(function (t) { return t === null ? ['', ''] : tach(t); }), le = nhan2 ? 0 : Math.max(P[0][1].length, P[1][1].length, P[2][1].length), ng = nhan2 ? Math.max.apply(null, P.map(function (p) { return p[0].length + p[1].length; })) : Math.max(P[0][0].length, P[1][0].length, P[2][0].length), w1 = 36 + (ng + le) * c, s = '';
    var hang = function (p, y) { var t = p[0] + p[1], phai = nhan2 ? 0 : le - p[1].length; for (var i = 0; i < t.length; i++) { var x = w1 - 12 - (t.length - 1 - i + phai) * c; if (t[i] === '?') s += chn(x - 9, y - 19, 18, 23, { nen: '#fff3bf', mau: '#d97706', bo: 4, day: 1.7 }); s += chu(x, y, t[i], { co: 24 }); if (p[1] && i === p[0].length - 1) s += chu(x + c / 2, y, ',', { co: 24 }); } };
    hang(P[0], 26); hang(P[1], 54); if (R3[2] !== null) hang(P[2], 90); s += chu(13, 42, d, { co: 24, mau: '#d97706' }) + net(8, 63, w1 - 1, 63, { day: 3 });
    return svg(w1 + 4, R3[2] === null ? 72 : 98, s, Math.min((w1 + 4) * 1.7, 400));
  };
  /** Phép chia đặt tính chỉ ghi số bị chia và số chia (dùng được với số thập phân) */
  H.chiaTP = function (a, b) { var A = so(a), B = so(b), c = 15, w1 = A.length * c + 16, w2 = B.length * c + 26; return svg(w1 + w2, 62, chu(w1 / 2, 29, A, { co: 24 }) + net(w1, 6, w1, 58, { day: 2.6 }) + net(w1, 38, w1 + w2 - 4, 38, { day: 2.6 }) + chu(w1 + w2 / 2 - 2, 29, B, { co: 24 }), (w1 + w2) * 1.6); };
  /** Nhiều cột tính có nhãn A, B, C (chọn cách đặt tính đúng, tìm phép tính sai) */
  H.cacCot = function (ds) {
    var s = '', x0 = 4, c = 17, cao = 0; ds.forEach(function (d, k) {
      var r = d.slice(0, 3).map(function (t) { return t === undefined || t === null ? null : String(t).replace(/\s/g, ''); }), dau1 = d[3] || '+', lech = d[4] || 0, n = Math.max(r[0].length, r[1].length + Math.max(lech, 0), r[2] ? r[2].length : 0), w1 = 26 + n * c;
      s += chn(x0, 2, w1 + 8, r[2] ? 96 : 72, { nen: '#fff', mau: '#93c5fd', bo: 8, day: 1.6 });
      var hang = function (t, y, l) { for (var i = 0; i < t.length; i++) s += chu(x0 + w1 - 6 - (t.length - 1 - i + (l || 0)) * c, y, t[i], { co: 19.5 }); };
      hang(r[0], 25); hang(r[1], 48, lech); if (r[2]) hang(r[2], 82); s += chu(x0 + 12, 38, dau1, { co: 19, mau: '#d97706' }) + net(x0 + 6, 56, x0 + w1 + 2, 56, { day: 2.4 }) + chu(x0 + (w1 + 8) / 2, r[2] ? 117 : 92, 'ABCD'[k], { co: 16 }); cao = Math.max(cao, r[2] ? 124 : 99); x0 += w1 + 20;
    }); return svg(x0 - 8, cao, s, (x0 - 8) * 1.3);
  };
  /** Cân thăng bằng: hai bên là các túi / vật có ghi chữ */
  H.can = function (trai, phai, nghieng) {
    var nm = Math.max(trai.length, phai.length), w = Math.max(48, nm * 17), xa = w + 8, kc = Math.max(188, 2 * w + 62), g = xa + kc / 2, xb = xa + kc;
    var k = nghieng ? 9 * nghieng : 0, s = net(g, 34, g, 96, { day: 5 }) + dg([[g - 32, 104], [g + 32, 104], [g + 20, 96], [g - 20, 96]], { nen: '#94a3b8' }) + net(xa, 34 + k, xb, 34 - k, { day: 5, mau: '#f59e0b' }) + tr(g, 34, 5.5, { nen: '#f59e0b' });
    [[xa, k, trai], [xb, -k, phai]].forEach(function (d) {
      var x = d[0], y = 74 + d[1], n = d[2].length, b = n === 1 ? 62 : Math.min(44, (2 * w - 6) / n); s += net(x, 34 + d[1], x - w + 6, y, { day: 1.4, mau: '#64748b' }) + net(x, 34 + d[1], x + w - 6, y, { day: 1.4, mau: '#64748b' }) + '<path d="M' + (x - w) + ' ' + y + 'q' + w + ' 20 ' + 2 * w + ' 0z" fill="#cbd5e1" stroke="' + N + '" stroke-width="2"/>';
      d[2].forEach(function (v, i) {
        var a = x + (i - (n - 1) / 2) * b, t = String(v.t !== undefined ? v.t : v), m = v.m || '#ffd9b0', hai = n > 2 && /^\S+[ \u00a0]\S+$/.test(t) ? t.split(/[ \u00a0]/) : null, cao = hai ? 28 : 24;
        s += v.e ? '<text x="' + a + '" y="' + (y - 4) + '" text-anchor="middle" font-size="27">' + v.e + '</text>' : dg([[a - b * .42, y - 1], [a - b * .3, y - cao], [a + b * .3, y - cao], [a + b * .42, y - 1]], { nen: m, day: 1.8 }) + (hai ? chu(a, y - 14, hai[0], { co: coVua(hai[0], b * .6, 13) }) + chu(a, y - 5, hai[1], { co: 9.5 }) : chu(a, y - 7, t, { co: coVua(t, b * .66, n === 1 ? 14 : 13.2) }));
      });
    });
    return svg(xb + w + 8, 110, s, (xb + w + 8) * 1.3);
  };
  /** Đường đi: các chặng nối điểm, ghi độ dài */
  H.duong = function (ten, dai, o) {
    o = o || {}; var n = ten.length, b = 300 / (n - 1), s = '', p = ten.map(function (_, i) { return [36 + i * b * .92, i % 2 ? 26 : 62]; });
    if (o.thang) p = p.map(function (q) { return [q[0], 44]; });
    dai.forEach(function (d, i) { s += net(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], { day: 6, mau: '#f0c987' }) + net(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], { day: 1.4, mau: '#a16207', dut: '6 5' }) + chu((p[i][0] + p[i + 1][0]) / 2 + (o.thang ? 0 : 4), (p[i][1] + p[i + 1][1]) / 2 + (o.thang ? -10 : (i % 2 ? -11 : -13)), d, { co: 13.5, mau: '#b91c1c' }); });
    p.forEach(function (q, i) { s += tr(q[0], q[1], 8, { nen: [X, D, L, V, TIM][i % 5] }) + chu(q[0], q[1] + (o.thang || i % 2 === 0 ? 26 : -14), ten[i], { co: 13.5 }); });
    return svg(348, 96, s, 440);
  };

  /** Tia số từ a đến b, bước k. o: {hoi:[số ghi ?], trong:[số bỏ trống], tren:{số: chữ}, to:[số tô đậm]} */
  H.tiaSo = function (a, b, k, o) {
    o = o || {}; var n = Math.round((b - a) / k), r = 336, hien = n - (o.trong || []).length, dai = Math.max(so(a).length, so(b).length, so(gon(a + k)).length), it = hien < n, gan = n, truoc = null, i0, v0;
    for (i0 = 0; i0 <= n; i0++) { v0 = gon(a + i0 * k); if (o.trong && o.trong.indexOf(v0) >= 0) continue; if (truoc !== null) gan = Math.min(gan, i0 - truoc); truoc = i0; }      // hai số ghi gần nhau nhất cách mấy vạch: cỡ chữ vừa khoảng đó để các số không dính nhau
    var co1 = Math.max(10, Math.min(16, gan * (r - 48) / n * 1.18 / dai)), le = Math.max(so(a).length > 4 ? 26 : 20, it ? dai * co1 * .3 + 3 : 0), x0 = le, d = (r - x0 - Math.max(it ? le + 4 : 0, so(a).length > 4 ? 30 : 28)) / n, s = mten(5, 44, r - 3, 44, { mau: N, day: 2.4, dau: 10 });
    for (var i = 0; i <= n; i++) {
      var v = gon(a + i * k), x = x0 + i * d, h = o.hoi && o.hoi.indexOf(v) >= 0; s += net(x, 37, x, 51, { day: 2.2 });
      if (h) s += chn(x - 12, 55, 24, 22, { nen: '#fff3bf', mau: '#d97706', bo: 5, day: 1.6 }) + chu(x, 72, '?', { co: 17 }); else if (!(o.trong && o.trong.indexOf(v) >= 0)) s += chu(x, 71, so(v), { co: co1 });
      if (o.tren && o.tren[v] !== undefined) s += tr(x, 44, 4.5, { nen: '#e8344e', day: 0 }) + chu(x, 27, o.tren[v], { co: 16, mau: '#b91c1c' });
      if (o.to && o.to.indexOf(v) >= 0) s += tr(x, 44, 5, { nen: '#e8344e', day: 0 });
    }
    return svg(r, 82, s, 440);
  };
  /** Cân đồng hồ: kim chỉ kg, mặt chia vach số; ten: vật trên đĩa cân */
  H.canDongHo = function (ds, vach, he) {
    vach = vach || 10; var s = ''; ds.forEach(function (d, k) {
      var x = 70 + k * 136, i, a = d.kg * 2 * Math.PI / vach; s += '<path d="M' + (x - 34) + ' 40h68l-8 14h-52z" fill="#cbd5e1" stroke="' + N + '" stroke-width="2"/>' + chn(x - 26, 14, 52, 27, { nen: d.m || '#ffd9b0', bo: 7 }) + chu(x, 33, d.ten, { co: d.ten.length > 5 ? 12 : 14 }) + dg([[x - 40, 146], [x - 34, 54], [x + 34, 54], [x + 40, 146]], { nen: '#7fd1ae' }) + tr(x, 99, 32);
      for (i = 0; i < vach; i++) { var g = i * 2 * Math.PI / vach; s += net(x + Math.sin(g) * 27, 99 - Math.cos(g) * 27, x + Math.sin(g) * 31, 99 - Math.cos(g) * 31, { day: 1.4 }) + (he ? (i % 2 ? '' : chu(x + Math.sin(g) * 18, 102 - Math.cos(g) * 19, i * he, { co: 9, mau: N })) : chu(x + Math.sin(g) * 20, 102.5 - Math.cos(g) * 20, i, { co: 10.5, mau: N })); }
      s += net(x, 99, x + Math.sin(a) * 25, 99 - Math.cos(a) * 25, { day: 2.6, mau: '#dc2626' }) + tr(x, 99, 3.4, { nen: '#dc2626', day: 0 }) + chu(x, 143, he ? 'g' : 'kg', { co: 11, mau: '#fff' });
    }); return svg(ds.length * 136 + 4, 152, s, ds.length * 136 * 1.35);
  };
  /** Ca, cốc: ds = [chữ ghi trên ca]; hàng tối đa cot */
  H.ca = function (ds, o) {
    o = o || {}; var dai = Math.max.apply(null, ds.map(function (t) { return String(t).length; })), r = dai > 4 ? 46 : 33, cot = o.cot || 6, s = '', b = r + 19; ds.forEach(function (t, i) { var x = 8 + (i % cot) * b, y = 6 + Math.floor(i / cot) * 50, m = (o.m && o.m[i % o.m.length]) || '#8fd3ff'; s += '<path d="M' + (x + r - 1) + ' ' + (y + 10) + 'q12 2 10 12t-12 10" fill="none" stroke="' + N + '" stroke-width="2.4"/>' + '<path d="M' + x + ' ' + (y + 4) + 'h' + r + 'l-3 34h-' + (r - 6) + 'z" fill="' + m + '" stroke="' + N + '" stroke-width="2" stroke-linejoin="round"/>' + chu(x + r / 2, y + 27, t, { co: coVua(t, (r - 6) * .9, 14) }); });
    var rc = Math.max(o.rong || 0, Math.min(ds.length, cot)); return svg(rc * b + 8, Math.ceil(ds.length / cot) * 50 + 4, s, rc * b * 1.35);
  };
  /** Đường đi qua các điểm có ghi số (hạt dẻ, bông hoa): đầu – các số – cuối */
  H.duongSo = function (dau0, ds, cuoi, m) { var n = ds.length, b = 236 / (n + 1), s = '<path d="M34 46', i, y = function (i) { return i % 2 ? 26 : 58; }; for (i = 1; i <= n; i++) s += 'L' + f1(34 + i * b) + ' ' + y(i); s += 'L' + f1(34 + (n + 1) * b) + ' 46" fill="none" stroke="#a16207" stroke-width="2.4" stroke-dasharray="7 5"/>'; s += tr(34, 46, 13, { nen: '#ffd34d' }) + chu(34, 82, dau0, { co: 14 }) + tr(270, 46, 13, { nen: '#43c46b' }) + chu(270, 82, cuoi, { co: 14 }); ds.forEach(function (v, i) { s += tr(34 + (i + 1) * b, y(i + 1), 18, { nen: m || '#ffd9b0' }) + chu(34 + (i + 1) * b, y(i + 1) + 6, v, { co: 16.5 }); }); return svg(306, 88, s, 410); };
  /** Can (bình) ghi số lít, có nhãn ở dưới nếu ten */
  H.canNuoc = function (ds, ten) {
    var s = '', b = 64; ds.forEach(function (t, i) { var x = 8 + i * b, m = MAU4[i % 6]; s += '<path d="M' + x + ' 24q0 -6 6 -6h8v-10h12v10h16q6 0 6 6v46q0 5 -5 5h-38q-5 0 -5 -5z" fill="' + m + '" stroke="' + N + '" stroke-width="2.2" stroke-linejoin="round"/>' + chn(x + 7, 36, 34, 24, { nen: '#fff', bo: 4, day: 1.4 }) + chu(x + 24, 53, t, { co: String(t).length > 4 ? 12 : 15 }); if (ten) s += chu(x + 24, 94, ten[i], { co: 15 }); });
    return svg(ds.length * b + 2, ten ? 100 : 82, s, ds.length * b * 1.35);
  };
  /** Túi (gạo…) ghi số ki-lô-gam */
  H.tui = function (ds, ten) {
    var s = '', dai = Math.max.apply(null, ds.map(function (t) { return String(t).length; })) > 5, b = dai ? 72 : Math.min(66, 340 / ds.length); ds.forEach(function (t, i) { var x = 4 + i * b + b / 2, m = MAU4[(i + 3) % 6]; s += (dai ? '<path d="M' + (x - 12) + ' 20q-24 18 -18 42q30 10 60 0q6 -24 -18 -42z"' : '<path d="M' + (x - 9) + ' 20q-20 18 -15 42q24 10 48 0q5 -24 -15 -42z"') + ' fill="' + m + '" stroke="' + N + '" stroke-width="2.2"/><path d="M' + (x - 12) + ' 9l6 9h12l6 -9q-12 5 -24 0z" fill="' + m + '" stroke="' + N + '" stroke-width="2" stroke-linejoin="round"/>' + chu(x, 50, t, { co: coVua(t, dai ? 53 : 42, 14.5) }); if (ten) s += chu(x, 86, ten[i], { co: 15 }); });
    return svg(ds.length * b + 8, ten ? 92 : 72, s, ds.length * b * 1.35);
  };
  /** Đồng hồ điện tử */
  H.dienTu = function (ds, ten) { var s = '', b = 82; ds.forEach(function (t, i) { var x = 5 + i * b; s += chn(x, 5, 72, 38, { nen: '#334155', bo: 8 }) + chn(x + 7, 11, 58, 26, { nen: '#d9f99d', bo: 4, day: 1.2 }) + chu(x + 36, 30.5, t, { co: 17.5, mau: '#14532d', phong: 'Courier New, monospace' }); if (ten) s += chu(x + 36, 62, ten[i], { co: 15 }); }); return svg(ds.length * b + 2, ten ? 68 : 48, s, ds.length * b * 1.3); };
  /** Tấm trăm, thanh chục, ô đơn vị */
  function khoi10(t, c, d, x0, y0) {
    var s = '', x = x0, y = y0, i, j; for (i = 0; i < t; i++) { if (i && i % 5 === 0) { x = x0; y += 40; } s += chn(x, y, 34, 34, { nen: '#bfe3ff', bo: 1, day: 1.6, mau: '#0369a1' }); for (j = 1; j < 5; j++) s += net(x + j * 6.8, y, x + j * 6.8, y + 34, { day: .6, mau: '#0369a1' }) + net(x, y + j * 6.8, x + 34, y + j * 6.8, { day: .6, mau: '#0369a1' }); x += 39; }
    if (t) { x += 4; if (x + c * 9 + 26 > 330) { x = x0; y += 40; } } for (i = 0; i < c; i++) { s += chn(x, y, 6.4, 34, { nen: '#ffd34d', bo: 1, day: 1.3, mau: '#a16207' }); for (j = 1; j < 5; j++) s += net(x, y + j * 6.8, x + 6.4, y + j * 6.8, { day: .6, mau: '#a16207' }); x += 9.4; }
    x += 4; for (i = 0; i < d; i++) s += chn(x + Math.floor(i / 5) * 8.6, y + (i % 5) * 7, 6, 6, { nen: '#ff8fa3', bo: 1, day: 1, mau: '#9f1239' });
    return { s: s, w: Math.max(x + (d ? Math.ceil(d / 5) * 9 : 0), t >= 5 ? x0 + 195 : 0), h: y + 38 };
  }
  T.khoi10 = khoi10;
  H.tram = function (t, c, d) { var k = khoi10(t, c, d, 6, 5); return svg(Math.max(k.w + 4, 90), k.h, k.s, Math.max(k.w, 90) * 1.35); };
  /** Tờ tiền (vẽ tượng trưng, không theo mẫu tiền thật) */
  H.tien = function (ds) {
    var m = { 100: '#d9c2a3', 200: '#e8b796', 500: '#f2a6a6', 1000: '#cbb7e6', 2000: '#c4b5a0', 5000: '#a9c7ea', 10000: '#f1d08a', 20000: '#9fc9ea', 50000: '#f0a9bd', 100000: '#a4d6a7', 200000: '#eab0a0', 500000: '#9fd3d3' }, s = '', b = 104, cot = Math.min(3, ds.length);
    ds.forEach(function (t, i) { var x = 5 + (i % cot) * b, y = 5 + Math.floor(i / cot) * 50; s += chn(x, y, 96, 42, { nen: m[t] || '#d3e8ff', bo: 4, day: 1.8 }) + chn(x + 5, y + 5, 86, 32, { nen: 'none', bo: 3, day: 1, mau: '#fff' }) + tr(x + 48, y + 21, 13, { nen: '#fff', day: 0 }) + chu(x + 48, y + 20, so(t), { co: t > 9999 ? 14 : 16 }) + chu(x + 48, y + 33, 'đồng', { co: 11.5 }); });
    return svg(cot * b + 2, Math.ceil(ds.length / cot) * 50 + 6, s, cot * b * 1.25);
  };
  /** Biểu đồ tranh: hàng = [{t: tên, n: số hình, le: số hình lẻ (nếu có)}]; ve(x, y) vẽ một hình, veLe vẽ hình lẻ */
  H.bdTranh = function (ten, hang, ve, chuGiai, veLe) {
    var mx = Math.max.apply(null, hang.map(function (h) { return h.n + (h.le || 0); })), b = Math.min(27, 232 / mx), s = chn(2, 2, 336, 26, { nen: '#e0f2fe', bo: 5, day: 1.4, mau: '#0284c7' }) + chu(170, 21, ten, { co: ten.length > 34 ? 12.5 : 14.5 });
    hang.forEach(function (h, i) { var y = 28 + i * 34; s += chn(2, y, 88, 34, { nen: '#f0f9ff', bo: 0, day: 1.2, mau: '#7dd3fc' }) + chn(90, y, 248, 34, { bo: 0, day: 1.2, mau: '#7dd3fc' }) + chu(46, y + 22, h.t, { co: h.t.length > 11 ? 11 : 13 }); for (var j = 0; j < h.n; j++) s += ve(104 + j * b, y + 17); for (j = 0; j < (h.le || 0); j++) s += (veLe || ve)(104 + (h.n + j) * b, y + 17); });
    var y1 = 28 + hang.length * 34; if (chuGiai) s += ve(20, y1 + 16) + chu(36, y1 + 21, chuGiai, { co: 13.5, neo: 'start' }); return svg(340, y1 + (chuGiai ? 32 : 4), s, 440);
  };
  /** Hộp trong suốt đựng bóng: ds = [màu…]; nhiều hộp thì có nhãn */
  H.hopBong = function (cac, ten) { var s = '', b = 108; cac.forEach(function (ds, k) { var x = 6 + k * b; s += dg([[x, 22], [x + 14, 8], [x + 96, 8], [x + 96, 64], [x + 82, 78], [x, 78]], { nen: '#eef7ff' }) + net(x, 22, x + 82, 22) + net(x + 82, 22, x + 96, 8) + net(x + 82, 22, x + 82, 78); ds.forEach(function (m, i) { s += tr(x + 13 + (i % 4) * 18.5, 67 - Math.floor(i / 4) * 18, 8.6, { nen: m, day: 1.6 }); }); if (ten) s += chu(x + 44, 96, ten[k], { co: 15 }); }); return svg(cac.length * b + 4, ten ? 102 : 84, s, Math.min(cac.length * b * 1.35, 460)); };
  /** Đường gấp khúc: doan = [chữ độ dài], ten = 'ABCD' */
  H.gapKhuc = function (doan, ten, o) {
    o = o || {}; var n = doan.length, b = 268 / n, up = o.len !== false, P = day(n + 1, function (i) { return [32 + i * b, (i % 2 === (up ? 1 : 0)) ? 26 : 84]; }), s = dg(P, { mo: 1, day: 3.2, mau: o.m || '#0284c7' });
    doan.forEach(function (d, i) { var mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2, len = P[i][1] > P[i + 1][1]; if (d) s += chu(mx - 7, my + (len ? -4 : 15), d, { co: 14, mau: '#b91c1c', neo: 'end' }); });
    P.forEach(function (p, i) { s += tr(p[0], p[1], 3.8, { nen: N, day: 0 }) + chu(p[0], p[1] + (p[1] < 50 ? -9 : 20), ten[i], { co: 16 }); }); return svg(332, 110, s, 420);
  };
  /** Các đường đi trên lưới ô vuông: ds = [{p: [[x, y]…] theo ô, m: màu, ten}] */
  H.luoi = function (cot, hang, ds, o) {
    o = o || {}; var a = o.a || 24, s = '', i; for (i = 0; i <= cot; i++) s += net(10 + i * a, 8, 10 + i * a, 8 + hang * a, { mau: '#bfe0f7', day: 1.1 }); for (i = 0; i <= hang; i++) s += net(10, 8 + i * a, 10 + cot * a, 8 + i * a, { mau: '#bfe0f7', day: 1.1 });
    ds.forEach(function (d) { var P = d.p.map(function (q) { return [10 + q[0] * a, 8 + q[1] * a]; }); s += dg(P, { mo: !d.nen, nen: d.nen || 'none', day: d.day || (d.nen ? 2.2 : 4), mau: d.m || N }); (d.nhan || []).forEach(function (t) { s += chu(10 + t[0] * a, 8 + t[1] * a, t[2], { co: t[3] || 15 }); }); });
    return svg(20 + cot * a, 16 + hang * a, s + (o.them || ''), Math.min((20 + cot * a) * 1.35, 460));
  };
  /** Các thanh (băng giấy) thẳng đầu trái, có ghi độ dài: ds = [{t: tên, d: dài, chu: chữ ghi}] */
  H.thanh = function (ds, o) { o = o || {}; var mx = Math.max.apply(null, ds.map(function (d) { return d.d; })), s = '', r = o.r || 232; ds.forEach(function (d, i) { var y = 8 + i * 36, l = Math.max(16, d.d * r / mx); s += chu(66, y + 18, d.t, { co: 14, neo: 'end' }) + chn(74, y, l, 25, { nen: d.m || MAU4[i % 6], bo: 3 }) + (d.chu ? (l > 60 ? chu(74 + l / 2, y + 18, d.chu, { co: 14 }) : chu(80 + l, y + 18, d.chu, { co: 14, neo: 'start' })) : ''); }); return svg(330, ds.length * 36 + 8, s, 420); };
  /** Tam giác số: ba đỉnh và số ở giữa */
  H.tamGiacSo = function (cac) { var s = ''; cac.forEach(function (t, k) { var x = 8 + k * 104, P = [[x + 44, 18], [x + 16, 78], [x + 72, 78]]; s += dg(P, { day: 2.6, mau: '#0284c7' }); P.forEach(function (p, i) { s += tr(p[0], p[1], 14.5, { nen: t[i] === '?' ? '#fff3bf' : '#d5f5df' }) + chu(p[0], p[1] + 5.5, t[i], { co: 15.5 }); }); s += chu(x + 44, 64, t[3], { co: 17, mau: t[3] === '?' ? DO : '#b45309' }); }); return svg(cac.length * 104 + 2, 98, s, cac.length * 104 * 1.35); };
  /** Lưới số (rô-bốt đi theo lệnh): bang[][] , o = [hàng, cột] đang đứng */
  H.luoiSo = function (b, o, dai) { var c = b[0].length, r = b.length, a = dai || 52, s = ''; b.forEach(function (h, i) { h.forEach(function (v, j) { s += chn(5 + j * a, 5 + i * 34, a - 3, 31, { nen: o && o[0] === i && o[1] === j ? '#ffd34d' : '#e0f2fe', bo: 5, day: 1.6, mau: '#0284c7' }) + chu(5 + j * a + a / 2 - 1.5, 26 + i * 34, so(v), { co: 15.5 }); }); }); return svg(c * a + 8, r * 34 + 8, s, c * a * 1.35); };
  /** Phân số viết đứng (vẫn đọc được thành a/b khi bỏ thẻ) */
  function ps(a, b) { return '<span class="td-ps"><i>' + (typeof a === 'number' ? so(a) : a) + '</i><s>/</s><i>' + (typeof b === 'number' ? so(b) : b) + '</i></span>'; }
  T.ps = ps;
  /** Một hình chia n phần bằng nhau, tô các phần trong to (mảng chỉ số). l: 'cn' thanh dọc, 'cnn' thanh ngang, 'tron', 'luoi' (o.c cột) */
  function phan(l, x, y, n, to, m, o) {
    o = o || {}; var s = '', i, r = o.r || 34, f = function (i) { return to.indexOf(i) >= 0 ? m : '#fff'; };
    if (l === 'cn') { var w0 = r * 2.6, h0 = r * 1.3; for (i = 0; i < n; i++) s += chn(x - w0 / 2 + i * w0 / n, y - h0 / 2, w0 / n, h0, { nen: f(i), bo: 0, day: 1.8 }); }
    else if (l === 'cnn') { w0 = r * 1.7; h0 = r * 1.9; for (i = 0; i < n; i++) s += chn(x - w0 / 2, y - h0 / 2 + i * h0 / n, w0, h0 / n, { nen: f(i), bo: 0, day: 1.8 }); }
    else if (l === 'tron') { if (n === 1) return tr(x, y, r, { nen: f(0) }); for (i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, b = a + 2 * Math.PI / n; s += '<path d="M' + f1(x) + ' ' + f1(y) + 'L' + f1(x + Math.cos(a) * r) + ' ' + f1(y + Math.sin(a) * r) + 'A' + r + ' ' + r + ' 0 0 1 ' + f1(x + Math.cos(b) * r) + ' ' + f1(y + Math.sin(b) * r) + 'z" fill="' + f(i) + '" stroke="' + N + '" stroke-width="1.8" stroke-linejoin="round"/>'; } }
    else { var c = o.c || Math.ceil(Math.sqrt(n)), hg = Math.ceil(n / c), q = Math.min(r * 2.4 / c, r * 1.9 / hg); for (i = 0; i < n; i++) s += chn(x - c * q / 2 + (i % c) * q, y - hg * q / 2 + Math.floor(i / c) * q, q, q, { nen: f(i), bo: 0, day: 1.7 }); }
    return s;
  }
  T.phan = phan;
  /** Các hình đã tô màu một số phần, có nhãn: ds = [{l, n, to, m, c}] */
  H.phan = function (ds, o) { o = o || {}; var b = o.b || 100, cot = o.cot || Math.min(ds.length, ds.length > 4 ? 3 : ds.length === 4 ? 2 : 3), s = ''; if (ds.length === 1) return svg(120, 92, phan(ds[0].l, 60, 46, ds[0].n, ds[0].to, ds[0].m, { c: ds[0].c, r: 40 }), 190); ds.forEach(function (d, i) { var x = b / 2 + 4 + (i % cot) * b, y = 40 + Math.floor(i / cot) * 100; s += phan(d.l, x, y, d.n, d.to, d.m, { c: d.c }) + chu(x, y + 52, 'ABCDEG'[i], { co: 16 }); }); return svg(cot * b + 8, Math.ceil(ds.length / cot) * 100 + 2, s, cot * b * 1.35); };
  /** n vật xếp thành hàng c cột, khoanh k vật đầu; ds nhiều hình có nhãn */
  H.khoanh = function (ds) { var s = '', x0 = 4; ds.forEach(function (d, z) { var b = 27, hg = Math.ceil(d.n / d.c), i, w0 = d.c * b; s += chn(x0, 4, w0 + 12, hg * b + 12, { nen: '#f8fafc', bo: 10, day: 1.6, mau: '#94a3b8' }); for (i = 0; i < d.n; i++) s += phang(d.l || 'tron', x0 + 6 + b / 2 + (d.doc ? Math.floor(i / hg) : i % d.c) * b, 10 + b / 2 + (d.doc ? i % hg : Math.floor(i / d.c)) * b, 9, d.m); var kr = d.doc ? d.k / hg : d.c, kc = d.doc ? hg : d.k / d.c; s += '<rect x="' + (x0 + 8) + '" y="12" width="' + (kr * b - 4) + '" height="' + (kc * b - 4) + '" rx="11" fill="none" stroke="#dc2626" stroke-width="2.4"/>'; if (ds.length > 1) s += chu(x0 + 6 + w0 / 2, hg * b + 34, 'ABCD'[z], { co: 16 }); x0 += w0 + 24; }); var cao = Math.max.apply(null, ds.map(function (d) { return Math.ceil(d.n / d.c); })) * 27 + (ds.length > 1 ? 42 : 20); return svg(x0 - 8, cao, s, Math.min((x0 - 8) * 1.35, 460)); };
  /** Hình tròn tâm O và các đoạn thẳng: doan = [[tên1, góc1, tên2, góc2]] (góc null là tâm); o.tam tên tâm, o.ghi: [chữ ở giữa đoạn đầu] */
  H.tronDoan = function (doan, o) {
    o = o || {}; var r = 62, c = 90, s = tr(c, c, r, { nen: o.m || '#e0f2fe', day: 2.6 }), da = {}, P = function (g) { return g === null ? [c, c] : [c + Math.cos(g * Math.PI / 180) * r, c - Math.sin(g * Math.PI / 180) * r]; }, ten = function (t, g) { if (da[t]) return ''; da[t] = 1; if (g === null) return tr(c, c, 3.4, { nen: N, day: 0 }) + chu(c + (o.dx || 9), c + 19, t, { co: 16 }); var p = P(g), k = (r + 14) / r; return tr(p[0], p[1], 3.2, { nen: N, day: 0 }) + chu(c + (p[0] - c) * k, c + (p[1] - c) * k + 5.5, t, { co: 16 }); };
    doan.forEach(function (d, i) { var a = P(d[1]), b = P(d[3]); s += net(a[0], a[1], b[0], b[1], { day: 2.6, mau: ['#dc2626', '#2563eb', '#15803d', '#b45309'][i % 4] }); }); doan.forEach(function (d) { s += ten(d[0], d[1]) + ten(d[2], d[3]); }); s += ten(o.tam || 'O', null) + (o.them || ''); return svg(180, 180, s, 240);
  };
  /** Đa giác có tên đỉnh và số đo cạnh: P = [[x, y]…], ten = 'ABC', canh = ['3 cm', …] (cạnh i nối đỉnh i và i + 1) */
  H.daGiac = function (P, ten, canh, o) {
    o = o || {}; var cx = tong(P.map(function (p) { return p[0]; })) / P.length, cy = tong(P.map(function (p) { return p[1]; })) / P.length, Q0 = P.concat(o.hop || []), x0 = Math.min.apply(null, Q0.map(function (p) { return p[0]; })), y0 = Math.min.apply(null, Q0.map(function (p) { return p[1]; })), x1 = Math.max.apply(null, Q0.map(function (p) { return p[0]; })), y1 = Math.max.apply(null, Q0.map(function (p) { return p[1]; })), le = canh ? Math.max(42, 16 + 8.6 * Math.max.apply(null, canh.map(function (c) { return String(c || '').length; }))) : 24, s = dg(P, { nen: o.nen || '#e0f2fe', day: 2.6 });
    P.forEach(function (p, i) { var dx = p[0] - cx, dy = p[1] - cy, l = Math.sqrt(dx * dx + dy * dy) || 1; if (ten) s += chu(p[0] + dx / l * 14, p[1] + dy / l * 13 + 5.5, ten[i], { co: 16 }); if (canh && canh[i]) { var q = P[(i + 1) % P.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[1] - p[1], ny = p[0] - q[0], n = Math.sqrt(nx * nx + ny * ny) || 1; if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; } nx /= n; ny /= n; s += chu(mx + nx * 9, my + ny * 13 + 5, canh[i], { co: 14.5, mau: '#b91c1c', neo: nx > .5 ? 'start' : nx < -.5 ? 'end' : 'middle' }); } });
    return svg(x1 - x0 + 2 * le, y1 - y0 + 2 * Math.min(le, 28), '<g transform="translate(' + f1(le - x0) + ',' + f1(Math.min(le, 28) - y0) + ')">' + s + (o.them || '') + '</g>', o.px || Math.min((x1 - x0 + 2 * le) * 1.4, 420));
  };
  /** Hình chữ nhật có ghi chiều dài (trên), chiều rộng (phải) */
  H.cnDo = function (d, r, cd, cr, o) { o = o || {}; var k = Math.min(190 / d, 100 / r), a = Math.max(50, d * k), b = Math.max(34, r * k); return svg(a + 74, b + 34, chn(10, 26, a, b, { nen: o.nen || '#e0f2fe', bo: 0, day: 2.6 }) + chu(10 + a / 2, 18, cd, { co: 15, mau: '#b91c1c' }) + chu(18 + a, 26 + b / 2 + 5, cr, { co: 15, mau: '#b91c1c', neo: 'start' }) + (o.them ? o.them(10, 26, a, b, k) : ''), (a + 74) * 1.4); };
  /** Nhiệt kế: ds = [{ten, t}] */
  H.nhietKe = function (ds) { var s = ''; ds.forEach(function (d, i) { var x = 44 + i * 88, y = function (t) { return 124 - (t + 5) * 2; }; s += chn(x - 9, 14, 18, 118, { bo: 9 }) + tr(x, 136, 14, { nen: '#e8344e' }) + chn(x - 4, y(d.t), 8, 136 - y(d.t), { nen: '#e8344e', bo: 2, day: .1, mau: 'none' }); for (var t = 0; t <= 50; t += 10) s += net(x + 9, y(t), x + 16, y(t), { day: 1.5 }) + chu(x + 19, y(t) + 4.5, t, { co: 12, neo: 'start' }); for (t = 5; t < 50; t += 10) s += net(x + 9, y(t), x + 13, y(t), { day: 1 }); s += chu(x - 21, 24, '°C', { co: 13 }) + (d.ten ? chu(x, 168, d.ten, { co: 15 }) : ''); }); return svg(ds.length * 88 + 12, ds[0].ten ? 176 : 154, s, ds.length * 88 * 1.35); };
  /** Hình ghép từ hai hình chữ nhật (chữ L): a×b ở trên trái, c×d ở dưới; ghi số đo */
  H.chuL = function (a, b, c, d, dv, o) { o = o || {}; var m = Math.max(a, c), k = Math.min(170 / m, 118 / (b + d)), x = 46, y = 24, P = [[x, y], [x + a * k, y], [x + a * k, y + b * k], [x + c * k, y + b * k], [x + c * k, y + (b + d) * k], [x, y + (b + d) * k]], s = dg(P, { nen: '#e0f2fe', day: 2.6 }) + (o.chia === false ? '' : net(x, y + b * k, x + a * k, y + b * k, { dut: 1, day: 1.8, mau: '#0284c7' })); s += chu(x + a * k / 2, y - 7, a + ' ' + dv, { co: 14, mau: '#b91c1c' }) + chu(x - 6, y + b * k / 2 + 5, b + ' ' + dv, { co: 14, mau: '#b91c1c', neo: 'end' }) + chu(x + c * k + 6, y + (b + d / 2) * k + 5, d + ' ' + dv, { co: 14, mau: '#b91c1c', neo: 'start' }) + chu(x + c * k / 2, y + (b + d) * k + 18, c + ' ' + dv, { co: 14, mau: '#b91c1c' }); return svg(x + Math.max(m * k, c * k + 36) + 16, y + (b + d) * k + 26, s, (x + Math.max(m * k, c * k + 36) + 16) * 1.4); };
  function laMa(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII'][n]; }
  T.laMa = laMa;
  /** Đồng hồ mặt số La Mã */
  H.dongHoLaMa = function (g, p) { var s = matDongHo(60, 60, 56, g, p || 0); for (var i = 1; i <= 12; i++) s = s.replace(new RegExp('>' + i + '</text>'), '>' + laMa(i) + '</text>'); return svg(120, 120, s.replace(/font-size="13\.16"/g, 'font-size="10.5"'), 158); };

  /** m tấm thẻ, mỗi tấm có k chấm tròn (bảng nhân) */
  H.theCham = function (k, m, mc) { var cot = Math.min(m, 5), s = '', c = k <= 4 ? 2 : 3, hg = Math.ceil(k / c), b = 58; for (var i = 0; i < m; i++) { var x = 5 + (i % 5) * b, y = 5 + Math.floor(i / 5) * 58; s += chn(x, y, 50, 50, { nen: '#eef7ff', bo: 8, day: 1.8, mau: '#0284c7' }); for (var j = 0; j < k; j++) { var r = Math.floor(j / c), n = Math.min(c, k - r * c); s += tr(x + 25 + ((j % c) - (n - 1) / 2) * 14, y + 25 + (r - (hg - 1) / 2) * 14, 5, { nen: mc || '#ff5a7d', day: 1.2 }); } } return svg(cot * b + 2, Math.ceil(m / 5) * 58 + 2, s, Math.max(120, cot * b * 1.35)); };
  /** Phép chia đặt tính. o.dai: viết cả tích riêng (như sách lớp 3 tập một); o.q, o.du: ghi thương, số dư khác (câu đúng sai); o.an: 'q' che thương, 'du' che số dư, số k che chữ số thứ k của thương; o.dau: chỉ ghi số bị chia và số chia */
  H.chiaDoc = function (a, b, o) {
    o = o || {}; var A = String(a), q = '', r = 0, dong = [], i, c = 18, h = 25, bd = false, nb = String(b).length;
    for (i = 0; i < A.length; i++) { var r0 = r; r = r * 10 + +A[i]; if (!bd && r < b && i < A.length - 1) continue; var t = Math.floor(r / b); if (bd) dong.push([String(r0) + A[i], i]); q += t; if (o.dai) dong.push([String(t * b), i]); r -= t * b; bd = true; }
    dong.push([String(o.du === undefined ? r : o.du), A.length - 1, 'du']); if (o.q !== undefined) q = String(o.q);
    var x0 = 14, xv = x0 + A.length * c + 3, s = '', so1 = function (t, cuoi, y, che) { var z = ''; for (var k = 0; k < t.length; k++) { var x = x0 + (cuoi - (t.length - 1 - k)) * c; if (che && k === t.length - 1) z += chn(x - 9, y - 19, 18, 23, { nen: '#fff3bf', mau: '#d97706', bo: 4, day: 1.7 }) + chu(x, y, '?', { co: 21 }); else if (!che) z += chu(x, y, t[k], { co: 22 }); } return z; };
    s += so1(A, A.length - 1, 26); if (!o.dau) dong.forEach(function (d, k) { s += so1(d[0], d[1], 26 + (k + 1) * h, d[2] && o.an === 'du'); });
    for (i = 0; i < nb; i++) s += chu(xv + 13 + i * c, 26, String(b)[i], { co: 22 });
    var rq = Math.max(q.length, nb) * c + 14; s += net(xv, 6, xv, o.dau ? 58 : 62, { day: 2.6 }) + net(xv, 34, xv + rq, 34, { day: 2.6 });
    if (!o.dau) { if (o.an === 'q') s += chn(xv + 6, 38, 20, 23, { nen: '#fff3bf', mau: '#d97706', bo: 4, day: 1.7 }) + chu(xv + 16, 57, '?', { co: 21 }); else for (i = 0; i < q.length; i++) { var x1 = xv + 13 + i * c; if (o.an === i) s += chn(x1 - 9, 38, 18, 23, { nen: '#fff3bf', mau: '#d97706', bo: 4, day: 1.7 }) + chu(x1, 57, '?', { co: 21 }); else s += chu(x1, 57, q[i], { co: 22 }); } }
    var r1 = xv + rq + 4, c1 = o.dau ? 64 : Math.max(66, 34 + dong.length * h); return svg(r1, c1, s, r1 * 1.55);
  };
  /** Ca có vạch chia đến 1 l (1 000 ml): ds = [số ml] */
  H.caVach = function (ds, ten) { var s = ''; ds.forEach(function (v, i) { var x = 10 + i * 92, y = function (t) { return 112 - t * .092; }; s += '<path d="M' + (x + 50) + ' 36q20 2 18 28t-18 26" fill="none" stroke="' + N + '" stroke-width="3"/>' + chn(x, 10, 50, 104, { bo: 5 }) + (v ? chn(x + 1.5, y(v), 47, 112 - y(v), { nen: '#7cc8ff', bo: 3, day: .1, mau: 'none' }) + net(x + 1.5, y(v), x + 48.5, y(v), { mau: '#0369a1', day: 2 }) : ''); for (var t = 100; t <= 1000; t += 100) s += net(x + 1, y(t), x + (t % 500 ? 9 : 14), y(t), { day: 1.4 }); s += chu(x + 32, y(500) + 4, '500', { co: 11 }) + chu(x + 30, y(1000) + 4, '1 l', { co: 11 }) + (ten ? chu(x + 25, 132, ten[i], { co: 15.5 }) : ''); }); return svg(ds.length * 92 - 6, ten ? 140 : 120, s, ds.length * 92 * 1.35); };
  /** Các góc: ds = [{a: hướng cạnh thứ nhất (độ), g: độ lớn, ten: 'AOB' (đỉnh ở giữa)}]; không có ten thì ghi A, B, C ở dưới */
  H.goc = function (ds, o) {
    o = o || {}; var b = ds[0].ten ? 164 : 124, cot = o.cot || Math.min(ds.length, ds.length === 4 ? 2 : 3), s = '', cao = 122, giua = ds[0].ten ? 61 : 52, bien = function (d) { var a = d.a * Math.PI / 180, b1 = (d.a + d.g) * Math.PI / 180, m = (a + b1) / 2, y = [Math.sin(m) * 12, -Math.sin(a) * 68.5, -Math.sin(b1) * 68.5, 0]; return [Math.min.apply(null, y) - 9, Math.max.apply(null, y) + 9]; };
    if (ds[0].ten) { cao = Math.max.apply(null, [122].concat(ds.map(function (d) { var y = bien(d); return Math.ceil(y[1] - y[0]) + 4; }))); giua = cao / 2; }
    ds.forEach(function (d, i) {
      var g1 = d.a * Math.PI / 180, g2 = (d.a + d.g) * Math.PI / 180, l = d.ten ? 58 : 50, X1 = Math.cos(g1) * l, Y1 = -Math.sin(g1) * l, X2 = Math.cos(g2) * l, Y2 = -Math.sin(g2) * l, cx = (Math.min(0, X1, X2) + Math.max(0, X1, X2)) / 2, cy = (Math.min(0, Y1, Y2) + Math.max(0, Y1, Y2)) / 2, ox = b / 2 + (i % cot) * b - cx, oy = giua + Math.floor(i / cot) * cao - cy; if (d.ten) { var bn = bien(d); oy = giua + Math.floor(i / cot) * cao - (bn[0] + bn[1]) / 2; }
      s += dg([[ox + X1, oy + Y1], [ox, oy], [ox + X2, oy + Y2]], { mo: 1, day: 3, mau: ['#0369a1', '#b91c1c', '#15803d', '#7c3aed', '#b45309', '#0f766e'][i % 6] });
      if (d.ten) { var gm = (g1 + g2) / 2; s += chu(ox - Math.cos(gm) * 12, oy + Math.sin(gm) * 12 + 5.5, d.ten[1], { co: 15.5 }) + chu(ox + X1 * 1.18, oy + Y1 * 1.18 + 5.5, d.ten[0], { co: 15.5 }) + chu(ox + X2 * 1.18, oy + Y2 * 1.18 + 5.5, d.ten[2], { co: 15.5 }); }
      else s += chu(b / 2 + (i % cot) * b, 114 + Math.floor(i / cot) * cao, 'ABCDEG'[i], { co: 16.5 });
      if (d.them) s += d.them(ox, oy, g1, g2); if (d.g === 180) s += tr(ox, oy, 4, { nen: N, day: 0 });
    }); return svg(cot * b, Math.ceil(ds.length / cot) * cao + 2, s, Math.min(cot * b * 1.35, 440));
  };
  /** Ê ke đặt đỉnh góc vuông ở (x, y), hai cạnh dọc theo hai hướng g và g + 90 độ */
  T.eKe = function (x, y, g, k) { k = k || 1; var a = g * Math.PI / 180, p = function (u, v) { return [x + (Math.cos(a) * u - Math.sin(a) * v) * k, y - (Math.sin(a) * u + Math.cos(a) * v) * k]; }; return dg([p(0, 0), p(46, 0), p(0, 70)], { nen: '#ffe27a', mau: '#a16207', day: 2 }) + dg([p(7, 7), p(26, 7), p(7, 40)], { nen: '#fff', mau: '#a16207', day: 1.5 }); };
  /** Lưới ô vuông có điểm đặt tên: P = {A: [cột, hàng]}, doan = ['AB'], o.nen = [['ABCD', màu]] */
  H.luoiDiem = function (cot, hang, P, doan, o) {
    o = o || {}; var a = o.a || 26, k = Object.keys(P), cx = tong(k.map(function (t) { return P[t][0]; })) / k.length, cy = tong(k.map(function (t) { return P[t][1]; })) / k.length, X0 = function (u) { return 21 + u * a; }, s = '';
    (o.nen || []).forEach(function (n) { s += dg(n[0].split('').map(function (t) { return [X0(P[t][0]), X0(P[t][1])]; }), { nen: n[1], day: .1, mau: 'none' }); });
    for (var i = 0; i <= cot; i++) s += net(X0(i), 21, X0(i), X0(hang), { mau: '#a9d4f0', day: 1.1 }); for (i = 0; i <= hang; i++) s += net(21, X0(i), X0(cot), X0(i), { mau: '#a9d4f0', day: 1.1 });
    doan.forEach(function (d) { s += net(X0(P[d[0]][0]), X0(P[d[0]][1]), X0(P[d[1]][0]), X0(P[d[1]][1]), { day: 2.8 }); });
    k.forEach(function (t) { var dx = P[t][0] - cx, dy = P[t][1] - cy, l = Math.sqrt(dx * dx + dy * dy) || 1, v = (o.vt && o.vt[t]) || [dx / l * 13, dy / l * 13]; s += tr(X0(P[t][0]), X0(P[t][1]), 3.4, { nen: N, day: 0 }) + '<text x="' + f1(X0(P[t][0]) + v[0]) + '" y="' + f1(X0(P[t][1]) + v[1] + 5.5) + '" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16.5" font-weight="800" fill="' + CHU + '" stroke="#fff" stroke-width="3.6" paint-order="stroke">' + t + '</text>'; });
    return svg(42 + cot * a, 42 + hang * a, s + (o.them || ''), Math.min((42 + cot * a) * 1.35, 440));
  };
  /** Khung khối hộp: o.m = [màu cạnh ngang, màu cạnh đứng, màu cạnh xiên], o.r, o.c, o.s kích thước; o.duong = [[đỉnh, đỉnh]…] tô đậm đường đi (đỉnh 0–3 mặt trước, 4–7 mặt sau) */
  H.khungHop = function (o) {
    o = o || {}; var r = o.r || 120, c = o.c || 74, d = o.s || 40, m = o.m || [N, N, N], P = [[10, 10 + d + c], [10 + r, 10 + d + c], [10 + r, 10 + d], [10, 10 + d]]; P = P.concat(P.map(function (p) { return [p[0] + d, p[1] - d]; }));
    var E = [[0, 1, 0], [3, 2, 0], [4, 5, 0], [7, 6, 0], [0, 3, 1], [1, 2, 1], [4, 7, 1], [5, 6, 1], [0, 4, 2], [1, 5, 2], [2, 6, 2], [3, 7, 2]], s = '';
    if (o.nen) s += dg([P[0], P[1], P[2], P[3]], { nen: o.nen, day: .1, mau: 'none' });
    E.forEach(function (e) { var an = e[0] === 4 || e[1] === 4; s += net(P[e[0]][0], P[e[0]][1], P[e[1]][0], P[e[1]][1], { mau: m[e[2]], day: o.day || 4, dut: an && !o.khung ? '6 6' : 0 }); });
    (o.duong || []).forEach(function (e) { s += net(P[e[0]][0], P[e[0]][1], P[e[1]][0], P[e[1]][1], { mau: '#ea580c', day: 6 }); });
    if (o.dinh) P.forEach(function (p) { s += tr(p[0], p[1], 5.5, { nen: '#dc2626', day: 1.4 }); });
    if (o.dau !== undefined) s += tr(P[o.dau][0], P[o.dau][1], 6.5, { nen: '#16a34a' }) + tr(P[o.cuoi][0], P[o.cuoi][1], 6.5, { nen: '#facc15' });
    return svg(r + d + 22, c + d + 22, s, (r + d + 22) * 1.35);
  };
  /** Bài toán hai đoạn thẳng (sơ đồ): ds = [[tên, độ dài vẽ, chữ trên đoạn], …]; o.hon: [chữ phần hơn]; o.ca: chữ của ngoặc cả hai */
  H.soDo = function (ds, o) {
    o = o || {}; var mx = Math.max.apply(null, ds.map(function (d) { return d[1]; })), x0 = o.x0 || Math.max(78, 16 + 7.7 * Math.max.apply(null, ds.map(function (d) { return String(d[0]).length; }))), r = 270 - x0 + 20, s = '', cao = 46;
    ds.forEach(function (d, i) { var y = 34 + i * cao, l = d[1] * r / mx, n = d[3] || 1; s += chu(x0 - 8, y + 5, d[0], { co: 14, neo: 'end' }) + net(x0, y, x0 + l, y, { day: 4, mau: '#0284c7' }); for (var k = 0; k <= n; k++) s += net(x0 + k * l / n, y - 7, x0 + k * l / n, y + 7, { day: 2.4 }); if (d[2]) s += chu(x0 + l / (d[4] ? 2 * n : 2), y - 10, d[2], { co: 14.5, mau: String(d[2]).indexOf('?') >= 0 ? DO : '#b91c1c' }); });
    if (o.hon) { var a = ds[0][1] < ds[1][1] ? 0 : 1, y1 = 34 + (1 - a) * cao, y2 = 34 + a * cao, xa = x0 + ds[a][1] * r / mx, xb = x0 + mx * r / mx; s += net(xa, y2, xa, y1, { dut: '2 4', day: 1.3, mau: '#64748b' }) + net(xa, y1, xb, y1, { day: 4.4, mau: '#d97706' }) + (xb - xa < String(o.hon).length * 8 ? chu(xb + 1, y1 + 21, o.hon, { co: 13.5, mau: '#b45309', neo: 'end' }) : chu((xa + xb) / 2, y1 + 21, o.hon, { co: 13.5, mau: '#b45309' })); }
    if (o.ca) { var y3 = 34 + (ds.length - 1) * cao; s += '<path d="M' + (x0 + r + 8) + ' 28q9 0 9 9V' + f1((34 + y3) / 2 - 7) + 'q0 7 6 7q-6 0 -6 7V' + (y3 - 3) + 'q0 9 -9 9" fill="none" stroke="' + N + '" stroke-width="2.2"/>' + chu(x0 + r + 28, (34 + y3) / 2 + 6, o.ca, { co: 14.5, neo: 'start', mau: DO }); }
    var w1 = x0 + r + (o.ca ? 32 + String(o.ca).length * 8.6 : 12); return svg(w1, 34 + (ds.length - 1) * cao + (o.hon && ds[0][1] < ds[1][1] ? 30 : 16), s, Math.min(w1 * 1.3, 460));
  };

  /** Bảng thẻ số theo hàng (như sách): mỗi cột là một hàng, mỗi thẻ ghi giá trị của hàng */
  H.theSo = function (n, o) {
    o = o || {}; var c = String(n).split('').map(Number), k = c.length, T1 = ['Đơn vị', 'Chục', 'Trăm', 'Nghìn', 'Chục nghìn', 'Trăm nghìn'], M = ['#ffd6dc', '#ffe9a8', '#d5f5df', '#d3e8ff', '#e7dcfb', '#ffd9b0'], b = k > 5 ? 58 : 66, s = '', cao = Math.ceil(Math.max.apply(null, c.concat([1])) / 2), h = 26 + cao * 23;
    c.forEach(function (d, i) { var g = k - 1 - i, x = 3 + i * b, v = so(Math.pow(10, g)), rt = b / 2 - 4; s += chn(x, 3, b, 22, { nen: '#e0f2fe', bo: 0, day: 1.3, mau: '#7dd3fc' }) + chu(x + b / 2, 19, T1[g], { co: T1[g].length > 7 ? 9.8 : 12.5 }) + chn(x, 25, b, h - 22, { bo: 0, day: 1.3, mau: '#7dd3fc' }); for (var j = 0; j < d; j++) { var cot = d === 1 ? 0 : j % 2, w1 = g > 3 ? b - 8 : rt, xx = d === 1 || g > 3 ? x + (b - w1) / 2 : x + 3 + cot * (rt + 2); if (g > 3) { s += chn(xx, 28 + j * (cao * 23 / Math.max(d, cao)) * (d > cao ? 1 : 1), w1, Math.min(19, cao * 23 / d - 2), { nen: M[g], bo: 4, day: 1.2 }) + chu(xx + w1 / 2, 28 + j * (cao * 23 / Math.max(d, cao)) + Math.min(19, cao * 23 / d - 2) * .76, v, { co: Math.min(12, cao * 23 / d * .62) }); } else s += chn(xx, 28 + Math.floor(j / 2) * 23, w1, 19, { nen: M[g], bo: 4, day: 1.2 }) + chu(xx + w1 / 2, 41.5 + Math.floor(j / 2) * 23, v, { co: coVua(v, w1 * .84, 12) }); } });
    return svg(k * b + 6, h + 6, s, Math.min((k * b + 6) * 1.3, 440));
  };
  /** Các thẻ ghi 100 000, 10 000… xếp mỗi hàng một loại (dễ đọc hơn bảng khi số có sáu, bảy chữ số) */
  H.theHang = function (n) {
    var c = String(n).split('').map(Number), k = c.length, M = ['#ffd6dc', '#ffe9a8', '#d5f5df', '#d3e8ff', '#e7dcfb', '#ffd9b0', '#c8f1f4'], s = '', y = 4, mx = Math.max.apply(null, c), b = Math.min(80, 332 / Math.max(3, mx));
    c.forEach(function (d, i) { if (!d) return; var g = k - 1 - i, v = so(Math.pow(10, g)); for (var j = 0; j < d; j++) s += chn(4 + j * b, y, b - 5, 25, { nen: M[g], bo: 5, day: 1.8 }) + chu(4 + j * b + (b - 5) / 2, y + 18, v, { co: Math.min(15.5, (b - 8) * 1.75 / v.length) }); y += 30; });
    return svg(mx * b + 4, y + 2, s, Math.min((mx * b + 4) * 1.3, 440));
  };
  /** Thước đo góc: tia OB nằm trên vạch 0 độ, tia OA chỉ g độ. o.ten = 'AOB', o.trai: tia gốc ở bên trái */
  H.thuocGoc = function (g, o) {
    o = o || {}; var t = o.ten || 'AOB', R1 = 112, cx = 150, cy = Math.max(132, Math.ceil(142 * Math.sin(g * Math.PI / 180) + 10)), s = '<path d="M' + (cx - R1) + ' ' + cy + 'a' + R1 + ' ' + R1 + ' 0 0 1 ' + 2 * R1 + ' 0v10h-' + 2 * R1 + 'z" fill="#fff7d6" stroke="' + N + '" stroke-width="2.2"/><path d="M' + (cx - 50) + ' ' + cy + 'a50 50 0 0 1 100 0z" fill="#fff" stroke="#d97706" stroke-width="1.4"/>', X = function (r, d) { var a = (o.trai ? 180 - d : d) * Math.PI / 180; return [cx + Math.cos(a) * r, cy - Math.sin(a) * r]; };
    for (var d = 0; d <= 180; d += 5) { var a = X(R1, d), b = X(d % 10 ? R1 - 6 : R1 - 11, d); s += net(a[0], a[1], b[0], b[1], { day: d % 10 ? .9 : 1.5, mau: '#7a5b00' }); if (d % 10 === 0) { var c = X(R1 - 21, d); s += chu(c[0], c[1] + 4, d, { co: d > 99 ? 9.6 : 11, mau: '#7a5b00' }); } }
    var p0 = X(134, 0), p1 = X(g > 150 || g < 30 ? 132 : 128, g), e = g * Math.PI / 180; s += net(cx, cy, p0[0], p0[1], { day: 3.2, mau: '#0369a1' }) + net(cx, cy, p1[0], p1[1], { day: 3.2, mau: '#dc2626' }) + tr(cx, cy, 4, { nen: N, day: 0 }); var q1 = X(142, g);
    s += chu(q1[0], q1[1] + (g > 150 || g < 30 ? -2 : 4), t[0], { co: 16.5 }) + chu(cx, cy + 27, t[1], { co: 16.5 }) + chu(p0[0], p0[1] + 21, t[2], { co: 16.5 });
    return svg(298, cy + 34, s, 400);
  };
  /** Bàn tính: mỗi cột là một hàng, số hạt là chữ số. n: số, k: số cột (6 hoặc 9) */
  H.banTinh = function (n, k) {
    var s = '', c = String(n); while (c.length < k) c = '0' + c; var b = 34, T1 = k > 6 ? ['Lớp triệu', 'Lớp nghìn', 'Lớp đơn vị'] : ['Lớp nghìn', 'Lớp đơn vị'];
    for (var i = 0; i < k; i++) { var x = 24 + i * b; s += net(x, 6, x, 98, { day: 3, mau: ['#0284c7', '#dc2626', '#15803d'][i % 3] }); for (var j = 0; j < +c[i]; j++) s += '<ellipse cx="' + x + '" cy="' + (93 - j * 9.6) + '" rx="11.5" ry="4.7" fill="#a3e635" stroke="' + N + '" stroke-width="1.4"/>'; }
    T1.forEach(function (t, i) { s += chn(5 + i * 3 * b, 98, 3 * b + 1, 28, { nen: ['#e0f2fe', '#fff3bf', '#e3f8e8'][i + (k > 6 ? 0 : 1)], bo: 3 }) + chu(5 + i * 3 * b + 1.5 * b, 117, t, { co: 14 }); });
    return svg(12 + k * b, 132, s, Math.min((12 + k * b) * 1.35, 460));
  };
  /** Bảng hàng và lớp của một số; hoi: vị trí ô '?' tính từ trái (hoặc mảng) */
  H.bangLop = function (n, k, hoi) {
    var c = String(n), s = '', b = 36, T1 = ['Lớp triệu', 'Lớp nghìn', 'Lớp đơn vị'].slice(3 - k / 3), T2 = ['trăm', 'chục', 'triệu', 'trăm', 'chục', 'nghìn', 'trăm', 'chục', 'đơn vị'].slice(9 - k), an = hoi === undefined ? [] : [].concat(hoi); while (c.length < k) c = ' ' + c;
    T1.forEach(function (t, i) { s += chn(3 + i * 3 * b, 3, 3 * b, 24, { nen: '#bae6fd', bo: 0, day: 1.5, mau: '#0284c7' }) + chu(3 + (i * 3 + 1.5) * b, 20, t, { co: 14 }); });
    for (var i = 0; i < k; i++) { var h = an.indexOf(i) >= 0; s += chn(3 + i * b, 27, b, 24, { nen: '#e0f2fe', bo: 0, day: 1.2, mau: '#7dd3fc' }) + chu(3 + (i + .5) * b, 43, T2[i], { co: T2[i].length > 5 ? 10 : 12 }) + chn(3 + i * b, 51, b, 36, { nen: h ? '#fff3bf' : '#fff', bo: 0, day: 1.2, mau: '#7dd3fc' }) + chu(3 + (i + .5) * b, 77, h ? '?' : c[i], { co: 21 }); }
    return svg(k * b + 6, 90, s, Math.min((k * b + 6) * 1.35, 460));
  };
  /** Biểu đồ cột: ds = [[nhãn, giá trị]], o: {ten, dvY, dvX, buoc, an: [chỉ số cột ghi ?], so: ghi số trên cột} */
  H.cotBieuDo = function (ds, o) {
    o = o || {}; var mx = Math.max.apply(null, ds.map(function (d) { return d[1]; })), b0 = o.buoc || 1, dinh = Math.ceil(mx * 1.04 / b0) * b0, h = 138, x0 = 46, y0 = 176, w1 = Math.min(58, 262 / ds.length), W = Math.max(340, x0 + ds.length * w1 + (o.dvX ? 26 + o.dvX.length * 8 : 16)), s = chu(W / 2, 15, o.ten || '', { co: (o.ten || '').length > 38 ? 11.5 : 13.5 }), y = function (v) { return y0 - v * h / dinh; };
    for (var v = 0; v <= dinh + 1e-9; v += b0) s += net(x0, y(v), x0 + ds.length * w1 + 10, y(v), { day: 1, mau: '#bae6fd' }) + (Math.round(v / b0) % (o.nhan || 1) === 0 ? chu(x0 - 5, y(v) + 4, so(gon(v)), { co: 11, neo: 'end' }) : '');
    s += net(x0, y0, x0, 26, { day: 2.2 }) + net(x0, y0, x0 + ds.length * w1 + 14, y0, { day: 2.2 }) + chu(4, 29, o.dvY ? '(' + o.dvY + ')' : '', { co: 11, neo: 'start' }) + chu(x0 + ds.length * w1 + 16, y0 + 5, o.dvX ? '(' + o.dvX + ')' : '', { co: 11, neo: 'start' });
    ds.forEach(function (d, i) { var x = x0 + 8 + i * w1, an = o.an && o.an.indexOf(i) >= 0; s += chn(x + w1 * .12, y(d[1]), w1 * .64, y0 - y(d[1]), { nen: d[2] || MAU4[(o.mau || 0) % 6], bo: 1, day: 1.6 }) + (o.so ? chu(x + w1 * .44, y(d[1]) - 4, an ? '?' : so(d[1]), { co: 12.5 }) : ''); var t = String(d[0]).split('\n'); t.forEach(function (z, k) { s += chu(x + w1 * .44, y0 + 15 + k * 13, z, { co: z.length > 7 ? 10 : 12 }); }); });
    return svg(W, y0 + (ds.some(function (d) { return /\n/.test(d[0]); }) ? 34 : 22), s, 440);
  };
  /** Các đường thẳng: ds = [[x1, y1, x2, y2, tên, màu]]; o.nhan = [[x, y, chữ]] */
  H.duongThang = function (ds, o) { o = o || {}; var s = ''; ds.forEach(function (d, i) { s += net(d[0], d[1], d[2], d[3], { day: 3, mau: d[5] || ['#0369a1', '#dc2626', '#15803d', '#b45309'][i % 4] }) + (d[4] ? chu(d[2] + (d[6] || 8), d[3] + (d[7] || 0), d[4], { co: 16 }) : ''); }); (o.nhan || []).forEach(function (t) { s += (t[3] ? tr(t[0], t[1], 3.6, { nen: N, day: 0 }) : '') + chu(t[0] + (t[4] || 0), t[1] + (t[5] === undefined ? 5 : t[5]), t[2], { co: 16 }); }); return svg(o.w || 200, o.h || 130, s + (o.them || ''), o.px || (o.w || 200) * 1.35); };
  /** Khối hộp chữ nhật xếp từ các khối lập phương nhỏ: a dài, h cao, c rộng (sâu). o: {mau, do: [chữ dài, chữ cao, chữ rộng], k} */
  H.khoiHop = function (a, h, c, o) {
    o = o || {}; var k = o.k || Math.min(34, 210 / (a + c * .55), 130 / (h + c * .42)), ux = k * .55, uy = k * .42, x0 = 8, y0 = 8 + c * uy, m = o.mau || ['#ffd9b0', '#ffedd5', '#f3b98a'], s = '', i, j, d = { day: 1.6, bo: 0, nen: m[0] };
    for (i = 0; i < a; i++) for (j = 0; j < h; j++) s += chn(x0 + i * k, y0 + j * k, k, k, d);
    for (i = 0; i < a; i++) for (j = 0; j < c; j++) s += dg([[x0 + i * k + j * ux, y0 - j * uy], [x0 + (i + 1) * k + j * ux, y0 - j * uy], [x0 + (i + 1) * k + (j + 1) * ux, y0 - (j + 1) * uy], [x0 + i * k + (j + 1) * ux, y0 - (j + 1) * uy]], { nen: m[1], day: 1.6 });
    for (i = 0; i < c; i++) for (j = 0; j < h; j++) s += dg([[x0 + a * k + i * ux, y0 + j * k - i * uy], [x0 + a * k + (i + 1) * ux, y0 + j * k - (i + 1) * uy], [x0 + a * k + (i + 1) * ux, y0 + (j + 1) * k - (i + 1) * uy], [x0 + a * k + i * ux, y0 + (j + 1) * k - i * uy]], { nen: m[2], day: 1.6 });
    var W = x0 + a * k + c * ux + 8, C = y0 + h * k + 8; if (o.do) { s += chu(x0 + a * k / 2, C + 10, o.do[0], { co: 14, mau: '#b91c1c' }) + chu(x0 + a * k + c * ux + 6, y0 - c * uy + h * k / 2 + 5, o.do[1], { co: 14, mau: '#b91c1c', neo: 'start' }) + chu(x0 + a * k + c * ux / 2 + 9, y0 + h * k - c * uy / 2 + 12, o.do[2], { co: 14, mau: '#b91c1c', neo: 'start' }); W += Math.max.apply(null, o.do.map(function (t) { return String(t || '').length; })) * 8.4 + 4; C += 16; }
    return svg(W, C, s, W * 1.3);
  };
  /** Cách xếp đáp án, đo theo chữ nhìn thấy (bỏ thẻ HTML): doc = một cột, nho = số dài thì chữ nhỏ lại cho vừa hai cột */
  T.xepDA = function (q) {
    var go = function (x) { return String(x).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<'); }, dv = q.donvi && !q.chu ? String(q.donvi).length + 1 : 0, L = Math.max.apply(null, q.chon.map(function (x) { return go(x).length + dv; })), coChu = !q.chon.every(laSoDo) && q.chon.some(function (x) { var t = go(x); return /[a-zA-ZÀ-ỹ]/.test(t) && (t.length > 8 || (/\s/.test(t) && t.length > 6)); }), doc = L > 11 || coChu || !!q.chu;
    return { doc: doc, nho: !doc && L > 8 };
  };
  /** Vòng quay chia phần bằng nhau: ds = [{t: chữ, m: màu}], kim: chỉ số phần kim đang chỉ (không có thì không vẽ kim) */
  H.vongQuay = function (ds, kim, px) {
    var n = ds.length, r = 84, c = 96, s = tr(c, c, r + 5, { nen: N, day: 0 }), g = 2 * Math.PI / n; if (n === 1) s += tr(c, c, r, { nen: ds[0].m, day: 2 });
    else ds.forEach(function (d, i) { var a = i * g - Math.PI / 2, b = a + g; s += '<path d="M' + c + ' ' + c + 'L' + f1(c + Math.cos(a) * r) + ' ' + f1(c + Math.sin(a) * r) + 'A' + r + ' ' + r + ' 0 ' + (g > Math.PI ? 1 : 0) + ' 1 ' + f1(c + Math.cos(b) * r) + ' ' + f1(c + Math.sin(b) * r) + 'z" fill="' + (d.m || MAU4[i % 6]) + '" stroke="' + N + '" stroke-width="2"/>'; });
    ds.forEach(function (d, i) { if (d.t === undefined) return; var a = i * g - Math.PI / 2 + g / 2, t = String(d.t), k = t.length > 6 ? 55 : t.length > 5 ? 60 : t.length > 4 ? 56 : 58; s += '<text x="' + f1(c + Math.cos(a) * k) + '" y="' + f1(c + Math.sin(a) * k + 5) + '" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="' + (t.length > 6 ? 11.5 : t.length > 4 ? 14.5 : 19) + '" font-weight="800" fill="' + CHU + '" stroke="#fff" stroke-width="3" paint-order="stroke">' + t + '</text>'; });
    if (kim !== undefined && kim !== null) { var e = kim * g - Math.PI / 2 + g / 2; s += mten(c, c, c + Math.cos(e) * 42, c + Math.sin(e) * 42, { mau: '#fff', day: 9, dau: 19 }) + mten(c, c, c + Math.cos(e) * 38, c + Math.sin(e) * 38, { mau: N, day: 4.6, dau: 12 }); } s += tr(c, c, 7, { nen: '#fff', day: 3 }); return svg(192, 192, s, px || 250);
  };
  /** Cầu thang: mỗi bậc ghi một số */
  H.cauThang = function (ds) { var n = ds.length, b = 330 / n, h = n > 4 ? 20 : 24, s = ''; ds.forEach(function (v, i) { var x = 5 + i * b, y = 30 + (n - 1 - i) * h; s += chn(x, y, b, 30 + n * h - y + 2, { nen: ['#ffe9a8', '#d3e8ff', '#d5f5df', '#ffd6dc', '#e7dcfb', '#ffd9b0'][i % 6], bo: 0, day: 1.8 }) + chu(x + b / 2, y - 6, v, { co: v === '?' ? 20 : Math.min(15, b * 1.62 / String(v).length), mau: v === '?' ? DO : CHU }); }); return svg(340, 34 + n * h, s, 450); };
  /** Hình vẽ có điểm đặt tên: P = {A: [x, y]}, doan = ['AB', …], o.diem: có chấm điểm */
  H.diem = function (P, doan, o) {
    o = o || {}; var s = '', mx = 0, my = 0, x0 = 1e9, y0 = 1e9, cx = 0, cy = 0, k = Object.keys(P); k.forEach(function (t) { mx = Math.max(mx, P[t][0]); my = Math.max(my, P[t][1]); x0 = Math.min(x0, P[t][0]); y0 = Math.min(y0, P[t][1]); cx += P[t][0] / k.length; cy += P[t][1] / k.length; });
    (o.nen || []).forEach(function (n) { s += dg(n[0].split('').map(function (t) { return P[t]; }), { nen: n[1], day: .1, mau: 'none' }); }); doan.forEach(function (d) { s += net(P[d[0]][0], P[d[0]][1], P[d[1]][0], P[d[1]][1], { day: 2.6 }); });
    k.forEach(function (t) { var dx = P[t][0] - cx, dy = P[t][1] - cy, l = Math.sqrt(dx * dx + dy * dy) || 1, v = (o.vt && o.vt[t]) || [dx / l * 15, dy / l * 14]; s += (o.cham === 0 ? '' : tr(P[t][0], P[t][1], 3.4, { nen: N, day: 0 })) + (o.an ? '' : chu(P[t][0] + v[0], P[t][1] + v[1] + 5.5, t, { co: 16 })); });
    var le = o.an ? 8 : 26, r = mx - x0 + 2 * le, c = my - y0 + 2 * le - (o.an ? 0 : 2); return svg(r, c, '<g transform="translate(' + f1(le - x0) + ',' + f1(le - y0) + ')">' + s + (o.them || '') + '</g>', o.px || Math.min(r * 1.35, 440));
  };
  /** Lật ngang, lật dọc và đổi tên điểm của một hình cho đa dạng. Trả {P, doan, vt, m: hàm đổi tên} */
  T.bien = function (P, doan, vt, tenMoi) {
    var k = Object.keys(P), mx = 0, my = 0, x0 = 1e9, y0 = 1e9, fx = co(), fy = co(), Q = {}, W = {}, bo = tenMoi || lay(['ABCDEGHK', 'MNPQRSTU', 'GHIKLMNP', 'CDEGHIKL', 'ABCDEGHK']), dt = {};
    k.forEach(function (t, i) { mx = Math.max(mx, P[t][0]); my = Math.max(my, P[t][1]); x0 = Math.min(x0, P[t][0]); y0 = Math.min(y0, P[t][1]); dt[t] = bo[i]; });
    k.forEach(function (t) { Q[dt[t]] = [fx ? mx + x0 - P[t][0] : P[t][0], fy ? my + y0 - P[t][1] : P[t][1]]; if (vt && vt[t]) W[dt[t]] = [fx ? -vt[t][0] : vt[t][0], fy ? -vt[t][1] : vt[t][1]]; });
    var m = function (s) { return String(s).split('').map(function (c) { return dt[c] || c; }).join(''); }; return { P: Q, doan: doan.map(m), vt: W, m: m };
  };
  /** Ghép hai miếng bìa: xem loại 'haiManh' ở lớp 1, 2 */
  function manh(l, x, y, r, m) {
    var o = { nen: m }, v = '" fill="' + m + '" stroke="' + N + '" stroke-width="2.2" stroke-linejoin="round"/>';
    return { nuaT: function () { return '<path d="M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 0 0 0 ' + 2 * r + 'z' + v; }, nuaP: function () { return '<path d="M' + x + ' ' + (y - r) + 'a' + r + ' ' + r + ' 0 0 1 0 ' + 2 * r + 'z' + v; }, tgT: function () { return dg([[x - r, y - r], [x + r, y + r], [x - r, y + r]], o); }, tgP: function () { return dg([[x - r, y - r], [x + r, y - r], [x + r, y + r]], o); }, cnd: function () { return chn(x - r / 2, y - r, r, 2 * r, { nen: m, bo: 0 }); }, tg1: function () { return dg([[x + r / 2, y - r * .9], [x + r / 2, y + r * .9], [x - r / 2, y + r * .9]], o); }, tg2: function () { return dg([[x - r / 2, y - r * .9], [x + r / 2, y + r * .9], [x - r / 2, y + r * .9]], o); }, vuongN: function () { return chn(x - r / 2, y - r / 2, r, r, { nen: m, bo: 0 }); }, phantu: function () { return '<path d="M' + (x - r / 2) + ' ' + (y - r / 2) + 'h' + r + 'a' + r + ' ' + r + ' 0 0 1 -' + r + ' ' + r + 'z' + v; }, bh: function () { return dg([[x - r * .4, y - r * .6], [x + r * .9, y - r * .6], [x + r * .4, y + r * .6], [x - r * .9, y + r * .6]], o); } }[l]();
  }
  T.haiManh = function () {
    var B = lay([['hình tròn', function () { return tr(150, 40, 30, { nen: '#fff7d6' }); }, ['nuaT', 'nuaP'], ['tgT', 'vuongN', 'phantu', 'cnd']], ['hình vuông', function () { return chn(120, 10, 60, 60, { nen: '#fff7d6', bo: 0 }); }, ['tgT', 'tgP'], ['nuaT', 'phantu', 'vuongN', 'bh']], ['hình vuông', function () { return chn(120, 10, 60, 60, { nen: '#fff7d6', bo: 0 }); }, ['cnd', 'cnd'], ['nuaP', 'phantu', 'tg1', 'bh']], ['hình tam giác', function () { return dg([[150, 13], [180, 67], [120, 67]], { nen: '#fff7d6' }); }, ['tg1', 'tg2'], ['nuaT', 'vuongN', 'phantu', 'bh']], ['hình chữ nhật', function () { return chn(120, 25, 60, 30, { nen: '#fff7d6', bo: 0 }); }, ['vuongN', 'vuongN'], ['nuaT', 'tgT', 'phantu', 'bh']]]),
      p = tron(B[2].map(function (x) { return { l: x, d: 1 }; }).concat(mau(B[3], 2).map(function (x) { return { l: x }; }))), s = B[1](), c = [];
    p.forEach(function (x, i) { if (x.d) c.push('ABCD'[i]); s += manh(x.l, 40 + i * 74, 122, 30, MAU4[i]) + chu(40 + i * 74, 174, 'ABCD'[i], { co: 16 }); }); s += net(6, 82, 296, 82, { mau: '#bae6fd', day: 2 }); var d = c.join(' và ');
    return T.cau('Hai miếng bìa nào ghép được thành ' + B[0] + ' ở trên?', svg(302, 180, s, 390), d, [d].concat(mau(['A và B', 'A và C', 'A và D', 'B và C', 'B và D', 'C và D'].filter(function (x) { return x !== d; }), 3)).sort(), { giu: 1 });
  };

  /* ===================== KIỂU CÂU HAY GẶP TRONG SÁCH ===================== */
  /** Các thẻ có nhãn A, B, C, D */
  function theNhan(ds) { var dai = Math.max.apply(null, ds.map(function (x) { return String(x).replace(/<[^>]+>/g, '').length; })); return the(ds.map(function (x, i) { return '<b>' + 'ABCDEG'[i] + '</b>' + x; }), 'td-nhan' + (dai > 8 ? ' td-mot' : '')); }
  /** Bốn phương án là các tập nhãn hình: "Hình A và C" */
  function tapNhan(dung, n, ten) {
    var c = 'ABCDEGHK'.slice(0, n).split(''), viet = function (s) { return (ten || 'Hình') + ' ' + (s.length === 1 ? s[0] : s.slice(0, -1).join(', ') + ' và ' + s[s.length - 1]); }, ra = [viet(dung)], v = 0;
    while (ra.length < 4 && v++ < 400) {
      var k = Math.max(1, Math.min(n - 1, dung.length + (co(.62) ? 0 : dung.length > 1 && co(.5) ? -1 : 1))), s = mau(c, k).sort(), t = viet(s);
      if (ra.indexOf(t) < 0 && (v > 60 || s.some(function (x) { return dung.indexOf(x) >= 0; }))) ra.push(t);
    }
    return { dung: ra[0], chon: ra };
  }
  /** Những hình nào là …: n hình vẽ bằng ve(danh sách), trong đó k hình đúng */
  T.nhungHinh = function (de, ve, dungHinh, saiHinh, n, k) {
    var ds = tron(day(k, function () { return { h: dungHinh(), d: 1 }; }).concat(day(n - k, function () { return { h: saiHinh(), d: 0 }; }))), nh = [];
    ds.forEach(function (x, i) { if (x.d) nh.push('ABCDEGHK'[i]); }); var o = tapNhan(nh, n); return cau(de, ve(ds.map(function (x) { return x.h; })), o.dung, o.chon);
  };
  /** Phép tính nào có kết quả bằng kq? sinh() trả {t: chữ, v: giá trị} */
  T.timBang = function (de, than, sinh, kq, dk) {
    var d = null, s = [], v = 0; dk = dk || function (x) { return x === kq; };
    while ((!d || s.length < 3) && v++ < 6000) { var x = sinh(); if (dk(x.v)) { if (!d) d = x.t; } else if (s.length < 3 && s.indexOf(x.t) < 0) s.push(x.t); }
    return d && s.length === 3 ? cau(de, than, d, s) : null;
  };
  /** Hai phép tính nào có cùng kết quả? */
  T.capBang = function (de, sinh) {
    for (var l = 0; l < 60; l++) {
      var a = sinh(), ds = [a], i = 0, b, cap = [], tat = ['A và B', 'A và C', 'A và D', 'B và C', 'B và D', 'C và D'];
      while (ds.length < 2 && i++ < 900) { b = sinh(); if (b.v === a.v && b.t !== a.t) ds.push(b); }
      if (ds.length < 2) continue;
      while (ds.length < 4 && i++ < 1500) { b = sinh(); if (ds.every(function (x) { return x.v !== b.v && x.t !== b.t; })) ds.push(b); }
      if (ds.length < 4) continue;
      ds = tron(ds); ds.forEach(function (x, j) { if (x.v === a.v) cap.push('ABCD'[j]); }); var d = cap.join(' và ');
      return cau(de, theNhan(ds.map(function (x) { return x.t; })), d, [d].concat(mau(tat.filter(function (x) { return x !== d; }), 3)).sort(), { giu: 1 });
    }
    return null;
  };
  /** Phép tính nào có kết quả lớn nhất / bé nhất? */
  T.cucTri = function (de, than, sinh, lon) {
    var ds = [], v = 0; while (ds.length < 4 && v++ < 900) { var x = sinh(); if (ds.every(function (y) { return y.v !== x.v && y.t !== x.t; })) ds.push(x); }
    if (ds.length < 4) return null; var d = ds.reduce(function (a, b) { return (lon ? b.v > a.v : b.v < a.v) ? b : a; }); return cau(de, than, d.t, ds.map(function (x) { return x.t; }));
  };
  /** Có mấy phép tính thoả điều kiện? (n phép tính ghi trên các quả bóng) */
  T.demPhep = function (de, sinh, dk, n, lon) {
    for (var l = 0; l < 80; l++) { var ds = [], v = 0; while (ds.length < n && v++ < 900) { var x = sinh(); if (ds.every(function (y) { return y.t !== x.t; })) ds.push(x); } var k = ds.filter(function (x) { return dk(x.v); }).length; if (ds.length === n && k >= 1 && k < n) return cau(de, H.bongSo(ds.map(function (x) { return x.t; }), { cot: 3 }), k, { nho: 0, lon: n }); }
    return null;
  };
  function dsSo(ds) { return ds.map(so).join('; '); }
  /** Các số nào thoả điều kiện: phương án là danh sách số */
  T.locSo = function (de, than, ds, dk) {
    var d = ds.filter(dk), s = ds.filter(function (x) { return !dk(x); }), ra = [], v = 0; if (!d.length || !s.length) return null;
    var them = function (x) { var t = dsSo(x); if (x.length && t !== dsSo(d) && ra.indexOf(t) < 0) ra.push(t); };
    while (ra.length < 3 && v++ < 200) { var b = lay(d), c = lay(s), k = nn(0, 2); if (k === 0 && d.length > 1) them(d.filter(function (x) { return x !== b; })); else if (k === 1) them(ds.filter(function (x) { return dk(x) || x === c; })); else them(ds.filter(function (x) { return (dk(x) && x !== b) || x === c; })); }
    return ra.length === 3 ? cau(de, than, dsSo(d), ra) : null;
  };
  /** Sắp xếp theo thứ tự: phương án là các dãy */
  T.thuTu = function (ds, tang, o) {
    o = o || {}; var viet = o.viet || so, noi = function (x) { return x.map(viet).join('; '); }, gt = o.gt || function (x) { return x; }, d = ds.slice().sort(function (a, b) { return tang ? gt(a) - gt(b) : gt(b) - gt(a); }), ra = [noi(d.slice().reverse())], v = 0;
    while (ra.length < 3 && v++ < 200) { var x = d.slice(), i = nn(0, x.length - 2), t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; if (co(.3)) x.reverse(); var c = noi(x); if (c !== noi(d) && ra.indexOf(c) < 0) ra.push(c); }
    var de = o.de || ((o.ten || 'Các số ') + (/,/.test(noi(ds)) ? noi(tron(ds)) : noi(tron(ds)).replace(/;/g, ',')) + ' viết theo thứ tự từ ' + (tang ? 'bé đến lớn' : 'lớn đến bé') + ' là:');
    return cau(de, o.than || '', noi(d), ra);
  };
  /** Bộ sinh phép tính: d là dấu; '+', '−', '×': fa() số thứ nhất, fb(a) số thứ hai; ':': fa() là thương, fb() là số chia. dk lọc */
  T.phep = function (d, fa, fb, dk) { return function () { for (var i = 0; i < 6000; i++) { var a = fa(), b = fb(a), v; if (d === '+') v = a + b; else if (d === '−') v = a - b; else if (d === '×') v = a * b; else { v = a; a = v * b; } a = gon(a); var x = { a: a, b: b, d: d, v: gon(v), t: so(a) + ' ' + d + ' ' + so(b) }; if (x.v >= 0 && (!dk || dk(x))) return x; } throw new Error('phep: không sinh được'); }; };
  /** Hàm lấy ngẫu nhiên một bội của b trong [lo·b, hi·b] */
  T.R = function (lo, hi, b) { return function () { return nn(lo, hi) * (b || 1); }; };
  /** Các hàng có nhớ của phép cộng, trừ (0 là hàng đơn vị) */
  T.luotNho = function (a, b, d) { var r = [], n = 0, i = 0; while (a > 0 || b > 0) { var x = a % 10, y = b % 10; n = d === '+' ? (x + y + n > 9 ? 1 : 0) : (x - y - n < 0 ? 1 : 0); if (n) r.push(i); i++; a = Math.floor(a / 10); b = Math.floor(b / 10); } return r; };
  /** Điều kiện "có nhớ không quá k lượt và không liên tiếp"; it: ít nhất mấy lượt */
  T.nhoVua = function (k, it) { return function (x) { var r = T.luotNho(x.a, x.b, x.d); return r.length <= k && r.length >= (it || 0) && r.every(function (v, i) { return !i || v - r[i - 1] > 1; }); }; };
  /** Các số dễ viết nhầm với n: đổi chỗ hai chữ số cạnh nhau hoặc sai một chữ số */
  T.nhamSo = function (n) { var s = String(n).split('').map(Number), o = [], v = 0; while (o.length < 6 && v++ < 300) { var t = s.slice(), i, j; if (co(.6) && t.length > 1) { i = nn(0, t.length - 2); j = t[i]; t[i] = t[i + 1]; t[i + 1] = j; } else { i = nn(0, t.length - 1); t[i] = nn(i || t.length < 2 ? 0 : 1, 9); } if (!t[0] && t.length > 1) continue; var x = +t.join(''); if (x !== n && o.indexOf(x) < 0) o.push(x); } return o; };
  T.hoac = function () { var f = arguments; return function () { return lay(f)(); }; };
  function ganKQ(f, v, l) { l = l || Math.max(12, Math.abs(v) * .25); for (var i = 0; i < 80; i++) { var x = f(); if (Math.abs(x.v - v) <= l) return x; } return f(); }
  T.ganKQ = ganKQ;
  /** Các kiểu câu dựng từ một bộ sinh phép tính */
  T.kieu = {
    cungKQ: function (f) { return function () { return T.capBang('Hai phép tính nào có cùng kết quả?', f); }; },
    cucTri: function (f, ten) { return function () { var l = co(); return T.cucTri((ten || 'Phép tính nào có kết quả') + ' ' + (l ? 'lớn' : 'bé') + ' nhất?', '', f, l); }; },
    noiKQ: function (f, l) { return function () { var x = f(); return T.timBang('Phép tính nào có kết quả bằng ' + so(x.v) + '?', '', function () { return co(.15) ? x : ganKQ(f, x.v, l); }, x.v); }; },
    khoang: function (f, mocs) { return function () { var k = typeof mocs === 'function' ? mocs() : lay(mocs), l = co(); return T.timBang('Phép tính nào có kết quả ' + (l ? 'lớn' : 'bé') + ' hơn ' + so(k) + '?', '', function () { return ganKQ(f, k, k * .6); }, 0, function (v) { return l ? v > k : v < k; }); }; },
    dsCot: function (f, lech) { return function () { var x = f(), kq = co(.4) ? x.v : lech ? lech(x) : x.v + lay([10, -10, 1, 100, -100]); if (kq < 0 || (kq === x.v && !lech && false)) return null; return T.dungSai('Phép tính dưới đây đúng hay sai?', H.cot(x.a, x.d, x.b, kq), kq === x.v); }; },
    phepDung: function (f, lechs, dung) { return function () { return T.phepDung(f, function (v) { return v + lay(lechs); }, dung === undefined ? co(.65) : dung); }; },
    datTinh: function (f, them) { return function () { var x = f(); return cau('Kết quả của phép tính là:', H.cot(x.a, x.d, x.b), x.v, { nho: 0, them: (them ? them(x) : [x.v + 10, x.v - 10, x.v + 100, x.v - 100]) }); }; },
    chuSoThieu: function (f) { return function () { return T.chuSoThieu(f); }; },
    bang: function (f, ten) { return function () { var g = [f(), f()], h = [[ten[0]], [ten[1]], [ten[2]]], k = nn(0, 2); g.forEach(function (x) { h[0].push(so(x.a)); h[1].push(so(x.b)); h[2].push(so(x.v)); }); var d = [g[1].a, g[1].b, g[1].v][k]; h[k][2] = '?'; return cau('Số thích hợp ở ô có dấu ? là:', bang(h, 'cot', 1), d, { nho: 0, them: [g[1].a, g[1].b, g[1].v] }); }; },
    thanhPhan: function (f) { return function () { var x = f(), k = nn(0, 1); return cau('Số thích hợp thay vào dấu ? là:', PTN((k ? so(x.a) + ' ' + x.d + ' ?' : '? ' + x.d + ' ' + so(x.b)) + ' = ' + so(x.v)), k ? x.b : x.a, { nho: 0, them: [x.a, x.b, x.v] }); }; },
    soSanh: function (f, g) { return function () { var x = f(), y = co(.5) || !g ? null : ganKQ(g, x.v), c = y ? y.v : Math.max(1, x.v + lay(x.v < 30 ? [0, 0, 1, -1, 2, -2] : [0, 0, 1, -1, 10, -10])); return T.dienDau(x.t, y ? y.t : so(c), x.v, c); }; },
    loiVan: function (mauCau, f, o) { return function () { var x = f(); return T.loiVan(mauCau, x, Object.assign({ nho: 0, them: [x.v + 10, x.v - 10, x.a + x.b, Math.abs(x.a - x.b)] }, o || {})); }; }
  };
  /** Biểu thức hai (ba) phép tính: các bộ [chữ, giá trị] do sinh() trả {t, v} */
  T.giaTri = function (sinh, o) { return function () { var x = sinh(); return cau('Giá trị của biểu thức ' + x.t + ' là:', '', x.v, Object.assign({ nho: 0, them: x.sai || [] }, o || {})); }; };

  /** Dãy tính theo mũi tên. sinhBuoc(v) trả {v: số mới, p: 'phép'} hoặc null; o: {lo, hi, buoc, gh: giới hạn phương án, dv: đơn vị} */
  T.muiTen = function (sinhBuoc, n, o) {
    return function () {
      for (var l = 0; l < 400; l++) {
        var a = o.dau ? o.dau() : nn(o.lo, o.hi) * (o.buoc || 1), v = a, ds = [], p = [], ok = true;
        for (var i = 0; i < n && ok; i++) { var b = sinhBuoc(v, i); if (!b) { ok = false; break; } v = b.v; ds.push(v); p.push(b.p); }
        if (!ok || ds.length < n) continue;
        var k = o.giua && co(.3) ? 0 : n - 1, ve = ds.map(function (_, i) { return i === k ? '?' : ''; });
        return cau('Tính theo mũi tên. Số ở ô có dấu ? là:', H.muiTen(so(a), p, ve), ds[k], Object.assign({}, o.gh, { them: ds }));
      } return null;
    };
  };
  /** Chữ số còn thiếu trong phép cộng, trừ đặt dọc: sinh() trả {a, d: '+' | '−', b, v} */
  T.chuSoThieu = function (sinh, o) {
    var x = sinh(), r = [String(x.a), String(x.b), String(x.v)], h = nn(0, 2), c = nn(0, r[h].length - 1), d = +r[h][c]; if (r[h].length < 2) return null;
    r[h] = r[h].slice(0, c) + '?' + r[h].slice(c + 1); return cau('Chữ số còn thiếu trong phép tính là:', H.cot(r[0], x.d, r[1], r[2]), d, { nho: 0, lon: 9 });
  };
  /** Tháp số n tầng, mỗi ô bằng tổng hai ô ngay dưới */
  T.thapSo = function (n, sinhO, dk) {
    return function () {
      for (var l = 0; l < 600; l++) {
        var d = [day(n, sinhO)]; while (d[0].length > 1) d.unshift(d[0].slice(1).map(function (x, i) { return d[0][i] + x; })); if (dk && !dk(d[0][0], d)) continue;
        var r = nn(0, n - 1), c = nn(0, d[r].length - 1), kq = d[r][c], ve = d.map(function (x, i) { return x.map(function (y, j) { return i === r && j === c ? '?' : so(y); }); });
        return cau('Mỗi ô bằng tổng hai ô ngay dưới nó. Số ở ô có dấu ? là:', H.thap(ve), kq, { nho: 0 });
      } return null;
    };
  };
  /** Bài toán có lời văn: mau = [[đoạn 1, đoạn 2, đoạn 3], …], x = {a, b, v}; chèn a, b vào giữa các đoạn */
  T.loiVan = function (mauCau, x, o) { var m = lay(mauCau); return cau(m[0] + so(x.a) + m[1] + so(x.b) + m[2], (o && o.hinh) || '', x.v, Object.assign({}, o)); };
  /** Bảng dữ liệu: hỏi lớn nhất / bé nhất. ten: tên đối tượng, d: số liệu, hoi(lớn?) trả câu hỏi */
  T.bangCucTri = function (dauHang, ten, d, hoi, dv) { var l = co(), m = l ? Math.max.apply(null, d) : Math.min.apply(null, d); return cau(hoi(l), bang([[dauHang[0], dauHang[1]]].concat(ten.map(function (t, i) { return [t, so(d[i]) + (dv ? '\u00a0' + dv : '')]; })), 'hang', 1), ten[d.indexOf(m)], ten, { giu: 1 }); };
  /** Phép tính nào đúng / sai? sinh() trả {t, v}; lech(v) trả kết quả sai */
  T.phepDung = function (sinh, lech, dung) {
    var ds = [], v = 0, k = nn(0, 3); while (ds.length < 4 && v++ < 200) { var x = sinh(); if (ds.every(function (y) { return y.t !== x.t; })) ds.push(x); }
    var tx = ds.map(function (x, i) { var dgi = (i === k) === dung, kq = x.v; if (!dgi) { var z = 0; do { kq = lech(x.v); } while ((kq === x.v || kq < 0) && z++ < 40); if (kq === x.v || kq < 0) kq = x.v + 1; } return x.t + ' = ' + so(kq); });
    return cau(dung ? 'Phép tính nào đúng?' : 'Phép tính nào sai?', '', tx[k], tx);
  };

  /** Điền dấu >, <, = vào ô trống giữa hai vế */
  T.dienDau = function (a, b, va, vb, nho) { return cau('Dấu thích hợp điền vào ô trống là:', K(pt(a + ' <span class="an">…</span> ' + b, nho !== false)), dau(va, vb), DAU, { giu: 1 }); };

  /* ===================== DẠNG DÙNG CHUNG CHO NHIỀU LỚP (đọc viết số, so sánh, làm tròn, chia có dư, đổi đơn vị…) ===================== */
  T.D = (function () {
    var M4 = MAU4, k_ = T.kieu, R = T.R, nhoVua = T.nhoVua, S = { nho: 0 }, NG = ['Mai', 'Nam', 'Việt', 'Mi', 'An', 'Bình', 'Lan', 'Hoa', 'Minh', 'Hà'];
    function V(o, t) { return Object.assign({}, o, t || {}); }
    function mx(d) { return Math.max.apply(null, d); } function mn(d) { return Math.min.apply(null, d); }
    var THU = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'], NGAY = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var DAGIAC = [[[0, 80], [0, 0], [100, 80]], [[0, 80], [40, 0], [110, 80]], [[0, 0], [110, 0], [110, 64], [0, 64]], [[0, 34], [50, 0], [100, 34], [100, 88], [0, 88]], [[0, 0], [66, 0], [110, 72], [0, 72]], [[0, 80], [16, 8], [92, 0], [112, 74]], [[0, 0], [80, 0], [110, 30], [110, 76], [0, 76]], [[0, 26], [26, 0], [84, 0], [110, 26], [110, 80], [0, 80]], [[50, 0], [100, 50], [50, 100], [0, 50]], [[0, 0], [76, 0], [104, 70], [28, 70]], [[0, 0], [90, 0], [116, 78], [0, 60]], [[28, 0], [84, 0], [112, 70], [0, 70]]];
    function loi(ds) { return '<div class="td-loi">' + ds.map(function (s) { return '<div>' + s + '</div>'; }).join('') + '</div>'; }
    /** Thẻ phép tính có nhãn: hỏi thẻ nào có kết quả lớn nhất / bé nhất, dùng với các vật (sọt, xe, bông hoa) */
    function vatNao(de, f, vat, o) { return function () { var l = co(), ds = [], v = 0; while (ds.length < 4 && v++ < 500) { var x = f(); if (ds.every(function (y) { return y.v !== x.v && y.t !== x.t; })) ds.push(x); } if (ds.length < 4) return null; var m = l ? mx(ds.map(function (x) { return x.v; })) : mn(ds.map(function (x) { return x.v; })), i = ds.findIndex(function (x) { return x.v === m; }), c = T.nhanHinh(4, i, vat); return cau(de.replace('{}', l ? 'lớn' : 'bé'), theNhan(ds.map(function (x) { return x.t; })), c.dung, c.chon, { giu: 1 }); }; }
    /** Nối phép tính với kết quả trên các bông hoa / quả bóng */
    function noiHoa(f, vat) { return function () { var x = f(), ds = [x.v], v = 0; while (ds.length < 4 && v++ < 400) { var y = T.ganKQ(f, x.v, Math.max(30, x.v * .6)).v; if (ds.indexOf(y) < 0) ds.push(y); } if (ds.length < 4) return null; ds = tron(ds); var c = T.nhanHinh(4, ds.indexOf(x.v), vat || 'Hoa'); return cau('Kết quả của phép tính ' + x.t + ' ghi ở bông hoa nào?', hoaSo(ds), c.dung, c.chon, { giu: 1 }); }; }
    function hoaSo(ds) { var s = '', m = ['#ffd6dc', '#ffe9a8', '#d3e8ff', '#dff5d0', '#e7dcfb', '#ffd9b0']; var to = mx(ds) > 999, r = to ? 23 : 18, h = to ? 25 : 20; ds.forEach(function (v, i) { var x = 40 + i * 78, y = 40; for (var k = 0; k < 6; k++) { var g = k * Math.PI / 3 + .5; s += tr(x + Math.cos(g) * h, y + Math.sin(g) * h, 12, { nen: m[i % 6], day: 1.8 }); } s += tr(x, y, r, { nen: '#fffdf0', day: 1.8 }) + chu(x, y + 5, so(v), { co: coVua(so(v), 2 * r * .78, to ? 13 : 16.5) }) + chu(x, 96, 'ABCDEG'[i], { co: 16 }); }); return svg(ds.length * 78 + 4, 102, s, ds.length * 78 * 1.35); }
    /** Đoạn thẳng có các điểm: ds = [[tên, vị trí]…], dd = [[từ, đến, chữ độ dài]…] */
    function thangDiem(ds, dd) { var v = ds.map(function (d) { return d[1]; }), a = mn(v), k = 256 / (mx(v) - a), X = function (t) { return 22 + (t - a) * k; }, s = net(22, 54, 278, 54, { day: 3 }), q = { dau: 6, day: 1.4, mau: '#64748b' }; ds.forEach(function (d) { s += tr(X(d[1]), 54, 4.4, { nen: '#dc2626', day: 1 }) + chu(X(d[1]), 78, d[0], { co: 17 }); }); (dd || []).forEach(function (t) { var x = X(t[0]), y = X(t[1]), m = (x + y) / 2, z = t[3] ? 16 : 36; s += mten(m, z, x + 2, z, q) + mten(m, z, y - 2, z, q) + '<text x="' + m + '" y="' + (z + 5) + '" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="14.5" font-weight="800" fill="#b91c1c" stroke="#fff" stroke-width="6" paint-order="stroke">' + t[2] + '</text>'; }); return svg(300, 86, s, 400); }
    /** Thước kẻ và các điểm ở phía trên: ds = [[tên, vạch]…] */
    function thuocDiem(ds, n) { var b = 270 / n, X = function (t) { return 16 + t * b; }, v = ds.map(function (d) { return d[1]; }), s = net(X(mn(v)), 30, X(mx(v)), 30, { day: 3, mau: '#0284c7' }); ds.forEach(function (d) { s += net(X(d[1]), 34, X(d[1]), 48, { dut: '2 3', day: 1.3, mau: '#64748b' }) + tr(X(d[1]), 30, 4.2, { nen: '#dc2626', day: 1 }) + chu(X(d[1]), 20, d[0], { co: 16.5 }); }); s += chn(6, 48, 290, 32, { nen: '#ffe27a', bo: 5 }); for (var i = 0; i <= n; i++) s += net(X(i), 48, X(i), i % 5 ? 55 : 59, { day: 1.6, mau: '#7a5b00' }) + chu(X(i), 72, i, { co: 12.5, mau: '#7a5b00' }); return svg(302, 84, s, 410); }
    /** Số góc vuông của đa giác lồi */
    function soGocVuong(P) { var n = P.length, k = 0; for (var i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], u = (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1]), l = Math.sqrt((Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2)) * (Math.pow(c[0] - b[0], 2) + Math.pow(c[1] - b[1], 2))); if (Math.abs(u / l) < 1e-6) k++; } return k; }
    function lat(P) { var a = co(), b = co(), X = mx(P.map(function (p) { return p[0]; })), Y = mx(P.map(function (p) { return p[1]; })); return P.map(function (p) { return [a ? X - p[0] : p[0], b ? Y - p[1] : p[1]]; }); }
    /** Các đa giác có nhãn A, B, C, D */
    function cacDaGiac(ds, cot) { cot = cot || 2; var s = '', b = 136; ds.forEach(function (P, i) { var X = mx(P.map(function (p) { return p[0]; })), Y = mx(P.map(function (p) { return p[1]; })), ox = b / 2 + (i % cot) * b - X / 2, oy = 52 - Y / 2 + Math.floor(i / cot) * 132; s += dg(P.map(function (p) { return [p[0] + ox, p[1] + oy]; }), { nen: ['#d3e8ff', '#ffe9a8', '#d5f5df', '#ffd6dc', '#e7dcfb', '#ffd9b0'][i % 6], day: 2.8 }) + chu(b / 2 + (i % cot) * b, 122 + Math.floor(i / cot) * 132, 'ABCDEG'[i], { co: 17 }); }); return svg(cot * b, Math.ceil(ds.length / cot) * 132 - 2, s, cot * b * 1.3); }
    var HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu'];
    function docSo(f) { return function () { var n = f(); return cau('Số ' + so(n) + ' đọc là:', '', doc(n), T.nhamSo(n).map(doc)); }; }
    function vietSo(f) { return function () { var n = f(); return cau('Số “' + doc(n) + '” viết là:', '', n, T.nhamSo(n)); }; }
    function gomHang(f) { return function () { var n = f(), s = String(n).split('').reverse(), t = s.map(function (c, i) { return c + ' ' + HANG[i]; }).reverse(), c = t.length > 1 ? t.slice(0, -1).join(', ') + ' và ' + t[t.length - 1] : t[0]; return cau('Số gồm ' + c + ' viết là:', '', n, T.nhamSo(n)); }; }
    /** Viết thành tổng các hàng, che một số hạng */
    function tongHang(f) { return function () { var n = f(), s = String(n), t = []; for (var i = 0; i < s.length; i++) if (s[i] !== '0') t.push(+s[i] * Math.pow(10, s.length - 1 - i)); if (t.length < 2) return null; var k = nn(0, t.length - 1), d = t[k]; return cau('Số thích hợp thay vào dấu ? là:', PTN(so(n) + ' = ' + t.map(function (x, i) { return i === k ? '?' : so(x); }).join(' + ')), d, V(S, { them: [d / 10, d * 10, t[(k + 1) % t.length], +String(d)[0]].filter(Number.isInteger) })); }; }
    function chuSoHang(f) { return function () { var n = f(), s = String(n), i, v = 0; do { i = nn(0, s.length - 1); } while ((s.indexOf(s[i]) !== s.lastIndexOf(s[i]) || s[i] === '0') && v++ < 60); if (v > 59) return null; var h = s.length - 1 - i, m = Math.max(3, s.length), ds = []; for (var k = 0; k < m; k++) ds.push(k); if (m > 4) { var kh = mau(ds.filter(function (x) { return x !== h; }), 3); ds = kh.concat([h]).sort(function (a, b) { return a - b; }); } if (co()) return cau('Trong số ' + so(n) + ', chữ số ' + s[i] + ' thuộc hàng nào?', '', 'Hàng ' + HANG[h], ds.map(function (x) { return 'Hàng ' + HANG[x]; }), { giu: 1 }); return cau('Trong số ' + so(n) + ', chữ số ' + s[i] + ' có giá trị là:', '', +s[i] * Math.pow(10, h), ds.map(function (k) { return +s[i] * Math.pow(10, k); })); }; }
    function lienKe(f) { return function () { var a = f(), n = f(), k = co(); return cau('Số thích hợp ở ô có dấu ? là:', bang([['Số liền trước', 'Số đã cho', 'Số liền sau'], [so(a - 1), so(a), so(a + 1)], k ? ['?', so(n), '…'] : ['…', so(n), '?']], 'hang', 1), k ? n - 1 : n + 1, V(S, { them: [n + (k ? 1 : -1), n - 10, n + 10] })); }; }
    function lienTiep(f) { return function () { var n = f(), d = [n, n + 1, n + 2], viet = function (x) { return x.map(so).join('; '); }; return cau('Nhóm nào gồm ba số liên tiếp?', '', viet(d), [viet([n, n + 2, n + 3]), viet([n - 2, n, n + 2]), viet([n + 10, n + 20, n + 30]), viet([n - 1, n + 1, n + 2])]); }; }
    /** Dãy số cách đều: buocs các bước nhảy, a0() số đầu */
    function daySo(a0, buocs, gh, n) { return function () { var b = lay(buocs), a = a0(b), m = n || 5, d = day(m, function (i) { return a + i * b; }); if (mn(d) < 0 || mx(d) > (gh || 1e9)) return null; var k = nn(2, m - 1); return cau('Số thích hợp thay vào dấu ? trong dãy số là:', H.dayTron(d.map(function (x, i) { return i === k ? '?' : so(x); })), d[k], V(S, { them: [d[k] + 1, d[k] - 1, d[k] + 2 * b, d[k - 1] - b] })); }; }
    function xepThuTu(f, dv) { return function () { var d = []; while (d.length < 4) { var x = f(); if (d.indexOf(x) < 0) d.push(x); } return T.thuTu(d, co()); }; }
    /** Chọn số lớn nhất, bé nhất trong bốn số */
    function lonBe(f) { return function () { var d = [], l = co(); while (d.length < 4) { var x = f(); if (d.indexOf(x) < 0) d.push(x); } return cau('Số ' + (l ? 'lớn' : 'bé') + ' nhất trong các số ' + d.map(so).join(', ') + ' là:', '', l ? mx(d) : mn(d), d); }; }
    /** Lập số từ các thẻ chữ số */
    function lapSo(n, ten) { return function () { var c = maySo(n, 0, 9), l = co(), s = c.slice().sort(function (a, b) { return l ? b - a : a - b; }); if (!l && s[0] === 0) { s[0] = s[1]; s[1] = 0; } var d = +s.join(''), r = +s.slice().reverse().join(''), t = s.slice(); t[n - 1] = s[n - 2]; t[n - 2] = s[n - 1]; var u = s.slice(); if (n > 2) { u[1] = s[2]; u[2] = s[1]; } return cau('Dùng cả ' + ten + ' thẻ dưới đây, số ' + (l ? 'lớn' : 'bé') + ' nhất có ' + ten + ' chữ số lập được là:', the(c), d, V({ nho: Math.pow(10, n - 1), lon: Math.pow(10, n) - 1 }, { them: [r, +t.join(''), +u.join(''), +c.join('')] })); }; }
    /** Suy luận xếp cân nặng (hoặc số) của ba đối tượng */
    function suyLuanCan(f, bo, dv, giu) { return function () { var B = lay(bo), d = [], v = 0; while (d.length < 3 && v++ < 90) { var x = f(); if (d.indexOf(x) < 0) d.push(x); } d.sort(function (a, b) { return b - a; }); var t = giu ? B : tron(B), hoiAi = nn(0, 2); return cau('Ba con vật cân nặng ' + tron(d).map(function (x) { return so(x) + ' ' + dv; }).join(', ') + '. Biết ' + t[0] + ' nặng nhất, ' + t[2] + ' nhẹ hơn ' + t[1] + '. Hỏi ' + t[hoiAi] + ' cân nặng bao nhiêu?', '', d[hoiAi], d.concat([d[1] + (co() ? 10 : 9)]), { donvi: dv }); }; }
    /** Phép chia có dư: {a, b, q, r} */
    function chiaDu(q0, q1, dk) { return function () { for (var i = 0; i < 900; i++) { var b = nn(2, 9), q = nn(q0, q1), r = nn(1, b - 1), a = b * q + r, x = { a: a, b: b, q: q, r: r, t: so(a) + ' : ' + b }; if (!dk || dk(x)) return x; } }; }
    function kqDu(q, r) { return so(q) + ' (dư ' + r + ')'; }
    /** Kết quả phép chia có dư: phương án nhầm thương hoặc số dư */
    function hoiChiaDu(f, dai) { return function () { var x = f(); return cau('Kết quả của phép chia ' + x.t + ' là:', dai === undefined ? '' : H.chiaDoc(x.a, x.b, { dau: 1 }), kqDu(x.q, x.r), [kqDu(x.q - 1, x.r + x.b), kqDu(x.q + 1, x.r), kqDu(x.q, x.r + 1 < x.b ? x.r + 1 : x.r === 1 ? 2 : x.r - 1), kqDu(x.q - 1, x.r)]); }; }
    function hoiSoDu(f) { return function () { var x = f(), o = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(function (v) { return v !== x.r; }); return cau('Số dư của phép chia ' + x.t + ' là:', '', x.r, V(S, { lon: 9, them: mau(o.filter(function (v) { return v < x.b + 1; }), 3) })); }; }
    /** Tìm phép chia có số dư cho trước */
    function timDu(f) { return function () { var d = nn(1, 5), sinh = function () { var x = f(); return { t: x.t, v: x.r }; }; return T.timBang('Phép chia nào có số dư là ' + d + '?', '', sinh, d); }; }
    function chiaCotDS(f, dai) { return function () { var x = f(), la = co(), o = { dai: dai }, q = x.q === undefined ? x.v : x.q, r = x.r || 0; if (!la) { var k = nn(0, 2); if (k === 0) o.q = q + lay([1, 10, -1]); else if (k === 1 && r) o.du = r + x.b <= 9 ? r + 1 : Math.max(0, r - 1); else o.q = String(q).split('').reverse().join(''); if (o.q !== undefined && (+o.q === q || +o.q <= 0)) return null; } return dungSai('Phép chia đặt tính dưới đây đúng hay sai?', H.chiaDoc(x.a, x.b, o), la); }; }
    function dien(c, o) { return c.replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
    function hai2() { return mau(NG, 2); }
    /** Thước có vạch mi-li-mét, đoạn thẳng từ vạch a đến vạch b (tính bằng mm) */
    function thuocMm(a, b, ten, n) { n = n || 8; var k = 27 / 8 * 8 / n * .98, X = function (t) { return 16 + t * k; }, s = net(X(a), 24, X(b), 24, { day: 4, mau: '#dc2626' }) + net(X(a), 17, X(a), 44, { day: 1.4, dut: '3 3', mau: '#64748b' }) + net(X(b), 17, X(b), 44, { day: 1.4, dut: '3 3', mau: '#64748b' }) + (ten ? chu(X(a), 13, ten[0], { co: 15 }) + chu(X(b), 13, ten[1], { co: 15 }) : ''); s += chn(6, 44, n * 10 * k + 20, 36, { nen: '#ffe27a', bo: 4 }); for (var i = 0; i <= n * 10; i++) s += net(X(i), 44, X(i), i % 10 === 0 ? 58 : i % 5 === 0 ? 54 : 50, { day: i % 10 ? .9 : 1.6, mau: '#7a5b00' }) + (i % 10 === 0 ? chu(X(i), 73, i / 10, { co: 13, mau: '#7a5b00' }) : ''); return svg(n * 10 * k + 32, 84, s, 420); }
    /** Tính có đơn vị đo kèm theo */
    function tinhDV(dv, lon) { return function () { var k = nn(0, 3), a, b, v, d; if (k === 0) { a = nn(12, lon); b = nn(12, lon); v = a + b; d = '+'; } else if (k === 1) { a = nn(40, lon * 2); b = nn(12, a - 5); v = a - b; d = '−'; } else if (k === 2) { a = nn(11, 24); b = nn(2, 4); v = a * b; d = '×'; } else { b = nn(2, 9); v = nn(3, 12); a = b * v; d = ':'; } if (v > 1000 || !nhoVua(1)({ a: k < 2 ? a : 0, b: k < 2 ? b : 0, d: d })) return null; return cau('Tính: ' + a + ' ' + dv + ' ' + d + ' ' + b + (k < 2 ? ' ' + dv : '') + ' = ?', '', v, V(S, { donvi: dv, them: [v + 10, v - 10, k < 2 ? Math.abs(a - b) : a + b, k === 0 ? v + 100 : v + 1] })); }; }
    function doiDV(ds) { return function () { var c = lay(ds)(); return cau(c[0], '', c[1], V(S, { donvi: c[2], them: c[3], nho: 1 })); }; }
    /** Mũi tên có đơn vị: gấp, giảm, nhân, chia */
    function muiTenDV(dv, chuG) { return function () { var k1 = nn(2, 5), k2 = nn(2, 5), v = nn(3, 12), a = v * k1, b, p1, p2, m; if (co()) { m = v; p1 = chuG ? 'giảm ' + k1 + ' lần' : ': ' + k1; b = m * k2; p2 = chuG ? 'gấp ' + k2 + ' lần' : '× ' + k2; } else { m = a * k2; if (m > 200) return null; p1 = chuG ? 'gấp ' + k2 + ' lần' : '× ' + k2; b = m / k1; p2 = chuG ? 'giảm ' + k1 + ' lần' : ': ' + k1; } return cau('Tính theo mũi tên. Số đo ở ô có dấu ? là:', H.muiTen(a + ' ' + dv, [p1, p2], ['', '?']), b, V(S, { donvi: dv, nho: 1, them: [m, b + 1, b + k2, b - 1] })); }; }
    function soSanhDV(ds) { return function () { var x = lay(ds)(); return T.dienDau(x[0], x[1], x[2], x[3]); }; }
    /** Chọn số đo thích hợp: ds = [[tên, đúng, sai, sai, (sai)]] */
    function phuHop(ds, de) { return function () { var c = lay(ds); return cau((de || '{} khoảng:').replace('{}', c[0]), '', c[1], c.slice(2)); }; }
    function thuanTien(nhanD) { return function () { if (nhanD) { var a = nn(3, 9), p = lay([[2, 5], [5, 2], [4, 5], [2, 50]]); return cau('Tính bằng cách thuận tiện: ' + a + ' × ' + p[0] + ' × ' + p[1] + ' = ?', '', a * p[0] * p[1], V(S, { them: [a * p[0], a * p[0] * p[1] + a * 10, a * (p[0] + p[1]), a * p[0] * p[1] - 10] })); } var x = nn(12, 88), t = lay([100, 100, 200]), c = nn(15, 180), k = nn(0, 1), b = t - x; return cau('Tính bằng cách thuận tiện: ' + (k ? c + ' + ' + x + ' + ' + b : x + ' + ' + b + ' + ' + c) + ' = ?', '', c + t, V(S, { them: [c + t + 10, c + t - 10, c + t + 100, c + b] })); }; }
    var TH = ['', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn'];
    /** Bảng hàng nghìn, trăm, chục, đơn vị có một ô trống */
    function bangHang(f, ten) { return function () { var a = f(), n = f(), s = String(n), k = nn(0, s.length - 1), h = co(.35), t = ten.concat(['Viết số']), r1 = String(a).split('').concat([so(a)]), r2 = s.split('').map(function (c, i) { return !h && i === k ? '?' : c; }).concat([h ? '?' : so(n)]); return cau((h ? 'Số' : 'Chữ số') + ' thích hợp ở ô có dấu ? là:', bang([t, r1, r2], 'hang', 1), h ? n : +s[k], h ? V(S, { them: T.nhamSo(n) }) : { nho: 0, lon: 9 }); }; }
    /** Bảng số liệu có tên: hỏi lớn nhất, bé nhất */
    function bangTen(dau0, ten, f, hoiL, hoiB, dv) { return function () { var t = mau(ten, 4), d = [], z = 0; while (d.length < 4 && z++ < 90) { var x = f(); if (d.indexOf(x) < 0) d.push(x); } return T.bangCucTri(dau0, t, d, function (l) { return l ? hoiL : hoiB; }, dv); }; }
    /** Hai số gần nhau để so sánh */
    function ss2(f) { return function () { var a = f(), s = String(a).split('').map(Number), i = nn(0, s.length - 1), b; if (co(.15)) b = a; else if (co(.15)) b = Math.floor(a / 10); else { s[i] = (s[i] + nn(1, 9)) % 10; if (!s[0]) s[0] = 1; b = +s.join(''); } return [a, b]; }; }
    function dungSaiSS(f) { return function () { var p = ss2(f)(), d = lay(['>', '<']), la = T.dau(p[0], p[1]) === d; return dungSai('Phép so sánh dưới đây đúng hay sai?', PTN(so(p[0]) + ' ' + d + ' ' + so(p[1])), la); }; }
    /** Chữ số thích hợp để phép so sánh đúng */
    function chuSoSS(f) { return function () { var a = f(), s = String(a), i = nn(1, s.length - 1), d = +s[i], l = co(); if (l ? d > 8 : d < 1) return null; var ds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ok = ds.filter(function (x) { return l ? x > d : x < d; }), ko = ds.filter(function (x) { return l ? x <= d : x >= d; }); if (!ok.length || ko.length < 3) return null; var duoi = +s.slice(i + 1) || 0, t2 = s.slice(i + 1).split('').map(function (c) { return c; }).join(''); return cau('Chữ số nào thay vào dấu ? để có phép so sánh đúng?', PTN((s.slice(0, i) + '?' + t2).replace(/([\d?])(?=([\d?]{3})+$)/g, s.length > 3 ? '$1\u00a0' : '$1') + (l ? ' > ' : ' < ') + so(a)), lay(ok), mau(ko, 3)); }; }
    /** Làm tròn số n đến hàng 10^k */
    function lt(n, k) { var m = Math.pow(10, k); return Math.floor(n / m + .5) * m; }
    function lamTron(f, ks) { return function () { var n = f(), k = lay(ks), m = Math.pow(10, k), d = lt(n, k); if (n === d) return null; return cau('Làm tròn số ' + so(n) + ' đến hàng ' + TH[k] + ' thì được số nào?', '', d, V(S, { them: [d > n ? d - m : d + m, lt(n, k === ks[0] ? ks[ks.length - 1] : ks[0]), d + 2 * m, n - n % 10] })); }; }
    function hangNao(f, ks) { return function () { var n = f(), k = lay(ks), d = lt(n, k), hs = ks.length > 2 ? ks : [1, 2, 3].concat(ks).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(); if (d === n || hs.some(function (z) { return z !== k && lt(n, z) === d; })) return null; return cau('Số ' + so(n) + ' được làm tròn thành ' + so(d) + '. Số đó đã được làm tròn đến hàng nào?', '', 'Hàng ' + TH[k], hs.map(function (z) { return 'Hàng ' + TH[z]; }), { giu: 1 }); }; }
    function aiTron(f, ks) { return function () { var n = f(), k = lay(ks), m = Math.pow(10, k), d = lt(n, k), n2 = hai2(), i = nn(0, 1), s2 = d > n ? d - m : d + m; if (d === n) return null; var v = i ? [s2, d] : [d, s2]; return cau('Trang trại có ' + so(n) + ' con gà. Khi làm tròn số đó đến hàng ' + TH[k] + ', ai nói đúng?', loi([n2[0] + ': “Trang trại có khoảng ' + so(v[0]) + ' con gà”', n2[1] + ': “Trang trại có khoảng ' + so(v[1]) + ' con gà”']), n2[i], [n2[0], n2[1], 'Cả hai bạn', 'Không bạn nào'], { giu: 1 }); }; }
    function tronTia(f, ks) { return function () { var n = f(), k = lay(ks), m = Math.pow(10, k), a = Math.floor(n / m) * m, d = lt(n, k); n = a + nn(1, 9) * m / 10; d = lt(n, k); return cau('Số ' + so(n) + ' ở gần số tròn ' + TH[k] + ' nào hơn (nếu ở chính giữa thì làm tròn lên)?', H.tiaSo(a, a + m, m / 10, { trong: day(9, function (i) { return a + (i + 1) * m / 10; }), tren: (function () { var o = {}; o[n] = so(n); return o; })() }), d, [d, d === a ? a + m : a, a + m / 2]); }; }
    function tronNguoc(ks, lo, hi) { return function () { var k = lay(ks), m = Math.pow(10, k), d = nn(lo, hi) * m, l = co(), v = l ? d + m / 2 - 1 : d - m / 2; return cau('Số ' + (l ? 'lớn' : 'bé') + ' nhất khi làm tròn đến hàng ' + TH[k] + ' thì được ' + so(d) + ' là:', '', v, V(S, { them: [l ? d + m / 2 : d - m / 2 - 1, l ? d + m - 1 : d - m + 1, d, l ? v - 1 : v + 1] })); }; }
    function tronVe(ks, lo, hi) { return function () { var k = lay(ks), m = Math.pow(10, k), d = nn(lo, hi) * m, ok = d + nn(-Math.floor(m / 2), Math.ceil(m / 2) - 1), ko = [d + m / 2 + nn(0, m / 3 | 0), d - m / 2 - nn(1, m / 3 | 0) - 0, d + m - 1, d - m + 1]; if (ok === d) return null; return cau('Số nào khi làm tròn đến hàng ' + TH[k] + ' thì được ' + so(d) + '?', '', ok, ko); }; }
    /** Hình ngẫu nhiên gồm n ô vuông dính cạnh trên lưới r × c */
    function manhO(n, r, c) { var o = [[nn(0, r - 1), nn(0, c - 1)]], z = 0; while (o.length < n && z++ < 400) { var p = lay(o), d = lay([[0, 1], [1, 0], [0, -1], [-1, 0]]), q = [p[0] + d[0], p[1] + d[1]]; if (q[0] < 0 || q[1] < 0 || q[0] >= r || q[1] >= c || o.some(function (x) { return x[0] === q[0] && x[1] === q[1]; })) continue; o.push(q); } var a = mn(o.map(function (x) { return x[0]; })), b = mn(o.map(function (x) { return x[1]; })); return o.map(function (x) { return [x[0] - a, x[1] - b]; }); }
    function luoiHinhO(ds, a, r) { a = a || 21; var s = '', W = ds.map(function (d) { return mx(d.o.map(function (p) { return p[1]; })) + 1; }), rg = r || mx(ds.map(function (d) { return mx(d.o.map(function (p) { return p[0]; })) + 1; })), cot = tong(W) + ds.length + 1, i, x = 1; for (i = 0; i <= cot; i++) s += net(8 + i * a, 8, 8 + i * a, 8 + (rg + 2) * a, { mau: '#a9d4f0', day: 1 }); for (i = 0; i <= rg + 2; i++) s += net(8, 8 + i * a, 8 + cot * a, 8 + i * a, { mau: '#a9d4f0', day: 1 }); ds.forEach(function (d, j) { d.o.forEach(function (p) { s += chn(8 + (x + p[1]) * a, 8 + (p[0] + 1) * a, a, a, { nen: d.m || ['#ff9fb0', '#7cc8ff', '#ffd34d'][j % 3], bo: 0, day: 1.6 }); }); if (ds.length > 1) s += chu(8 + (x + W[j] / 2) * a, 8 + (rg + 2) * a + 20, 'ABCDEFGH'[j], { co: 16 }); x += W[j] + 1; }); return svg(16 + cot * a, 16 + (rg + 2) * a + (ds.length > 1 ? 16 : 0), s, Math.min((16 + cot * a) * 1.35, 440)); }
    function saiCT(x) { return [x.v + 100, x.v - 100, x.v + 1000, x.v - 10, x.v + 10]; }
    function datTinhChia(f) { return function () { var x = f(); return cau('Kết quả của phép chia là:', H.chiaDoc(x.a, x.b, { dau: 1 }), x.v, V(S, { them: [x.v + 1, x.v - 1, x.v + 10, x.v - 10, x.v + 100] })); }; }
    function cheThuong(f) { return function () { var x = f(); return cau('Thương trong phép chia đặt tính là:', H.chiaDoc(x.a, x.b, { an: 'q' }), x.v, V(S, { them: [x.v + 1, x.v - 1, x.v + 10, x.v - 10] })); }; }
    /** Bảng phép chia có dư: số bị chia, số chia, thương, số dư */
    function bangChiaDu(f) { return function () { var x = f(), y = f(), k = nn(2, 3); return cau('Số thích hợp ở ô có dấu ? là:', bang([['Phép chia', 'Số bị chia', 'Số chia', 'Thương', 'Số dư'], [x.t, so(x.a), x.b, so(x.q), x.r], [y.t, so(y.a), y.b, k === 2 ? '?' : so(y.q), k === 3 ? '?' : y.r]], 'hang', 1), k === 2 ? y.q : y.r, V(S, { them: k === 2 ? [y.q + 1, y.q - 1, y.q + 10] : [y.r + 1, y.r - 1, y.b] })); }; }
    function thanhPhanNC(fn, fc) { return function () { var k = nn(0, 2), x = k === 0 ? fn() : fc(); if (k === 0) return cau('Tìm thừa số chưa biết:', PTN('? × ' + x.b + ' = ' + so(x.v)), x.a, V(S, { them: [x.a + 1, x.a - 1, x.a + 10, x.v - x.b] })); return cau('Tìm số bị chia:', PTN('? : ' + x.b + ' = ' + so(x.v)), x.a, V(S, { them: [x.a + x.b, x.a - 10, x.a + 100, x.v + x.b] })); }; }
    function chuSoNhan(f) { return function () { var x = f(), k = nn(0, 2), a = String(x.a), v = String(x.v), i, d; if (k < 2) { i = nn(0, a.length - 1); d = +a[i]; a = a.slice(0, i) + '?' + a.slice(i + 1); } else { i = nn(0, v.length - 1); d = +v[i]; v = v.slice(0, i) + '?' + v.slice(i + 1); } return cau('Chữ số còn thiếu trong phép tính là:', H.cot(a, '×', x.b, v), d, { nho: 0, lon: 9 }); }; }
    /** Bài toán nhiều hơn / ít hơn: nói cả hai bước nếu hai = 1 */
    function hon2(ds, f, dv, hai_) { return function () { var c = lay(ds), l = co(), x = f(l), a = x[0], d = x[1], b = l ? a + d : a - d; if (b < 1 || !nhoVua(2)({ a: a, b: d, d: l ? '+' : '−' })) return null; var de = c[0].replace('{a}', so(a)) + ' ' + c[1].replace('{h}', l ? 'nhiều' : 'ít').replace('{d}', so(d)) + ' ' + (hai_ ? c[3] : c[2]); return cau(de, '', hai_ ? a + b : b, V(S, { donvi: dv, them: hai_ ? [b, a + d, a + b + 100, a + b - 100] : [l ? a - d : a + d, b + 100, b - 100, b + 1000] })); }; }
    function gio(g, p) { g = (g + 11) % 12 + 1; return g + ' giờ' + (p ? ' ' + p + ' phút' : ''); }
    function gioP(t) { return gio(Math.floor(t / 60), t % 60); }
    /** Hai đồng hồ bắt đầu – kết thúc, có mũi tên */
    function haiDongHo(t1, t2, n1, n2) { return svg(262, 128, T.matDongHo(54, 54, 50, Math.floor(t1 / 60), t1 % 60) + mten(112, 54, 150, 54) + T.matDongHo(208, 54, 50, Math.floor(t2 / 60), t2 % 60) + chu(54, 122, n1 || 'Bắt đầu', { co: 14.5 }) + chu(208, 122, n2 || 'Kết thúc', { co: 14.5 }), 350); }
    function dongTien(x) { return so(x) + ' đồng'; }
    var MB = { xanh: '#2563eb', do: '#e8344e', vang: '#facc15', trang: '#ffffff', tim: '#8b5cf6', la: '#22c55e' }, TB = { xanh: 'xanh', do: 'đỏ', vang: 'vàng', trang: 'trắng', tim: 'tím', la: 'xanh lá' }, TU = ['chắc chắn', 'có thể', 'không thể'];
    /** Vạch kiểm đếm: cứ 5 vật thành một nhóm có gạch chéo */
    function vach(n, x, y) { var s = ''; for (var i = 0; i < n; i++) { var g = Math.floor(i / 5), k = i % 5, a = x + g * 40; s += k < 4 ? net(a + k * 7, y, a + k * 7, y + 22, { day: 2.4, mau: '#dc2626' }) : net(a - 4, y + 19, a + 25, y + 3, { day: 2.4, mau: '#dc2626' }); } return s; }
    function bangVach(ten, d) { var s = chn(4, 4, 300, ten.length * 38 + 6, { nen: '#fffdf2', mau: '#d97706', bo: 8, day: 1.8 }); ten.forEach(function (t, i) { s += chu(14, 32 + i * 38, t + ':', { co: 15, neo: 'start' }) + vach(d[i], 118, 15 + i * 38); if (i) s += net(12, 7 + i * 38, 296, 7 + i * 38, { day: .9, mau: '#fcd34d' }); }); return svg(308, ten.length * 38 + 16, s, 400); }
    function hopBi(ds) { return H.hopBong([tron(ds)]); }
    function nhieuIt(s, l) { return s.replace('{}', l ? 'nhiều' : 'ít'); }
    /* ---------- phân số ---------- */
    function ucln(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
    function bcnn(a, b) { return a / ucln(a, b) * b; }
    function rg(a, b) { var g = ucln(a, b) || 1; return [a / g, b / g]; }
    /** Viết phân số đã rút gọn (mẫu 1 thì viết số tự nhiên) */
    function Pr(a, b) { var r = rg(a, b); return r[1] === 1 ? so(r[0]) : ps(r[0], r[1]); }
    /** Câu có đáp án là phân số: d = [tử, mẫu], ds = các đáp án sai; các phương án khác nhau về giá trị. o.tho: giữ nguyên, không rút gọn */
    function cauPS(de, than, d, ds, o) {
      o = o || {}; var viet = function (p) { return (o.tho ? ps(p[0], p[1]) : Pr(p[0], p[1])) + (o.dv ? ' ' + o.dv : ''); }, ra = [d], z = 0, thu = function (x) { if (ra.length < 4 && x[0] >= (o.khong ? 0 : 1) && x[1] > 0 && Number.isInteger(x[0]) && Number.isInteger(x[1]) && ra.every(function (y) { return x[0] * y[1] !== y[0] * x[1]; })) ra.push(x); };
      tron(ds).forEach(thu); while (ra.length < 4 && z++ < 90) thu([d[0] + nn(-3, 4), Math.max(2, d[1] + nn(-2, 3))]);
      return cau(de, than, viet(d), ra.slice(1).map(viet), o.o);
    }
    /** Phân số tối giản ngẫu nhiên bé hơn 1 (hoặc bất kì) với mẫu trong [a, b] */
    function psNgau(a, b, lonHon1) { var m, t; do { m = nn(a, b); t = nn(1, lonHon1 ? m * 2 : m - 1); } while (ucln(t, m) > 1 || t === m); return [t, m]; }
    function hangLop(h) { return ['đơn vị', 'nghìn', 'triệu'][Math.floor(h / 3)]; }

    /* ---------- dùng cho lớp 4, lớp 5: góc, đổi đơn vị, tổng – hiệu, hình có toạ độ, phân số ---------- */
    var LG = ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'];
    function saiCT(x) { return [x.v + 100, x.v - 100, x.v + 1000, x.v - 1000, x.v - 10, x.v + 10]; }
    function nham(f) { return function () { var x = f(), b = Math.pow(10, Math.max(0, String(x.v).replace(/[1-9]\d*?(?=0*$)/, '1').length - 1)); return cau('Tính nhẩm: ' + x.t + ' = ?', '', x.v, V(S, { them: [x.v + b, x.v - b, x.v * 10, x.v / 10, x.v + 2 * b].filter(function (z) { return z > 0 && Number.isInteger(z); }) })); }; }
    /** Bài toán có nhiều mẫu câu: ds = [hàm trả [đề, đáp án, đơn vị, [sai…], hình?]] */
    function bai(ds) { return function () { var x = lay(ds)(); return x ? cau(x[0], x[4] || '', x[1], V(S, { donvi: x[2], them: x[3] })) : null; }; }
    function do_(g) { return g + '°'; }
    function saiDo(g) { return [g + 10, g - 10, 180 - g, g + 5, g + 20].filter(function (x) { return x > 0 && x <= 180 && x !== g; }).map(do_); }
    function tenG() { return lay(['AOB', 'MPN', 'CED', 'GHK', 'XEY', 'PIQ']); }
    function loaiG(g) { return g < 90 ? 'Góc nhọn' : g === 90 ? 'Góc vuông' : g < 180 ? 'Góc tù' : 'Góc bẹt'; }
    function gocKim(h) { var g = (h % 12) * 30; return g > 180 ? 360 - g : g; }
    /** Vạch cung và số đo ghi trong góc */
    function cung(g) { return function (x, y, g1, g2) { var r = 18, s = '', m = (g1 + g2) / 2, k = g < 50 ? 52 : g < 80 ? 40 : 34; if (g === 90) { var u = [Math.cos(g1) * 13, -Math.sin(g1) * 13], v = [Math.cos(g2) * 13, -Math.sin(g2) * 13]; s = dg([[x + u[0], y + u[1]], [x + u[0] + v[0], y + u[1] + v[1]], [x + v[0], y + v[1]]], { mo: 1, day: 1.8, mau: '#dc2626' }); } else s = '<path d="M' + T.f1(x + Math.cos(g1) * r) + ' ' + T.f1(y - Math.sin(g1) * r) + 'A' + r + ' ' + r + ' 0 0 0 ' + T.f1(x + Math.cos(g2) * r) + ' ' + T.f1(y - Math.sin(g2) * r) + '" fill="none" stroke="#dc2626" stroke-width="1.8"/>'; return s + '<text x="' + T.f1(x + Math.cos(m) * k) + '" y="' + T.f1(y - Math.sin(m) * k + 4.5) + '" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="13" font-weight="800" fill="#b91c1c" stroke="#fff" stroke-width="3" paint-order="stroke">' + do_(g) + '</text>'; }; }
    function gocDo(a, g, t) { return H.goc([{ a: a, g: g, ten: t, them: cung(g) }]); }
    function soKhoN(k) { return function () { var n = nn(Math.pow(10, k - 1), Math.pow(10, k) - 1), s = String(n).split(''), z = nn(0, 3); if (z) for (var i = 0; i < z; i++) s[nn(1, k - 1)] = '0'; if (co(.4)) s[k - 1] = lay(['1', '4', '5']); return +s.join(''); }; }
    /** Đổi đơn vị: ds = [[từ, đến, số lần, thấp nhất, cao nhất]] (từ > đến gấp số lần); chiều ngẫu nhiên */
    function doiBang(ds, motChieu) { return function () { var d = lay(ds), a = nn(d[3], d[4]), k = d[2], xuoi = motChieu || co(.6), v = xuoi ? a * k : a, x = xuoi ? a : a * k; return cau('Số thích hợp thay vào dấu ? là:', PTN(so(x) + ' ' + d[xuoi ? 0 : 1] + ' = ? ' + d[xuoi ? 1 : 0]), v, V(S, { nho: 1, them: [v * 10, v / 10, v * 100, v / 100, v + k].filter(function (z) { return Number.isInteger(z) && z > 0; }) })); }; }
    /** a (đơn vị lớn) b (đơn vị nhỏ) = ? đơn vị nhỏ, hoặc ngược lại */
    function doiGhep(ds) { return function () { var d = lay(ds), a = nn(1, d[3]), b = nn(1, Math.min(d[4] || d[2] - 1, d[2] - 1)), k = d[2], v = a * k + b; return cau('Số thích hợp thay vào dấu ? là:', PTN(so(a) + ' ' + d[0] + ' ' + so(b) + ' ' + d[1] + ' = ? ' + d[1]), v, V(S, { them: [+('' + a + b), a * k * 10 + b, a * k + b * 10, a + b, a * (k / 10) + b].filter(function (z) { return z !== v && Number.isInteger(z); }) })); }; }
    function tachGhep(ds) { return function () { var d = lay(ds), a = nn(1, d[3]), b = nn(1, Math.min(d[4] || d[2] - 1, d[2] - 1)), k = d[2], v = a * k + b, t = function (x, y) { return so(x) + ' ' + d[0] + ' ' + so(y) + ' ' + d[1]; }; return cau(so(v) + ' ' + d[1] + ' bằng:', '', t(a, b), [t(b, a), t(a, b * 10), t(a + 1, b), t(a * 10, b), t(Math.floor(v / (k * 10)) || a + 2, v % (k * 10) === b ? b + 1 : b)]); }; }
    function tinhDV4(ds) { return function () { var d = lay(ds), k = nn(0, 3), a, b, v, p; if (k === 0) { a = nn(12, d[1]); b = nn(12, d[1]); v = a + b; p = '+'; } else if (k === 1) { a = nn(40, d[1] * 2); b = nn(12, a - 5); v = a - b; p = '−'; } else if (k === 2) { a = nn(12, 90); b = nn(2, 9); v = a * b; p = '×'; } else { b = nn(2, 9); v = nn(12, 90); a = b * v; p = ':'; } return cau('Tính: ' + so(a) + ' ' + d[0] + ' ' + p + ' ' + so(b) + (k < 2 ? ' ' + d[0] : '') + ' = ?', '', v, V(S, { donvi: d[0], them: [v + 10, v - 10, k < 2 ? Math.abs(a - b) || v + 1 : a + b, v + 1] })); }; }
    function ssDV(ds) { return function () { var d = lay(ds), a = nn(1, 9), b = nn(1, Math.min(99, d[2] - 1)), v = a * d[2] + b, w = lay([v, v, v + d[2] / 10, +('' + a + b), v - 1]); return T.dienDau(so(a) + ' ' + d[0] + ' ' + b + ' ' + d[1], so(w) + ' ' + d[1], v, w); }; }
    /** Mặt đồng hồ có kim giây */
    function dhGiay(h, m, s) { var g = s * Math.PI / 30; return svg(136, 136, T.matDongHo(68, 68, 62, h, m) + net(68 - Math.sin(g) * 12, 68 + Math.cos(g) * 12, 68 + Math.sin(g) * 50, 68 - Math.cos(g) * 50, { day: 1.8, mau: '#15803d' }) + tr(68, 68, 3.4, { nen: '#15803d', day: 0 }), 186); }
    function nho3(x) { return nhoVua(3)(x); }
    /** Đường đi của cào cào: các đốt tre ghi số, cộng các số trên đường nhảy */
    function sd25(x, l, dv, t1, t2) { return H.soDo([[t1 || 'Số bé', x.b, l === 0 ? '?' : ''], [t2 || 'Số lớn', x.a, l === 1 ? '?' : '']], { hon: so(x.h) + (dv ? ' ' + dv : ''), ca: so(x.t) + (dv ? ' ' + dv : '') }); }
    function tongHieu(lo, hi) { var b = nn(lo, hi), a = b + nn(2, Math.max(3, Math.round(lo * .8))); return { a: a, b: b, t: a + b, h: a - b }; }
    function saiTH(x, lon) { return lon ? [x.b, x.t - x.h, Math.floor(x.t / 2), x.a + 1, x.a + x.h] : [x.a, x.t - x.h, Math.floor(x.t / 2), x.b + 1, Math.abs(x.b - x.h)]; }
    var DG4 = { cn: [[0, 0], [5, 0], [5, 3], [0, 3]], hv: [[0, 0], [3.4, 0], [3.4, 3.4], [0, 3.4]], thangV: [[0, 0], [3, 0], [5, 3], [0, 3]], thang: [[1, 0], [4, 0], [5.4, 3], [0, 3]], bh: [[1.4, 0], [5.6, 0], [4.2, 3], [0, 3]], thoi: [[2.6, 0], [5.2, 1.8], [2.6, 3.6], [0, 1.8]], tgV: [[0, 0], [4.4, 3.2], [0, 3.2]], tg: [[2, 0], [5, 3.2], [0, 3.2]], ngu: [[0, 1.4], [2.2, 0], [4.4, 1.4], [4.4, 3.6], [0, 3.6]], tuG: [[0, 0.2], [4.2, 0], [5, 3.4], [1.2, 2.2]] },
    TENHINH4 = { cn: 'hình chữ nhật', hv: 'hình vuông', bh: 'hình bình hành', thoi: 'hình thoi', tgV: 'hình tam giác', tg: 'hình tam giác', thang: 'hình tứ giác', thangV: 'hình tứ giác', ngu: 'hình ngũ giác', tuG: 'hình tứ giác' };
    function vtc(P, e) { var a = P[e], b = P[(e + 1) % P.length]; return [b[0] - a[0], b[1] - a[1]]; }
    function laVuong(P, e, f) { var u = vtc(P, e), v = vtc(P, f); return Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-9; }
    function laSong(P, e, f) { var u = vtc(P, e), v = vtc(P, f); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-9; }
    function capCua(P, dk) { var o = []; for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) if (dk(P, i, j)) o.push([i, j]); return o; }
    function keNhau(P, i, j) { return j - i === 1 || (i === 0 && j === P.length - 1); }
    function xoayHinh(P) { var fx = co(), fy = co(), X = mx(P.map(function (p) { return p[0]; })), Y = mx(P.map(function (p) { return p[1]; })), Q = P.map(function (p) { return [fx ? X - p[0] : p[0], fy ? Y - p[1] : p[1]]; }); return Q; }
    function tenHinh4(n) { return lay(n === 3 ? ['ABC', 'MNP', 'DEG', 'HIK'] : n === 5 ? ['ABCDE', 'MNPQR', 'GHIKL'] : ['ABCD', 'MNPQ', 'EGHK', 'CDEG']); }
    function veHinh4(P, t, them) { return H.daGiac(P.map(function (p) { return [p[0] * 34, p[1] * 34]; }), t, null, { nen: lay(['#e0f2fe', '#fff3d6', '#e3f8e8', '#fde8ef']), px: 280, them: them }); }
    function canhT(t, e) { return t[e] + t[(e + 1) % t.length]; }
    function tenCap(t, c) { return canhT(t, c[0]) + ' và ' + canhT(t, c[1]); }
    /** Hỏi cặp cạnh có tính chất dk */
    function hoiCap(ds, dk, chu_, ke) { return function () { var P = xoayHinh(DG4[lay(ds)]), t = tenHinh4(P.length), ok = capCua(P, function (Q, i, j) { return dk(Q, i, j) && (!ke || keNhau(Q, i, j)); }), ko = capCua(P, function (Q, i, j) { return !dk(Q, i, j); }); if (!ok.length || ko.length < 2) return null; return cau('Trong hình dưới đây, cặp cạnh nào ' + chu_ + ' với nhau?', veHinh4(P, t), tenCap(t, lay(ok)), mau(ko, 3).map(function (c) { return tenCap(t, c); })); }; }
    function demCap(ds, dk, chu_, ke) { return function () { var P = xoayHinh(DG4[lay(ds)]), t = tenHinh4(P.length), n = capCua(P, function (Q, i, j) { return dk(Q, i, j) && (!ke || keNhau(Q, i, j)); }).length; return cau('Hình ' + t + ' dưới đây có mấy cặp cạnh ' + chu_ + ' với nhau?', veHinh4(P, t), n, [0, 1, 2, 3, 4].filter(function (x) { return x !== n; }).slice(0, 4)); }; }
    function hinhNho(k, x, y, a, m) { var P = DG4[k] ? xoayHinh(DG4[k]) : k, X = mx(P.map(function (p) { return p[0]; })), Y = mx(P.map(function (p) { return p[1]; })); return dg(P.map(function (p) { return [x + (p[0] - X / 2) * a, y + (p[1] - Y / 2) * a]; }), { nen: m, day: 2.6 }); }
    function baHinh(ds, a) { var s = ''; ds.forEach(function (k, i) { s += hinhNho(k, 60 + i * 120, 46, a || 19, ['#d3e8ff', '#ffe9a8', '#d5f5df', '#ffd6dc'][i]) + chu(60 + i * 120, 106, 'ABCD'[i], { co: 17 }); }); return svg(ds.length * 120, 112, s, ds.length * 120 * 1.28); }
    function hangHinh(ds, cot, a) { var s = '', b = 112; ds.forEach(function (k, i) { var x = b / 2 + (i % cot) * b, y = 42 + Math.floor(i / cot) * 104; s += hinhNho(k, x, y, a || 17, ['#d3e8ff', '#ffe9a8', '#d5f5df', '#ffd6dc', '#e7dcfb', '#ffd9b0'][i]) + chu(x, y + 54, 'ABCDEG'[i], { co: 17 }); }); return svg(cot * b, Math.ceil(ds.length / cot) * 104, s, cot * b * 1.3); }
    /** Chia cho số có hai chữ số, có dư: {a, b, q, r} */
    function chia2(lo, hi) { return function () { var b = nn(11, 78), q = nn(lo, hi), r = nn(1, b - 1); return { a: b * q + r, b: b, q: q, r: r, t: so(b * q + r) + ' : ' + b }; }; }
    function saiN(x) { return [x.v + 100, x.v - 100, x.v + 1000, x.v - 1000, x.v + 10, x.v * 10].filter(function (z) { return z > 0; }); }
    var psNho = function () { return psNgau(2, 9); };
    function dMau(m) { return m === 4 ? 'tư' : doc(m); }
    function docPS(t, m) { return doc(t) + ' phần ' + dMau(m); }
    function hHinh(n) { return n <= 4 ? lay(['tron', 'cn', 'luoi']) : n === 5 ? lay(['tron', 'cn']) : n === 7 ? 'cn' : n <= 8 ? lay(['tron', 'luoi', 'cn']) : 'luoi'; }
    function cotLuoi(n) { return { 4: 2, 6: 3, 8: 4, 9: 3, 10: 5, 12: 4, 15: 5, 16: 4 }[n] || Math.ceil(Math.sqrt(n)); }
    /** Một hình đã tô t phần trong n phần; lien = 1 thì tô liền nhau */
    function hPS(t, n, l, m, lien) { l = l || hHinh(n); var to = lien ? day(t, function (i) { return i; }) : mau(day(n, function (i) { return i; }), t).sort(function (a, b) { return a - b; }); return { l: l, n: n, to: to, m: m || lay(['#7cc8ff', '#ff9fb2', '#8ee0a8', '#ffd34d', '#c4a1f5']), c: cotLuoi(n) }; }
    function hinh1(t, n, l) { return H.phan([hPS(t, n, l)]); }
    function capPS(ds) { return ds.map(function (x) { return ps(x[0], x[1]); }); }
    /** Phân số trong SVG */
    function psS(x, y, a, b, co, mau_) { var r = Math.max(String(a).length, String(b).length) * co * .32 + 3; return chu(x, y - 3, a, { co: co, mau: mau_ }) + net(x - r, y + 1, x + r, y + 1, { day: 1.7, mau: mau_ || '#0c4a6e' }) + chu(x, y + co + 1, b, { co: co, mau: mau_ }); }
    /** Tia số chia n phần từ 0 đến k; hoi: vị trí dấu ? */
    function tiaPS(n, k, hoi) { var W = 330, d = (W - 46) / (n * k), s = mten(6, 34, W - 2, 34, { day: 2.4, dau: 10 }); for (var i = 0; i <= n * k; i++) { var x = 18 + i * d; s += net(x, 27, x, 41, { day: i % n ? 1.8 : 2.8 }) + (i % n === 0 ? chu(x, 62, i / n, { co: 16 }) : ''); if (i === hoi) s += mten(x, 2, x, 23, { mau: '#dc2626', day: 2.4, dau: 8 }) + chn(x - 11, 48, 22, 21, { nen: '#fff3bf', mau: '#d97706', bo: 5, day: 1.6 }) + chu(x, 64, '?', { co: 16, mau: '#dc2626' }); } return svg(W, 74, s, 440); }
    /** Băng giấy: mỗi dòng [số phần, số phần tô] cùng chiều dài */
    function bangGiay(ds) { var s = '', W = 250; ds.forEach(function (d, i) { for (var k = 0; k < d[0]; k++) s += chn(8 + k * W / d[0], 8 + i * 44, W / d[0], 30, { nen: k < d[1] ? ['#7cc8ff', '#ffd34d', '#8ee0a8'][i] : '#fff', bo: 0, day: 1.8 }); if (d[2]) s += psS(280, 21 + i * 44, d[2][0], d[2][1], 13.5, d[2].indexOf('?') >= 0 ? '#dc2626' : undefined); }); return svg(302, ds.length * 44 + 4, s, 400); }
    /** Hai phân số quy đồng được theo lớp 4: mẫu này chia hết cho mẫu kia */
    function capChia(kMax) { var m = nn(2, 9), k = nn(2, kMax || 5), n = m * k; while (n > 60) { k--; n = m * k; } var a, b; do { a = nn(1, m - 1); } while (ucln(a, m) > 1); do { b = nn(1, n - 1); } while (ucln(b, n) > 1); return { a: a, m: m, k: k, b: b, n: n }; }
    function dauPS(a, b, c, d) { return T.dau(a * d, c * b); }
    function hoiDau(a, b, c, d) { return T.dienDau(ps(a, b), ps(c, d), a * d, c * b); }
    /** Kết quả phân số đã rút gọn và các lỗi hay gặp. a/b phép c/d */
    function saiCong(a, b, c, d, tru) { return tru ? [[a - c > 0 ? a - c : a + c, Math.abs(b - d) || b], [a, b], [a * d + c * b, b * d], [Math.abs(a - c) || 1, Math.max(b, d)]] : [[a + c, b + d], [a + c, b * d], [a + c, Math.max(b, d)], [a * c, b * d]]; }
    function xau(x) { return x[0] > 0 && x[1] > 1; }
    function tinhPS(a, b, c, d, p) { return p === '+' ? [a * d + c * b, b * d] : p === '−' ? [a * d - c * b, b * d] : p === '×' ? [a * c, b * d] : [a * d, b * c]; }
    function hoiTinh(a, b, c, d, p, o) { var k = tinhPS(a, b, c, d, p), s = p === '+' || p === '−' ? saiCong(a, b, c, d, p === '−') : p === '×' ? [[a * d, b * c], [a + c, b + d], [a * c, b], [a * c, b + d]] : [[a * c, b * d], [b * c, a * d], [a * d, b], [a, b * c]]; return cauPS((o && o.de) || 'Kết quả của phép tính là:', K('<div class="pheptinh nho">' + (b === 1 ? a : ps(a, b)) + ' ' + p + ' ' + (d === 1 ? c : ps(c, d)) + ' = <span class="an">?</span></div>'), k, s.filter(xau)); }
    function cungM(tru) { var m = nn(5, 17), a = nn(1, m - 1), b = nn(1, m - 1); if (tru) { a = nn(2, m + 4); b = nn(1, a - 1); } return [a, m, b, m]; }
    function khacM(tru, kMax) { var c = capChia(kMax || 4), l = c.a * c.k > c.b; if (tru) { if (c.a * c.k === c.b) return null; return l ? [c.a, c.m, c.b, c.n] : [c.b, c.n, c.a, c.m]; } return co() ? [c.a, c.m, c.b, c.n] : [c.b, c.n, c.a, c.m]; }
    /** Dãy mũi tên với phân số: ds = [chữ trong ô], ph = [phép trên mũi tên] ({p, a, b}) */
    function muiPS(o, ph) { var s = '', b = 128; o.forEach(function (x, i) { var X = 6 + i * b; s += chn(X, 22, 46, 46, { nen: x === '?' ? '#fff3bf' : '#e0f2fe', bo: 9, mau: '#0284c7' }) + (x === '?' ? chu(X + 23, 52, '?', { co: 21, mau: '#dc2626' }) : x ? (Array.isArray(x) ? psS(X + 23, 43, x[0], x[1], 16) : chu(X + 23, 51, x, { co: 18 })) : ''); if (ph[i]) { s += mten(X + 50, 45, X + b - 4, 45, { mau: '#0284c7', day: 2.4, dau: 9 }) + chu(X + 72, 28, ph[i].p, { co: 17, mau: '#b45309' }) + (ph[i].b === 1 ? chu(X + 96, 28, ph[i].a, { co: 17, mau: '#b45309' }) : psS(X + 96, 23, ph[i].a, ph[i].b, 13.5, '#b45309')); } }); return svg(6 + (o.length - 1) * b + 52, 76, s, 440); }
    /** Bài toán lời văn với phân số: ds = [hàm (P) trả [đề, [tử, mẫu], đơn vị, sai]] */
    function LVPS(ds) { return function () { var x = lay(ds)(); return x ? cauPS(x[0], x[4] || '', x[1], x[3].filter(xau), { dv: x[2] }) : null; }; }
    function dvps(a, b, dv) { return ps(a, b) + (dv ? ' ' + dv : ''); }
    return { LG: LG, saiCT: saiCT, nham: nham, bai: bai, do_: do_, saiDo: saiDo, tenG: tenG, loaiG: loaiG, gocKim: gocKim, cung: cung, gocDo: gocDo, soKhoN: soKhoN, doiBang: doiBang, doiGhep: doiGhep, tachGhep: tachGhep, tinhDV4: tinhDV4, ssDV: ssDV, dhGiay: dhGiay, nho3: nho3, sd25: sd25, tongHieu: tongHieu, saiTH: saiTH, DG4: DG4, TENHINH4: TENHINH4, vtc: vtc, laVuong: laVuong, laSong: laSong, capCua: capCua, keNhau: keNhau, xoayHinh: xoayHinh, tenHinh4: tenHinh4, veHinh4: veHinh4, canhT: canhT, tenCap: tenCap, hoiCap: hoiCap, demCap: demCap, hinhNho: hinhNho, baHinh: baHinh, hangHinh: hangHinh, chia2: chia2, saiN: saiN, psNho: psNho, dMau: dMau, docPS: docPS, hHinh: hHinh, cotLuoi: cotLuoi, hPS: hPS, hinh1: hinh1, capPS: capPS, psS: psS, tiaPS: tiaPS, bangGiay: bangGiay, capChia: capChia, dauPS: dauPS, hoiDau: hoiDau, saiCong: saiCong, xau: xau, tinhPS: tinhPS, hoiTinh: hoiTinh, cungM: cungM, khacM: khacM, muiPS: muiPS, LVPS: LVPS, dvps: dvps, ucln: ucln, bcnn: bcnn, rg: rg, Pr: Pr, cauPS: cauPS, psNgau: psNgau, hangLop: hangLop, loi: loi, vatNao: vatNao, noiHoa: noiHoa, hoaSo: hoaSo, thangDiem: thangDiem, thuocDiem: thuocDiem, soGocVuong: soGocVuong, lat: lat, cacDaGiac: cacDaGiac, docSo: docSo, vietSo: vietSo, gomHang: gomHang, tongHang: tongHang, chuSoHang: chuSoHang, lienKe: lienKe, lienTiep: lienTiep, daySo: daySo, xepThuTu: xepThuTu, lonBe: lonBe, lapSo: lapSo, suyLuanCan: suyLuanCan, chiaDu: chiaDu, kqDu: kqDu, hoiChiaDu: hoiChiaDu, hoiSoDu: hoiSoDu, timDu: timDu, chiaCotDS: chiaCotDS, dien: dien, hai2: hai2, thuocMm: thuocMm, tinhDV: tinhDV, doiDV: doiDV, muiTenDV: muiTenDV, soSanhDV: soSanhDV, phuHop: phuHop, thuanTien: thuanTien, bangHang: bangHang, bangTen: bangTen, ss2: ss2, dungSaiSS: dungSaiSS, chuSoSS: chuSoSS, lt: lt, lamTron: lamTron, hangNao: hangNao, aiTron: aiTron, tronTia: tronTia, tronNguoc: tronNguoc, tronVe: tronVe, manhO: manhO, luoiHinhO: luoiHinhO, saiCT: saiCT, datTinhChia: datTinhChia, cheThuong: cheThuong, bangChiaDu: bangChiaDu, thanhPhanNC: thanhPhanNC, chuSoNhan: chuSoNhan, hon2: hon2, gio: gio, gioP: gioP, haiDongHo: haiDongHo, dongTien: dongTien, vach: vach, bangVach: bangVach, hopBi: hopBi, nhieuIt: nhieuIt, HANG: HANG, TH: TH, DAGIAC: DAGIAC, MB: MB, TB: TB, TU: TU, THU: THU, NGAY: NGAY, NG: NG, V: V, mx: mx, mn: mn };
  })();

  /* ===================== NỐI VÀO TRANG ===================== */
  var P = null, KHOA = 'toan_dang_da_gap_';
  /** Dùng lại một dạng đã khai ở bài khác */
  T.goi = function (lop, bai, ten) { return function () { var d = (T.kho[lop][bai] || []).filter(function (x) { return x.ten === ten; })[0]; if (!d) throw new Error('Không có dạng ' + lop + '/' + bai + '/' + ten); return d.fn(); }; };
  T.lop = function (n, khai) { var k = T.kho[n] = T.kho[n] || {}; khai(function (soBai, ds) { k[soBai] = (k[soBai] || []).concat(ds.map(function (d) { return { ten: d[0], muc: d[1], fn: d[2], ma: 'b' + soBai + '.' + d[0] }; })); }); };
  /** Câu hợp lệ: có đáp án trong phương án, phương án không trùng */
  T.hopLe = function (q) {
    if (!q || !q.de || !q.chon || q.chon.length < 2) return false;
    var c = q.chon.map(String); if (c.indexOf(String(q.dung)) < 0) return false;
    for (var i = 0; i < c.length; i++) if (c.indexOf(c[i]) !== i || /undefined|NaN|null/.test(c[i])) return false;
    return !/undefined|NaN|\bnull\b/.test(q.de + q.than);
  };
  function boc(d, duPhong) { return function () { for (var i = 0; i < 60; i++) { try { var q = d.fn(); if (T.hopLe(q)) return q; } catch (e) { if (T.baoLoi) T.baoLoi(d.ma, e); } } return duPhong ? duPhong() : null; }; }
  /** Dạng nâng cao cũ của trang hợp với đúng bài nào thì giữ ở bài đó (trước đây chia theo chủ đề nên lẫn dạng của bài khác, có dạng dùng kiến thức chưa học) */
  T.caoGiu = {
    1: { dem10Kho: [2, 6, 17], dayNguoc: [2, 6, 17], tach3So: [5, 6, 17, 20, 38], sanh3nhom: [3, 6], timSo10: [4, 6, 17, 20, 41], sapXep10: [4, 6, 17], hinhLa: [7, 9, 19, 20, 40, 41], demHinh: [7, 9], ghepKho: [7, 8, 9], hinhRoBot: [8, 9, 19, 40], canBang10: [11, 13, 18, 20, 38, 41], thieuSo10: [11, 12], day2: [11, 13, 18, 20, 38], giaDinh10: [12, 13, 18, 38], dauPhep: [12, 13, 18], khoiLa: [14, 16, 19, 20], khoiNhieu: [14, 16, 19, 40, 41], viTriKho: [15, 16], doc100: [21, 24, 39], so100Cao: [22, 23, 24, 39, 41], sapXep100: [22, 24], dodaiSanh: [26, 27, 28, 40, 41], dodaiTinh: [26, 27, 28], uocLuongCao: [27, 28, 40], khuyetSo100: [32, 33, 39, 41], loiVan2: [31, 32, 33, 39, 41], nhamKho: [32, 33], gioDung: [34, 36, 37, 41], gioKhoang: [34, 36, 37], tuanXa: [35, 36, 37, 41] },
    2: { bieuThuc2: [22, 23, 24, 33, 36, 69], timAn: [22, 23, 24, 33, 36, 69], sanhBieuThuc: [20, 21, 24, 33, 36, 69], sapXepDay: [1, 6], loiVan2Buoc: [19, 20, 21, 24, 33, 36, 69], doDaiGapKhuc: [55, 57, 58, 72, 75], khoiLuongNangCao: [15, 17, 18, 35, 73], dungTichNangCao: [16, 17, 18, 35, 73], dongHoChieu: [29, 31, 32, 35, 36, 73], tienMuaSam: [56, 58, 73, 75], phepNhanNangCao: [37, 38, 39, 40], phepNhanChiaNangCao: [41, 42, 43, 44, 45, 71, 75], soCo3ChuSoKho: [51, 53, 54, 68, 75], khongNho100: [3, 5, 6], loiVanKN: [4, 5, 6], so20Kho: [11, 12, 14], loiVan20: [11, 13, 14], gapKhucCm: [26, 28, 34, 36], doanThang: [25, 28], xacSuatNangCao: [66, 67, 74] },
    3: { daySoQuyLuat: [1, 45, 49, 59], timXCongTru: [3], timXPhucTap: [13], motPhanMayNangCao: [14, 15], chuSoLaMaNangCao: [47, 49], lamTronLogic: [48, 49, 61, 62], chuViDienTichGhep: [50, 52, 53, 79], tienMuaSamNhieuBuoc: [68, 69], loiVanTienNangCao: [68, 69], thoiGianLichNangCao: [66, 67, 69], xacSuatNangCao: [74, 75, 80], bangSoLieuNangCao: [73, 75, 80], chiaDuNangCao: [25, 26, 29], bieuThuc3: [38, 40, 42, 44], loiVan2BuocNangCao: [28, 29], doiDonViNangCao: [30, 34, 35, 43], khoiLapPhuongLogic: [21, 22], hinhHocKhongGianLogic: [21, 22, 43] },
    4: { bieuThucChuaChuNangCao: [4, 6], chanLeNangCao: [3, 6, 33, 67], daySoCachDeuNangCao: [15, 16, 24, 26], gocNangCao: [8, 9, 35], soNhieuChuSoNangCao: [13, 16, 33, 67], donViDoNangCao: [17, 21, 36], tongHieuNangCao: [25, 26, 34, 37], gocVaDuongNangCao: [29, 30, 32, 35], chuViHinhGhepNangCao: [35, 36, 71], tinhNhanhPhanPhoi: [42, 48, 68], trungBinhCongNangCao: [46, 48, 68, 73], thongKeNangCao: [49, 50, 52, 72], phanSoSoSanhNangCao: [58, 59, 69], phanSoBangNhauNangCao: [55, 59, 69], phanSoCongTruNangCao: [61, 62, 70], phanSoBieuThucNangCao: [61, 62, 70], phanSoCuaMotSoNangCao: [65, 66, 70, 73] },
    5: { phanSoHonSoNangCao: [7, 9, 68], phanSoCuaMotSoNangCao: [5, 9], soThapPhanNangCao: [11, 13, 14, 30, 68], donViDienTichNangCao: [15, 16, 18, 34], tinhNhanhThapPhanNangCao: [21, 24, 31, 69], tongTiHieuTiThapPhan: [38, 39, 44, 70], dienTichHinhThangNangCao: [26, 29, 33, 71], chuViDienTichHinhTronNangCao: [27, 29, 33, 71], tiSoPhanTramNangCao: [41, 42, 43, 44, 70], theTichDonViNangCao: [47, 48, 72], theTichHinhKhoiNangCao: [52, 55, 71], dienTichToanPhanNangCao: [51, 55, 71], chuyenDongMotVatNangCao: [60, 61, 62, 73], chuyenDongNguocChieu: [62, 73], chuyenDongCungChieu: [62, 73], bieuDoQuatTronLogic: [64, 66, 67, 74] }
  };
  /** Nối kho dạng vào trang: g = {lop, G, NC, BAI, CHU_DE, DANG_CAO, HK1, HK2, hienThiVat, cuoiHK1}.
      Dạng mức 1–3 vào G (Cơ bản), mức 4 vào NC; Nâng cao của một bài gồm dạng mức 3, 4 của chính bài đó và dạng cũ hợp bài */
  T.gan = function (g) {
    P = g; if (g.hienThiVat) T.hienThiVat = g.hienThiVat;
    var kho = T.kho[g.lop] || {}, giu = T.caoGiu[g.lop], theoBai = {};
    g.BAI.forEach(function (b) { theoBai[b.so] = b; b.dangGoc = b.dang; });
    var ds_ = function (x) { return x === undefined || x === null ? [] : Array.isArray(x) ? x.slice() : [x]; };
    g.muc = {}; g.rieng = {};
    ['de', 'vua', 'kho'].forEach(function (m, i) { [g.HK1, g.HK2].forEach(function (h) { (h && h[m] || []).forEach(function (d) { g.muc[d] = i + 1; }); }); });
    Object.keys(kho).forEach(function (s) {
      var b = theoBai[s], cu = b && (g.G[ds_(b.dang)[0]] || g.G['b' + s]) || g.G.b1;
      kho[s].forEach(function (d) { (d.muc >= 4 ? g.NC : g.G)[d.ma] = boc(d, cu); g.muc[d.ma] = d.muc; });
    });
    g.BAI.forEach(function (b) {
      var cu = ds_(b.dang), moi = (kho[b.so] || []).filter(function (d) { return d.muc < 4; }).map(function (d) { return d.ma; }), nang = cu.length === 1 ? 3 : cu.length === 2 ? 2 : 1, ra = [], c = ds_(g.DANG_CAO[b.so] || g.DANG_CAO['b' + b.so]);
      if (!moi.length) { g.rieng[b.so] = cu; return; }
      for (var i = 0; i < nang; i++) ra = ra.concat(cu);
      b.dang = ra.concat(moi); g.rieng[b.so] = (nang > 1 ? cu : []).concat(moi);
      if (giu) c = Object.keys(giu).filter(function (k) { return g.NC[k] && giu[k].indexOf(+b.so) >= 0; });
      kho[b.so].forEach(function (d) { if (d.muc >= 3) c.push(d.ma); });
      if (c.length < 2) kho[b.so].forEach(function (d) { if (d.muc === 2) c.push(d.ma); });
      g.DANG_CAO[b.so] = c; if (g.DANG_CAO['b' + b.so]) g.DANG_CAO['b' + b.so] = c;
    });
  };
  /** Phân số a/b viết ngang trong chữ → phân số viết đứng như sách; bỏ qua hình vẽ, thẻ và ngày tháng (ngày 30/4) */
  T.psDung = function (x) {
    x = String(x); if (x.indexOf('/') < 0) return x;
    return x.split(/(<svg[\s\S]*?<\/svg>|<span class="td-ps">[\s\S]*?<\/i><\/span>|<[^>]+>)/g).map(function (p, i) {
      return i % 2 ? p : p.replace(/(^|[^\d\/,.])(\d{1,3}(?:[ \u00a0]\d{3})+|\d{1,4})\/(\d{1,3}(?:[ \u00a0]\d{3})+|\d{1,4})(?![\d\/])/g, function (m, a, b, c, vt, ca) { return /ngày\s*$/i.test(ca.slice(0, vt + a.length)) ? m : a + ps(b, c); });
    }).join('');
  };
  /** Phương án ghi nhãn hình (Hình A, Hình B, …; Cách A, …) thì xếp theo thứ tự nhãn cho khớp hình vẽ */
  T.sapNhan = function (q) {
    if (!q || !q.chon || q.chon.length < 2) return; var m = q.chon.map(function (x) { return /^(\D{0,24}?)([A-F])$/.exec(String(x)); });
    if (m.every(function (x) { return x && x[1] === m[0][1]; })) q.chon = q.chon.slice().sort(function (a, b) { return String(a) < String(b) ? -1 : 1; });
  };
  function docGap() { try { return JSON.parse(w.localStorage.getItem(KHOA + P.lop)) || {}; } catch (e) { return T.gap_ || {}; } }
  function ghiGap(m) { T.gap_ = m; try { w.localStorage.setItem(KHOA + P.lop, JSON.stringify(m)); } catch (e) { } }
  /** Chọn dạng ít gặp nhất trước; bản sao trong nguồn là trọng số */
  function chonIt(ds, dem, them, cuoi) {
    var ban = {}, t = null, tv = 1e9; ds.forEach(function (d) { ban[d] = (ban[d] || 0) + 1; });
    Object.keys(ban).forEach(function (d) { var v = ((dem[d] || 0) + 1.6 * (them[d] || 0)) / ban[d] + Math.random() * .3 + (d === cuoi ? 4 : 0) + (them[d] >= ban[d] ? 3 : 0); if (v < tv) { tv = v; t = d; } });
    return t;
  }
  function chot(ra, dem, them) { Object.keys(them).forEach(function (d) { dem[d] = (dem[d] || 0) + them[d]; }); var it = Math.min.apply(null, Object.keys(dem).map(function (k) { return dem[k]; }).concat([0])); if (it > 50) Object.keys(dem).forEach(function (k) { dem[k] -= it; }); ghiGap(dem); return ra; }
  /** Xếp dễ trước, khó sau (có xáo nhẹ), không để hai câu cùng dạng đứng cạnh nhau */
  function deTruoc(ra, ten) { var d = ra.map(function (x) { return [x, (P.muc[ten(x)] || 2) + Math.random() * 1.1]; }); d.sort(function (a, b) { return a[1] - b[1]; }); ra = d.map(function (x) { return x[0]; }); for (var i = 1; i < ra.length; i++) if (ten(ra[i]) === ten(ra[i - 1])) for (var k = 1; k < ra.length; k++) { var j = i + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1; if (j < 0 || j >= ra.length || Math.abs(j - i) < 2) continue; var a = ra[i]; if (ten(ra[j]) !== ten(ra[i - 1]) && ten(ra[j]) !== ten(ra[i + 1] || '') && ten(a) !== ten(ra[j - 1] || '') && ten(a) !== ten(ra[j + 1] || '')) { ra[i] = ra[j]; ra[j] = a; break; } } return ra; }
  function tenDang(x) { return x && x.dang ? x.dang : x; }
  /** Lượt luyện: n dạng lấy từ nguồn, dạng chưa gặp ra trước, trong lượt đi từ dễ đến khó */
  T.xep = function (nguon, n) { var dem = docGap(), them = {}, ra = []; while (ra.length < n) { var d = chonIt(nguon, dem, them, ra[ra.length - 1]); them[d] = (them[d] || 0) + 1; ra.push(d); } return chot(deTruoc(ra, tenDang), dem, them); };
  /** Kiểm tra chủ đề: chia đều câu cho các bài của chủ đề; khoảng một nửa câu dễ, một phần ba câu vừa, còn lại câu khó */
  T.deKiemTra = function (b) {
    var dem = docGap(), them = {}, ra = [], bai = tron(P.BAI.filter(function (x) { return x.cd === b.cd; })), i = 0, n = b.soCau, mucs = tron(day(n, function (k) { return k < Math.round(n * .5) ? 1 : k < Math.round(n * .85) ? 2 : 3; }));
    while (ra.length < n) { var x = bai[i % bai.length], m = mucs[i], ds = P.rieng[x.so], hop = ds.filter(function (d) { return (P.muc[d] || 2) === m; }), d; if (hop.length < 3) hop = ds.filter(function (d) { return Math.abs((P.muc[d] || 2) - m) < 2; }); d = chonIt(hop.length ? hop : ds, dem, them); i++; them[d] = (them[d] || 0) + 1; ra.push({ dang: d, cao: false, cd: x.so }); }
    return chot(deTruoc(ra, tenDang), dem, them);
  };
  /** Thi học kỳ: đủ số câu dễ, vừa, khó, nâng cao theo cấu hình; trong mỗi mức chia theo chủ đề (chủ đề nhiều bài thì nhiều câu) */
  T.deThi = function (b) {
    var dem = docGap(), them = {}, ra = [], cuoi = P.cuoiHK1, bai = P.BAI.filter(function (x) { return b.hk === 1 ? x.so <= cuoi : x.so > cuoi; }), soBai = {}, da = {}, theo = { 1: {}, 2: {}, 3: {} }, sl = [b.de || 0, b.vua || 0, b.kho || 0, b.cao || 0], v = 0;
    while (tong(sl) < (b.soCau || 0) && v < 400) { sl[v % 4]++; v++; }
    bai.forEach(function (x) { soBai[x.cd] = (soBai[x.cd] || 0) + 1; P.rieng[x.so].forEach(function (d) { var m = Math.min(3, P.muc[d] || 2); (theo[m][x.cd] = theo[m][x.cd] || []).push(d); }); });
    [1, 2, 3].forEach(function (muc) {
      for (var i = 0; i < sl[muc - 1]; i++) {
        var m = theo[muc], cd = Object.keys(m); if (!cd.length) { m = theo[2]; cd = Object.keys(m); }
        cd.sort(function (x, y) { return (da[x] || 0) / soBai[x] - (da[y] || 0) / soBai[y] + (Math.random() - .5) * .02; }); var d = chonIt(m[cd[0]], dem, them); da[cd[0]] = (da[cd[0]] || 0) + 1; them[d] = (them[d] || 0) + 1; ra.push({ dang: d, cao: false });
      }
    });
    var cao = []; bai.forEach(function (x) { ds2(P.DANG_CAO[x.so]).forEach(function (d) { if ((P.muc[d] || 4) >= 4 && P.NC[d] && cao.indexOf(d) < 0) cao.push(d); }); }); if (!cao.length) cao = (b.hk === 1 ? P.HK1 : P.HK2).cao.slice();
    for (var k = 0; k < sl[3]; k++) { var e = chonIt(cao, dem, them); them[e] = (them[e] || 0) + 1; ra.push({ dang: e, cao: true }); }
    ra = deTruoc(ra.filter(function (x) { return !x.cao; }), tenDang).concat(tron(ra.filter(function (x) { return x.cao; }))); return chot(b.soCau && ra.length > b.soCau ? ra.slice(0, b.soCau) : ra, dem, them);
  };
  function ds2(x) { return x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]; }

  Object.assign(T, {
    nn: nn, lay: lay, co: co, tron: tron, mau: mau, maySo: maySo, day: day, tong: tong, gon: gon, so: so, hoa: hoa, doc: doc, sai: sai, cau: cau, nhanHinh: nhanHinh, DAU: DAU, dau: dau, bon: bon, dungSai: dungSai,
    hoi: hoi, dinh: dinh, K: K, PT: PT, PTN: PTN, pt: pt, nhan: nhan, bang: bang, the: the, doan: doan, vat: vat, vats: vats, nhom: nhom, hai: hai,
    theNhan: theNhan, tapNhan: tapNhan, dsSo: dsSo, manh: manh, svg: svg, chu: chu, net: net, chn: chn, tr: tr, dg: dg, mten: mten, f1: f1, N: N, CHU: CHU, DO: DO
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
