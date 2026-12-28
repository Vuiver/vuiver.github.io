/* =====================================================================
   TIỆN ÍCH – KHUNG LUYỆN TẬP THEO CẤP ĐỘ (gochoctap.vn/tien-ich), 25/12/2026
   Dùng chung cho các tiện ích học tập: chọn cấp độ từ dễ đến khó, mỗi lượt một số câu, có gợi ý từng bước,
   chấm ngay, tổng kết bằng sao và lưu kỷ lục từng cấp trên máy (TI.luu).
   var lt = TILT.tao({
     ma: 'dt',                       tiền tố id và khóa lưu  ('ti:dt-lt')
     goc: phần tử chứa,
     cap: [{ id, ten, phu }],        các cấp độ theo thứ tự dễ → khó
     soCau: 10,
     tao: function (capId, thu) → câu hỏi
   });
   Câu hỏi: { khoa, de, tom, dapChu, giai, goiY: [..], kieu: 'nhap' | 'chon' | 'tuy', … }
     nhap: o: [{ nhan, dv, dap, kieu: 'so' | 'chu', phim: 'numeric' | 'decimal' | 'text', rong }]  hoặc kiem(traLoi[]) → true/false
     chon: luaChon: [html…], dung: chỉ số, cot: 1 | 2
     tuy:  ve(vung) dựng phần trả lời riêng, kiem() → true / false / null (chưa trả lời), khoaLai(dung), tieuDiem() → ô nhận con trỏ, nhac: lời nhắc khi chưa trả lời
   lt.batDau(capId) · lt.trangThai() · lt.capDang()
   ===================================================================== */
(function () {
  'use strict';
  var TILT = window.TILT = {};

  function saoHtml(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '<s>★</s>'; return s; }
  function soSao(dung, tong) { var t = dung / tong; return t >= .9 ? 3 : t >= .7 ? 2 : t >= .5 ? 1 : 0; }
  function boThe(s) { return String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function chuanChu(s) { s = String(s).replace(/\s+/g, ' ').trim().toLowerCase(); return s.normalize ? s.normalize('NFC') : s; }
  /* so sánh hai chuỗi số theo giá trị (1 234 = 1234; 2,50 = 2,5) */
  function bangSo(a, b) {
    var S = window.TISO;
    if (!S) return String(a).replace(/\s/g, '') === String(b).replace(/\s/g, '');
    var x = S.docNhap(a), y = S.docNhap(b);
    return !!x && !!y && S.tpSS(x.so, y.so) === 0;
  }
  TILT.bangSo = bangSo; TILT.soSao = soSao;

  TILT.tao = function (cfg) {
    var ma = cfg.ma, goc = cfg.goc, soCau = cfg.soCau || 10, CAP = cfg.cap;
    var luu = TI.doc(ma + '-lt', null) || {}, cao = luu.cao || {};
    var capDang = CAP.some(function (c) { return c.id === luu.cap; }) ? luu.cap : CAP[0].id;
    var T = null, cau = null, daKiem = false, soGoi = 0, tuTay = false;
    function $(s) { return document.getElementById(ma + 'Lt' + s); }

    goc.classList.add('lt');
    goc.innerHTML =
      '<div class="lt-cap" id="' + ma + 'LtCap" role="radiogroup" aria-label="Chọn cấp độ"></div>'
      + '<div class="lt-san" id="' + ma + 'LtSan">'
      + '<div class="lt-thanh"><span class="lt-so-cau">Câu <b id="' + ma + 'LtThu">1</b>/' + soCau + '</span><div class="lt-vach" id="' + ma + 'LtVach" aria-hidden="true"></div><span class="lt-diem">Đúng <b id="' + ma + 'LtDung">0</b></span></div>'
      + '<div class="lt-de" id="' + ma + 'LtDe"></div>'
      + '<div class="lt-tra" id="' + ma + 'LtTra"></div>'
      + '<div class="lt-goi" id="' + ma + 'LtGoi" aria-live="polite"></div>'
      + '<div class="lt-pb" id="' + ma + 'LtPb" role="status" aria-live="polite"></div>'
      + '<div class="lt-nut"><button type="button" class="ti-btn" id="' + ma + 'LtNutGoi">💡 Gợi ý</button>'
      + '<button type="button" class="ti-btn cam" id="' + ma + 'LtKiem">✔ Kiểm tra</button>'
      + '<button type="button" class="ti-btn chinh" id="' + ma + 'LtTiep" hidden>Câu tiếp ▶</button></div>'
      + '</div>'
      + '<div class="lt-tong" id="' + ma + 'LtTong" hidden></div>';

    function ghi() { TI.luu(ma + '-lt', { cap: capDang, cao: cao }); }
    /* sau thao tác của người dùng: nếu đầu khối bị khuất (trên thanh menu hoặc dưới mép màn hình) thì cuộn về cho thấy */
    function giuTrongTam(el) {
      if (!tuTay || !el.getBoundingClientRect) return;
      var r = el.getBoundingClientRect(), cao0 = window.innerHeight || 600;
      if (r.top >= 76 && r.top <= cao0 - 220) return;
      var em = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try { window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top - 92), behavior: em ? 'auto' : 'smooth' }); } catch (er) { window.scrollTo(0, Math.max(0, window.pageYOffset + r.top - 92)); }
    }
    function capObj(id) { return CAP.filter(function (c) { return c.id === id; })[0]; }

    function veCap() {
      $('Cap').innerHTML = CAP.map(function (c) {
        var d = cao[c.id];
        return '<button type="button" role="radio" data-cap="' + TI.e(c.id) + '" aria-checked="' + (c.id === capDang) + '">'
          + '<b>' + TI.e(c.ten) + '</b><span>' + TI.e(c.phu || '') + '</span>'
          + (d != null ? '<i class="lt-sao" aria-label="Kỷ lục ' + d + '/' + soCau + ' câu đúng" title="Kỷ lục ' + d + '/' + soCau + '">' + saoHtml(soSao(d, soCau)) + '</i>' : '')
          + '</button>';
      }).join('');
    }
    function veVach(dangHoi) {   /* dangHoi: đang chờ trả lời câu thứ T.ds.length + 1 */
      var h = '';
      for (var i = 0; i < soCau; i++) h += '<i class="' + (i < T.ds.length ? (T.ds[i].dung ? 'dung' : 'sai') : dangHoi && i === T.ds.length ? 'dang' : '') + '"></i>';
      $('Vach').innerHTML = h;
      $('Thu').textContent = dangHoi ? T.ds.length + 1 : T.ds.length;
      $('Dung').textContent = T.dung;
    }

    /* dòng đề chữ to (.to) dài hơn khung thì thu cỡ chữ cho vừa, không để tràn ngang */
    function vuaKhung() {
      var ds = $('De').querySelectorAll('.to');
      for (var i = 0; i < ds.length; i++) {
        var e = ds[i]; e.style.fontSize = '';
        if (e.scrollWidth > e.clientWidth + 1) { var f = parseFloat(getComputedStyle(e).fontSize) || 30; e.style.fontSize = Math.max(14, Math.floor(f * e.clientWidth / e.scrollWidth)) + 'px'; }
      }
    }
    window.addEventListener('resize', function () { if (cau && !goc.hidden) vuaKhung(); });
    function batDau(capId, tay) {
      if (capId && capObj(capId)) capDang = capId;
      tuTay = !!tay;
      T = { cap: capDang, dung: 0, ds: [], khoa: {}, goi: 0 };
      ghi(); veCap();
      $('Tong').hidden = true; $('San').hidden = false;
      cauMoi();
    }

    function cauMoi() {
      var thu = T.ds.length, lan = 0;
      do { cau = cfg.tao(T.cap, thu); lan++; } while (cau.khoa && T.khoa[cau.khoa] && lan < 60);
      if (cau.khoa) T.khoa[cau.khoa] = 1;
      daKiem = false; soGoi = 0;
      $('De').innerHTML = cau.de;
      $('Goi').innerHTML = ''; $('Pb').innerHTML = '';
      var tra = $('Tra'); tra.innerHTML = ''; tra.className = 'lt-tra';
      if (cau.kieu === 'chon') {
        tra.innerHTML = '<div class="lt-chon' + (cau.cot === 1 ? ' mot' : cau.cot === 3 ? ' ba' : '') + '" role="group" aria-label="Chọn đáp án">'
          + cau.luaChon.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + c + '</button>'; }).join('') + '</div>';
      } else if (cau.kieu === 'tuy') {
        cau.ve(tra);
      } else {
        tra.innerHTML = cau.o.map(function (o, i) {
          return '<label class="lt-o">' + (o.nhan ? '<span>' + o.nhan + '</span>' : '') + '<span class="dong"><input class="ti-o" id="' + ma + 'LtO' + i + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="'
            + (o.phim || (o.kieu === 'chu' ? 'text' : 'decimal')) + '"' + (o.rong ? ' style="width:' + o.rong + 'ch"' : '') + ' aria-label="' + TI.e(boThe(o.nhan || 'Câu trả lời')) + '">'
            + (o.dv ? '<em>' + o.dv + '</em>' : '') + '</span></label>';
        }).join('');
      }
      $('NutGoi').hidden = !(cau.goiY && cau.goiY.length);
      $('NutGoi').disabled = false;
      $('Kiem').hidden = cau.kieu === 'chon';
      $('Tiep').hidden = true;
      $('Tiep').textContent = thu === soCau - 1 ? 'Xem kết quả ▶' : 'Câu tiếp ▶';
      veVach(true);
      if (tuTay) { var o0 = cau.tieuDiem ? cau.tieuDiem() : tra.querySelector('input'); if (o0) try { o0.focus({ preventScroll: true }); } catch (er) { o0.focus(); } }
      if (cfg.khiCau) cfg.khiCau(cau);
      vuaKhung();
      giuTrongTam($('San'));
    }

    function chot(dung) {
      daKiem = true;
      T.ds.push({ dung: dung, tom: cau.tom || boThe(cau.de), dap: cau.dapChu || '', goi: soGoi });
      if (dung) T.dung++;
      T.goi += soGoi;
      var h = '<div class="kq ' + (dung ? 'dung' : 'sai') + '"><b class="dau">' + (dung ? '🎉 Đúng rồi!' : 'Chưa đúng.') + '</b>';
      if (!dung && cau.dapChu) h += '<div>Đáp án đúng: <b>' + cau.dapChu + '</b></div>';
      if (cau.giai) h += '<div class="lt-giai">' + cau.giai + '</div>';
      $('Pb').innerHTML = h + '</div>';
      if (dung) TI.am.ok(); else TI.am.sai();
      $('Kiem').hidden = true; $('NutGoi').hidden = true; $('Tiep').hidden = false;
      veVach(false);
      if (tuTay) try { $('Tiep').focus({ preventScroll: true }); } catch (er) { $('Tiep').focus(); }
    }

    function kiem() {
      if (daKiem || !cau) return;
      tuTay = true;
      var dung;
      if (cau.kieu === 'tuy') {
        dung = cau.kiem();
        if (dung == null) { TI.bao(cau.nhac || 'Em hãy trả lời trước khi kiểm tra nhé'); return; }
        if (cau.khoaLai) cau.khoaLai(!!dung);
      } else {
        var os = $('Tra').querySelectorAll('input'), tl = [], thieu = false;
        for (var i = 0; i < os.length; i++) { tl.push(os[i].value); if (!os[i].value.trim()) thieu = true; }
        if (thieu) { TI.bao('Em hãy điền câu trả lời trước khi kiểm tra nhé'); for (var k = 0; k < os.length; k++) if (!os[k].value.trim()) { os[k].focus(); break; } return; }
        var tung = cau.o.map(function (o, i) {
          if (o.kiem) return !!o.kiem(tl[i]);
          return o.kieu === 'chu' ? chuanChu(tl[i]) === chuanChu(o.dap) : bangSo(tl[i], o.dap);
        });
        dung = cau.kiem ? !!cau.kiem(tl) : tung.every(function (x) { return x; });
        for (var j = 0; j < os.length; j++) { os[j].readOnly = true; os[j].classList.add((cau.kiem ? dung : tung[j]) ? 'dung' : 'sai'); }
      }
      chot(!!dung);
    }

    function tiep() {
      if (!daKiem) return;
      tuTay = true;
      if (T.ds.length >= soCau) tongKet(); else cauMoi();
    }

    function tongKet() {
      var d = T.dung, s = soSao(d, soCau), cu = cao[T.cap], moi = cu == null || d > cu;
      if (moi) { cao[T.cap] = d; ghi(); }
      veCap();
      var vt = CAP.map(function (c) { return c.id; }).indexOf(T.cap), sau = CAP[vt + 1];
      var loi = d === soCau ? 'Tuyệt vời, em làm đúng tất cả!' : s === 3 ? 'Rất giỏi! Chỉ còn một chút nữa là trọn điểm.' : s === 2 ? 'Khá lắm! Luyện thêm một lượt để chắc hơn nhé.' : s === 1 ? 'Em đã cố gắng. Xem lại các câu sai rồi thử lại nhé.' : 'Chưa sao cả. Em dùng nút Gợi ý và làm lại từ từ nhé.';
      var h = '<h3>' + TI.e(capObj(T.cap).ten) + ' – kết quả</h3><div class="sao" aria-label="' + s + ' trên 3 sao">' + saoHtml(s) + '</div>'
        + '<div class="diem">' + d + '<small>/' + soCau + ' câu đúng</small></div><p>' + loi + (moi && cu != null ? ' <b>Kỷ lục mới của cấp này!</b>' : cu != null && !moi ? ' Kỷ lục của em ở cấp này: ' + cu + '/' + soCau + '.' : '') + '</p>'
        + '<div class="lt-nut"><button type="button" class="ti-btn" data-lai>🔁 Làm lượt mới</button>'
        + (sau && s >= 2 ? '<button type="button" class="ti-btn cam" data-len="' + TI.e(sau.id) + '">⬆ Lên ' + TI.e(sau.ten) + '</button>' : '') + '</div>'
        + '<div class="lt-xem">' + T.ds.map(function (x, i) {
          return '<div class="' + (x.dung ? 'd' : 's') + '"><i>' + (x.dung ? '✓' : '✗') + '</i><span><b>Câu ' + (i + 1) + '.</b> ' + TI.e(x.tom) + (x.dap ? ' — <b>' + x.dap + '</b>' : '') + '</span></div>';
        }).join('') + '</div>';
      $('Tong').innerHTML = h; $('Tong').hidden = false; $('San').hidden = true;
      if (s >= 2) TI.am.thang(); else TI.am.ting();
      var nut = $('Tong').querySelector('[data-len]') || $('Tong').querySelector('[data-lai]');
      if (nut) try { nut.focus({ preventScroll: true }); } catch (er) { nut.focus(); }
      giuTrongTam($('Tong'));
      if (cfg.khiXong) cfg.khiXong({ cap: T.cap, dung: d, tong: soCau, sao: s });
    }

    goc.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !goc.contains(b)) return;
      if (b.dataset.cap) { TI.am.click(); batDau(b.dataset.cap, true); return; }
      if (b.hasAttribute('data-lai')) { batDau(capDang, true); return; }
      if (b.dataset.len) { batDau(b.dataset.len, true); return; }
      if (b.id === ma + 'LtKiem') { kiem(); return; }
      if (b.id === ma + 'LtTiep') { tiep(); return; }
      if (b.id === ma + 'LtNutGoi') {
        if (daKiem || !cau.goiY) return;
        if (soGoi < cau.goiY.length) { var p = document.createElement('p'); p.innerHTML = cau.goiY[soGoi]; $('Goi').appendChild(p); soGoi++; TI.am.click(); }
        if (soGoi >= cau.goiY.length) b.disabled = true;
        return;
      }
      if (b.dataset.i != null && b.parentNode.classList.contains('lt-chon')) {
        if (daKiem) return;
        tuTay = true;
        var i = +b.dataset.i, dung = i === cau.dung, ds = b.parentNode.querySelectorAll('button');
        for (var k = 0; k < ds.length; k++) { ds[k].disabled = true; if (k === cau.dung) ds[k].classList.add('dung'); }
        if (!dung) b.classList.add('sai');
        if (!cau.dapChu) cau.dapChu = boThe(cau.luaChon[cau.dung]);
        chot(dung);
      }
    });
    goc.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      var t = ev.target;
      if (t.tagName === 'INPUT' && $('Tra').contains(t)) { ev.preventDefault(); if (daKiem) tiep(); else kiem(); }
    });

    batDau(capDang, false);
    return {
      batDau: function (id) { batDau(id, true); },
      capDang: function () { return capDang; },
      kiem: kiem, tiep: tiep,
      trangThai: function () { return { cap: T.cap, thu: T.ds.length, dung: T.dung, daKiem: daKiem, cau: cau, cao: cao, xong: !$('Tong').hidden }; }
    };
  };

  /* Máy xem từng bước dùng chung: dựng cụm nút ⏮ ◀ ▶ "Xem từng bước" vào `goc`; cfg.khiDoi(b, dangXem) vẽ lại theo bước b (0…tong).
     Trả về { dat(tong): nạp lời giải mới và hiện đủ các bước, den(b), buoc() } */
  TILT.mayBuoc = function (cfg) {
    var goc = cfg.goc, tong = 0, b = 0, hen = 0;
    goc.classList.add('lt-may');
    goc.innerHTML = '<button type="button" class="ti-btn nho" data-m="dau" aria-label="Về đầu">⏮</button><button type="button" class="ti-btn nho" data-m="lui">◀ Bước trước</button>'
      + '<b aria-live="polite"></b><button type="button" class="ti-btn nho" data-m="toi">Bước sau ▶</button><button type="button" class="ti-btn nho chon" data-m="chay">▶ Xem từng bước</button>';
    var nut = {}; [].forEach.call(goc.querySelectorAll('[data-m]'), function (e) { nut[e.dataset.m] = e; });
    var nhan = goc.querySelector('b');
    function dung() { if (hen) { clearInterval(hen); hen = 0; nut.chay.textContent = '▶ Xem từng bước'; } }
    function ve() {
      nhan.textContent = b >= tong && !hen ? 'Đủ ' + tong + ' bước' : 'Bước ' + b + '/' + tong;
      nut.lui.disabled = nut.dau.disabled = b <= 0; nut.toi.disabled = b >= tong;
      cfg.khiDoi(b, b < tong);
    }
    function den(x) { b = Math.max(0, Math.min(tong, x)); ve(); }
    goc.addEventListener('click', function (ev) {
      var e = ev.target.closest('[data-m]'); if (!e || !tong) return;
      var m = e.dataset.m;
      if (m === 'chay') {
        if (hen) { dung(); ve(); return; }
        b = 0; nut.chay.textContent = '⏸ Dừng';
        hen = setInterval(function () { if (b >= tong) { dung(); ve(); return; } b++; ve(); TI.am.tach(); if (b >= tong) { dung(); ve(); } }, cfg.nhip || 1700);
        ve(); return;
      }
      dung(); den(m === 'dau' ? 0 : m === 'lui' ? b - 1 : b + 1);
    });
    return { dat: function (n) { dung(); tong = n; b = n; ve(); }, den: function (x) { dung(); den(x); }, buoc: function () { return b; }, tong: function () { return tong; }, dung: dung };
  };

  /* Tab chế độ dùng chung: nhóm nút [data-tab] trong .lt-tab bật/tắt các khối [data-pane] cùng khung .ti-tool */
  TILT.tab = function (khung, khiDoi) {
    var nut = khung.querySelectorAll('.lt-tab [data-tab]'), pane = khung.querySelectorAll('[data-pane]');
    function chon(ten, tay) {
      for (var i = 0; i < nut.length; i++) nut[i].setAttribute('aria-selected', nut[i].dataset.tab === ten);
      for (var j = 0; j < pane.length; j++) pane[j].hidden = pane[j].dataset.pane !== ten;
      if (khiDoi) khiDoi(ten, !!tay);
    }
    for (var i = 0; i < nut.length; i++) (function (b) { b.addEventListener('click', function () { TI.am.click(); chon(b.dataset.tab, true); }); })(nut[i]);
    khung.querySelector('.lt-tab').addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var ds = [].slice.call(nut), i = ds.indexOf(document.activeElement); if (i < 0) return;
      var k = (i + (ev.key === 'ArrowRight' ? 1 : ds.length - 1)) % ds.length; ds[k].focus(); ds[k].click(); ev.preventDefault();
    });
    return chon;
  };
})();
