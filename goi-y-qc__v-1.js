/* =========================================================================
   GOI-Y-QC.JS — Quản lý lượt gợi ý (mặc định 5 lượt) & xem quảng cáo (+4 lượt)
   Dùng chung cho mọi trò chơi có nút Gợi ý trên Góc Học Tập.
   ========================================================================= */
(function (W, D) {
  'use strict';

  var KHOA_PREFIX = 'goi-y-qc-v1:';
  var MAC_DINH = 5;
  var THEM_QC = 4;

  /* Khởi tạo stub AdSense H5 Games Ads nếu mã AdSense chưa tải hoặc đang chờ duyệt */
  W.adsbygoogle = W.adsbygoogle || [];
  if (typeof W.adBreak !== 'function') {
    W.adBreak = function (o) { W.adsbygoogle.push(o); };
  }
  if (typeof W.adConfig !== 'function') {
    W.adConfig = function (o) { W.adsbygoogle.push(o); };
  }
  try { W.adConfig({ preloadAdBreaks: 'on' }); } catch (e) {}

  var Api = {
    CHO_PHEP_DU_PHONG: true,
    khoiTao: khoiTao
  };

  function layEl(x) {
    if (!x) return null;
    return typeof x === 'string' ? D.querySelector(x) : x;
  }

  function docSo(ma, macDinh) {
    try {
      var v = D.defaultView ? D.defaultView.localStorage.getItem(KHOA_PREFIX + ma) : W.localStorage.getItem(KHOA_PREFIX + ma);
      if (v !== null && v !== '') {
        var n = parseInt(v, 10);
        if (!isNaN(n) && n >= 0) return n;
      }
    } catch (e) {}
    return macDinh;
  }

  function ghiSo(ma, so) {
    try {
      W.localStorage.setItem(KHOA_PREFIX + ma, String(Math.max(0, Math.floor(so))));
    } catch (e) {}
  }

  function ganStyle() {
    if (D.getElementById('gyqcStyle')) return;
    var st = D.createElement('style');
    st.id = 'gyqcStyle';
    st.textContent =
      '.gyqc-nut-goi{position:relative!important;overflow:visible!important}' +
      '.gyqc-badge{position:absolute;right:-5px;top:-5px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#ea580c;color:#fff;font:800 11px/18px "Be Vietnam Pro",system-ui,sans-serif;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.22);display:grid;place-items:center;pointer-events:none;z-index:5}' +
      '.gyqc-het .gyqc-badge{background:#16a34a}' +
      '.gyqc-het [data-gyqc-so]{color:#4ade80!important}' +
      '.gyqc-phu{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.58);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px;font-family:"Be Vietnam Pro",system-ui,sans-serif}' +
      '.gyqc-phu[hidden]{display:none!important}' +
      '.gyqc-hop{width:min(400px,100%);background:#fff;color:#1f2937;border-radius:22px;padding:22px 20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.28);animation:gyqcHien .22s ease-out}' +
      '@keyframes gyqcHien{0%{transform:translateY(12px) scale(.96);opacity:0}100%{transform:none;opacity:1}}' +
      '.gyqc-hop h2{font:800 22px/1.2 "Be Vietnam Pro",system-ui,sans-serif;margin:0 0 8px;color:#111827}' +
      '.gyqc-hop p{margin:0;color:#4b5563;font:600 14.5px/1.5 "Be Vietnam Pro",system-ui,sans-serif}' +
      '.gyqc-tien{height:8px;border-radius:999px;background:#f3f4f6;overflow:hidden;margin-top:12px}' +
      '.gyqc-tien[hidden]{display:none!important}' +
      '.gyqc-tien-i{height:100%;width:0%;background:linear-gradient(90deg,#f59e0b,#16a34a);transition:width .25s linear}' +
      '.gyqc-hang{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px}' +
      '.gyqc-nut{height:44px;padding:0 16px;border-radius:14px;font:800 14px/1 "Be Vietnam Pro",system-ui,sans-serif;border:0;cursor:pointer;background:#f3f4f6;color:#374151;touch-action:manipulation}' +
      '.gyqc-nut:disabled{opacity:.65;cursor:wait}' +
      '.gyqc-nut.chinh{background:linear-gradient(180deg,#fb923c,#ea580c);color:#fff;box-shadow:0 4px 12px rgba(234,88,12,.32)}' +
      '.gyqc-bao{position:fixed;left:50%;top:68px;transform:translateX(-50%);z-index:100000;background:#111827;color:#fff;font:700 13.5px/1.3 "Be Vietnam Pro",system-ui,sans-serif;padding:9px 16px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .22s;max-width:90vw;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.22)}' +
      '.gyqc-bao.hien{opacity:.94}';
    (D.head || D.documentElement).appendChild(st);
  }

  /* Hộp thoại & thông báo dùng chung trên trang */
  var phienModal = 0, henCho = 0, henDem = 0, henBao = 0;
  var dangXem = false, phienHienTai = null;

  function layBao() {
    var b = D.getElementById('gyqcBao');
    if (!b && D.body) {
      b = D.createElement('div');
      b.id = 'gyqcBao';
      b.className = 'gyqc-bao';
      b.setAttribute('role', 'status');
      D.body.appendChild(b);
    }
    return b;
  }

  function bao(chu) {
    var b = layBao();
    if (!b) return;
    b.textContent = chu;
    b.classList.add('hien');
    clearTimeout(henBao);
    henBao = setTimeout(function () { b.classList.remove('hien'); }, 2200);
  }

  function layHop() {
    var phu = D.getElementById('gyqcPhu');
    if (phu) return phu;
    if (!D.body) return null;
    phu = D.createElement('div');
    phu.id = 'gyqcPhu';
    phu.className = 'gyqc-phu';
    phu.hidden = true;
    phu.innerHTML =
      '<div class="gyqc-hop" role="dialog" aria-modal="true" aria-labelledby="gyqcTd">' +
        '<h2 id="gyqcTd">Hết lượt gợi ý 💡</h2>' +
        '<p id="gyqcMoTa"></p>' +
        '<div class="gyqc-tien" id="gyqcTien" hidden><div class="gyqc-tien-i" id="gyqcTienI"></div></div>' +
        '<div class="gyqc-hang">' +
          '<button type="button" class="gyqc-nut chinh" id="gyqcXem"></button>' +
          '<button type="button" class="gyqc-nut" id="gyqcDong">Để sau</button>' +
        '</div>' +
      '</div>';
    D.body.appendChild(phu);

    D.getElementById('gyqcXem').onclick = chayXemQC;
    D.getElementById('gyqcDong').onclick = function () { dongHop(false); };
    phu.onclick = function (e) {
      if (e.target === phu && !dangXem) dongHop(false);
    };
    return phu;
  }

  function datTrangThaiMacDinhHop(inst) {
    var them = inst ? inst.them : THEM_QC;
    var md = inst ? inst.macDinh : MAC_DINH;
    var mt = D.getElementById('gyqcMoTa');
    var ti = D.getElementById('gyqcTien');
    var tii = D.getElementById('gyqcTienI');
    var x = D.getElementById('gyqcXem');
    if (mt) mt.innerHTML = 'Bạn đã dùng hết ' + md + ' lượt gợi ý. Xem 1 quảng cáo ngắn để nhận thêm <b>+' + them + ' lượt gợi ý</b> nhé!';
    if (ti) ti.hidden = true;
    if (tii) tii.style.width = '0%';
    if (x) {
      x.disabled = false;
      x.textContent = '🎬 Xem quảng cáo (+' + them + ' gợi ý)';
    }
  }

  function moHop(inst) {
    ganStyle();
    var phu = layHop();
    if (!phu) return;
    if (phienHienTai && phienHienTai !== inst) {
      dongHop(true);
    }
    phienModal++;
    clearTimeout(henCho); henCho = 0;
    clearInterval(henDem); henDem = 0;
    dangXem = false;
    phienHienTai = inst;
    datTrangThaiMacDinhHop(inst);
    phu.hidden = false;
    if (inst && typeof inst.onMo === 'function') {
      try { inst.onMo(); } catch (e) {}
    }
  }

  function dongHop(imLang) {
    var inst = phienHienTai;
    phienModal++;
    clearTimeout(henCho); henCho = 0;
    clearInterval(henDem); henDem = 0;
    dangXem = false;
    phienHienTai = null;
    var phu = D.getElementById('gyqcPhu');
    if (phu) phu.hidden = true;
    datTrangThaiMacDinhHop(inst);
    if (!imLang && inst && typeof inst.onDong === 'function') {
      try { inst.onDong(); } catch (e) {}
    }
  }

  function hoanTatThuong(phien) {
    var inst = phienHienTai;
    if (phien !== phienModal || !inst) return;
    inst.themLuot(inst.them);
    dongHop(false);
    bao('🎉 Đã nhận thêm +' + inst.them + ' lượt gợi ý!');
  }

  function chayDuPhong(phien) {
    var inst = phienHienTai;
    if (phien !== phienModal || !inst) return;
    if (!Api.CHO_PHEP_DU_PHONG) {
      dangXem = false;
      datTrangThaiMacDinhHop(inst);
      bao('Quảng cáo chưa sẵn sàng lúc này, thử lại sau nhé');
      return;
    }
    var them = inst.them;
    var tong = 5, con = tong;
    var mt = D.getElementById('gyqcMoTa');
    var ti = D.getElementById('gyqcTien');
    var tii = D.getElementById('gyqcTienI');
    var x = D.getElementById('gyqcXem');
    if (ti) ti.hidden = false;
    if (tii) tii.style.width = '0%';
    if (mt) mt.textContent = 'Quảng cáo đang chờ kích hoạt — chờ ' + con + ' giây để nhận +' + them + ' lượt gợi ý…';
    if (x) x.textContent = '⏳ Đang chờ (' + con + 's)…';

    henDem = setInterval(function () {
      if (phien !== phienModal || !phienHienTai) {
        clearInterval(henDem); henDem = 0;
        return;
      }
      con--;
      if (tii) tii.style.width = Math.round((tong - con) / tong * 100) + '%';
      if (con <= 0) {
        clearInterval(henDem); henDem = 0;
        hoanTatThuong(phien);
        return;
      }
      if (mt) mt.textContent = 'Quảng cáo đang chờ kích hoạt — chờ ' + con + ' giây để nhận +' + them + ' lượt gợi ý…';
      if (x) x.textContent = '⏳ Đang chờ (' + con + 's)…';
    }, 1000);
  }

  function chayXemQC() {
    var inst = phienHienTai;
    if (!inst || dangXem) return;
    dangXem = true;
    var phien = ++phienModal;
    var daNhanQC = false;
    var them = inst.them;
    var x = D.getElementById('gyqcXem');
    if (x) {
      x.disabled = true;
      x.textContent = 'Đang tải quảng cáo…';
    }
    henCho = setTimeout(function () {
      henCho = 0;
      if (phien !== phienModal || daNhanQC) return;
      chayDuPhong(phien);
    }, 3500);

    try {
      W.adBreak({
        type: 'reward',
        name: 'goi-y-' + inst.ma,
        beforeReward: function (showAdFn) {
          if (phien !== phienModal) return;
          clearTimeout(henCho); henCho = 0;
          daNhanQC = true;
          showAdFn();
        },
        adViewed: function () {
          if (phien !== phienModal) return;
          clearTimeout(henCho); henCho = 0;
          hoanTatThuong(phien);
        },
        adDismissed: function () {
          if (phien !== phienModal) return;
          clearTimeout(henCho); henCho = 0;
          dangXem = false;
          if (x) {
            x.disabled = false;
            x.textContent = '🎬 Xem quảng cáo (+' + them + ' gợi ý)';
          }
          bao('Bạn cần xem hết quảng cáo để nhận +' + them + ' gợi ý');
        },
        adBreakDone: function () {
          if (phien !== phienModal) return;
          clearTimeout(henCho); henCho = 0;
          if (!daNhanQC) chayDuPhong(phien);
        }
      });
    } catch (e) {
      clearTimeout(henCho); henCho = 0;
      chayDuPhong(phien);
    }
  }

  function khoiTao(cfg) {
    cfg = cfg || {};
    var ma = String(cfg.ma || 'chung');
    var macDinh = typeof cfg.macDinh === 'number' ? cfg.macDinh : MAC_DINH;
    var them = typeof cfg.them === 'number' ? cfg.them : THEM_QC;
    var so = docSo(ma, macDinh);
    var nut = layEl(cfg.nut);
    var oSo = layEl(cfg.oSo);
    var dungBadge = cfg.hienBadge !== undefined ? !!cfg.hienBadge : !oSo;
    var badge = null;

    ganStyle();

    if (nut && dungBadge) {
      nut.classList.add('gyqc-nut-goi');
      badge = nut.querySelector('.gyqc-badge');
      if (!badge) {
        badge = D.createElement('span');
        badge.className = 'gyqc-badge';
        badge.setAttribute('aria-hidden', 'true');
        nut.appendChild(badge);
      }
    }
    if (oSo) {
      oSo.setAttribute('data-gyqc-so', '1');
    }

    function capNhat() {
      var het = so <= 0;
      var chu = het ? ('+' + them) : String(so);
      if (oSo) oSo.textContent = chu;
      if (badge) badge.textContent = chu;
      if (nut) {
        nut.classList.toggle('gyqc-het', het);
        var nhan = het
          ? ('Hết gợi ý — xem quảng cáo nhận +' + them + ' lượt')
          : ('Gợi ý (còn ' + so + ' lượt)');
        nut.title = nhan;
        nut.setAttribute('aria-label', nhan);
      }
    }

    var inst = {
      ma: ma,
      macDinh: macDinh,
      them: them,
      onMo: cfg.onMo || null,
      onDong: cfg.onDong || null,
      onDoi: cfg.onDoi || null,
      con: function () { return so; },
      themLuot: function (n) {
        so = Math.max(0, so + (n || them));
        ghiSo(ma, so);
        capNhat();
        if (typeof inst.onDoi === 'function') { try { inst.onDoi(so); } catch (e) {} }
      },
      kiemTra: function () {
        if (so > 0) return true;
        moHop(inst);
        return false;
      },
      tru: function () {
        so = Math.max(0, so - 1);
        ghiSo(ma, so);
        capNhat();
        if (typeof inst.onDoi === 'function') { try { inst.onDoi(so); } catch (e) {} }
      },
      capNhat: capNhat,
      dong: function () {
        if (phienHienTai === inst) dongHop(true);
      }
    };

    capNhat();
    return inst;
  }

  W.GoiYQC = Api;
})(window, document);
