/* =====================================================================
   TÀI KHOẢN HỌC SINH DÙNG CHUNG (5SU — GÓC HỌC TẬP)
   - Sửa thông tin học sinh (Tên phụ huynh, Tên học sinh, Email)
   - Đổi passcode (bắt buộc chữ cái + chữ số + ký tự đặc biệt, đồng bộ mọi kho lưu)
   - Đăng nhập học sinh bằng Google (dùng chung GOOGLE_CLIENT_ID với trang quản trị
     nhưng TÁCH BIỆT HOÀN TOÀN xác thực, chỉ gọi dangNhapHocGoogle, không chạm phiên QT)
   Hỗ trợ đồng thời trình duyệt (window.TaiKhoanHS) và Node.js (module.exports).
   ===================================================================== */
(function (root) {
  'use strict';

  var GOOGLE_CLIENT_ID = '190410446399-iaccmmjrin7f82rlju6gatkn9vaarmev.apps.googleusercontent.com';
  var URL_MAY_CHU_MAC_DINH = 'https://script.google.com/macros/s/AKfycbwzZKqLzO2A5pX-25h36nSwihcVWDOxYy-K5TiSvgEaXenEjsnXv2PoilWx6JDYnkdTMQ/exec';
  var KHOA_NHO_DN = 'toan_dn';
  var KHOA_TEN_HS = 'gc_hoc_sinh';

  var GOOGLE_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true">'
    + '<path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2 5.1-4.4 6.7v5.6h7.1c4.2-3.8 6.6-9.5 6.6-16.3z"/>'
    + '<path fill="#34A853" d="M24 46c6 0 11-2 14.6-5.2l-7.1-5.6c-2 1.3-4.5 2.1-7.5 2.1-5.8 0-10.6-3.9-12.4-9.1H4.3v5.8C7.9 41.2 15.4 46 24 46z"/>'
    + '<path fill="#FBBC05" d="M11.6 28.2c-.5-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.8H4.3A22 22 0 0 0 2 24c0 3.6.9 6.9 2.3 9.8l7.3-5.6z"/>'
    + '<path fill="#EA4335" d="M24 10.7c3.3 0 6.2 1.1 8.5 3.3l6.3-6.3C35 4.1 30 2 24 2 15.4 2 7.9 6.8 4.3 13.8l7.3 5.8c1.8-5.2 6.6-8.9 12.4-8.9z"/>'
    + '</svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function chuanSdt(s) {
    var d = String(s || '').replace(/\D/g, '');
    if (/^84\d{9}$/.test(d)) d = '0' + d.slice(2);
    else if (/^840\d{9}$/.test(d)) d = d.slice(2);
    if (/^\d{9}$/.test(d) && d.charAt(0) !== '0') d = '0' + d;
    return d;
  }

  function sdtGon(s) {
    return chuanSdt(s).replace(/^0+/, '');
  }

  function ngayVN(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    return m ? (m[3] + '/' + m[2] + '/' + m[1]) : String(s || '');
  }

  function maBstPass(pass) {
    return String(pass || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, function (ch) {
      return '_x' + ch.charCodeAt(0).toString(16) + '_';
    });
  }

  function kiemTraEmail(email) {
    var s = String(email == null ? '' : email).trim().toLowerCase();
    if (!s) return true;
    return s.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  }

  /**
   * Kiểm tra passcode mới phía client (khớp 100% quy tắc phía Code.gs):
   * - 6–32 ký tự, không khoảng trắng, chỉ ASCII in được (tránh chữ có dấu bị coi là ký tự đặc biệt)
   * - Có ít nhất 1 chữ cái (A–Z), 1 chữ số (0–9) và 1 ký tự đặc biệt
   */
  function kiemTraPasscodeMoi(pass) {
    var s = String(pass == null ? '' : pass).trim();
    var khongCach = s.length > 0 && !/\s/.test(s);
    var chiAscii = s.length > 0 && /^[\x21-\x7E]+$/.test(s);
    var doDai = s.length >= 6 && s.length <= 32;
    var coChu = /[A-Za-z]/.test(s);
    var coSo = /[0-9]/.test(s);
    var coDacBiet = chiAscii && /[^A-Za-z0-9]/.test(s);

    var loi = '';
    if (!s) loi = 'Vui lòng nhập passcode mới';
    else if (/\s/.test(s)) loi = 'Passcode mới không được chứa khoảng trắng';
    else if (!chiAscii) loi = 'Chỉ dùng chữ cái không dấu (A–Z), chữ số (0–9) và ký tự đặc biệt';
    else if (!doDai) loi = 'Passcode mới cần từ 6 đến 32 ký tự';
    else if (!coChu) loi = 'Passcode mới phải có ít nhất 1 chữ cái (A–Z)';
    else if (!coSo) loi = 'Passcode mới phải có ít nhất 1 chữ số (0–9)';
    else if (!coDacBiet) loi = 'Passcode mới phải có ít nhất 1 ký tự đặc biệt (ví dụ: @, #, !, $, %)';

    return {
      hopLe: !!(s && khongCach && chiAscii && doDai && coChu && coSo && coDacBiet),
      loi: loi,
      chuanHoa: s.toUpperCase(),
      quyTac: {
        doDai: !!(doDai && khongCach && chiAscii),
        coChu: coChu,
        coSo: coSo,
        coDacBiet: coDacBiet,
        khongCach: khongCach,
        chiAscii: chiAscii
      }
    };
  }

  function taoNutGoogleHtml(id, lopThem, chuNut) {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      setTimeout(function () { taiGsiScript().catch(function () {}); }, 0);
    }
    return '<div class="tkhs-hoac"><span>hoặc</span></div>'
      + '<button type="button" class="tkhs-nut-gg' + (lopThem ? ' ' + lopThem : '') + '"'
      + (id ? ' id="' + esc(id) + '"' : '') + '>'
      + GOOGLE_SVG + '<span>' + esc(chuNut || 'Đăng nhập bằng Google') + '</span></button>';
  }

  function ghiNho(sdt, pass, lauDai) {
    var v = JSON.stringify({ sdt: sdt, pass: pass });
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(KHOA_NHO_DN, v); } catch (e) { }
    try {
      if (typeof localStorage !== 'undefined') {
        if (lauDai === false) localStorage.removeItem(KHOA_NHO_DN);
        else localStorage.setItem(KHOA_NHO_DN, v);
      }
    } catch (e) { }
  }

  function ghiTen(sdt, d) {
    if (!d || typeof localStorage === 'undefined') return;
    try {
      var cu = JSON.parse(localStorage.getItem(KHOA_TEN_HS) || 'null') || {};
      var moi = {
        sdt: chuanSdt(sdt || d.sdt || cu.sdt || ''),
        ten: d.tenHs !== undefined ? (d.tenHs || '') : (cu.ten || ''),
        gt: d.gioiTinh !== undefined ? (d.gioiTinh || '') : (cu.gt || ''),
        ph: d.tenPh !== undefined ? (d.tenPh || '') : (cu.ph || ''),
        han: d.hanDen !== undefined ? (d.hanDen || '') : (cu.han || ''),
        con: d.conNgay !== undefined ? d.conNgay : cu.con,
        email: d.email !== undefined ? (d.email || '') : (cu.email || '')
      };
      localStorage.setItem(KHOA_TEN_HS, JSON.stringify(moi));
    } catch (e) { }
  }

  /**
   * Cập nhật toan_dn, gc_hoc_sinh và di chuyển toàn bộ khoá lưu tiến độ theo passcode mới
   * trên mọi môn học (Toán 1–5, Theme, Tiếng Anh SGK 1–5, Luyện nghe, Pre A1, Giao tiếp, Bộ sưu tập).
   */
  function capNhatLuuTruLocal(sdt, passCu, passMoi, ttMoi, storageOverride) {
    var ls = storageOverride || (typeof localStorage !== 'undefined' ? localStorage : null);
    var ss = typeof sessionStorage !== 'undefined' ? sessionStorage : null;
    var sdtChuan = chuanSdt(sdt);
    var gon = sdtGon(sdtChuan);

    if (passMoi) {
      var pMoiUp = String(passMoi).trim().toUpperCase();
      var vMoi = JSON.stringify({ sdt: sdtChuan, pass: pMoiUp });
      try { if (ss && ss.getItem(KHOA_NHO_DN)) ss.setItem(KHOA_NHO_DN, vMoi); } catch (e) { }
      try { if (ls && ls.getItem(KHOA_NHO_DN)) ls.setItem(KHOA_NHO_DN, vMoi); } catch (e) { }

      if (passCu && ls) {
        var pCuUp = String(passCu).trim().toUpperCase();
        if (pCuUp && pCuUp !== pMoiUp) {
          var bstCu1 = maBstPass(pCuUp);
          var bstCu2 = pCuUp.replace(/[^A-Z0-9_-]/g, '');
          var bstMoi = maBstPass(pMoiUp);
          var keys = [];
          try {
            for (var i = 0; i < ls.length; i++) keys.push(ls.key(i));
          } catch (e) {
            keys = Object.keys(ls || {});
          }
          keys.forEach(function (k) {
            if (!k) return;
            var kMoi = '';
            // Toán 1–5 stars & theme: toan<n>kntt..._5su:<gon>|<PASS> & toan_theme:<gon>|<PASS>
            if ((k.indexOf('toan') === 0) && k.slice(-('|' + pCuUp).length) === '|' + pCuUp) {
              if (k.indexOf(':' + gon + '|' + pCuUp) >= 0) {
                kMoi = k.slice(0, -pCuUp.length) + pMoiUp;
              }
            } else if (/^tieng_anh_\d+_global_success_stars_v\d+_/.test(k) && k.slice(-('_' + gon + '_' + pCuUp).length) === '_' + gon + '_' + pCuUp) {
              kMoi = k.slice(0, -pCuUp.length) + pMoiUp;
            } else if (/^(ta_da_nghe_|pre_a1_da_nghe_)/.test(k) && k.slice(-('_' + pCuUp).length) === '_' + pCuUp) {
              var body = k.slice(k.indexOf('_da_nghe_') + 9, -('_' + pCuUp).length);
              if (sdtGon(body) === gon) kMoi = k.slice(0, -pCuUp.length) + pMoiUp;
            } else if (/^gochoctap-giao-tiep-v\d+-tk-/.test(k) && k.slice(-('-' + gon + '-' + pCuUp).length) === '-' + gon + '-' + pCuUp) {
              kMoi = k.slice(0, -pCuUp.length) + pMoiUp;
            } else if (k.indexOf('gc_bst_v1_') === 0) {
              if (k.slice(-('_hs_' + gon + '_' + bstCu1).length) === '_hs_' + gon + '_' + bstCu1) {
                kMoi = k.slice(0, -bstCu1.length) + bstMoi;
              } else if (bstCu2 && bstCu2 !== bstCu1 && k.slice(-('_hs_' + gon + '_' + bstCu2).length) === '_hs_' + gon + '_' + bstCu2) {
                kMoi = k.slice(0, -bstCu2.length) + bstMoi;
              }
            }
            if (kMoi && kMoi !== k) {
              try {
                var val = ls.getItem(k);
                if (val !== null && val !== undefined) {
                  if (ls.getItem(kMoi) === null) ls.setItem(kMoi, val);
                  ls.removeItem(k);
                }
              } catch (e) { }
            }
          });
        }
      }
    }

    if (ttMoi && !storageOverride) {
      ghiTen(sdtChuan, ttMoi);
    }
  }

  function goiMay(mayChu, viec, duLieu) {
    var url = mayChu || URL_MAY_CHU_MAC_DINH;
    var du = { viec: viec, action: viec };
    if (duLieu) {
      Object.keys(duLieu).forEach(function (k) { du[k] = duLieu[k]; });
    }
    var hc = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var hen = hc ? setTimeout(function () { hc.abort(); }, 25000) : 0;
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(du),
      signal: hc ? hc.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('Máy chủ đang bận (mã ' + r.status + '), thử lại sau ít phút nhé');
      return r.json();
    }).catch(function (e) {
      if (e && e.name === 'AbortError') throw new Error('Máy chủ phản hồi chậm, bấm thử lại nhé');
      if (e && /fetch|network|load failed/i.test(e.message || '')) throw new Error('Chưa kết nối được mạng, kiểm tra Wi-Fi rồi thử lại nhé');
      throw e;
    }).then(function (v) { clearTimeout(hen); return v; }, function (e) { clearTimeout(hen); throw e; });
  }

  function baoNhanh(text) {
    if (typeof document === 'undefined') return;
    var b = document.getElementById('tkhsBao');
    if (!b) {
      b = document.createElement('div');
      b.id = 'tkhsBao';
      b.className = 'tkhs-bao';
      b.setAttribute('role', 'status');
      document.body.appendChild(b);
    }
    b.textContent = text || '';
    b.classList.add('hien');
    clearTimeout(baoNhanh._t);
    baoNhanh._t = setTimeout(function () { b.classList.remove('hien'); }, 2800);
  }

  /* ---------- Nạp Google Identity Services (OAuth2 popup đồng bộ, không dùng FedCM One Tap) ---------- */
  function gsiSanSang() {
    var a = typeof window !== 'undefined' && window.google && window.google.accounts;
    return !!(a && a.oauth2 && typeof a.oauth2.initTokenClient === 'function');
  }

  function taiGsiScript() {
    if (gsiSanSang()) return Promise.resolve();
    if (taiGsiScript._p) return taiGsiScript._p;
    taiGsiScript._p = new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || !document.head) {
        reject(new Error('Không ở môi trường trình duyệt'));
        return;
      }
      var done = false;
      var check = 0;
      var t = setTimeout(function () {
        if (done) return;
        done = true;
        if (check) clearInterval(check);
        taiGsiScript._p = null;
        reject(new Error('Không tải được dịch vụ đăng nhập Google, kiểm tra mạng rồi thử lại nhé'));
      }, 12000);
      var existed = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existed) {
        check = setInterval(function () {
          if (gsiSanSang()) {
            clearInterval(check); clearTimeout(t);
            if (!done) { done = true; resolve(); }
          }
        }, 50);
        return;
      }
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = function () {
        if (done) return;
        if (gsiSanSang()) {
          clearTimeout(t); done = true; resolve();
          return;
        }
        check = setInterval(function () {
          if (gsiSanSang()) {
            clearInterval(check); clearTimeout(t);
            if (!done) { done = true; resolve(); }
          }
        }, 40);
      };
      s.onerror = function () {
        clearTimeout(t);
        if (done) return;
        done = true; taiGsiScript._p = null;
        reject(new Error('Không kết nối được dịch vụ Google, kiểm tra Wi-Fi rồi thử lại nhé'));
      };
      document.head.appendChild(s);
    });
    return taiGsiScript._p;
  }

  /* Nạp sẵn script Google ở nền để khi bấm nút có thể mở popup đồng bộ ngay trong user gesture */
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    var napSanGsi = function () { taiGsiScript().catch(function () {}); };
    if (document.head) setTimeout(napSanGsi, 0);
    else document.addEventListener('DOMContentLoaded', napSanGsi, { once: true });
  }

  function layTokenGoogle() {
    return new Promise(function (resolve, reject) {
      var xong = false;
      function ketThuc(ok, val) {
        if (xong) return;
        xong = true;
        if (ok) resolve(val);
        else reject(val);
      }

      function moPopupOAuth2() {
        if (!gsiSanSang()) {
          ketThuc(false, new Error('Dịch vụ đăng nhập Google chưa sẵn sàng'));
          return;
        }
        try {
          var client = window.google.accounts.oauth2.initTokenClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: 'openid email profile',
            callback: function (kq) {
              if (!kq) { ketThuc(false, new Error('Chưa nhận được phản hồi từ Google')); return; }
              if (kq.error) { ketThuc(false, new Error('Không đăng nhập được bằng Google (' + kq.error + ')')); return; }
              if (!kq.access_token) { ketThuc(false, new Error('Chưa lấy được mã xác thực Google')); return; }
              ketThuc(true, kq.access_token);
            },
            error_callback: function (err) {
              var loai = err && err.type;
              if (loai === 'popup_failed_to_open') {
                ketThuc(false, new Error('Trình duyệt đang chặn cửa sổ bật lên (popup). Hãy cho phép popup rồi thử lại nhé'));
              } else {
                ketThuc(false, new Error('Bạn đã đóng cửa sổ đăng nhập Google'));
              }
            }
          });
          /* Luôn buộc hiện chọn tài khoản và hoàn toàn độc lập với phiên quản trị */
          client.requestAccessToken({ prompt: 'select_account' });
        } catch (err) {
          ketThuc(false, err instanceof Error ? err : new Error('Không mở được cửa sổ đăng nhập Google'));
        }
      }

      if (gsiSanSang()) {
        moPopupOAuth2();
      } else {
        taiGsiScript().then(moPopupOAuth2).catch(function (err) {
          ketThuc(false, err);
        });
      }
    });
  }

  /* ---------- Lớp phủ modal dùng chung ---------- */
  function moKhungModal(html, giuKhiBamNen) {
    var lop = document.getElementById('tkhsLopModal');
    if (!lop) {
      lop = document.createElement('div');
      lop.id = 'tkhsLopModal';
      lop.className = 'tkhs-lop';
      document.body.appendChild(lop);
      var nhanNen = false;
      lop.addEventListener('mousedown', function (e) { nhanNen = (e.target === lop); });
      lop.addEventListener('click', function (e) {
        if (e.target.closest('[data-tkhs-dong]')) { dongKhungModal(); return; }
        if (e.target === lop && nhanNen && !lop.dataset.giu) dongKhungModal();
      });
    }
    if (giuKhiBamNen) lop.dataset.giu = '1'; else delete lop.dataset.giu;
    lop.innerHTML = '<div class="tkhs-khung" role="dialog" aria-modal="true">'
      + '<button type="button" class="tkhs-dong" data-tkhs-dong aria-label="Đóng">✕</button>'
      + html + '</div>';
    lop.hidden = false;
    return lop;
  }

  function dongKhungModal() {
    var lop = document.getElementById('tkhsLopModal');
    if (!lop) return;
    lop.hidden = true;
    lop.innerHTML = '';
  }

  function datNutTai(nut, dangTai, chuTai) {
    if (!nut) return;
    if (dangTai) {
      if (nut.dataset.tkhsGoc == null) nut.dataset.tkhsGoc = nut.innerHTML;
      nut.disabled = true;
      nut.innerHTML = '<span class="tkhs-xoay" aria-hidden="true"></span><span>' + esc(chuTai || 'Đang xử lý…') + '</span>';
    } else {
      nut.disabled = false;
      if (nut.dataset.tkhsGoc != null) {
        nut.innerHTML = nut.dataset.tkhsGoc;
        delete nut.dataset.tkhsGoc;
      }
    }
  }

  function moHopChonCon(email, dsHS, onChon) {
    var cards = dsHS.map(function (hs, idx) {
      var avt = hs.gioiTinh === 'nu' ? '👧' : '👦';
      var hanChu = hs.hetHan
        ? 'Hết hạn ' + ngayVN(hs.hanDen || '')
        : (hs.conNgay != null ? 'Còn ' + hs.conNgay + ' ngày' : (hs.hanDen ? 'Hạn ' + ngayVN(hs.hanDen) : 'Không giới hạn'));
      return '<button type="button" class="tkhs-chon-be" data-idx="' + idx + '">'
        + '<span class="tkhs-be-avt">' + avt + '</span>'
        + '<span class="tkhs-be-tt"><b>Bé ' + esc(hs.tenHs || '') + '</b>'
        + '<small>' + (hs.tenPh ? 'PH: ' + esc(hs.tenPh) + ' · ' : '') + 'SĐT ' + esc(hs.sdt || '') + '</small></span>'
        + '<span class="tkhs-be-han' + (hs.hetHan ? ' het' : '') + '">' + esc(hanChu) + '</span>'
        + '</button>';
    }).join('');

    var lop = moKhungModal('<div class="tkhs-bieu">👨‍👩‍👧‍👦</div>'
      + '<h3>Chọn hồ sơ học sinh</h3>'
      + '<p class="tkhs-mota">Email <b>' + esc(email) + '</b> đang liên kết với ' + dsHS.length + ' bạn nhỏ. Chọn bé cần vào học nhé:</p>'
      + '<div class="tkhs-ds-be">' + cards + '</div>'
      + '<div class="tkhs-loi" id="tkhsChonLoi"></div>'
      + '<div class="tkhs-nut-hang"><button type="button" class="tkhs-nut-huy" style="width:100%" data-tkhs-dong>Đóng</button></div>', false);

    lop.querySelectorAll('.tkhs-chon-be').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.dataset.idx);
        var hs = dsHS[idx];
        var loiEl = document.getElementById('tkhsChonLoi');
        loiEl.textContent = '';
        lop.querySelectorAll('.tkhs-chon-be').forEach(function (b) { b.disabled = true; });
        onChon(hs, function (err) {
          lop.querySelectorAll('.tkhs-chon-be').forEach(function (b) { b.disabled = false; });
          if (loiEl) loiEl.textContent = (err && err.message) || String(err || 'Không đăng nhập được');
        });
      };
    });
  }

  /* ---------- 1. Đăng nhập học sinh bằng Google ---------- */
  function dangNhapGoogle(opts) {
    opts = opts || {};
    var mayChu = opts.mayChu || URL_MAY_CHU_MAC_DINH;
    var nut = opts.nutEl || null;
    var loiEl = opts.loiEl || null;
    var docNho = function () {
      if (typeof opts.nho === 'function') return !!opts.nho();
      return opts.nho !== false;
    };
    var baoLoi = function (msg) {
      if (loiEl) {
        if (loiEl.classList) loiEl.classList.remove('tot');
        loiEl.textContent = msg || '';
      } else if (msg) {
        baoNhanh(msg);
      }
      if (typeof opts.onLoi === 'function') opts.onLoi(msg);
    };

    if (loiEl) {
      if (loiEl.classList) loiEl.classList.remove('tot');
      loiEl.textContent = '';
    }
    datNutTai(nut, true, 'Đang kết nối Google…');

    var tokenDung = '';
    return layTokenGoogle().then(function (token) {
      tokenDung = token;
      datNutTai(nut, true, 'Đang kiểm tra hồ sơ…');
      return goiMay(mayChu, 'dangNhapHocGoogle', {
        token: token,
        lop: Number(opts.lop) || 1,
        nhe: !!opts.nhe,
        can: opts.can || ''
      });
    }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && d.loi) || 'Không đăng nhập được bằng tài khoản Google');

      var xuLyKetQua = function (kq) {
        if (!kq || !kq.ok) throw new Error((kq && kq.loi) || 'Không đăng nhập được');
        if (kq.hetHan) {
          if (typeof opts.onHetHan === 'function') {
            opts.onHetHan(kq);
          } else {
            baoLoi('Tài khoản của bé ' + (kq.tenHs || '') + ' đã hết hạn (' + ngayVN(kq.hanDen || '') + '). Vui lòng liên hệ để gia hạn.');
          }
          return;
        }
        if (!kq.sdt || !kq.pass) throw new Error('Thiếu thông tin truy cập của học sinh');
        ghiNho(kq.sdt, kq.pass, docNho());
        ghiTen(kq.sdt, kq);
        if (typeof opts.onThanhCong === 'function') opts.onThanhCong(kq.sdt, kq.pass, kq);
      };

      if (d.nhieuHS && Array.isArray(d.dsHS)) {
        datNutTai(nut, false);
        moHopChonCon(d.email, d.dsHS, function (hs, onFail) {
          goiMay(mayChu, 'dangNhapHocGoogle', {
            token: tokenDung,
            chonDong: hs.dong,
            lop: Number(opts.lop) || 1,
            nhe: !!opts.nhe,
            can: opts.can || ''
          }).then(function (kq) {
            if (!kq || !kq.ok) throw new Error((kq && kq.loi) || 'Không đăng nhập được');
            if (kq.hetHan) {
              dongKhungModal();
              xuLyKetQua(kq);
              return;
            }
            dongKhungModal();
            xuLyKetQua(kq);
          }).catch(function (err) {
            onFail(err);
          });
        });
        return;
      }

      datNutTai(nut, false);
      xuLyKetQua(d);
    }).catch(function (err) {
      datNutTai(nut, false);
      baoLoi((err && err.message) || 'Không đăng nhập được bằng Google');
    });
  }

  /* ---------- 2. Cập nhật thông tin học sinh (Tên PH, Tên HS, Email) ---------- */
  function moCapNhatThongTin(opts) {
    opts = opts || {};
    var sdt = chuanSdt(opts.sdt || '');
    var pass = String(opts.pass || '').trim();
    if (!sdt || !pass) { baoNhanh('Vui lòng đăng nhập để cập nhật thông tin'); return; }
    var mayChu = opts.mayChu || URL_MAY_CHU_MAC_DINH;

    moKhungModal('<div class="tkhs-bieu">✏️</div>'
      + '<h3>Cập nhật thông tin học sinh</h3>'
      + '<p class="tkhs-mota">Chỉnh sửa tên phụ huynh, tên bé hoặc email liên kết đăng nhập Google.</p>'
      + '<div class="tkhs-the-sdt"><span>Số điện thoại tài khoản</span><b>' + esc(sdt) + '</b></div>'
      + '<form id="tkhsFormSua" novalidate>'
      + '<label class="tkhs-truong">Họ và tên phụ huynh <span class="tkhs-sao">*</span>'
      + '<input type="text" id="tkhsSuaPh" maxlength="120" autocomplete="name" value="' + esc(opts.tenPh || '') + '" required></label>'
      + '<label class="tkhs-truong">Tên học sinh <span class="tkhs-sao">*</span>'
      + '<input type="text" id="tkhsSuaHs" maxlength="120" value="' + esc(opts.tenHs || '') + '" required></label>'
      + '<label class="tkhs-truong">Email phụ huynh'
      + '<input type="email" id="tkhsSuaEmail" maxlength="160" autocomplete="email" placeholder="Ví dụ: phuhuynh@gmail.com" value="' + esc(opts.email || '') + '">'
      + '<small>Nhập đúng Gmail của phụ huynh để dùng nút "Đăng nhập bằng Google" nhanh chóng.</small></label>'
      + '<div class="tkhs-loi" id="tkhsSuaLoi" role="alert"></div>'
      + '<div class="tkhs-nut-hang">'
      + '<button type="button" class="tkhs-nut-huy" data-tkhs-dong>Hủy</button>'
      + '<button type="submit" class="tkhs-nut-chinh" id="tkhsSuaLuu">Lưu thay đổi</button>'
      + '</div></form>', true);

    var oPh = document.getElementById('tkhsSuaPh');
    var oHs = document.getElementById('tkhsSuaHs');
    var oEm = document.getElementById('tkhsSuaEmail');
    var nutLuu = document.getElementById('tkhsSuaLuu');
    var loiEl = document.getElementById('tkhsSuaLoi');

    // Nếu cache cũ chưa có email/tên PH thì tự lấy thông tin mới nhất từ máy chủ trước khi lưu để tránh ghi đè trống
    if (opts.email === undefined || !opts.tenPh || !opts.tenHs) {
      nutLuu.disabled = true;
      loiEl.textContent = 'Đang tải thông tin hiện tại…';
      goiMay(mayChu, 'dangNhapHoc', { sdt: sdt, pass: pass, lop: 1, nhe: true }).then(function (d) {
        if (!document.getElementById('tkhsFormSua')) return;
        loiEl.textContent = '';
        nutLuu.disabled = false;
        if (d && d.ok && !d.hetHan) {
          if (!oPh.value.trim() && d.tenPh) oPh.value = d.tenPh;
          if (!oHs.value.trim() && d.tenHs) oHs.value = d.tenHs;
          if (opts.email === undefined && !oEm.value.trim() && d.email) oEm.value = d.email;
          ghiTen(sdt, d);
        }
      }).catch(function () {
        if (document.getElementById('tkhsFormSua')) {
          loiEl.textContent = '';
          nutLuu.disabled = false;
        }
      });
    }

    setTimeout(function () { if (oPh) oPh.focus(); }, 50);

    document.getElementById('tkhsFormSua').onsubmit = function (e) {
      e.preventDefault();
      if (nutLuu.disabled) return;
      var tenPh = oPh.value.trim();
      var tenHs = oHs.value.trim();
      var email = oEm.value.trim().toLowerCase();
      loiEl.classList.remove('tot');
      if (!tenPh) { loiEl.textContent = 'Vui lòng nhập họ và tên phụ huynh'; oPh.focus(); return; }
      if (!tenHs) { loiEl.textContent = 'Vui lòng nhập tên học sinh'; oHs.focus(); return; }
      if (!kiemTraEmail(email)) { loiEl.textContent = 'Địa chỉ email chưa đúng định dạng'; oEm.focus(); return; }

      nutLuu.disabled = true;
      nutLuu.textContent = 'Đang lưu…';
      loiEl.textContent = '';
      goiMay(mayChu, 'capNhatThongTinHS', {
        sdt: sdt,
        pass: pass,
        tenPh: tenPh,
        tenHs: tenHs,
        email: email
      }).then(function (d) {
        if (!d || !d.ok) throw new Error((d && d.loi) || 'Không cập nhật được thông tin');
        capNhatLuuTruLocal(sdt, null, null, d);
        dongKhungModal();
        baoNhanh('Đã cập nhật thông tin học sinh!');
        if (typeof opts.onThanhCong === 'function') opts.onThanhCong(d);
      }).catch(function (err) {
        nutLuu.disabled = false;
        nutLuu.textContent = 'Lưu thay đổi';
        loiEl.textContent = (err && err.message) || 'Không cập nhật được thông tin';
      });
    };
  }

  /* ---------- 3. Đổi passcode học sinh (bắt buộc chữ cái + chữ số + ký tự đặc biệt) ---------- */
  function moDoiPasscode(opts) {
    opts = opts || {};
    var sdt = chuanSdt(opts.sdt || '');
    var passHienTai = String(opts.pass || '').trim();
    if (!sdt || !passHienTai) { baoNhanh('Vui lòng đăng nhập để đổi passcode'); return; }
    var mayChu = opts.mayChu || URL_MAY_CHU_MAC_DINH;

    moKhungModal('<div class="tkhs-bieu">🔑</div>'
      + '<h3>Đổi passcode</h3>'
      + '<p class="tkhs-mota">' + (opts.tenHs ? 'Bé <b>' + esc(opts.tenHs) + '</b> · ' : '') + 'SĐT <b>' + esc(sdt) + '</b></p>'
      + '<form id="tkhsFormPass" novalidate>'
      + '<label class="tkhs-truong">Passcode hiện tại <span class="tkhs-sao">*</span>'
      + '<div class="tkhs-boc-input">'
      + '<input type="password" id="tkhsPassCu" autocomplete="current-password" placeholder="Nhập passcode đang dùng" required>'
      + '<button type="button" class="tkhs-mat" data-mat="tkhsPassCu" aria-label="Hiện passcode hiện tại">👁</button>'
      + '</div></label>'
      + '<label class="tkhs-truong">Passcode mới <span class="tkhs-sao">*</span>'
      + '<div class="tkhs-boc-input">'
      + '<input type="password" id="tkhsPassMoi" autocomplete="new-password" placeholder="Ví dụ: An@2026" required>'
      + '<button type="button" class="tkhs-mat" data-mat="tkhsPassMoi" aria-label="Hiện passcode mới">👁</button>'
      + '</div></label>'
      + '<div class="tkhs-qt" id="tkhsQtDs">'
      + '<div class="tkhs-qt-item" data-qt="doDai"><i>•</i><span>Từ 6 đến 32 ký tự, không dấu cách / tiếng Việt có dấu</span></div>'
      + '<div class="tkhs-qt-item" data-qt="coChu"><i>•</i><span>Có ít nhất 1 chữ cái (A–Z)</span></div>'
      + '<div class="tkhs-qt-item" data-qt="coSo"><i>•</i><span>Có ít nhất 1 chữ số (0–9)</span></div>'
      + '<div class="tkhs-qt-item" data-qt="coDacBiet"><i>•</i><span>Có ít nhất 1 ký tự đặc biệt (ví dụ: @, #, !, $, %, *)</span></div>'
      + '</div>'
      + '<label class="tkhs-truong">Nhập lại passcode mới <span class="tkhs-sao">*</span>'
      + '<div class="tkhs-boc-input">'
      + '<input type="password" id="tkhsPassLai" autocomplete="new-password" placeholder="Nhập lại passcode mới" required>'
      + '<button type="button" class="tkhs-mat" data-mat="tkhsPassLai" aria-label="Hiện lại passcode mới">👁</button>'
      + '</div></label>'
      + '<div class="tkhs-loi" id="tkhsPassLoi" role="alert"></div>'
      + '<div class="tkhs-nut-hang">'
      + '<button type="button" class="tkhs-nut-huy" data-tkhs-dong>Hủy</button>'
      + '<button type="submit" class="tkhs-nut-chinh" id="tkhsPassLuu">Đổi passcode</button>'
      + '</div></form>', true);

    var oCu = document.getElementById('tkhsPassCu');
    var oMoi = document.getElementById('tkhsPassMoi');
    var oLai = document.getElementById('tkhsPassLai');
    var nutLuu = document.getElementById('tkhsPassLuu');
    var loiEl = document.getElementById('tkhsPassLoi');

    document.querySelectorAll('#tkhsLopModal [data-mat]').forEach(function (btn) {
      btn.onclick = function () {
        var inp = document.getElementById(btn.dataset.mat);
        if (!inp) return;
        var dangAn = inp.type === 'password';
        inp.type = dangAn ? 'text' : 'password';
        btn.textContent = dangAn ? '🙈' : '👁';
      };
    });

    function capNhatChecklist() {
      var val = oMoi.value;
      var kq = kiemTraPasscodeMoi(val);
      ['doDai', 'coChu', 'coSo', 'coDacBiet'].forEach(function (k) {
        var row = document.querySelector('#tkhsQtDs [data-qt="' + k + '"]');
        if (!row) return;
        var dat = !!kq.quyTac[k];
        row.classList.toggle('dat', !!val && dat);
        row.classList.toggle('sai', !!val && !dat);
        var ic = row.querySelector('i');
        if (ic) ic.textContent = !val ? '•' : (dat ? '✓' : '✕');
      });
      return kq;
    }

    oMoi.addEventListener('input', capNhatChecklist);
    setTimeout(function () { if (oCu) oCu.focus(); }, 50);

    document.getElementById('tkhsFormPass').onsubmit = function (e) {
      e.preventDefault();
      if (nutLuu.disabled) return;
      var passCu = oCu.value.trim();
      var passMoi = oMoi.value.trim();
      var passLai = oLai.value.trim();
      loiEl.classList.remove('tot');

      if (!passCu) { loiEl.textContent = 'Vui lòng nhập passcode hiện tại'; oCu.focus(); return; }
      var kt = capNhatChecklist();
      if (!kt.hopLe) { loiEl.textContent = kt.loi; oMoi.focus(); return; }
      if (!passLai) { loiEl.textContent = 'Vui lòng nhập lại passcode mới'; oLai.focus(); return; }
      if (passMoi.toUpperCase() !== passLai.toUpperCase()) {
        loiEl.textContent = 'Hai lần nhập passcode mới chưa giống nhau';
        oLai.focus();
        return;
      }
      if (passCu.toUpperCase() === kt.chuanHoa) {
        loiEl.textContent = 'Passcode mới cần khác passcode hiện tại';
        oMoi.focus();
        return;
      }

      nutLuu.disabled = true;
      nutLuu.textContent = 'Đang đổi…';
      loiEl.textContent = '';

      goiMay(mayChu, 'doiPassHS', {
        sdt: sdt,
        passCu: passCu,
        passMoi: passMoi
      }).then(function (d) {
        if (!d || !d.ok) throw new Error((d && d.loi) || 'Không đổi được passcode');
        var pcMoi = d.passcode || kt.chuanHoa;
        capNhatLuuTruLocal(sdt, passHienTai, pcMoi);
        dongKhungModal();
        baoNhanh('Đã đổi passcode thành công! Toàn bộ lịch sử học đã được giữ nguyên.');
        if (typeof opts.onThanhCong === 'function') opts.onThanhCong(pcMoi, d);
      }).catch(function (err) {
        nutLuu.disabled = false;
        nutLuu.textContent = 'Đổi passcode';
        loiEl.textContent = (err && err.message) || 'Không đổi được passcode';
      });
    };
  }

  /* ---------- 4. Luồng vào học dùng chung (13/12/2026) ----------
     Mọi trang có tài khoản học sinh (trang chủ, Toán 1–5, Tiếng Việt 1–5, Tiếng Anh 1–5, Luyện nghe, Pre A1,
     Luyện giao tiếp, Kiểm tra IQ) vào học theo cùng một kiểu. Trang chỉ gọi các hàm dưới đây, không tự vẽ
     biểu mẫu, nút hay bảng tài khoản riêng; phần nhận tài khoản và tiến độ sau đăng nhập vẫn là của trang.
       veNutTK(el, tk, o) / htmlNutTK(id, tk, o) : nút tài khoản ở góc phải đầu trang
           tk = null là khách; { tenHs, gioiTinh, hanDen, conNgay, hetHan, dangVao, ngoaiTuyen }
           o  = { thu: nhãn học thử của khách, toi: true khi đầu trang nền tối, them: HTML thêm vào cuối nút }
       moDangNhapHS(opts)  : hộp đăng nhập / đăng ký cho con (chú thích ở 4e)
       moBangTK(o)         : bảng tài khoản { tk, tienDo: HTML, nutThem: {chu, ham}, onCapNhat(), onDoiPass(), onDangXuat() }
       moiDangKy(o)        : hộp "Đăng ký để học tiếp" khi hết lượt học thử { loi: HTML, tieuDe, chuDeSau, onDeSau(), dangNhap: opts }
       veTheMoi(el, o)     : thẻ mời nhỏ trong trang cho khách { tieuDe, nhan, loi: HTML, dangNhap: opts }
       baoHetHanHS(d) / baoHetHanMotLan(d, sdt) : hộp "Hết hạn sử dụng" (bản một lần mỗi phiên cho mỗi tài khoản)
       chaoBe(ten)         : lời chào nhỏ khi máy đã nhớ đăng nhập, một lần mỗi phiên trên mỗi trang
       dongHopTK()         : đóng hộp đang mở */
  var LIEN_HE = { ten: 'Mr Hiền', so: '0941835567' };
  var MO_TA_DANG_NHAP = 'Một tài khoản dùng chung cho Toán, Tiếng Việt, Tiếng Anh, Luyện nghe và Kiểm tra IQ. Đăng nhập ở đây thì các môn khác tự nhận.';
  var CHAO_MAC_DINH = 'Các môn học đã sẵn sàng.<br>Bé vào học thôi nào!';
  var MUI_TEN_NHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  var MUI_XUONG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var hopTKDangMo = null;

  /* Tiêu đề hộp dùng phông Baloo 2 như trang chủ; trang chưa nạp thì nạp thêm một lần */
  function napPhongDangNhap() {
    if (document.querySelector('link[href*="Baloo+2"],link[data-tkdn-phong]')) return;
    var coSan = false;
    try {
      coSan = [].some.call(document.styleSheets, function (ss) {
        try { return [].some.call(ss.cssRules || [], function (r) { return r.href && /Baloo/.test(r.href); }); } catch (e) { return false; }
      });
    } catch (e) { }
    if (coSan) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700;800&family=Be+Vietnam+Pro:wght@500;600;700&display=swap';
    l.setAttribute('data-tkdn-phong', '1');
    document.head.appendChild(l);
  }

  function anhBe(gt) { return gt === 'nu' ? '👧' : gt === 'nam' ? '👦' : '🧒'; }
  /* Số ngày còn lại tính theo hạn dùng (đúng cả khi mở trang qua nhiều ngày); null là không giới hạn */
  function soNgayConLai(tk) {
    if (!tk) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tk.hanDen || '').trim());
    if (m) {
      var d = new Date();
      return Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    }
    if (tk.conNgay !== undefined && tk.conNgay !== null && tk.conNgay !== '' && !isNaN(Number(tk.conNgay))) return Number(tk.conNgay);
    return null;
  }
  /* Tên bé đã nhớ trên máy (gc_hoc_sinh), nếu cùng số điện thoại đang nhớ đăng nhập */
  function tenDaNho(sdt) {
    try {
      var c = JSON.parse(localStorage.getItem(KHOA_TEN_HS) || 'null');
      if (c && sdt && sdtGon(c.sdt) === sdtGon(sdt)) {
        return { tenHs: c.ten || '', gioiTinh: c.gt || '', tenPh: c.ph || '', email: c.email || '', hanDen: c.han || '', conNgay: c.con };
      }
    } catch (e) { }
    return { tenHs: '', gioiTinh: '' };
  }
  function giaoNeu(o, ten) { return o && typeof o[ten] === 'function' ? o[ten] : null; }
  function gop(a, b) { var k, r = {}; for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) r[k] = a[k]; for (k in b) if (Object.prototype.hasOwnProperty.call(b, k)) r[k] = b[k]; return r; }

  /* ---- 4a. Lõi hộp: lớp phủ, khoá cuộn, phím (Esc, Enter, Tab), trả tiêu điểm khi đóng ---- */
  function taoHopTK(o) {
    o = o || {};
    if (hopTKDangMo) hopTKDangMo.dong(true);
    napPhongDangNhap();
    var truoc = document.activeElement;
    var nen = document.createElement('div');
    nen.className = 'tkdn-hop';
    document.body.appendChild(nen);
    var cuCuon = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    var nhanNen = false;
    var ctl = { nen: nen, daGiao: false, chaoXong: null, henChao: 0 };
    hopTKDangMo = ctl;

    ctl.dong = function (imLang) {
      if (!nen.parentNode) return;
      clearTimeout(ctl.henChao);
      nen.parentNode.removeChild(nen);
      document.documentElement.style.overflow = cuCuon;
      window.removeEventListener('keydown', phim, true);
      if (hopTKDangMo === ctl) hopTKDangMo = null;
      if (ctl.daGiao) return;
      if (!imLang && typeof o.onDong === 'function') o.onDong();
      if (truoc && truoc.focus && document.body.contains(truoc)) { try { truoc.focus({ preventScroll: true }); } catch (e) { } }
    };
    ctl.rung = function () {
      var k = nen.querySelector('.tkdn-khung'); if (!k) return;
      k.classList.remove('rung'); void k.offsetWidth; k.classList.add('rung');
    };
    /* giu: biểu mẫu không đóng khi chạm ra ngoài (tránh mất chữ đã gõ), khung rung nhẹ để báo */
    ctl.ve = function (html, giu) {
      if (giu) nen.setAttribute('data-giu', '1'); else nen.removeAttribute('data-giu');
      nen.innerHTML = '<div class="tkdn-khung" role="dialog" aria-modal="true" aria-labelledby="tkdnTieuDe">'
        + '<button type="button" class="tkdn-dong" data-tkdn-dong aria-label="Đóng">✕</button>' + html + '</div>';
      var dich = nen.querySelector('input[type=tel],input[type=text]') || nen.querySelector('.tkdn-nut-chinh') || nen.querySelector('.tkdn-dong');
      if (dich) setTimeout(function () { try { dich.focus({ preventScroll: true }); } catch (e) { } }, 60);
    };
    nen.addEventListener('mousedown', function (e) { nhanNen = e.target === nen; });
    nen.addEventListener('click', function (e) {
      if (ctl.chaoXong) { ctl.chaoXong(); return; }   // màn "Chào bé…": bấm đâu cũng đóng
      if (e.target.closest && e.target.closest('[data-tkdn-dong]')) { ctl.dong(); return; }
      if (e.target !== nen || !nhanNen) return;
      if (nen.getAttribute('data-giu')) { ctl.rung(); return; }
      ctl.dong(ctl.daGiao);
    });
    /* Phím khi hộp mở: Esc đóng (biểu mẫu còn chữ thì rung), Enter sang ô sau / gửi, Tab chỉ quanh trong hộp.
       Không phím nào lọt xuống trang bên dưới (nhiều trang có phím tắt riêng). */
    function phim(e) {
      var lopTk = document.getElementById('tkhsLopModal');
      if (lopTk && !lopTk.hidden) return;   // hộp chọn con / cập nhật thông tin đang mở bên trên
      if (!nen.parentNode) return;
      var k = e.key, dang = document.activeElement;
      if (k === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (ctl.chaoXong) { ctl.chaoXong(); return; }
        var coChu = [].some.call(nen.querySelectorAll('input[type=tel],input[type=text],input[type=email]'), function (x) { return x.value.trim(); });
        if (nen.getAttribute('data-giu') && coChu) ctl.rung(); else ctl.dong(ctl.daGiao);
        return;
      }
      if (k === 'Enter' && dang && dang.getAttribute && dang.getAttribute('data-tkdn-enter')) {
        e.preventDefault(); e.stopPropagation();
        var toi = dang.getAttribute('data-tkdn-enter');
        if (toi === 'gui') { var g = nen.querySelector('[data-tkdn-gui]'); if (g) g.click(); }
        else { var x = document.getElementById(toi); if (x) x.focus(); }
        return;
      }
      if (k === 'Tab') {
        var ds = [].slice.call(nen.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (x) { return x.offsetParent !== null; });
        if (ds.length) {
          var dau = ds[0], cuoi = ds[ds.length - 1];
          if (e.shiftKey && (dang === dau || !nen.contains(dang))) { e.preventDefault(); cuoi.focus(); }
          else if (!e.shiftKey && (dang === cuoi || !nen.contains(dang))) { e.preventDefault(); dau.focus(); }
        }
      }
      e.stopPropagation();
    }
    window.addEventListener('keydown', phim, true);
    return ctl;
  }
  function dongHopTK() { if (hopTKDangMo) hopTKDangMo.dong(); }

  /* ---- 4b. Nút tài khoản ---- */
  function trangThaiNut(tk) { return !tk ? 'khach' : tk.hetHan ? 'het' : tk.dangVao ? 'dang' : 'vao'; }
  function nhanNutTK(tk) {
    var tt = trangThaiNut(tk), ten = tk ? String(tk.tenHs || '').trim() : '';
    if (tt === 'khach') return 'Đăng nhập học sinh';
    if (tt === 'het') return 'Tài khoản của bé ' + ten + ' đã hết hạn';
    if (tt === 'dang') return 'Đang vào tài khoản' + (ten ? ' của bé ' + ten : '');
    var n = soNgayConLai(tk);
    return 'Tài khoản của bé ' + ten + (n !== null && n >= 0 ? ' · còn ' + n + ' ngày' : '');
  }
  function lopNutTK(tk, o) {
    o = o || {};
    return 'tkn tkn--' + trangThaiNut(tk) + (o.toi ? ' tkn--toi' : '') + (!tk && o.thu ? ' tkn--co-thu' : '') + (o.lop ? ' ' + o.lop : '');
  }
  function ruotNutTK(tk, o) {
    o = o || {};
    var tt = trangThaiNut(tk);
    if (tt === 'khach') {
      return (o.thu ? '<span class="tkn-thu">' + esc(o.thu) + '</span>' : '')
        + '<span class="tkn-dn"><span class="tkn-khoa" aria-hidden="true">🔑</span>Đăng nhập</span>' + (o.them || '');
    }
    var ten = String(tk.tenHs || '').trim() || (tt === 'dang' ? 'Đang vào…' : 'Học sinh');
    var h = '<span class="tkn-av" aria-hidden="true">' + anhBe(tk.gioiTinh) + '</span><span class="tkn-ten">' + esc(ten) + '</span>';
    if (tt === 'het') h += '<span class="tkn-ngay tkn-ngay--het">Hết hạn</span>';
    else if (tt === 'dang') h += '<i class="tkn-xoay" aria-hidden="true"></i>';
    else {
      if (tk.ngoaiTuyen) h += '<span class="tkn-ngay tkn-ngay--mang" title="Chưa đồng bộ với máy chủ">📶</span>';
      else {
        var n = soNgayConLai(tk);
        if (n !== null) h += '<span class="tkn-ngay' + (n <= 3 ? ' tkn-ngay--het' : n <= 7 ? ' tkn-ngay--sap' : '') + '">'
          + (n < 0 ? 'Hết hạn' : n === 0 ? 'Ngày cuối' : n + ' ngày') + '</span>';
      }
      h += '<span class="tkn-mui">' + MUI_XUONG + '</span>';
    }
    return h + (o.them || '');
  }
  function veNutTK(el, tk, o) {
    if (!el) return;
    el.className = lopNutTK(tk, o);
    if (el.tagName === 'BUTTON') el.type = 'button';
    el.innerHTML = ruotNutTK(tk, o);
    el.setAttribute('aria-label', nhanNutTK(tk));
    el.setAttribute('aria-haspopup', 'dialog');
    el.title = nhanNutTK(tk);
  }
  function htmlNutTK(id, tk, o) {
    var nhan = esc(nhanNutTK(tk));
    return '<button type="button"' + (id ? ' id="' + esc(id) + '"' : '') + ' class="' + lopNutTK(tk, o) + '" aria-haspopup="dialog" aria-label="' + nhan + '" title="' + nhan + '">'
      + ruotNutTK(tk, o) + '</button>';
  }

  /* ---- 4c. Hết hạn ---- */
  function htmlHetHan(d) {
    d = d || {};
    return '<div class="tkdn-bieu" aria-hidden="true">⏰</div><h3 id="tkdnTieuDe">Hết hạn sử dụng</h3>'
      + '<p class="tkdn-mo-ta">Tài khoản của bé <b>' + esc(d.tenHs || '') + '</b> đã hết hạn'
      + (d.hanDen ? ' từ sau ngày <b>' + esc(ngayVN(d.hanDen)) + '</b>' : '') + '.<br>Kết quả học cũ vẫn được giữ nguyên. '
      + 'Phụ huynh liên hệ <b>' + LIEN_HE.ten + ' – ' + LIEN_HE.so + '</b> để gia hạn, rồi đăng nhập lại là học tiếp được.</p>'
      + '<a class="tkdn-nut-chinh tkdn-nut-vang" href="tel:' + LIEN_HE.so + '" target="_top">📞 Gọi ' + LIEN_HE.so + ' để gia hạn</a>'
      + '<button type="button" class="tkdn-nut-phu" data-tkdn-dong>Đóng</button>';
  }
  function baoHetHanHS(d, o) {
    if (typeof document === 'undefined') return null;
    var ctl = taoHopTK(o);
    ctl.ve(htmlHetHan(d), false);
    return ctl;
  }
  function baoHetHanMotLan(d, sdt) {
    var k = 'tkhs_bao_het_han:' + sdtGon(sdt || (d && d.sdt) || '');
    try { if (sessionStorage.getItem(k)) return null; sessionStorage.setItem(k, '1'); } catch (e) { }
    return baoHetHanHS(d);
  }

  /* ---- 4d. Lời chào khi máy đã nhớ đăng nhập ---- */
  function khoaChao() { return 'tkhs_chao:' + (typeof location !== 'undefined' ? location.pathname : ''); }
  function daChao() { try { sessionStorage.setItem(khoaChao(), '1'); } catch (e) { } }
  function chaoBe(ten) {
    try { if (sessionStorage.getItem(khoaChao())) return; } catch (e) { }
    daChao();
    ten = String(ten || '').trim();
    baoNhanh(ten ? '👋 Chào bé ' + ten + '! Đã vào học' : '👋 Đã vào học');
  }

  /* ---- 4e. Hộp đăng nhập / đăng ký cho con ----
       mayChu        : địa chỉ Apps Script của trang (mặc định URL_MAY_CHU_MAC_DINH)
       lop, can, nhe : gửi kèm dangNhapHoc / dangNhapHocGoogle như trang vẫn gửi
       dangKy        : true thì mở thẳng phần Đăng ký cho con
       sdtSan, passSan, loiNhan, loiTot : điền sẵn số điện thoại, passcode và một dòng báo (loiTot: chữ xanh)
       nho           : false thì ô "Nhớ đăng nhập" để trống lúc mở
       chao          : dòng phụ (HTML) của màn "Chào bé…"; false thì bỏ màn chào
       hocThu        : { chu, ham } nút "Để sau…" cuối hộp
       onThanhCong(sdt, pass, d, nho) : trang nhận tài khoản (toan_dn, gc_hoc_sinh đã ghi xong)
       onHetHan(d, sdt, pass, nho)    : trang ghi nhận tài khoản hết hạn; hộp chuyển sang báo "Hết hạn sử dụng"
       onDangKy(d, sdt): gửi đăng ký xong
       onDong()      : hộp đóng khi chưa đăng nhập
       sauChao()     : màn chào vừa đóng */
  function moDangNhapHS(opts) {
    if (typeof document === 'undefined') return null;
    opts = opts || {};
    var mayChu = opts.mayChu || URL_MAY_CHU_MAC_DINH;
    var thamSo = { lop: Number(opts.lop) || 1, can: opts.can || '', nhe: !!opts.nhe };
    var gioiTinh = 'nam';
    var ctl = taoHopTK({ onDong: opts.onDong });
    var nen = ctl.nen;

    function baoHetHan(d, sdt, pass, nho) {
      var cb = giaoNeu(opts, 'onHetHan');
      if (cb) { try { cb(d, sdt || d.sdt || '', pass || d.pass || '', nho); } catch (e) { if (typeof console !== 'undefined') console.error(e); } }
      if (!nen.parentNode) return;   // trang đã tự mở hộp khác
      ctl.daGiao = true;
      ctl.ve(htmlHetHan(d), false);
    }
    function vaoXong(sdt, pass, d, nho) {
      ghiNho(sdt, pass, nho);
      ghiTen(sdt, d);
      daChao();
      ctl.daGiao = true;
      try { if (typeof opts.onThanhCong === 'function') opts.onThanhCong(sdt, pass, d, nho); }
      catch (e) { if (typeof console !== 'undefined') console.error(e); }
      if (!nen.parentNode) return;
      if (opts.chao === false) { ctl.dong(true); return; }
      ctl.ve('<div class="tkdn-chao"><span class="tkdn-chao-vong"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7 7 15-16"/></svg></span>'
        + '<h3 id="tkdnTieuDe">Chào bé ' + esc(d.tenHs || '') + '!</h3><p class="tkdn-mo-ta">' + (opts.chao || CHAO_MAC_DINH) + '</p>'
        + '<i class="tkdn-chao-sao s1">★</i><i class="tkdn-chao-sao s2">★</i><i class="tkdn-chao-sao s3">★</i></div>');
      ctl.chaoXong = function () {
        if (!ctl.chaoXong) return;
        ctl.chaoXong = null;
        ctl.dong(true);
        if (typeof opts.sauChao === 'function') opts.sauChao();
      };
      ctl.henChao = setTimeout(ctl.chaoXong, 1600);
    }

    function veDangNhap(sdtSan, loiNhan, loiTot, passSan) {
      ctl.ve('<div class="tkdn-bieu" aria-hidden="true">🔑</div><h3 id="tkdnTieuDe">Đăng nhập học sinh</h3>'
        + '<p class="tkdn-mo-ta">' + esc(opts.moTa || MO_TA_DANG_NHAP) + '</p>'
        + '<label class="tkdn-o">Số điện thoại phụ huynh<input type="tel" id="tkdnSdt" inputmode="numeric" autocomplete="tel" data-tkdn-enter="tkdnPass" value="' + esc(sdtSan || '') + '"></label>'
        + '<label class="tkdn-o">Passcode của con<input type="text" id="tkdnPass" autocomplete="off" autocapitalize="characters" spellcheck="false" data-tkdn-enter="gui" value="' + esc(passSan || '') + '"></label>'
        + '<label class="tkdn-nho"><input type="checkbox" id="tkdnNho"' + (opts.nho === false ? '' : ' checked') + '> Nhớ đăng nhập trên máy này</label>'
        + '<div class="tkdn-loi' + (loiTot ? ' tot' : '') + '" id="tkdnLoi" role="alert">' + esc(loiNhan || '') + '</div>'
        + '<button type="button" class="tkdn-nut-chinh" id="tkdnNut" data-tkdn-gui>Đăng nhập</button>'
        + taoNutGoogleHtml('tkdnGoogle')
        + '<button type="button" class="tkdn-nut-phu" id="tkdnSangDk">Chưa có tài khoản? Đăng ký cho con</button>'
        + '<p class="tkdn-mien-phi"><span>Đăng ký hoàn toàn miễn phí</span></p>'
        + (opts.hocThu ? '<button type="button" class="tkdn-nut-phu tkdn-bo-qua" id="tkdnHocThu">' + esc(opts.hocThu.chu || 'Để sau, vào học thử') + ' ' + MUI_TEN_NHO + '</button>' : ''), true);
      nen.querySelector('#tkdnSangDk').onclick = veDangKy;
      var nutThu = nen.querySelector('#tkdnHocThu');
      if (nutThu) nutThu.onclick = function () { ctl.dong(true); if (typeof opts.hocThu.ham === 'function') opts.hocThu.ham(); };
      var nutGg = nen.querySelector('#tkdnGoogle');
      if (nutGg) nutGg.onclick = function () {
        var nhoGg = function () { var c = nen.querySelector('#tkdnNho'); return c ? c.checked : true; };
        dangNhapGoogle({
          mayChu: mayChu, lop: thamSo.lop, can: thamSo.can, nhe: thamSo.nhe,
          nho: nhoGg, nutEl: nutGg, loiEl: nen.querySelector('#tkdnLoi'),
          onHetHan: function (d) { baoHetHan(d, d.sdt, d.pass, nhoGg()); },
          onThanhCong: function (sdt, pass, d) { vaoXong(sdt, pass, d, nhoGg()); }
        });
      };
      nen.querySelector('#tkdnNut').onclick = function () {
        var nut = this, loi = nen.querySelector('#tkdnLoi');
        if (nut.disabled) return;   // đang gửi thì bấm / Enter thêm không gửi lần nữa
        var sdt = chuanSdt(nen.querySelector('#tkdnSdt').value);
        var pass = String(nen.querySelector('#tkdnPass').value || '').trim().toUpperCase();
        var nho = nen.querySelector('#tkdnNho').checked;
        loi.classList.remove('tot');
        if (!sdt || !pass) { loi.textContent = 'Nhập số điện thoại và passcode nhé'; return; }
        if (!/^\d{9,11}$/.test(sdt)) { loi.textContent = 'Số điện thoại chưa đúng, kiểm tra lại giúp nhé'; return; }
        nut.disabled = true; nut.innerHTML = '<i class="tkdn-xoay" aria-hidden="true"></i>Đang kiểm tra…'; loi.textContent = '';
        var gui = { sdt: sdt, pass: pass, lop: thamSo.lop };
        if (thamSo.can) gui.can = thamSo.can;
        if (thamSo.nhe) gui.nhe = true;
        goiMay(mayChu, 'dangNhapHoc', gui).then(function (d) {
          if (!nen.parentNode) return;
          nut.disabled = false; nut.textContent = 'Đăng nhập';
          if (!d || !d.ok) { loi.textContent = (d && d.loi) || 'Số điện thoại hoặc passcode chưa đúng'; return; }
          if (d.hetHan) { baoHetHan(d, sdt, pass, nho); return; }
          vaoXong(sdt, pass, d, nho);
        }).catch(function (e) {
          if (!nen.parentNode) return;
          nut.disabled = false; nut.textContent = 'Đăng nhập';
          loi.textContent = (e && e.message) || 'Chưa kết nối được máy chủ, thử lại nhé';
        });
      };
    }

    function veDangKy() {
      gioiTinh = 'nam';
      ctl.ve('<div class="tkdn-bieu" aria-hidden="true">📝</div><h3 id="tkdnTieuDe">Đăng ký cho con</h3><p class="tkdn-mo-ta">Thầy cô sẽ cấp passcode sau khi duyệt</p>'
        + '<label class="tkdn-o">Số điện thoại phụ huynh <span class="tkdn-sao-do" aria-hidden="true">*</span><input type="tel" id="tkdnDkSdt" inputmode="numeric" autocomplete="tel" data-tkdn-enter="tkdnDkPh"></label>'
        + '<label class="tkdn-o">Họ và tên phụ huynh <span class="tkdn-sao-do" aria-hidden="true">*</span><input type="text" id="tkdnDkPh" autocomplete="name" data-tkdn-enter="tkdnDkHs"></label>'
        + '<label class="tkdn-o">Tên của con <span class="tkdn-sao-do" aria-hidden="true">*</span><input type="text" id="tkdnDkHs" data-tkdn-enter="tkdnDkEmail"></label>'
        + '<label class="tkdn-o">Email nhận thông báo (không bắt buộc)<input type="email" id="tkdnDkEmail" autocomplete="email" placeholder="Ví dụ: phuhuynh@gmail.com" data-tkdn-enter="gui"></label>'
        + '<span class="tkdn-gt-nhan">Giới tính của bé <span class="tkdn-sao-do" aria-hidden="true">*</span></span>'
        + '<div class="tkdn-gioi" role="radiogroup" aria-label="Giới tính của bé"><button type="button" data-gt="nam" class="chon" role="radio" aria-checked="true">👦 Bé trai</button>'
        + '<button type="button" data-gt="nu" role="radio" aria-checked="false">👧 Bé gái</button></div>'
        + '<div class="tkdn-loi" id="tkdnLoi" role="alert"></div>'
        + '<button type="button" class="tkdn-nut-chinh" id="tkdnDkNut" data-tkdn-gui>Gửi đăng ký</button>'
        + '<button type="button" class="tkdn-nut-phu" id="tkdnSangDn">Đã có passcode? Đăng nhập</button>', true);
      [].forEach.call(nen.querySelectorAll('[data-gt]'), function (b) {
        b.onclick = function () {
          gioiTinh = b.getAttribute('data-gt');
          [].forEach.call(nen.querySelectorAll('[data-gt]'), function (x) { x.classList.toggle('chon', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
        };
      });
      nen.querySelector('#tkdnSangDn').onclick = function () { veDangNhap(); };
      nen.querySelector('#tkdnDkNut').onclick = function () {
        var nut = this, loi = nen.querySelector('#tkdnLoi');
        if (nut.disabled) return;
        var sdt = chuanSdt(nen.querySelector('#tkdnDkSdt').value);
        var ph = nen.querySelector('#tkdnDkPh').value.trim(), hs = nen.querySelector('#tkdnDkHs').value.trim();
        var em = nen.querySelector('#tkdnDkEmail').value.trim();
        if (!sdt || !ph || !hs) { loi.textContent = 'Điền đủ các mục có dấu * nhé'; return; }
        if (!/^0\d{9}$/.test(sdt)) { loi.textContent = 'Số điện thoại cần đủ 10 số, ví dụ 0912 345 678'; return; }
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { loi.textContent = 'Địa chỉ email chưa đúng định dạng'; return; }
        nut.disabled = true; nut.innerHTML = '<i class="tkdn-xoay" aria-hidden="true"></i>Đang gửi…'; loi.textContent = '';
        goiMay(mayChu, 'dkHoc', { sdt: sdt, tenPh: ph, tenHs: hs, gioiTinh: gioiTinh, email: em }).then(function (d) {
          if (!nen.parentNode) return;
          nut.disabled = false; nut.textContent = 'Gửi đăng ký';
          if (!d || !d.ok) { loi.textContent = (d && d.loi) || 'Chưa gửi được đăng ký'; return; }
          if (typeof opts.onDangKy === 'function') opts.onDangKy(d, sdt);
          veDangNhap(sdt, d.daGuiMailPh
            ? 'Đã gửi đăng ký & email xác nhận. Khi được duyệt, thông tin truy cập sẽ gửi về email của phụ huynh.'
            : 'Đã gửi đăng ký. Khi được cấp passcode, bé đăng nhập tại đây nhé.', true);
        }).catch(function (e) {
          if (!nen.parentNode) return;
          nut.disabled = false; nut.textContent = 'Gửi đăng ký';
          loi.textContent = (e && e.message) || 'Chưa gửi được đăng ký';
        });
      };
    }

    if (opts.dangKy) veDangKy(); else veDangNhap(opts.sdtSan, opts.loiNhan, opts.loiTot, opts.passSan);
    return ctl;
  }
  function dongDangNhapHS() { dongHopTK(); }

  /* ---- 4f. Hộp mời khi hết lượt học thử ---- */
  function moiDangKy(o) {
    if (typeof document === 'undefined') return null;
    o = o || {};
    var dn = o.dangNhap || {};
    var ctl = taoHopTK({ onDong: o.onDeSau });
    ctl.ve('<div class="tkdn-bieu" aria-hidden="true">🔒</div><h3 id="tkdnTieuDe">' + esc(o.tieuDe || 'Đăng ký để học tiếp') + '</h3>'
      + '<p class="tkdn-mo-ta">' + (o.loi || 'Đăng ký cho con (hoàn toàn miễn phí) để học tất cả các bài và lưu sao trên mọi máy.') + '</p>'
      + '<button type="button" class="tkdn-nut-chinh" data-moi="dk">Đăng ký cho con</button>'
      + '<button type="button" class="tkdn-nut-phu" data-moi="dn">Đã có passcode? Đăng nhập</button>'
      + '<p class="tkdn-mien-phi"><span>Đăng ký hoàn toàn miễn phí</span></p>'
      + '<button type="button" class="tkdn-nut-phu tkdn-bo-qua" data-moi="sau">' + esc(o.chuDeSau || 'Để sau') + '</button>', false);
    ctl.nen.querySelector('[data-moi="dk"]').onclick = function () { ctl.dong(true); moDangNhapHS(gop(dn, { dangKy: true })); };
    ctl.nen.querySelector('[data-moi="dn"]').onclick = function () { ctl.dong(true); moDangNhapHS(gop(dn, { dangKy: false })); };
    ctl.nen.querySelector('[data-moi="sau"]').onclick = function () { ctl.dong(); };
    return ctl;
  }

  /* ---- 4g. Thẻ mời trong trang (khách đang học thử, bài đang khoá, tài khoản hết hạn) ----
     htmlTheMoi(o) trả chuỗi HTML cho trang tự dựng giao diện bằng chuỗi (Tiếng Việt):
       tieuDe, nhan (nhãn nhỏ cạnh tiêu đề), loi (HTML), kieu ('het' = thẻ hết hạn),
       attrDk / attrDn (thuộc tính thêm vào hai nút, trang tự gắn sự kiện),
       nutHtml (thay cả hàng nút, ví dụ nút gọi gia hạn .tkn-moi-goi; '' = không nút).
     veTheMoi(el, o) vẽ vào el và tự mở hộp đăng ký / đăng nhập chung với o.dangNhap. */
  function htmlTheMoi(o) {
    o = o || {};
    var nut = o.nutHtml != null ? o.nutHtml
      : '<button type="button" class="tkn-moi-dk"' + (o.attrDk || '') + '>Đăng ký cho con</button>'
        + '<button type="button" class="tkn-moi-dn"' + (o.attrDn || '') + '>Đăng nhập</button>';
    return '<div class="tkn-moi' + (o.kieu ? ' tkn-moi--' + o.kieu : '') + '"><div class="tkn-moi-dau"><b>' + esc(o.tieuDe || 'Bé đang học thử') + '</b>'
      + (o.nhan ? '<span class="tkn-moi-nhan">' + esc(o.nhan) + '</span>' : '') + '</div>'
      + '<p>' + (o.loi || 'Đăng ký miễn phí để học tất cả các bài và lưu sao trên mọi máy.') + '</p>'
      + (nut ? '<div class="tkn-moi-nut">' + nut + '</div>' : '') + '</div>';
  }
  function veTheMoi(el, o) {
    if (!el) return;
    o = o || {};
    var dn = o.dangNhap || {};
    el.innerHTML = htmlTheMoi(o);
    var a = el.querySelector('.tkn-moi-dk'), b = el.querySelector('.tkn-moi-dn');
    if (a) a.onclick = function () { moDangNhapHS(gop(dn, { dangKy: true })); };
    if (b) b.onclick = function () { moDangNhapHS(gop(dn, { dangKy: false })); };
  }

  /* ---- 4h. Bảng tài khoản ---- */
  function moBangTK(o) {
    if (typeof document === 'undefined') return null;
    o = o || {};
    var tk = o.tk || {};
    var het = !!tk.hetHan;
    var n = soNgayConLai(tk);
    if (n !== null && n < 0) het = true;
    var ctl = taoHopTK({});
    var nutHang = (!het && (o.onCapNhat || o.onDoiPass))
      ? '<div class="tkdn-hai">' + (o.onCapNhat ? '<button type="button" class="tkdn-nut-vien" data-bang="sua">✏️ Sửa thông tin</button>' : '')
        + (o.onDoiPass ? '<button type="button" class="tkdn-nut-vien" data-bang="pass">🔑 Đổi passcode</button>' : '') + '</div>'
      : '';
    var sapHet = het || (n !== null && n <= 7);
    ctl.ve('<div class="tkdn-bieu" aria-hidden="true">' + anhBe(tk.gioiTinh) + '</div><h3 id="tkdnTieuDe">Bé ' + esc(tk.tenHs || '') + '</h3>'
      + '<p class="tkdn-mo-ta">' + (tk.tenPh ? 'Phụ huynh: ' + esc(tk.tenPh) + ' · ' : '') + esc(tk.sdt || '')
      + '<br>Email: ' + esc(tk.email || 'Chưa cập nhật') + '</p>'
      + '<div class="tkdn-o2"><div>Hạn dùng<b>' + esc(tk.hanDen ? ngayVN(tk.hanDen) : 'Không giới hạn') + '</b></div>'
      + '<div>Còn lại<b' + (het ? ' class="tkdn-do"' : n !== null && n <= 7 ? ' class="tkdn-cam"' : '') + '>'
      + (het ? 'Đã hết hạn' : n === null ? 'Không giới hạn' : n === 0 ? 'Ngày cuối' : n + ' ngày') + '</b></div></div>'
      + (o.tienDo ? '<div class="tkdn-tien-do">' + o.tienDo + '</div>' : '')
      + (sapHet ? '<a class="tkdn-nut-chinh tkdn-nut-vang" href="tel:' + LIEN_HE.so + '" target="_top">📞 Gọi ' + LIEN_HE.so + ' để gia hạn</a>' : '')
      + nutHang
      + (o.nutThem ? '<button type="button" class="tkdn-nut-chinh" data-bang="them">' + esc(o.nutThem.chu || '') + ' ' + MUI_TEN_NHO + '</button>' : '')
      + '<p class="tkdn-ghi">Một tài khoản dùng chung cho Toán, Tiếng Việt, Tiếng Anh, Luyện nghe và Kiểm tra IQ trên máy này.</p>'
      + '<button type="button" class="tkdn-nut-phu tkdn-thoat" data-bang="thoat">Đăng xuất khỏi tất cả các môn</button>', false);
    var gan = function (ma, ham) {
      var b = ctl.nen.querySelector('[data-bang="' + ma + '"]');
      if (b) b.onclick = function () { ctl.dong(true); if (typeof ham === 'function') ham(); };
    };
    gan('sua', o.onCapNhat);
    gan('pass', o.onDoiPass);
    gan('them', o.nutThem && o.nutThem.ham);
    gan('thoat', function () {
      if (typeof o.onDangXuat === 'function') o.onDangXuat();
      try { sessionStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
      try { localStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
    });
    return ctl;
  }

  var api = {
    GOOGLE_CLIENT_ID: GOOGLE_CLIENT_ID,
    GOOGLE_SVG: GOOGLE_SVG,
    chuanSdt: chuanSdt,
    sdtGon: sdtGon,
    ngayVN: ngayVN,
    maBstPass: maBstPass,
    kiemTraEmail: kiemTraEmail,
    kiemTraPasscodeMoi: kiemTraPasscodeMoi,
    taoNutGoogleHtml: taoNutGoogleHtml,
    ghiNho: ghiNho,
    ghiTen: ghiTen,
    capNhatLuuTruLocal: capNhatLuuTruLocal,
    goiMay: goiMay,
    baoNhanh: baoNhanh,
    dangNhapGoogle: dangNhapGoogle,
    moCapNhatThongTin: moCapNhatThongTin,
    moDoiPasscode: moDoiPasscode,
    dongModal: dongKhungModal,
    moDangNhapHS: moDangNhapHS,
    dongDangNhapHS: dongDangNhapHS,
    veNutTK: veNutTK,
    htmlNutTK: htmlNutTK,
    moBangTK: moBangTK,
    moiDangKy: moiDangKy,
    veTheMoi: veTheMoi,
    htmlTheMoi: htmlTheMoi,
    baoHetHanHS: baoHetHanHS,
    baoHetHanMotLan: baoHetHanMotLan,
    chaoBe: chaoBe,
    tenDaNho: tenDaNho,
    dongHopTK: dongHopTK,
    LIEN_HE: LIEN_HE
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.TaiKhoanHS = api;
})(typeof window !== 'undefined' ? window : globalThis);
