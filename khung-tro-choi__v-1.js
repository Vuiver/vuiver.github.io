/* =====================================================================
   KHUNG TRÒ CHƠI DÙNG CHUNG – Góc Học Tập (12/12/2026)
   KTC.tao(cfg) dựng đầu trang (nút về, tên, âm thanh, luật chơi), bảng chỉ số,
   thanh tiến độ, vùng chơi #ktcSan và các hộp: bắt đầu, chọn màn, kết quả, hướng dẫn.
   Âm thanh, pháo hoa dùng GameFX (hieu-ung-game.js); lượt gợi ý dùng GoiYQC (goi-y-qc.js) nếu trang có nạp.
   Tiến độ lưu trên máy: localStorage 'ktc:<mã trò>'.
   ===================================================================== */
(function (W, D) {
  'use strict';
  var SVG_SAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
  var IC = {
    lui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    loa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    tat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
    hoi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function docJ(k) { try { var v = W.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function ghiJ(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

  /* Tiếng báo sai: tự tổng hợp, ngắn và trầm (GameFX không có tiếng sai) */
  var actx = null;
  function tiengSai(tat) {
    if (tat) return;
    try {
      actx = actx || new (W.AudioContext || W.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.22);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.28);
    } catch (e) { }
  }

  /* Ngẫu nhiên có hạt giống: cùng một màn luôn ra cùng một đề */
  function ngauNhien(hat) {
    var a = (hat >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tron(ds, r) { r = r || Math.random; for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = ds[i]; ds[i] = ds[j]; ds[j] = x; } return ds; }

  function tao(cfg) {
    var KHOA = 'ktc:' + cfg.ma, du = docJ(KHOA) || {};
    var tatAm = !!(docJ('ktc:tat-am'));
    var goc = D.getElementById('ktc');
    function rgba(hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    var st = D.documentElement.style;
    st.setProperty('--m1', cfg.mau[0]); st.setProperty('--m2', cfg.mau[1]);
    [14, 35, 45, 55, 70].forEach(function (a) { st.setProperty('--m1-' + a, rgba(cfg.mau[0], a / 100)); });
    [30, 35, 42].forEach(function (a) { st.setProperty('--m2-' + a, rgba(cfg.mau[1], a / 100)); });
    D.body.classList.add('ktc-trang');
    goc.className = 'ktc';
    goc.innerHTML =
      '<header class="ktc-dau">'
      + '<a class="ktc-lui" href="/tu-duy" aria-label="Về Trò chơi tư duy">' + IC.lui + '<span>Thoát</span></a>'
      + '<div class="ktc-ten">' + esc(cfg.bieu + ' ' + cfg.ten) + '</div>'
      + '<div class="ktc-phai"><button type="button" class="ktc-tron" id="ktcAm"></button>'
      + '<button type="button" class="ktc-tron" id="ktcHoi" aria-label="Luật chơi" title="Luật chơi">' + IC.hoi + '</button></div>'
      + '</header>'
      + '<div class="ktc-so" id="ktcSo"></div><div class="ktc-tien" aria-hidden="true"><i id="ktcTien"></i></div>'
      + '<div class="ktc-san" id="ktcSan"></div>';
    var phu = D.createElement('div'); phu.className = 'ktc-phu'; phu.hidden = true; phu.id = 'ktcPhu';
    var hd = D.createElement('div'); hd.className = 'ktc-phu ktc-hd'; hd.hidden = true; hd.id = 'ktcHd';
    var bao = D.createElement('div'); bao.className = 'ktc-bao'; bao.setAttribute('role', 'status'); bao.setAttribute('aria-live', 'polite');
    D.body.appendChild(phu); D.body.appendChild(hd); D.body.appendChild(bao);

    /* Nút Thoát: trong khung chơi của trang danh sách thì báo trang ngoài đóng khung (như các trò khác);
       mở riêng thì quay lại trang trước nếu cùng trang web, không thì về /tu-duy */
    goc.querySelector('.ktc-lui').addEventListener('click', function (e) {
      if (cfg.khiThoat) try { cfg.khiThoat(); } catch (x) { }
      try {
        if (W.parent && W.parent !== W) { e.preventDefault(); W.parent.postMessage({ hanhDong: 'veLai' }, '*'); return; }
      } catch (x) { }
      try {
        if (D.referrer && new URL(D.referrer).host === W.location.host && W.history.length > 1) { e.preventDefault(); W.history.back(); }
      } catch (x) { }
    });

    var nutAm = D.getElementById('ktcAm');
    function veAm() {
      nutAm.innerHTML = tatAm ? IC.tat : IC.loa;
      nutAm.setAttribute('aria-label', tatAm ? 'Bật âm thanh' : 'Tắt âm thanh');
      nutAm.title = tatAm ? 'Bật âm thanh' : 'Tắt âm thanh';
      if (W.GameFX && W.GameFX.sound) W.GameFX.sound.enabled = !tatAm;
    }
    nutAm.onclick = function () { tatAm = !tatAm; ghiJ('ktc:tat-am', tatAm); veAm(); };
    veAm();

    var h = cfg.huongDan || {};
    hd.innerHTML = '<div class="ktc-the" role="dialog" aria-modal="true" aria-labelledby="ktcHdTd">'
      + '<div style="text-align:center"><span class="ktc-bieu">' + esc(cfg.bieu) + '</span></div>'
      + '<h2 id="ktcHdTd">' + esc(cfg.ten) + '</h2>'
      + '<div class="ktc-hd-muc"><span>🎯</span><div><b>Mục tiêu</b>' + (h.mucTieu || '') + '</div></div>'
      + '<div class="ktc-hd-muc"><span>🎮</span><div><b>Cách chơi</b>' + (h.cachChoi || '') + '</div></div>'
      + '<div class="ktc-hd-muc"><span>💡</span><div><b>Mẹo</b>' + (h.meo || '') + '</div></div>'
      + '<div class="ktc-hang-nut" style="margin-top:14px"><button type="button" class="ktc-nut chinh" id="ktcHdDong">Đã hiểu</button></div></div>';
    function moHd() { hd.hidden = false; D.getElementById('ktcHdDong').focus(); }
    function dongHd() { hd.hidden = true; }
    D.getElementById('ktcHoi').onclick = moHd;
    D.getElementById('ktcHdDong').onclick = dongHd;
    hd.addEventListener('click', function (e) { if (e.target === hd) dongHd(); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !hd.hidden) dongHd(); });

    var henBao = 0, henDem = 0, oDem = null;
    /* Huỷ lượt đếm ngược đang chạy (khi mở hộp khác hoặc bắt đầu lại) để không có hai lượt chơi chồng nhau */
    function huyDem() { clearTimeout(henDem); henDem = 0; if (oDem) { oDem.remove(); oDem = null; } }
    var ung = {
      san: D.getElementById('ktcSan'),
      /* Đang mở bảng Luật chơi: các trò có đồng hồ tạm dừng đếm giờ */
      dangXemHd: function () { return !hd.hidden; },
      r: ngauNhien, tron: tron, esc: esc,
      luu: function (k, v) { du[k] = v; ghiJ(KHOA, du); },
      doc: function (k, mac) { return du[k] === undefined ? mac : du[k]; },
      datSo: function (ds) {
        var o = D.getElementById('ktcSo');
        o.style.setProperty('--cot', ds.length);
        o.innerHTML = ds.map(function (x) { return '<div class="ktc-chip"><small>' + esc(x[1]) + '</small><b id="ktcSo_' + x[0] + '">' + esc(x[2] == null ? '–' : x[2]) + '</b></div>'; }).join('');
      },
      dat: function (id, gt) { var e = D.getElementById('ktcSo_' + id); if (e) e.textContent = gt; },
      tien: function (p) { D.getElementById('ktcTien').style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; },
      am: function (loai, i) {
        var s = W.GameFX && W.GameFX.sound;
        if (loai === 'sai') return tiengSai(tatAm);
        if (!s || tatAm) return;
        try {
          if (loai === 'cham') s.playTap();
          else if (loai === 'dung') s.playSuccess();
          else if (loai === 'sao') s.playStarDing(i || 0);
          else if (loai === 'thang') s.playWinFanfare();
        } catch (e) { }
      },
      lap: function (x, y, n) { if (W.GameFX) try { W.GameFX.sparkle(x, y, n || 8); } catch (e) { } },
      rung: function (el) {
        el = el || ung.san; el.classList.remove('ktc-rung'); void el.offsetWidth; el.classList.add('ktc-rung');
        setTimeout(function () { el.classList.remove('ktc-rung'); }, 380);
        if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) { }
      },
      bao: function (chu, loai, ms) {
        bao.textContent = chu; bao.className = 'ktc-bao hien' + (loai ? ' ' + loai : '');
        clearTimeout(henBao); henBao = setTimeout(function () { bao.className = 'ktc-bao' + (loai ? ' ' + loai : ''); }, ms || 1800);
      },
      dem: function (xong) {
        huyDem();
        var o = oDem = D.createElement('div'); o.className = 'ktc-dem'; o.setAttribute('aria-live', 'assertive'); D.body.appendChild(o);
        var n = 3;
        (function buoc() {
          if (oDem !== o) return;
          if (n === 0) { huyDem(); xong(); return; }
          o.innerHTML = '<span>' + n + '</span>'; ung.am('cham'); n--; henDem = setTimeout(buoc, 650);
        })();
      },
      huyDem: huyDem,
      dong: function () { phu.hidden = true; phu.innerHTML = ''; },
      /* Hộp bắt đầu: chọn cấp độ / chế độ rồi bấm Bắt đầu */
      batDau: function (o) {
        huyDem();
        var chon = Object.assign({}, o.mac || {}, ung.doc('chon', {}));
        (o.luaChon || []).forEach(function (lc) {
          if (!lc.cac.some(function (c) { return String(c[0]) === String(chon[lc.ma]); })) chon[lc.ma] = lc.cac[0][0];
        });
        phu.innerHTML = '<div class="ktc-the" role="dialog" aria-modal="true" aria-labelledby="ktcTd">'
          + '<span class="ktc-bieu">' + esc(cfg.bieu) + '</span><h2 id="ktcTd">' + esc(o.tieuDe || cfg.ten) + '</h2>'
          + '<p>' + (o.moTa || '') + '</p>'
          + (o.luaChon || []).map(function (lc) {
            return '<div class="ktc-chon"><span>' + esc(lc.nhan) + '</span><div class="ktc-chon-ds" data-ma="' + lc.ma + '">'
              + lc.cac.map(function (c) { return '<button type="button" data-gt="' + esc(c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div></div>';
          }).join('')
          + '<div class="ktc-ky-luc" id="ktcKyLuc"></div>'
          + '<div class="ktc-hang-nut"><button type="button" class="ktc-nut xanh" id="ktcBatDau" style="min-width:200px">▶ ' + esc(o.nut || 'Bắt đầu') + '</button></div></div>';
        function ve() {
          phu.querySelectorAll('.ktc-chon-ds').forEach(function (ds) {
            var ma = ds.getAttribute('data-ma');
            ds.querySelectorAll('button').forEach(function (b) {
              b.setAttribute('aria-pressed', String(b.getAttribute('data-gt') === String(chon[ma])));
              b.disabled = !!(o.tat && o.tat(ma, b.getAttribute('data-gt'), chon));
            });
          });
          var kl = o.kyLuc ? o.kyLuc(chon) : '';
          D.getElementById('ktcKyLuc').innerHTML = kl || '&nbsp;';
        }
        phu.querySelectorAll('.ktc-chon-ds button').forEach(function (b) {
          b.onclick = function () {
            var ma = b.parentNode.getAttribute('data-ma'), gt = b.getAttribute('data-gt');
            chon[ma] = /^\d+$/.test(gt) ? Number(gt) : gt;
            if (o.khiDoi) o.khiDoi(ma, chon);
            ung.am('cham'); ve();
          };
        });
        D.getElementById('ktcBatDau').onclick = function () { ung.luu('chon', chon); ung.dong(); o.khiBatDau(chon); };
        Object.keys(chon).forEach(function (k) { if (/^\d+$/.test(String(chon[k]))) chon[k] = Number(chon[k]); });
        ve(); phu.hidden = false; D.getElementById('ktcBatDau').focus();
      },
      /* Hộp chọn màn: nhóm màn, sao đã đạt, màn chưa mở bị khoá */
      chonMan: function (o) {
        huyDem();
        var html = '<div class="ktc-the" role="dialog" aria-modal="true" aria-labelledby="ktcTd">'
          + '<span class="ktc-bieu">' + esc(cfg.bieu) + '</span><h2 id="ktcTd">' + esc(o.tieuDe || 'Chọn màn') + '</h2>'
          + (o.moTa ? '<p>' + o.moTa + '</p>' : '');
        o.nhom.forEach(function (n) {
          html += '<div class="ktc-man-nhom">' + esc(n[2]) + '</div><div class="ktc-man">';
          for (var i = n[0]; i <= n[1]; i++) {
            var s = o.saoCua(i), mo = o.mo(i);
            html += '<button type="button" data-man="' + i + '"' + (mo ? '' : ' disabled aria-label="Màn ' + i + ' chưa mở"') + (s ? ' class="xong"' : '') + '>' + i
              + (s ? '<i>' + '★★★'.slice(0, s) + '<span style="opacity:.3">' + '★★★'.slice(0, 3 - s) + '</span></i>' : '') + '</button>';
          }
          html += '</div>';
        });
        html += '</div>';
        phu.innerHTML = html;
        phu.querySelectorAll('[data-man]').forEach(function (b) {
          b.onclick = function () { ung.am('cham'); ung.dong(); o.khiChon(Number(b.getAttribute('data-man'))); };
        });
        phu.hidden = false;
        var dau = phu.querySelector('[data-man]:not([disabled]):not(.xong)') || phu.querySelector('[data-man]:not([disabled])');
        if (dau) dau.focus();
      },
      /* Hộp kết quả: sao, dòng chữ, các nút */
      ketQua: function (o) {
        huyDem();
        var s = o.sao || 0;
        phu.innerHTML = '<div class="ktc-the" role="dialog" aria-modal="true" aria-labelledby="ktcTd">'
          + (o.coSao === false ? '<span class="ktc-bieu">' + esc(o.bieu || cfg.bieu) + '</span>'
            : '<div class="ktc-sao" aria-label="' + s + ' trên 3 sao">' + [0, 1, 2].map(function () { return SVG_SAO; }).join('') + '</div>')
          + '<h2 id="ktcTd">' + esc(o.tieuDe) + '</h2>'
          + (o.dong || []).map(function (d) { return '<div class="ktc-dong">' + d + '</div>'; }).join('')
          + (o.moi ? '<div class="ktc-moi">🏆 ' + esc(o.moi) + '</div>' : '')
          + '<div class="ktc-hang-nut" style="margin-top:16px">'
          + (o.nut || []).map(function (n, i) { return '<button type="button" class="ktc-nut ' + (n.chinh ? 'chinh' : '') + '" data-i="' + i + '">' + esc(n.chu) + '</button>'; }).join('')
          + '</div></div>';
        phu.querySelectorAll('[data-i]').forEach(function (b) {
          b.onclick = function () { ung.am('cham'); var n = o.nut[Number(b.getAttribute('data-i'))]; ung.dong(); n.ham(); };
        });
        phu.hidden = false;
        /* Thắng: nhạc chúc mừng một lần rồi từng sao sáng lên kèm tiếng chuông; thua: tiếng báo nhẹ */
        if (o.thang !== false && (s >= 1 || o.coSao === false)) ung.am('thang'); else if (o.thang === false) ung.am('sai');
        var saoEl = phu.querySelectorAll('.ktc-sao svg');
        for (var i = 0; i < s; i++) (function (i) { setTimeout(function () { saoEl[i].classList.add('on'); ung.am('sao', i); }, 480 + i * 300); })(i);
        var c = phu.querySelector('.ktc-nut.chinh') || phu.querySelector('.ktc-nut'); if (c) c.focus();
      },
      /* Tiến độ theo màn: sao từng màn, màn đã mở (màn 1 luôn mở, màn sau mở khi qua màn trước) */
      man: {
        sao: function (i) { return (ung.doc('man', {})[i]) || 0; },
        mo: function (i) { return i === 1 || !!(ung.doc('man', {})[i - 1]); },
        ghi: function (i, s) { var m = ung.doc('man', {}); if (!m[i] || s > m[i]) { m[i] = s; ung.luu('man', m); } },
        tongSao: function () { var m = ung.doc('man', {}), t = 0; for (var k in m) t += m[k]; return t; },
        dauTien: function (tong) { for (var i = 1; i <= tong; i++) if (!ung.man.sao(i)) return i; return 1; }
      },
      /* Nút gợi ý: dùng lượt gợi ý chung của trang (5 lượt, hết thì xem quảng cáo nhận thêm) */
      ganGoiY: function (nut, ham) {
        var gy = W.GoiYQC ? W.GoiYQC.khoiTao({ ma: cfg.ma, nut: nut }) : null;
        nut.onclick = function () {
          if (gy) { if (!gy.kiemTra()) return; if (ham() !== false) gy.tru(); }
          else ham();
        };
        return gy;
      }
    };
    return ung;
  }
  W.KTC = { tao: tao, ngauNhien: ngauNhien, tron: tron };
})(window, document);
