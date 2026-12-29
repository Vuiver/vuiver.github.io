/* Góc Học Tập – đồng bộ tiến độ Toán TIMO lớp 1 và Toán Kangaroo IKMC lớp 1–2 lên máy chủ (18/12/2026)
   Dùng cho /timo (môn 'timo-1') và /ikmc (môn 'ikmc-1'). Chỉ chạy khi học sinh đã đăng nhập ở Góc Học Tập.
   - Mở trang: tải tiến độ trên máy chủ về, gộp với tiến độ trên máy này.
   - Mỗi lần tiến độ đổi (làm xong bài, thi thử, nhập đáp án đề theo năm…): sau 2,5 giây gửi cả bản tiến độ lên;
     máy chủ gộp với bản đang có rồi trả bản đã gộp về.
   - Gộp không bao giờ làm mất sao, điểm cao nhất hay lượt thi: lấy giá trị lớn hơn, hợp các lượt thi theo thời điểm.
   Hàm gộp `tron` phải giống hệt tdyTron_ trong backend/Code.gs. */
(function (W) {
  'use strict';
  var MAY_CHU = 'https://script.google.com/macros/s/AKfycbwzZKqLzO2A5pX-25h36nSwihcVWDOxYy-K5TiSvgEaXenEjsnXv2PoilWx6JDYnkdTMQ/exec';

  /* ===== GỘP (bắt đầu) – giữ giống hệt tdyTron_ trong Code.gs ===== */
  function tron(a, b) {
    function so(x) { x = Number(x); return isFinite(x) ? x : 0; }
    function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
    function hopLs(x, y, n) {
      var m = {}, ds = [];
      (Array.isArray(x) ? x : []).concat(Array.isArray(y) ? y : []).forEach(function (e) {
        if (!e || typeof e !== 'object' || !so(e.t)) return;
        var k = so(e.t) + '|' + (e.ma == null ? '' : e.ma);
        if (!m[k]) { m[k] = 1; ds.push(e); }
      });
      return ds.sort(function (p, q) { return so(q.t) - so(p.t); }).slice(0, n);
    }
    a = obj(a); b = obj(b);
    var r = {}, k;
    r.bai = {};
    [obj(a.bai), obj(b.bai)].forEach(function (o) {
      Object.keys(o).forEach(function (k) {
        var v = Array.isArray(o[k]) ? o[k] : [], c = r.bai[k] || [0, 0];
        r.bai[k] = [Math.max(so(c[0]), so(v[0])), Math.max(so(c[1]), so(v[1]))];
      });
    });
    ['kt', 'ktDiem'].forEach(function (f) {
      r[f] = {};
      [obj(a[f]), obj(b[f])].forEach(function (o) {
        Object.keys(o).forEach(function (k) { if (o[k] == null) return; r[f][k] = r[f][k] == null ? so(o[k]) : Math.max(r[f][k], so(o[k])); });
      });
    });
    r.dung = {};
    [obj(a.dung), obj(b.dung)].forEach(function (o) {
      Object.keys(o).forEach(function (k) {
        var v = Array.isArray(o[k]) ? [so(o[k][0]), so(o[k][1])] : [0, 0];
        if (!r.dung[k] || v[1] > r.dung[k][1]) r.dung[k] = v;
      });
    });
    var ya = so(a.tYt), yb = so(b.tYt);
    r.yt = {};
    if (ya || yb) { var nguon = obj(yb >= ya ? b.yt : a.yt); Object.keys(nguon).forEach(function (k) { if (nguon[k]) r.yt[k] = true; }); }
    else [obj(a.yt), obj(b.yt)].forEach(function (o) { Object.keys(o).forEach(function (k) { if (o[k]) r.yt[k] = true; }); });
    r.tYt = Math.max(ya, yb);
    r.thi = {};
    ['sao', 'diem', 'so', 'qua'].forEach(function (f) { r.thi[f] = Math.max(so(obj(a.thi)[f]), so(obj(b.thi)[f])); });
    r.ls = hopLs(a.ls, b.ls, 30);
    var ngay = {};
    [a.ngay, b.ngay].forEach(function (x) { (Array.isArray(x) ? x : []).forEach(function (d) { if (/^\d{4}-\d{2}-\d{2}$/.test(String(d))) ngay[d] = 1; }); });
    r.ngay = Object.keys(ngay).sort().slice(-400);
    if (a.nam || b.nam) {
      r.nam = {};
      var na = obj(a.nam), nb = obj(b.nam), nams = {};
      Object.keys(na).concat(Object.keys(nb)).forEach(function (y) { nams[y] = 1; });
      Object.keys(nams).forEach(function (y) {
        var x = obj(na[y]), z = obj(nb[y]), goc = so(z.tDa) >= so(x.tDa) ? (nb[y] ? z : x) : x;
        r.nam[y] = {
          n: so(goc.n) || so(x.n) || so(z.n) || 18,
          da: (Array.isArray(goc.da) ? goc.da : []).slice(0, 30).map(function (v) { v = Number(v); return isFinite(v) && v >= 0 && v <= 4 ? v : -1; }),
          tDa: Math.max(so(x.tDa), so(z.tDa)),
          ls: hopLs(x.ls, z.ls, 10)
        };
      });
    }
    for (k in b) if (!(k in r)) r[k] = b[k];
    for (k in a) if (!(k in r)) r[k] = a[k];
    return r;
  }
  /* ===== GỘP (kết thúc) ===== */

  function chuan(x) { // chuỗi so sánh không phụ thuộc thứ tự khoá
    if (Array.isArray(x)) return '[' + x.map(chuan).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ':' + chuan(x[k]); }).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  function haiSo(n) { return (n < 10 ? '0' : '') + n; }

  /* o = { mon: 'timo-1' | 'ikmc-1', tk: { sdt, pass } | null, lay: () => TD, nap: (TD mới) => void } */
  function khoiTao(o) {
    var tat = { daDoi: function () { }, trangThai: function () { return ''; }, bat: false };
    if (!o || !o.tk || !o.tk.sdt || !o.tk.pass || !W.fetch) return tat;
    var S = { dang: false, cho: false, hen: 0, loi: '', luc: 0, ngung: false, dangNap: false, daKeo: false };
    function goi(viec, d, giu) {
      var body = JSON.stringify(Object.assign({ viec: viec, action: viec }, d));
      var opt = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body };
      if (giu && body.length < 60000) opt.keepalive = true;
      return fetch(MAY_CHU, opt).then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); });
    }
    function nhan(td) {
      var cu = o.lay(), m = tron(cu, td);
      if (chuan(m) === chuan(cu)) return false;
      S.dangNap = true;
      try { o.nap(m); } finally { S.dangNap = false; }
      return true;
    }
    function henGui(ms) { clearTimeout(S.hen); S.hen = setTimeout(function () { gui(false); }, ms); }
    function gui(giu) {
      if (S.ngung || !S.daKeo) return;
      if (S.dang) { S.cho = true; return; }
      S.dang = true; S.cho = false;
      goi('luuTuDuy', { sdt: o.tk.sdt, pass: o.tk.pass, mon: o.mon, td: JSON.stringify(o.lay()) }, giu).then(function (d) {
        S.dang = false;
        if (!d || !d.ok) throw new Error((d && d.loi) || 'Máy chủ không nhận dữ liệu');
        if (d.hetHan) { S.ngung = true; S.loi = 'Tài khoản đã hết hạn: tiến độ chỉ lưu trên máy này'; return; }
        S.loi = ''; S.luc = Date.now();
        if (d.tuDuy) nhan(d.tuDuy);
        if (S.cho) henGui(1500);
      }).catch(function (e) {
        S.dang = false; S.cho = true;
        S.loi = 'Chưa lưu được lên máy chủ (' + ((e && e.message) || 'lỗi mạng') + '), sẽ thử lại';
        if (!giu) henGui(20000);
      });
    }
    function daDoi() { if (S.dangNap || S.ngung) return; S.cho = true; if (S.daKeo) henGui(2500); }
    W.addEventListener('pagehide', function () { if (S.cho && !S.dang && S.daKeo) { clearTimeout(S.hen); gui(true); } });
    /* Mở trang: tải bản trên máy chủ về trước, gộp xong mới cho gửi lên */
    goi('layTuDuy', { sdt: o.tk.sdt, pass: o.tk.pass, mon: o.mon }).then(function (d) {
      S.daKeo = true;
      if (!d || !d.ok) { S.loi = (d && d.loi) || 'Chưa tải được tiến độ từ máy chủ'; return; }
      if (d.hetHan) { S.ngung = true; S.loi = 'Tài khoản đã hết hạn: tiến độ chỉ lưu trên máy này'; return; }
      S.luc = Date.now(); S.loi = '';
      if (d.tuDuy) nhan(d.tuDuy);
      /* Máy này có phần máy chủ chưa có thì gửi lên ngay */
      if (S.cho || !d.tuDuy || chuan(tron(d.tuDuy, {})) !== chuan(tron(d.tuDuy, o.lay()))) henGui(300);
    }).catch(function () {
      S.daKeo = true; S.loi = 'Chưa kết nối được máy chủ, tiến độ vẫn lưu trên máy này'; henGui(30000);
    });
    return {
      bat: true, daDoi: daDoi,
      trangThai: function () {
        if (S.loi) return S.loi;
        if (!S.luc) return 'Đang đồng bộ với máy chủ…';
        var t = new Date(S.luc);
        return 'Đã đồng bộ với máy chủ lúc ' + haiSo(t.getHours()) + ':' + haiSo(t.getMinutes());
      }
    };
  }

  W.DongBoTuDuy = { khoiTao: khoiTao, tron: tron, chuan: chuan };
})(window);
