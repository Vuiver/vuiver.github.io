/* =====================================================================
   TIỆN ÍCH – ĐỌC / GHI EXCEL VÀ HỘP THOẠI DÙNG CHUNG (09/12/2026)
   Đọc .xlsx (zip + DecompressionStream) và .csv (UTF-8 hoặc ANSI windows-1258),
   tự tìm cột họ tên / giới tính, hộp xem trước trước khi nhập; ghi .xlsx đơn giản.
   Không dùng thư viện ngoài, file chỉ được đọc trên máy người dùng.
   window.TIEX = { hop, bao, hoiTen, nhapTep, nhapDan, chonTep, taoXlsx, docCsv, doan, layHang, boDau, gon, cotChu }
   ===================================================================== */
(function () {
  'use strict';
  function gon(s) { s = String(s == null ? '' : s); return (s.normalize ? s.normalize('NFC') : s).replace(/\s+/g, ' ').trim(); }
  function boDau(s) { return gon(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Hộp thoại ---------- */
  var hopEl = null;
  function layHop(trong) {
    if (!hopEl) {
      hopEl = document.createElement('div'); hopEl.className = 'tx-hop'; hopEl.hidden = true;
      hopEl.innerHTML = '<div class="tx-hop-o" role="dialog" aria-modal="true" aria-labelledby="txHopTieu"><h3 id="txHopTieu"></h3><div class="tx-hop-noi"></div><div class="tx-hop-nut"></div></div>';
    }
    var cha = trong || document.fullscreenElement || document.querySelector('.gia-toan-mh') || document.body;
    if (hopEl.parentNode !== cha) cha.appendChild(hopEl);
    return hopEl;
  }
  function hop(o) {
    return new Promise(function (xong) {
      var k = layHop(o.trong), truoc = document.activeElement;
      k.querySelector('h3').textContent = o.tieu; k.querySelector('.tx-hop-noi').innerHTML = o.noi || '';
      k.querySelector('.tx-hop-nut').innerHTML = o.nut.map(function (b, i) { return '<button type="button" class="ti-btn ' + (b.lop || '') + '" data-nut="' + i + '">' + b.t + '</button>'; }).join('');
      k.hidden = false; document.documentElement.classList.add('tx-mo');
      function chon(i) { var b = o.nut[i], v = b.gt ? b.gt(k) : b.v; if (v === false) return; dong(v); }
      function dong(v) {
        k.hidden = true; k.onclick = null; document.removeEventListener('keydown', phim, true); document.documentElement.classList.remove('tx-mo');
        if (truoc && truoc.focus) try { truoc.focus({ preventScroll: true }); } catch (x) { }
        xong(v);
      }
      function phim(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); dong(null); }
        else if (ev.key === 'Enter' && o.enter != null && ev.target.tagName === 'INPUT' && ev.target.type !== 'checkbox') { ev.preventDefault(); chon(o.enter); }
      }
      document.addEventListener('keydown', phim, true);
      k.onclick = function (ev) { if (ev.target === k) return dong(null); var b = ev.target.closest('[data-nut]'); if (b) chon(+b.dataset.nut); };
      if (o.mo) o.mo(k);
      setTimeout(function () { var f = k.querySelector('input:not([type=radio]):not([type=checkbox]),select') || k.querySelector('.ti-btn.chinh,.ti-btn.luc'); if (f) { f.focus(); if (f.select && f.type === 'text') f.select(); } }, 40);
    });
  }
  function bao(tieu, noi, trong) { return hop({ tieu: tieu, trong: trong, noi: '<p class="tx-p">' + noi + '</p>', nut: [{ t: 'Đã hiểu', lop: 'chinh', v: true }] }); }
  function hoiTen(tieu, nhan, macDinh, trong) {
    return hop({ tieu: tieu, trong: trong, enter: 1, noi: '<label class="ti-nhan" for="txTen">' + e(nhan) + '</label><input type="text" id="txTen" class="ti-o tx-rong" maxlength="40" value="' + e(macDinh) + '">',
      nut: [{ t: 'Hủy', v: null }, { t: 'Lưu', lop: 'chinh', gt: function (k) { var i = k.querySelector('#txTen'), v = gon(i.value); if (!v) { i.focus(); return false; } return v; } }] });
  }

  /* ---------- Đọc zip / xlsx ---------- */
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function u32(b, o) { return (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0; }
  function moZip(b) {
    var en = -1, i, tep = {};
    for (i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (u32(b, i) === 0x06054b50) { en = i; break; }
    if (en < 0) throw new Error('hong');
    var n = u16(b, en + 10), p = u32(b, en + 16), td = new TextDecoder();
    for (i = 0; i < n; i++) {
      if (u32(b, p) !== 0x02014b50) break;
      var nl = u16(b, p + 28), ten = td.decode(b.subarray(p + 46, p + 46 + nl));
      tep[ten.toLowerCase()] = { pp: u16(b, p + 10), csz: u32(b, p + 20), lo: u32(b, p + 42) };
      p += 46 + nl + u16(b, p + 30) + u16(b, p + 32);
    }
    return {
      doc: function (ten) {
        var f = tep[String(ten).toLowerCase()]; if (!f) return Promise.resolve(null);
        var d = f.lo + 30 + u16(b, f.lo + 26) + u16(b, f.lo + 28), raw = b.subarray(d, d + f.csz);
        if (f.pp === 0) return Promise.resolve(td.decode(raw));
        if (f.pp !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error('nen'));
        return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      }
    };
  }
  function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function the(d, ten) { return Array.prototype.slice.call(d.getElementsByTagNameNS('*', ten)); }
  function cotSo(ref) { var m = /^([A-Z]+)/.exec(ref || ''), n = 0; if (!m) return -1; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }
  function cotChu(i) { var s = ''; i++; while (i > 0) { var r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
  function docSheet(d, ss) {
    var hang = [];
    the(d, 'row').forEach(function (row, ri) {
      var r = (+row.getAttribute('r') || ri + 1) - 1; if (r > 3000) return;
      var o = [], tiep = 0;
      the(row, 'c').forEach(function (c) {
        var ci = cotSo(c.getAttribute('r')); if (ci < 0) ci = tiep; tiep = ci + 1; if (ci > 80) return;
        var t = c.getAttribute('t'), v = the(c, 'v')[0];
        o[ci] = t === 's' ? (v ? ss[+v.textContent] || '' : '') : t === 'inlineStr' ? the(c, 't').map(function (x) { return x.textContent; }).join('') : (v ? v.textContent : '');
      });
      for (var i = 0; i < o.length; i++) if (o[i] == null) o[i] = '';
      hang[r] = o;
    });
    for (var j = 0; j < hang.length; j++) if (!hang[j]) hang[j] = [];
    return hang;
  }
  function docXlsx(b) {
    var z = moZip(b);
    return Promise.all([z.doc('xl/workbook.xml'), z.doc('xl/_rels/workbook.xml.rels'), z.doc('xl/sharedStrings.xml')]).then(function (r) {
      if (!r[0]) throw new Error('hong');
      var rel = {}, ss = [];
      if (r[1]) the(xml(r[1]), 'Relationship').forEach(function (x) { rel[x.getAttribute('Id')] = x.getAttribute('Target'); });
      if (r[2]) the(xml(r[2]), 'si').forEach(function (si) {
        ss.push(the(si, 't').filter(function (t) { return !t.parentNode || t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''));
      });
      var ds = the(xml(r[0]), 'sheet').map(function (s, i) {
        var id = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), dich = rel[id] || ('worksheets/sheet' + (i + 1) + '.xml');
        return { ten: s.getAttribute('name') || ('Sheet' + (i + 1)), duong: dich.charAt(0) === '/' ? dich.slice(1) : 'xl/' + dich.replace(/^\.\//, ''), an: /hidden/i.test(s.getAttribute('state') || '') };
      }).filter(function (s) { return !s.an; });
      return Promise.all(ds.map(function (s) { return z.doc(s.duong); })).then(function (xs) {
        return ds.map(function (s, i) { return { ten: s.ten, hang: xs[i] ? docSheet(xml(xs[i]), ss) : [] }; });
      });
    });
  }
  function giaiMa(b) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (x) { }
    try { return new TextDecoder('windows-1258').decode(b); } catch (x) { return new TextDecoder('windows-1252').decode(b); }
  }
  function docCsv(s) {
    s = s.replace(/^﻿/, '');
    var dau = s.split(/\r?\n/).slice(0, 8).join('\n'), d = ['\t', ';', ','].map(function (x) { return [x, dau.split(x).length]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    d = d[1] > 1 ? d[0] : '\u0000';
    var hang = [], o = [], f = '', q = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"' && f === '') q = true;
      else if (ch === d) { o.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; o.push(f); hang.push(o); o = []; f = ''; }
      else f += ch;
    }
    if (f !== '' || o.length) { o.push(f); hang.push(o); }
    return hang;
  }
  function docTep(f) {
    return new Promise(function (ok, loi) { var r = new FileReader(); r.onload = function () { ok(new Uint8Array(r.result)); }; r.onerror = function () { loi(new Error('doc')); }; r.readAsArrayBuffer(f); })
      .then(function (b) {
        if (b[0] === 0xD0 && b[1] === 0xCF) throw new Error('xls');
        if (b[0] === 0x50 && b[1] === 0x4B) return docXlsx(b);
        return [{ ten: (f.name || 'Danh sách').replace(/\.[^.]+$/, ''), hang: docCsv(giaiMa(b)) }];
      });
  }

  /* ---------- Đoán cột họ tên, giới tính ---------- */
  var RE_TEN = /^(ho va ten|ho ten|ho va ten hoc sinh|ho ten hoc sinh|ho va ten hs|ho ten hs|ten hoc sinh|hoc sinh|ho va ten hoc vien|ho ten hoc vien|thanh vien|full ?name|name|student|student name)$/;
  var RE_HO = /^(ho|ho dem|ho va dem|ho lot|ho va ten dem|ho va chu dem|last ?name|surname)$/, RE_T = /^(ten|first ?name|given ?name)$/;
  var RE_GT = /^(gioi tinh|gioi|gt|phai|nam\/nu|nam - nu|nam nu|gender|sex)$/;
  var RE_BO = /^(tong so|tong cong|cong:|nguoi lap|giao vien|gvcn|hieu truong|ngay \d|ky ten|ky, ghi ro|xac nhan|ghi chu|danh sach)/;
  function coChu(x) { return /[A-Za-zÀ-ỹĐđ]/.test(x); }
  function motTu(hang, tu, c) {
    var co = 0, mot = 0;
    for (var r = tu; r < Math.min(hang.length, tu + 80); r++) { var x = gon((hang[r] || [])[c]); if (!x) continue; co++; if (coChu(x) && x.split(' ').length === 1) mot++; }
    return co >= 2 && mot / co >= 0.8;
  }
  function timGt(hang, r) {   /* cột giới tính ở dòng tiêu đề r hoặc dòng ngay dưới; kieu 'nu-x' khi tiêu đề chỉ ghi “Nữ” và ô đánh dấu x */
    for (var k = r; k <= r + 1 && k < hang.length; k++) {
      var nm = (hang[k] || []).map(boDau);
      for (var i = 0; i < nm.length; i++) { if (RE_GT.test(nm[i])) return { cot: i, kieu: 'cot' }; if (nm[i] === 'nu') return { cot: i, kieu: 'nu-x' }; }
    }
    return { cot: -1, kieu: 'cot' };
  }
  function doan(hang) {
    for (var r = 0; r < Math.min(30, hang.length); r++) {
      var nm = (hang[r] || []).map(boDau), f = -1, ho = -1, te = -1, kq = null;
      nm.forEach(function (x, i) { if (f < 0 && RE_TEN.test(x)) f = i; if (ho < 0 && RE_HO.test(x)) ho = i; if (te < 0 && RE_T.test(x)) te = i; });
      if (ho >= 0 && te >= 0) kq = { dau: r, cot: ho, cot2: te };
      else if (f >= 0) {
        var duoi = (hang[r + 1] || []).map(boDau);
        if (RE_HO.test(duoi[f] || '') && RE_T.test(duoi[f + 1] || '')) kq = { dau: r + 1, cot: f, cot2: f + 1 };   /* tiêu đề gộp 2 ô, dòng dưới ghi Họ đệm | Tên */
        else if (!nm[f + 1] && motTu(hang, r + 1, f + 1)) kq = { dau: r, cot: f, cot2: f + 1 };                      /* ô tên nằm ở cột kế, tiêu đề bị gộp */
        else kq = { dau: r, cot: f, cot2: -1 };
      }
      if (kq) { var g = timGt(hang, r); kq.gt = g.cot; kq.gtKieu = g.kieu; return kq; }
    }
    var dem = [];
    hang.slice(0, 300).forEach(function (h) { (h || []).forEach(function (x, i) { x = gon(x); if (coChu(x) && x.split(' ').length >= 2) dem[i] = (dem[i] || 0) + 1; }); });
    var tot = 0; for (var i = 1; i < dem.length; i++) if ((dem[i] || 0) > (dem[tot] || 0)) tot = i;
    var gt = -1;   /* không có tiêu đề: cột chỉ chứa Nam/Nữ */
    for (var c = 0; c < 40 && gt < 0; c++) {
      var co = 0, khop = 0; hang.slice(0, 200).forEach(function (h) { var x = boDau((h || [])[c]); if (!x) return; co++; if (/^(nam|nu)$/.test(x)) khop++; });
      if (co >= 2 && khop / co >= 0.8) gt = c;
    }
    return { dau: -1, cot: tot, cot2: -1, gt: gt, gtKieu: 'cot' };
  }
  function docGt(x, kieu) {
    x = boDau(x);
    if (kieu === 'nu-x') return x ? 'nu' : 'nam';
    return /^(nam|trai|m|male|boy)$/.test(x) ? 'nam' : /^(nu|gai|f|female|girl)$/.test(x) ? 'nu' : '';
  }
  function layHang(hang, ch, tu) {   /* ch: { cot, cot2, gt, gtKieu }; trả về [{ ten, gt }] */
    var kq = [], dauTen = tu > 0 ? boDau((hang[tu - 1] || [])[ch.cot]) : '';
    for (var r = tu; r < hang.length; r++) {
      var h = hang[r] || [], t = gon(gon(h[ch.cot]) + ' ' + (ch.cot2 >= 0 && ch.cot2 !== ch.cot ? gon(h[ch.cot2]) : ''));
      if (!t || !coChu(t) || t.length > 60 || /:/.test(t)) continue;
      var nm = boDau(t); if (RE_BO.test(nm) || (dauTen && nm === dauTen)) continue;
      kq.push({ ten: t, gt: ch.gt >= 0 ? docGt(h[ch.gt], ch.gtKieu) : '' });
    }
    return kq;
  }

  /* ---------- Hộp nhập danh sách ----------
     o: { tieu, goc (tên gợi ý), gioiTinh (bool), dich: [{ v, t, ten (bool: kèm ô nhập tên) }], dichMacDinh, trong }
     trả về Promise { ds: [{ ten, gt }], kieu, ten } hoặc null */
  function hopNhap(sheets, o) {
    sheets = sheets.filter(function (s) { return s.hang.some(function (h) { return h.some(function (x) { return gon(x); }); }); });
    if (!sheets.length) return bao('File trống', 'Không thấy dữ liệu nào trong file này.', o.trong).then(function () { return null; });
    var dich = o.dich || [{ v: 'moi', t: 'Tạo danh sách mới', ten: true }];
    var noi = '<div class="tx-n-luoi">'
      + (sheets.length > 1 ? '<div class="tx-ca"><label for="txSh">Trang tính</label><select id="txSh" class="ti-o">' + sheets.map(function (s, i) { return '<option value="' + i + '">' + e(s.ten) + '</option>'; }).join('') + '</select></div>' : '')
      + '<div><label for="txCot">Cột họ tên</label><select id="txCot" class="ti-o"></select></div>'
      + '<div><label for="txCot2">Ghép thêm cột (Tên)</label><select id="txCot2" class="ti-o"></select></div>'
      + (o.gioiTinh ? '<div><label for="txGt">Cột giới tính</label><select id="txGt" class="ti-o"></select></div>' : '')
      + '<div' + (o.gioiTinh ? '' : ' class="tx-ca"') + '><label for="txTu">Đọc tên từ dòng</label><select id="txTu" class="ti-o"></select></div></div>'
      + '<div class="tx-n-xem"><b id="txDem"></b><div id="txMau"></div></div>'
      + (dich.length ? '<div class="tx-n-dich" role="radiogroup" aria-label="Đưa vào">' + dich.map(function (d) {
        return '<label><input type="radio" name="txDich" value="' + d.v + '"' + (d.v === (o.dichMacDinh || dich[0].v) ? ' checked' : '') + '> ' + e(d.t) + '</label>'
          + (d.ten ? '<input type="text" id="txTenMoi" class="ti-o" maxlength="40" aria-label="Tên danh sách mới">' : '');
      }).join('') + '</div>' : '')
      + '<p class="tx-n-ghi">File chỉ được đọc ngay trên máy này, không gửi lên mạng.</p>';
    var hien = [], $ = function (id) { return document.getElementById(id); };
    function sh() { return sheets[$('txSh') ? +$('txSh').value : 0]; }
    function dungCot() {
      var s = sh(), ch = doan(s.hang), so = Math.min(80, Math.max.apply(null, s.hang.map(function (h) { return h.length; }).concat([1])));
      var tieu = ch.dau >= 0 ? s.hang[ch.dau] : [];
      var nhan = function (i) {
        var t = gon(tieu[i]); if (!t) { for (var r = Math.max(0, ch.dau + 1); r < s.hang.length; r++) { var x = gon(s.hang[r][i]); if (x) { t = 'vd: ' + x; break; } } }
        return 'Cột ' + cotChu(i) + (t ? ' – ' + (t.length > 28 ? t.slice(0, 27) + '…' : t) : '');
      };
      var op = ''; for (var i = 0; i < so; i++) op += '<option value="' + i + '">' + e(nhan(i)) + '</option>';
      $('txCot').innerHTML = op; $('txCot2').innerHTML = '<option value="-1">Không ghép</option>' + op;
      $('txCot').value = ch.cot; $('txCot2').value = ch.cot2;
      if ($('txGt')) { $('txGt').innerHTML = '<option value="-1">Không có</option>' + op; $('txGt').value = ch.gt; $('txGt').dataset.kieu = ch.gtKieu; $('txGt').dataset.tu = ch.gt; }
      var d = ''; for (var r = 0; r < Math.min(40, s.hang.length); r++) d += '<option value="' + r + '">Dòng ' + (r + 1) + (r === ch.dau + 1 ? ' (tự nhận)' : '') + '</option>';
      $('txTu').innerHTML = d; $('txTu').value = Math.max(0, ch.dau + 1);
      if ($('txTenMoi')) $('txTenMoi').value = ((/^(sheet|trang tính)\s*\d*$/i.test(s.ten) || sheets.length === 1) ? (o.goc || s.ten) : s.ten).slice(0, 40);
      xem();
    }
    function xem() {
      var s = sh(), gt = $('txGt') ? +$('txGt').value : -1;
      hien = layHang(s.hang, { cot: +$('txCot').value, cot2: +$('txCot2').value, gt: gt, gtKieu: gt >= 0 && gt === +$('txGt').dataset.tu ? $('txGt').dataset.kieu : 'cot' }, +$('txTu').value);
      var nam = hien.filter(function (x) { return x.gt === 'nam'; }).length, nu = hien.filter(function (x) { return x.gt === 'nu'; }).length;
      $('txDem').className = hien.length ? '' : 'loi';
      $('txDem').textContent = hien.length ? 'Tìm thấy ' + hien.length + ' tên' + (o.gioiTinh && (nam || nu) ? ' (' + nam + ' nam, ' + nu + ' nữ' + (hien.length - nam - nu ? ', ' + (hien.length - nam - nu) + ' chưa rõ' : '') + ')' : '')
        : 'Chưa thấy tên nào. Hãy chọn lại cột họ tên hoặc dòng bắt đầu.';
      $('txMau').innerHTML = hien.slice(0, 14).map(function (x) { return '<span' + (x.gt ? ' class="' + x.gt + '"' : '') + '>' + e(x.ten) + '</span>'; }).join('') + (hien.length > 14 ? '<span>… và ' + (hien.length - 14) + ' tên khác</span>' : '');
    }
    return hop({
      tieu: o.tieu || '📥 Nhập danh sách', trong: o.trong, noi: noi,
      mo: function () {
        dungCot();
        ['txCot', 'txCot2', 'txTu', 'txGt'].forEach(function (id) { if ($(id)) $(id).addEventListener('change', xem); });
        if ($('txSh')) $('txSh').addEventListener('change', dungCot);
        if ($('txTenMoi')) $('txTenMoi').addEventListener('focus', function () { var r = document.querySelector('[name=txDich][value=moi]'); if (r) r.checked = true; });
      },
      nut: [{ t: 'Hủy', v: null }, { t: '✔ Nhập', lop: 'luc', gt: function () {
        if (!hien.length) return false;
        var r = document.querySelector('[name=txDich]:checked');
        return { ds: hien.slice(0, 500), kieu: r ? r.value : 'moi', ten: $('txTenMoi') ? gon($('txTenMoi').value) || o.goc || 'Danh sách mới' : '' };
      } }]
    });
  }
  function nhapTep(f, o) {
    if (!f) return Promise.resolve(null);
    o = o || {}; o.goc = o.goc || (f.name || 'Danh sách').replace(/\.[^.]+$/, '');
    if (f.size > 15 * 1024 * 1024) return bao('File quá lớn', 'File danh sách lớp thường chỉ vài chục KB. Hãy chọn đúng file Excel chứa danh sách học sinh.', o.trong).then(function () { return null; });
    return docTep(f).then(function (sheets) {
      o.tieu = o.tieu || '📥 Nhập danh sách từ ' + (o.goc.length > 30 ? o.goc.slice(0, 29) + '…' : o.goc);
      return hopNhap(sheets, o);
    }, function (er) {
      var m = er && er.message;
      var tb = m === 'xls' ? ['File .xls đời cũ', 'Trang chưa đọc được định dạng .xls (Excel 97–2003). Hãy mở file bằng Excel, chọn <b>Tệp → Lưu thành</b>, chọn kiểu <b>Sổ làm việc Excel (.xlsx)</b> rồi nhập lại. Hoặc bôi đen cột họ tên trong Excel, chép và dán vào ô danh sách.']
        : m === 'nen' ? ['Trình duyệt chưa hỗ trợ', 'Trình duyệt này chưa giải nén được file Excel. Hãy cập nhật Chrome, Edge, Safari hoặc Firefox lên bản mới, hoặc chép cột họ tên trong Excel rồi dán vào ô danh sách.']
          : ['Không đọc được file', 'File không đúng định dạng Excel (.xlsx) hoặc CSV, hoặc đã bị hỏng. Hãy thử mở bằng Excel rồi lưu lại thành .xlsx.'];
      return bao(tb[0], tb[1], o.trong).then(function () { return null; });
    });
  }
  function nhapDan(text, o) { o = o || {}; o.tieu = o.tieu || '📋 Dán danh sách từ Excel'; return hopNhap([{ ten: o.goc || 'Danh sách', hang: docCsv(text) }], o); }
  function chonTep(cb) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.xlsm,.xls,.csv,.txt';
    i.style.display = 'none'; document.body.appendChild(i);
    i.addEventListener('change', function () { var f = i.files[0]; i.remove(); if (f) cb(f); });
    i.click();
  }
  function keoTha(vung, danh, cb) {   /* vùng nhận kéo thả file; danh: phần tử được tô sáng */
    ['dragenter', 'dragover'].forEach(function (ev) { vung.addEventListener(ev, function (x) { if (x.dataTransfer && [].indexOf.call(x.dataTransfer.types || [], 'Files') >= 0) { x.preventDefault(); danh.classList.add('keo'); } }); });
    ['dragleave', 'drop'].forEach(function (ev) { vung.addEventListener(ev, function (x) { if (ev === 'dragleave' && vung.contains(x.relatedTarget)) return; danh.classList.remove('keo'); }); });
    vung.addEventListener('drop', function (x) { var f = x.dataTransfer && x.dataTransfer.files[0]; if (!f) return; x.preventDefault(); cb(f); });
  }

  /* ---------- Ghi .xlsx (zip lưu thẳng) ---------- */
  function crc32(b) {
    var t = crc32.t, c, i, k;
    if (!t) { t = crc32.t = []; for (i = 0; i < 256; i++) { c = i; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; } }
    c = 0xFFFFFFFF; for (i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zipLuu(ds) {
    var enc = new TextEncoder(), phan = [], cd = [], off = 0;
    ds.forEach(function (f) {
      var tn = enc.encode(f[0]), d = enc.encode(f[1]), crc = crc32(d), lh = new Uint8Array(30 + tn.length), v = new DataView(lh.buffer);
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(12, 0x21, true);
      v.setUint32(14, crc, true); v.setUint32(18, d.length, true); v.setUint32(22, d.length, true); v.setUint16(26, tn.length, true); lh.set(tn, 30);
      var c = new Uint8Array(46 + tn.length), w = new DataView(c.buffer);
      w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(14, 0x21, true);
      w.setUint32(16, crc, true); w.setUint32(20, d.length, true); w.setUint32(24, d.length, true); w.setUint16(28, tn.length, true); w.setUint32(42, off, true); c.set(tn, 46);
      phan.push(lh, d); cd.push(c); off += lh.length + d.length;
    });
    var dai = cd.reduce(function (a, x) { return a + x.length; }, 0), en = new Uint8Array(22), ev = new DataView(en.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, ds.length, true); ev.setUint16(10, ds.length, true); ev.setUint32(12, dai, true); ev.setUint32(16, off, true);
    return new Blob(phan.concat(cd, [en]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function taoXlsx(tenSheet, rong, hang) {   /* hang[0] là tiêu đề (in đậm, nền xanh); ô số ghi kiểu số */
    var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', RNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var rows = hang.map(function (h, r) {
      return '<row r="' + (r + 1) + '">' + h.map(function (x, c) {
        var ref = cotChu(c) + (r + 1), s = r === 0 ? ' s="1"' : '';
        return typeof x === 'number' ? '<c r="' + ref + '"' + s + '><v>' + x + '</v></c>' : '<c r="' + ref + '"' + s + ' t="inlineStr"><is><t xml:space="preserve">' + e(x) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    return zipLuu([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + NS + '" xmlns:r="' + RNS + '"><sheets><sheet name="' + e(gon(String(tenSheet).replace(/[\\\/?*\[\]:]/g, ' ')).slice(0, 31) || 'Sheet1') + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + RNS + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + RNS + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + NS + '"><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F5FD9"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ['xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="' + NS + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + rong.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + rows + '</sheetData></worksheet>']
    ]);
  }
  function taiMauDs() {   /* file mẫu danh sách lớp dùng chung cho các công cụ */
    TI.taiXuong(taoXlsx('Danh sách lớp', [8, 34, 12, 22], [['STT', 'Họ và tên', 'Giới tính', 'Ghi chú'], [1, 'Nguyễn Văn An', 'Nam', ''], [2, 'Trần Thị Bình', 'Nữ', ''], [3, 'Lê Hoàng Cường', 'Nam', ''], [4, 'Phạm Ngọc Diệp', 'Nữ', '']]), 'mau-danh-sach-lop.xlsx');
  }

  window.TIEX = { hop: hop, bao: bao, hoiTen: hoiTen, nhapTep: nhapTep, nhapDan: nhapDan, chonTep: chonTep, keoTha: keoTha, taoXlsx: taoXlsx, taiMauDs: taiMauDs,
    docCsv: docCsv, docXlsx: docXlsx, giaiMa: giaiMa, doan: doan, layHang: layHang, boDau: boDau, gon: gon, cotChu: cotChu, e: e };
})();
