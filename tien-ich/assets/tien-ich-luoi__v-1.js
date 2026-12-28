/* =====================================================================
   TIỆN ÍCH – LƯỚI NHẬP LIỆU DÙNG CHUNG CHO SỔ SÁCH GIÁO VIÊN (28/12/2026): cc56, cc57, cc58, cc60
   Bảng gõ như Excel: phím mũi tên, gõ thẳng vào ô, Enter xuống dòng, dán và chép vùng, Ctrl+Z hoàn tác,
   chạm để đổi mức hoặc đánh dấu; cột tên và hàng tiêu đề đứng yên khi cuộn.
   window.TILU = { tao(cfg), nguon(), hopNguon(), hopDan(), nhapBang(cfg), docTep(f), chep(chu, bao), hoanIn(ma, ve) }
   cfg của tao: { goc, nhan, dinh (số cột đứng yên), nhom (tiêu đề hai tầng), huong() → 'xuong' | 'phai',
     batDau (cột ô chọn đầu tiên), cot() → [{ ten, ngan, tip, nhom, kieu: 'stt'|'khoa'|'chu'|'so'|'muc'|'tich', phim: { phím: giá trị }, rong, can, mo }],
     so() số dòng, chu(r, c), tho(r, c) chữ khi sửa và chép, lop(r, c), dat(r, c, chữ) → '' hoặc câu báo lỗi,
     xoay(r, c) giá trị kế tiếp khi chạm, chup() / hoan(ảnh) cho hoàn tác, doi(ds ô đã đổi), chan(c) chữ hàng tổng,
     moTieu(c), moHang(r), den(r, c) khi ô đang chọn đổi, themHang(n) khi dán dài hơn danh sách }
   ===================================================================== */
(function () {
  'use strict';
  var TILU = window.TILU = {}, B = window.TIBG;
  function e(s) { return TI.e(s); }   /* tien-ich-common.js nạp sau tệp này */
  function tao(the, lop, chu) { var x = document.createElement(the); if (lop) x.className = lop; if (chu != null) x.textContent = chu; return x; }

  TILU.tao = function (cfg) {
    var khung = cfg.goc, bang = null, cot = [], A = { r: 0, c: 0, r2: 0, c2: 0 }, sua = null, lui = [], toi = [], keo = null, chamSua = false, conLai = null, henVe = 0, soDinh = 0;   /* soDinh: đọc cfg.dinh một lần mỗi lượt vẽ, vì trang lấy theo bề rộng màn hình (đọc innerWidth giữa lúc sửa ô bắt trình duyệt xếp lại cả bảng) */
    khung.classList.add('lu'); khung.setAttribute('role', 'group'); if (cfg.nhan) khung.setAttribute('aria-label', cfg.nhan);
    var N = function () { return cfg.so(); }, tho = function (r, c) { return (cfg.tho || cfg.chu).call(cfg, r, c); };
    function sua0(c) { return cot[c] && cot[c].kieu !== 'stt' && cot[c].kieu !== 'khoa'; }
    function o(r, c) { if (conLai != null && r >= conLai) veTiep(true); return bang && bang.tBodies[0].rows[r] ? bang.tBodies[0].rows[r].cells[c] : null; }
    function cotDau() { for (var i = cfg.batDau || 0; i < cot.length; i++) if (sua0(i)) return i; return 0; }

    /* ---------- vẽ ---------- */
    function noi(r, c) { return e(cfg.chu(r, c)); }
    function lopO(r, c) { var k = cot[c]; var l = cfg.lop ? cfg.lop(r, c) : ''; return 'k-' + k.kieu + (c < soDinh ? ' dinh' : '') + (k.can ? ' ' + k.can : '') + (l ? ' ' + l : ''); }
    function ve() {
      if (sua) dongSua(false);
      var coTieuDiem = khung.contains(document.activeElement) && document.activeElement.tagName === 'TD'; cot = cfg.cot(); soDinh = cfg.dinh || 0; var n = N(), h = '', i, r, c, d = 0;
      A.r = Math.max(0, Math.min(A.r, n - 1)); A.c = Math.max(0, Math.min(A.c, cot.length - 1)); if (!sua0(A.c)) A.c = cotDau(); A.r2 = A.r; A.c2 = A.c;
      h = '<table role="grid" aria-rowcount="' + (n + 1) + '"><thead>';
      if (cfg.nhom) {
        h += '<tr class="lu-nhom">';
        for (i = 0; i < cot.length; i += d) { d = 1; if (i >= soDinh) while (i + d < cot.length && cot[i + d].nhom === cot[i].nhom) d++; h += '<th colspan="' + d + '"' + (i < soDinh ? ' class="dinh"' : '') + (cot[i].nhom ? ' data-nhom="' + e(cot[i].nhom) + '"' : '') + '><span>' + e(cot[i].nhom || '') + '</span></th>'; }
        h += '</tr>';
      }
      h += '<tr>' + cot.map(function (k, i) {
        var t = e(k.ngan || k.ten), nut = k.mo ? '<button type="button" data-tieu="' + i + '" title="' + e(k.tip || k.ten) + '">' + t + '</button>' : '<span title="' + e(k.tip || k.ten) + '">' + t + '</span>';
        return '<th scope="col" class="k-' + k.kieu + (i < soDinh ? ' dinh' : '') + (k.lop ? ' ' + k.lop : '') + '"' + (k.rong ? ' style="min-width:' + k.rong + 'px"' : '') + '>' + nut + '</th>';
      }).join('') + '</tr></thead><tbody>';
      /* bảng lớn (45 em × 30 câu): vẽ trước các dòng nhìn thấy, phần còn lại vẽ nối ngay sau đó từng đợt để màn hình không khựng */
      clearTimeout(henVe); conLai = n * cot.length > 320 ? Math.min(n, Math.max(A.r + 1, Math.ceil((khung.scrollTop + Math.max(khung.clientHeight, 380) - 70) / (matchMedia('(pointer:coarse)').matches ? 44 : 37)))) : n; for (r = 0; r < conLai; r++) h += dongHtml(r); if (conLai >= n) conLai = null; else henVe = setTimeout(veTiep, 24);
      h += '</tbody>'; if (cfg.chan) h += '<tfoot><tr>' + cot.map(function (k, c) { return '<td class="' + (c < soDinh ? 'dinh' : '') + '">' + e(cfg.chan(c) || '') + '</td>'; }).join('') + '</tr></tfoot>';
      var cuon = [khung.scrollLeft, khung.scrollTop]; khung.innerHTML = h + '</table>'; bang = khung.firstChild; khung.scrollLeft = cuon[0]; khung.scrollTop = cuon[1];
      datDinh(); toMau(); if (coTieuDiem && o(A.r, A.c)) o(A.r, A.c).focus({ preventScroll: true });
    }
    /* td trong table role=grid đã mang vai trò gridcell; chỉ ô đang chọn có tabindex (toMau) nên bảng lớn nhẹ hơn */
    function dongHtml(r) { var h = '<tr>'; for (var c = 0; c < cot.length; c++) h += '<td class="' + lopO(r, c) + '">' + noi(r, c) + '</td>'; return h + '</tr>'; }
    function veTiep(het) {
      if (conLai == null || !bang) return; clearTimeout(henVe); var n = N(), k = het === true ? n : Math.min(n, conLai + 10), h = ''; for (; conLai < k; conLai++) h += dongHtml(conLai); bang.tBodies[0].insertAdjacentHTML('beforeend', h);
      if (conLai < n) { henVe = setTimeout(veTiep, 16); return; } conLai = null; datDinh(); if (A.r !== A.r2 || A.c !== A.c2) toMau();
    }
    /* cột đứng yên: vị trí trái của cột sau bằng tổng bề rộng các cột trước, đo thật vì tên dài ngắn khác nhau */
    function datDinh() {
      var d = soDinh; if (!d || !bang) return; var tr = bang.tHead.rows[bang.tHead.rows.length - 1], x = 0, ds = [];
      for (var i = 0; i < d; i++) { ds.push(x); x += tr.cells[i] ? tr.cells[i].offsetWidth : 0; }
      khung.style.setProperty('--trai1', ds[0] + 'px'); khung.style.setProperty('--trai2', (ds[1] || 0) + 'px'); khung.style.setProperty('--trai3', (ds[2] || 0) + 'px'); khung.style.setProperty('--dinh', x + 'px');
      khung.style.setProperty('--nhom', cfg.nhom ? bang.tHead.rows[0].offsetHeight + 'px' : '0px');
    }
    function veO(r, c) { if (conLai != null && r >= conLai) return; var x = o(r, c); if (!x || (sua && sua.r === r && sua.c === c)) return; x.innerHTML = noi(r, c); x.className = lopO(r, c) + (x.classList.contains('lu-dang') ? ' lu-dang' : '') + (x.classList.contains('lu-chon') ? ' lu-chon' : ''); }
    function veDong(r) { for (var c = 0; c < cot.length; c++) veO(r, c); }
    function veChan() { if (cfg.chan && bang && bang.tFoot) for (var c = 0; c < cot.length; c++) bang.tFoot.rows[0].cells[c].textContent = cfg.chan(c) || ''; }

    /* ---------- vùng chọn ---------- */
    function vung() { return { r1: Math.min(A.r, A.r2), r2: Math.max(A.r, A.r2), c1: Math.min(A.c, A.c2), c2: Math.max(A.c, A.c2) }; }
    function toMau() {
      if (!bang) return; var nay = o(A.r, A.c); [].forEach.call(bang.querySelectorAll('.lu-dang,.lu-chon'), function (x) { x.classList.remove('lu-chon'); if (x !== nay) { x.classList.remove('lu-dang'); x.removeAttribute('tabindex'); } });   /* ô đang có tiêu điểm phải giữ tabindex, bỏ đi là mất tiêu điểm */
      var v = vung(), x; if (v.r1 !== v.r2 || v.c1 !== v.c2) for (var r = v.r1; r <= v.r2; r++) for (var c = v.c1; c <= v.c2; c++) if ((x = o(r, c))) x.classList.add('lu-chon');
      if (nay) { nay.classList.add('lu-dang'); nay.tabIndex = 0; }
    }
    function hien(r, c) {   /* cuộn cho ô không bị cột đứng yên, hàng tiêu đề che */
      var x = o(r, c); if (!x) return; var k = khung.getBoundingClientRect(), b = x.getBoundingClientRect(), trai = c < soDinh ? 0 : parseFloat(khung.style.getPropertyValue('--dinh')) || 0, dau = bang.tHead.offsetHeight, day = bang.tFoot ? bang.tFoot.offsetHeight : 0;
      if (c >= soDinh) { if (b.left < k.left + trai) khung.scrollLeft -= k.left + trai - b.left + 4; else if (b.right > k.left + khung.clientWidth) khung.scrollLeft += b.right - k.left - khung.clientWidth + 4; }
      if (b.top < k.top + dau) khung.scrollTop -= k.top + dau - b.top; else if (b.bottom > k.top + khung.clientHeight - day) khung.scrollTop += b.bottom - k.top - khung.clientHeight + day;
    }
    function chon(r, c, mo) {
      if (sua) dongSua(true); r = Math.max(0, Math.min(N() - 1, r)); c = Math.max(0, Math.min(cot.length - 1, c));
      if (mo) { A.r2 = r; A.c2 = c; } else { A.r = A.r2 = r; A.c = A.c2 = c; }
      toMau(); hien(r, c); var x = o(A.r, A.c); if (x) x.focus({ preventScroll: true }); if (cfg.den) cfg.den(A.r, A.c);
    }
    function buoc(dr, dc, mo) {   /* đi tới ô sửa được kế tiếp theo hướng dr, dc */
      var r = mo ? A.r2 : A.r, c = (mo ? A.c2 : A.c) + dc; while (dc && c >= 0 && c < cot.length && !sua0(c)) c += dc;
      if (c < 0 || c >= cot.length) c = mo ? A.c2 : A.c; chon(r + dr, c, mo);
    }
    function tiep(nguoc) {   /* sau Enter: xuống dòng, hoặc sang phải khi nhập theo từng học sinh */
      var h = cfg.huong ? cfg.huong() : 'xuong', r = A.r, c = A.c, d = nguoc ? -1 : 1;
      if (h === 'phai') { c += d; while (c >= 0 && c < cot.length && !sua0(c)) c += d; if (c >= cot.length && r < N() - 1) { r++; c = cotDau(); while (cot[c] && cot[c].kieu === 'chu' && cot[c].ten2 && c < cot.length - 1) c++; } else if (c < 0 || c >= cot.length) c = A.c; }
      else r += d;
      var het = r < 0 || r >= N() || (r === A.r && c === A.c); chon(r, c); return !het;
    }

    /* ---------- ghi, hoàn tác ---------- */
    function nho() { if (!cfg.chup) return; var a = cfg.chup(); if (lui[lui.length - 1] !== a) lui.push(a); if (lui.length > 60) lui.shift(); toi = []; }
    function hoanTac() { if (sua) dongSua(false); if (!lui.length) return false; toi.push(cfg.chup()); cfg.hoan(lui.pop()); ve(); veChan(); if (cfg.doi) cfg.doi(null); return true; }
    function lamLai() { if (sua) dongSua(false); if (!toi.length) return false; lui.push(cfg.chup()); cfg.hoan(toi.pop()); ve(); veChan(); if (cfg.doi) cfg.doi(null); return true; }
    /* ds: [[r, c, chữ]]; ghi một lượt, chỉ nhớ một bước hoàn tác; trả về số ô ghi được */
    function ghi(ds, daNho) {   /* daNho: bước trước đã nhớ (dán kèm thêm dòng), không nhớ thêm bước nữa */
      var truoc = cfg.chup && !daNho ? cfg.chup() : null, loi = [], duoc = [];
      ds.forEach(function (x) { if (!sua0(x[1]) || x[0] < 0 || x[0] >= N()) return; var l = cfg.dat(x[0], x[1], x[2]); if (l) loi.push([x[0], x[1], l]); else duoc.push([x[0], x[1]]); });
      if (truoc != null && duoc.length && truoc !== cfg.chup()) { if (lui[lui.length - 1] !== truoc) lui.push(truoc); if (lui.length > 60) lui.shift(); toi = []; }
      if (duoc.length > 200) ve(); else duoc.forEach(function (x) { veO(x[0], x[1]); });
      if (loi.length) { loi.slice(0, 60).forEach(function (x) { var y = o(x[0], x[1]); if (!y) return; y.classList.add('lu-loi'); setTimeout(function () { y.classList.remove('lu-loi'); }, 1400); }); TI.bao(loi.length > 1 ? loi.length + ' ô không nhận được. ' + loi[0][2] : loi[0][2]); }
      if (duoc.length) { veChan(); if (cfg.doi) cfg.doi(duoc); }
      return duoc.length;
    }

    /* ---------- sửa trong ô ---------- */
    function moSua(giu) {
      var r = A.r, c = A.c, x = o(r, c), k = cot[c]; if (!x || !sua0(c) || k.kieu === 'tich') return; if (sua) dongSua(true);
      var i = tao('input', 'lu-sua'); i.type = 'text'; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'next'; i.maxLength = k.dai || 120; if (k.kieu === 'so') i.inputMode = 'decimal';
      i.setAttribute('aria-label', (k.tip || k.ten) + ', dòng ' + (r + 1)); i.value = giu ? tho(r, c) : ''; x.textContent = ''; x.appendChild(i); x.classList.add('lu-mo'); sua = { r: r, c: c, i: i }; i.focus({ preventScroll: true }); if (giu) i.select();
      i.addEventListener('blur', function () { if (sua && sua.i === i) dongSua(true); });
    }
    function dongSua(nhan) {
      if (!sua) return; var s = sua, v = s.i.value; sua = null; var x = o(s.r, s.c), trong = document.activeElement === s.i; if (x) x.classList.remove('lu-mo');
      if (nhan && v !== String(tho(s.r, s.c))) { if (!ghi([[s.r, s.c, v]])) veO(s.r, s.c); } else veO(s.r, s.c);
      if (trong && x) x.focus({ preventScroll: true });
    }

    /* ---------- bàn phím ---------- */
    khung.addEventListener('keydown', function (ev) {
      if (ev.target.closest('button')) return; if (ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key, ctrl = ev.ctrlKey || ev.metaKey;
      if (sua) {
        if (k === 'Enter') { ev.preventDefault(); var ch = chamSua; dongSua(true); if (tiep(ev.shiftKey) && ch) moSua(true); }
        else if (k === 'Tab') { ev.preventDefault(); dongSua(true); buoc(0, ev.shiftKey ? -1 : 1); }
        else if (k === 'Escape') { ev.preventDefault(); ev.stopPropagation(); dongSua(false); }
        else if (k === 'ArrowUp' || k === 'ArrowDown') { ev.preventDefault(); dongSua(true); buoc(k === 'ArrowUp' ? -1 : 1, 0); }
        return;
      }
      if (!ev.target.closest('td')) return; chamSua = false;
      if (ctrl) {
        var l = k.toLowerCase();
        if (l === 'z' && !ev.shiftKey) { ev.preventDefault(); if (!hoanTac()) TI.bao('Không còn bước nào để hoàn tác'); }
        else if (l === 'y' || (l === 'z' && ev.shiftKey)) { ev.preventDefault(); lamLai(); }
        else if (l === 'a') { ev.preventDefault(); A = { r: 0, c: cotDau(), r2: N() - 1, c2: cot.length - 1 }; toMau(); }
        else if (l === 'd') { ev.preventDefault(); var v = vung(), ds = [], r, c; if (v.r2 > v.r1) for (r = v.r1 + 1; r <= v.r2; r++) for (c = v.c1; c <= v.c2; c++) ds.push([r, c, tho(v.r1, c)]); ghi(ds); }
        else if (k === 'Home') { ev.preventDefault(); chon(0, cotDau()); } else if (k === 'End') { ev.preventDefault(); chon(N() - 1, cot.length - 1); }
        return;
      }
      var di = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], PageUp: [-10, 0], PageDown: [10, 0] }[k];
      if (di) { ev.preventDefault(); buoc(di[0], di[1], ev.shiftKey); }
      else if (k === 'Home') { ev.preventDefault(); chon(A.r, cotDau(), ev.shiftKey); } else if (k === 'End') { ev.preventDefault(); chon(A.r, cot.length - 1, ev.shiftKey); }
      else if (k === 'Tab') { var c1 = A.c + (ev.shiftKey ? -1 : 1); while (c1 >= 0 && c1 < cot.length && !sua0(c1)) c1 += ev.shiftKey ? -1 : 1; if (c1 >= 0 && c1 < cot.length) { ev.preventDefault(); chon(A.r, c1); } }
      else if (k === 'Enter') { ev.preventDefault(); tiep(ev.shiftKey); }
      else if (k === 'F2') { ev.preventDefault(); moSua(true); }
      else if (k === 'Delete' || k === 'Backspace') { ev.preventDefault(); var w = vung(), xs = []; for (var a = w.r1; a <= w.r2; a++) for (var b = w.c1; b <= w.c2; b++) xs.push([a, b, '']); ghi(xs); }
      else if (k.length === 1 && !ev.altKey) go(ev, k);
    });
    function go(ev, k) {
      var x = cot[A.c]; if (!x || !sua0(A.c)) return;
      if (x.kieu === 'tich') { ev.preventDefault(); if (k === ' ' || /^[x1v]$/i.test(k)) { var v = vung(), ds = []; for (var r = v.r1; r <= v.r2; r++) for (var c = v.c1; c <= v.c2; c++) if (cot[c].kieu === 'tich') ds.push([r, c, k === ' ' ? cfg.xoay(A.r, A.c) : 'x']); ghi(ds); if (k !== ' ') tiep(); } else if (/^[0-]$/.test(k)) { ghi([[A.r, A.c, '']]); tiep(); } return; }
      if (x.phim) {   /* mức đánh giá: một phím là xong một ô */
        var g = x.phim[k.toLowerCase()]; if (g != null) { ev.preventDefault(); var w = vung(), n = w.r1 !== w.r2 || w.c1 !== w.c2, ys = []; for (var i = w.r1; i <= w.r2; i++) for (var j = w.c1; j <= w.c2; j++) if (cot[j].kieu === x.kieu && cot[j].phim) ys.push([i, j, cot[j].phim[k.toLowerCase()] != null ? cot[j].phim[k.toLowerCase()] : g]); if (ghi(ys) && !n) tiep(); return; }
        if (k === ' ') { ev.preventDefault(); ghi([[A.r, A.c, cfg.xoay(A.r, A.c)]]); return; }
        if (x.kieu === 'muc') { ev.preventDefault(); TI.bao(x.nhacPhim || 'Phím này không dùng cho cột ' + x.ten); return; }
      }
      moSua(false);   /* ô chữ, ô số: mở ô rồi để phím vừa bấm tự rơi vào ô */
    }

    /* ---------- chuột, chạm ---------- */
    khung.addEventListener('pointerdown', function (ev) {
      var t = ev.target.closest('td'); if (!t || ev.button || ev.target.closest('.lu-sua') || !t.closest('tbody')) return; chamSua = ev.pointerType !== 'mouse'; if (ev.pointerType !== 'mouse') return;
      ev.preventDefault(); var r = t.parentNode.sectionRowIndex, c = t.cellIndex; if (ev.shiftKey) { chon(r, c, true); return; } keo = { r: r, c: c, di: false }; if (sua0(c)) chon(r, c); else if (sua) dongSua(true);
    });
    khung.addEventListener('pointermove', function (ev) {
      if (!keo || ev.pointerType !== 'mouse' || !(ev.buttons & 1)) return; var x = document.elementFromPoint(ev.clientX, ev.clientY), t = x && x.closest && x.closest('.lu td'); if (!t || !khung.contains(t) || !t.closest('tbody')) return;
      var r = t.parentNode.sectionRowIndex, c = t.cellIndex; if (r === keo.r && c === keo.c && !keo.di) return; keo.di = true; if (sua0(keo.c) && sua0(c)) { A.r2 = r; A.c2 = c; toMau(); }
    });
    window.addEventListener('pointerup', function () { setTimeout(function () { keo = null; }, 0); });
    khung.addEventListener('click', function (ev) {
      var tt = ev.target.closest('[data-tieu]'); if (tt) { if (sua) dongSua(true); cfg.moTieu(+tt.dataset.tieu); return; }
      var t = ev.target.closest('td'); if (!t || ev.target.closest('.lu-sua') || !t.closest('tbody')) return; var r = t.parentNode.sectionRowIndex, c = t.cellIndex;
      if (keo && keo.di) return; if (ev.shiftKey) return;
      if (!sua0(c)) { if (cfg.moHang) cfg.moHang(r, c); return; }
      if (A.r !== r || A.c !== c || sua) chon(r, c); else toMau();
      var k = cot[c].kieu; if (k === 'tich' || k === 'muc') { ghi([[r, c, cfg.xoay(r, c)]]); TI.am.tach(); } else if (chamSua) moSua(true);
    });
    khung.addEventListener('dblclick', function (ev) { var t = ev.target.closest('td'); if (t && t.closest('tbody') && sua0(t.cellIndex) && !/^(tich|muc)$/.test(cot[t.cellIndex].kieu)) moSua(true); });

    /* ---------- chép, dán ---------- */
    function trongLuoi() { var a = document.activeElement; return a && a.tagName === 'TD' && khung.contains(a); }
    function layVung() { var v = vung(), ra = []; for (var r = v.r1; r <= v.r2; r++) { var h = []; for (var c = v.c1; c <= v.c2; c++) h.push(tho(r, c)); ra.push(h); } return ra; }
    document.addEventListener('copy', function (ev) { if (!trongLuoi() || !ev.clipboardData) return; ev.preventDefault(); ev.clipboardData.setData('text/plain', B.raTsv(layVung())); });
    document.addEventListener('cut', function (ev) { if (!trongLuoi() || !ev.clipboardData) return; ev.preventDefault(); ev.clipboardData.setData('text/plain', B.raTsv(layVung())); var v = vung(), ds = []; for (var r = v.r1; r <= v.r2; r++) for (var c = v.c1; c <= v.c2; c++) ds.push([r, c, '']); ghi(ds); });
    function dan(chu) {
      var h = B.docTsv(chu), v = vung(), ds = [], r, c, them = false; if (!h.length) return 0;
      if (h.length === 1 && h[0].length === 1) for (r = v.r1; r <= v.r2; r++) for (c = v.c1; c <= v.c2; c++) ds.push([r, c, h[0][0]]);
      else { var thieu = v.r1 + h.length - N(); if (thieu > 0 && cfg.themHang) { nho(); them = true; cfg.themHang(thieu); ve(); } h.forEach(function (d, i) { d.forEach(function (x, j) { ds.push([v.r1 + i, v.c1 + j, x]); }); }); }
      var n = ghi(ds, them); A.r2 = Math.min(N() - 1, v.r1 + h.length - 1); A.c2 = Math.min(cot.length - 1, v.c1 + h[0].length - 1); A.r = v.r1; A.c = v.c1; toMau();
      if (n) TI.bao('Đã dán ' + n + ' ô'); return n;
    }
    document.addEventListener('paste', function (ev) { if (!trongLuoi() || !ev.clipboardData) return; ev.preventDefault(); dan(ev.clipboardData.getData('text/plain')); });
    if (window.ResizeObserver) { var w0 = 0; new ResizeObserver(function () { if (khung.clientWidth !== w0) { w0 = khung.clientWidth; datDinh(); } }).observe(khung); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(datDinh);
    return { o: function () { return { r: A.r, c: A.c }; }, ve: ve, veO: veO, veDong: veDong, veChan: veChan, chon: chon, ghi: ghi, dan: dan, nho: nho, hoanTac: hoanTac, lamLai: lamLai, moSua: moSua, vung: vung, dangSua: function () { return !!sua; }, xong: function () { if (sua) dongSua(true); }, soLui: function () { return lui.length; }, soToi: function () { return toi.length; }, xoaNho: function () { lui = []; toi = []; } };
  };

  /* ---------- chép ra bộ nhớ tạm ---------- */
  TILU.chep = function (chu, bao) {
    return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(chu) : Promise.reject()).then(function () { TI.bao(bao || 'Đã chép'); return true; }, function () {
      return TIEX.hop({ tieu: 'Chép nội dung', noi: '<textarea class="ti-o tx-rong" rows="9" readonly>' + e(chu) + '</textarea>', mo: function (k) { var t = k.querySelector('textarea'); setTimeout(function () { t.focus(); t.select(); }, 60); }, nut: [{ t: 'Đóng', lop: 'chinh', v: true }] });
    });
  };

  /* ---------- danh sách học sinh ---------- */
  function tuChu(s) { return String(s || '').split('\n').map(function (x) { var p = x.replace(/^\s*\d+[.)\s]+/, '').split(/[,;\t]/), t = B.gon(p[0]), g = B.khongDau(p[1] || ''); return { ten: t, gt: /^nu/.test(g) ? 'nu' : /^nam/.test(g) ? 'nam' : '' }; }).filter(function (x) { return x.ten; }); }
  TILU.tuChu = tuChu;
  /* các lớp đã có trong công cụ khác trên máy này: [{ nhan, ten, ds }] */
  TILU.nguon = function (bo) {
    var ra = [], them = function (cc, ten, ds) { if (cc !== bo && ds && ds.length) ra.push({ nhan: cc + ': ' + (ten || 'Lớp'), ten: ten || '', ds: ds }); }, d = TI.doc;
    try {
      ((d('diem-danh', null) || {}).lop || []).forEach(function (l) { them('Điểm danh', l.ten, (l.hs || []).map(function (h) { return { ten: h.ten, gt: '' }; })); });
      ((d('theo-doi', null) || {}).bang || []).forEach(function (b) { them('Bảng theo dõi', b.ten, (b.hs || []).map(function (h) { return { ten: h.ten, gt: h.gt || '' }; })); });
      ((d('xet-khen', null) || {}).lop || []).forEach(function (b) { them('Xét khen thưởng', b.ten, (b.hs || []).map(function (h) { return { ten: h.ten, gt: h.gt || '' }; })); });
      ((d('cham-cau', null) || {}).bai || []).forEach(function (b) { them('Chấm bài theo câu', b.ten, (b.hs || []).map(function (h) { return { ten: h.ten, gt: '' }; })); });
      var nx = d('nhan-xet', null); if (nx && nx.hs) them('Nhận xét học sinh', '', nx.hs.map(function (h) { return { ten: h.ten, gt: '' }; }));
      ((d('vong-quay', null) || {}).lop || []).forEach(function (l) { them('Vòng quay gọi tên', l.ten, tuChu(l.ds)); });
      var cn = d('chia-nhom', null); if (cn && cn.ds) them('Chia nhóm', '', tuChu(cn.ds));
    } catch (er) { /* dữ liệu cũ sai dạng: bỏ qua nguồn đó */ }
    return ra.map(function (x) { x.ds = x.ds.filter(function (h) { return h && h.ten; }).slice(0, 200); return x; }).filter(function (x) { return x.ds.length; });
  };
  TILU.hopNguon = function (bo) {
    var ds = TILU.nguon(bo);
    if (!ds.length) return TIEX.bao('Chưa có danh sách', 'Trên máy này chưa có lớp nào ở <a href="/tien-ich/diem-danh-lop-hoc">Điểm danh</a>, <a href="/tien-ich/vong-quay-goi-ten">Vòng quay gọi tên</a> hay các sổ khác. Hãy nhập từ Excel hoặc dán danh sách.').then(function () { return null; });
    return TIEX.hop({ tieu: '👥 Lấy danh sách từ công cụ khác', noi: '<label class="ti-nhan" for="luNguon">Chọn lớp</label><select id="luNguon" class="ti-o tx-rong">' + ds.map(function (n, i) { return '<option value="' + i + '">' + e(n.nhan) + ' (' + n.ds.length + ' em)</option>'; }).join('') + '</select>',
      nut: [{ t: 'Hủy', v: null }, { t: 'Lấy danh sách', lop: 'chinh', gt: function (k) { return ds[+k.querySelector('#luNguon').value]; } }] });
  };
  TILU.hopDan = function (tieu, moTa, maCu) {
    return TIEX.hop({ tieu: tieu || '📋 Dán danh sách học sinh', noi: '<p class="tx-p">' + (moTa || 'Chép cột họ tên trong Excel, Word rồi dán vào ô dưới, mỗi dòng một em.') + '</p><textarea id="luDan" class="ti-o tx-rong" rows="9" spellcheck="false">' + e(maCu || '') + '</textarea>',
      mo: function (k) { setTimeout(function () { k.querySelector('#luDan').focus(); }, 60); }, nut: [{ t: 'Hủy', v: null }, { t: 'Dùng danh sách', lop: 'chinh', gt: function (k) { var v = k.querySelector('#luDan').value; return v.trim() ? v : false; } }] });
  };

  /* bản xem trước của khối in nặng (vài tờ A4): chỉ vẽ lại khi khối in đang trong tầm nhìn, và chờ người dùng ngừng gõ; ngoài tầm nhìn thì ghi nhớ, cuộn tới mới vẽ */
  TILU.hoanIn = function (ma, ve) {
    var k = document.getElementById(ma + 'In'), thay = !window.IntersectionObserver, cu = false, hen = 0; if (!k || !ve) return function () {};
    function lam() { cu = false; ve(); }
    if (!thay) new IntersectionObserver(function (ds) { thay = ds[ds.length - 1].isIntersecting; if (thay && cu) lam(); }, { rootMargin: '160px 0px' }).observe(k);
    return function () { cu = true; clearTimeout(hen); if (thay) hen = setTimeout(function () { if (thay) lam(); }, 350); };
  };

  /* ---------- đọc tệp Excel, ghép cột ---------- */
  TILU.docTep = function (f) {
    if (f.size > 15 * 1024 * 1024) return Promise.reject(new Error('to'));
    return new Promise(function (ok, loi) { var r = new FileReader(); r.onload = function () { ok(new Uint8Array(r.result)); }; r.onerror = function () { loi(new Error('doc')); }; r.readAsArrayBuffer(f); }).then(function (b) {
      if (b[0] === 0xD0 && b[1] === 0xCF) throw new Error('xls'); if (b[0] === 0x50 && b[1] === 0x4B) return TIEX.docXlsx(b);
      if (!(b[0] === 0xFF && b[1] === 0xFE) && !(b[0] === 0xFE && b[1] === 0xFF)) for (var i = 0; i < Math.min(b.length, 4000); i++) if (b[i] === 0 || (i === 0 && (b[0] === 0x89 || (b[0] === 0x25 && b[1] === 0x50) || (b[0] === 0xFF && b[1] === 0xD8)))) throw new Error('hong');   /* ảnh, PDF đổi tên thành Excel */
      return [{ ten: (f.name || 'Bảng').replace(/\.[^.]+$/, ''), hang: TIEX.docCsv(TIEX.giaiMa(b)) }];
    });
  };
  TILU.baoLoiTep = function (er) {
    var m = er && er.message, tb = m === 'xls' ? ['File .xls đời cũ', 'Mở file bằng Excel, chọn <b>Tệp → Lưu thành</b>, chọn kiểu <b>Sổ làm việc Excel (.xlsx)</b> rồi nhập lại. Cũng có thể bôi đen bảng trong Excel, chép rồi dán.'] : m === 'to' ? ['File quá lớn', 'File bảng điểm, danh sách lớp thường chỉ vài chục KB. Hãy chọn đúng file.'] : m === 'nen' ? ['Trình duyệt chưa giải nén được', 'Hãy cập nhật trình duyệt, hoặc bôi đen bảng trong Excel, chép rồi dán.'] : ['Không đọc được file', 'File không đúng định dạng .xlsx, .csv hoặc đã hỏng. Hãy mở bằng Excel, lưu lại thành .xlsx rồi thử lại.'];
    return TIEX.bao(tb[0], tb[1]).then(function () { return null; });
  };
  /* cfg: { sheets, truong: [{ ma, ten, tu, can }], tieu, nut } → { dong: [[ô]], cot, la, tieu, sheet } hoặc null. Trường 'ten' bắt buộc. */
  TILU.nhapBang = function (cfg) {
    var sh = cfg.sheets.filter(function (s) { return s.hang.some(function (h) { return h.some(function (x) { return B.gon(x); }); }); }); if (!sh.length) return TIEX.bao('Bảng trống', 'Không thấy dữ liệu nào.').then(function () { return null; });
    var gh = sh.map(function (s) { return B.ghepCot(s.hang, cfg.truong); }), tot = 0, G = null, S = null;
    gh.forEach(function (g, i) { if (Object.keys(g.cot).length > Object.keys(gh[tot].cot).length) tot = i; });
    function ten2(s, g) {   /* không thấy cột tên theo tiêu đề: đoán bằng bộ đọc danh sách đã có */
      if (g.cot.ten != null) return; var d = TIEX.doan(s.hang); g.cot.ten = d.cot; if (d.cot2 >= 0) g.cot.ten2 = d.cot2; if (g.dau < 0) { g.dau = d.dau; g.so = d.dau >= 0 ? 1 : 0; } g.la = g.la.filter(function (x) { return x.i !== g.cot.ten; });
    }
    sh.forEach(function (s, i) { ten2(s, gh[i]); });
    return TIEX.hop({
      tieu: cfg.tieu || '⬆ Nhập bảng', noi: (sh.length > 1 ? '<label class="ti-nhan" for="luSh">Trang tính</label><select id="luSh" class="ti-o tx-rong">' + sh.map(function (s, i) { return '<option value="' + i + '"' + (i === tot ? ' selected' : '') + '>' + e(s.ten) + '</option>'; }).join('') + '</select>' : '')
        + '<p class="tx-p lu-nhan" id="luNhan" role="status"></p><details class="lu-ghep"><summary>Xem và chỉnh cột đã nhận</summary><div id="luGhep"></div></details><div class="lu-xt" id="luXt" tabindex="0" role="region" aria-label="Xem trước"></div><p class="tx-n-ghi">File chỉ được đọc ngay trên máy này, không gửi lên mạng.</p>',
      mo: function (k) {
        var $ = function (s) { return k.querySelector(s); };
        function op(chon, trong) { var w = Math.max.apply(null, S.hang.slice(0, 40).map(function (h) { return h.length; }).concat([1])), h = trong ? '<option value="-1">Không có</option>' : ''; for (var i = 0; i < Math.min(80, w); i++) h += '<option value="' + i + '"' + (i === chon ? ' selected' : '') + '>Cột ' + TIEX.cotChu(i) + (G.tieu[i] ? ' – ' + e(G.tieu[i].slice(0, 34)) : '') + '</option>'; return h; }
        function nap(i) { S = sh[i]; G = gh[i]; $('#luGhep').innerHTML = cfg.truong.map(function (t) { return '<label><span>' + e(t.ten) + '</span><select class="ti-o" data-ma="' + t.ma + '">' + op(G.cot[t.ma] == null ? -1 : G.cot[t.ma], t.ma !== 'ten') + '</select></label>'; }).join(''); xem(); }
        function xem() {
          var d = B.docDong(S.hang, G, 'ten'), n = cfg.truong.filter(function (t) { return G.cot[t.ma] != null; }), phu = n.filter(function (t) { return t.ma !== 'ten' && t.ma !== 'ten2'; }), dung = {}, la = [], xt; Object.keys(G.cot).forEach(function (m) { dung[G.cot[m]] = 1; }); G.tieu.forEach(function (t, i) { if (t && !dung[i]) la.push({ i: i, ten: t }); });
          xt = n.map(function (t) { return { i: G.cot[t.ma], ten: t.ten }; }).concat(cfg.nhacLa ? la.filter(function (x) { return !/^(stt|tt|so tt|so thu tu)$/.test(B.khongDau(x.ten)); }).slice(0, 4) : []); k._kq = d.length ? { dong: d, cot: G.cot, la: la, tieu: G.tieu, sheet: S.ten } : null;
          $('#luNhan').innerHTML = d.length ? 'Tìm thấy <b>' + d.length + ' học sinh</b>' + (cfg.truong.length > 5 ? ', nhận <b>' + n.length + '/' + cfg.truong.length + ' cột</b>' : phu.length ? ', có cột <b>' + phu.map(function (t) { return e(t.ten); }).join(', ') + '</b>' : '') + (la.length && cfg.nhacLa ? '; ' + cfg.nhacLa(la) : '') + '.' : 'Chưa thấy học sinh nào. Hãy chọn lại cột Họ và tên.';
          $('#luXt').innerHTML = d.length ? '<table><tr>' + xt.map(function (t) { return '<th>' + e(t.ten) + '</th>'; }).join('') + '</tr>' + d.slice(0, 4).map(function (h) { return '<tr>' + xt.map(function (t) { return '<td>' + e(String(h[t.i] == null ? '' : h[t.i]).slice(0, 40)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' : '';
        }
        k.addEventListener('change', k._doi = function (ev) { if (ev.target.id === 'luSh') nap(+ev.target.value); else if (ev.target.dataset.ma) { var v = +ev.target.value, m = ev.target.dataset.ma; if (v < 0) delete G.cot[m]; else G.cot[m] = v; if (m === 'ten') delete G.cot.ten2; xem(); } });
        nap(tot);
      },
      nut: [{ t: 'Hủy', v: null }, { t: cfg.nut || '✔ Nhập', lop: 'luc', gt: function (k) { return k._kq || false; } }]
    }).then(function (v) { var k = document.querySelector('.tx-hop'); if (k && k._doi) { k.removeEventListener('change', k._doi); k._doi = null; } return v; });
  };
})();
