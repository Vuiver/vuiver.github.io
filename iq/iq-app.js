/* =====================================================================
   ĐÁNH GIÁ TƯ DUY · IQ ƯỚC LƯỢNG (/kiemtraiq) - MAIN CLIENT CONTROLLER
   Integrates 5SU student auth (toan_dn / gc_hoc_sinh / TaiKhoanHS),
   Guest Mode (sessionStorage), Google Sheet IQ_LichSu, 25m Exam Runner,
   4-domain analytics, and A4 Landscape Certificate (SVG + PNG + Print).
   ===================================================================== */
(function () {
  'use strict';

  var MAY_CHU = 'https://script.google.com/macros/s/AKfycbwzZKqLzO2A5pX-25h36nSwihcVWDOxYy-K5TiSvgEaXenEjsnXv2PoilWx6JDYnkdTMQ/exec';
  var KHOA_NHO_DN = 'toan_dn';
  var KHOA_TEN_HS = 'gc_hoc_sinh';
  var KHOA_GUEST_RES = 'iq_guest_last_result_v1';
  var KHOA_DON_VI = 'iq_saved_unit_v1';
  var KHOA_NHOM_TUOI = 'iq_selected_age_group_v1';

  var Eng = window.IQEngine;
  var Cert = window.IQCertificate;

  var rootEl = document.getElementById('iqRoot');
  var printHost = document.getElementById('iqPrintHost');

  var state = {
    view: 'lobby', // 'lobby' | 'exam' | 'result' | 'cert' | 'verify'
    tk: null,
    history: [],
    historyLoading: false,
    historyError: '',
    historyExpanded: false,
    guestName: '',
    guestOrg: '',
    authOrg: '',
    authOrgEdited: false,
    // Age group & active exam
    ageGroup: loadSavedAgeGroup(),
    activeAgeConfig: null,
    bankTotal: 350,
    examLoading: false,
    examLoadError: '',
    exam: [],
    sessionId: '',
    answers: {},
    flags: {},
    curIdx: 0,
    startMs: 0,
    endMs: 0,
    timerId: 0,
    mobilePalOpen: false,
    // Latest / viewed result & certificate
    grading: false,
    gradeError: '',
    pendingSubmitElapsed: 0,
    pendingSubmitAuto: false,
    result: null,
    resultMeta: null,
    lastAttemptCert: null,
    activeCert: null,
    saveStatus: 'idle', // 'idle' | 'saving' | 'saved' | 'error' | 'skipped_invalid'
    saveError: '',
    showReview: false,
    // Verify mode (?cert=...)
    verifyLoading: false,
    verifyError: '',
    verifyCert: null
  };

  /* -------------------- Utilities -------------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function loadSavedAgeGroup() {
    try {
      var saved = localStorage.getItem(KHOA_NHOM_TUOI) || '';
      if (saved && Eng.AGE_GROUPS && Eng.AGE_GROUPS[saved]) return saved;
    } catch (e) { }
    return '16+';
  }

  function saveAgeGroup(ageKey) {
    var k = Eng.normalizeAgeGroup(ageKey);
    try { localStorage.setItem(KHOA_NHOM_TUOI, k); } catch (e) { }
    return k;
  }

  function getSelectedAgeCfg() {
    return Eng.getAgeGroupConfig(state.ageGroup);
  }

  function chuanSdt(s) {
    if (window.TaiKhoanHS && window.TaiKhoanHS.chuanSdt) return window.TaiKhoanHS.chuanSdt(s);
    var d = String(s || '').replace(/\D/g, '');
    if (/^84\d{9}$/.test(d)) d = '0' + d.slice(2);
    if (/^\d{9}$/.test(d) && d.charAt(0) !== '0') d = '0' + d;
    return d;
  }

  function formatMMSS(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function formatDateDisplay(str) {
    var s = String(str || '').trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?/.exec(s);
    if (m) return m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + m[4] : '');
    return s;
  }

  function toast(msg) {
    var el = document.getElementById('iqToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'iqToast';
      el.className = 'iq-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg || '';
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  function goiMay(viec, duLieu) {
    var body = Object.assign({ viec: viec, action: viec }, duLieu || {});
    var hc = window.AbortController ? new AbortController() : null;
    var hen = hc ? setTimeout(function () { hc.abort(); }, 25000) : 0;
    return fetch(MAY_CHU, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body),
      signal: hc ? hc.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('Hệ thống đánh giá đang tạm bận (mã ' + r.status + '), vui lòng thử lại sau giây lát.');
      return r.json();
    }).catch(function (e) {
      if (e && e.name === 'AbortError') throw new Error('Đường truyền đang phản hồi chậm, vui lòng thử lại sau giây lát.');
      if (e && /fetch|network|load failed/i.test(e.message || '')) throw new Error('Không có kết nối mạng, vui lòng kiểm tra lại đường truyền.');
      throw e;
    }).then(function (v) { clearTimeout(hen); return v; }, function (e) { clearTimeout(hen); throw e; });
  }

  /* -------------------- Auth Sync (5SU Shared Account) -------------------- */
  function docNhoDN() {
    try {
      var v = JSON.parse(localStorage.getItem(KHOA_NHO_DN) || sessionStorage.getItem(KHOA_NHO_DN) || 'null');
      return v && v.sdt && v.pass ? v : null;
    } catch (e) { return null; }
  }

  function ghiNhoDN(sdt, pass, lauDai) {
    var v = JSON.stringify({ sdt: sdt, pass: pass });
    try { sessionStorage.setItem(KHOA_NHO_DN, v); } catch (e) { }
    try {
      if (lauDai === false) localStorage.removeItem(KHOA_NHO_DN);
      else localStorage.setItem(KHOA_NHO_DN, v);
    } catch (e) { }
  }

  function xoaNhoDN() {
    try { localStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
    try { sessionStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
    try { localStorage.removeItem(KHOA_TEN_HS); } catch (e) { }
  }

  function docTenHS() {
    try { return JSON.parse(localStorage.getItem(KHOA_TEN_HS) || 'null'); } catch (e) { return null; }
  }

  function ghiTenHS(sdt, d) {
    try {
      localStorage.setItem(KHOA_TEN_HS, JSON.stringify({
        sdt: sdt, ten: d.tenHs || '', gt: d.gioiTinh || '', ph: d.tenPh || '',
        email: d.email || '', han: d.hanDen || '', con: d.conNgay
      }));
    } catch (e) { }
  }

  function unitStorageKey(tk) {
    if (!tk || !tk.sdt) return '';
    return KHOA_DON_VI + '_' + chuanSdt(tk.sdt) + '_' + Eng.chuanHoaHoTen(tk.tenHs || '').toLowerCase();
  }
  function loadSavedUnit(tk) {
    try {
      var k = unitStorageKey(tk);
      return k ? (localStorage.getItem(k) || '') : '';
    } catch (e) { return ''; }
  }
  function saveUnit(val, tk) {
    try {
      var k = unitStorageKey(tk);
      if (!k) return;
      var clean = String(val || '').trim();
      if (clean) localStorage.setItem(k, clean);
      else localStorage.removeItem(k);
    } catch (e) { }
  }
  function getHistoryUnit(list) {
    if (!Array.isArray(list)) return '';
    for (var i = 0; i < list.length; i++) {
      var u = String((list[i] && list[i].donVi) || '').trim();
      if (u) return u;
    }
    return '';
  }

  function refreshAuth(silent) {
    var nho = docNhoDN();
    if (!nho) {
      state.tk = null;
      state.history = [];
      state.authOrg = '';
      state.authOrgEdited = false;
      state.historyLoading = false;
      if (!silent) render();
      return Promise.resolve();
    }
    var prevAccKey = state.tk ? (chuanSdt(state.tk.sdt) + '|' + String(state.tk.pass || '').toUpperCase()) : '';
    var nextAccKey = chuanSdt(nho.sdt) + '|' + String(nho.pass || '').toUpperCase();
    if (prevAccKey !== nextAccKey) {
      state.authOrg = '';
      state.authOrgEdited = false;
    }
    var cached = docTenHS();
    state.tk = {
      sdt: nho.sdt,
      pass: nho.pass,
      tenHs: (cached && chuanSdt(cached.sdt) === chuanSdt(nho.sdt)) ? (cached.ten || '') : '',
      tenPh: cached ? (cached.ph || '') : '',
      email: cached ? (cached.email || '') : '',
      gioiTinh: cached ? (cached.gt || '') : '',
      hanDen: cached ? (cached.han || '') : '',
      conNgay: cached ? cached.con : null,
      hetHan: false
    };
    state.historyLoading = true;
    state.historyError = '';
    if (!silent) render();

    return goiMay('dangNhapHoc', { sdt: nho.sdt, pass: nho.pass, lop: 1, can: 'iq' }).then(function (d) {
      var n2 = docNhoDN();
      if (!n2 || chuanSdt(n2.sdt) !== chuanSdt(nho.sdt) || n2.pass !== nho.pass) return;
      state.historyLoading = false;
      if (d && d.ok && !d.hetHan) {
        ghiTenHS(nho.sdt, d);
        state.tk = {
          sdt: d.sdt || nho.sdt,
          pass: nho.pass,
          tenHs: d.tenHs || '',
          tenPh: d.tenPh || '',
          email: d.email || '',
          gioiTinh: d.gioiTinh || '',
          hanDen: d.hanDen || '',
          conNgay: d.conNgay,
          hetHan: false
        };
        state.history = Array.isArray(d.lichSuIQ) ? d.lichSuIQ : [];
        var histUnit = getHistoryUnit(state.history);
        if (!state.authOrgEdited) {
          state.authOrg = histUnit || loadSavedUnit(state.tk);
        }
        if (histUnit) saveUnit(histUnit, state.tk);
        if (d.iqLoi) state.historyError = d.iqLoi;
        if (window.TaiKhoanHS) window.TaiKhoanHS.chaoBe(d.tenHs);
      } else if (d && d.hetHan) {
        state.tk.hetHan = true;
        state.tk.tenHs = d.tenHs || state.tk.tenHs;
        state.tk.hanDen = d.hanDen || '';
        state.history = [];
        state.authOrg = '';
        state.authOrgEdited = false;
        if (window.TaiKhoanHS) window.TaiKhoanHS.baoHetHanMotLan(d, nho.sdt);
      } else {
        /* Máy chủ từ chối (đổi passcode, bị khoá): quên thông tin đã nhớ, mở hộp đăng nhập kèm lời báo */
        xoaNhoDN();
        state.tk = null;
        state.history = [];
        state.authOrg = '';
        state.authOrgEdited = false;
        if (window.TaiKhoanHS && window.TaiKhoanHS.moDangNhapHS) window.TaiKhoanHS.moDangNhapHS({
          mayChu: MAY_CHU, lop: 1, can: 'iq', sdtSan: nho.sdt, loiNhan: (d && d.loi) || 'Cần đăng nhập lại (passcode đã thay đổi)',
          onThanhCong: function () { refreshAuth(false); }
        });
      }
      render();
    }).catch(function (err) {
      state.historyLoading = false;
      state.historyError = (err && err.message) || 'Chưa thể đồng bộ lịch sử đánh giá lúc này.';
      render();
    });
  }

  function isLoggedIn() {
    return !!(state.tk && !state.tk.hetHan);
  }

  /* -------------------- Modals (Login / Register / Account / Confirm) -------------------- */
  function closeModal() {
    var el = document.getElementById('iqModalBackdrop');
    if (el) el.remove();
    syncExamShield();
  }

  function openModal(html, opts) {
    var locked = !!(opts && opts.locked);
    closeModal();
    var backdrop = document.createElement('div');
    backdrop.id = 'iqModalBackdrop';
    backdrop.className = 'iq-modal-backdrop' + (locked ? ' is-locked' : '');
    backdrop.dataset.modalKind = (opts && opts.kind) || '';
    backdrop.innerHTML = '<div class="iq-modal-box" role="dialog" aria-modal="true">'
      + (locked ? '' : '<button type="button" class="iq-modal-close" id="iqModalClose" aria-label="Đóng">✕</button>')
      + html + '</div>';
    document.body.appendChild(backdrop);
    if (!locked) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop || e.target.closest('#iqModalClose')) closeModal();
      });
    }
    return backdrop;
  }

  function openAuthModal(mode) {
    if (state.tk && mode !== 'login' && mode !== 'register') {
      /* Bảng tài khoản chung (TaiKhoanHS.moBangTK); tài khoản hết hạn thì bảng có nút gọi gia hạn */
      var h = state.tk;
      closeModal();
      if (!window.TaiKhoanHS || !window.TaiKhoanHS.moBangTK) return;
      window.TaiKhoanHS.moBangTK({
        tk: { sdt: h.sdt, tenHs: h.tenHs, tenPh: h.tenPh, email: h.email, gioiTinh: h.gioiTinh, hanDen: h.hanDen, conNgay: h.conNgay, hetHan: !!h.hetHan },
        tienDo: state.history && state.history.length ? 'Kiểm tra IQ: <b>' + state.history.length + ' lần làm bài</b>' : '',
        onCapNhat: function () {
          window.TaiKhoanHS.moCapNhatThongTin({
            mayChu: MAY_CHU, sdt: h.sdt, pass: h.pass, tenPh: h.tenPh, tenHs: h.tenHs, email: h.email,
            onThanhCong: function () { refreshAuth(false); }
          });
        },
        onDoiPass: function () {
          window.TaiKhoanHS.moDoiPasscode({
            mayChu: MAY_CHU, sdt: h.sdt, pass: h.pass, tenHs: h.tenHs,
            onThanhCong: function (pcMoi) { state.tk.pass = pcMoi; refreshAuth(false); }
          });
        },
        onDangXuat: function () {
          xoaNhoDN(); state.tk = null; state.history = []; state.authOrg = ''; state.authOrgEdited = false; toast('Đã đăng xuất'); render();
        }
      });
      return;
    }

    /* Hộp đăng nhập / đăng ký dùng chung mọi môn (TaiKhoanHS.moDangNhapHS trong tai-khoan-hs.js, theo mẫu trang chủ) */
    closeModal();
    if (!window.TaiKhoanHS || !window.TaiKhoanHS.moDangNhapHS) return;
    window.TaiKhoanHS.moDangNhapHS({
      mayChu: MAY_CHU, lop: 1, can: 'iq', dangKy: mode === 'register',
      onThanhCong: function () { refreshAuth(false); }
    });
  }

  /* -------------------- Exam Fullscreen & Integrity Guards -------------------- */
  var lastGuardToastMs = 0;
  var fsExitedOrBlocked = false;
  var fsWasEntered = false;
  var fsDomEntered = false;
  var fsNativeEntered = false;
  var fsCheckTimer = null;
  var isSubmittingExam = false;

  function guardToast(msg) {
    var now = Date.now();
    if (now - lastGuardToastMs > 2500) {
      lastGuardToastMs = now;
      toast(msg);
    }
  }

  function isActiveExamNow() {
    return state.view === 'exam' && !state.examLoading && !state.examLoadError && state.exam && state.exam.length > 0 && !isSubmittingExam;
  }

  function canRequestFullscreen() {
    var el = document.documentElement;
    return !!(el && (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen));
  }

  function isDomFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || document.mozFullScreenElement);
  }

  function isNativeFullscreen() {
    try {
      if (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: fullscreen)').matches) {
        return true;
      }
    } catch (e) { }
    try {
      if (typeof screen !== 'undefined' && screen.width >= 900 && screen.height >= 600
        && typeof window.outerWidth === 'number' && typeof window.outerHeight === 'number'
        && Math.abs(window.outerWidth - screen.width) <= 6
        && Math.abs(window.outerHeight - screen.height) <= 6
        && typeof window.innerHeight === 'number' && window.innerHeight >= screen.height - 160) {
        return true;
      }
    } catch (e2) { }
    return false;
  }

  function isFullscreen() {
    // Once DOM Fullscreen was active, rely strictly on isDomFullscreen() so macOS exit animation cannot mask exits
    if (fsDomEntered) return isDomFullscreen();
    return isDomFullscreen() || isNativeFullscreen();
  }

  function lockExamKeyboard() {
    try {
      if (navigator.keyboard && typeof navigator.keyboard.lock === 'function') {
        var p = navigator.keyboard.lock(['Escape', 'F11']);
        if (p && typeof p.catch === 'function') p.catch(function () { });
      }
    } catch (e) { }
  }

  function unlockExamKeyboard() {
    try {
      if (navigator.keyboard && typeof navigator.keyboard.unlock === 'function') {
        navigator.keyboard.unlock();
      }
    } catch (e) { }
  }

  function syncFsButton() {
    var btn = document.getElementById('iqFsBtn');
    if (btn) btn.style.display = (fsExitedOrBlocked && !isFullscreen()) ? '' : 'none';
  }

  function syncExamShield() {
    var activeExam = isActiveExamNow();
    var modalEl = document.getElementById('iqModalBackdrop');
    var escModalOpen = !!(modalEl && modalEl.dataset && modalEl.dataset.modalKind === 'esc-exit');
    var shielded = activeExam && (escModalOpen || ((fsWasEntered || fsDomEntered || fsNativeEntered) && !isFullscreen()));
    document.documentElement.classList.toggle('iq-exam-shielded', shielded);
    document.body.classList.toggle('iq-exam-shielded', shielded);
  }

  function closeEscExitModalIfOpen() {
    var existing = document.getElementById('iqModalBackdrop');
    if (existing && existing.dataset && existing.dataset.modalKind === 'esc-exit') {
      closeModal();
    }
  }

  function enterExamFullscreen(opts) {
    var onSuccess = (opts && opts.onSuccess) || null;
    var onFail = (opts && opts.onFail) || null;
    fsExitedOrBlocked = false;
    clearTimeout(fsCheckTimer);

    function handleSuccess() {
      clearTimeout(fsCheckTimer);
      fsWasEntered = true;
      if (isDomFullscreen()) fsDomEntered = true;
      else if (isNativeFullscreen()) fsNativeEntered = true;
      fsExitedOrBlocked = false;
      lockExamKeyboard();
      closeEscExitModalIfOpen();
      syncFsButton();
      syncExamShield();
      if (onSuccess) onSuccess();
    }

    function handleFailure() {
      clearTimeout(fsCheckTimer);
      fsExitedOrBlocked = true;
      syncFsButton();
      syncExamShield();
      if (onFail) onFail();
      if (isActiveExamNow() && !isFullscreen()) {
        openEscExitModal(true);
      }
    }

    try {
      var el = document.documentElement;
      var req = el && (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen);
      if (!req) {
        if (isNativeFullscreen()) { handleSuccess(); return; }
        handleFailure();
        return;
      }
      var p;
      if (el.requestFullscreen) {
        try { p = el.requestFullscreen({ navigationUI: 'hide' }); }
        catch (optErr) { p = el.requestFullscreen(); }
      } else {
        p = req.call(el);
      }
      if (p && typeof p.then === 'function') {
        p.then(function () {
          handleSuccess();
        }).catch(function () {
          handleFailure();
        });
      } else {
        // Safari/older WebKit may not return a Promise from webkitRequestFullscreen()
        fsCheckTimer = setTimeout(function () {
          if (isFullscreen()) handleSuccess();
          else handleFailure();
        }, 380);
      }
    } catch (e) {
      handleFailure();
    }
  }

  function exitExamFullscreen() {
    clearTimeout(fsCheckTimer);
    unlockExamKeyboard();
    fsExitedOrBlocked = false;
    fsWasEntered = false;
    fsDomEntered = false;
    fsNativeEntered = false;
    syncExamShield();
    try {
      if (!isDomFullscreen()) return;
      var fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (fn) {
        var p = fn.call(document);
        if (p && typeof p.catch === 'function') p.catch(function () { });
      }
    } catch (e) { }
  }

  function checkExamFullscreenIntegrity() {
    if (!isActiveExamNow()) return;
    if (isDomFullscreen()) {
      fsWasEntered = true;
      fsDomEntered = true;
      if (fsExitedOrBlocked) {
        fsExitedOrBlocked = false;
        lockExamKeyboard();
      }
      closeEscExitModalIfOpen();
      syncFsButton();
      syncExamShield();
      return;
    }
    if (isFullscreen()) {
      fsWasEntered = true;
      fsNativeEntered = true;
      syncFsButton();
      syncExamShield();
      return;
    }
    if (fsWasEntered || fsDomEntered || fsNativeEntered || (canRequestFullscreen() && fsExitedOrBlocked)) {
      fsExitedOrBlocked = true;
      unlockExamKeyboard();
      openEscExitModal(true);
      syncFsButton();
      syncExamShield();
    }
  }

  function openEscExitModal(alreadyExited) {
    if (!isActiveExamNow()) return;
    var existing = document.getElementById('iqModalBackdrop');
    if (existing && existing.dataset && existing.dataset.modalKind === 'esc-exit') {
      syncExamShield();
      return;
    }

    var answeredCount = Object.keys(state.answers).filter(function (k) { return !!state.answers[k]; }).length;
    var totalCount = (state.exam && state.exam.length) || 35;
    var titleText = alreadyExited
      ? 'Đã thoát chế độ toàn màn hình'
      : 'Xác nhận nộp bài hay tiếp tục thi?';
    var subHtml = alreadyExited
      ? 'Bài đánh giá yêu cầu duy trì chế độ toàn màn hình (đã trả lời <b>' + answeredCount + '/' + totalCount + '</b> câu). Chọn <b>Tiếp tục thi</b> để tự động bật lại toàn màn hình hoặc <b>Nộp bài</b> để kết thúc lượt thi ngay.'
      : 'Bài đánh giá yêu cầu duy trì chế độ toàn màn hình trong suốt quá trình làm bài (đã trả lời <b>' + answeredCount + '/' + totalCount + '</b> câu). Chọn <b>Tiếp tục thi</b> để quay lại bài làm hoặc <b>Nộp bài</b> để kết thúc ngay.';
    var resumeLabel = alreadyExited ? '⛶ Tiếp tục thi (Toàn màn hình)' : 'Tiếp tục thi';

    var m = openModal('<div style="text-align:center;font-size:38px">🛡️</div>'
      + '<h3 class="iq-modal-title">' + titleText + '</h3>'
      + '<p class="iq-modal-sub">' + subHtml + '</p>'
      + '<p id="iqFsRetryNote" style="display:none;margin:0 0 12px;font-size:12.5px;color:#B45309;font-weight:700;text-align:center"></p>'
      + '<div class="iq-esc-modal-actions">'
      + '<button type="button" class="iq-btn iq-btn-primary" id="iqEscResume">' + resumeLabel + '</button>'
      + '<button type="button" class="iq-btn iq-btn-danger-soft" id="iqEscSubmit">Nộp bài &amp; Kết thúc</button>'
      + '</div>', { locked: true, kind: 'esc-exit' });
    syncExamShield();

    m.querySelector('#iqEscResume').onclick = function () {
      var note = document.getElementById('iqFsRetryNote');
      if (note) note.style.display = 'none';
      if (isFullscreen()) {
        closeModal();
        lockExamKeyboard();
        syncExamShield();
        return;
      }
      enterExamFullscreen({
        onSuccess: function () {
          closeModal();
        },
        onFail: function () {
          var retryEl = document.getElementById('iqFsRetryNote');
          if (retryEl) {
            retryEl.textContent = 'Trình duyệt vừa hoàn tất thu cửa sổ — vui lòng nhấn lại nút "Tiếp tục thi (Toàn màn hình)".';
            retryEl.style.display = 'block';
          }
        }
      });
    };
    m.querySelector('#iqEscSubmit').onclick = function () {
      closeModal();
      submitExam(false);
    };
  }

  function syncExamBodyLock() {
    var onExam = state.view === 'exam';
    document.documentElement.classList.toggle('iq-exam-locked', onExam);
    document.body.classList.toggle('iq-exam-locked', onExam);
    syncExamShield();
  }

  /* -------------------- Exam Lifecycle -------------------- */
  function startExam(candidateName, candidateOrg) {
    var cleanName = Eng.chuanHoaHoTen(candidateName);
    var cleanOrg = String(candidateOrg || '').trim();
    if (!cleanName) return;

    fsWasEntered = false;
    fsDomEntered = isDomFullscreen();
    fsNativeEntered = !fsDomEntered && isNativeFullscreen();
    if (fsDomEntered || fsNativeEntered) fsWasEntered = true;
    isSubmittingExam = false;

    var ageCfg = getSelectedAgeCfg();
    var logged = isLoggedIn();
    if (logged) saveUnit(cleanOrg, state.tk);
    state.guestName = cleanName;
    state.guestOrg = cleanOrg;
    state.activeAgeConfig = ageCfg;
    state.bankTotal = ageCfg.bankSize;
    state.exam = [];
    state.sessionId = '';
    state.examLoading = true;
    state.examLoadError = '';
    state.answers = {};
    state.flags = {};
    state.curIdx = 0;
    state.startMs = 0;
    state.endMs = 0;
    state.mobilePalOpen = false;
    state.showReview = false;
    state.grading = false;
    state.gradeError = '';
    state.result = null;
    state.resultMeta = null;
    state.lastAttemptCert = null;
    state.saveStatus = 'idle';
    state.saveError = '';
    state.view = 'exam';
    enterExamFullscreen();

    clearInterval(state.timerId);
    window.removeEventListener('beforeunload', onBeforeUnload);
    render();
    window.scrollTo(0, 0);

    goiMay('batDauThiIQ', {
      sdt: logged ? state.tk.sdt : '',
      pass: logged ? state.tk.pass : '',
      nhomTuoi: ageCfg.key,
      daLam: Eng.readSeenIds(ageCfg.key)
    }).then(function (d) {
      if (state.view !== 'exam') return;
      var serverCfg = Eng.getAgeGroupConfig((d && d.nhomTuoi) || ageCfg.key);
      var expectedLen = Number(d && d.soCau) || serverCfg.examSize;
      if (!d || !d.ok || !d.maPhien || !Array.isArray(d.deThi) || d.deThi.length !== expectedLen) {
        throw new Error((d && d.loi) || 'Chưa thể hoàn tất chuẩn bị phòng thi, vui lòng thử lại.');
      }
      state.activeAgeConfig = Object.assign({}, serverCfg, {
        examSize: expectedLen,
        examMinutes: Number(d.thoiGianPhut) || serverCfg.examMinutes,
        examSeconds: Number(d.thoiGianGiay) || serverCfg.examSeconds,
        minAnswered: Number(d.minTraLoi) || serverCfg.minAnswered,
        minSeconds: Number(d.minGiay) || serverCfg.minSeconds
      });
      state.exam = d.deThi;
      state.sessionId = d.maPhien;
      if (d.tongNganHang) state.bankTotal = Number(d.tongNganHang) || serverCfg.bankSize;
      Eng.recordSeenIds(state.exam, state.bankTotal, serverCfg.key);
      state.examLoading = false;
      state.examLoadError = '';
      state.startMs = Date.now();
      state.endMs = state.startMs + state.activeAgeConfig.examSeconds * 1000;
      clearInterval(state.timerId);
      state.timerId = setInterval(tickTimer, 500);
      window.addEventListener('beforeunload', onBeforeUnload);
      render();
      window.scrollTo(0, 0);
      checkExamFullscreenIntegrity();
    }).catch(function (err) {
      if (state.view !== 'exam') return;
      exitExamFullscreen();
      clearInterval(state.timerId);
      state.examLoading = false;
      state.examLoadError = (err && err.message) || 'Kết nối tạm gián đoạn, chưa thể mở phòng thi.';
      render();
    });
  }

  function onBeforeUnload(e) {
    if (state.view === 'exam') {
      e.preventDefault();
      e.returnValue = '';
    }
  }

  function remainingSeconds() {
    return Math.max(0, Math.ceil((state.endMs - Date.now()) / 1000));
  }

  function tickTimer() {
    if (state.view !== 'exam' || state.examLoading || state.examLoadError || !state.exam.length) return;
    var rem = remainingSeconds();
    var el = document.getElementById('iqTimerBox');
    if (el) {
      el.textContent = '⏱ ' + formatMMSS(rem);
      el.classList.toggle('warn', rem <= 300 && rem > 60);
      el.classList.toggle('danger', rem <= 60);
    }
    checkExamFullscreenIntegrity();
    if (rem <= 0) {
      submitExam(true);
    }
  }

  function trySubmitExam() {
    var answeredCount = Object.keys(state.answers).filter(function (k) { return !!state.answers[k]; }).length;
    var unans = state.exam.length - answeredCount;
    if (unans > 0) {
      var m = openModal('<div style="text-align:center;font-size:38px">📋</div>'
        + '<h3 class="iq-modal-title">Xác nhận nộp bài</h3>'
        + '<p class="iq-modal-sub">Bạn còn <b>' + unans + '</b> câu hỏi chưa chọn đáp án (câu bỏ trống tính 0 điểm, không bị trừ điểm). Bạn muốn nộp bài ngay chứ?</p>'
        + '<div style="display:flex;gap:10px;margin-top:14px">'
        + '<button type="button" class="iq-btn iq-btn-outline" style="flex:1" id="iqCancelSub">Làm tiếp</button>'
        + '<button type="button" class="iq-btn iq-btn-primary" style="flex:1" id="iqConfirmSub">Nộp bài ngay</button></div>');
      m.querySelector('#iqCancelSub').onclick = closeModal;
      m.querySelector('#iqConfirmSub').onclick = function () { closeModal(); submitExam(false); };
      return;
    }
    submitExam(false);
  }

  function submitExam(autoTimeout) {
    if (state.view !== 'exam') return;
    isSubmittingExam = true;
    closeModal();
    clearInterval(state.timerId);
    window.removeEventListener('beforeunload', onBeforeUnload);
    exitExamFullscreen();

    var activeCfg = state.activeAgeConfig || getSelectedAgeCfg();
    var maxSec = activeCfg.examSeconds || Eng.EXAM_SECONDS;
    var elapsed = Math.max(1, Math.min(maxSec, Math.round((Date.now() - state.startMs) / 1000)));
    if (autoTimeout) elapsed = maxSec;

    Eng.recordSeenIds(state.exam, state.bankTotal, activeCfg.key);

    state.pendingSubmitElapsed = elapsed;
    state.pendingSubmitAuto = !!autoTimeout;
    state.grading = true;
    state.gradeError = '';
    state.result = null;
    state.resultMeta = null;
    state.lastAttemptCert = null;
    state.activeCert = null;
    state.saveStatus = 'idle';
    state.saveError = '';
    state.showReview = false;
    state.view = 'result';
    isSubmittingExam = false;

    if (autoTimeout) toast('Đã hết thời gian ' + activeCfg.examMinutes + ' phút — Hệ thống đã tự động nộp bài!');
    render();
    window.scrollTo(0, 0);
    gradeAndSaveOnServer(elapsed, autoTimeout);
  }

  function gradeAndSaveOnServer(elapsed, autoTimeout) {
    state.grading = true;
    state.gradeError = '';
    render();

    var logged = isLoggedIn();
    var hoTen = logged ? Eng.chuanHoaHoTen(state.tk.tenHs || state.guestName) : state.guestName;
    var donVi = logged ? (state.authOrg || state.guestOrg || '') : state.guestOrg;
    var baiLam = state.exam.map(function (q) {
      return { id: q.id, chon: state.answers[q.id] || '' };
    });

    var activeCfg = state.activeAgeConfig || getSelectedAgeCfg();
    var payload = {
      maPhien: state.sessionId || '',
      nhomTuoi: activeCfg.key,
      sdt: logged ? state.tk.sdt : '',
      pass: logged ? state.tk.pass : '',
      hoTen: hoTen,
      donVi: donVi,
      email: logged ? (state.tk.email || '') : '',
      thoiGianGiay: elapsed,
      baiLam: baiLam
    };

    goiMay('chamBaiIQ', payload).then(function (d) {
      if (!d || !d.ok || !d.ketQua) {
        throw new Error((d && d.loi) || 'Chưa thể hoàn tất phân tích kết quả, vui lòng thử lại.');
      }
      var res = d.ketQua;
      var revMap = {};
      if (Array.isArray(d.chiTietCau)) {
        d.chiTietCau.forEach(function (it) {
          if (it && it.id) revMap[it.id] = it;
        });
      }
      state.exam.forEach(function (q) {
        var info = revMap[q.id];
        if (!info) return;
        q.shuffledCorrectKey = info.dapAnDung || info.dapAnGoc || '';
        q.explanation = info.giaiThich || '';
      });

      var expiredNow = !!(logged && d.hetHan);
      var effectiveLogged = logged && !expiredNow;
      var resolvedAge = res.nhomTuoi || d.nhomTuoi || activeCfg.key;
      var cert = {
        maChungNhan: d.maChungNhan || 'IQ-GUEST',
        hoTen: hoTen,
        donVi: donVi,
        nhomTuoi: resolvedAge,
        iqScore: res.iqScore,
        iqDisplay: res.iqDisplay,
        xepLoaiVi: res.xepLoaiVi,
        xepLoaiEn: res.xepLoaiEn,
        phanTramVuot: res.phanTramVuot,
        percentileRank: res.percentileRank,
        topNumeric: res.topNumeric,
        soDung: res.soDung,
        tongCau: res.tongCau,
        thoiGianGiay: res.thoiGianGiay,
        chiTiet: res.chiTiet,
        nhanXet: res.nhanXet,
        nhanXetEn: res.nhanXetEn,
        ngayCap: d.ngayCap || Eng.formatNgayVN(new Date()),
        isGuest: !effectiveLogged,
        daLuu: !!d.daLuu
      };

      var prevBest = effectiveLogged ? getBestCertRecord(state.history, resolvedAge) : null;
      var isValidAttempt = !!d.hopLe;
      var isCertEligible = !!d.datChungNhan;
      var beatsBest = isCertEligible && (!prevBest
        || res.iqScore > Number(prevBest.diemIQ)
        || (res.iqScore === Number(prevBest.diemIQ) && res.diemTrongSo >= (Number(prevBest.diemTrongSo) || 0)));

      if (expiredNow) {
        state.tk.hetHan = true;
        state.saveStatus = 'error';
        state.saveError = 'Tài khoản đã hết hạn sử dụng nên kết quả lần này chưa được lưu vào hồ sơ.';
      } else if (!isValidAttempt) {
        state.saveStatus = 'skipped_invalid';
        state.saveError = '';
      } else if (d.daLuu) {
        state.saveStatus = 'saved';
        state.saveError = '';
      } else {
        state.saveStatus = 'idle';
      }

      if (Array.isArray(d.lichSu)) {
        state.history = d.lichSu;
        var savedUnit = getHistoryUnit(state.history);
        if (savedUnit) saveUnit(savedUnit, state.tk);
      }

      state.result = res;
      state.resultMeta = {
        answeredCount: res.soTraLoi != null ? res.soTraLoi : Object.keys(state.answers).filter(function (k) { return !!state.answers[k]; }).length,
        elapsed: res.thoiGianGiay,
        isValidAttempt: isValidAttempt,
        isCertEligible: isCertEligible,
        beatsBest: beatsBest,
        prevBest: prevBest
      };
      state.lastAttemptCert = cert;
      if (beatsBest || (!effectiveLogged && isCertEligible)) {
        state.activeCert = cert;
      } else if (effectiveLogged && prevBest) {
        state.activeCert = recordToCertObj(prevBest);
      } else {
        state.activeCert = null;
      }

      if (!effectiveLogged && isValidAttempt) {
        try {
          sessionStorage.setItem(KHOA_GUEST_RES, JSON.stringify({ result: res, cert: cert }));
        } catch (e) { }
      }

      state.grading = false;
      state.gradeError = '';
      render();
    }).catch(function (err) {
      state.grading = false;
      state.gradeError = (err && err.message) || 'Kết nối tạm gián đoạn trong quá trình tổng hợp kết quả.';
      render();
    });
  }

  var IQ_MIN_ANSWERED = 10;
  var IQ_MIN_SECONDS = 60;
  var IQ_MIN_CERT_SCORE = 90;

  function formatAgeBadgeText(nhomTuoi) {
    var nt = String(nhomTuoi || '').trim();
    if (nt === '6-10') return '6–10 tuổi';
    if (nt === '11-15') return '11–15 tuổi';
    if (nt === '16+') return 'Từ 16 tuổi+';
    return 'Chuẩn chung';
  }

  function isRecordCertEligible(rec) {
    if (!rec) return false;
    var nt = String(rec.nhomTuoi || '').trim();
    var minSec = (nt && Eng.AGE_GROUPS && Eng.AGE_GROUPS[nt]) ? Eng.AGE_GROUPS[nt].minSeconds : IQ_MIN_SECONDS;
    return Number(rec.diemIQ) >= IQ_MIN_CERT_SCORE && Number(rec.thoiGianGiay) >= minSec;
  }

  function pickHigherRecord(best, cur) {
    var diq = Number(cur.diemIQ) - Number(best.diemIQ);
    if (diq !== 0) return diq > 0 ? cur : best;
    var dwt = (Number(cur.diemTrongSo) || 0) - (Number(best.diemTrongSo) || 0);
    if (dwt !== 0) return dwt > 0 ? cur : best;
    var dc = (Number(cur.soDung) || 0) - (Number(best.soDung) || 0);
    if (dc !== 0) return dc > 0 ? cur : best;
    return best;
  }

  function getBestCertRecord(list, ageGroup) {
    var eligible = (Array.isArray(list) ? list : []).filter(function (rec) {
      if (!isRecordCertEligible(rec)) return false;
      if (ageGroup !== undefined && ageGroup !== null) {
        return String(rec.nhomTuoi || '').trim() === String(ageGroup || '').trim();
      }
      return true;
    });
    if (!eligible.length) return null;
    return eligible.reduce(pickHigherRecord);
  }

  function getBestCertsByAgeGroup(list) {
    var groups = ['6-10', '11-15', '16+', ''];
    var out = [];
    groups.forEach(function (ag) {
      var rec = getBestCertRecord(list, ag);
      if (rec) {
        out.push({
          ageKey: ag || 'legacy',
          label: formatAgeBadgeText(ag),
          record: rec
        });
      }
    });
    return out;
  }

  function recordToCertObj(rec) {
    if (!rec) return null;
    return {
      maChungNhan: rec.maChungNhan,
      hoTen: rec.hoTen,
      donVi: rec.donVi || '',
      nhomTuoi: String(rec.nhomTuoi || '').trim(),
      iqScore: rec.diemIQ,
      iqDisplay: rec.diemIQ >= 145 ? '145+' : String(rec.diemIQ),
      xepLoaiVi: rec.xepLoaiVi,
      xepLoaiEn: rec.xepLoaiEn,
      phanTramVuot: rec.phanTramVuot,
      soDung: rec.soDung,
      tongCau: rec.tongCau || 35,
      thoiGianGiay: rec.thoiGianGiay,
      chiTiet: rec.chiTiet,
      nhanXet: rec.nhanXet,
      ngayCap: formatDateDisplay(rec.ngayThi).split(' ')[0],
      isGuest: false,
      daLuu: true
    };
  }

  function viewHistoryCert(idx) {
    var rec = state.history[idx];
    if (!rec) return;
    state.activeCert = recordToCertObj(rec);
    state.view = 'cert';
    render();
    window.scrollTo(0, 0);
  }

  /* -------------------- Radar SVG Chart (4 Domains) -------------------- */
  function renderRadarSvg(chiTiet) {
    var sp = (chiTiet.spatial && chiTiet.spatial.percent) || 0;
    var lg = (chiTiet.logical && chiTiet.logical.percent) || 0;
    var nm = (chiTiet.numerical && chiTiet.numerical.percent) || 0;
    var vb = (chiTiet.verbal && chiTiet.verbal.percent) || 0;
    var cx = 190, cy = 135, R = 76;
    var rings = [0.25, 0.5, 0.75, 1.0].map(function (f, idx) {
      var r = R * f;
      return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + r) + ',' + cy + ' ' + cx + ',' + (cy + r) + ' ' + (cx - r) + ',' + cy
        + '" fill="' + (idx === 3 ? 'rgba(239, 246, 255, 0.72)' : 'none') + '" stroke="#D2E2F8" stroke-width="' + (idx === 3 ? '1.3' : '1') + '"/>';
    }).join('');
    var pTop = [cx, cy - R * (sp / 100), '#2563EB'];
    var pRight = [cx + R * (lg / 100), cy, '#7C3AED'];
    var pBot = [cx, cy + R * (nm / 100), '#0891B2'];
    var pLeft = [cx - R * (vb / 100), cy, '#D97706'];
    var polyPts = [pTop, pRight, pBot, pLeft].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');

    return '<svg viewBox="0 0 380 270" role="img" aria-label="Biểu đồ 4 nhóm tư duy">'
      + '<defs><linearGradient id="iqRadarFill" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#3B82F6" stop-opacity="0.34"/><stop offset="55%" stop-color="#8B5CF6" stop-opacity="0.24"/><stop offset="100%" stop-color="#06B6D4" stop-opacity="0.30"/></linearGradient></defs>'
      + rings
      + '<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '" stroke="#D2E2F8" stroke-width="1.2"/>'
      + '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#D2E2F8" stroke-width="1.2"/>'
      + '<polygon points="' + polyPts + '" fill="url(#iqRadarFill)" stroke="#1D56C8" stroke-width="2.6" stroke-linejoin="round"/>'
      + [pTop, pRight, pBot, pLeft].map(function (p) {
        return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="' + p[2] + '" stroke="#FFFFFF" stroke-width="2"/>';
      }).join('')
      + '<text x="' + cx + '" y="22" text-anchor="middle" fill="#1D4ED8" font-size="12" font-weight="800">Hình học (' + sp + '%)</text>'
      + '<text x="' + (cx + R + 10) + '" y="' + (cy + 4) + '" text-anchor="start" fill="#6D28D9" font-size="12" font-weight="800">Logic (' + lg + '%)</text>'
      + '<text x="' + cx + '" y="256" text-anchor="middle" fill="#0E7490" font-size="12" font-weight="800">Số học (' + nm + '%)</text>'
      + '<text x="' + (cx - R - 10) + '" y="' + (cy + 4) + '" text-anchor="end" fill="#B45309" font-size="12" font-weight="800">Ngôn ngữ (' + vb + '%)</text>'
      + '</svg>';
  }

  /* -------------------- UI SVG Icons & Decorative Waves -------------------- */
  var IC = {
    bulb: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 17.6V16.4A6.5 6.5 0 1 1 17.5 16.4v1.2A1.8 1.8 0 0 1 15.7 19.4h-4.9A1.8 1.8 0 0 1 9 17.6Z" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.75" stroke-linejoin="round"/><path d="M9.8 19.6h4.4m-.7 2.2h-3" stroke="#FEF08A" stroke-width="2" stroke-linecap="round"/><path d="M12 15.2v-4.4m0 0-2-2m2 2 2-2" stroke="#D97706" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.2 9.5H5m14 0h1.8M5.2 4.3l1.3 1.3m12.3-1.3-1.3 1.3M12 1.8v1.5" stroke="#FEF08A" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10.5V19.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9L12 4.5Z" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.9"/><path d="m3 11 9-7.5 9 7.5" stroke="#2563EB" stroke-width="2.2"/><rect x="10" y="14.5" width="4" height="6.5" rx="0.8" fill="#F59E0B" stroke="#B45309" stroke-width="1.4"/></svg>',
    loginKey: '<svg viewBox="0 0 20 20" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="10" r="3.6" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.6"/><path d="M10.6 10h6.6v2.6m-2.4-2.6v2" stroke="#FFFFFF" stroke-width="1.9"/></svg>',
    chevronDown: '<svg class="iq-chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.5 7.5 4.5 4.5 4.5-4.5"/></svg>',
    mascotAvatar: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="17.5" r="7.5" fill="#7C4508"/><path d="M10.5 40c1.4-7.4 6.5-11 13.5-11s12.1 3.6 13.5 11Z" fill="#7C4508"/><circle cx="24" cy="17.5" r="4" fill="#B46914" opacity="0.35"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill="#FDE68A" fill-opacity="0.45"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" fill="#DDD6FE" stroke="#6D28D9" stroke-width="2"/><path d="m3 12 9 4.5 9-4.5" stroke="#7C3AED" stroke-width="2"/><path d="m3 16.5 9 4.5 9-4.5" stroke="#A78BFA" stroke-width="2"/></svg>',
    docList: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/><path d="M8 8.5h8M8 12.8h8M8 17h4.5" stroke="#B45309" stroke-width="2"/><circle cx="15.5" cy="16.8" r="1.7" fill="#F59E0B"/></svg>',
    historyClock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.14" stroke="none"/><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2" stroke="#F59E0B"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V9l7-5 7 5v12Z" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.9"/><path d="M3 21h18" stroke="#1D4ED8" stroke-width="2"/><path d="M9.5 21v-5h5v5" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/><rect x="8.5" y="10.2" width="2.6" height="2.6" rx="0.5" fill="#2563EB"/><rect x="13" y="10.2" width="2.6" height="2.6" rx="0.5" fill="#2563EB"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0Z" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2"/><circle cx="17.5" cy="6.2" r="2" fill="#F59E0B"/></svg>',
    calc: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" fill="#CFFAFE" stroke="#0891B2" stroke-width="2"/><rect x="7" y="6" width="10" height="3.4" rx="1" fill="#0E7490"/><circle cx="8.5" cy="13" r="1.25" fill="#0E7490"/><circle cx="12" cy="13" r="1.25" fill="#0E7490"/><circle cx="15.5" cy="13" r="1.25" fill="#06B6D4"/><circle cx="8.5" cy="17" r="1.25" fill="#0E7490"/><circle cx="12" cy="17" r="1.25" fill="#0E7490"/><circle cx="15.5" cy="17" r="1.25" fill="#F59E0B"/></svg>',
    playGold: '<svg class="iq-btn-start-play" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.2 2.6a.9.9 0 0 1 1.36-.77l8.1 5.4a.9.9 0 0 1 0 1.54l-8.1 5.4A.9.9 0 0 1 4.2 13.4V2.6Z"/></svg>',
    arrowRight: '<svg class="iq-btn-start-arrow" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12"/><path d="m11 5 5 5-5 5"/></svg>',
    trophyPill: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" fill="#FDE047" fill-opacity="0.32" stroke="#FDE047" stroke-width="2"/><path d="m3 12 9 4.5 9-4.5" stroke="#FFFFFF" stroke-width="2"/><path d="m3 16.5 9 4.5 9-4.5" stroke="#BAE6FD" stroke-width="2"/></svg>',
    clockPill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.20"/><path d="M12 7v5l3.5 2"/></svg>',
    chartPill: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="13" width="3.5" height="7" rx="1" fill="#7DD3FC"/><rect x="10.2" y="6" width="3.5" height="14" rx="1" fill="#FDE047"/><rect x="16.5" y="10" width="3.5" height="10" rx="1" fill="#6EE7B7"/><path d="M21 20H3" stroke="#FFFFFF" stroke-width="2"/></svg>',
    certPill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5.5" fill="currentColor" fill-opacity="0.22"/><path d="M9 13.8 7.5 21l4.5-2.3 4.5 2.3L15 13.8" fill="currentColor" fill-opacity="0.16"/><circle cx="12" cy="9" r="2" fill="#FBBF24" stroke="none"/></svg>',
    sparkle: '<svg class="iq-hero-spark" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 1.5 11.9 8.1 18.5 10l-6.6 1.9L10 18.5l-1.9-6.6L1.5 10l6.6-1.9L10 1.5Z"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 8 4.6-8 4.6-8-4.6 8-4.6Z" fill="#BFDBFE"/><path d="m4 7.4 8 4.6v9.2l-8-4.6V7.4Z" fill="#60A5FA"/><path d="m20 7.4-8 4.6v9.2l8-4.6V7.4Z" fill="#2563EB"/><path d="m12 2.8 8 4.6v9.2l-8 4.6-8-4.6V7.4l8-4.6Z" stroke="#1E40AF" stroke-width="1.75"/><path d="M12 12 20 7.4M12 12v9.2M12 12 4 7.4" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="1.4"/></svg>',
    logic: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.7 6.5h6.6M8.1 8.1l7.8 7.8M8.7 17.5h6.6" stroke="#7C3AED" stroke-width="2"/><circle cx="6.5" cy="6.5" r="2.4" fill="#DDD6FE" stroke="#6D28D9" stroke-width="1.9"/><circle cx="17.5" cy="6.5" r="2.4" fill="#DDD6FE" stroke="#6D28D9" stroke-width="1.9"/><circle cx="6.5" cy="17.5" r="2.4" fill="#DDD6FE" stroke="#6D28D9" stroke-width="1.9"/><circle cx="17.5" cy="17.5" r="2.4" fill="#FDE68A" stroke="#D97706" stroke-width="1.9"/><circle cx="12" cy="12" r="2.1" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8 8 0 0 1-8 8H5l-2 2V11.5a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/><circle cx="8.5" cy="11.5" r="1.4" fill="#EA580C"/><circle cx="12" cy="11.5" r="1.4" fill="#F59E0B"/><circle cx="15.5" cy="11.5" r="1.4" fill="#D97706"/></svg>',
    age610: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="11" width="8" height="8" rx="2" fill="#A7F3D0" stroke="#059669" stroke-width="1.8"/><rect x="12.5" y="11" width="8" height="8" rx="2" fill="#6EE7B7" stroke="#059669" stroke-width="1.8"/><path d="M12 3.2 13.7 6.8l3.9.5-2.8 2.7.7 3.8L12 11.9l-3.5 1.9.7-3.8-2.8-2.7 3.9-.5L12 3.2Z" fill="#FBBF24" stroke="#B45309" stroke-width="1.5"/></svg>',
    age1115: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12,2.8 20.5,8.2 17.4,19.8 6.6,19.8 3.5,8.2" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.9"/><polygon points="12,5.6 16.8,11.6 12,17.6 7.2,11.6" fill="#60A5FA" stroke="#1E40AF" stroke-width="1.5"/><circle cx="12" cy="11.6" r="1.8" fill="#FBBF24"/></svg>',
    age16p: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17.5 5.4 8l4.4 3.6L12 5.2l2.2 6.4L18.6 8l1.4 9.5H4Z" fill="#DDD6FE" stroke="#6D28D9" stroke-width="1.9"/><path d="M5.5 20.2h13" stroke="#6D28D9" stroke-width="2"/><circle cx="12" cy="5.2" r="1.6" fill="#F59E0B"/><circle cx="5.2" cy="7.6" r="1.4" fill="#F59E0B"/><circle cx="18.8" cy="7.6" r="1.4" fill="#F59E0B"/></svg>',
    gridNav: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2" fill="#99F6E4" stroke="#0D9488" stroke-width="1.8"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2" fill="#2563EB" stroke="#1D4ED8" stroke-width="1.8"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2" fill="#CCFBF1" stroke="#0D9488" stroke-width="1.8"/><rect x="13" y="13" width="7.5" height="7.5" rx="2" fill="#FDE68A" stroke="#D97706" stroke-width="1.8"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2.5 2.5 0 0 1 2 1v16a2 2 0 0 0-2-1H4.5A2.5 2.5 0 0 1 2 16.5Z" fill="#D1FAE5" stroke="#059669" stroke-width="1.9"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2.5 2.5 0 0 0-2 1v16a2 2 0 0 1 2-1h5.5A2.5 2.5 0 0 0 22 16.5Z" fill="#A7F3D0" stroke="#059669" stroke-width="1.9"/><path d="M5.5 7.8h3.5m6 0h3.5" stroke="#047857" stroke-width="1.7"/></svg>',
    chartColor: '<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="4" height="8" rx="1.2" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.6"/><rect x="10" y="5" width="4" height="14" rx="1.2" fill="#C4B5FD" stroke="#6D28D9" stroke-width="1.6"/><rect x="16" y="8.5" width="4" height="10.5" rx="1.2" fill="#FDE68A" stroke="#D97706" stroke-width="1.6"/><path d="M2.5 19.5h19" stroke="#1E3A5F" stroke-width="1.9"/></svg>',
    trophyBtn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v6a4 4 0 0 1-8 0V4Z" fill="currentColor" fill-opacity="0.16"/><path d="M8 6H5.5a2 2 0 0 0 0 4H8M16 6h2.5a2 2 0 0 1 0 4H16"/><path d="M12 14v5M8.5 20h7"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1" fill="currentColor" fill-opacity="0.14"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" fill="currentColor" fill-opacity="0.18"/><circle cx="6" cy="12" r="3" fill="currentColor" fill-opacity="0.18"/><circle cx="18" cy="19" r="3" fill="currentColor" fill-opacity="0.18"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
    shieldCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6.5V12c0 4.8 3.4 8.3 8 9.5 4.6-1.2 8-4.7 8-9.5V6.5L12 3Z" fill="currentColor" fill-opacity="0.18"/><path d="m9 12 2 2 4-4"/></svg>',
    infoCircle: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="currentColor" fill-opacity="0.14"/><path d="M10 9v5"/><circle cx="10" cy="6.2" r="1.15" fill="currentColor" stroke="none"/></svg>',
    trophyWatermark: '<svg class="iq-hist-wm" viewBox="0 0 88 58" fill="none" aria-hidden="true"><defs><linearGradient id="iqHistGold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#F1CD73"/><stop offset="55%" stop-color="#D4A33E"/><stop offset="100%" stop-color="#B07F20"/></linearGradient></defs><path d="M35 14h18v12a9 9 0 0 1-18 0V14Z" fill="url(#iqHistGold)" opacity="0.88"/><path d="M35 18h-4.5a3.5 3.5 0 0 0 0 7H35M53 18h4.5a3.5 3.5 0 0 1 0 7H53" stroke="url(#iqHistGold)" stroke-width="2.5" opacity="0.88"/><path d="M44 35v8M37 44h14" stroke="url(#iqHistGold)" stroke-width="3.2" stroke-linecap="round" opacity="0.9"/><path d="M24 44c-4.8-6.5-4.8-16.5 0-23M20.5 39c-3.8-4.8-3.8-12 0-16.5M64 44c4.8-6.5 4.8-16.5 0-23M67.5 39c3.8-4.8 3.8-12 0-16.5" stroke="#D7AD56" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/></svg>',
    bgWaves: '<div class="iq-bg-waves" aria-hidden="true"><svg viewBox="0 0 1440 360" preserveAspectRatio="none"><defs><linearGradient id="iqBgWaveL" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#C9E4FF" stop-opacity="0.76"/><stop offset="55%" stop-color="#E6F5FF" stop-opacity="0.40"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient><linearGradient id="iqBgWaveR" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#C8F2E4" stop-opacity="0.62"/><stop offset="50%" stop-color="#E4F4FF" stop-opacity="0.34"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs><path d="M0 190 C 170 145, 310 235, 520 275 C 670 305, 810 330, 960 360 L 0 360 Z" fill="url(#iqBgWaveL)"/><path d="M0 245 C 180 215, 360 285, 620 320 L 0 360 Z" fill="#D4EAFF" opacity="0.52"/><path d="M1440 165 C 1270 155, 1140 235, 960 285 C 820 325, 690 345, 560 360 L 1440 360 Z" fill="url(#iqBgWaveR)"/><path d="M1440 235 C 1260 225, 1080 295, 820 335 L 1440 360 Z" fill="#D5F4EC" opacity="0.46"/></svg></div>'
  };

  function getAgeThemeClass(ageKey) {
    var k = String(ageKey || '').trim();
    if (k === '6-10') return 'is-age-610';
    if (k === '11-15') return 'is-age-1115';
    if (k === '16+') return 'is-age-16p';
    return '';
  }

  /* -------------------- Render Views -------------------- */
  function renderTopBar() {
    var logged = isLoggedIn();
    /* Nút tài khoản chung (TaiKhoanHS.htmlNutTK): khách / đang vào / đã đăng nhập / hết hạn */
    var t = state.tk;
    var tkBtn = window.TaiKhoanHS && window.TaiKhoanHS.htmlNutTK
      ? window.TaiKhoanHS.htmlNutTK('iqTopAuth', t ? { tenHs: t.tenHs, gioiTinh: t.gioiTinh, hanDen: t.hanDen, conNgay: t.conNgay,
          hetHan: !!t.hetHan, dangVao: !!(state.historyLoading && !t.tenHs) } : null)
      : '<button type="button" class="iq-btn-auth" id="iqTopAuth"><span>' + (logged ? esc(state.tk.tenHs || 'Học sinh') : 'Đăng nhập') + '</span></button>';

    return '<header class="iq-topbar"><div class="iq-topbar-in">'
      + '<a class="iq-brand" href="/"><span class="iq-brand-logo">' + IC.bulb + '</span><span class="iq-brand-sep" aria-hidden="true"></span>'
      + '<span class="iq-brand-text"><b>Đánh giá tư duy · IQ ước lượng</b><small>PHONG CÁCH RAVEN/MENSA · GÓC HỌC TẬP</small></span></a>'
      + '<div class="iq-top-actions">'
      + '<a class="iq-btn-home" href="/">' + IC.home + '<span>Về trang chủ</span></a>'
      + tkBtn
      + '</div></div></header>';
  }

  function renderLobby() {
    var logged = isLoggedIn();
    var ageCfg = getSelectedAgeCfg();
    var defaultName = logged ? Eng.chuanHoaHoTen(state.tk.tenHs) : state.guestName;
    var defaultOrg = logged
      ? (state.authOrgEdited ? state.authOrg : (state.authOrg || getHistoryUnit(state.history) || loadSavedUnit(state.tk)))
      : state.guestOrg;

    var agePanelHtml = '<section class="iq-card iq-age-panel" aria-label="Chọn khung độ tuổi đánh giá">'
      + '<div class="iq-age-panel-head">'
      + '<div class="iq-age-panel-title"><span class="iq-step-badge">1</span><h2>Chọn khung độ tuổi đánh giá</h2></div>'
      + '<span class="iq-age-panel-hint">Mỗi khung tuổi sử dụng bộ đề độc lập riêng</span>'
      + '</div>'
      + '<div class="iq-age-grid" role="radiogroup" aria-label="Chọn khung tuổi làm bài IQ">'
      + Eng.AGE_GROUP_ORDER.map(function (agKey) {
        var c = Eng.AGE_GROUPS[agKey];
        var isSel = ageCfg.key === agKey;
        var ageIc = agKey === '6-10' ? IC.age610 : (agKey === '11-15' ? IC.age1115 : IC.age16p);
        var ageFocusTag = agKey === '6-10' ? 'Tư duy trực quan' : (agKey === '11-15' ? 'Suy luận phân tích' : 'Phân hóa chuyên sâu');
        return '<button type="button" class="iq-age-card ' + getAgeThemeClass(agKey) + (isSel ? ' active' : '') + '" data-age-pick="' + esc(agKey) + '" role="radio" aria-checked="' + (isSel ? 'true' : 'false') + '">'
          + '<div class="iq-age-card-top">'
          + '<div class="iq-age-card-head"><span class="iq-age-ic">' + ageIc + '</span><span class="iq-age-card-title">' + esc(c.label) + '</span></div>'
          + '<span class="iq-age-radio" aria-hidden="true">' + (isSel ? '✓' : '') + '</span>'
          + '</div>'
          + '<div class="iq-age-card-meta">'
          + '<span class="iq-age-badge">' + esc(c.level) + '</span>'
          + '<span class="iq-age-spec">' + c.examSize + ' câu · ' + c.examMinutes + ' phút</span>'
          + '</div>'
          + '<div class="iq-age-card-foot">'
          + '<span class="iq-age-std">' + esc(c.standard) + '</span>'
          + '<span class="iq-age-bank">' + ageFocusTag + '</span>'
          + '</div>'
          + '</button>';
      }).join('')
      + '</div></section>';

    var bestCertsByAge = logged ? getBestCertsByAgeGroup(state.history) : [];
    var bestMapByCode = {};
    bestCertsByAge.forEach(function (entry) {
      if (entry && entry.record && entry.record.maChungNhan) {
        bestMapByCode[entry.record.maChungNhan] = true;
      }
    });
    var bestRecForSelectedAge = logged ? getBestCertRecord(state.history, ageCfg.key) : null;

    var formHtml = '';
    if (logged) {
      var histCount = state.history.length;
      var metaChips = bestRecForSelectedAge
        ? '<span>Giấy ghi nhận ' + esc(ageCfg.shortLabel) + ': <b>IQ ' + esc(bestRecForSelectedAge.diemIQ >= 145 ? '145+' : bestRecForSelectedAge.diemIQ) + '</b></span><span>Đã lưu: <b>' + histCount + ' lượt</b></span>'
        : (bestCertsByAge.length > 0
          ? '<span>Đã có <b>' + bestCertsByAge.length + ' Giấy ghi nhận</b></span><span>Đã lưu: <b>' + histCount + ' lượt</b></span>'
          : (histCount > 0
            ? '<span>Chưa đạt Giấy ghi nhận (cần IQ ≥ 90)</span><span>Đã lưu: <b>' + histCount + ' lượt</b></span>'
            : '<span>Lưu hồ sơ tự động</span><span>Giấy ghi nhận song ngữ xác thực QR</span>'));
      var startBtnLabel = bestRecForSelectedAge
        ? 'Thi lại nhóm ' + ageCfg.shortLabel + ' nâng điểm IQ (' + ageCfg.examSize + ' câu · ' + ageCfg.examMinutes + ' phút)'
        : (histCount > 0
          ? 'Thi nhóm ' + ageCfg.shortLabel + ' đạt Giấy ghi nhận (' + ageCfg.examSize + ' câu · ' + ageCfg.examMinutes + ' phút)'
          : 'Bắt đầu làm bài ngay (' + ageCfg.examSize + ' câu · ' + ageCfg.examMinutes + ' phút)');
      formHtml += '<div class="iq-profile-box">'
        + '<div class="iq-profile-avt">' + IC.mascotAvatar + '</div>'
        + '<div class="iq-profile-info">'
        + '<div class="iq-profile-top"><b>' + esc(defaultName || 'Thí sinh') + '</b><span class="iq-verified-pill">✓ Đã xác thực</span></div>'
        + '<small>Tài khoản ' + esc(state.tk.sdt) + ' · Tự động lưu lịch sử &amp; Giấy ghi nhận theo nhóm tuổi</small>'
        + '<div class="iq-profile-meta">' + metaChips + '</div>'
        + '</div></div>'
        + '<div class="iq-form-group"><label for="iqAuthOrg">Đơn vị / Trường / Lớp (tùy chọn hiển thị trên Giấy ghi nhận)</label>'
        + '<div class="iq-input-wrap"><span class="iq-input-ic">' + IC.school + '</span>'
        + '<input class="iq-input has-ic" id="iqAuthOrg" type="text" maxlength="100" placeholder="Ví dụ: THCS Lê Quý Đôn - Lớp 6A" value="' + esc(defaultOrg) + '"></div></div>'
        + '<div class="iq-ready-grid">'
        + '<div class="iq-ready-tile is-time"><span class="iq-ready-ic">' + IC.clockPill + '</span><div><b>' + ageCfg.examMinutes + ' phút chuẩn ' + esc(ageCfg.level) + '</b><small>Tự động thu bài khi hết giờ</small></div></div>'
        + '<div class="iq-ready-tile is-score"><span class="iq-ready-ic">' + IC.shieldCheck + '</span><div><b>Chấm điểm theo độ khó</b><small>Không trừ điểm câu sai</small></div></div>'
        + '<div class="iq-ready-tile is-cert"><span class="iq-ready-ic">' + IC.certPill + '</span><div><b>Giấy ghi nhận song ngữ</b><small>Ghi chú riêng nhóm ' + esc(ageCfg.shortLabel) + '</small></div></div>'
        + '</div>'
        + '<div class="iq-lobby-cta-wrap"><button type="button" class="iq-btn-start" id="iqStartBtn">' + IC.playGold + '<span>' + esc(startBtnLabel) + '</span>' + IC.arrowRight + '</button></div>';
    } else {
      var expiredNotice = (state.tk && state.tk.hetHan)
        ? '<div class="iq-notice"><span>⚠️</span><div>Tài khoản <b>' + esc(state.tk.tenHs) + '</b> đã hết hạn sử dụng (' + esc(formatDateDisplay(state.tk.hanDen)) + '). Bạn vẫn có thể làm bài ngay ở chế độ Khách hoặc đăng nhập tài khoản khác.</div></div>'
        : '';
      formHtml += expiredNotice
        + '<div class="iq-notice"><span>ℹ️</span><div>Bạn đang thi ở chế độ Khách. Đăng nhập tài khoản để xem lại toàn bộ lịch sử thi trên hồ sơ cá nhân. <button type="button" id="iqInlineLogin" style="background:none;border:0;color:#1555d8;font-weight:800;text-decoration:underline;padding:0">Đăng nhập ngay</button></div></div>'
        + '<form id="iqGuestForm" novalidate style="display:flex;flex-direction:column;flex:1">'
        + '<div class="iq-form-group"><label for="iqGuestName">Họ và tên đầy đủ <span class="iq-req">*</span></label>'
        + '<div class="iq-input-wrap"><span class="iq-input-ic">' + IC.user + '</span>'
        + '<input class="iq-input has-ic" id="iqGuestName" type="text" maxlength="90" placeholder="Ví dụ: Nguyễn Minh Anh" value="' + esc(defaultName) + '" required></div></div>'
        + '<div class="iq-form-group"><label for="iqGuestOrg">Đơn vị / Trường / Tổ chức (tùy chọn)</label>'
        + '<div class="iq-input-wrap"><span class="iq-input-ic">' + IC.school + '</span>'
        + '<input class="iq-input has-ic" id="iqGuestOrg" type="text" maxlength="100" placeholder="Ví dụ: Trường Tiểu học Chu Văn An" value="' + esc(defaultOrg) + '"></div></div>'
        + '<div class="iq-form-err" id="iqGuestErr"></div>'
        + '<div class="iq-lobby-cta-wrap"><button type="submit" class="iq-btn-start">' + IC.playGold + '<span>Bắt đầu làm bài (' + ageCfg.examSize + ' câu · ' + ageCfg.examMinutes + ' phút)</span>' + IC.arrowRight + '</button></div>'
        + '</form>';
    }

    var historySection = '';
    if (logged) {
      if (!state.historyLoading && !state.historyError && !state.history.length) {
        historySection = '<section class="iq-card iq-history-card is-empty">'
          + '<h2 class="iq-section-title"><span class="iq-title-ic is-amber">' + IC.docList + '</span><span>Lịch sử kiểm tra IQ &amp; Giấy ghi nhận đã cấp</span></h2>'
          + '<span class="iq-hist-sep" aria-hidden="true"></span>'
          + '<p class="iq-hist-empty-msg">Bạn chưa hoàn thành lần kiểm tra IQ nào. Hãy chọn đúng nhóm tuổi và hoàn thành bài thi đầu tiên để nhận Giấy ghi nhận kết quả!</p>'
          + IC.trophyWatermark
          + '</section>';
      } else {
        var histBody = '';
        if (state.historyLoading && !state.history.length) {
          histBody = '<p style="color:var(--iq-muted);font-weight:600;margin:0">Đang đồng bộ hồ sơ &amp; lịch sử đánh giá…</p>';
        } else if (state.historyError && !state.history.length) {
          histBody = '<div class="iq-notice" style="margin:0"><span>⚠️</span><div>' + esc(state.historyError) + '</div></div>';
        } else {
          var visibleRows = state.historyExpanded ? state.history : state.history.slice(0, 5);
          histBody = '<div class="iq-table-wrap"><table class="iq-table"><thead><tr>'
            + '<th>Ngày thi</th><th>Nhóm tuổi</th><th>Thời gian</th><th>Số câu đúng</th><th>Điểm IQ</th><th>Xếp loại &amp; Trạng thái</th>'
            + '</tr></thead><tbody>'
            + visibleRows.map(function (h) {
              var eligible = isRecordCertEligible(h);
              var isBest = !!(h.maChungNhan && bestMapByCode[h.maChungNhan]);
              var rowAgeCls = getAgeThemeClass(h.nhomTuoi);
              var statusBadge = isBest
                ? '<span class="iq-hist-badge is-best">★ Giấy ghi nhận</span>'
                : (eligible
                  ? '<span class="iq-hist-badge is-ok">Đã ghi nhận</span>'
                  : '<span class="iq-hist-badge is-muted">Chưa đạt chuẩn</span>');
              return '<tr>'
                + '<td data-label="Ngày thi">' + esc(formatDateDisplay(h.ngayThi)) + '</td>'
                + '<td data-label="Nhóm tuổi"><span class="iq-age-pill ' + rowAgeCls + '">' + esc(formatAgeBadgeText(h.nhomTuoi)) + '</span></td>'
                + '<td data-label="Thời gian">' + esc(formatMMSS(h.thoiGianGiay)) + '</td>'
                + '<td data-label="Số câu đúng">' + esc((h.soDung != null ? h.soDung : 0) + '/' + (h.tongCau || 35) + ' câu') + '</td>'
                + '<td data-label="Điểm IQ"><span class="iq-iq-pill' + (eligible ? '' : ' is-muted') + '">' + esc(h.diemIQ >= 145 ? '145+' : h.diemIQ) + '</span></td>'
                + '<td data-label="Xếp loại"><div class="iq-hist-rank-cell"><b>' + esc(h.xepLoaiVi) + '</b><span class="iq-hist-pct">(' + esc(h.phanTramVuot) + ')</span>' + statusBadge + '</div></td>'
                + '</tr>';
            }).join('')
            + '</tbody></table></div>'
            + (state.history.length > 5
              ? '<div class="iq-hist-more-wrap"><button type="button" class="iq-btn iq-btn-soft iq-hist-more-btn" id="iqToggleHistBtn">' + (state.historyExpanded ? 'Thu gọn lịch sử' : 'Xem tất cả ' + state.history.length + ' lần kiểm tra') + '</button></div>'
              : '');
        }
        var officialCards = bestCertsByAge.length
          ? '<div class="iq-official-certs-list">' + bestCertsByAge.map(function (entry) {
            var bRec = entry.record;
            return '<section class="iq-official-cert" aria-label="Giấy ghi nhận kết quả ' + esc(entry.label) + '">'
              + '<div class="iq-oc-left">'
              + '<div class="iq-oc-score"><small>IQ SCORE</small><b>' + esc(bRec.diemIQ >= 145 ? '145+' : bRec.diemIQ) + '</b></div>'
              + '<div class="iq-oc-info">'
              + '<div class="iq-oc-eyebrow">★ GIẤY GHI NHẬN KẾT QUẢ · <span class="iq-age-pill">' + esc(entry.label) + '</span></div>'
              + '<div class="iq-oc-rank"><b>' + esc(bRec.xepLoaiVi) + '</b><span>(' + esc(bRec.phanTramVuot) + ')</span></div>'
              + '<div class="iq-oc-meta"><span>Mã: <code>' + esc(bRec.maChungNhan) + '</code></span><span>Ngày cấp: <b>' + esc(formatDateDisplay(bRec.ngayThi).split(' ')[0]) + '</b></span><span>Thời gian: <b>' + esc(formatMMSS(bRec.thoiGianGiay)) + '</b></span></div>'
              + '</div></div>'
              + '<button type="button" class="iq-btn iq-btn-gold iq-oc-btn" data-view-best-age="' + esc(entry.ageKey) + '">' + IC.trophyBtn + '<span>Xem &amp; Tải Giấy ghi nhận</span></button>'
              + '</section>';
          }).join('') + '</div>'
          : '';
        historySection = officialCards
          + '<section class="iq-card iq-history-card">'
          + '<div class="iq-hist-head">'
          + '<h2 class="iq-section-title"><span class="iq-title-ic is-amber">' + IC.docList + '</span><span>Lịch sử các lần kiểm tra</span></h2>'
          + (state.history.length ? '<span class="iq-hist-count">' + state.history.length + ' lượt đã lưu</span>' : '')
          + '</div>'
          + histBody + '</section>';
      }
    }

    var spCount = ageCfg.quota.spatial.easy + ageCfg.quota.spatial.medium + ageCfg.quota.spatial.hard;
    var lgCount = ageCfg.quota.logical.easy + ageCfg.quota.logical.medium + ageCfg.quota.logical.hard;
    var nmCount = ageCfg.quota.numerical.easy + ageCfg.quota.numerical.medium + ageCfg.quota.numerical.hard;
    var vbCount = ageCfg.quota.verbal.easy + ageCfg.quota.verbal.medium + ageCfg.quota.verbal.hard;
    var pctSp = (spCount * 100 / ageCfg.examSize).toFixed(1);
    var pctLg = (lgCount * 100 / ageCfg.examSize).toFixed(1);
    var pctNm = (nmCount * 100 / ageCfg.examSize).toFixed(1);
    var pctVb = (vbCount * 100 / ageCfg.examSize).toFixed(1);
    var isKids = ageCfg.key === '6-10';
    var tierGridHtml = '<div class="iq-tier-grid" aria-label="Phân bổ độ khó câu hỏi">'
      + '<div class="iq-tier-tile is-easy"><span class="iq-tier-dot" aria-hidden="true"></span><div><b>Cơ bản · 10 câu</b><small>Câu 1–10 · Khởi động</small></div></div>'
      + '<div class="iq-tier-tile is-medium"><span class="iq-tier-dot" aria-hidden="true"></span><div><b>Trung bình · ' + (isKids ? '9' : '15') + ' câu</b><small>' + (isKids ? 'Câu 11–19 · Tổng hợp' : 'Câu 11–25 · Tổng hợp') + '</small></div></div>'
      + '<div class="iq-tier-tile is-hard"><span class="iq-tier-dot" aria-hidden="true"></span><div><b>Nâng cao · ' + (isKids ? '6' : '10') + ' câu</b><small>' + (isKids ? 'Câu 20–25 · Phân hóa' : 'Câu 26–35 · Phân hóa') + '</small></div></div>'
      + '</div>';

    return renderTopBar() + '<main class="iq-main">'
      + '<section class="iq-hero">'
      + '<div class="iq-hero-content">'
      + '<div class="iq-hero-badge">★ BÀI ĐÁNH GIÁ TƯ DUY THEO PHONG CÁCH RAVEN/MENSA</div>'
      + '<h1>Đánh giá tư duy <span class="iq-hero-gold">IQ ước lượng' + IC.sparkle + '</span></h1>'
      + '<p>Bài đánh giá tư duy theo phong cách ma trận Raven, chia đề riêng cho 3 khung độ tuổi (6–10, 11–15 và 16+), tập trung vào suy luận và nhận diện quy luật. Điểm IQ là <b>điểm ước lượng để tham khảo</b>, không thay thế bài trắc nghiệm do chuyên gia tâm lý thực hiện. Kèm Giấy ghi nhận kết quả song ngữ ghi rõ nhóm tuổi.</p>'
      + '<div class="iq-hero-pills">'
      + '<span class="iq-hero-pill">' + IC.trophyPill + '<span>' + ageCfg.examSize + ' câu chuẩn ' + esc(ageCfg.level) + '</span></span>'
      + '<span class="iq-hero-pill">' + IC.clockPill + '<span>' + ageCfg.examMinutes + ' phút · Không trừ điểm sai</span></span>'
      + '<span class="iq-hero-pill">' + IC.chartPill + '<span>Thang IQ ước lượng 100 · 15</span></span>'
      + '<span class="iq-hero-pill">' + IC.certPill + '<span>Giấy ghi nhận song ngữ xác thực QR</span></span>'
      + '</div></div>'
      + '<div class="iq-hero-visual"><img src="/assets/giaodien/iq-hero-3d.webp?v=1" alt="Biểu tượng Đánh giá tư duy" onerror="this.style.display=\'none\'"></div>'
      + '</section>'
      + agePanelHtml
      + '<div class="iq-lobby-grid">'
      + '<section class="iq-card iq-lobby-card"><h2 class="iq-section-title"><span class="iq-title-ic is-blue">' + IC.user + '</span><span>Thông tin thí sinh &amp; Vào thi</span></h2>' + formHtml + '</section>'
      + '<section class="iq-card iq-lobby-card"><h2 class="iq-section-title"><span class="iq-title-ic is-violet">' + IC.layers + '</span><span>Cấu trúc đề (' + ageCfg.examSize + ' câu · ' + esc(ageCfg.shortLabel) + ')</span></h2>'
      + '<div class="iq-struct-bar" aria-hidden="true">'
      + '<i class="is-spatial" style="width:' + pctSp + '%"></i>'
      + '<i class="is-logical" style="width:' + pctLg + '%"></i>'
      + '<i class="is-numerical" style="width:' + pctNm + '%"></i>'
      + '<i class="is-verbal" style="width:' + pctVb + '%"></i>'
      + '</div>'
      + '<div class="iq-structure-list">'
      + '<div class="iq-struct-item is-spatial"><span class="iq-struct-ic">' + IC.cube + '</span><div class="iq-struct-body"><b>1. Hình học &amp; Không gian (Spatial)</b><small>' + (isKids ? 'Ma trận hình 2×2 &amp; 3×3 trực quan, quy luật xoay' : 'Ma trận hình 3×3, phép biến đổi hình, khối 3D') + '</small></div><span class="iq-struct-badge">' + spCount + ' câu</span></div>'
      + '<div class="iq-struct-item is-logical"><span class="iq-struct-ic">' + IC.logic + '</span><div class="iq-struct-body"><b>2. Tư duy Logic &amp; Suy luận (Logical)</b><small>' + (isKids ? 'Xếp thứ tự, cân thăng bằng, giải mã ký hiệu' : 'Tam đoạn luận, suy luận điều kiện, loại trừ') + '</small></div><span class="iq-struct-badge">' + lgCount + ' câu</span></div>'
      + '<div class="iq-struct-item is-numerical"><span class="iq-struct-ic">' + IC.calc + '</span><div class="iq-struct-body"><b>3. Dãy số &amp; Toán tư duy (Numerical)</b><small>' + (isKids ? 'Quy luật số tăng tiến, bảng &amp; tam giác số cơ bản' : 'Chuỗi số kép, ma trận số, toán tử ẩn') + '</small></div><span class="iq-struct-badge">' + nmCount + ' câu</span></div>'
      + '<div class="iq-struct-item is-verbal"><span class="iq-struct-ic">' + IC.chat + '</span><div class="iq-struct-body"><b>4. Ngôn ngữ &amp; Trừu tượng (Verbal)</b><small>' + (isKids ? 'Tương quan khái niệm quen thuộc, phân nhóm trực quan' : 'Tương quan học thuật, phân loại bản chất, tập hợp') + '</small></div><span class="iq-struct-badge">' + vbCount + ' câu</span></div>'
      + '</div>'
      + tierGridHtml
      + '<div class="iq-struct-note">' + IC.infoCircle + '<span>Mỗi lượt thi sử dụng bộ đề riêng cho nhóm <b>' + esc(ageCfg.label.toLowerCase()) + '</b> (' + esc(ageCfg.standard) + '), độ khó tăng dần và không trùng lặp câu hỏi.</span></div>'
      + '</section></div>'
      + historySection
      + '</main>';
  }

  function formatInlineTokens(text) {
    var s = esc(text);
    s = s.replace(/\[\s*(\d(?:\s+\d)+)\s*\]/g, '<span class="iq-code-pill">$1</span>');
    s = s.replace(/\[([^\[\]]{2,60})\]/g, '<span class="iq-set-chip">$1</span>');
    return s;
  }

  function renderOptionLabel(text) {
    var str = String(text || '');
    var parts = str.split(' → ');
    if (parts.length === 2) {
      return '<span class="iq-pair-opt"><span>' + esc(parts[0]) + '</span><span class="iq-pair-sep" aria-hidden="true">→</span><span>' + esc(parts[1]) + '</span></span>';
    }
    return esc(str);
  }

  function renderQuestionPrompt(q, compact) {
    var raw = String((q && q.questionText) || '');
    var lines = raw.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    var bodyHtml = '';

    if (lines.length === 3) {
      var m1 = lines[1].match(/^(.+?)\s*→\s*(.+)$/);
      var m2 = lines[2].match(/^(.+?)\s*→\s*\?$/);
      if (m1 && m2) {
        bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(lines[0]) + '</div>'
          + '<div class="iq-analogy-stage">'
          + '<div class="iq-an-card"><span class="iq-an-term">' + esc(m1[1].trim()) + '</span><span class="iq-an-arrow" aria-hidden="true">→</span><span class="iq-an-term">' + esc(m1[2].trim()) + '</span></div>'
          + '<span class="iq-an-like">tương tự như</span>'
          + '<div class="iq-an-card is-target"><span class="iq-an-term">' + esc(m2[1].trim()) + '</span><span class="iq-an-arrow" aria-hidden="true">→</span><span class="iq-an-blank">?</span></div>'
          + '</div>';
      }
    }

    if (!bodyHtml && lines.length === 2) {
      var mp = lines[1].match(/^(.+?)\s*→\s*(.+)$/);
      if (mp) {
        bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(lines[0]) + '</div>'
          + '<div class="iq-analogy-stage">'
          + '<div class="iq-an-card"><span class="iq-an-term">' + esc(mp[1].trim()) + '</span><span class="iq-an-arrow" aria-hidden="true">→</span><span class="iq-an-term">' + esc(mp[2].trim()) + '</span></div>'
          + '</div>';
      }
    }

    if (!bodyHtml && lines.length >= 3) {
      var eqLines = lines.slice(1, -1);
      var lastLine = lines[lines.length - 1];
      if (eqLines.every(function (l) { return l.indexOf('=') !== -1; }) && lastLine.indexOf('?') !== -1) {
        bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(lines[0]) + '</div>'
          + '<div class="iq-eq-grid">' + eqLines.map(function (l) { return '<div class="iq-eq-chip">' + esc(l) + '</div>'; }).join('') + '</div>'
          + '<div class="iq-q-ask">' + formatInlineTokens(lastLine) + '</div>';
      }
    }

    if (!bodyHtml && lines.length === 2 && lines[1].indexOf(' | ') !== -1 && /Thẻ\s+\d+\s*:\s*\[[^\]]+\]/.test(lines[1])) {
      var cards = lines[1].split(' | ').map(function (part) {
        var mc = part.trim().match(/^(Thẻ\s+\d+)\s*:\s*\[([^\]]+)\]$/);
        if (!mc) return '<div class="iq-mini-card"><b>' + esc(part.trim()) + '</b></div>';
        return '<div class="iq-mini-card"><small>' + esc(mc[1]) + '</small><b>' + esc(mc[2]) + '</b></div>';
      }).join('');
      bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(lines[0]) + '</div><div class="iq-card-row">' + cards + '</div>';
    }

    if (!bodyHtml && lines.length >= 2) {
      var rest = lines.slice(1);
      var askLine = '';
      if (rest.length >= 2) {
        var tail = rest[rest.length - 1];
        if (!/^-\s/.test(tail) && !/^\d+\)\s/.test(tail) && !/^\(\d+\)\s/.test(tail)) {
          askLine = rest.pop();
        }
      }
      var listHtml = '<ul class="iq-clue-list">' + rest.map(function (line) {
        var mn = line.match(/^(?:\((\d+)\)|(\d+)\))\s+(.*)$/);
        if (mn) {
          return '<li class="iq-clue-item is-num"><span class="iq-clue-idx">' + esc(mn[1] || mn[2]) + '</span><span>' + formatInlineTokens(mn[3]) + '</span></li>';
        }
        var mb = line.match(/^-\s+(.*)$/);
        return '<li class="iq-clue-item"><span class="iq-clue-dot" aria-hidden="true"></span><span>' + formatInlineTokens(mb ? mb[1] : line) + '</span></li>';
      }).join('') + '</ul>';
      bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(lines[0]) + '</div>'
        + listHtml
        + (askLine ? '<div class="iq-q-ask">' + formatInlineTokens(askLine) + '</div>' : '');
    }

    if (!bodyHtml && lines.length === 1) {
      var ms = lines[0].match(/^(.+?):\s*((?:-?\d+\s*,\s*){3,}\?)$/);
      if (ms) {
        var tiles = ms[2].split(',').map(function (tok) {
          var t = tok.trim();
          return '<span class="iq-seq-tile' + (t === '?' ? ' is-blank' : '') + '">' + esc(t) + '</span>';
        }).join('');
        bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(ms[1] + ':') + '</div><div class="iq-seq-strip">' + tiles + '</div>';
      }
    }

    if (!bodyHtml) {
      bodyHtml = '<div class="iq-q-lead">' + formatInlineTokens(raw) + '</div>';
    }

    return '<div class="iq-q-prompt' + (compact ? ' is-compact' : '') + '">'
      + (!compact ? '<div class="iq-q-eyebrow">Đề bài</div>' : '')
      + bodyHtml
      + '</div>';
  }

  function renderExam() {
    if (state.examLoading) {
      return '<div class="iq-exam-top"><div class="iq-exam-top-in">'
        + '<div class="iq-exam-title"><span class="iq-exam-brand-ic">' + IC.bulb + '</span><b><span class="iq-exam-title-prefix">Đánh giá tư duy · </span>' + esc(state.guestName) + '</b></div>'
        + '<div class="iq-exam-top-right">'
        + '<button type="button" class="iq-btn iq-btn-outline" id="iqCancelLoadExamBtn" style="min-height:36px;padding:6px 12px">Quay lại</button>'
        + '</div></div></div>'
        + '<main class="iq-main iq-exam-main"><div class="iq-card iq-boot">'
        + '<div class="iq-spinner"></div>'
        + '<p class="iq-boot-title">Đang chuẩn bị phòng thi &amp; Đề thi…</p>'
        + '<p class="iq-boot-sub">Vui lòng giữ ổn định kết nối và không thoát chế độ toàn màn hình.</p>'
        + '</div></main>';
    }
    if (state.examLoadError || !state.exam.length) {
      return renderTopBar() + '<main class="iq-main"><div class="iq-card">'
        + '<h2 class="iq-section-title">Chưa thể mở phòng thi</h2>'
        + '<div class="iq-notice" style="margin-bottom:14px"><span>⚠️</span><div>' + esc(state.examLoadError || 'Vui lòng kiểm tra kết nối mạng và thử lại.') + '</div></div>'
        + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
        + '<button type="button" class="iq-btn iq-btn-primary" id="iqRetryStartExamBtn">↻ Thử mở lại phòng thi</button>'
        + '<button type="button" class="iq-btn iq-btn-outline" id="iqCancelLoadExamBtn">Quay lại màn chính</button>'
        + '</div></div></main>';
    }
    var q = state.exam[state.curIdx];
    var rem = remainingSeconds();
    var answeredCount = Object.keys(state.answers).filter(function (k) { return !!state.answers[k]; }).length;
    var flaggedCount = Object.keys(state.flags).filter(function (k) { return !!state.flags[k]; }).length;
    var diffLabels = { easy: 'Cơ bản', medium: 'Trung bình', hard: 'Nâng cao' };
    var catMeta = Eng.CATEGORY_META[q.category] || { shortVi: q.category };
    var hasSvgOpts = q.options.some(function (o) { return !!o.svg; });
    var gridCls = hasSvgOpts
      ? (q.options.length <= 4 ? 'svg-opts-4' : 'svg-opts-6')
      : 'text-opts';
    var isSplitSvg = !!(q.svgIllustration && (q.svgIllustration.indexOf('iq-svg-matrix') !== -1 || q.svgIllustration.indexOf('iq-svg-net') !== -1));
    var isStripSvg = !!(q.svgIllustration && q.svgIllustration.indexOf('iq-svg-strip') !== -1);
    var optsGridCls = gridCls + (isStripSvg && hasSvgOpts && q.options.length > 4 ? ' is-strip-6' : '');

    var optsHtml = '<div class="iq-ans-label"><span>Chọn đáp án đúng nhất</span></div>'
      + '<div class="iq-options-grid ' + optsGridCls + '">'
      + q.options.map(function (opt) {
        var sel = state.answers[q.id] === opt.key;
        return '<button type="button" class="iq-opt-btn' + (opt.svg ? ' has-svg' : '') + (sel ? ' selected' : '') + '" data-opt="' + esc(opt.key) + '">'
          + '<span class="iq-opt-key">' + esc(opt.key) + '</span>'
          + (opt.svg ? '<div class="iq-opt-svg">' + opt.svg + '</div>' : '')
          + (opt.text ? '<span class="iq-opt-label">' + renderOptionLabel(opt.text) + '</span>' : '')
          + '</button>';
      }).join('')
      + '</div>';

    var examBodyContent = isSplitSvg
      ? '<div class="iq-q-split"><div class="iq-split-fig"><div class="iq-svg-wrap">' + q.svgIllustration + '</div></div><div class="iq-split-opts">' + optsHtml + '</div></div>'
      : (q.svgIllustration ? '<div class="iq-svg-wrap">' + q.svgIllustration + '</div>' : '') + optsHtml;

    var activeCfg = state.activeAgeConfig || getSelectedAgeCfg();
    var totalExamQ = state.exam.length || activeCfg.examSize;
    var tiersList = (activeCfg.key === '6-10' || totalExamQ === 25)
      ? [
          { label: 'Phần 1: Cơ bản (1–10)', start: 0, end: 10 },
          { label: 'Phần 2: Trung bình (11–19)', start: 10, end: 19 },
          { label: 'Phần 3: Nâng cao (20–25)', start: 19, end: 25 }
        ]
      : [
          { label: 'Phần 1: Cơ bản (1–10)', start: 0, end: 10 },
          { label: 'Phần 2: Trung bình (11–25)', start: 10, end: 25 },
          { label: 'Phần 3: Nâng cao (26–35)', start: 25, end: 35 }
        ];
    var palHtml = '';
    tiersList.forEach(function (grp) {
      palHtml += '<div class="iq-tier-label">' + grp.label + '</div><div class="iq-palette-grid">';
      for (var i = grp.start; i < grp.end && i < state.exam.length; i++) {
        var item = state.exam[i];
        var cls = 'iq-pal-btn';
        if (i === state.curIdx) cls += ' current';
        else if (state.answers[item.id]) cls += ' answered';
        if (state.flags[item.id]) cls += ' flagged';
        palHtml += '<button type="button" class="' + cls + '" data-jump="' + i + '">' + (i + 1) + '</button>';
      }
      palHtml += '</div>';
    });

    var progressPct = totalExamQ ? Math.round((answeredCount / totalExamQ) * 100) : 0;
    return '<div class="iq-exam-top"><div class="iq-exam-top-in">'
      + '<div class="iq-exam-title"><span class="iq-exam-brand-ic">' + IC.bulb + '</span><b><span class="iq-exam-title-prefix">Kiểm tra IQ (' + esc(activeCfg.shortLabel) + ') · </span>' + esc(state.guestName) + '</b></div>'
      + '<div class="iq-exam-top-right">'
      + '<button type="button" class="iq-btn iq-btn-outline iq-fs-btn" id="iqFsBtn" title="Bật chế độ toàn màn hình"' + ((fsExitedOrBlocked && !isFullscreen()) ? '' : ' style="display:none"') + '>⛶ Toàn màn hình</button>'
      + '<span id="iqTimerBox" class="iq-timer' + (rem <= 60 ? ' danger' : rem <= 300 ? ' warn' : '') + '">⏱ ' + formatMMSS(rem) + '</span>'
      + '<button type="button" class="iq-btn iq-btn-soft iq-mobile-pal-btn" style="min-height:36px;padding:6px 12px" id="iqTogglePal"><span class="iq-pal-btn-long">Bảng câu </span>(' + answeredCount + '/' + totalExamQ + ')</button>'
      + '<button type="button" class="iq-btn iq-btn-gold" style="min-height:36px;padding:6px 14px" id="iqSubmitTop">Nộp bài</button>'
      + '</div></div><div class="iq-exam-progress" aria-hidden="true"><i style="width:' + progressPct + '%"></i></div></div>'
      + '<main class="iq-main iq-exam-main"><div class="iq-exam-layout">'
      + '<section class="iq-card iq-exam-qcard">'
      + '<div class="iq-q-header"><div class="iq-q-meta">'
      + '<span class="iq-badge iq-badge-num">Câu ' + (state.curIdx + 1) + ' / ' + state.exam.length + '</span>'
      + '<span class="iq-badge iq-badge-cat is-' + esc(q.category) + '">' + esc(catMeta.shortVi) + '</span>'
      + '<span class="iq-badge iq-badge-diff ' + esc(q.difficulty) + '">' + esc(diffLabels[q.difficulty] || '') + '</span>'
      + '</div>'
      + '<button type="button" class="iq-flag-btn' + (state.flags[q.id] ? ' active' : '') + '" id="iqFlagBtn">'
      + (state.flags[q.id] ? '🚩 Đã đánh dấu xem lại' : '🏳 Đánh dấu xem lại') + '</button></div>'
      + '<div class="iq-q-body' + (isSplitSvg ? ' is-split' : '') + '">'
      + renderQuestionPrompt(q, false)
      + examBodyContent
      + '</div>'
      + '<div class="iq-q-nav">'
      + '<button type="button" class="iq-btn iq-btn-outline" id="iqPrevBtn"' + (state.curIdx === 0 ? ' disabled' : '') + '>← Câu trước</button>'
      + (state.curIdx < state.exam.length - 1
        ? '<button type="button" class="iq-btn iq-btn-primary" id="iqNextBtn">Câu tiếp theo →</button>'
        : '<button type="button" class="iq-btn iq-btn-gold" id="iqFinishBtn">✓ Hoàn thành &amp; Nộp bài</button>')
      + '</div></section>'
      + (state.mobilePalOpen ? '<div class="iq-pal-backdrop" id="iqPalBackdrop"></div>' : '')
      + '<aside class="iq-card iq-palette-card' + (state.mobilePalOpen ? ' mobile-open' : '') + '" id="iqPalCard">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'
      + '<h3 class="iq-section-title" style="margin:0;font-size:16.5px"><span class="iq-title-ic is-teal is-sm">' + IC.gridNav + '</span><span>Điều hướng ' + totalExamQ + ' câu</span></h3>'
      + (state.mobilePalOpen ? '<button type="button" id="iqClosePal" style="border:0;background:#eff6ff;border-radius:8px;padding:4px 9px;font-weight:700">✕</button>' : '')
      + '</div>'
      + '<div class="iq-palette-stats"><span>Đã trả lời: <b>' + answeredCount + '/' + totalExamQ + '</b></span><span>Đánh dấu: <b>' + flaggedCount + '</b></span></div>'
      + '<div class="iq-pal-scroll">' + palHtml + '</div>'
      + '<div class="iq-pal-footer">'
      + '<div class="iq-palette-legend">'
      + '<span class="iq-legend-dot"><i style="background:#1D56C8;border-color:#1D56C8"></i>Đang xem</span>'
      + '<span class="iq-legend-dot"><i style="background:#DCFCE7;border-color:#34D399"></i>Đã làm</span>'
      + '<span class="iq-legend-dot"><i style="background:#FEF3C7;border-color:#F59E0B"></i>Đánh dấu</span>'
      + '</div>'
      + '<button type="button" class="iq-btn iq-btn-gold" style="width:100%" id="iqSubmitSide">Nộp bài ngay</button>'
      + '</div></aside></div></main>';
  }

  function renderResult() {
    if (state.grading) {
      return renderTopBar() + '<main class="iq-main"><div class="iq-card iq-boot">'
        + '<div class="iq-spinner"></div>'
        + '<p class="iq-boot-title">Đang phân tích bài làm &amp; quy đổi điểm IQ ước lượng…</p>'
        + '<p class="iq-boot-sub">Quá trình đối chiếu phân phối chuẩn (Mean 100 · SD 15) chỉ mất vài giây.</p>'
        + '</div></main>';
    }
    var activeCfg = state.activeAgeConfig || getSelectedAgeCfg();
    var totalQCount = (state.exam && state.exam.length) || activeCfg.examSize;
    if (!state.result || state.gradeError) {
      return renderTopBar() + '<main class="iq-main"><div class="iq-card">'
        + '<h2 class="iq-section-title">Chưa thể hoàn tất phân tích kết quả</h2>'
        + '<div class="iq-notice" style="margin-bottom:14px"><span>⚠️</span><div>' + esc(state.gradeError || 'Kết nối bị gián đoạn khi gửi bài làm.') + ' Đáp án ' + totalQCount + ' câu của bạn vẫn được giữ nguyên.</div></div>'
        + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
        + '<button type="button" class="iq-btn iq-btn-primary" id="iqRetryGradeBtn">↻ Gửi lại bài làm</button>'
        + '<button type="button" class="iq-btn iq-btn-outline" id="iqBackLobbyBtn">Quay lại màn chính</button>'
        + '</div></div></main>';
    }
    var r = state.result;
    var resAgeCfg = Eng.getAgeGroupConfig(r.nhomTuoi || activeCfg.key);
    var resTotalQ = r.tongCau || resAgeCfg.examSize;
    var c = state.activeCert;
    var attemptCert = state.lastAttemptCert || c;
    var meta = state.resultMeta || { isValidAttempt: true, isCertEligible: !!c, beatsBest: true, prevBest: null, answeredCount: r.soDung };
    var logged = isLoggedIn();
    var hoTenDisp = (attemptCert && attemptCert.hoTen) || (c && c.hoTen) || state.guestName || (state.tk && state.tk.tenHs) || 'Thí sinh';
    var policyBanner = '';
    if (!meta.isValidAttempt) {
      policyBanner = '<div class="iq-notice"><span>⚠️</span><div>Bài thi chưa đủ dữ liệu đánh giá (cần trả lời tối thiểu <b>' + resAgeCfg.minAnswered + '/' + resTotalQ + ' câu</b> và làm bài ít nhất <b>' + resAgeCfg.minSeconds + ' giây</b>). Hệ thống <b>không lưu lịch sử</b> và không cấp giấy ghi nhận cho lượt thi này'
        + (logged && meta.prevBest ? ' — Giấy ghi nhận nhóm ' + esc(resAgeCfg.shortLabel) + ' của bạn vẫn được giữ nguyên (<b>IQ ' + esc(meta.prevBest.diemIQ >= 145 ? '145+' : meta.prevBest.diemIQ) + '</b>).' : '.')
        + '</div></div>';
    } else if (!meta.isCertEligible) {
      policyBanner = '<div class="iq-notice"><span>ℹ️</span><div>Kết quả chỉ số <b>IQ ' + esc(r.iqDisplay) + '</b> chưa đạt ngưỡng cấp Giấy ghi nhận (yêu cầu <b>IQ ≥ 90</b>).'
        + (logged && meta.prevBest ? ' Giấy ghi nhận cao nhất nhóm ' + esc(resAgeCfg.shortLabel) + ' của bạn vẫn được giữ nguyên tại <b>IQ ' + esc(meta.prevBest.diemIQ >= 145 ? '145+' : meta.prevBest.diemIQ) + '</b>.' : ' Hãy rèn luyện thêm để chinh phục Giấy ghi nhận ở lần thi tới!')
        + '</div></div>';
    } else if (logged && meta.beatsBest && meta.prevBest) {
      policyBanner = '<div class="iq-notice ok"><span>🎉</span><div><b>Kỷ lục cá nhân mới (' + esc(resAgeCfg.shortLabel) + ')!</b> Giấy ghi nhận nhóm tuổi này vừa được nâng cấp từ <b>IQ ' + esc(meta.prevBest.diemIQ >= 145 ? '145+' : meta.prevBest.diemIQ) + '</b> lên <b>IQ ' + esc(r.iqDisplay) + '</b>.</div></div>';
    } else if (logged && !meta.beatsBest && meta.prevBest) {
      policyBanner = '<div class="iq-notice info"><span>ℹ️</span><div>Lượt thi này đã được lưu vào nhật ký tiến bộ. Giấy ghi nhận nhóm ' + esc(resAgeCfg.shortLabel) + ' tiếp tục giữ mức cao nhất là <b>IQ ' + esc(meta.prevBest.diemIQ >= 145 ? '145+' : meta.prevBest.diemIQ) + '</b>.</div></div>';
    }

    var saveBanner = !meta.isValidAttempt
      ? ''
      : (!logged
        ? (state.saveStatus === 'saved'
          ? '<div class="iq-notice ok"><span>✅</span><div>Chế độ Khách: ' + (c
            ? 'Giấy ghi nhận đã được lưu và kích hoạt mã QR xác thực (Mã: <b>' + esc(attemptCert.maChungNhan) + '</b>). Hãy tải bản ảnh hoặc lưu PDF để lưu giữ thuận tiện!'
            : 'Kết quả lượt thi đã được ghi nhận trên hệ thống. Đăng nhập tài khoản để theo dõi lịch sử tiến bộ qua nhiều lần thi.') + '</div></div>'
          : '<div class="iq-notice"><span>ℹ️</span><div>Bạn đang thi ở chế độ Khách.' + (c ? ' Hãy tải ảnh hoặc in Giấy ghi nhận ngay bên dưới!' : '') + '</div></div>')
        : (state.saveStatus === 'saving'
          ? '<div class="iq-notice info"><span>⏳</span><div>Đang cập nhật kết quả vào hồ sơ thí sinh…</div></div>'
          : state.saveStatus === 'saved'
            ? '<div class="iq-notice ok"><span>✅</span><div>Đã lưu kết quả lượt thi vào tài khoản' + (attemptCert && meta.isCertEligible ? ' (Mã lượt thi: <b>' + esc(attemptCert.maChungNhan) + '</b>)' : '') + '.</div></div>'
            : state.saveStatus === 'error'
              ? '<div class="iq-notice"><span>⚠️</span><div>' + esc(state.saveError) + '</div></div>'
              : ''));
    var guestBanner = policyBanner + saveBanner;

    var domainBars = ['spatial', 'logical', 'numerical', 'verbal'].map(function (k) {
      var b = r.chiTiet[k] || { correct: 0, total: 0, percent: 0 };
      var meta = Eng.CATEGORY_META[k];
      return '<div class="iq-bar-row">'
        + '<div class="iq-bar-head"><span class="iq-bar-label"><i class="iq-bar-dot is-' + k + '" aria-hidden="true"></i><span>' + esc(meta.vi) + '</span></span><span>' + b.correct + '/' + b.total + ' câu (' + b.percent + '%)</span></div>'
        + '<div class="iq-bar-track"><div class="iq-bar-fill is-' + k + '" style="width:' + b.percent + '%"></div></div></div>';
    }).join('');

    var reviewHtml = '';
    if (state.showReview) {
      reviewHtml = '<section class="iq-card" style="margin-top:20px">'
        + '<h2 class="iq-section-title"><span class="iq-title-ic is-emerald">' + IC.bookOpen + '</span><span>Lời giải chi tiết ' + resTotalQ + ' câu hỏi</span></h2>'
        + '<div class="iq-review-list">'
        + state.exam.map(function (q, idx) {
          var ua = state.answers[q.id] || '';
          var ca = q.shuffledCorrectKey || q.correctAnswer;
          var ok = ua === ca;
          return '<div class="iq-review-item ' + (ok ? 'ok' : 'bad') + '">'
            + '<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap">'
            + '<b>Câu ' + (idx + 1) + ' (' + esc((Eng.CATEGORY_META[q.category] || {}).shortVi || q.category) + ')</b>'
            + '<span style="font-weight:800;color:' + (ok ? 'var(--iq-green)' : 'var(--iq-red)') + '">'
            + (ok ? '✓ Chính xác (' + ca + ')' : (ua ? '✕ Bạn chọn ' + ua + ' · Đáp án đúng: ' + ca : '○ Bỏ trống · Đáp án đúng: ' + ca))
            + '</span></div>'
            + renderQuestionPrompt(q, true)
            + (q.svgIllustration ? '<div class="iq-svg-wrap" style="margin:8px 0">' + q.svgIllustration + '</div>' : '')
            + '<div class="iq-review-exp"><b>Giải thích:</b> ' + esc(q.explanation) + '</div>'
            + '</div>';
        }).join('')
        + '</div></section>';
    }

    return renderTopBar() + '<main class="iq-main">'
      + guestBanner
      + '<section class="iq-result-hero">'
      + '<div class="iq-score-circle"><small>IQ SCORE</small><b>' + esc(r.iqDisplay) + '</b><span>' + esc(r.phanTramVuot) + '</span></div>'
      + '<div class="iq-result-meta">'
      + '<h2>' + esc(r.xepLoaiVi) + '</h2>'
      + '<div class="iq-result-en">' + esc(r.xepLoaiEn) + ' · Điểm ước lượng tham khảo (thang 100 · 15)</div>'
      + '<p class="iq-result-comment">' + esc(r.nhanXet) + '</p>'
      + '<div class="iq-result-pills">'
      + '<span class="iq-res-pill">Thí sinh: <b>' + esc(hoTenDisp) + '</b></span>'
      + '<span class="iq-res-pill">Nhóm tuổi: <b>' + esc(resAgeCfg.shortLabel) + '</b></span>'
      + '<span class="iq-res-pill">Đúng: <b>' + r.soDung + '/' + r.tongCau + ' câu</b></span>'
      + '<span class="iq-res-pill">Thời gian: <b>' + esc(formatMMSS(r.thoiGianGiay)) + '</b></span>'
      + '</div>'
      + '<div class="iq-result-actions">'
      + (c ? '<button type="button" class="iq-btn iq-btn-gold" id="iqOpenCertBtn">' + IC.trophyBtn + '<span>' + (meta.beatsBest || !logged ? 'Xem &amp; Tải Giấy ghi nhận' : 'Xem Giấy ghi nhận (IQ ' + esc(c.iqDisplay) + ')') + '</span></button>' : '')
      + (meta.isValidAttempt ? '<button type="button" class="iq-btn iq-btn-soft" id="iqToggleReviewBtn">' + IC.bookOpen + '<span>' + (state.showReview ? 'Ẩn lời giải chi tiết' : 'Xem lời giải ' + resTotalQ + ' câu') + '</span></button>' : '')
      + '<button type="button" class="iq-btn iq-btn-outline" id="iqBackLobbyBtn">↻ Quay lại màn chính</button>'
      + '</div></div></section>'
      + '<section class="iq-card iq-domain-grid">'
      + '<div><h2 class="iq-section-title"><span class="iq-title-ic is-violet">' + IC.chartColor + '</span><span>Phân tích năng lực 4 nhóm tư duy</span></h2><div class="iq-bars">' + domainBars + '</div></div>'
      + '<div class="iq-radar-box">' + renderRadarSvg(r.chiTiet) + '</div>'
      + '</section>'
      + reviewHtml
      + '</main>';
  }

  function renderCertStage(cert, backLabel, backId) {
    var svg = Cert.renderSvg(cert);
    var backIcon = (backId === 'iqGoStartFromVerify') ? IC.playGold : IC.arrowLeft;
    var backTextHtml = (backLabel && backLabel.indexOf('Quay lại ') === 0)
      ? 'Quay lại<span class="iq-back-long"> ' + esc(backLabel.slice(9)) + '</span>'
      : (backLabel === 'Làm bài kiểm tra IQ mới'
        ? 'Làm bài<span class="iq-back-long"> kiểm tra IQ</span> mới'
        : esc(backLabel));

    return renderTopBar() + '<main class="iq-main"><div class="iq-cert-stage">'
      + '<div class="iq-cert-toolbar">'
      + '<button type="button" class="iq-btn iq-btn-outline iq-cert-back-btn" id="' + backId + '">' + backIcon + '<span>' + backTextHtml + '</span></button>'
      + '<div class="iq-cert-actions">'
      + '<button type="button" class="iq-btn iq-btn-gold iq-cert-act-btn" id="iqDownloadPngBtn" title="Tải bản ảnh Giấy ghi nhận" aria-label="Tải bản ảnh Giấy ghi nhận">' + IC.download + '<span>Tải bản ảnh Giấy ghi nhận</span></button>'
      + '<button type="button" class="iq-btn iq-btn-primary iq-cert-act-btn" id="iqPrintCertBtn" title="In hoặc lưu bản PDF" aria-label="In hoặc lưu bản PDF">' + IC.printer + '<span>In hoặc lưu bản PDF</span></button>'
      + '<button type="button" class="iq-btn iq-btn-soft iq-cert-act-btn" id="iqShareCertBtn" title="Chia sẻ kết quả" aria-label="Chia sẻ kết quả">' + IC.share + '<span>Chia sẻ kết quả</span></button>'
      + '</div></div>'
      + (cert.isGuest ? '<div class="iq-notice' + (cert.daLuu !== false ? ' info' : '') + '"><span>ℹ️</span><div>Chế độ Khách: ' + (cert.daLuu !== false && cert.maChungNhan && cert.maChungNhan !== 'IQ-GUEST' ? 'Giấy ghi nhận mang mã <b>' + esc(cert.maChungNhan) + '</b> đã được lưu trên hệ thống và kích hoạt mã QR xác thực — bạn có thể tải bản ảnh hoặc lưu PDF để giữ thuận tiện.' : 'Hãy tải bản ảnh hoặc lưu PDF ngay để lưu giữ.') + '</div></div>' : '')
      + '<div class="iq-cert-frame" id="iqCertFrame">' + svg + '</div>'
      + '<div class="iq-cert-mobile-tip">💡 Xoay ngang điện thoại hoặc tải ảnh để xem rõ hơn.</div>'
      + '<div class="iq-cert-disclaimer">'
      + '<p>This result record gives an estimated score for reference only. It does not replace an assessment administered by a licensed psychologist and is valid only on Gochoctap.vn</p>'
      + '<p>Giấy ghi nhận này cho điểm ước lượng, chỉ có giá trị tham khảo, không thay thế bài trắc nghiệm do chuyên gia tâm lý thực hiện và chỉ sử dụng tại Gochoctap.vn</p>'
      + '</div>'
      + '</div></main>';
  }

  function renderVerify() {
    if (state.verifyLoading) {
      return renderTopBar() + '<main class="iq-main"><div class="iq-card" style="text-align:center;padding:40px">'
        + '<div class="iq-spinner" style="margin:0 auto 14px"></div>'
        + '<p class="iq-boot-title">Đang xác thực thông tin Giấy ghi nhận…</p>'
        + '<p class="iq-boot-sub">Vui lòng chờ trong giây lát.</p></div></main>';
    }
    if (state.verifyError || !state.verifyCert) {
      return renderTopBar() + '<main class="iq-main"><div class="iq-card" style="text-align:center;padding:36px">'
        + '<div style="font-size:46px;margin-bottom:8px">🔍</div>'
        + '<h2 class="iq-section-title" style="justify-content:center">Không tìm thấy giấy ghi nhận</h2>'
        + '<p style="color:var(--iq-muted);max-width:520px;margin:0 auto 18px">' + esc(state.verifyError || 'Mã giấy ghi nhận không hợp lệ hoặc chưa được đồng bộ.') + '</p>'
        + '<button type="button" class="iq-btn iq-btn-primary" id="iqGoStartFromVerify">Làm bài kiểm tra IQ ngay</button>'
        + '</div></main>';
    }
    return renderCertStage(state.verifyCert, 'Làm bài kiểm tra IQ mới', 'iqGoStartFromVerify');
  }

  /* -------------------- Master Render & Event Wiring -------------------- */
  function render() {
    var html;
    if (state.view === 'exam') html = renderExam();
    else if (state.view === 'result') html = renderResult();
    else if (state.view === 'cert') html = renderCertStage(state.activeCert, state.result ? 'Quay lại phân tích điểm' : 'Quay lại danh sách lịch sử', 'iqCertBackBtn');
    else if (state.view === 'verify') html = renderVerify();
    else html = renderLobby();
    syncExamBodyLock();
    rootEl.innerHTML = IC.bgWaves + html;
    syncFsButton();

    wireEvents();
  }

  function wireEvents() {
    var authBtn = document.getElementById('iqTopAuth');
    if (authBtn) authBtn.onclick = function () { openAuthModal(); };

    if (state.view === 'lobby') {
      rootEl.querySelectorAll('[data-age-pick]').forEach(function (card) {
        card.onclick = function () {
          var nextAg = saveAgeGroup(card.getAttribute('data-age-pick'));
          if (state.ageGroup !== nextAg) {
            state.ageGroup = nextAg;
            render();
          }
        };
      });

      var inlineLogin = document.getElementById('iqInlineLogin');
      if (inlineLogin) inlineLogin.onclick = function () { openAuthModal('login'); };

      var authOrgInput = document.getElementById('iqAuthOrg');
      if (authOrgInput) {
        authOrgInput.addEventListener('input', function () {
          state.authOrg = authOrgInput.value;
          state.authOrgEdited = true;
        });
      }

      var startBtn = document.getElementById('iqStartBtn');
      if (startBtn) startBtn.onclick = function () {
        var orgEl = document.getElementById('iqAuthOrg');
        state.authOrg = orgEl ? orgEl.value.trim() : '';
        state.authOrgEdited = false;
        startExam(state.tk.tenHs || 'Học sinh', state.authOrg);
      };

      var guestForm = document.getElementById('iqGuestForm');
      if (guestForm) {
        var nameInput = document.getElementById('iqGuestName');
        var orgInput = document.getElementById('iqGuestOrg');
        nameInput.addEventListener('blur', function () {
          nameInput.value = Eng.chuanHoaHoTen(nameInput.value);
        });
        guestForm.onsubmit = function (e) {
          e.preventDefault();
          var errEl = document.getElementById('iqGuestErr');
          var formatted = Eng.chuanHoaHoTen(nameInput.value);
          nameInput.value = formatted;
          if (!formatted || formatted.length < 2) {
            errEl.textContent = 'Vui lòng nhập đầy đủ Họ và tên để in lên Giấy ghi nhận';
            nameInput.focus();
            return;
          }
          startExam(formatted, orgInput ? orgInput.value.trim() : '');
        };
      }

      rootEl.querySelectorAll('[data-view-best-age]').forEach(function (btn) {
        btn.onclick = function () {
          var agRaw = btn.getAttribute('data-view-best-age');
          var agFilter = agRaw === 'legacy' ? '' : agRaw;
          var best = getBestCertRecord(state.history, agFilter);
          if (!best) return;
          state.activeCert = recordToCertObj(best);
          state.view = 'cert';
          render();
          window.scrollTo(0, 0);
        };
      });
      var toggleHistBtn = document.getElementById('iqToggleHistBtn');
      if (toggleHistBtn) toggleHistBtn.onclick = function () {
        state.historyExpanded = !state.historyExpanded;
        render();
      };
      rootEl.querySelectorAll('[data-view-cert]').forEach(function (btn) {
        btn.onclick = function () { viewHistoryCert(Number(btn.dataset.viewCert)); };
      });
    }

    if (state.view === 'exam') {
      var retryStartBtn = document.getElementById('iqRetryStartExamBtn');
      if (retryStartBtn) retryStartBtn.onclick = function () { startExam(state.guestName, state.guestOrg); };
      var cancelLoadBtn = document.getElementById('iqCancelLoadExamBtn');
      if (cancelLoadBtn) cancelLoadBtn.onclick = function () {
        exitExamFullscreen();
        clearInterval(state.timerId);
        window.removeEventListener('beforeunload', onBeforeUnload);
        state.examLoading = false;
        state.examLoadError = '';
        state.exam = [];
        state.sessionId = '';
        state.view = 'lobby';
        render();
      };
      var q = state.exam[state.curIdx];
      if (!q) return;
      rootEl.querySelectorAll('[data-opt]').forEach(function (btn) {
        btn.onclick = function () {
          state.answers[q.id] = btn.dataset.opt;
          render();
        };
      });
      rootEl.querySelectorAll('[data-jump]').forEach(function (btn) {
        btn.onclick = function () {
          state.curIdx = Number(btn.dataset.jump);
          state.mobilePalOpen = false;
          render();
          window.scrollTo(0, 0);
        };
      });
      var flagBtn = document.getElementById('iqFlagBtn');
      if (flagBtn) flagBtn.onclick = function () {
        if (state.flags[q.id]) delete state.flags[q.id]; else state.flags[q.id] = true;
        render();
      };
      var prevBtn = document.getElementById('iqPrevBtn');
      if (prevBtn) prevBtn.onclick = function () {
        if (state.curIdx > 0) { state.curIdx--; render(); window.scrollTo(0, 0); }
      };
      var nextBtn = document.getElementById('iqNextBtn');
      if (nextBtn) nextBtn.onclick = function () {
        if (state.curIdx < state.exam.length - 1) { state.curIdx++; render(); window.scrollTo(0, 0); }
      };
      var finishBtn = document.getElementById('iqFinishBtn');
      if (finishBtn) finishBtn.onclick = trySubmitExam;
      var subTop = document.getElementById('iqSubmitTop');
      if (subTop) subTop.onclick = trySubmitExam;
      var subSide = document.getElementById('iqSubmitSide');
      if (subSide) subSide.onclick = trySubmitExam;
      var togPal = document.getElementById('iqTogglePal');
      if (togPal) togPal.onclick = function () { state.mobilePalOpen = !state.mobilePalOpen; render(); };
      var closePal = document.getElementById('iqClosePal');
      if (closePal) closePal.onclick = function () { state.mobilePalOpen = false; render(); };
      var palBackdrop = document.getElementById('iqPalBackdrop');
      if (palBackdrop) palBackdrop.onclick = function () { state.mobilePalOpen = false; render(); };
      var fsBtn = document.getElementById('iqFsBtn');
      if (fsBtn) fsBtn.onclick = function () { enterExamFullscreen(); };
    }

    if (state.view === 'result') {
      var openCertBtn = document.getElementById('iqOpenCertBtn');
      if (openCertBtn) openCertBtn.onclick = function () { state.view = 'cert'; render(); window.scrollTo(0, 0); };
      var togRev = document.getElementById('iqToggleReviewBtn');
      if (togRev) togRev.onclick = function () { state.showReview = !state.showReview; render(); };
      var backLobby = document.getElementById('iqBackLobbyBtn');
      if (backLobby) backLobby.onclick = function () { state.result = null; state.resultMeta = null; state.showReview = false; state.view = 'lobby'; render(); window.scrollTo(0, 0); };
      var retryGradeBtn = document.getElementById('iqRetryGradeBtn');
      if (retryGradeBtn) retryGradeBtn.onclick = function () { gradeAndSaveOnServer(state.pendingSubmitElapsed, state.pendingSubmitAuto); };
    }

    if (state.view === 'cert' || (state.view === 'verify' && state.verifyCert)) {
      var certObj = state.view === 'verify' ? state.verifyCert : state.activeCert;
      var backBtn = document.getElementById('iqCertBackBtn');
      if (backBtn) backBtn.onclick = function () {
        state.view = state.result ? 'result' : 'lobby';
        render();
        window.scrollTo(0, 0);
      };

      var dlBtn = document.getElementById('iqDownloadPngBtn');
      if (dlBtn) dlBtn.onclick = function () {
        dlBtn.disabled = true;
        dlBtn.classList.add('is-loading');
        dlBtn.innerHTML = IC.download + '<span>Đang xuất Giấy ghi nhận…</span>';
        Cert.downloadPng(certObj).then(function () {
          dlBtn.disabled = false;
          dlBtn.classList.remove('is-loading');
          dlBtn.innerHTML = IC.download + '<span>Tải bản ảnh Giấy ghi nhận</span>';
          toast('Đã tải xuống bản ảnh Giấy ghi nhận!');
        }).catch(function (err) {
          dlBtn.disabled = false;
          dlBtn.classList.remove('is-loading');
          dlBtn.innerHTML = IC.download + '<span>Tải bản ảnh Giấy ghi nhận</span>';
          toast((err && err.message) || 'Không tải được ảnh');
        });
      };

      var prBtn = document.getElementById('iqPrintCertBtn');
      if (prBtn) prBtn.onclick = function () {
        printHost.innerHTML = Cert.renderSvg(certObj);
        window.print();
      };

      var shBtn = document.getElementById('iqShareCertBtn');
      if (shBtn) shBtn.onclick = function () {
        var shareText = 'Tôi vừa đạt chỉ số IQ ' + certObj.iqDisplay + ' (' + certObj.xepLoaiVi + ' – ' + certObj.phanTramVuot + ') trên bài đánh giá tư duy tại Góc Học Tập!';
        var shareUrl = Cert.buildVerifyUrl(certObj);
        if (navigator.share) {
          Cert.renderToBlob(certObj, 2).then(function (blob) {
            var file = (typeof File !== 'undefined') ? new File([blob], 'IQ-Certificate-' + certObj.maChungNhan + '.png', { type: 'image/png' }) : null;
            if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
              return navigator.share({ title: 'Giấy ghi nhận kết quả đánh giá tư duy', text: shareText, url: shareUrl, files: [file] });
            }
            return navigator.share({ title: 'Giấy ghi nhận kết quả đánh giá tư duy', text: shareText, url: shareUrl });
          }).catch(function () { });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText + '\n' + shareUrl).then(function () {
            toast('Đã sao chép kết quả & link chia sẻ!');
          }).catch(function () { toast('Link chia sẻ: ' + shareUrl); });
        } else {
          toast('Link xác thực: ' + shareUrl);
        }
      };
    }

    var verifyBack = document.getElementById('iqGoStartFromVerify');
    if (verifyBack) verifyBack.onclick = function () {
      try { history.replaceState(null, '', location.pathname); } catch (e) { }
      state.view = 'lobby';
      render();
    };
  }

  /* -------------------- Exam Integrity Listeners -------------------- */
  function onFsChange() {
    if (state.view === 'exam') {
      if (isFullscreen()) {
        fsWasEntered = true;
        if (isDomFullscreen()) fsDomEntered = true;
        else fsNativeEntered = true;
        fsExitedOrBlocked = false;
        lockExamKeyboard();
        closeEscExitModalIfOpen();
      } else {
        fsExitedOrBlocked = true;
        unlockExamKeyboard();
        if (isActiveExamNow() && (fsWasEntered || fsDomEntered || fsNativeEntered)) {
          openEscExitModal(true);
        }
      }
    }
    syncFsButton();
    syncExamShield();
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  document.addEventListener('mozfullscreenchange', onFsChange);
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('resize', checkExamFullscreenIntegrity);
    window.addEventListener('focus', checkExamFullscreenIntegrity);
  }
  try {
    if (typeof window.matchMedia === 'function') {
      var fsMq = window.matchMedia('(display-mode: fullscreen)');
      if (fsMq && typeof fsMq.addEventListener === 'function') {
        fsMq.addEventListener('change', onFsChange);
      } else if (fsMq && typeof fsMq.addListener === 'function') {
        fsMq.addListener(onFsChange);
      }
    }
  } catch (fsMqErr) { }
  document.addEventListener('visibilitychange', function () {
    if (!isActiveExamNow()) return;
    if (!document.hidden) checkExamFullscreenIntegrity();
    else syncExamShield();
  });

  document.addEventListener('contextmenu', function (e) {
    if (state.view !== 'exam') return;
    e.preventDefault();
    guardToast('Đã khóa chuột phải trong thời gian làm bài thi.');
  }, true);

  document.addEventListener('copy', function (e) {
    if (state.view !== 'exam') return;
    e.preventDefault();
  }, true);

  document.addEventListener('cut', function (e) {
    if (state.view !== 'exam') return;
    e.preventDefault();
  }, true);

  document.addEventListener('keydown', function (e) {
    if (state.view !== 'exam') return;
    var k = String(e.key || '');
    if (k === 'Escape' || e.keyCode === 27) {
      e.preventDefault();
      e.stopPropagation();
      openEscExitModal(!isFullscreen());
      return;
    }
    var isMacFsToggle = !!(e.metaKey && e.ctrlKey) && /^f$/i.test(k);
    var isF11 = k === 'F11' || e.keyCode === 122;
    if (isMacFsToggle || isF11) {
      e.preventDefault();
      e.stopPropagation();
      openEscExitModal(!isFullscreen());
      return;
    }
    var isF12 = k === 'F12' || e.keyCode === 123;
    var hasMod = !!(e.ctrlKey || e.metaKey);
    var isDevShift = hasMod && e.shiftKey && /^(i|j|c|k)$/i.test(k);
    var isMacDev = !!(e.metaKey && e.altKey) && /^(i|j|c|u)$/i.test(k);
    var isSrcSavePrint = hasMod && /^(u|s|p)$/i.test(k);
    if (isF12 || isDevShift || isMacDev || isSrcSavePrint) {
      e.preventDefault();
      e.stopPropagation();
      guardToast('Phím tắt kiểm tra bị khóa trong thời gian làm bài.');
    }
  }, true);

  /* -------------------- Keyboard Navigation in Exam -------------------- */
  document.addEventListener('keydown', function (e) {
    if (state.view !== 'exam' || state.examLoading || state.examLoadError) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.getElementById('iqModalBackdrop')) return;
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    var q = state.exam[state.curIdx];
    if (!q) return;
    var keyUp = String(e.key || '').toUpperCase();
    var numMap = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E', '6': 'F' };
    var letter = numMap[keyUp] || keyUp;
    if (/^[A-F]$/.test(letter)) {
      var found = q.options.some(function (o) { return o.key === letter; });
      if (found) { state.answers[q.id] = letter; render(); }
    } else if (e.key === 'ArrowLeft' && state.curIdx > 0) {
      state.curIdx--; render(); window.scrollTo(0, 0);
    } else if (e.key === 'ArrowRight' && state.curIdx < state.exam.length - 1) {
      state.curIdx++; render(); window.scrollTo(0, 0);
    } else if (keyUp === 'F') {
      if (state.flags[q.id]) delete state.flags[q.id]; else state.flags[q.id] = true;
      render();
    }
  });

  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === KHOA_NHO_DN) refreshAuth(false);
  });

  /* -------------------- Boot -------------------- */
  function init() {
    var params = new URLSearchParams(window.location.search || '');
    var certParam = (params.get('cert') || '').trim();
    if (certParam) {
      state.view = 'verify';
      state.verifyLoading = true;
      state.verifyError = '';
      state.verifyCert = null;
      refreshAuth(true);
      render();
      goiMay('traCuuChungNhanIQ', { ma: certParam }).then(function (d) {
        state.verifyLoading = false;
        if (!d || !d.ok || !d.chungNhan) {
          state.verifyError = (d && d.loi) || 'Không tìm thấy giấy ghi nhận có mã ' + certParam;
        } else {
          var cn = d.chungNhan;
          state.verifyCert = {
            maChungNhan: cn.maChungNhan,
            hoTen: cn.hoTen,
            donVi: cn.donVi || '',
            nhomTuoi: String(cn.nhomTuoi || '').trim(),
            iqScore: cn.diemIQ,
            iqDisplay: cn.diemIQ >= 145 ? '145+' : String(cn.diemIQ),
            xepLoaiVi: cn.xepLoaiVi,
            xepLoaiEn: cn.xepLoaiEn,
            phanTramVuot: cn.phanTramVuot,
            soDung: cn.soDung,
            tongCau: cn.tongCau || 35,
            thoiGianGiay: cn.thoiGianGiay,
            chiTiet: cn.chiTiet,
            nhanXet: cn.nhanXet,
            ngayCap: formatDateDisplay(cn.ngayThi).split(' ')[0],
            isGuest: false,
            daLuu: true
          };
        }
        render();
      }).catch(function (err) {
        state.verifyLoading = false;
        state.verifyError = (err && err.message) || 'Chưa thể kết nối để xác thực Giấy ghi nhận lúc này.';
        render();
      });
      return;
    }

    refreshAuth(false);
  }

  init();
})();
