/* Luyện thi Toán Kangaroo IKMC – Góc Học Tập (gochoctap.vn) · GIAO DIỆN (bản 15, 23/12/2026: dùng cho cả lớp 5–6 (/ikmc-5-6); năm không có lời giải ghi “Đáp án” thay cho “Lời giải”; bản 14, 22/12/2026: /ikmc thành trang chọn lớp, lớp 1–2 ở /ikmc-1-2; thanh bên có liên kết “Chọn lớp khác”, ghi lớp vừa học vào ikmc_lop_gan; bản 13: dùng chung cho lớp 1–2 và lớp 3–4 (/ikmc-3-4) theo cấu hình T.LOP; bản 12: Đề theo năm dùng chung màn làm bài với Thi thử, có ảnh từng câu; Đề theo năm 2019–2026 có sẵn đáp án, lời giải (ikmc-nam.js), tải PDF bài làm; lớp phiếu trả lời, luyện tuỳ chọn, đề mẫu chuyển sang tm- dùng chung với /timo; lớp CSS màn làm bài chuyển sang tm- dùng chung với /timo)
 * Cùng khung với mục TIMO: chương trình luyện 8 chủ đề, 47 dạng × 2 mức, màn chơi từng câu có sao, kiểm tra chủ đề,
 * thi thử (18 câu lớp 1–2, 24 câu lớp 3–4) chấm theo cách tính điểm của kì thi (có trừ điểm câu sai), 10 đề mẫu kèm PDF, tạo đề & in,
 * nối mô-đun Bộ sưu tập (sticker · danh hiệu · huy hiệu) qua môn T.LOP.mon ('ikmc-1' hoặc 'ikmc-3').
 * Tiến độ lưu localStorage theo học sinh đang đăng nhập ở Góc Học Tập (hoặc 'khach').
 */
(function () {
  'use strict';
  var T = window.IKMC, app = document.getElementById('tmApp');
  if (!T || !app) return;
  var CD = T.CD, DANG = T.DANG, esc = T.esc;
  var BST = (window.BoSuuTap && window.BoSuuTap.khoiTao) ? window.BoSuuTap : null;
  var L = T.LOP, MON = L.mon, SO_BAI = DANG.reduce(function (t, d) { return t + d.length; }, 0), SAO_MAX = SO_BAI * 6 + CD.length * 3 + 3, CHU = 'ABCDE', soVi = T.soVi;
  function saoCD(i) { return DANG[i].length * 6 + 3; }
  var NGUON_BTC = 'https://kangaroo-math.vn/', DE_BTC_2022 = 'https://kangaroo-math.vn/pdf/IKMC_1_2.pdf';
  var LOP_TEN = 'lớp ' + L.ten, M_CAU = T.SO_CAU / 3, TEP = L.tep, CO_ANH = L.namAnh !== false;
  function phanCau(p) { return 'câu ' + (p * M_CAU + 1) + '–' + (p + 1) * M_CAU; }
  var GIAM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lưu trữ ---------- */
  function docLS(k, md) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? md : v; } catch (e) { return md; } }
  function ghiLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ bị chặn */ } }
  ghiLS('ikmc_lop_gan', L.ma); // trang chọn lớp /ikmc đánh dấu lớp vừa học
  function docTK() {
    try {
      var dn = JSON.parse(sessionStorage.getItem('toan_dn') || localStorage.getItem('toan_dn') || 'null');
      var hs = JSON.parse(localStorage.getItem('gc_hoc_sinh') || 'null') || {};
      if (dn && dn.sdt && dn.pass) return { sdt: dn.sdt, pass: dn.pass, tenHs: hs.ten || '', gioiTinh: hs.gt || '' };
    } catch (e) { /* bỏ qua */ }
    return null;
  }
  var TK = docTK(), KHOA = BST ? BST.chuanKhoaHS(TK) : 'khach', KHO = L.kho + '_td_v1_' + KHOA;
  var TD = docLS(KHO, null) || {};
  function chuanTD() {
    ['bai', 'kt', 'ktDiem', 'yt', 'dung'].forEach(function (k) { TD[k] = TD[k] || {}; });
    TD.nam = TD.nam || {}; TD.thi = TD.thi || { sao: 0, diem: 0, so: 0, qua: 0 }; TD.ls = TD.ls || []; TD.ngay = TD.ngay || [];
  }
  chuanTD();
  function luu() { ghiLS(KHO, TD); if (DBTD) DBTD.daDoi(); }
  /* Đồng bộ lên máy chủ khi đã đăng nhập (dong-bo-tu-duy.js): bản máy chủ về thì gộp, lưu, vẽ lại */
  var DBTD = null, DA_VE = false;
  if (window.DongBoTuDuy) DBTD = window.DongBoTuDuy.khoiTao({ mon: MON, tk: TK, lay: function () { return TD; },
    nap: function (m) { Object.keys(TD).forEach(function (k) { delete TD[k]; }); Object.assign(TD, m); chuanTD(); ghiLS(KHO, TD); if (DA_VE) { capNhatBST(true); if (typeof G === 'undefined' || !G) ve(); } } });
  var CAI = docLS(L.kho + '_cai_dat_v1', {}) || {};
  if (CAI.songNgu === undefined) CAI.songNgu = true;
  if (CAI.am === undefined) CAI.am = true;

  /* ---------- Tiện ích ---------- */
  function mmss(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function haiSo(n) { return (n < 10 ? '0' : '') + n; }
  function homNay() { var d = new Date(); return d.getFullYear() + '-' + haiSo(d.getMonth() + 1) + '-' + haiSo(d.getDate()); }
  function ngayGio(t) { var d = new Date(t); return haiSo(d.getDate()) + '/' + haiSo(d.getMonth() + 1) + ' ' + haiSo(d.getHours()) + ':' + haiSo(d.getMinutes()); }
  function maMoi() { return 100000 + Math.floor(Math.random() * 900000); }
  function hatGiong() { return Math.floor(Math.random() * 4294967296); }
  function kBai(cd, dg) { return DANG[cd][dg].ma; } // mã dạng cố định, không đổi khi chia lại chủ đề
  function saoBai(cd, dg) { var s = TD.bai[kBai(cd, dg)] || [0, 0]; return [s[0] || 0, s[1] || 0]; }
  function optDai(q) { return q.opts.some(function (t) { return t.length > 7; }); }
  function tinh() {
    var o = { sao: 0, soBai: 0, baSao: 0, thuThach: 0, phan3: 0, cd: [] };
    CD.forEach(function (c, i) {
      var x = { sao: 0, hoc: 0, kt: TD.kt[c.ma] || 0 };
      DANG[i].forEach(function (d, j) {
        var s = saoBai(i, j);
        x.sao += s[0] + s[1];
        if (s[0] + s[1] > 0) { x.hoc++; o.soBai++; }
        if (s[0] >= 3) o.baSao++;
        if (s[1] >= 3) o.baSao++;
        if (s[1] > 0) o.thuThach++;
      });
      x.sao += x.kt; if (x.kt >= 3) o.baSao++; if (x.kt > 0) o.thuThach++;
      o.sao += x.sao; o.cd.push(x);
    });
    o.sao += TD.thi.sao || 0; if ((TD.thi.sao || 0) >= 3) o.baSao++;
    o.thuThach += TD.thi.qua || 0;
    return o;
  }
  function chuoiNgay() {
    if (bst.kq && bst.kq.tong) return bst.kq.tong.chuoiHienTai || 0;
    var n = 0, d = new Date(), co = function (x) { return TD.ngay.indexOf(x.getFullYear() + '-' + haiSo(x.getMonth() + 1) + '-' + haiSo(x.getDate())) >= 0; };
    if (!co(d)) d.setDate(d.getDate() - 1);
    while (co(d)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function baiTiep() { // bài nên học tiếp: dạng chưa có sao Cơ bản → chưa có sao Nâng cao
    var i, j, m;
    for (m = 0; m < 2; m++) for (i = 0; i < CD.length; i++) for (j = 0; j < DANG[i].length; j++) if (!saoBai(i, j)[m]) return { cd: i, dg: j, cao: m === 1 };
    return null;
  }

  /* ---------- Hình vẽ ---------- */
  var IC = {
    nha: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    but: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
    thi: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6M8.5 10h7M8.5 14h3.5"/><path d="M13 17.5l1.6 1.5 3-3.6"/>',
    in_: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    sach: '<path d="M4 5.5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5z"/><path d="M12 7v13"/>',
    cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5a3 3 0 0 0 3 4M16 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
    lua: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 1.8 2.6C10.5 8.5 11 5.5 12 3z"/>',
    lui: '<path d="M15 5l-7 7 7 7"/>', toi: '<path d="M9 5l7 7-7 7"/>', xuong: '<path d="M5 9l7 7 7-7"/>',
    loa: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    tat: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    co: '<path d="M6 21V4M6 5h11l-2 3.5 2 3.5H6"/>',
    bieu: '<path d="M5 20v-8M12 20V5M19 20v-5"/>',
    tim: '<path d="M12 20s-7-4.3-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.500C19 15.700 12 20 12 20z"/>',
    dung: '<path d="M5 12.5l4.5 4.500L19 7.500"/>', sai: '<path d="M6 6l12 12M18 6L6 18"/>',
    choi: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', dongho: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 3h5"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>'
  };
  function ic(n) { return '<svg class="tm-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; }
  var SAO_D = 'M12 2.6l2.9 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500 6.100 20.600l1.200-6.500L2.500 9.500l6.600-.900z';
  function sao(bat, lop) { return '<svg class="tm-sao' + (bat ? ' bat' : '') + (lop ? ' ' + lop : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SAO_D + '"/></svg>'; }
  function baSao(n, lop) { return '<span class="tm-3sao' + (lop ? ' ' + lop : '') + '" role="img" aria-label="' + n + ' trên 3 sao">' + sao(n >= 1) + sao(n >= 2) + sao(n >= 3) + '</span>'; }
  var VUONG_MIEN = '<svg viewBox="0 0 64 48" aria-hidden="true"><ellipse cx="32" cy="27" rx="27" ry="18" fill="#0d9488" stroke="#99f6e4" stroke-width="2"/><path d="M13 37h10v-7h10v-7h10v-7h9" fill="none" stroke="#fde047" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 6l2.300 4.700 5.200.700-3.800 3.600 1 5.100L19 17.600 14.300 20.100l1-5.100-3.800-3.600 5.200-.700z" fill="#fff" stroke="#0f766e" stroke-width="1"/></svg>';
  var TEN_LUA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3c8 6 11 15 9 26H15C13 18 16 9 24 3z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><path d="M24 3c3.300 2.500 5.800 5.800 7.300 9.500H16.700C18.200 8.800 20.700 5.500 24 3z" fill="#ef4444"/><circle cx="24" cy="18" r="4.200" fill="#38bdf8" stroke="#0369a1" stroke-width="1.500"/><path d="M15 24l-6 8 7-1.500zM33 24l6 8-7-1.500z" fill="#ef4444"/><path d="M19 30h10l-2 5h-6z" fill="#64748b"/><path d="M21 35c0 4 3 5 3 9 0-4 3-5 3-9z" fill="#fb923c"/></svg>';
  var BIEU_CD = [
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#1668e3"/><path d="M13 22h18M22 13v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#0b7285"/><rect x="11" y="9" width="22" height="27" rx="3" fill="#fff"/><path d="M15 16h14M15 22h14M15 28h9" stroke="#0b7285" stroke-width="2.600" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#7c3aed"/><circle cx="12" cy="22" r="4.500" fill="#fff"/><rect x="18" y="17.500" width="9" height="9" rx="1.500" fill="#ffd43b"/><circle cx="33" cy="22" r="4.500" fill="#fff"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#c2255c"/><path d="M11 16h20m-5-5 5 5-5 5M33 29H13m5-5-5 5 5 5" fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#e67700"/><path d="M10 10h24v24H10zM22 10v24M10 22h24" fill="none" stroke="#fff" stroke-width="2.800" stroke-linejoin="round"/><rect x="11.500" y="11.500" width="9" height="9" fill="#ffe066"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#d9480f"/><path d="M31 15a11 11 0 1 0 2 9" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M33 8v8h-8" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#5f3dc4"/><path d="M22 9 34 15v14l-12 6-12-6V15z" fill="#d0bfff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M10 15l12 6 12-6M22 21v14" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="38" height="38" rx="11" fill="#2b8a3e"/><circle cx="22" cy="22" r="13" fill="#fff"/><path d="M22 14v8l6 4" fill="none" stroke="#2b8a3e" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  ];

  /* ---------- Âm thanh & hiệu ứng (GameFX dùng chung) ---------- */
  function fx() { return window.GameFX || null; }
  function am(loai, i) {
    var g = fx(); if (!CAI.am || !g || !g.sound) return;
    try {
      if (loai === 'dung') g.sound.playSuccess();
      else if (loai === 'cham') g.sound.playTap();
      else if (loai === 'sao') g.sound.playStarDing(i || 0);
      else if (loai === 'cup') g.sound.playWinFanfare();
      else if (loai === 'sai') {
        g.sound.init(); var c = g.sound.ctx; if (!c) return;
        var t = c.currentTime, o = c.createOscillator(), ga = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.22);
        ga.gain.setValueAtTime(0.14, t); ga.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        o.connect(ga); ga.connect(c.destination); o.start(t); o.stop(t + 0.27);
      }
    } catch (e) { /* trình duyệt chặn âm thanh */ }
  }
  function khen(el) {
    var g = fx(); if (!g || GIAM || !el) return;
    try { var r = el.getBoundingClientRect(); g.sparkle(r.left + r.width / 2, r.top + r.height / 2, 12); g.praise(r.left + r.width / 2, r.top - 6); } catch (e) { /* bỏ qua */ }
  }

  /* ---------- Bộ sưu tập (sticker · danh hiệu · huy hiệu) ---------- */
  var bst = { khoi: false, kq: null };
  function duLieuBST() {
    var t = tinh();
    return { tk: TK, sao: t.sao, soBai: t.soBai, tongBai: SO_BAI, soBaSao: t.baSao, soThuThach: t.thuThach, thongKe: { ngayHoc: TD.ngay } };
  }
  function capNhatBST(imLang) {
    if (!BST) return;
    var dl = duLieuBST();
    try {
      if (!bst.khoi) { bst.khoi = true; BST.khoiTao({ mon: MON, nutId: '', nutPhuId: '', tk: TK, duLieu: dl }); bst.kq = BST.capNhat(dl, { imLang: true }); }
      else bst.kq = BST.capNhat(dl, { imLang: !!imLang });
    } catch (e) { /* mô-đun Bộ sưu tập lỗi thì trang vẫn chạy */ }
  }
  function ghiLuot(toiDa) {
    var h = homNay();
    if (TD.ngay.indexOf(h) < 0) { TD.ngay.push(h); TD.ngay = TD.ngay.slice(-400); }
    luu();
    if (BST) try { BST.ghiNhanLuotHoc({ diemToiDa: !!toiDa, demNgay: true }); } catch (e) { /* bỏ qua */ }
  }

  /* ================= TRANG CHÍNH ================= */
  var S = { view: 'home', tab: 'ct', mo: {}, thiMa: maMoi(), in_: { ma: maMoi(), so: 1, phieu: true, dapAn: true, loiGiai: false }, nam: null, tuy: { so: CD.map(function () { return 2; }), muc: 'tron' }, xem: null };
  var VIEW = { 'tong-quan': 'home', 'thi-thu': 'thi', 'tao-de': 'in', 'de-mau': 'chuan', 'de-theo-nam': 'nam', 'luyen-tuy-chon': 'tuy', 'tien-do': 'td', 'xem-lai': 'xem' };
  var HASH = { home: 'tong-quan', thi: 'thi-thu', 'in': 'tao-de', chuan: 'de-mau', nam: 'de-theo-nam', tuy: 'luyen-tuy-chon', td: 'tien-do', xem: 'xem-lai' };
  (function () { var t = baiTiep(); S.mo[t ? t.cd : 0] = true; })();

  function vSide() {
    var kq = bst.kq, dh = kq && kq.danhHieu, t = tinh();
    var muc = [['home', 'nha', 'Trang chủ'], ['ct', 'but', 'Luyện tập'], ['tuy', 'co', 'Luyện tuỳ chọn'], ['thi', 'thi', 'Thi thử'], ['in', 'in_', 'Tạo đề & in'], ['chuan', 'sach', 'Đề mẫu & PDF'], ['nam', 'dongho', 'Đề theo năm'], ['td', 'bieu', 'Tiến độ']];
    var h = '<aside class="tm-side no-print" aria-label="Điều hướng Toán Kangaroo IKMC ' + LOP_TEN + '"><a class="tm-side-ve" href="/ikmc" title="Về trang chọn lớp Kangaroo IKMC">' + ic('lui') + 'Chọn lớp khác</a>' +
      '<div class="tm-brand">' + VUONG_MIEN + '<b>Toán Kangaroo</b><span>IKMC · LỚP ' + L.ten + '</span></div><nav>';
    muc.forEach(function (m) {
      var bat = m[0] === S.view || (m[0] === 'ct' && false);
      h += '<button type="button" class="tm-side-nut' + (bat ? ' bat' : '') + '" data-a="view" data-v="' + m[0] + '"' + (bat ? ' aria-current="page"' : '') + '>' + ic(m[1]) + '<span>' + m[2] + '</span></button>';
    });
    h += '<button type="button" class="tm-side-nut" data-a="bst">' + ic('cup') + '<span>Thành tích</span>' + (kq ? '<em>' + kq.soStickerMo + '/' + kq.tongSticker + '</em>' : '') + '</button></nav>';
    h += '<button type="button" class="tm-hang" data-a="bst" title="Xem Bộ sưu tập & Huy hiệu">';
    if (dh) {
      h += '<span class="tm-hang-vong" style="--pt:' + dh.pct + '"><span class="tm-hang-bieu">' + dh.hienTai.svg + '</span></span>' +
        '<small>DANH HIỆU ' + dh.hienTai.lv + '/5 · ' + dh.pct + '%</small><b>' + esc(dh.hienTai.ten) + '</b>' +
        '<i>' + (dh.tiepTheo ? 'Còn ' + dh.conLai + ' ' + dh.donVi + ' lên cấp ' + dh.tiepTheo.lv : 'Đã đạt cấp cao nhất') + '</i>' +
        '<span class="tm-thanh"><span style="width:' + dh.pct + '%"></span></span>';
    } else {
      h += '<span class="tm-hang-vong" style="--pt:' + Math.round(t.sao * 100 / SAO_MAX) + '"><span class="tm-hang-bieu">' + sao(true) + '</span></span><small>TỔNG NGÔI SAO</small><b>' + t.sao + '/' + SAO_MAX + '</b>';
    }
    return h + '</button></aside>';
  }
  function vDau() {
    var kq = bst.kq, ten = TK && TK.tenHs ? 'Bé ' + TK.tenHs : (TK ? 'Học sinh' : 'Khách');
    return '<header class="tm-dau no-print"><div class="tm-dau-ten"><span class="tm-dau-bieu">' + TEN_LUA + '</span><div><h1>Toán Kangaroo IKMC ' + LOP_TEN + '</h1><p>' + L.cap + ' · ' + CD.length + ' chủ đề · ' + SO_BAI + ' dạng bài · thi thử ' + T.SO_CAU + ' câu · 10 đề mẫu có PDF</p></div></div>' +
      '<div class="tm-dau-chip"><a class="tm-chip ik-doi-lop" href="/ikmc" title="Về trang chọn lớp Kangaroo IKMC">' + ic('lui') + '<b>Đổi lớp</b></a><button type="button" class="tm-chip lua" data-a="view" data-v="td" title="Chuỗi ngày học liên tiếp">' + ic('lua') + '<b>' + chuoiNgay() + ' ngày</b></button>' +
      '<button type="button" class="tm-chip cup" data-a="bst" title="Mở Bộ sưu tập & Huy hiệu">' + ic('cup') + '<b>' + (kq ? kq.soStickerMo + '/' + kq.tongSticker : tinh().sao + ' sao') + '</b></button>' +
      '<label class="tm-chip gat" title="Hiện thêm đề bài tiếng Anh"><input type="checkbox" id="tmSongNgu"' + (CAI.songNgu ? ' checked' : '') + '><span>Song ngữ</span></label>' +
      '<button type="button" class="tm-chip tron" data-a="am" aria-pressed="' + (CAI.am ? 'true' : 'false') + '" aria-label="' + (CAI.am ? 'Tắt âm thanh' : 'Bật âm thanh') + '">' + ic(CAI.am ? 'loa' : 'tat') + '</button>' +
      htmlNutTK() +
      '</div></header>';
  }
  function vBang() {
    var t = tinh(), tiep = baiTiep(), pt = Math.round(t.soBai * 100 / SO_BAI), cn = chuoiNgay();
    var tenTiep = tiep ? 'Dạng ' + (tiep.dg + 1) + '. ' + DANG[tiep.cd][tiep.dg].ten + (tiep.cao ? ' · Nâng cao' : '') : 'Thi thử toàn đề ' + T.SO_CAU + ' câu';
    return '<section class="tm-bang" aria-label="Tổng quan học tập"><div class="tm-o td"><div class="tm-o-dau">' + ic('bieu') + '<b>Tiến độ luyện tập</b><span class="tm-pt">' + pt + '%</span></div>' +
      '<span class="tm-thanh"><span style="width:' + pt + '%"></span></span><div class="tm-o-chan"><span>Đã học: ' + t.soBai + '/' + SO_BAI + ' dạng</span><span>' + sao(true) + ' Trọn 3 sao: <b>' + t.baSao + '/' + (SO_BAI * 2 + CD.length + 1) + '</b></span></div></div>' +
      '<div class="tm-o sao">' + sao(true, 'to') + '<div><b>' + t.sao + '<small>/' + SAO_MAX + '</small></b><span>Tổng ngôi sao</span></div></div>' +
      '<div class="tm-o ngay">' + ic('lua') + '<div><b>' + cn + ' ngày</b><span>' + (cn ? 'Học liên tiếp' : 'Bắt đầu hôm nay!') + '</span></div></div>' +
      '<button type="button" class="tm-cta" data-a="' + (tiep ? 'choi' : 'view') + '"' + (tiep ? ' data-cd="' + tiep.cd + '" data-dg="' + tiep.dg + '" data-cao="' + (tiep.cao ? 1 : 0) + '"' : ' data-v="thi"') + '>' +
      '<span class="tm-cta-nut">' + ic('choi') + '</span><span><b>' + (t.soBai ? 'Tiếp tục luyện' : 'Bắt đầu luyện') + '</b><small>' + esc(tenTiep) + '</small></span>' + ic('toi') + '</button></section>';
  }
  function hangBai(cd, dg, tiep) {
    var s = saoBai(cd, dg), d = DANG[cd][dg], k = kBai(cd, dg), xong = s[0] > 0, laTiep = tiep && tiep.cd === cd && tiep.dg === dg;
    return '<div class="tm-hang-bai' + (laTiep ? ' tiep' : '') + (xong ? ' xong' : '') + '"><span class="tm-tt">' + (laTiep ? ic('choi') : xong ? ic('dung') : dg + 1) + '</span>' +
      '<div class="tm-hb-nd"><div class="tm-hb-ten">Dạng ' + (dg + 1) + '. ' + esc(d.ten) + (laTiep ? '<span class="tm-the">Tiếp theo</span>' : '') + '</div>' +
      '<div class="tm-hb-sao"><span>Cơ bản ' + baSao(s[0]) + '</span><span>Nâng cao ' + baSao(s[1]) + '</span></div></div>' +
      '<div class="tm-hb-nut"><button type="button" class="tm-yt' + (TD.yt[k] ? ' bat' : '') + '" data-a="yt" data-k="' + k + '" aria-pressed="' + (TD.yt[k] ? 'true' : 'false') + '" aria-label="Yêu thích dạng ' + (dg + 1) + '">' + ic('tim') + '</button>' +
      '<button type="button" class="tm-nut xanh" data-a="choi" data-cd="' + cd + '" data-dg="' + dg + '" data-cao="0">' + (xong ? 'Luyện lại' : 'Luyện ngay') + '</button>' +
      '<button type="button" class="tm-nut vien" data-a="choi" data-cd="' + cd + '" data-dg="' + dg + '" data-cao="1">Nâng cao</button></div></div>';
  }
  function vChuongTrinh() {
    var t = tinh(), tiep = baiTiep(), tab = S.tab, h = '';
    var loc = function (cd, dg) { var s = saoBai(cd, dg); return tab === 'dh' ? s[0] + s[1] > 0 : tab === 'yt' ? !!TD.yt[kBai(cd, dg)] : true; };
    if (tab !== 'ct') {
      var ds = '', dem = 0;
      CD.forEach(function (c, i) { for (var j = 0; j < DANG[i].length; j++) if (loc(i, j)) { dem++; ds += '<div class="tm-loc-cd" style="--cd:' + c.mau + '">' + hangBai(i, j, null) + '</div>'; } });
      return '<section class="tm-khung" id="tmCT"><div class="tm-khung-dau"><h2>' + (tab === 'dh' ? 'Bài đã học' : 'Bài yêu thích') + ' <small>(' + dem + ')</small></h2><button type="button" class="tm-nut vien" data-a="tab" data-t="ct">' + ic('lui') + 'Chương trình luyện</button></div>' +
        (dem ? '<div class="tm-ds-loc">' + ds + '</div>' : '<p class="tm-trong">' + (tab === 'dh' ? 'Em chưa học bài nào. Bấm “Bắt đầu luyện” ở trên để làm bài đầu tiên.' : 'Chưa có bài yêu thích. Bấm hình trái tim cạnh tên bài để lưu lại những dạng em muốn luyện thêm.') + '</p>') + '</section>';
    }
    h = '<section class="tm-khung" id="tmCT"><div class="tm-khung-dau"><h2>Chương trình luyện</h2><span class="tm-phu">Mỗi bài 10 câu · đúng 9 câu trở lên được 3 sao</span></div>';
    CD.forEach(function (c, i) {
      var x = t.cd[i], mo = !!S.mo[i], pt = Math.round(x.sao * 100 / saoCD(i));
      h += '<div class="tm-cd' + (mo ? ' mo' : '') + '" style="--cd:' + c.mau + ';--cd2:' + c.mau2 + '"><div class="tm-cd-dau" role="button" tabindex="0" data-a="mo" data-cd="' + i + '" aria-expanded="' + mo + '">' +
        '<span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><span class="tm-cd-so">' + (i + 1) + '</span><span class="tm-cd-tt"><b>' + c.vi + ' <i lang="en">' + c.en + '</i></b>' +
        '<span class="tm-cd-tien"><span class="tm-thanh"><span style="width:' + pt + '%"></span></span><em>Đã học: ' + x.hoc + '/' + DANG[i].length + ' dạng · ' + x.sao + '/' + saoCD(i) + '★</em></span></span>' +
        '<span class="tm-cd-mui">' + ic('xuong') + '</span></div>';
      if (mo) {
        h += '<div class="tm-cd-than">';
        for (var j = 0; j < DANG[i].length; j++) h += hangBai(i, j, tiep);
        h += '<div class="tm-hang-bai kt"><span class="tm-tt">' + ic('thi') + '</span><div class="tm-hb-nd"><div class="tm-hb-ten">Kiểm tra chủ đề ' + (i + 1) + '</div>' +
          '<div class="tm-hb-sao"><span>10 câu · ' + T.PHUT_KT + ' phút</span><span>Điểm cao ' + baSao(x.kt) + (TD.ktDiem[c.ma] != null ? ' <b>' + TD.ktDiem[c.ma] + '/10</b>' : '') + '</span></div></div>' +
          '<div class="tm-hb-nut"><button type="button" class="tm-nut vang" data-a="kt" data-cd="' + i + '">Vào kiểm tra</button></div></div></div>';
      }
      h += '</div>';
    });
    h += '<div class="tm-thi-dai"><span class="tm-thi-bieu">' + ic('cup') + '</span><div><b>THI THỬ TOÀN ĐỀ</b><span>' + T.SO_CAU + ' câu, 3 phần (3 – 4 – 5 điểm) · ' + T.PHUT + ' phút · ' + baSao(TD.thi.sao || 0) +
      (TD.thi.so ? ' · Điểm cao nhất <b>' + soVi(TD.thi.diem) + '/' + T.DIEM_MAX + '</b>' : '') + '</span></div><button type="button" class="tm-nut vang" data-a="view" data-v="thi">Vào phòng thi</button></div>';
    return h + '</section>';
  }
  function vHome() {
    var kq = bst.kq, t = tinh();
    var o = [['ct', 'sach', 'Chương trình', ''], ['dh', 'dung', 'Bài đã học', t.soBai || ''], ['yt', 'tim', 'Yêu thích', Object.keys(TD.yt).filter(function (k) { return TD.yt[k]; }).length || '']];
    var h = vDau() + vBang() + '<div class="tm-o-tab no-print" role="tablist" aria-label="Lọc bài luyện">';
    o.forEach(function (x) { h += '<button type="button" role="tab" aria-selected="' + (S.tab === x[0]) + '" class="tm-o-t ' + x[0] + (S.tab === x[0] ? ' bat' : '') + '" data-a="tab" data-t="' + x[0] + '">' + ic(x[1]) + '<span>' + x[2] + '</span>' + (x[3] !== '' ? '<em>' + x[3] + '</em>' : '') + '</button>'; });
    h += '<button type="button" class="tm-o-t td" data-a="view" data-v="td">' + ic('bieu') + '<span>Tiến độ</span></button>' +
      '<button type="button" class="tm-o-t tt" data-a="bst">' + ic('cup') + '<span>Thành tích</span>' + (kq ? '<em>' + kq.soStickerMo + '/' + kq.tongSticker + '</em>' : '') + '</button></div>';
    return h + vChuongTrinh();
  }

  /* ----- Thi thử: màn chuẩn bị ----- */
  function vThi() {
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Thi thử toàn đề</h2><span class="tm-phu">Khung đề IKMC ' + L.capNho + ' (' + LOP_TEN + ')</span></div>' +
      '<div class="tm-thi-o"><ul class="tm-luat"><li><b>' + T.SO_CAU + ' câu</b> trắc nghiệm, mỗi câu 5 đáp án A–E, chia 3 phần: Phần A (' + phanCau(0) + ') 3 điểm, Phần B (' + phanCau(1) + ') 4 điểm, Phần C (' + phanCau(2) + ') 5 điểm.</li><li>Thời gian <b>' + T.PHUT + ' phút</b>. Hết giờ hệ thống tự nộp bài.</li>' +
      '<li>Em có sẵn <b>' + T.DIEM_GOC + ' điểm</b>. Trả lời sai bị trừ một phần tư số điểm của câu (0,75 – 1 – 1,25 điểm), bỏ trống thì không bị trừ. Tối đa <b>' + T.DIEM_MAX + ' điểm</b>.</li>' +
      '<li>Từ ' + T.DIEM_MAX * 0.9 + ' điểm được 3 sao, từ ' + T.DIEM_MAX * 0.7 + ' điểm 2 sao, từ ' + T.DIEM_MAX * 0.5 + ' điểm 1 sao (mốc sao của Góc Học Tập). Nộp bài xong xem được lời giải từng câu.</li></ul>' +
      '<div class="tm-ma"><label for="tmMa">Mã đề</label><input id="tmMa" type="text" inputmode="numeric" maxlength="6" value="' + S.thiMa + '"><button type="button" class="tm-nut vien" data-a="ma-moi">Đổi mã khác</button></div>' +
      '<p class="tm-phu">Cùng một mã đề luôn ra cùng một đề, tiện cho cả lớp làm chung hoặc làm lại. Mười đề mẫu có sẵn tệp PDF nằm ở mục <button type="button" class="tm-lk" data-a="view" data-v="chuan">Đề mẫu & PDF</button>.</p>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="thi-bat-dau">' + ic('choi') + 'Bắt đầu làm bài</button><button type="button" class="tm-nut vien" data-a="in-ma">' + ic('in_') + 'In đề này ra giấy</button></div></div></section>';
    h += '<section class="tm-khung"><div class="tm-khung-dau"><h2>Lịch sử thi thử</h2></div>';
    if (!TD.ls.length) h += '<p class="tm-trong">Chưa có bài thi nào. Sau mỗi lần nộp bài, điểm và thời gian làm sẽ hiện ở đây.</p>';
    else {
      h += '<div class="tm-bang-khung"><table class="tm-bang-ls"><thead><tr><th>Ngày</th><th>Mã đề</th><th>Điểm</th><th>Sao</th><th>Đúng</th><th>Sai</th><th>Bỏ trống</th><th>Thời gian</th>' + CD.map(function (c) { return '<th title="' + c.vi + '">' + c.ma.toUpperCase() + '</th>'; }).join('') + '<th></th></tr></thead><tbody>';
      TD.ls.slice(0, 12).forEach(function (r) {
        h += '<tr><td>' + ngayGio(r.t) + '</td><td>' + r.ma + '</td><td><b>' + soVi(r.diem) + '</b></td><td>' + baSao(r.sao || 0) + '</td><td>' + r.dung + '</td><td>' + r.sai + '</td><td>' + r.bo + '</td><td>' + mmss(r.tg) + '</td>' + CD.map(function (c, i) { var v = r.cd.length === CD.length ? r.cd[i] : null; return '<td>' + (v ? v[0] + '/' + v[1] : '–') + '</td>'; }).join('') +
          '<td><button type="button" class="tm-lk" data-a="lam-lai" data-ma="' + r.ma + '">Làm lại</button></td></tr>';
      });
      h += '</tbody></table></div><p class="tm-phu">' + CD.map(function (c) { return c.ma.toUpperCase() + ': ' + c.vi; }).join(' · ') + '. Bài thi làm trước khi chia ' + CD.length + ' chủ đề như hiện nay không có số liệu theo chủ đề (–).</p>';
    }
    return h + '</section>';
  }

  /* ----- Tiến độ ----- */
  function vTd() {
    var t = tinh(), h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Tiến độ học</h2><span class="tm-phu">' + t.sao + '/' + SAO_MAX + ' sao · ' + chuoiNgay() + ' ngày học liên tiếp · ' + TD.ngay.length + ' ngày đã học</span></div><div class="tm-td-luoi">';
    CD.forEach(function (c, i) {
      var x = t.cd[i], d = TD.dung[c.ma] || [0, 0], pt = d[1] ? Math.round(d[0] * 100 / d[1]) : 0;
      h += '<div class="tm-td-o" style="--cd:' + c.mau + '"><div class="tm-td-dau"><span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><b>' + c.vi + '</b></div>' +
        '<dl><div><dt>Ngôi sao</dt><dd>' + x.sao + '/' + saoCD(i) + '</dd></div><div><dt>Dạng đã học</dt><dd>' + x.hoc + '/' + DANG[i].length + '</dd></div><div><dt>Kiểm tra</dt><dd>' + (TD.ktDiem[c.ma] != null ? TD.ktDiem[c.ma] + '/10' : 'Chưa làm') + '</dd></div></dl>' +
        '<div class="tm-td-ti"><span>Tỉ lệ làm đúng</span><b>' + (d[1] ? pt + '% (' + d[0] + '/' + d[1] + ' câu)' : 'Chưa có số liệu') + '</b></div><span class="tm-thanh"><span style="width:' + pt + '%"></span></span>' +
        '<button type="button" class="tm-nut vien" data-a="luyen-cd" data-cd="' + i + '">Luyện chủ đề này</button></div>';
    });
    h += '</div><p class="tm-phu tm-ghi">' + (TK && DBTD && DBTD.bat ? 'Tiến độ IKMC lưu trên máy này và trên máy chủ theo tài khoản học sinh, đăng nhập ở máy khác vẫn thấy đủ sao và lịch sử thi. ' + esc(DBTD.trangThai()) + '.' : TK ? 'Tiến độ IKMC lưu trên máy này theo tài khoản học sinh đang đăng nhập.' : 'Khách vẫn luyện và thi thử thoải mái, tiến độ chỉ lưu trên máy này. <button type="button" class="tm-lk" data-a="dang-nhap">Đăng nhập</button> để tiến độ lưu lên máy chủ theo tên bé, đổi máy vẫn còn.') + '</p></section>';
    return h;
  }

  /* ----- Tạo đề & in (phiếu đề do T.giayHTML dựng, dùng chung với bộ PDF đề mẫu) ----- */
  (function () { var st = document.createElement('style'); st.textContent = T.GIAY_CSS; document.head.appendChild(st); })();
  function tuyIn() { var I = S.in_; return { songNgu: CAI.songNgu, phieu: I.phieu, dapAn: I.dapAn, loiGiai: I.loiGiai }; }
  function haiChu(n) { return (n < 10 ? '0' : '') + n; }
  function dsMa() { var I = S.in_, a = [], i; for (i = 0; i < (I.so || 1); i++) a.push(((I.ma + i - 1) % 999999) + 1); return a; }
  function vIn() {
    var I = S.in_;
    return '<section class="tm-khung no-print"><div class="tm-khung-dau"><h2>Tạo đề & in</h2><span class="tm-phu">Sinh một đề hoặc cả bộ đề theo đúng khung ' + T.SO_CAU + ' câu, 3 phần</span></div>' +
      '<div class="tm-ma"><label for="tmInMa">Mã đề</label><input id="tmInMa" type="text" inputmode="numeric" maxlength="6" value="' + I.ma + '"><button type="button" class="tm-nut vien" data-a="in-moi">Tạo đề mới</button></div>' +
      '<div class="tm-ma"><label for="tmInSo">Số đề trong bộ</label><select id="tmInSo">' + [1, 3, 5, 10].map(function (n) { return '<option value="' + n + '"' + (I.so === n ? ' selected' : '') + '>' + (n === 1 ? '1 đề' : n + ' đề (mã ' + I.ma + '–' + (I.ma + n - 1) + ')') + '</option>'; }).join('') + '</select>' +
      '<a class="tm-nut vien" href="/' + TEP + '-phieu-tra-loi-' + T.SO_CAU + '.pdf" download>Tải phiếu trả lời (PDF)</a></div>' +
      '<div class="tm-tuy"><label><input type="checkbox" id="tmInPh"' + (I.phieu ? ' checked' : '') + '> Kèm phiếu trả lời và bảng chấm điểm (trang riêng)</label><label><input type="checkbox" id="tmInDa"' + (I.dapAn ? ' checked' : '') + '> Kèm bảng đáp án (trang riêng)</label><label><input type="checkbox" id="tmInLg"' + (I.loiGiai ? ' checked' : '') + '> Kèm lời giải chi tiết</label></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam" data-a="in">' + ic('in_') + 'In / Lưu PDF</button><button type="button" class="tm-nut vien" data-a="tai">Tải tệp đề (.html)</button><button type="button" class="tm-nut vien" data-a="lam-lai" data-ma="' + I.ma + '">Làm đề này trực tuyến</button></div>' +
      '<p class="tm-phu">Muốn có tệp PDF của đề vừa tạo: bấm “In / Lưu PDF”, ở mục Máy in chọn “Lưu dưới dạng PDF”. Bật hoặc tắt “Song ngữ” ở trang chủ để in kèm tiếng Anh. Cần tệp PDF có sẵn? <button type="button" class="tm-lk" data-a="view" data-v="chuan">Tải 10 đề mẫu kèm đáp án</button>.</p></section>' +
      '<div class="tm-giay-khung">' + dsMa().map(function (m, i) { return '<div' + (i ? ' style="break-before:page;page-break-before:always;margin-top:18px"' : '') + '>' + T.giayHTML(m, tuyIn()) + '</div>'; }).join('') + '</div>';
  }
  function taiTep() {
    var I = S.in_, html = T.trangIn(dsMa(), tuyIn(), 'Đề luyện IKMC ' + LOP_TEN + ' – mã ' + I.ma + (I.so > 1 ? ' đến ' + (I.ma + I.so - 1) : ''));
    var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = (I.so > 1 ? 'bo-' + I.so + '-de-ikmc-lop-' + L.ma + '-tu-ma-' : 'de-ikmc-lop-' + L.ma + '-ma-') + I.ma + '.html'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
  }
  function vChuan() {
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>10 đề mẫu kèm PDF</h2><span class="tm-phu">' + T.SO_CAU + ' câu · 3 phần · song ngữ Anh – Việt</span></div>' +
      '<p class="tm-phu">Mười đề cố định do Góc Học Tập soạn theo khung đề ' + L.capNho + '. Mỗi đề có tệp PDF phiếu đề (kèm phiếu trả lời) và tệp PDF đáp án, lời giải; làm trực tuyến thì được chấm điểm ngay.</p>' +
      '<div class="tm-hanh ik-tron-bo"><a class="tm-nut cam" href="/' + TEP + '-10-de-mau.pdf" download>' + ic('in_') + 'Tải trọn bộ 10 đề (PDF)</a><a class="tm-nut vien" href="/' + TEP + '-10-dap-an.pdf" download>Tải trọn bộ đáp án & lời giải (PDF)</a></div><ol class="tm-chuan tm-mau">';
    T.DE_MAU.forEach(function (ma, i) {
      var r = null; TD.ls.forEach(function (x) { if (x.ma === ma && (!r || x.diem > r.diem)) r = x; });
      h += '<li><div><b>Đề mẫu số ' + (i + 1) + '</b><small>Mã đề ' + ma + ' · ' + T.PHUT + ' phút' + (r ? ' · Điểm cao nhất của em: <b class="tm-diem-cao">' + soVi(r.diem) + '/' + T.DIEM_MAX + '</b>' : '') + '</small></div><div class="tm-mau-nut">' +
        '<a class="tm-nut vien" href="/' + TEP + '-de-mau-' + haiChu(i + 1) + '.pdf" download>Phiếu đề PDF</a><a class="tm-nut vien" href="/' + TEP + '-dap-an-' + haiChu(i + 1) + '.pdf" download>Đáp án PDF</a>' +
        '<button type="button" class="tm-nut xanh" data-a="lam-lai" data-ma="' + ma + '">' + (r ? 'Làm lại' : 'Làm trực tuyến') + '</button></div></li>';
    });
    h += '</ol><p class="tm-phu">Muốn thêm đề? <button type="button" class="tm-lk" data-a="view" data-v="in">Tạo đề mới cùng cấu trúc</button> với mã đề bất kì rồi in hoặc lưu PDF.</p></section>' +
      '<section class="tm-khung"><div class="tm-khung-dau"><h2>Đề chính thức các năm</h2></div>' +
      '<p class="tm-phu">Đề thi chính thức do Hiệp hội Toán Kangaroo quốc tế biên soạn và ban tổ chức tại Việt Nam (IEG) phát hành. Góc Học Tập không đăng lại nội dung các đề này; nút bên dưới mở thẳng trang của ban tổ chức.</p><ol class="tm-chuan">' +
      (L.ma === '1-2' ? '<li><div><b>Đề IKMC 2022 – lớp 1 và lớp 2 (Pre-Ecolier)</b><small>Tệp PDF song ngữ trên trang ban tổ chức</small></div><a class="tm-nut vien" href="' + DE_BTC_2022 + '" target="_blank" rel="noopener nofollow">Mở đề 2022 ↗</a></li>' : '') +
      '<li><div><b>Trang ban tổ chức IKMC Việt Nam</b><small>Thông tin kì thi, đăng kí, tra cứu kết quả và tài liệu ôn tập các năm</small></div><a class="tm-nut vien" href="' + NGUON_BTC + '" target="_blank" rel="noopener nofollow">Mở kangaroo-math.vn ↗</a></li></ol>' +
      '<p class="tm-phu">Làm xong đề chính thức, em chấm theo cách tính điểm ở mục <button type="button" class="tm-lk" data-a="view" data-v="thi">Thi thử</button>: có sẵn ' + T.DIEM_GOC + ' điểm, câu sai bị trừ một phần tư số điểm của câu.</p></section>';
    return h;
  }

  /* ----- Đề theo năm: đọc đề & ảnh từng câu từ DL_input/IKMC/De/*.docx (ikmc-nam.js + /ikmc-nam/<năm>/cXX.webp), làm bài trực tuyến như Thi thử & tải đề PDF ----- */
  var DL_NAM = window.IKMC_NAM || {};
  var NAM = Object.keys(DL_NAM).map(Number).filter(Boolean).sort(function (a, b) { return b - a; });
  if (!NAM.length) NAM = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
  var NAM_MAU = [['#0f766e', '#99f6e4'], ['#1668e3', '#bfdbfe'], ['#d97706', '#fde68a']];
  function anhNam(y, i) { if (!CO_ANH) return ''; var g = DL_NAM[y]; return '/' + TEP + '-nam/' + y + '/c' + haiChu(i + 1) + '.webp' + (g && g.v ? '?v=' + g.v : ''); }
  function namTD(y) {
    var d = TD.nam[y] = TD.nam[y] || { n: T.SO_CAU, da: [], ls: [] }, g = DL_NAM[y];
    if (g) { d.n = g.n; d.da = g.da.split('').map(function (c) { return CHU.indexOf(c); }); }
    return d;
  }
  function namPhut(y) { var g = DL_NAM[y]; return g ? g.phut : T.PHUT; }
  function coLg(y) { var g = DL_NAM[y]; return !!(g && g.lg && g.lg.some(function (t) { return t; })); } // năm có lời giải (lớp 5–6: chỉ 2024)
  function giaiHTML(t) { return esc(t).replace(/^Phân tích\.\s*/, '<b>Phân tích.</b> ').replace(/\s*Lời giải\.\s*/, '<br><b>Lời giải.</b> '); }
  function hangPhieu(i, chon, a, khoa, da) {
    var h = '<div class="tm-hp' + (da != null && da >= 0 && chon >= 0 ? (chon === da ? ' dung' : ' sai') : '') + '"><b>' + (i + 1) + '</b>';
    for (var k = 0; k < 5; k++) h += '<button type="button" class="tm-po' + (chon === k ? ' chon' : '') + (khoa && da === k ? ' dapan' : '') + '" data-a="' + a + '" data-c="' + i + '" data-k="' + k + '"' + (khoa ? ' disabled' : '') + ' aria-pressed="' + (chon === k) + '" aria-label="Câu ' + (i + 1) + ' đáp án ' + CHU[k] + '">' + CHU[k] + '</button>';
    return h + '</div>';
  }
  function luoiPhieu(n, tl, a, khoa, da) {
    var moi = n / 3, h = '<div class="tm-phieu">', p, i;
    for (p = 0; p < 3; p++) { h += '<div class="tm-phan"><h3>Phần ' + T.PHAN[p].ten + ' · ' + T.PHAN[p].diem + ' điểm</h3>'; for (i = p * moi; i < (p + 1) * moi; i++) h += hangPhieu(i, tl[i] == null ? -1 : tl[i], a, khoa, da ? da[i] : null); h += '</div>'; }
    return h + '</div>';
  }
  function bangPhan(n, r) {
    var moi = n / 3, h = '<table class="ik-kq-bang"><thead><tr><th>Phần</th><th>Đúng</th><th>Sai</th><th>Bỏ trống</th><th>Điểm cộng / trừ</th></tr></thead><tbody>';
    T.PHAN.forEach(function (P, p) { var x = r.phan[p]; h += '<tr><th>' + P.ten + ' <small>(câu ' + (p * moi + 1) + '–' + (p + 1) * moi + ')</small></th><td>' + x[0] + '</td><td>' + x[1] + '</td><td>' + x[2] + '</td><td>+' + soVi(x[0] * P.diem) + ' / −' + soVi(x[1] * P.tru) + '</td></tr>'; });
    return h + '</tbody><tfoot><tr><th colspan="4">Điểm có sẵn ' + n + ' + cộng − trừ</th><td><b>' + soVi(r.diem) + '/' + r.toiDa + '</b></td></tr></tfoot></table>';
  }
  function dsGiai(y, tl, loc) {
    var g = DL_NAM[y], d = namTD(y), h = '<ol class="ik-lg">', i, c, da, tt;
    for (i = 0; i < d.n; i++) {
      c = tl ? (tl[i] == null ? -1 : tl[i]) : null; da = d.da[i];
      tt = c == null ? 'xem' : c < 0 ? 'bo' : c === da ? 'dung' : 'sai';
      if (loc === 'sai' && (tt === 'dung' || tt === 'xem')) continue;
      h += '<li class="ik-lg-muc ' + tt + '"><div class="ik-lg-dau"><b>Câu ' + (i + 1) + '</b><span class="ik-lg-phan">Phần ' + T.PHAN[Math.floor(i * 3 / d.n)].ten + '</span>' +
        (tt === 'xem' ? '' : '<span class="ik-lg-tt">' + (tt === 'dung' ? ic('dung') + 'Đúng' : tt === 'sai' ? ic('sai') + 'Sai' : 'Bỏ trống') + '</span>') +
        '<span class="ik-lg-da">' + (c != null && c >= 0 ? 'Em chọn <b>' + CHU[c] + '</b> · ' : '') + 'Đáp án <b>' + CHU[da] + '</b></span></div>' +
        (CO_ANH ? '<div class="ik-lg-anh-khung"><img class="ik-lg-anh" src="' + anhNam(y, i) + '" alt="Câu ' + (i + 1) + ' đề IKMC ' + y + '" loading="lazy"></div>' : '') +
        (g && g.lg[i] ? '<p>' + giaiHTML(g.lg[i]) + '</p>' : '') + '</li>';
    }
    return h + '</ol>';
  }
  function vNam() {
    var N = S.nam, h, d, g;
    if (!N) {
      var coLgNam = NAM.filter(coLg), lgDu = coLgNam.length === NAM.length, lgChu = lgDu ? 'lời giải' : coLgNam.length ? 'lời giải (đề ' + coLgNam.join(', ') + ')' : '';
      h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Đề IKMC các năm · ' + LOP_TEN + '</h2><span class="tm-phu">' + NAM.length + ' đề từ ' + NAM[NAM.length - 1] + ' đến ' + NAM[0] + ' · ' + (CO_ANH ? 'làm trực tuyến như Thi thử &amp; tải PDF' : lgDu ? 'có sẵn đáp án và lời giải từng câu' : 'có sẵn đáp án từng câu' + (lgChu ? ', ' + lgChu : '')) + '</span></div>' +
        (CO_ANH ? '' : '<p class="tm-phu">Em làm bài trên đề giấy của năm đó (bản của gia đình, thầy cô hoặc tải ở <a href="' + NGUON_BTC + '" target="_blank" rel="noopener nofollow">trang ban tổ chức</a>). Màn làm bài giống Thi thử: đếm ngược thời gian, bảng chuyển câu, đánh dấu xem lại; em chọn đáp án từng câu trên màn hình, nộp bài là có điểm theo đúng cách tính của kì thi kèm ' + (lgDu ? 'lời giải từng câu' : 'đáp án từng câu' + (lgChu ? ' và ' + lgChu : '')) + '. Mỗi năm có tệp PDF gồm phiếu trả lời, bảng đáp án' + (lgDu ? ' và lời giải' : lgChu ? ' (và ' + lgChu + ')' : '') + '.</p>') +
        (CO_ANH ? '<p class="tm-phu">' : '<p hidden>') + 'Em làm bài trực tuyến từng câu với hình đề thi của từng năm (đếm ngược thời gian, đánh dấu xem lại, chấm điểm ngay theo đúng quy tắc kì thi kèm lời giải từng câu), hoặc tải tệp đề PDF kèm phiếu trả lời để in ra giấy.</p><div class="ik-nam-luoi">';
      NAM.forEach(function (y) {
        d = TD.nam[y]; g = DL_NAM[y]; var n = g ? g.n : 18, tot = null, so = d ? d.ls.length : 0;
        if (d) d.ls.forEach(function (x) { if (x.diem != null && (tot == null || x.diem > tot)) tot = x.diem; });
        h += '<article class="ik-nam-the"><div class="ik-nam-dau"><b>' + y + '</b><span>' + n + ' câu · ' + namPhut(y) + ' phút' + (g && g.songNgu ? ' · song ngữ' : '') + '</span></div>' +
          '<div class="ik-nam-tien"><span class="tm-thanh"><span style="width:' + (tot != null ? Math.max(4, Math.round(tot * 100 / (n * 5))) : 0) + '%"></span></span><small>' + (tot != null ? 'Cao nhất <b>' + soVi(tot) + '/' + n * 5 + '</b> · ' + so + ' lần làm' : 'Chưa làm') + '</small></div>' +
          '<div class="ik-nam-nut"><button type="button" class="tm-nut cam" data-a="nam-mo" data-y="' + y + '">' + ic('choi') + 'Làm bài</button>' +
          '<button type="button" class="tm-nut vien" data-a="nam-key" data-y="' + y + '">' + (coLg(y) || CO_ANH ? 'Đáp án & lời giải' : 'Xem đáp án') + '</button>' +
          '<a class="tm-nut vien" href="/' + TEP + '-nam-' + y + '.pdf" download>' + ic('in_') + (CO_ANH ? 'Tải đề PDF' : coLg(y) ? 'Tải phiếu & lời giải PDF' : 'Tải phiếu & đáp án PDF') + '</a></div></article>';
      });
      return h + '</div><p class="tm-phu">Muốn luyện thêm bộ đề mới cùng cấu trúc, vào <button type="button" class="tm-lk" data-a="view" data-v="thi">Thi thử</button> hoặc <button type="button" class="tm-lk" data-a="view" data-v="chuan">Đề mẫu & PDF</button>.</p></section>';
    }
    d = namTD(N.y); g = DL_NAM[N.y];
    var dau = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Đề IKMC ' + N.y + ' · ' + LOP_TEN + '</h2><button type="button" class="tm-nut vien" data-a="nam-thoat">' + ic('lui') + 'Danh sách năm</button></div>';
    var loc = '<div class="ik-loc" role="group" aria-label="Lọc lời giải"><button type="button" class="' + (N.loc !== 'sai' ? 'bat' : '') + '" data-a="nam-loc" data-v="tat">Tất cả câu</button><button type="button" class="' + (N.loc === 'sai' ? 'bat' : '') + '" data-a="nam-loc" data-v="sai">Câu sai và bỏ trống</button></div>';
    if (N.che === 'key') {
      var bang = '<table class="ik-kq-bang ik-dapan"><tbody>';
      for (var p = 0; p < 3; p++) { bang += '<tr><th>Phần ' + T.PHAN[p].ten + '</th>'; for (var i = p * d.n / 3; i < (p + 1) * d.n / 3; i++) bang += '<td><small>' + (i + 1) + '</small><b>' + CHU[d.da[i]] + '</b></td>'; bang += '</tr>'; }
      return dau + '<p class="tm-phu">Bảng đáp án' + (coLg(N.y) || CO_ANH ? ' và lời giải ' : ' ') + d.n + ' câu của đề năm ' + N.y + '. Nên cho em làm bài trước rồi mới xem phần này.</p>' + bang + '</tbody></table>' +
        '<div class="tm-hanh"><button type="button" class="tm-nut cam" data-a="nam-mo" data-y="' + N.y + '">' + ic('choi') + 'Làm bài</button><a class="tm-nut vien" href="/' + TEP + '-nam-' + N.y + '.pdf" download>' + ic('in_') + (CO_ANH ? 'Tải đề PDF' : coLg(N.y) ? 'Tải phiếu & lời giải PDF' : 'Tải phiếu & đáp án PDF') + '</a>' + (CO_ANH ? '<a class="tm-nut vien" href="/' + TEP + '-nam-' + N.y + '-dapan.pdf" download>' + ic('in_') + 'Tải đáp án PDF</a>' : '') + '</div>' +
        '<h3 class="ik-lg-tieu">' + (CO_ANH ? 'Đề bài và lời giải' : coLg(N.y) ? 'Lời giải' : 'Đáp án') + ' từng câu</h3>' + dsGiai(N.y, null) + '</section>';
    }
    if (N.che === 'kq') {
      var r = N.kq, pt = Math.round(r.diem * 100 / r.toiDa);
      return dau + '<div class="ik-kq-hero"><div class="ik-kq-diem" style="--pt:' + Math.max(0, pt) + '"><b>' + soVi(r.diem) + '</b><span>/' + r.toiDa + ' điểm</span></div><div><h3>' + (pt >= 80 ? 'Xuất sắc!' : pt >= 60 ? 'Làm tốt lắm!' : pt >= 40 ? 'Khá rồi, cố thêm chút nữa!' : 'Xem lời giải rồi thử lại nhé!') + '</h3>' +
        '<p>Đúng <b>' + r.dung + '</b> · Sai <b>' + r.sai + '</b> · Bỏ trống <b>' + r.bo + '</b> · Thời gian <b>' + mmss(N.tg) + '</b>' + (N.t ? ' · Làm lúc ' + ngayGio(N.t) : '') + '</p>' +
        '<div class="tm-hanh"><button type="button" class="tm-nut cam" data-a="nam-in">' + ic('in_') + 'Tải bài làm (PDF)</button><button type="button" class="tm-nut xanh" data-a="nam-mo" data-y="' + N.y + '">Làm lại</button><a class="tm-nut vien" href="/' + TEP + '-nam-' + N.y + '.pdf" download>' + ic('in_') + (CO_ANH ? 'Tải đề PDF' : coLg(N.y) ? 'Tải phiếu & lời giải PDF' : 'Tải phiếu & đáp án PDF') + '</a></div></div></div>' +
        bangPhan(d.n, r) + '<p class="tm-phu">Ô tô màu là đáp án em chọn (xanh: đúng, đỏ: sai); ô viền xanh là đáp án đúng.</p>' + luoiPhieu(d.n, N.tl, 'x', true, d.da) +
        '<div class="ik-lg-dau-muc"><h3 class="ik-lg-tieu">' + (CO_ANH ? 'Đề bài và lời giải' : coLg(N.y) ? 'Lời giải' : 'Đáp án') + ' từng câu</h3>' + loc + '</div>' + dsGiai(N.y, N.tl, N.loc) + '</section>';
    }
    var moi = d.n / 3;
    h = dau + '<div class="ik-nam-cau">' + T.PHAN.map(function (P, p) { return '<div><b>Phần ' + P.ten + '</b><span>Câu ' + (p * moi + 1) + '–' + (p + 1) * moi + '</span><small>+' + P.diem + ' đúng · −' + soVi(P.tru) + ' sai</small></div>'; }).join('') + '<div><b>' + d.n + ' điểm</b><span>có sẵn</span><small>tối đa ' + d.n * 5 + '</small></div></div>' +
      '<ul class="tm-luat"><li>Đề gồm <b>' + d.n + ' câu</b> trắc nghiệm (5 đáp án A–E), ' + (CO_ANH ? 'hiển thị từng câu kèm hình đề thi năm ' : 'em đọc câu hỏi trên đề giấy năm ') + N.y + (g && g.songNgu ? ' (song ngữ Anh – Việt)' : '') + '.</li><li>Giao diện làm bài giống mục <b>Thi thử</b>: có đồng hồ đếm ngược, bảng chuyển câu, nút đánh dấu xem lại sau' + (CO_ANH ? ' và phóng to hình đề' : '') + '. Câu không chắc có thể bỏ trống vì câu sai bị trừ điểm.</li><li>Hết giờ hệ thống tự nộp bài, chấm điểm ngay và mở lời giải chi tiết từng câu.</li></ul>' +
      '<div class="tm-ma"><label for="ikPhut">Thời gian</label><select id="ikPhut">' + [30, 45, 60, 75].map(function (n) { return '<option value="' + n + '"' + (N.phut === n ? ' selected' : '') + '>' + n + ' phút' + (n === namPhut(N.y) ? ' (theo đề)' : '') + '</option>'; }).join('') + '</select></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="nam-bat-dau">' + ic('choi') + 'Bắt đầu làm bài</button><a class="tm-nut vien" href="/' + TEP + '-nam-' + N.y + '.pdf" download>' + ic('in_') + (CO_ANH ? 'Tải đề PDF' : coLg(N.y) ? 'Tải phiếu & lời giải PDF' : 'Tải phiếu & đáp án PDF') + '</a>' + (CO_ANH ? '<a class="tm-nut vien" href="/' + TEP + '-nam-' + N.y + '-dapan.pdf" download>' + ic('in_') + 'Tải đáp án PDF</a>' : '') + '</div>';
    if (d.ls.length) h += '<h3 class="ik-lg-tieu">Các lần đã làm</h3><ul class="ik-nam-ls">' + d.ls.map(function (x, k) { return '<li><span>' + ngayGio(x.t) + '</span><b>' + (x.diem != null ? soVi(x.diem) + '/' + d.n * 5 : '—') + '</b><span>' + mmss(x.tg || 0) + '</span><button type="button" class="tm-lk" data-a="nam-xem" data-k="' + k + '">Xem bài làm</button></li>'; }).join('') + '</ul>';
    return h + '</section>';
  }
  /* Trang in: bài làm của em (kết quả + phiếu + lời giải) và PDF có sẵn của từng năm (phiếu trả lời + đáp án + lời giải) */
  var IN_NAM_CSS = '.ik-in-bang{border-collapse:collapse;width:100%;font-size:10.5pt;margin:6pt 0 10pt}.ik-in-bang td,.ik-in-bang th{border:1pt solid #000;padding:3pt 4pt;text-align:center}.ik-in-bang th{background:#eee}' +
    '.ik-in-lg{padding-left:0;list-style:none;font-size:10.5pt;margin:0}.ik-in-lg li{margin:0 0 6pt;break-inside:avoid;page-break-inside:avoid;padding:4pt 6pt;border-left:3pt solid #999}.ik-in-lg li.dung{border-color:#1f9d55}.ik-in-lg li.sai{border-color:#d33}.ik-in-lg li.bo{border-color:#bbb}.ik-in-lg .t{font-weight:700}' +
    '.ik-in-kq{display:flex;gap:10pt;align-items:center;border:1.5pt solid #000;border-radius:6pt;padding:6pt 10pt;margin:6pt 0}.ik-in-kq b{font-size:20pt}.ik-in-trang{break-before:page;page-break-before:always}';
  function giaiInHTML(y, tl) {
    var d = namTD(y), g = DL_NAM[y];
    return '<ol class="ik-in-lg">' + d.da.map(function (da, i) {
      var c = tl ? (tl[i] == null ? -1 : tl[i]) : null, tt = c == null ? '' : c < 0 ? 'bo' : c === da ? 'dung' : 'sai';
      return '<li class="' + tt + '"><span class="t">Câu ' + (i + 1) + '. Đáp án ' + CHU[da] + (c != null ? ' · Em chọn ' + (c >= 0 ? CHU[c] : '(bỏ trống)') + (tt === 'dung' ? ' ✓' : tt === 'sai' ? ' ✗' : '') : '') + '.</span> ' + (g ? giaiHTML(g.lg[i]) : '') + '</li>';
    }).join('') + '</ol>';
  }
  function bangDaIn(y, tl) {
    var d = namTD(y), moi = d.n / 3, h = '<table class="ik-in-bang">', p, i;
    for (p = 0; p < 3; p++) {
      h += '<tr><th>Câu</th>'; for (i = p * moi; i < (p + 1) * moi; i++) h += '<th>' + (i + 1) + '</th>';
      h += '</tr><tr><th>Đáp án</th>'; for (i = p * moi; i < (p + 1) * moi; i++) h += '<td><b>' + CHU[d.da[i]] + '</b></td>';
      if (tl) { h += '</tr><tr><th>Em chọn</th>'; for (i = p * moi; i < (p + 1) * moi; i++) h += '<td>' + (tl[i] >= 0 ? CHU[tl[i]] + (tl[i] === d.da[i] ? ' ✓' : ' ✗') : '–') + '</td>'; }
      h += '</tr>';
    }
    return h + '</table>';
  }
  function namHTML(y) { // PDF có sẵn của năm y
    var d = namTD(y);
    return '<div class="tm-giay">' + T.phieuHTML(d.n, 'IKMC ' + y, true) + '<p class="tm-g-chan">Phiếu do Góc Học Tập (gochoctap.vn) soạn để luyện tập; không phải phiếu trả lời chính thức của ban tổ chức IKMC.</p>' +
      '<div class="ik-in-trang"><h1>' + (coLg(y) ? 'ĐÁP ÁN VÀ LỜI GIẢI' : 'ĐÁP ÁN') + ' – ĐỀ IKMC ' + y + ' · LỚP ' + L.ten + '</h1><p class="tm-g-phu">' + L.cap + ' · ' + d.n + ' câu · ' + namPhut(y) + ' phút · gochoctap.vn' + L.duong + '</p>' + bangDaIn(y, null) + (coLg(y) ? giaiInHTML(y, null) : '') +
      '<p class="tm-g-chan">' + (coLg(y) ? 'Lời giải do Góc Học Tập biên soạn để luyện tập. ' : '') + 'Đề thi chính thức thuộc ban tổ chức Kangaroo; xem đề tại kangaroo-math.vn.</p></div></div>';
  }
  function baiLamHTML(N) {
    var d = namTD(N.y), r = N.kq, ten = TK && TK.tenHs ? esc(TK.tenHs) : '..........................................';
    return '<div class="tm-giay"><h1>KẾT QUẢ BÀI LÀM – ĐỀ IKMC ' + N.y + ' · LỚP ' + L.ten + '</h1><p class="tm-g-phu">' + L.cap + ' · ' + d.n + ' câu · gochoctap.vn' + L.duong + '</p>' +
      '<div class="tm-g-tt"><span>Họ và tên: <b>' + ten + '</b></span><span>Ngày làm: ' + ngayGio(N.t || Date.now()) + '</span><span>Thời gian: ' + mmss(N.tg) + '</span></div>' +
      '<div class="ik-in-kq"><b>' + soVi(r.diem) + '/' + r.toiDa + '</b><span>Đúng ' + r.dung + ' · Sai ' + r.sai + ' · Bỏ trống ' + r.bo + '<br>Điểm có sẵn ' + d.n + '; phần A, B, C: đúng +3, +4, +5; sai −0,75, −1, −1,25</span></div>' +
      bangDaIn(N.y, N.tl) + '<h2>' + (coLg(N.y) ? 'LỜI GIẢI' : 'ĐÁP ÁN') + ' TỪNG CÂU</h2>' + giaiInHTML(N.y, N.tl) + '</div>';
  }
  function inTrang(than, tieuDe) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var w = f.contentWindow; w.document.open();
    w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>' + esc(tieuDe) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,800;1,400&display=swap"><style>body{margin:0;background:#fff}' + T.CHAN_IN + '@page{margin:13mm 14mm 14mm}.tm-giay{padding:0!important;max-width:none!important}' + T.GIAY_CSS + IN_NAM_CSS + '</style></head><body>' + than + '</body></html>');
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* bỏ qua */ } setTimeout(function () { f.remove(); }, 60000); }, 700);
  }
  T.namHTML = namHTML; T.IN_NAM_CSS = IN_NAM_CSS; // cho công cụ dựng PDF từng năm

  /* ----- Luyện tuỳ chọn: chọn số câu cho từng chủ đề, hệ thống lấy ngẫu nhiên dạng bài và câu hỏi ----- */
  function vTuy() {
    var U = S.tuy, tongCau = U.so.reduce(function (a, b) { return a + b; }, 0);
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Luyện tuỳ chọn</h2><span class="tm-phu">Chọn số câu cho từng chủ đề · câu hỏi lấy ngẫu nhiên</span></div>' +
      '<p class="tm-phu">Mỗi lần bấm “Bắt đầu luyện” là một bộ câu mới: hệ thống chọn ngẫu nhiên dạng bài trong chủ đề, sinh câu hỏi cùng đáp án rồi trộn thứ tự. Làm xong mỗi câu là biết đúng sai và xem được lời giải. Bài luyện này không tính sao.</p><div class="tm-tc">';
    CD.forEach(function (c, i) {
      h += '<div class="tm-tc-hang" style="--cd:' + c.mau + '"><span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><div><b>' + c.vi + '</b><small>' + DANG[i].length + ' dạng: ' + esc(c.mo) + '</small></div>' +
        '<div class="tm-buoc"><button type="button" data-a="tuy-so" data-cd="' + i + '" data-d="-1" aria-label="Bớt một câu ' + c.vi + '"' + (U.so[i] <= 0 ? ' disabled' : '') + '>−</button><output aria-label="Số câu ' + c.vi + '">' + U.so[i] + '</output><button type="button" data-a="tuy-so" data-cd="' + i + '" data-d="1" aria-label="Thêm một câu ' + c.vi + '"' + (U.so[i] >= 20 ? ' disabled' : '') + '>+</button></div></div>';
    });
    h += '</div><div class="tm-ma"><label for="ikMuc">Mức độ</label><select id="ikMuc">' + [['tron', 'Xen kẽ Cơ bản và Nâng cao'], ['cb', 'Chỉ Cơ bản'], ['nc', 'Chỉ Nâng cao']].map(function (m) { return '<option value="' + m[0] + '"' + (U.muc === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="2">Mỗi chủ đề 2 câu</button><button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="5">Mỗi chủ đề 5 câu</button><button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="0">Xoá hết</button></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="tuy-bat-dau"' + (tongCau ? '' : ' disabled') + '>' + ic('choi') + (tongCau ? 'Bắt đầu luyện ' + tongCau + ' câu' : 'Hãy chọn ít nhất 1 câu') + '</button></div></section>';
    return h;
  }
  function choiTuy() {
    var U = S.tuy, tongCau = U.so.reduce(function (a, b) { return a + b; }, 0); if (!tongCau) return;
    moChoi({ kieu: 'tuy', de: T.taoTuyChon(U.so, U.muc, hatGiong()), ten: 'Luyện tuỳ chọn', nhan: tongCau + ' CÂU', phu: U.muc === 'cb' ? 'Mức Cơ bản' : U.muc === 'nc' ? 'Mức Nâng cao' : 'Cơ bản và Nâng cao' });
  }

  /* ----- Xem lại bài làm ----- */
  function theCau(q, so, chon) {
    var tt = chon === q.dung ? 'dung' : chon < 0 || chon == null ? 'bo' : 'sai';
    var h = '<article class="tm-cau ' + tt + '" style="--cd:' + CD[q.cd].mau + '"><header><span class="tm-so">Câu ' + so + '</span><span class="tm-nhan">' + CD[q.cd].vi + (q.phan != null ? ' · Phần ' + T.PHAN[q.phan].ten + ' · ' + q.diem + ' điểm' : q.cao ? ' · Nâng cao' : '') + '</span>' +
      '<span class="tm-kq">' + (tt === 'dung' ? ic('dung') + 'Đúng' : tt === 'bo' ? 'Bỏ trống' : ic('sai') + 'Sai') + '</span></header>' +
      '<p class="tm-de">' + esc(q.vi) + '</p>' + (CAI.songNgu ? '<p class="tm-en" lang="en">' + esc(q.en) + '</p>' : '') + (q.hinh ? '<div class="tm-hinh-khung">' + q.hinh + '</div>' : '') +
      '<div class="tm-opts' + (q.oh ? ' hinh' + (q.ohRong ? ' rong' : '') : optDai(q) ? ' dai' : '') + '">';
    q.opts.forEach(function (t, k) { h += '<span class="tm-opt' + (k === q.dung ? ' dung' : k === chon ? ' sai' : '') + '"><b>' + CHU[k] + '</b><span>' + (q.oh ? q.oh[k] : esc(t)) + '</span></span>'; });
    return h + '</div><div class="tm-gt"><b>Lời giải.</b> ' + esc(q.gt) + '</div></article>';
  }
  function vXem() {
    var X = S.xem;
    if (!X) return '<section class="tm-khung"><p class="tm-trong">Chưa có bài làm nào để xem lại.</p></section>';
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>' + esc(X.ten) + '</h2><button type="button" class="tm-nut vien" data-a="view" data-v="home">' + ic('lui') + 'Về trang chủ</button></div>' +
      '<p class="tm-phu">Đúng ' + X.dung + '/' + X.de.length + ' câu' + (X.diem != null ? ' · ' + soVi(X.diem) + '/' + T.DIEM_MAX + ' điểm' : '') + '. Câu sai có khung đỏ, đáp án đúng tô xanh.</p><div class="tm-ds-cau">';
    X.de.forEach(function (q, i) { h += theCau(q, i + 1, X.tl[i]); });
    return h + '</div></section>';
  }

  function vNav() {
    var muc = [['home', 'nha', 'Trang chủ'], ['thi', 'thi', 'Thi thử'], ['chuan', 'sach', 'Đề mẫu'], ['in', 'in_', 'Tạo đề']];
    return '<nav class="tm-nav-duoi no-print" aria-label="Điều hướng">' + muc.map(function (m) {
      return '<button type="button" class="' + (S.view === m[0] ? 'bat' : '') + '" data-a="view" data-v="' + m[0] + '">' + ic(m[1]) + '<span>' + m[2] + '</span></button>';
    }).join('') + '<button type="button" data-a="bst">' + ic('cup') + '<span>Thành tích</span></button></nav>';
  }
  function ve() {
    var v = S.view;
    app.innerHTML = vSide() + '<div class="tm-chinh">' + (v === 'thi' ? vDau() + vThi() : v === 'in' ? vIn() : v === 'chuan' ? vDau() + vChuan() : v === 'td' ? vDau() + vTd() : v === 'xem' ? vXem() : v === 'nam' ? vDau() + vNam() : v === 'tuy' ? vDau() + vTuy() : vHome()) + '</div>' + vNav();
    document.body.setAttribute('data-view', v);
  }
  function doiView(v, giuCuon) {
    S.view = v;
    try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]de=\d+/, '') + '#' + HASH[v]); } catch (e) { /* bỏ qua */ }
    ve();
    if (!giuCuon) window.scrollTo(0, 0);
  }
  function docMa(id, md) { var e = document.getElementById(id), n = e ? parseInt(e.value, 10) : NaN; return n >= 1 && n <= 999999 ? n : md; }

  /* ----- Tài khoản học sinh: nút chung TaiKhoanHS (tai-khoan-hs.js) ----- */
  function tkHien() { // thông tin hiển thị trên nút và bảng tài khoản (đọc từ gc_hoc_sinh như các môn khác)
    if (!TK) return null;
    var c = docLS('gc_hoc_sinh', {}) || {};
    return { sdt: TK.sdt, tenHs: TK.tenHs || c.ten || '', gioiTinh: TK.gioiTinh || c.gt || '', tenPh: c.ph || '', email: c.email || '', hanDen: c.han || '', conNgay: c.con };
  }
  function htmlNutTK() {
    var api = window.TaiKhoanHS;
    if (api && api.htmlNutTK) return api.htmlNutTK('tmNutTK', tkHien(), { lop: 'tm-nut-tk' });
    return TK ? '<span class="tm-chip tk"><span class="tm-avt">' + esc((TK.tenHs || 'H').trim().charAt(0).toUpperCase()) + '</span><b>' + esc(TK.tenHs || 'Học sinh') + '</b></span>'
      : '<a class="tm-chip tk" href="/hoc-tap"><span class="tm-avt">K</span><b>Khách</b><em>Đăng nhập</em></a>';
  }
  /* Khách đăng nhập: gộp tiến độ khách trên máy này vào tài khoản rồi tải lại trang để đồng bộ theo tài khoản */
  function gopKhachVao(sdt, pass) {
    try {
      var tien = KHO.slice(0, KHO.length - KHOA.length), moi = BST ? BST.chuanKhoaHS({ sdt: sdt, pass: pass }) : 'khach';
      if (KHOA !== 'khach' || moi === 'khach') return;
      var a = docLS(tien + 'khach', null), b = docLS(tien + moi, null);
      if (!a) return;
      ghiLS(tien + moi, window.DongBoTuDuy ? window.DongBoTuDuy.tron(b || {}, a) : (b || a));
      localStorage.removeItem(tien + 'khach');
    } catch (e) { /* bỏ qua */ }
  }
  function moTaiKhoan() {
    var api = window.TaiKhoanHS;
    if (!api || !api.moDangNhapHS) { location.href = '/hoc-tap'; return; }
    if (!TK) {
      api.moDangNhapHS({ lop: 1, nhe: true, chao: false,
        onThanhCong: function (sdt, pass) { gopKhachVao(sdt, pass); setTimeout(function () { location.reload(); }, 60); } });
      return;
    }
    api.moBangTK({ tk: tkHien(), onDangXuat: function () { setTimeout(function () { location.reload(); }, 60); } });
  }

  /* ================= MÀN CHƠI ================= */
  var G = null, hen = 0, lopChoi = document.createElement('div'), lopHop = document.createElement('div');
  lopChoi.className = 'tm-choi'; lopChoi.id = 'tmChoi'; lopChoi.hidden = true; lopChoi.setAttribute('role', 'dialog'); lopChoi.setAttribute('aria-modal', 'true'); lopChoi.setAttribute('aria-label', 'Màn làm bài');
  lopHop.className = 'tm-hop'; lopHop.id = 'tmHop'; lopHop.hidden = true; lopHop.setAttribute('role', 'dialog'); lopHop.setAttribute('aria-modal', 'true'); lopHop.setAttribute('aria-label', 'Kết quả');
  document.body.appendChild(lopChoi); document.body.appendChild(lopHop);

  function moChoi(g) {
    G = g; G.i = 0; G.tl = []; G.dung = 0; G.khoa = false; G.batDau = Date.now(); G.co = {}; G.hoiThoat = false; G.xacNhan = false;
    for (var i = 0; i < G.de.length; i++) G.tl.push(-1);
    if (G.phut) G.het = Date.now() + G.phut * 60000;
    lopHop.hidden = true; lopChoi.hidden = false; document.body.classList.add('tm-khoa-cuon');
    veChoi(); am('cham');
  }
  function dongChoi() { clearTimeout(hen); dongZoom(); G = null; lopChoi.hidden = true; lopChoi.innerHTML = ''; document.body.classList.remove('tm-khoa-cuon'); }
  function choiBai(cd, dg, cao) {
    moChoi({ kieu: 'bai', cd: cd, dg: dg, cao: !!cao, de: T.taoBai(cd, dg, !!cao, hatGiong()), ten: 'Dạng ' + (dg + 1), nhan: cao ? 'NÂNG CAO' : 'CƠ BẢN', phu: DANG[cd][dg].ten });
  }
  function choiKT(cd) { moChoi({ kieu: 'kt', cd: cd, de: T.taoKiemTra(cd, hatGiong()), phut: T.PHUT_KT, ten: 'Kiểm tra', nhan: 'CHỦ ĐỀ ' + (cd + 1), phu: CD[cd].vi }); }
  function choiThi(ma) { S.thiMa = ma; moChoi({ kieu: 'thi', ma: ma, de: T.taoDe(ma), phut: T.PHUT, ten: 'Thi thử', nhan: 'MÃ ĐỀ ' + ma, phu: T.SO_CAU + ' câu · ' + T.PHUT + ' phút' }); }
  function choiNam(y, phut) {
    var d = namTD(y), g = DL_NAM[y], moi = d.n / 3, de = [], i, p, ph = phut || namPhut(y);
    for (i = 0; i < d.n; i++) {
      p = Math.min(2, Math.floor(i / moi));
      de.push({ nam: y, so: i + 1, phan: p, diem: T.PHAN[p].diem, cd: p, dung: d.da[i], anh: anhNam(y, i), opts: ['A', 'B', 'C', 'D', 'E'], gt: g && g.lg ? (g.lg[i] || '') : '' });
    }
    moChoi({ kieu: 'nam', y: y, de: de, phut: ph, ten: 'Đề IKMC ' + y, nhan: d.n + ' CÂU · ' + ph + ' PHÚT', phu: L.cap.replace(/ \(.*\)/, '') + ' (Lớp ' + L.ten + ')' + (g && g.songNgu ? ' · Song ngữ' : '') });
  }
  var lopZoom = document.createElement('div');
  lopZoom.className = 'ik-zoom-lop'; lopZoom.hidden = true; lopZoom.setAttribute('role', 'dialog'); lopZoom.setAttribute('aria-modal', 'true'); lopZoom.setAttribute('aria-label', 'Phóng to câu hỏi');
  document.body.appendChild(lopZoom);
  function moZoom(src, alt) {
    lopZoom.innerHTML = '<div class="ik-zoom-hop"><button type="button" class="ik-zoom-dong" data-a="zoom-dong" aria-label="Đóng">' + ic('sai') + '</button><img src="' + esc(src) + '" alt="' + esc(alt || '') + '"></div>';
    lopZoom.hidden = false;
  }
  function dongZoom() { lopZoom.hidden = true; lopZoom.innerHTML = ''; }
  lopZoom.addEventListener('click', function (ev) { if (ev.target === lopZoom || ev.target.closest('[data-a="zoom-dong"]')) dongZoom(); });

  function veChoi() {
    if (!G) return;
    var q = G.de[G.i], n = G.de.length, thi = G.kieu !== 'bai' && G.kieu !== 'tuy', daLam = G.tl.filter(function (v) { return v >= 0; }).length, chon = G.tl[G.i];
    var pt = Math.round((thi ? daLam : G.i + (G.khoa ? 1 : 0)) * 100 / n);
    var cd1 = G.kieu === 'nam' ? NAM_MAU[q.phan][0] : CD[q.cd].mau, cd2 = G.kieu === 'nam' ? NAM_MAU[q.phan][1] : CD[q.cd].mau2;
    var h = '<div class="tm-c-sao-nen" aria-hidden="true"></div><div class="tm-c-in" style="--cd:' + cd1 + ';--cd2:' + cd2 + '">' +
      '<header class="tm-c-dau"><button type="button" class="tm-c-ve" data-a="thoat" aria-label="Thoát về danh sách">' + ic('lui') + '</button>' +
      '<div class="tm-c-ten"><b>' + esc(G.ten) + '</b><span class="tm-c-muc">' + esc(G.nhan) + '</span><i>' + esc(G.phu) + '</i></div>' +
      (thi ? '<div class="tm-c-diem gio">' + ic('dongho') + '<b id="tmGio" role="timer" aria-label="Thời gian còn lại">' + mmss(Math.max(0, Math.round((G.het - Date.now()) / 1000))) + '</b></div>'
        : '<div class="tm-c-diem"><b>' + G.dung + '</b><span>ĐÚNG</span></div>') + '</header>';
    if (G.hoiThoat) h += '<div class="tm-c-hoi-thoat" role="alert"><span>' + (G.kieu === 'nam' ? 'Thoát bây giờ thì bài làm chưa nộp sẽ không được lưu.' : 'Thoát bây giờ thì bài này không được tính sao.') + '</span><button type="button" class="tm-nut do" data-a="thoat-that">Thoát</button><button type="button" class="tm-nut xanh" data-a="thoat-huy">Làm tiếp</button></div>';
    h += '<div class="tm-c-thanh" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + (thi ? daLam : G.i) + '"><i style="width:' + pt + '%"></i><span class="tm-c-tau" style="left:' + pt + '%">' + TEN_LUA + '</span></div>' +
      '<div class="tm-c-2cot"><div class="tm-c-trai"><section class="tm-c-hoi"><div class="tm-c-so"><span>CÂU ' + (G.i + 1) + ' TRÊN ' + n + '</span><em>' + (G.kieu === 'nam' ? 'Phần ' + T.PHAN[q.phan].ten + ' · ' + q.diem + ' điểm · IKMC ' + G.y : (G.kieu === 'thi' ? 'Phần ' + T.PHAN[q.phan].ten + ' · ' + q.diem + ' điểm · ' : '') + CD[q.cd].vi + (G.kieu !== 'thi' && q.cao ? ' · Nâng cao' : '')) + '</em></div>';
    if (G.kieu === 'nam' && !q.anh) {
      h += '<div class="tm-c-bong ik-nam-giay"><b>Câu ' + (G.i + 1) + '</b><p>Đọc câu ' + (G.i + 1) + ' trên đề giấy năm ' + G.y + ' rồi chọn đáp án bên dưới. Câu không chắc thì để trống: câu sai bị trừ ' + soVi(T.PHAN[q.phan].tru) + ' điểm.</p></div>';
    } else if (G.kieu === 'nam') {
      h += '<div class="tm-c-bong ik-nam-de-khung"><button type="button" class="ik-zoom-nut" data-a="nam-zoom" title="Phóng to hình đề" aria-label="Phóng to hình đề">' + ic('zoom') + '<span>Phóng to</span></button>' +
        '<img class="ik-nam-anh" src="' + q.anh + '" alt="Câu ' + (G.i + 1) + ' đề IKMC ' + G.y + '" data-a="nam-zoom"></div>';
      if (G.i + 1 < n) { try { var imNext = new Image(); imNext.src = G.de[G.i + 1].anh; } catch (e) { } }
    } else {
      h += '<div class="tm-c-bong"><p class="tm-c-de">' + esc(q.vi) + '</p>' + (CAI.songNgu ? '<p class="tm-c-en" lang="en">' + esc(q.en) + '</p>' : '') + '</div>' +
        (q.hinh ? '<div class="tm-c-hinh">' + q.hinh + '</div>' : '');
    }
    h += '</section><div class="tm-c-da ik-5' + (G.kieu === 'nam' ? ' ik-nam-da' : q.oh ? ' hinh' + (q.ohRong ? ' rong' : '') : optDai(q) ? ' dai' : '') + '" role="group" aria-label="Các đáp án">';
    q.opts.forEach(function (t, k) {
      var c = 'tm-da';
      if (!thi && G.khoa) { if (k === q.dung) c += ' dung'; else if (k === chon) c += ' sai'; else c += ' mo'; } else if (k === chon) c += ' chon';
      h += '<button type="button" class="' + c + '" data-a="da" data-k="' + k + '"' + (!thi && G.khoa ? ' disabled' : '') + ' aria-pressed="' + (k === chon) + '"><b>' + CHU[k] + '</b>' + (G.kieu === 'nam' ? '<span>Đáp án ' + CHU[k] + '</span>' : '<span>' + (q.oh ? q.oh[k] : esc(t)) + '</span>') + '</button>';
    });
    h += '</div></div><div class="tm-c-pb" aria-live="polite">';
    if (!thi && !G.khoa) h += '<div class="tm-c-cho"><b>Câu ' + (G.i + 1) + '/' + n + '</b><span>Chọn một đáp án từ A đến E. Lời giải và nút “Câu tiếp theo” sẽ hiện ở khung này.</span></div>';
    if (!thi && G.khoa) {
      var ok = chon === q.dung;
      h += '<div class="tm-c-nx ' + (ok ? 'dung' : 'sai') + '"><b>' + (ok ? ic('dung') + 'Chính xác!' : ic('sai') + 'Chưa đúng. Đáp án đúng là ' + CHU[q.dung] + '.') + '</b><p>' + esc(q.gt) + '</p></div>' +
        '<button type="button" class="tm-nut cam lon" id="tmTiep" data-a="tiep">' + (G.i + 1 < n ? 'Câu tiếp theo' : 'Xem kết quả') + ic('toi') + '</button>';
    }
    if (thi) {
      h += (G.kieu === 'thi' || G.kieu === 'nam' ? '<p class="tm-c-meo">Câu sai bị trừ điểm, câu bỏ trống thì không. Muốn bỏ trống, bấm lại vào đáp án đã chọn.</p>' : '') + '<div class="tm-c-dh"><button type="button" class="tm-nut kinh" data-a="truoc"' + (G.i === 0 ? ' disabled' : '') + '>' + ic('lui') + 'Câu trước</button>' +
        '<button type="button" class="tm-nut kinh' + (G.co[G.i] ? ' bat' : '') + '" data-a="co" aria-pressed="' + !!G.co[G.i] + '">' + ic('co') + 'Xem lại sau</button>' +
        '<button type="button" class="tm-nut kinh" data-a="sau"' + (G.i === n - 1 ? ' disabled' : '') + '>Câu sau' + ic('toi') + '</button></div>' +
        '<div class="tm-c-o" aria-label="Bảng câu hỏi">' + G.de.map(function (x, i) {
          return '<button type="button" class="' + (G.tl[i] >= 0 ? 'xong' : '') + (G.co[i] ? ' co' : '') + (i === G.i ? ' day' : '') + '" style="--cd:' + (G.kieu === 'nam' ? NAM_MAU[x.phan][1] : CD[x.cd].mau2) + '" data-a="toi" data-c="' + i + '" aria-label="Câu ' + (i + 1) + (G.tl[i] >= 0 ? ', đã làm' : ', chưa làm') + '">' + (i + 1) + '</button>';
        }).join('') + '</div><button type="button" class="tm-nut cam lon" data-a="nop">' + (G.xacNhan ? (n - daLam ? 'Còn ' + (n - daLam) + ' câu chưa làm – bấm lần nữa để nộp' : 'Bấm lần nữa để nộp bài') : 'Nộp bài (' + daLam + '/' + n + ')') + '</button>';
    }
    lopChoi.innerHTML = h + '</div></div></div>';
  }
  function chonDa(k, nut) {
    var q = G.de[G.i];
    if (G.kieu !== 'bai' && G.kieu !== 'tuy') { G.tl[G.i] = ((G.kieu === 'thi' || G.kieu === 'nam') && G.tl[G.i] === k) ? -1 : k; G.xacNhan = false; am('cham'); veChoi(); return; }
    if (G.khoa) return;
    G.khoa = true; G.tl[G.i] = k;
    var ok = k === q.dung;
    if (ok) { G.dung++; am('dung'); } else { am('sai'); var g = fx(); if (g && !GIAM) try { g.vibrate(40); } catch (e) { /* bỏ qua */ } }
    veChoi();
    if (ok) khen(lopChoi.querySelector('.tm-da.dung'));
    var t = document.getElementById('tmTiep');
    if (t) { t.focus({ preventScroll: true }); if (!ok) t.scrollIntoView({ block: 'nearest', behavior: GIAM ? 'auto' : 'smooth' }); }
  }
  function tiepCau() {
    if (!G) return;
    if (G.i + 1 < G.de.length) { G.i++; G.khoa = false; veChoi(); lopChoi.scrollTop = 0; } else ketThuc();
  }
  setInterval(function () {
    if (!G || !G.het) return;
    var con = Math.max(0, Math.round((G.het - Date.now()) / 1000)), e = document.getElementById('tmGio');
    if (e) { e.textContent = mmss(con); e.parentNode.classList.toggle('gap', con < 60); }
    if (con <= 0) ketThuc();
  }, 1000);
  window.addEventListener('beforeunload', function (e) { if (G && G.kieu !== 'bai' && G.kieu !== 'tuy') { e.preventDefault(); e.returnValue = ''; } });

  /* ----- Chấm bài, cộng sao ----- */
  function ketThuc() {
    if (!G) return;
    var g = G, n = g.de.length, dung = 0, cd = CD.map(function () { return 0; }), saoMoi, saoCu = 0, kyLuc = false, diem = null, k, kq = null;
    if (g.kieu !== 'nam') {
      g.de.forEach(function (q, i) { if (g.tl[i] === q.dung) { dung++; cd[q.cd]++; } var d = TD.dung[CD[q.cd].ma] || [0, 0]; if (g.tl[i] === q.dung) d[0]++; d[1]++; TD.dung[CD[q.cd].ma] = d; });
    }
    var tg = Math.round((Date.now() - g.batDau) / 1000);
    if (g.kieu === 'tuy') { saoMoi = T.saoTheoDung(dung, n); saoCu = saoMoi; }
    else if (g.kieu === 'bai') {
      saoMoi = T.saoTheoDung(dung, n); k = kBai(g.cd, g.dg);
      var s = saoBai(g.cd, g.dg), m = g.cao ? 1 : 0; saoCu = s[m];
      if (saoMoi > s[m]) { s[m] = saoMoi; TD.bai[k] = s; }
    } else if (g.kieu === 'kt') {
      saoMoi = T.saoTheoDung(dung, n); diem = dung; k = CD[g.cd].ma; saoCu = TD.kt[k] || 0;
      if (saoMoi > saoCu) TD.kt[k] = saoMoi;
      if (TD.ktDiem[k] == null || dung > TD.ktDiem[k]) { kyLuc = TD.ktDiem[k] != null; TD.ktDiem[k] = dung; }
    } else if (g.kieu === 'nam') {
      var dn = namTD(g.y), now = Date.now(), tgNam = Math.min(g.phut * 60, tg), prevBest = null;
      dn.ls.forEach(function (x) { if (x.diem != null && (prevBest == null || x.diem > prevBest)) prevBest = x.diem; });
      kq = T.chamPhieu(g.tl, dn.da); diem = kq.diem; dung = kq.dung;
      var ptNam = kq.diem * 100 / kq.toiDa;
      saoMoi = ptNam >= 90 ? 3 : ptNam >= 70 ? 2 : ptNam >= 50 ? 1 : 0; saoCu = saoMoi;
      kyLuc = prevBest != null && diem > prevBest;
      dn.ls.unshift({ t: now, tl: g.tl.slice(), tg: tgNam, diem: diem, dung: dung, sai: kq.sai, bo: kq.bo });
      dn.ls = dn.ls.slice(0, 10);
      S.nam = { y: g.y, che: 'kq', tl: g.tl.slice(), tg: tgNam, t: now, kq: kq, phut: g.phut };
    } else {
      kq = T.cham(g.de, g.tl); diem = kq.diem; saoMoi = T.saoTheoDiem(diem); saoCu = TD.thi.sao || 0;
      TD.thi.so = (TD.thi.so || 0) + 1; if (diem >= 45) TD.thi.qua = (TD.thi.qua || 0) + 1;
      if (saoMoi > saoCu) TD.thi.sao = saoMoi;
      if (diem > (TD.thi.diem || 0)) { kyLuc = TD.thi.so > 1; TD.thi.diem = diem; }
      TD.ls.unshift({ t: Date.now(), ma: g.ma, dung: dung, sai: kq.sai, bo: kq.bo, diem: diem, sao: saoMoi, tg: Math.min(T.PHUT * 60, tg), cd: kq.cd });
      TD.ls = TD.ls.slice(0, 30);
    }
    ghiLuot(kq ? kq.diem === kq.toiDa || dung === n : dung === n);
    S.xem = g.kieu === 'nam' ? null : { ten: g.kieu === 'tuy' ? 'Xem lại: Luyện tuỳ chọn ' + n + ' câu' : g.kieu === 'bai' ? 'Xem lại: ' + g.ten + '. ' + g.phu + (g.cao ? ' (Nâng cao)' : '') : g.kieu === 'kt' ? 'Xem lại: Kiểm tra ' + g.phu : 'Xem lại: Thi thử mã đề ' + g.ma, de: g.de, tl: g.tl, dung: dung, diem: g.kieu === 'thi' ? diem : null };
    dongChoi();
    ve();
    moHop({ g: g, dung: dung, n: n, sao: saoMoi, them: Math.max(0, saoMoi - saoCu), diem: diem, kyLuc: kyLuc, cd: cd, kq: kq, tg: g.kieu === 'nam' ? S.nam.tg : tg });
    setTimeout(function () { capNhatBST(false); ve(); }, GIAM ? 300 : 1900);
  }
  function moHop(r) {
    var g = r.g, bai = g.kieu === 'bai', td = r.sao === 3 ? 'Tuyệt vời!' : r.sao === 2 ? 'Làm tốt lắm!' : r.sao === 1 ? 'Cố lên, sắp giỏi rồi!' : 'Xong rồi';
    var loi = r.sao === 3 ? (r.dung === r.n ? 'Em làm đúng tất cả các câu.' : 'Em đã nắm chắc dạng bài này.') : r.sao === 2 ? 'Thêm một chút nữa là đủ 3 sao.' : r.sao === 1 ? 'Xem lại lời giải các câu sai rồi thử lại nhé.' : 'Chưa có sao nào. Đừng lo, xem lời giải rồi làm lại là sẽ quen.';
    var h = '<div class="tm-hop-in"><div class="tm-hop-bieu' + (r.sao === 3 ? ' sang' : '') + '">' + (r.sao >= 2 ? '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 12H8c0 9 4.500 14 10 15M47 12h9c0 9-4.500 14-10 15" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><path d="M17 8h30v15c0 10-6.500 17-15 17s-15-7-15-17z" fill="#fbbf24" stroke="#d97706" stroke-width="2"/><path d="M32 40v8" stroke="#d97706" stroke-width="5"/><rect x="20" y="48" width="24" height="7" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="1.500"/><path d="M32 14l2.600 5.300 5.800.800-4.200 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800-4.200-4.100 5.800-.800z" fill="#fff7d6"/></svg>' : TEN_LUA) + '</div>' +
      '<h2>' + td + '</h2><div class="tm-hop-sao" role="img" aria-label="' + r.sao + ' trên 3 sao">' + [1, 2, 3].map(function (i) { return sao(r.sao >= i, 's' + i); }).join('') + '</div>' +
      '<p class="tm-hop-kq">Đúng <b>' + r.dung + '/' + r.n + '</b> câu' + (r.diem != null ? ' · Điểm <b>' + soVi(r.diem) + (g.kieu === 'kt' ? '/10' : g.kieu === 'nam' ? '/' + r.kq.toiDa : '/' + T.DIEM_MAX) + '</b>' : '') + (g.kieu !== 'bai' ? ' · ' + mmss(r.tg) : '') + '</p><p class="tm-hop-loi">' + loi + '</p>' +
      (r.them || r.kyLuc ? '<p class="tm-hop-moi">' + (r.them ? '+' + r.them + ' ngôi sao mới' : '') + (r.them && r.kyLuc ? ' · ' : '') + (r.kyLuc ? 'Kỷ lục mới!' : '') + '</p>' : '');
    if (g.kieu === 'tuy') {
      h += '<div class="tm-hop-cd">' + CD.map(function (c, i) { var tg_ = g.de.filter(function (q) { return q.cd === i; }).length; return tg_ ? '<div style="--cd:' + c.mau + '"><span>' + c.vi + '</span><span class="tm-thanh"><span style="width:' + Math.round(r.cd[i] * 100 / tg_) + '%"></span></span><b>' + r.cd[i] + '/' + tg_ + '</b></div>' : ''; }).join('') + '</div>';
    }
    if (g.kieu === 'thi') {
      h += '<p class="ik-tach">' + T.DIEM_GOC + ' điểm có sẵn · đúng ' + r.kq.dung + ' câu · sai ' + r.kq.sai + ' câu (bị trừ điểm) · bỏ trống ' + r.kq.bo + ' câu</p>' +
        '<div class="tm-hop-cd">' + CD.map(function (c, i) { var v = r.kq.cd[i]; return '<div style="--cd:' + c.mau + '"><span>' + c.vi + '</span><span class="tm-thanh"><span style="width:' + Math.round(v[0] * 100 / v[1]) + '%"></span></span><b>' + v[0] + '/' + v[1] + '</b></div>'; }).join('') + '</div>';
    }
    if (g.kieu === 'nam') {
      var moiNam = r.n / 3;
      h += '<p class="ik-tach">' + r.n + ' điểm có sẵn · đúng ' + r.kq.dung + ' câu · sai ' + r.kq.sai + ' câu (bị trừ điểm) · bỏ trống ' + r.kq.bo + ' câu</p>' +
        '<div class="tm-hop-cd">' + T.PHAN.map(function (P, p) { var x = r.kq.phan[p]; return '<div style="--cd:' + NAM_MAU[p][0] + '"><span>Phần ' + P.ten + '</span><span class="tm-thanh"><span style="width:' + Math.round(x[0] * 100 / moiNam) + '%"></span></span><b>' + x[0] + '/' + moiNam + '</b></div>'; }).join('') + '</div>';
    }
    h += '<div class="tm-hop-nut">';
    if (g.kieu === 'nam') {
      h += '<button type="button" class="tm-nut cam lon" data-a="nam-xem-kq">Xem lời giải từng câu</button>' +
        '<button type="button" class="tm-nut xanh" data-a="nam-in">Tải bài làm (PDF)</button>' +
        '<button type="button" class="tm-nut vang" data-a="nam-lam-lai">Làm lại đề năm ' + g.y + '</button>' +
        '<button type="button" class="tm-nut vien" data-a="nam-ve-ds">Về danh sách năm</button></div></div>';
    } else {
      if (g.kieu === 'tuy') h += '<button type="button" class="tm-nut cam lon" data-a="tuy-bat-dau">Luyện bộ câu khác</button><button type="button" class="tm-nut xanh" data-a="view" data-v="tuy">Đổi số câu</button>';
      else if (bai) {
        var tiepDg = g.dg + 1 < DANG[g.cd].length ? { cd: g.cd, dg: g.dg + 1 } : (g.cd + 1 < CD.length ? { cd: g.cd + 1, dg: 0 } : null);
        if (r.sao < 3) h += '<button type="button" class="tm-nut cam lon" data-a="choi" data-cd="' + g.cd + '" data-dg="' + g.dg + '" data-cao="' + (g.cao ? 1 : 0) + '">Làm lại để đủ 3 sao</button>';
        if (!g.cao && r.sao >= 2) h += '<button type="button" class="tm-nut ' + (r.sao === 3 ? 'cam lon' : 'xanh') + '" data-a="choi" data-cd="' + g.cd + '" data-dg="' + g.dg + '" data-cao="1">Thử mức Nâng cao</button>';
        if (g.dg === DANG[g.cd].length - 1 && !g.cao) h += '<button type="button" class="tm-nut vang" data-a="kt" data-cd="' + g.cd + '">Kiểm tra chủ đề ' + (g.cd + 1) + '</button>';
        if (tiepDg) h += '<button type="button" class="tm-nut xanh" data-a="choi" data-cd="' + tiepDg.cd + '" data-dg="' + tiepDg.dg + '" data-cao="' + (g.cao ? 1 : 0) + '">Sang dạng tiếp theo</button>';
      } else if (g.kieu === 'kt') h += '<button type="button" class="tm-nut ' + (r.sao < 3 ? 'cam lon' : 'xanh') + '" data-a="kt" data-cd="' + g.cd + '">Kiểm tra lại với đề mới</button>';
      else h += '<button type="button" class="tm-nut cam lon" data-a="thi-moi">Thi đề khác</button><button type="button" class="tm-nut xanh" data-a="in-ma-hop" data-ma="' + g.ma + '">In đề này</button>';
      h += '<button type="button" class="tm-nut xanh" data-a="xem">Xem lời giải từng câu</button><button type="button" class="tm-nut vien" data-a="dong-hop">Về danh sách</button></div></div>';
    }
    lopHop.innerHTML = h; lopHop.hidden = false; document.body.classList.add('tm-khoa-cuon');
    var b = lopHop.querySelector('.tm-nut'); if (b) b.focus({ preventScroll: true });
    if (!GIAM) for (var i = 0; i < r.sao; i++) (function (k) { setTimeout(function () { am('sao', k); }, 420 + k * 330); })(i);
    if (r.sao === 3) setTimeout(function () { am('cup'); }, GIAM ? 0 : 1450);
  }
  function dongHop() { lopHop.hidden = true; lopHop.innerHTML = ''; if (!G) document.body.classList.remove('tm-khoa-cuon'); }

  /* ================= SỰ KIỆN ================= */
  function xuLy(ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), cd = +b.getAttribute('data-cd'), e;
    switch (a) {
      case 'view':
        var v = b.getAttribute('data-v');
        dongHop();
        if (v === 'ct') { S.tab = 'ct'; doiView('home', true); e = document.getElementById('tmCT'); if (e) e.scrollIntoView({ behavior: GIAM ? 'auto' : 'smooth', block: 'start' }); }
        else doiView(v);
        break;
      case 'tab': S.tab = b.getAttribute('data-t'); ve(); e = document.getElementById('tmCT'); if (e && ev.target.closest('.tm-khung-dau')) e.scrollIntoView({ block: 'nearest' }); break;
      case 'mo': S.mo[cd] = !S.mo[cd]; ve(); break;
      case 'luyen-cd': S.tab = 'ct'; S.mo = {}; S.mo[cd] = true; doiView('home', true); e = app.querySelectorAll('.tm-cd')[cd]; if (e) e.scrollIntoView({ behavior: GIAM ? 'auto' : 'smooth', block: 'start' }); break;
      case 'yt': var k = b.getAttribute('data-k'); TD.yt[k] = !TD.yt[k]; if (!TD.yt[k]) delete TD.yt[k]; TD.tYt = Date.now(); luu(); am('cham'); ve(); break;
      case 'bst': if (BST) { capNhatBST(true); try { BST.mo(); } catch (x) { /* bỏ qua */ } } else doiView('td'); break;
      case 'am': CAI.am = !CAI.am; ghiLS(L.kho + '_cai_dat_v1', CAI); ve(); am('cham'); break;
      case 'choi': dongHop(); choiBai(cd, +b.getAttribute('data-dg'), b.getAttribute('data-cao') === '1'); break;
      case 'kt': dongHop(); choiKT(cd); break;
      case 'ma-moi': S.thiMa = maMoi(); ve(); break;
      case 'thi-bat-dau': choiThi(docMa('tmMa', S.thiMa)); break;
      case 'thi-moi': dongHop(); S.thiMa = maMoi(); doiView('thi'); break;
      case 'lam-lai': S.thiMa = +b.getAttribute('data-ma'); doiView('thi'); break;
      case 'in-ma': S.in_.ma = docMa('tmMa', S.thiMa); doiView('in'); break;
      case 'in-ma-hop': dongHop(); S.in_.ma = +b.getAttribute('data-ma'); doiView('in'); break;
      case 'in-moi': S.in_.ma = maMoi(); ve(); break;
      case 'in': window.print(); break;
      case 'tai': taiTep(); break;
      case 'xem': dongHop(); doiView('xem'); break;
      case 'dong-hop': dongHop(); break;
      case 'tuy-so': S.tuy.so[cd] = Math.max(0, Math.min(20, S.tuy.so[cd] + (+b.getAttribute('data-d')))); ve(); break;
      case 'tuy-deu': S.tuy.so = CD.map(function () { return +b.getAttribute('data-n'); }); ve(); break;
      case 'tuy-bat-dau': dongHop(); choiTuy(); break;
      case 'nam-mo': S.nam = { y: +b.getAttribute('data-y'), che: 'san', phut: namPhut(+b.getAttribute('data-y')) }; namTD(S.nam.y); ve(); window.scrollTo(0, 0); break;
      case 'nam-key': S.nam = { y: +b.getAttribute('data-y'), che: 'key' }; namTD(S.nam.y); ve(); window.scrollTo(0, 0); break;
      case 'nam-loc': if (S.nam) { S.nam.loc = b.getAttribute('data-v'); ve(); } break;
      case 'nam-in': if (S.nam && S.nam.kq) inTrang(baiLamHTML(S.nam), 'Bai lam IKMC ' + L.ma + ' ' + S.nam.y); break;
      case 'nam-xem': if (S.nam) { e = namTD(S.nam.y).ls[+b.getAttribute('data-k')]; if (e) { S.nam = { y: S.nam.y, che: 'kq', tl: e.tl.slice(), tg: e.tg || 0, t: e.t, kq: T.chamPhieu(e.tl, namTD(S.nam.y).da), phut: S.nam.phut }; ve(); window.scrollTo(0, 0); } } break;
      case 'nam-bat-dau': if (S.nam) choiNam(S.nam.y, S.nam.phut); break;
      case 'nam-xem-kq': dongHop(); doiView('nam'); break;
      case 'nam-lam-lai': dongHop(); if (S.nam) choiNam(S.nam.y, S.nam.phut); break;
      case 'nam-ve-ds': dongHop(); S.nam = null; doiView('nam'); break;
      case 'nam-zoom': if (G && G.kieu === 'nam' && G.de[G.i].anh) moZoom(G.de[G.i].anh, 'Câu ' + (G.i + 1) + ' đề IKMC ' + G.y); break;
      case 'nam-thoat': luu(); S.nam = null; ve(); window.scrollTo(0, 0); break;
      /* --- trong màn chơi --- */
      case 'da': if (G) chonDa(+b.getAttribute('data-k'), b); break;
      case 'tiep': tiepCau(); break;
      case 'truoc': if (G && G.i > 0) { G.i--; veChoi(); } break;
      case 'sau': if (G && G.i < G.de.length - 1) { G.i++; veChoi(); } break;
      case 'toi': if (G) { G.i = +b.getAttribute('data-c'); veChoi(); lopChoi.scrollTop = 0; } break;
      case 'co': if (G) { G.co[G.i] = !G.co[G.i]; veChoi(); } break;
      case 'nop': if (G) { if (G.xacNhan) ketThuc(); else { G.xacNhan = true; veChoi(); } } break;
      case 'thoat': if (G) { if (G.tl.some(function (x) { return x >= 0; })) { G.hoiThoat = true; veChoi(); lopChoi.scrollTop = 0; } else dongChoi(); } break;
      case 'thoat-that': dongChoi(); break;
      case 'thoat-huy': if (G) { G.hoiThoat = false; veChoi(); } break;
    }
  }
  app.addEventListener('click', xuLy);
  app.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#tmNutTK, [data-a="dang-nhap"]')) moTaiKhoan(); }); lopChoi.addEventListener('click', xuLy); lopHop.addEventListener('click', xuLy);
  app.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.getAttribute('role') === 'button' && ev.target.getAttribute('data-a')) { ev.preventDefault(); ev.target.click(); }
  });
  function bstDangMo() {
    var le = document.getElementById('bstLeMoKhoa'), hop = document.getElementById('bstLopModal');
    return !!((le && le.classList.contains('hien')) || (hop && hop.classList.contains('mo')));
  }
  document.addEventListener('keydown', function (ev) {
    if (bstDangMo()) return; // lễ mở khoá / hộp Bộ sưu tập đang mở thì để mô-đun đó xử lý phím
    if (!lopZoom.hidden && ev.key === 'Escape') { ev.preventDefault(); dongZoom(); return; }
    if (G && !lopChoi.hidden && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      var k = 'abcde'.indexOf(ev.key.toLowerCase()); if (k < 0) k = '12345'.indexOf(ev.key);
      if (k >= 0 && ev.key.length === 1 && !((G.kieu === 'bai' || G.kieu === 'tuy') && G.khoa)) { ev.preventDefault(); chonDa(k); }
      else if (ev.key === 'ArrowLeft' && (G.kieu === 'thi' || G.kieu === 'nam') && G.i > 0) { ev.preventDefault(); G.i--; veChoi(); }
      else if (ev.key === 'ArrowRight' && (G.kieu === 'thi' || G.kieu === 'nam') && G.i < G.de.length - 1) { ev.preventDefault(); G.i++; veChoi(); }
      else if (ev.key === 'Escape') { var t = lopChoi.querySelector('[data-a="thoat"]'); if (t) t.click(); }
    } else if (!lopHop.hidden && ev.key === 'Escape') dongHop();
  });
  app.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'tmSongNgu') { CAI.songNgu = t.checked; ghiLS(L.kho + '_cai_dat_v1', CAI); ve(); }
    else if (t.id === 'tmInDa') { S.in_.dapAn = t.checked; ve(); }
    else if (t.id === 'tmInPh') { S.in_.phieu = t.checked; ve(); }
    else if (t.id === 'ikMuc') { S.tuy.muc = t.value; }
    else if (t.id === 'tmInSo') { S.in_.so = +t.value || 1; ve(); }
    else if (t.id === 'ikPhut' && S.nam) { S.nam.phut = +t.value; }
    else if (t.id === 'tmInLg') { S.in_.loiGiai = t.checked; ve(); }
    else if (t.id === 'tmInMa') { S.in_.ma = docMa('tmInMa', S.in_.ma); ve(); }
    else if (t.id === 'tmMa') { S.thiMa = docMa('tmMa', S.thiMa); }
  });
  window.addEventListener('hashchange', function () {
    var v = VIEW[location.hash.replace('#', '')];
    if (v && v !== S.view && !G) { S.view = v; ve(); }
  });

  /* ---------- Khởi động ---------- */
  var m = /[?&]de=(\d{1,6})/.exec(location.search), hv = VIEW[location.hash.replace('#', '')];
  if (m) { S.thiMa = +m[1]; S.view = 'thi'; } else if (hv && hv !== 'xem') S.view = hv;
  capNhatBST(true);
  ve();
  DA_VE = true;
})();
