/* =====================================================================
   PHIẾU BÀI TẬP TIẾNG ANH lớp 1–5 (gochoctap.vn/phieu-bai-tap) · 27/12/2026
   Dựng từ kho dạng bài bám SGK Global Success: /tieng-anh-dang-chung.js, /tieng-anh-dang-lop-N.js (Data/hoc, cùng nguồn với trang học, bộ đề kiểm tra, đề cương).
   Trang phieu-bai-tap.js chỉ tải ba tệp này khi mở phiếu Tiếng Anh. Ba loại phiếu:
     unit    một Unit: lớp 1–2 một phiếu Cơ bản; lớp 3–5 Cơ bản và Nâng cao
     on-tap  ôn theo kỳ (gk1, ck1, gk2, ck2), Cơ bản và Nâng cao
     tu      từ vựng theo kỳ, có tranh: Anh → Việt hoặc Việt → Anh
   Cùng mã phiếu (hạt giống) thì ra đúng phiếu cũ. Chỉ dùng dạng làm được trên giấy, không có câu nghe.
   Node: tools/tieng-anh/danh_muc_phieu.js gọi tệp này để đếm câu, ghi danh mục phiếu.
   ===================================================================== */
(function (root) {
  'use strict';
  var T = root.TiengAnhDang || (typeof require === 'function' ? require('../../hoc/tieng-anh-dang-chung.js') : null);
  var CHU = 'ABCDEF', chu = 'abcdef';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function day(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  /** Unit của một kỳ: [đầu, cuối]. Lớp 1–2 bốn Unit một mốc, lớp 3–5 năm Unit một mốc */
  function mocKy(lop, ky) { var n = lop <= 2 ? 4 : 5, i = { gk1: 0, ck1: 1, gk2: 2, ck2: 3 }[ky]; return [i * n + 1, i * n + n]; }
  /** Phiếu ôn tập cuối kỳ hỏi cả kỳ, nửa sau nhiều hơn: danh sách Unit theo thứ tự lấy câu */
  function dsUnit(lop, ky) {
    var m = mocKy(lop, ky), chinh = T.tron(day(m[0], m[1]));
    if (ky === 'gk1' || ky === 'gk2') return chinh;
    var truoc = T.tron(day(m[0] - (lop <= 2 ? 4 : 5), m[0] - 1)), ra = [];
    chinh.forEach(function (u, i) { ra.push(u); if (i % 2) ra.push(truoc.shift()); });
    return ra;
  }

  /* ---------- khung phiếu: [dạng hoặc các dạng thay nhau, số câu, số cột] ---------- */
  var KHUNG = {
    unit: {
      'co-ban': { 1: ['chu_thieu 4 4', 'tu_nhin 4 2', 'noi_tranh 1', 'dungsai_tranh 4 2', 'xep_cau 3 1', 'doc 3', 'to 3'],
        2: ['chu_thieu 4 4', 'nhin_dien|nhin_cau|tu_nhin 4 2', 'noi_tranh|noi 1', 'mau_dien|hoi_dap 3 1', 'xep_cau 3 1', 'doc 3', 'to 3'],
        3: ['viet_tu 8 4', 'nhin_dien|nhin_cau 4 2', 'noi|noi_tranh 1', 'mau_dien 3 1', 'xep_cau 3 1', 'doc 3', 'the 1'] },
      'nang-cao': { 3: ['khac_loai|am_dien 3 1', 'am_khac|am_dien 1 1', 'dap_hoi|hoi_dap 3 1', 'doan_khuyet 1', 'mau_viet 3 1', 'viet_nghia 3 1', 'viet 1'],
        4: ['trong_am|am_khac|am_dien 2 1', 'khac_loai 2 1', 'sua_loi 2 1', 'dap_hoi|hoi_dap 3 1', 'doan_khuyet 1', 'mau_viet 3 1', 'viet_nghia 3 1', 'viet 1'] }
    },
    'on-tap': {
      'co-ban': { 1: ['chu_thieu 4 4', 'tu_nhin 4 2', 'noi_tranh 1', 'dungsai_tranh 4 2', 'xep_chu 4 4', 'xep_cau 3 1', 'doc 3'],
        2: ['viet_tu 4 4', 'nhin_dien 4 2', 'noi_tranh 1', 'mau_dien 4 1', 'xep_chu 4 4', 'xep_cau 3 1', 'doc 3'],
        3: ['viet_tu 8 4', 'khac_loai 3 1', 'mau_dien 5 1', 'noi 1', 'xep_cau 4 1', 'doc 4'] },
      'nang-cao': { 1: ['xep_chu 8 4', 'am_chu 3 1', 'nhin_cau 4 2', 'noi_tranh 1', 'xep_cau 4 1', 'doc 3'],
        2: ['viet_tu 8 4', 'am_chu 2 1', 'hoi_dap|mau_dien 4 1', 'noi|noi_tranh 1', 'nhin_viet 4 2', 'xep_cau 4 1', 'doc 3'],
        3: ['khac_loai 3 1', 'am_khac|am_dien 2 1', 'dap_hoi 4 1', 'doan_khuyet 1', 'doc 4', 'viet_nghia 4 1', 'viet 1'],
        4: ['trong_am 3 1', 'khac_loai 2 1', 'sua_loi 3 1', 'dap_hoi 3 1', 'doan_khuyet 1', 'doc 4', 'viet_nghia 4 1', 'viet 1'] }
    }
  };
  /* Đề viết đoạn theo Unit do tools/tieng-anh/danh_muc_phieu.js ghi vào danh mục (nguồn: tools/tieng-anh/viet_doan.js) */
  var VIET = {};

  /** Các bài của một phiếu. p = { kieu: 'unit' | 'on-tap', lop, unit, ky, muc, hat } → [{ de, dv, cot, cau, doan, viet, to }] */
  function dungBai(p) {
    var lop = p.lop, g = KHUNG[p.kieu][p.muc], k = g[lop] || g[Math.max.apply(null, Object.keys(g).map(Number).filter(function (x) { return x <= lop; }))];
    T.hat(['phieu', p.kieu, lop, p.unit || p.ky, p.muc, p.hat].join('|'));
    var us = p.kieu === 'unit' ? [p.unit] : dsUnit(lop, p.ky), vt = 0, da = {}, chuDa = {}, ra = [], docDa = {};
    function unit() { return T.unit(lop, us[vt++ % us.length]); }
    function lapLai(q) {
      if (da[q.khoa]) return true;
      var d = q.loai === 'chon' ? (q.giu ? '' : q.ma + '|' + (q.pa[q.dung].t || q.pa[q.dung].a) + (q.pa[q.dung].t && q.cau && /mau_dien|sua_loi/.test(q.ma) ? '|' + q.cau : '')) : q.dap ? q.loai + '|' + q.dap[0] : '';
      return !!(d && chuDa[d.toLowerCase()]);
    }
    function nho(q) {
      da[q.khoa] = 1;
      var d = q.loai === 'chon' ? (q.giu ? '' : q.ma + '|' + (q.pa[q.dung].t || q.pa[q.dung].a) + (q.pa[q.dung].t && q.cau && /mau_dien|sua_loi/.test(q.ma) ? '|' + q.cau : '')) : q.dap ? q.loai + '|' + q.dap[0] : '';
      if (d) chuDa[d.toLowerCase()] = 1;
      return q;
    }
    function nhieuCau(ma, n) {
      var ds = [], v = 0;
      while (ds.length < n && v++ < n * 12 + us.length * 3) {
        var u = unit(), q = T.goi(ma, u, p.kieu === 'on-tap' ? { pham: us } : undefined);
        if (!q || lapLai(q) || (q.loai === 'chon' && q.pa.length < 3 && !q.giu && lop > 1)) continue;
        ds.push(nho(q));
      }
      return ds;
    }
    k.forEach(function (x) {
      var m = x.split(' '), n = Number(m[1]), cot = Number(m[2]) || 1, i, cau;
      if (m[0] === 'doc' || m[0] === 'doan_khuyet') {
        for (i = 0; i < us.length * 2 + 2; i++) {
          var u = unit(), soBai = u.doc.length; if (!soBai) continue;
          /* phiếu Cơ bản đọc bài thứ nhất, Nâng cao đọc bài thứ hai của Unit; ôn tập lấy bài bất kì */
          var b = p.kieu === 'unit' ? (p.muc === 'nang-cao' ? soBai - 1 : 0) : T.nn(0, soBai - 1), kh = u.so + '-' + b;
          if (docDa[kh]) continue;
          if (m[0] === 'doc') {
            cau = T.cauBaiDoc(u, n, { i: b, khongGo: p.muc === 'co-ban' && lop <= 3 }); if (cau.length < n) cau = T.cauBaiDoc(u, n, { i: b });
            if (!cau.length) continue;
            docDa[kh] = 1; ra.push({ de: 'Read and do the tasks.', dv: 'Đọc bài rồi làm các câu dưới đây.', cot: 1, doan: cau[0].doan, cau: cau }); return;
          }
          var q = T.doanKhuyet(u, b); if (!q) continue;
          docDa[kh] = 1; ra.push({ de: q.de, dv: q.dv, cot: 1, cau: [q] }); return;
        }
        return;
      }
      if (m[0] === 'the') { for (i = 0; i < us.length; i++) { var t = T.theThongTin(unit()); if (t) { ra.push({ de: t.de, dv: t.dv, cot: 1, cau: [t] }); return; } } return; }
      if (m[0] === 'viet') { for (i = 0; i < us.length; i++) { var so = us[vt++ % us.length], v = (VIET[lop] || {})[so]; if (v) { ra.push({ de: v[0], dv: 'Viết ' + { 3: '3–4 câu', 4: '4–5 câu (khoảng 30 từ)', 5: '5–6 câu (khoảng 40 từ)' }[lop] + ' về ' + v[1] + '.', cot: 1, cau: [], viet: v[2], dong: { 3: 5, 4: 6, 5: 7 }[lop] }); return; } } return; }
      if (m[0] === 'to') { ra.push({ de: 'Write the words.', dv: 'Viết lại mỗi từ cho đẹp.', cot: 1, cau: [], to: T.mau(T.unit(lop, us[0]).tu, n) }); return; }
      var ds = m[0].split('|').filter(function (z) { return !ra.some(function (b) { return b.cau.length && b.cau[0].ma === z; }); });      // dạng đã có trong phiếu thì thôi
      for (i = 0; i < ds.length; i++) {
        cau = nhieuCau(ds[i], n);
        if (cau.length >= Math.min(n, 2) || (cau.length && i === ds.length - 1)) { ra.push({ de: cau[0].de, dv: cau[0].dv, cot: cau.length < cot && cot > 2 ? 4 : cot, cau: cau }); return; }
        cau.forEach(function (q) { delete da[q.khoa]; });
      }
    });
    return ra;
  }
  function soCau(ds) { return ds.reduce(function (n, b) { return n + (b.cau.length || 1); }, 0); }

  /* ---------- vẽ ra HTML ---------- */
  function anh(a, alt) { return '<span class="pta-anh"><img src="/assets/ta/' + esc(a) + '.svg" alt="' + esc(alt || 'Tranh') + '" width="80" height="80"></span>'; }
  function cauChu(s) { return esc(s).replace(/_{3,}/g, '<span class="pbt-trong"></span>').replace(/\n/g, '<br>'); }
  function goiY(s) { return esc(String(s || '').replace(/ {2,}/g, ' \u00a0\u00a0 ')); }          // giữ khoảng hở giữa hai từ trong gợi ý chữ cái
  function ke() { return '<div class="pbt-line"></div>'; }
  function doanVan(x, trong) {
    var f = trong ? function (s) { return esc(s).replace(/\((\d+)\) _{3,}/g, '<span class="pta-cho">($1) <span class="pbt-trong"></span></span>'); } : esc;
    if (x.xd) return x.v.map(function (s) { var m = /^([^:]{1,16}): (.*)$/.exec(s); return '<p>' + (m ? '<b>' + esc(m[1]) + ':</b> ' + f(m[2]) : f(s)) + '</p>'; }).join('');
    return '<p>' + x.v.map(f).join(' ') + '</p>';
  }
  function hopDoc(x, trong) { return '<div class="pta-doc">' + (x.a ? anh(x.a) : '') + (x.t ? '<p class="pta-doc-ten">' + esc(x.t) + '</p>' : '') + doanVan(x, trong) + '</div>'; }
  function phuongAn(q, hep) {
    if (q.pa.length === 2 && q.giu) return '<div class="pta-tf"><span>True</span><span>False</span></div>';
    if (q.pa[0].a) return '<div class="pta-pa-anh">' + q.pa.map(function (p, i) { return '<span><b>' + CHU[i] + '.</b>' + anh(p.a, 'Tranh ' + CHU[i]) + (p.t ? '<em>' + esc(p.t) + '</em>' : '') + '</span>'; }).join('') + '</div>';
    var dai = Math.max.apply(null, q.pa.map(function (p) { return p.t.length; })), tong = q.pa.reduce(function (n, p) { return n + p.t.length; }, 0);
    var cot = hep ? (dai <= 7 && tong <= 20 ? q.pa.length : 1) : dai <= (q.pa.length === 4 ? 17 : 27) ? q.pa.length : dai <= 42 ? 2 : 1;
    return '<div class="pbt-pa" style="--cot:' + cot + '">' + q.pa.map(function (p, i) { return '<span><b>' + CHU[i] + '.</b> ' + esc(p.t) + '</span>'; }).join('') + '</div>';
  }
  /* Một câu; so: số thứ tự trong bài; cot: số cột của bài; rieng: lời dặn riêng của câu (bài có các câu dặn khác nhau, như chữ cái đầu khác nhau) */
  function veCau(q, so, cot, rieng) {
    var dau = '<b class="pta-so">' + so + '.</b> ', a = q.anh && q.anh.length ? q.anh[0] : '', than = '';
    if (rieng) return '<div class="pta-cau"><p>' + dau + esc(q.dv) + (q.cau ? '<br>' + cauChu(q.cau) : '') + '</p>' + phuongAn(q) + '</div>';
    if (q.loai === 'noi') {
      if (q.phai[0].a) return '<div class="pta-noi-anh">' + q.phai.map(function (p, i) { return '<span><b>' + chu[i] + '</b>' + anh(p.a, 'Tranh ' + chu[i]) + '</span>'; }).join('') + '</div><div class="pta-noi-cau">' + q.trai.map(function (t, i) { return '<p><b class="pta-so">' + (i + 1) + '.</b> ' + esc(t.t) + ' <span class="pta-o-chu"></span></p>'; }).join('') + '</div>';
      return '<div class="pta-noi">' + q.trai.map(function (t, i) { return '<span><b class="pta-so">' + (i + 1) + '.</b> ' + esc(t.t) + '</span><i>•</i><i>•</i><span><b class="pta-so">' + chu[i] + '.</b> ' + esc(q.phai[i].t) + '</span>'; }).join('') + '</div>';
    }
    if (q.loai === 'khung') return '<div class="pta-khoi">' + (q.bang ? '<table class="pta-bang">' + q.bang.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' : '') + (q.hop ? '<div class="pta-hop">' + q.hop.map(function (h) { return '<span>' + esc(h) + '</span>'; }).join('') + '</div>' : '') + hopDoc(q.doan, 1) + '</div>';
    if (cot === 4) {          // ô nhỏ: tranh trên, chỗ viết dưới
      return '<div class="pta-o"><div class="pta-o-tren">' + dau + (a ? anh(a) : '') + '</div>' + (q.loai === 'chu' ? (q.xao ? '<p class="pta-goi">' + esc(q.xao) + '</p>' + ke() : '<p class="pta-chu">' + q.khung.map(function (c) { return c === '_' ? '<i></i>' : esc(c); }).join(' ') + '</p>')
        : '<p class="pta-goi' + ((q.goi || '').length > 17 ? ' dai' : '') + '">' + goiY(q.goi) + '</p>' + ke()) + '</div>';
    }
    if (!a && q.loai === 'chon' && q.pa.length === 2 && q.giu) return '<div class="pta-cau pta-hang-tf"><p>' + dau + cauChu(q.cau) + '</p>' + phuongAn(q) + '</div>';          // True/False về bài đọc: gọn một dòng
    if (q.cau) than += '<p>' + (a ? '' : dau) + cauChu(q.cau) + (q.goi && !q.dai ? ' <span class="pta-goi nho">(' + goiY(q.goi) + ')</span>' : '') + '</p>';
    if (q.loai === 'xep') than += '<p>' + (a ? '' : dau) + '<span class="pta-tu">' + q.tu.map(esc).join('</span> / <span class="pta-tu">') + '</span></p>' + ke();
    else if (q.loai === 'chu') than += '<p>' + (a ? '' : dau) + '<span class="pta-goi">' + esc(q.xao || q.khung.join(' ')) + '</span></p>' + ke();
    else if (q.loai === 'go') { if (q.dai) than += '<p class="pta-goi nho">' + goiY(q.goi || T.goiY(q.dap[0])) + '</p>' + ke(); else if (!q.cau) than += '<p>' + (a ? '' : dau) + '<span class="pta-goi">' + goiY(q.goi) + '</span></p>' + ke(); }
    else if (q.loai === 'chon') than += (!q.cau && !a ? '<p class="pta-chi-so">' + dau + '</p>' : '') + phuongAn(q, cot === 2 && a);
    return '<div class="pta-cau' + (a ? ' co-anh' : '') + (!q.cau && !a && q.loai === 'chon' ? ' ngang' : '') + '">' + (a ? '<div class="pta-trai">' + dau + anh(a) + '</div><div>' + than + '</div>' : than) + '</div>';
  }
  function dapAnCau(q) {
    if (q.loai === 'noi') return q.trai.map(function (t, i) { return (i + 1) + ' – ' + chu[q.dung[i]]; }).join(',  ');
    if (q.loai === 'khung') return q.dap.map(function (d, i) { return '(' + (i + 1) + ') ' + d; }).join(',  ');
    if (q.loai === 'chon') return q.pa.length === 2 && q.giu ? (q.dung === 0 ? 'True' : 'False') : CHU[q.dung] + '. ' + (q.pa[q.dung].t || q.pa[q.dung].n || '');
    return q.dap[0] + (q.loai === 'xep' && q.dap[1] ? ' (hoặc: ' + q.dap[1] + ')' : '');
  }
  /* Lời giải ngắn ở trang đáp án: chỉ in ở dạng cần giải thích */
  var CO_GIAI = /^(khac_loai|trong_am|am_khac|sua_loi|dap_hoi|doc_|xep_cau|mau_viet|dungsai_tranh|hoi_dap)/;
  function giai(q) { return CO_GIAI.test(q.ma) ? String(q.gt || '').replace(/^Câu đúng: “[^”]*”\s*/, '').replace(/^\((.*)\)$/, '$1') : ''; }

  /** Thân phiếu và phần đáp án: { than, dapAn, soBai, soCau } */
  function ve(p) {
    var ds = dungBai(p), than = '', da = '', u = p.kieu === 'unit' ? T.unit(p.lop, p.unit) : null;
    if (u && p.muc === 'co-ban') {
      than += '<div class="pta-nho"><p><b>Từ vựng:</b> ' + u.tu.map(function (w) { return '<span><b>' + esc(w.en) + '</b> (' + esc(w.vi) + ')</span>'; }).join('; ') + '.</p><p><b>Mẫu câu:</b> ' + u.mau.map(function (m) { return esc(m.l || ''); }).filter(Boolean).join(' &nbsp;•&nbsp; ') + '</p></div>';
    }
    ds.forEach(function (b, i) {
      var rieng = !b.doan && b.cau.length > 1 && b.cau.some(function (q) { return q.dv !== b.cau[0].dv; });
      than += '<section class="pbt-block pta-bai"><h3>Bài ' + (i + 1) + '. ' + esc(b.de) + ' <small>' + esc(rieng ? 'Chọn đáp án đúng.' : b.dv) + '</small></h3>';
      if (b.doan) than += hopDoc(b.doan);
      if (b.viet) than += '<p class="pta-goi-viet">Gợi ý: ' + b.viet.map(esc).join(' &nbsp; ') + '</p>' + new Array(b.dong + 1).join(ke());
      if (b.to) than += '<div class="pta-to">' + b.to.map(function (w) { return '<div><span>' + esc(w.en) + '</span><div class="pbt-oli"><i></i><i></i><i></i><i></i></div></div>'; }).join('') + '</div>';
      if (b.cau.length) than += '<div class="pta-luoi" style="--c:' + b.cot + '">' + b.cau.map(function (q, k) { return veCau(q, k + 1, b.cot, rieng); }).join('') + '</div>';
      than += '</section>';
      if (b.to) return;
      da += '<div class="pta-da"><b>Bài ' + (i + 1) + ':</b> ' + (b.viet ? 'Bài viết của em: đúng chủ đề, trả lời được các câu gợi ý bằng mẫu câu đã học, viết hoa đầu câu, có dấu chấm cuối câu, đúng chính tả.'
        : b.cau.length === 1 ? esc(dapAnCau(b.cau[0])) + (giai(b.cau[0]) ? ' <small>– ' + esc(giai(b.cau[0])) + '</small>' : '')
          : b.cau.map(function (q, k) { return '<span><b>' + (k + 1) + '.</b> ' + esc(dapAnCau(q)) + (giai(q) ? ' <small>– ' + esc(giai(q)) + '</small>' : '') + '</span>'; }).join(' ')) + '</div>';
    });
    return { than: than, dapAn: '<div class="pta-dap-an">' + da + '</div>', soBai: ds.length, soCau: soCau(ds) };
  }

  /** Phiếu từ vựng: các từ của những Unit thuộc kỳ */
  function dsTu(lop, ky) { var m = mocKy(lop, ky), ra = []; day(m[0], m[1]).forEach(function (s) { T.unit(lop, s).tu.forEach(function (w) { if (!ra.some(function (x) { return x.en === w.en; })) ra.push(w); }); }); return ra; }
  function veTu(lop, ky, kieu) {
    var ds = dsTu(lop, ky), av = kieu !== 'vi2en';
    var than = '<table class="pbt-en-table pta-tu-bang"><thead><tr><th>STT</th><th>Tranh</th><th>' + (av ? 'Từ' : 'Nghĩa') + '</th><th>Unit</th><th>' + (av ? 'Nghĩa tiếng Việt' : 'Viết từ tiếng Anh') + '</th><th>' + (av ? 'Chép lại từ' : 'Chép lại lần 2') + '</th></tr></thead><tbody>'
      + ds.map(function (w, i) { return '<tr><td>' + (i + 1) + '</td><td>' + (w.anh ? anh(w.anh.replace('*', i % 2 ? 'nam' : 'nu'), w.vi) : '') + '</td><td><b>' + esc(av ? w.en : w.vi) + '</b></td><td>' + w.u + '</td><td><div class="pbt-line"></div></td><td><div class="pbt-line"></div></td></tr>'; }).join('') + '</tbody></table>';
    return { than: than, dapAn: '<div class="pbt-ans-grid pta-tu-da">' + ds.map(function (w, i) { return '<div><b>' + (i + 1) + '.</b> ' + esc(w.en) + ' – ' + esc(w.vi) + '</div>'; }).join('') + '</div>', soTu: ds.length };
  }

  var PhieuTA = { dungBai: dungBai, ve: ve, veTu: veTu, dsTu: dsTu, mocKy: mocKy, soCau: soCau, datViet: function (v) { VIET = v; }, KHUNG: KHUNG };
  root.PhieuTA = PhieuTA;
  if (typeof module !== 'undefined' && module.exports) module.exports = PhieuTA;
})(typeof window !== 'undefined' ? window : this);
