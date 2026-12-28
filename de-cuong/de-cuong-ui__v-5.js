/* =====================================================================
   STUDIO SOẠN & IN ĐỀ CƯƠNG – giao diện (gochoctap.vn/de-cuong-on-tap) · 20/12/2026
   Cần: math-generator.js, de-cuong-engine.js (nạp trước). Dữ liệu: /de-cuong/data/*.json (chỉ tải lớp + môn đang chọn).
   Trạng thái nằm trên URL (lop, mon, ky, mucdo, dodai, seed, cauhinh) → sao chép link là mở lại đúng đề.
   ===================================================================== */
(function () {
  'use strict';
  var E = window.DCEngine;
  var app = document.getElementById('dcApp');
  if (!E || !app) return;

  var GOC_DL = '/de-cuong/data/';
  var MM = 96 / 25.4;                       // 1 mm = 3,7795 px
  var SUC_CHUA = (297 - 12 - 14 - 8) * MM;  // chiều cao chữ mỗi trang, chừa 8 mm cho chân trang và dư an toàn
  var KHOA_YT = 'dc_yeu_thich';

  var S = { idx: null, cfg: null, tc: null, du: null, de: null, zoom: 1, tab: 'xem', dangTai: false };
  var cache = {};

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dam(s) { return psDung(esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')); }       // **đậm** trong dữ liệu
  /* Toán: phân số a/b hiện thành phân số viết đứng như sách; hỗn số có khoảng trắng hẹp U+2009 giữa phần nguyên và phân số (27/12/2026).
     Sửa ở đây thì sửa cả psDung trong phieu-bai-tap.js */
  function psDung(h) {
    return S.cfg.mon !== 'toan' || h.indexOf('/') < 0 ? h
      : h.replace(/(^|[^\d\/.,])((?:\d{1,3}\u2009)?)(\([^()<>]{3,40}\)|\d{1,3}(?:\u00a0\d{3})+|\d{1,5}|\?)\/(\([^()<>]{3,40}\)|\d{1,3}(?:\u00a0\d{3})+|\d{1,5}|\?)(?![\d\/])([.,;:!?)]*(?=\s|$))?/g, function (_, truoc, nguyen, tu, mau, sau) {
        var bo = function (x) { return x.replace(/^\((.*)\)$/, '$1'); };          // (4 × 6)/(7 × 6): gạch ngang thay cho dấu ngoặc
        var ps = '<span class="td-ps"><i>' + bo(tu) + '</i><i>' + bo(mau) + '</i></span>';
        return truoc + (nguyen || sau ? '<span class="td-lien">' + nguyen + ps + (sau || '') + '</span>' : ps);          // phần nguyên của hỗn số, dấu câu đi liền phân số, không bị ngắt dòng
      });
  }
  /* câu điền: dấu … là chỗ trống; phép tính ngắn đi liền chỗ trống và đơn vị, không ngắt dòng giữa chừng. Dấu … khép câu trích (“yêu thương…”)
     hay phần liệt kê (“(a), (b)… trong hình”) vẫn là chữ. Hàm này có ở cả de-cuong-ui.js và phieu-bai-tap.js, sửa thì sửa cả hai */
  function oTrong(x, lop) {
    return x.replace(/\d[^;<>…]{0,28}? = …(?: (?:[kdcm]?m|kg|g|m?l|ha|giờ|phút|giây|đồng|tạ|tấn|yến)[²³]?(?![\wà-ỹ²³]))?/g, '<span class="td-lien">$&</span>')
      .replace(/([,)]…|[a-zà-ỹ]…(?=”))|…/gi, function (_, giu) { return giu || '<span class="' + lop + '"></span>'; });
  }
  function hatNgauNhien() {
    try { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] & 0x7fffffff; } catch (e) { return Math.floor(Math.random() * 0x7fffffff); }
  }

  /* ---------------- biểu tượng ---------------- */
  var IC = {
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    sao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
    lai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    doi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
    khoa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    an: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    len: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
    xuong: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    xuc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>',
    logo: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="11" fill="#12b886"/><rect x="5.5" y="5.5" width="37" height="37" rx="8" fill="#1a3f9e"/><path d="M24 16c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4z" fill="#fff"/><path d="M24 16v17" stroke="#1a3f9e" stroke-width="1.6"/></svg>'
  };

  /* ---------------- URL ↔ trạng thái ---------------- */
  function docUrl() {
    var q = new URLSearchParams(location.search);
    var lop = Math.max(1, Math.min(5, parseInt(q.get('lop'), 10) || E.MAC_DINH.lop));
    var cfg = { lop: lop, mon: q.get('mon') || E.MAC_DINH.mon, ky: q.get('ky') || E.MAC_DINH.ky, mucdo: q.get('mucdo') || E.MAC_DINH.mucdo, dodai: q.get('dodai') || E.MAC_DINH.dodai,
      seed: q.has('seed') ? (parseInt(q.get('seed'), 10) >>> 0) : null };
    var gm = E.giaiMaCauHinh(q.get('cauhinh'));
    cfg.ch = gm.ch;
    return { cfg: cfg, tc: gm.tc };
  }
  function hopLe() {
    var c = S.cfg, idx = S.idx;
    var dsMon = idx.lop[c.lop].mon;
    if (dsMon.indexOf(c.mon) < 0) c.mon = dsMon[0];
    if (!idx.ky.some(function (k) { return k.ma === c.ky; })) c.ky = E.MAC_DINH.ky;
    if (!idx.muc_do.some(function (k) { return k.ma === c.mucdo; })) c.mucdo = E.MAC_DINH.mucdo;
    if (!idx.do_dai.some(function (k) { return k.ma === c.dodai; })) c.dodai = E.MAC_DINH.dodai;
    if (c.seed == null || isNaN(c.seed)) c.seed = E.hatBoDe(c, 1);
  }
  function urlDe(tuyet) {
    var p = E.thamSoUrl(S.cfg, S.tc);
    return (tuyet ? location.origin : '') + location.pathname + '?' + p;
  }
  function ghiUrl() { try { history.replaceState(null, '', urlDe(false)); } catch (e) { /* bỏ qua */ } }

  /* ---------------- tải dữ liệu ---------------- */
  function taiJson(duong) {
    if (cache[duong]) return cache[duong];
    cache[duong] = fetch(GOC_DL + duong, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).catch(function (e) { delete cache[duong]; throw e; });
    return cache[duong];
  }
  function taiMon() {
    var c = S.cfg, k = c.mon + '-lop-' + c.lop + '.json';
    return Promise.all([taiJson('bank/' + k), taiJson('summary/' + k)]).then(function (kq) {
      return { bank: kq[0], summary: kq[1], tenMon: S.idx.mon[c.mon].ten };
    });
  }

  /* ---------------- dựng khung điều khiển ---------------- */
  function chip(hanhDong, giaTri, dangChon, noiDung, them) {
    return '<button type="button" class="dc-chip' + (them || '') + '" data-hd="' + hanhDong + '" data-gt="' + esc(giaTri) + '" aria-pressed="' + (dangChon ? 'true' : 'false') + '">' + noiDung + '</button>';
  }
  function veBuoc() {
    var c = S.cfg, idx = S.idx;
    var lop = [1, 2, 3, 4, 5].map(function (l) { return chip('lop', l, c.lop === l, 'Lớp ' + l); }).join('');
    var mon = idx.lop[c.lop].mon.map(function (m) {
      var tt = idx.lop[c.lop].chi_tiet[m] || {}, M = idx.mon[m];
      return chip('mon', m, c.mon === m, '<i style="background:' + M.mau + '"></i>' + esc(M.ngan || M.ten) + (tt.trang_thai === 'mau' ? ' <span class="dc-the">Đề mẫu</span>' : ''), ' mon');
    }).join('');
    var ky = idx.ky.map(function (k) { return chip('ky', k.ma, c.ky === k.ma, esc(k.ten)); }).join('');
    var muc = idx.muc_do.map(function (m) { return chip('mucdo', m.ma, c.mucdo === m.ma, esc(m.ten) + ' <small>' + esc(m.phu) + '</small>'); }).join('');
    function o(so, nhan, noi, id) { return '<div class="dc-buoc-o" role="group" aria-labelledby="' + id + '"><p class="dc-buoc-nhan" id="' + id + '"><i>' + so + '</i>' + nhan + '</p><div class="dc-chips">' + noi + '</div></div>'; }
    return o(1, 'Lớp', lop, 'dcB1') + o(2, 'Môn', mon, 'dcB2') + o(3, 'Kỳ ôn tập', ky, 'dcB3') + o(4, 'Mức độ', muc, 'dcB4');
  }
  function gat(ten, khoa, bat, phu) {
    return '<label class="dc-gat"><span>' + ten + (phu ? '<small class="dc-an-nhe"> ' + phu + '</small>' : '') + '</span><input type="checkbox" data-hd="tc" data-gt="' + khoa + '"' + (bat ? ' checked' : '') + '><i aria-hidden="true"></i></label>';
  }
  function veBen() {
    var c = S.cfg, tc = S.tc, bo = E.boDeCua(c), idx = S.idx;
    var tt = idx.lop[c.lop].chi_tiet[c.mon] || {};
    var dd = idx.do_dai.map(function (d) { return chip('dodai', d.ma, c.dodai === d.ma, esc(d.ten) + '<small>' + esc(d.phu) + '</small>'); }).join('');
    var dk = [['n', 'Không', 'dòng kẻ'], ['d', 'Dòng chấm', 'mờ'], ['o', 'Ô li', 'tiểu học']].map(function (x) { return chip('dk', x[0], tc.dk === x[0], x[1] + '<small>' + x[2] + '</small>'); }).join('');
    var cc = [['l', 'Lớn', 'Lớp 1–2'], ['v', 'Vừa', 'mặc định'], ['g', 'Gọn', 'tiết kiệm giấy']].map(function (x) { return chip('cc', x[0], tc.cc === x[0], x[1] + '<small>' + x[2] + '</small>'); }).join('');
    var yt = docYeuThich();
    return '<div class="dc-nhom"><h2>Chọn bộ đề <small>' + (tt.trang_thai === 'mau' ? 'môn đang ở mức đề mẫu' : (tt.sinh ? 'Toán có bộ sinh số' : '')) + '</small></h2>'
      + '<div class="dc-ma-de"><span>Mã đề</span><b id="dcMaDe">' + esc(E.maDe(c)) + '</b></div>'
      + '<div class="dc-bo" role="group" aria-label="Bộ đề cố định">' + [1, 2, 3].map(function (n) { return chip('bo', n, bo === n, 'Bộ đề #' + n); }).join('') + '</div>'
      + '<button type="button" class="dc-nut cam" data-hd="tron">' + IC.xuc + '<span>🎲 Đổi đề ngẫu nhiên</span></button>'
      + '<p class="dc-phu">Câu đang khóa 📌 được giữ nguyên khi đổi đề.</p></div>'
      + '<div class="dc-nhom"><h2>Độ dài đề</h2><div class="dc-chon3">' + dd + '</div></div>'
      + '<div class="dc-nhom"><h2>Tùy chọn khi in</h2>'
      + gat('Khung thông tin học sinh', 'tt', tc.tt) + gat('Phần A: Kiến thức trọng tâm', 'a', tc.a)
      + gat('In kèm trang Đáp án & Hướng dẫn giải', 'da', tc.da) + gat('Điểm từng câu & thang điểm 10', 'd', tc.d)
      + '<h2 style="margin-top:10px">Dòng kẻ để làm bài</h2><div class="dc-chon3">' + dk + '</div>'
      + '<h2 style="margin-top:12px">Cỡ chữ</h2><div class="dc-chon3">' + cc + '</div></div>'
      + '<div class="dc-nhom"><button type="button" class="dc-nut chinh" data-hd="in">' + IC.in + '<span>In ngay / Lưu PDF (A4)</span></button>'
      + '<div class="dc-hang-nut"><button type="button" class="dc-nut phu" data-hd="link">' + IC.link + '<span>Sao chép link đề</span></button>'
      + '<button type="button" class="dc-nut phu" data-hd="luu">' + IC.sao + '<span>Lưu yêu thích</span></button></div>'
      + '<div class="dc-hang-nut" style="grid-template-columns:1fr"><button type="button" class="dc-nut phu" data-hd="mac-dinh">' + IC.lai + '<span>Làm lại / Khôi phục mặc định</span></button></div></div>'
      + '<div class="dc-nhom"><h2>Đề đã lưu <small>' + (yt.length ? yt.length + ' đề' : '') + '</small></h2>'
      + (yt.length ? '<ul class="dc-yeu-thich">' + yt.map(function (x, i) {
        return '<li><a href="' + esc(x.url) + '" title="' + esc(x.ten) + '">' + esc(x.ma) + '<small>' + esc(x.ten) + '</small></a><button type="button" data-hd="xoa-yt" data-gt="' + i + '" aria-label="Xóa đề ' + esc(x.ma) + ' khỏi danh sách">×</button></li>';
      }).join('') + '</ul>' : '<p class="dc-rong">Bấm “Lưu yêu thích” để giữ lại mã đề đã in cho con (lưu trên máy này).</p>')
      + '</div>';
  }

  /* ---------------- tờ đề: các khối ---------------- */
  var CHU = 'ABCDEFGH';
  function soDiem(x) { return String(x).replace('.', ','); }
  /* số dòng kẻ tối đa: bài giải Toán gọn hơn bài viết Tiếng Việt */
  var TRAN_DONG = { 'rut-gon': [4, 5], 'tieu-chuan': [5, 8], 'day-du': [6, 12] };
  function dongKe(so, tc) {
    var tran = (TRAN_DONG[S.cfg.dodai] || [5, 8])[S.cfg.mon === 'tieng-viet' ? 1 : 0];
    var h = Math.max(1, Math.min(so, tran)) * 9;
    return '<div class="dc-dong ' + tc.dk + '" style="height:' + h + 'mm" aria-hidden="true"></div>';
  }
  function cotPa(ds) {
    var dai = Math.max.apply(null, ds.map(function (x) { return String(x).length; }));
    if (S.cfg.mon === 'tieng-anh' && ds.length === 3 && dai <= 20) return 'c3';
    return dai <= 14 ? 'c4' : dai <= 38 ? 'c2' : 'c1';
  }
  function noiCau(c) {
    /* 27/12/2026: đề bài có xuống dòng; câu có hình thì hình đứng sau câu lệnh (dòng đầu), trước các chỗ điền */
    var dong = dam(c.question).split('\n'), sau = (c.hinh || c.anh) && dong.length > 1 ? dong.splice(1) : [];
    var coTrong = (c.type === 'fill' || S.cfg.mon === 'tieng-anh') && oTrong(c.question, '') !== c.question;
    var trong = function (x) { return coTrong ? oTrong(x, 'dc-trong') : x; };
    return { html: trong(dong.join('<br>')), sau: trong(sau.join('<br>')), coTrong: coTrong };
  }
  function congCu(it, laDoc) {
    var khoa = it.khoa, ds = [];
    ds.push('<button type="button" data-hd="doi" data-gt="' + it.key + '"' + (khoa ? ' disabled' : '') + ' title="' + (laDoc ? 'Đổi bài đọc khác' : 'Đổi câu khác cùng dạng, cùng mức') + '">' + IC.doi + '<span>' + (laDoc ? 'Đổi bài' : 'Đổi câu') + '</span></button>');
    ds.push('<button type="button" data-hd="khoa" data-gt="' + it.key + '" class="' + (khoa ? 'da-khoa' : '') + '" aria-pressed="' + (khoa ? 'true' : 'false') + '" title="' + (khoa ? 'Bỏ khóa' : 'Khóa: giữ câu này khi đổi đề') + '">' + IC.khoa + '<span>' + (khoa ? 'Bỏ khóa' : 'Khóa') + '</span></button>');
    if (!laDoc) ds.push('<button type="button" data-hd="an" data-gt="' + it.key + '" title="Ẩn câu này khỏi đề">' + IC.an + '<span>Ẩn</span></button>');
    if (!/\./.test(it.key) && !laDoc) {
      ds.push('<button type="button" data-hd="len" data-gt="' + it.key + '" title="Đưa câu lên trên" aria-label="Đưa câu lên trên">' + IC.len + '</button>');
      ds.push('<button type="button" data-hd="xuong" data-gt="' + it.key + '" title="Đưa câu xuống dưới" aria-label="Đưa câu xuống dưới">' + IC.xuong + '</button>');
    }
    return '<div class="dc-cong-cu" role="toolbar" aria-label="Điều chỉnh câu ' + (it.so || '') + '">' + ds.join('') + '</div>';
  }
  function khoiCau(it, tc) {
    var c = noiCau(it), h = '';
    var diem = tc.d && it.diem ? ' <span class="dc-cau-diem">(' + soDiem(it.diem) + ' điểm)</span>' : '';
    h += '<div class="dc-cau-de"><span class="dc-cau-so">Câu ' + it.so + '.</span><div class="dc-cau-noi">' + c.html + diem;
    if (it.hinh) h += '<div class="dc-hinh">' + it.hinh + '</div>';   // hình minh họa sinh sẵn từ trang học Toán (SVG, phép tính)
    if (it.anh) h += '<div class="dc-ta"><img src="/assets/ta/' + esc(it.anh) + '.svg" alt="Tranh của câu hỏi" width="80" height="80"><div>';      // tranh của câu Tiếng Anh, chỗ trả lời nằm bên phải tranh
    if (c.sau) h += '<div>' + c.sau + '</div>';
    if (it.type === 'mcq') {
      h += '<div class="dc-pa ' + cotPa(it.options) + '">' + it.options.map(function (o, i) { return '<span><b>' + CHU[i] + '</b><i class="ch">' + dam(o) + '</i></span>'; }).join('') + '</div>';
    } else if (it.type === 'matching') {
      var n = Math.max(it.trai.length, it.phai.length), r = '';
      for (var i = 0; i < n; i++) r += '<span>' + (i + 1) + '. ' + dam(it.trai[i] || '') + '</span><em>•  •</em><span>' + CHU[i].toLowerCase() + ') ' + dam(it.phai[i] || '') + '</span>';
      h += '<div class="dc-noi">' + r + '</div>';
    }
    if (it.anh) h += (it.type === 'fill' && !c.coTrong ? dongKe(1, tc) : '') + '</div></div>';
    h += '</div></div>';
    if (it.type === 'fill' && !c.coTrong && !it.anh) h += (it.baiGiai ? '<div class="dc-bai-giai">Bài giải</div>' : '') + dongKe(it.baiGiai ? it.lines : (it.lines || 1), tc);
    if (it.type === 'essay') h += (S.cfg.mon === 'toan' ? '<div class="dc-bai-giai">Bài giải</div>' : '') + dongKe(it.lines || 6, tc);
    if (it.type === 'matching') h += dongKe(1, tc);
    return '<div class="dc-cau" tabindex="0" data-key="' + it.key + '">' + (it.khoa ? '<span class="dc-khoa-dau" aria-label="Câu đã khóa" title="Câu đã khóa">📌</span>' : '') + congCu(it, false) + h + '</div>';
  }
  function khoiDocHieu(it) {
    var d = it.doc, ds = [];
    var ta = S.cfg.mon === 'tieng-anh', tho = !ta && d.paragraphs.length > 3 && d.paragraphs.every(function (p) { return p.length < 60; });
    ds.push({ html: '<div class="dc-doc-khoi" data-key="' + it.key + '">' + (it.khoa ? '<span class="dc-khoa-dau" title="Bài đọc đã khóa">📌</span>' : '') + congCu(it, true)
      + '<div class="dc-doc" style="margin-bottom:0;border-bottom:0;border-radius:1.8mm 1.8mm 0 0;padding-bottom:.5mm"><h4>' + esc(d.title) + '</h4></div></div>', giu: true });
    d.paragraphs.forEach(function (p, i) {
      var cuoi = i === d.paragraphs.length - 1;
      ds.push({ html: '<div class="dc-doc" style="margin:0;border-top:0;border-radius:' + (cuoi ? '0 0 1.8mm 1.8mm' : '0') + ';padding-top:.5mm;padding-bottom:' + (cuoi ? '2.4mm' : '.5mm') + (cuoi ? '' : ';border-bottom:0') + '">'
        + '<p' + (tho ? ' class="tho"' : ta ? ' class="ta"' : '') + '>' + (ta ? esc(p).replace(/^([^:]{1,16}):(?= )/, '<b>$1:</b>') : esc(p)) + '</p>' + (cuoi && d.source && d.source !== 'Góc Học Tập biên soạn' ? '<p class="dc-tac-gia">(' + esc(d.source) + ')</p>' : '') + '</div>' });
    });
    return ds;
  }
  function khoiHop(h) {
    var ic = { 'ghi-nho': 'i', 'cong-thuc': 'Σ', 'bang': '▦', 'vi-du': '✓', 'loi-sai': '!', 'pham-vi': '§' }[h.loai] || 'i';
    var noi = '<h4><i>' + ic + '</i>' + esc(h.tieu_de) + '</h4>';
    if (h.dong && h.dong.length) noi += '<ul>' + h.dong.map(function (x) { return '<li>' + dam(x) + '</li>'; }).join('') + '</ul>';
    if (h.bang) noi += '<table><thead><tr>' + h.bang[0].map(function (x) { return '<th>' + dam(x) + '</th>'; }).join('') + '</tr></thead><tbody>'
      + h.bang.slice(1).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + dam(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    return '<div class="dc-hop ' + h.loai + '">' + noi + '</div>';
  }
  function chuDeKy() {
    var tt = S.idx.lop[S.cfg.lop].chi_tiet[S.cfg.mon] || {}, ds = (tt.chu_de || {})[S.cfg.ky] || [];
    var s = ds.map(function (x) { return x.replace(/^Chủ đề \d+:\s*/, ''); }).join('; ');
    return s.length > 150 ? s.slice(0, 147).replace(/[;,]?\s*\S*$/, '') + '…' : s;
  }
  function dauDe(de, tc) {
    var c = S.cfg;
    var dau = '<div class="dc-dau-de"><div class="dc-logo">' + IC.logo + '<span>gochoctap.vn<small>GÓC HỌC TẬP · ĐỀ CƯƠNG ÔN TẬP</small></span></div>'
      + '<div class="dc-ma">Mã đề: <b>' + esc(de.maDe) + '</b><br>Seed ' + (c.seed >>> 0) + '</div></div>'
      + '<h2 class="dc-ten-de">' + esc(de.tieuDe) + '</h2>'
      + '<p class="dc-phu-de">Bám sát SGK ' + (S.cfg.mon === 'tieng-anh' ? 'Tiếng Anh Global Success' : 'Kết nối tri thức với cuộc sống') + (chuDeKy() ? ' · ' + esc(chuDeKy()) : '') + '</p>';
    if (tc.tt) dau += '<div class="dc-thong-tin"><span>Trường: <i></i></span><span>Lớp: <i></i></span><span>Họ và tên: <i></i></span><span>Ngày: <i></i></span>'
      + '<div class="dc-diem-nx"><div>Điểm</div><div class="dc-nx">Lời nhận xét của giáo viên / phụ huynh</div></div></div>';
    if (tc.d) dau += '<p class="dc-thang-diem">Thang điểm 10 · ' + de.soCau + ' câu</p>';
    return dau;
  }
  var HUONG_DAN = { I: { 'toan': 'Khoanh vào chữ cái đặt trước câu trả lời đúng', 'tieng-anh': 'Khoanh vào chữ cái đặt trước câu trả lời đúng', 'tieng-viet': 'Đọc bài sau và trả lời câu hỏi', 'khac': 'Khoanh vào chữ cái đặt trước câu trả lời đúng' },
    II: { 'toan': 'Viết kết quả hoặc trình bày bài giải', 'tieng-anh': 'Đọc bài sau rồi trả lời câu hỏi', 'tieng-viet': 'Làm theo yêu cầu', 'khac': 'Trả lời câu hỏi' },
    III: { 'toan': 'Trình bày cách làm', 'tieng-anh': 'Viết câu trả lời vào chỗ trống', 'tieng-viet': 'Viết bài theo yêu cầu', 'khac': 'Trình bày câu trả lời' } };
  function khoiDe(de, tc) {
    var ds = [], mon = S.cfg.mon, monHd = HUONG_DAN.I[mon] ? mon : 'khac';
    ds.push({ html: dauDe(de, tc) });
    if (tc.a && de.hop.length) {
      ds.push({ html: '<div class="dc-phan">PHẦN A — KIẾN THỨC TRỌNG TÂM</div>', giu: true });
      /* hộp hẹp ghép đôi thành một hàng; hộp rộng (bảng nhiều cột, nhiều chữ) một hàng riêng, chờ hộp hẹp lẻ có bạn ghép rồi mới xếp */
      var cho = [], hoan = [];
      var dayRong = function () { hoan.forEach(function (h) { ds.push({ html: '<div class="dc-hang-hop mot">' + khoiHop(h) + '</div>' }); }); hoan = []; };
      de.hop.forEach(function (h) {
        var rong = h.rong || h.bang && h.bang[0].length > 2 || (h.dong || []).join(' ').length > 420;
        if (rong) { if (cho.length) hoan.push(h); else { hoan.push(h); dayRong(); } return; }
        cho.push(h);
        if (cho.length === 2) { ds.push({ html: '<div class="dc-hang-hop">' + cho.map(khoiHop).join('') + '</div>' }); cho = []; dayRong(); }
      });
      if (cho.length) ds.push({ html: '<div class="dc-hang-hop mot">' + khoiHop(cho[0]) + '</div>' });
      dayRong();
    }
    ds.push({ html: '<div class="dc-phan la">PHẦN ' + (tc.a && de.hop.length ? 'B' : 'A') + ' — BÀI TẬP &amp; ĐỀ TỰ LUYỆN</div>', giu: true });
    var la = ['I', 'II', 'III'];
    de.phan.forEach(function (ph, pi) {
      var hien = ph.muc.filter(function (it) { return !it.an; });
      if (!hien.length) return;
      ds.push({ html: '<div class="dc-muc">' + la[pi] + '. ' + esc(ph.tieuDe.toUpperCase()) + ' <small>(' + esc((HUONG_DAN[ph.phan] || HUONG_DAN.I)[monHd]) + ')</small></div>', giu: true });
      hien.forEach(function (it) {
        if (it.doc) {
          khoiDocHieu(it).forEach(function (k) { ds.push(k); });
          it.cauCon.forEach(function (c) { if (!c.an) ds.push({ html: khoiCau(c, tc) }); });
        } else ds.push({ html: khoiCau(it, tc) });
      });
    });
    if (tc.da) {
      ds.push({ html: '<div class="dc-phan cam">PHẦN ' + (tc.a && de.hop.length ? 'C' : 'B') + ' — ĐÁP ÁN &amp; HƯỚNG DẪN GIẢI</div><p class="dc-phu-de" style="text-align:left;margin:1mm 0 2mm">Mã đề ' + esc(de.maDe) + ' · dành cho phụ huynh, giáo viên đối chiếu.</p>', trangMoi: true, giu: true, dapAn: true });
      cacCau(de).forEach(function (c) { ds.push({ html: khoiDapAn(c, tc), dapAn: true }); });
    }
    return ds;
  }
  function cacCau(de) {
    var kq = [];
    de.phan.forEach(function (p) { p.muc.forEach(function (it) { if (it.an) return; if (it.cauCon) it.cauCon.forEach(function (c) { if (!c.an) kq.push(c); }); else kq.push(it); }); });
    return kq;
  }
  function khoiDapAn(c, tc) {
    var dap = '';
    if (c.type === 'mcq') dap = '<b>' + CHU[c.answer] + '.</b> ' + dam(c.options[c.answer]);
    else if (c.type === 'matching') dap = c.answer.map(function (j, i) { return (i + 1) + ' – ' + CHU[j].toLowerCase(); }).join('; ');
    else if (c.type === 'essay') dap = Array.isArray(c.answer) ? '<ol>' + c.answer.map(function (x) { return '<li>' + dam(x) + '</li>'; }).join('') + '</ol>' : dam(c.answer);
    else dap = '<b>' + dam(c.answer) + '</b>';
    var giai = c.type !== 'essay' && c.solution ? ' <span class="giai">— ' + dam(c.solution) + '</span>' : '';
    return '<div class="dc-da"><b>Câu ' + c.so + '.' + (tc.d && c.diem ? '<br><small>(' + soDiem(c.diem) + 'đ)</small>' : '') + '</b><div>' + dap + giai + '</div></div>';
  }

  /* ---------------- phân trang: đo từng khối rồi xếp vào trang A4 ---------------- */
  function phanTrang(khoi, tc) {
    var vung = document.createElement('div');
    vung.className = 'dc-do dc-giay co-' + tc.cc;
    vung.innerHTML = khoi.map(function (k) { return '<div class="dc-khoi">' + k.html + '</div>'; }).join('');
    document.body.appendChild(vung);
    var el = vung.children, trang = [[]], dau = 0;
    /* phương án xếp bốn cột mà chữ không vừa cột (đo bằng phông, cỡ chữ đang chọn): giảm còn ba cột (câu ba phương án) hoặc hai cột (27/12/2026) */
    var vuaCot = function (p) { return Array.prototype.every.call(p.children, function (o) { var ch = o.lastElementChild; return ch.scrollWidth <= ch.clientWidth + 1; }); };
    Array.prototype.forEach.call(el, function (kh, i) {
      var p = kh.querySelector('.dc-pa.c4'), cot = 'c2';
      if (!p || vuaCot(p)) return;
      if (p.children.length === 3) { p.className = 'dc-pa c3'; if (vuaCot(p)) cot = 'c3'; }
      p.className = 'dc-pa ' + cot;
      khoi[i].html = khoi[i].html.replace('class="dc-pa c4"', 'class="dc-pa ' + cot + '"');
    });
    var duoi = function (i) { return el[i].offsetTop + el[i].offsetHeight; };
    for (var i = 0; i < khoi.length; i++) {
      var cur = trang[trang.length - 1];
      if (khoi[i].trangMoi && cur.length) { trang.push([]); cur = trang[trang.length - 1]; dau = el[i].offsetTop; }
      if (!cur.length) dau = el[i].offsetTop;
      if (duoi(i) - dau > SUC_CHUA && cur.length) {
        var keo = [];
        while (cur.length && khoi[cur[cur.length - 1]].giu && keo.length < 3) keo.unshift(cur.pop());   // tiêu đề không đứng lẻ cuối trang
        if (!cur.length) { cur.push.apply(cur, keo); keo = []; }
        trang.push(keo); cur = trang[trang.length - 1];
        dau = el[(keo.length ? keo[0] : i)].offsetTop;
      }
      cur.push(i);
    }
    vung.remove();
    return trang.filter(function (t) { return t.length; });
  }
  function veTrang(khoi, trang, de, tc) {
    var tong = trang.length;
    return trang.map(function (ds, i) {
      var dapAn = khoi[ds[0]].dapAn;
      return '<section class="dc-trang dc-giay co-' + tc.cc + (dapAn ? ' dap-an' : '') + '" aria-label="Trang ' + (i + 1) + ' trên ' + tong + '">'
        + ds.map(function (j) { return '<div class="dc-khoi">' + khoi[j].html + '</div>'; }).join('')
        + '<div class="dc-chan-trang"><span>gochoctap.vn · Đề cương ôn tập · Mã đề ' + esc(de.maDe) + '</span><span>Trang ' + (i + 1) + '/' + tong + '</span></div></section>';
    }).join('');
  }

  /* ---------------- vẽ toàn bộ ---------------- */
  var el = {};
  function khung() {
    app.innerHTML = '<div class="dc-buoc" id="dcBuoc"></div>'
      + '<div class="dc-tab" role="tablist" aria-label="Chế độ xem"><button type="button" role="tab" id="dcTabTc" data-hd="tab" data-gt="tuy-chinh" aria-selected="false" aria-controls="dcBen">⚙ Tùy chỉnh đề</button>'
      + '<button type="button" role="tab" id="dcTabXem" data-hd="tab" data-gt="xem" aria-selected="true" aria-controls="dcXem">📄 Xem đề</button></div>'
      + '<div class="dc-than" id="dcThan" data-tab="xem"><aside class="dc-ben" id="dcBen" aria-label="Bảng điều khiển và tùy chỉnh in"></aside>'
      + '<div class="dc-xem" id="dcXem"><div class="dc-thanh-xem"><p id="dcTomTat" aria-live="polite">Đang soạn đề…</p><div class="dc-zoom" aria-label="Thu phóng">'
      + '<button type="button" data-hd="zoom" data-gt="-1" aria-label="Thu nhỏ">−</button><span id="dcZoom">Vừa</span><button type="button" data-hd="zoom" data-gt="1" aria-label="Phóng to">+</button>'
      + '<button type="button" data-hd="zoom" data-gt="0" aria-label="Vừa khung" title="Vừa khung" style="width:auto;padding:0 9px;font-size:12.5px">Vừa</button></div></div>'
      + '<div id="dcGhi"></div><div class="dc-ban" id="dcBan"><div class="dc-thu" id="dcThu"><div class="dc-tai">Đang tải ngân hàng câu hỏi…</div></div></div></div></div>'
      + '<div class="dc-bao" id="dcBao" role="status" aria-live="polite"></div>';
    ['dcBuoc', 'dcBen', 'dcThan', 'dcThu', 'dcBan', 'dcTomTat', 'dcGhi', 'dcZoom', 'dcBao'].forEach(function (id) { el[id] = document.getElementById(id); });
  }
  function veDieuKhien() {
    el.dcBuoc.innerHTML = veBuoc();
    var cuon = el.dcBen.scrollTop;
    el.dcBen.innerHTML = veBen();
    el.dcBen.scrollTop = cuon;
  }
  var lanVe = 0;
  function veDe() {
    var luot = ++lanVe;
    ghiUrl();
    veDieuKhien();
    if (!S.du || S.du._k !== S.cfg.mon + S.cfg.lop) {
      el.dcThu.innerHTML = '<div class="dc-tai">Đang tải ngân hàng câu hỏi ' + esc(S.idx.mon[S.cfg.mon].ten) + ' lớp ' + S.cfg.lop + '…</div>';
      el.dcThu.style.transform = ''; el.dcBan.style.height = '';
      taiMon().then(function (du) { if (luot !== lanVe) return; du._k = S.cfg.mon + S.cfg.lop; S.du = du; veDe(); })
        .catch(function () { if (luot !== lanVe) return; el.dcThu.innerHTML = '<div class="dc-tai" style="color:#b91c1c">Chưa tải được dữ liệu. Kiểm tra kết nối mạng rồi bấm lại một lựa chọn bất kì.</div>'; });
      return;
    }
    S.de = E.dungDe(S.cfg, S.du);
    var tc = S.tc, khoi = khoiDe(S.de, tc);
    var ve = function () {
      if (luot !== lanVe) return;
      var trang = phanTrang(khoi, tc);
      el.dcThu.innerHTML = veTrang(khoi, trang, S.de, tc);
      var soTrangDe = trang.filter(function (t) { return !khoi[t[0]].dapAn; }).length, soTrangDa = trang.length - soTrangDe;
      el.dcTomTat.innerHTML = '<b>' + S.de.soCau + '</b> câu · <b>' + soTrangDe + '</b> trang A4' + (soTrangDa ? ' + ' + soTrangDa + ' trang đáp án' : '') + ' · ' + esc(S.de.tenMuc);
      var ghi = S.de.ghiChu.slice(), soAn = (S.cfg.ch.a || []).length;
      if (soAn) ghi.push('Đang ẩn ' + soAn + ' câu. <button type="button" data-hd="hien-het">Hiện lại tất cả</button>');
      if (window.matchMedia && window.matchMedia('(hover: none)').matches) ghi.push('Chạm vào một câu để đổi, khóa, ẩn hoặc sắp xếp lại câu đó.');
      el.dcGhi.innerHTML = ghi.length ? '<p class="dc-ghi">' + ghi.join(' ') + '</p>' : '';
      canKhung();
    };
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(ve); else ve();
  }
  function canKhung() {
    var rong = el.dcBan.clientWidth - 16, giay = 210 * MM;
    var vua = Math.min(1, rong / giay), s = S.zoom === 0 ? vua : Math.max(0.3, Math.min(1.6, S.zoom));
    if (S.zoom !== 0 && s * giay > rong) { /* phóng to quá khung: cho cuộn ngang trong khung */ }
    el.dcThu.style.transform = 'scale(' + s + ')';
    el.dcThu.style.width = giay + 'px';
    el.dcThu.style.marginLeft = Math.max(8, (el.dcBan.clientWidth - giay * s) / 2) + 'px';
    el.dcThu.style.transformOrigin = 'top left';
    el.dcBan.style.height = (el.dcThu.scrollHeight * s + 26) + 'px';
    el.dcBan.style.overflowX = s * giay > rong + 16 ? 'auto' : 'hidden';
    el.dcZoom.textContent = Math.round(s * 100) + '%';
  }

  /* ---------------- thông báo ---------------- */
  var hBao;
  function bao(t) { el.dcBao.innerHTML = t; el.dcBao.classList.add('hien'); clearTimeout(hBao); hBao = setTimeout(function () { el.dcBao.classList.remove('hien'); }, 3200); }

  /* ---------------- yêu thích ---------------- */
  function docYeuThich() { try { var x = JSON.parse(localStorage.getItem(KHOA_YT) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
  function ghiYeuThich(ds) { try { localStorage.setItem(KHOA_YT, JSON.stringify(ds.slice(0, 30))); return true; } catch (e) { return false; } }

  /* ---------------- xử lý thao tác ---------------- */
  function datLaiCh(giuKhoa) { var k = giuKhoa ? S.cfg.ch.k : {}; S.cfg.ch = { r: {}, k: k || {}, a: [], o: {} }; }
  function doiBoLoc(truong, gt) {
    var bo = E.boDeCua(S.cfg);
    S.cfg[truong] = truong === 'lop' ? +gt : gt;
    if (truong === 'lop') hopLe();
    datLaiCh(false);
    S.cfg.seed = bo ? E.hatBoDe(S.cfg, bo) : S.cfg.seed;
    veDe();
  }
  function thuTuPhan(phan) {
    var p = S.de.phan.filter(function (x) { return x.phan === phan; })[0];
    return p ? p.muc.map(function (it) { return it.key; }) : [];
  }
  function timMuc(key) {
    var kq = null;
    S.de.phan.forEach(function (p) { p.muc.forEach(function (it) { if (it.key === key) kq = it; if (it.cauCon) it.cauCon.forEach(function (c) { if (c.key === key) kq = c; }); }); });
    return kq;
  }
  function giuViTri(key, fn) {      // sau khi vẽ lại, cuộn về đúng câu vừa thao tác
    var cu = el.dcThu.querySelector('[data-key="' + key + '"]'), y = cu ? cu.getBoundingClientRect().top : null;
    fn();
    if (y == null) return;
    requestAnimationFrame(function () {
      var moi = el.dcThu.querySelector('[data-key="' + key + '"]');
      if (moi) { window.scrollBy(0, moi.getBoundingClientRect().top - y); try { moi.focus({ preventScroll: true }); } catch (e) { /* bỏ qua */ } }
    });
  }
  function xuLy(hd, gt, nut) {
    var c = S.cfg, ch = c.ch;
    switch (hd) {
      case 'lop': case 'mon': case 'ky': case 'mucdo': case 'dodai':
        if (String(c[hd]) === String(gt)) return;
        doiBoLoc(hd, gt); break;
      case 'bo':
        var coKhoa = Object.keys(ch.k || {}).length;
        c.seed = E.hatBoDe(c, +gt); datLaiCh(false); veDe();
        bao('Đã mở Bộ đề #' + gt + (coKhoa ? ' (bỏ khóa ' + coKhoa + ' câu để giữ đúng bộ đề cố định)' : '') + '.'); break;
      case 'tron':
        c.seed = hatNgauNhien(); datLaiCh(true); veDe();
        bao('🎲 Đã trộn đề mới · Mã đề ' + E.maDe(c)); break;
      case 'tc':
        S.tc[gt] = nut.checked ? 1 : 0; veDe(); break;
      case 'dk': case 'cc':
        S.tc[hd] = gt; veDe(); break;
      case 'doi':
        giuViTri(gt, function () { ch.r[gt] = (ch.r[gt] || 0) + 1; veDe(); }); break;
      case 'khoa':
        var m = timMuc(gt); if (!m) return;
        giuViTri(gt, function () {
          if (ch.k[gt]) { delete ch.k[gt]; bao('Đã bỏ khóa câu.'); }
          else { ch.k[gt] = m.ref + '@' + m.hg.toString(36) + '@' + m.lan; bao('📌 Đã khóa: câu này giữ nguyên khi đổi đề.'); }
          veDe();
        }); break;
      case 'an':
        if (ch.a.indexOf(gt) < 0) ch.a.push(gt);
        veDe(); bao('Đã ẩn 1 câu. <button type="button" data-hd="hoan-an" data-gt="' + gt + '" style="color:#ffd24d;background:none;border:0;font-weight:800;text-decoration:underline;cursor:pointer">Hoàn tác</button>'); break;
      case 'hoan-an':
        ch.a = ch.a.filter(function (x) { return x !== gt; }); veDe(); el.dcBao.classList.remove('hien'); break;
      case 'hien-het':
        ch.a = []; veDe(); break;
      case 'len': case 'xuong':
        var phan = gt.replace(/\d+$/, ''), ds = thuTuPhan(phan), i = ds.indexOf(gt), j = hd === 'len' ? i - 1 : i + 1;
        while (j >= 0 && j < ds.length && ch.a.indexOf(ds[j]) >= 0) j += hd === 'len' ? -1 : 1;     // bỏ qua câu đang ẩn
        if (i < 0 || j < 0 || j >= ds.length) { bao(hd === 'len' ? 'Câu đã ở đầu phần.' : 'Câu đã ở cuối phần.'); return; }
        giuViTri(gt, function () { var t = ds[i]; ds[i] = ds[j]; ds[j] = t; ch.o[phan] = ds; veDe(); }); break;
      case 'in':
        inDe(); break;
      case 'link':
        saoChep(urlDe(true)); break;
      case 'luu':
        var ds2 = docYeuThich(), url = urlDe(false), ma = E.maDe(c);
        if (ds2.some(function (x) { return x.url === url; })) { bao('Đề này đã có trong danh sách yêu thích.'); return; }
        ds2.unshift({ ma: ma, ten: S.idx.mon[c.mon].ten + ' lớp ' + c.lop + ' · ' + E.TEN_KY[c.ky] + ' · ' + E.TEN_MUC[c.mucdo], url: url, luc: Date.now() });
        bao(ghiYeuThich(ds2) ? '⭐ Đã lưu mã đề ' + ma + ' vào danh sách yêu thích.' : 'Trình duyệt đang chặn lưu dữ liệu trên máy này.');
        veDieuKhien(); break;
      case 'xoa-yt':
        var ds3 = docYeuThich(); ds3.splice(+gt, 1); ghiYeuThich(ds3); veDieuKhien(); break;
      case 'mac-dinh':
        S.tc = Object.assign({}, E.TUY_CHON_MD); c.mucdo = E.MAC_DINH.mucdo; c.dodai = E.MAC_DINH.dodai; datLaiCh(false); c.seed = E.hatBoDe(c, 1); S.zoom = 0;
        veDe(); bao('Đã khôi phục mặc định (Bộ đề #1, Tiêu chuẩn, Cơ bản).'); break;
      case 'tab':
        S.tab = gt; el.dcThan.setAttribute('data-tab', gt);
        document.getElementById('dcTabTc').setAttribute('aria-selected', gt === 'tuy-chinh' ? 'true' : 'false');
        document.getElementById('dcTabXem').setAttribute('aria-selected', gt === 'xem' ? 'true' : 'false');
        if (gt === 'xem') requestAnimationFrame(canKhung); break;
      case 'zoom':
        var hien = S.zoom === 0 ? Math.min(1, (el.dcBan.clientWidth - 16) / (210 * MM)) : S.zoom;
        S.zoom = +gt === 0 ? 0 : Math.round(Math.max(0.3, Math.min(1.6, hien + (+gt) * 0.1)) * 10) / 10;
        canKhung(); break;
    }
  }
  function inDe() {
    var lam = function () { try { window.print(); } catch (e) { bao('Trình duyệt chưa hỗ trợ in trực tiếp. Hãy dùng menu Chia sẻ → In.'); } };
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(lam); else lam();
  }
  function saoChep(t) {
    var xong = function () { bao('🔗 Đã sao chép link đề. Gửi qua Zalo, mở ra đúng đề và đáp án này.'); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t).then(xong, function () { thuCu(t) ? xong() : window.prompt('Sao chép link đề:', t); }); return; }
    if (thuCu(t)) xong(); else window.prompt('Sao chép link đề:', t);
  }
  function thuCu(t) {
    var o = document.createElement('textarea'); o.value = t; o.setAttribute('readonly', ''); o.style.position = 'fixed'; o.style.opacity = '0'; document.body.appendChild(o); o.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    o.remove(); return ok;
  }

  app.addEventListener('click', function (e) {
    var n = e.target.closest('[data-hd]');
    if (!n || n.disabled) return;
    if (n.matches('input')) return;            // ô gạt xử lý ở sự kiện change
    e.preventDefault();
    xuLy(n.getAttribute('data-hd'), n.getAttribute('data-gt'), n);
  });
  app.addEventListener('change', function (e) {
    var n = e.target.closest('input[data-hd]');
    if (n) xuLy(n.getAttribute('data-hd'), n.getAttribute('data-gt'), n);
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) { e.preventDefault(); inDe(); }
  });
  var hDoi;
  window.addEventListener('resize', function () { clearTimeout(hDoi); hDoi = setTimeout(function () { if (S.de) canKhung(); }, 120); });

  /* ---------------- khởi động ---------------- */
  khung();
  var tu = docUrl();
  S.cfg = tu.cfg; S.tc = tu.tc; S.zoom = 0;
  taiJson('curriculum-index.json').then(function (idx) {
    S.idx = idx;
    hopLe();
    veDe();
  }).catch(function () {
    el.dcThu.innerHTML = '<div class="dc-tai" style="color:#b91c1c">Chưa tải được danh mục đề cương. Hãy tải lại trang.</div>';
  });
})();
