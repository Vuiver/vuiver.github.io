/* =====================================================================
   TIỆN ÍCH – ĐỌC SỐ, VIẾT SỐ, HÀNG VÀ LỚP, SO SÁNH, LÀM TRÒN: phần tính toán (25/12/2026)
   Cần tien-ich-so.js (TISO). Không đụng tới giao diện, chạy được trong Node để kiểm thử (kiem/kiem_doc_so.py).
   TIDS.phanTich(chuoi)        → { loi } | { ng, le, viet, doc: { chinh, khac }, hang, hangLe, lop, tong, truoc, sau, chan, soCs }
   TIDS.soSanh(a, b)           → { loi } | { a, b, dau: '<' | '>' | '=', giai: [câu…] }
   TIDS.cacHangTron(pt)        → [{ id, ten }] các hàng làm tròn được với số này
   TIDS.lamTron(chuoi, id)     → { kq, giai }   (id: 'h1' hàng chục, 'h2' hàng trăm … ; 'l0' số tự nhiên gần nhất, 'l1' phần mười, 'l2' phần trăm)
   TIDS.taoCau(cap, thu, ngau) → đề luyện tập 5 cấp, 8 dạng
   ===================================================================== */
(function (goc) {
  'use strict';
  var S = goc.TISO || (typeof require !== 'undefined' ? require('./tien-ich-so.js') : null);
  var D = {};
  function V(n) { return S.nhom(n); }
  function vietSo(ng, le) { return V(ng) + (le ? ',' + le : ''); }
  D.vietSo = vietSo;

  D.doc = function (chuoi) {
    var n = S.docNhap(chuoi, { toiDaNg: 12, toiDaLe: 4 });
    if (!n) return { loi: 'Em hãy nhập một số tự nhiên (đến 12 chữ số) hoặc một số thập phân dùng dấu phẩy, ví dụ 45 208 hoặc 3,25.' };
    if (n.am) return { loi: 'Ở tiểu học chưa học số âm. Em hãy nhập số lớn hơn hoặc bằng 0.' };
    return n;
  };

  /* các số hạng khi viết thành tổng: mỗi chữ số khác 0 một số hạng */
  function tongSo(ng, le) {
    var ra = [], i;
    for (i = 0; i < ng.length; i++) if (ng.charAt(i) !== '0') ra.push(V(ng.charAt(i) + S.lap('0', ng.length - 1 - i)));
    for (i = 0; i < le.length; i++) if (le.charAt(i) !== '0') ra.push('0,' + S.lap('0', i) + le.charAt(i));
    if (!ra.length) ra.push('0');
    return ra;
  }
  D.tongSo = tongSo;

  D.phanTich = function (chuoi) {
    var n = D.doc(chuoi);
    if (n.loi) return n;
    var ng = n.ng, le = n.le, hang = S.hang(ng), hangLe = S.hangLe(le), lop = [], i;
    /* các lớp từ trái sang: { ten, tu, den } theo chỉ số chữ số */
    for (i = 0; i < hang.length; i++) {
      var l = Math.floor(hang[i].vt / 3);
      if (!lop.length || lop[lop.length - 1].l !== l) lop.push({ l: l, ten: S.TEN_LOP[l], so: 1 }); else lop[lop.length - 1].so++;
    }
    hangLe.forEach(function (h) { h.gt = h.cs === '0' ? '0' : '0,' + S.lap('0', h.vt - 1) + h.cs; h.ps = h.cs + '/' + S.nhom('1' + S.lap('0', h.vt)); });
    hang.forEach(function (h) { h.gtViet = V(h.gt); });
    var ra = { ng: ng, le: le, viet: vietSo(ng, le), doc: S.docTP(ng, le), hang: hang, hangLe: hangLe, lop: lop, tong: tongSo(ng, le), soCs: ng.length, laTN: !le };
    if (!le) {
      ra.truoc = ng === '0' ? null : V(S.tru(ng, '1')); ra.sau = V(S.cong(ng, '1'));
      ra.chan = '02468'.indexOf(ng.charAt(ng.length - 1)) >= 0;
    }
    return ra;
  };

  /* ---------------- So sánh hai số ---------------- */
  D.soSanh = function (a, b) {
    var x = D.doc(a), y = D.doc(b);
    if (x.loi || y.loi) return { loi: x.loi || y.loi };
    var va = vietSo(x.ng, x.le), vb = vietSo(y.ng, y.le), giai = [], dau = '=', i;
    var ss = S.tpSS(x.so, y.so);
    dau = ss < 0 ? '<' : ss > 0 ? '>' : '=';
    function soTN(p, q, ten) {   /* so hai số tự nhiên p, q (chuỗi) → dấu, có ghi lời */
      if (p.length !== q.length) {
        giai.push((ten ? 'Phần nguyên: ' : '') + V(p) + ' có ' + p.length + ' chữ số, ' + V(q) + ' có ' + q.length + ' chữ số. Số có nhiều chữ số hơn thì lớn hơn' + (ten ? ' nên ' + V(p) + (p.length < q.length ? ' < ' : ' > ') + V(q) : '') + '.');
        return p.length < q.length ? '<' : '>';
      }
      var cap = [];
      for (var k = 0; k < p.length; k++) {
        var c1 = p.charAt(k), c2 = q.charAt(k), hg = 'hàng ' + S.TEN_HANG[p.length - 1 - k];
        if (c1 === c2) { cap.push(hg + ': ' + c1 + ' = ' + c2); continue; }
        cap.push(hg + ': ' + c1 + (c1 < c2 ? ' < ' : ' > ') + c2);
        giai.push((ten ? 'Phần nguyên: hai' : 'Hai') + ' số ' + (ten ? V(p) + ' và ' + V(q) + ' ' : '') + 'đều có ' + p.length + ' chữ số. So sánh từng cặp chữ số cùng hàng, từ trái sang phải: ' + cap.join('; ') + '.');
        return c1 < c2 ? '<' : '>';
      }
      return '=';
    }
    if (!x.le && !y.le) {
      var d = soTN(x.ng, y.ng, false);
      if (d === '=') giai.push('Hai số có cùng số chữ số và từng cặp chữ số cùng hàng đều giống nhau nên hai số bằng nhau.');
    } else {
      var dn = soTN(x.ng, y.ng, true);
      if (dn !== '=') giai.push('Số thập phân nào có phần nguyên lớn hơn thì lớn hơn.');
      else {
        var k2 = Math.max(x.le.length, y.le.length), la = x.le + S.lap('0', k2 - x.le.length), lb = y.le + S.lap('0', k2 - y.le.length), cap2 = [], khac = false;
        giai.push('Phần nguyên bằng nhau (' + V(x.ng) + ' = ' + V(y.ng) + ') nên so sánh phần thập phân, lần lượt từ hàng phần mười.');
        if (x.le.length !== y.le.length) giai.push('Viết thêm chữ số 0 vào bên phải phần thập phân để hai số có cùng số chữ số ở phần thập phân: ' + (x.le.length < k2 ? va + ' = ' + vietSo(x.ng, la) : vb + ' = ' + vietSo(y.ng, lb)) + '.');
        for (i = 0; i < k2; i++) {
          var e1 = la.charAt(i), e2 = lb.charAt(i), h2 = 'hàng ' + S.TEN_HANG_LE[i];
          if (e1 === e2) { cap2.push(h2 + ': ' + e1 + ' = ' + e2); continue; }
          cap2.push(h2 + ': ' + e1 + (e1 < e2 ? ' < ' : ' > ') + e2); khac = true; break;
        }
        giai.push(cap2.join('; ') + '.');
        if (!khac) giai.push('Các chữ số cùng hàng đều bằng nhau nên hai số bằng nhau.');
      }
    }
    giai.push('Vậy ' + va + ' ' + dau + ' ' + vb + '.');
    return { a: va, b: vb, dau: dau, giai: giai };
  };

  /* ---------------- Làm tròn ---------------- */
  D.cacHangTron = function (pt) {
    var ra = [], i;
    if (pt.laTN) { for (i = 1; i < pt.ng.length; i++) ra.push({ id: 'h' + i, ten: 'hàng ' + S.TEN_HANG[i] }); return ra; }
    ra.push({ id: 'l0', ten: 'số tự nhiên gần nhất' });
    for (i = 1; i < pt.le.length && i <= 3; i++) ra.push({ id: 'l' + i, ten: 'hàng ' + S.TEN_HANG_LE[i - 1] });
    return ra;
  };
  D.lamTron = function (chuoi, id) {
    var n = D.doc(chuoi);
    if (n.loi) return n;
    var so = vietSo(n.ng, n.le), k = +id.slice(1), r, kq, hangXet, hangDen;
    if (id.charAt(0) === 'h') {
      if (n.le || k < 1 || k >= n.ng.length + 1) return { loi: 'Không làm tròn được số này đến hàng đã chọn.' };
      r = S.lamTron(n.ng, k); kq = V(r.kq); hangDen = 'hàng ' + S.TEN_HANG[k]; hangXet = 'hàng ' + S.TEN_HANG[k - 1];
    } else {
      if (!n.le || k >= n.le.length) return { loi: 'Không làm tròn được số này đến hàng đã chọn.' };
      /* tính trên đúng các chữ số đã viết (kể cả chữ số 0 tận cùng); giữ đủ k chữ số ở phần thập phân: 3,96 → 4,0 */
      var xet = +n.le.charAt(k), giu = n.ng + n.le.slice(0, k);
      if (xet >= 5) giu = S.cong(giu, '1');
      giu = S.lap('0', Math.max(0, k + 1 - giu.length)) + giu;
      r = { xet: xet, len: xet >= 5 };
      kq = V(S.bo0(giu.slice(0, giu.length - k))) + (k ? ',' + giu.slice(giu.length - k) : '');
      hangDen = k ? 'hàng ' + S.TEN_HANG_LE[k - 1] : 'số tự nhiên gần nhất'; hangXet = 'hàng ' + S.TEN_HANG_LE[k];
    }
    var giai = 'Làm tròn ' + so + ' đến ' + hangDen + ': xét chữ số ' + hangXet + ' là ' + r.xet + '. Vì ' + r.xet + (r.len ? ' ≥ 5 nên làm tròn lên' : ' < 5 nên làm tròn xuống') + ', được ' + kq + '.';
    return { so: so, kq: kq, xet: r.xet, len: r.len, hangDen: hangDen, hangXet: hangXet, giai: giai };
  };

  /* ================= Đề luyện tập ================= */
  D.CAP = [
    { id: '1', ten: 'Cấp 1', phu: 'Các số đến 100' },
    { id: '2', ten: 'Cấp 2', phu: 'Các số đến 1 000' },
    { id: '3', ten: 'Cấp 3', phu: 'Các số đến 100 000, làm tròn' },
    { id: '4', ten: 'Cấp 4', phu: 'Số nhiều chữ số, hàng và lớp' },
    { id: '5', ten: 'Cấp 5', phu: 'Số thập phân' }
  ];
  var DANG = {
    '1': ['doc', 'viet', 'chucdv', 'sosanh', 'lon', 'doc', 'viet', 'tong', 'sosanh', 'chucdv'],
    '2': ['doc', 'viet', 'hang', 'tong', 'sosanh', 'lon', 'viet', 'giatri', 'doc', 'tong'],
    '3': ['doc', 'viet', 'giatri', 'lamtron', 'sosanh', 'hang', 'tong', 'lamtron', 'lon', 'viet'],
    '4': ['doc', 'viet', 'giatri', 'lop', 'lamtron', 'sosanh', 'viet', 'lamtron', 'lon', 'giatri'],
    '5': ['doc', 'viet', 'hang', 'sosanh', 'lamtron', 'giatri', 'viet', 'sosanh', 'lamtron', 'lon']
  };
  D.DANG = DANG;
  function ngauMacDinh() { var f = function () { return Math.random(); }; f.nguyen = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }; f.chon = function (ds) { return ds[Math.floor(Math.random() * ds.length)]; }; f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }; return f; }
  /* số tự nhiên có `cs` chữ số; coKhong: cố ý cho có chữ số 0 ở giữa (dạng dễ đọc sai) */
  function soCs(R, cs, coKhong) {
    var s = String(R.nguyen(1, 9)), i;
    for (i = 1; i < cs; i++) s += String(R.nguyen(0, 9));
    if (coKhong && cs >= 3) { var vt = R.nguyen(1, cs - 2); s = s.slice(0, vt) + '0' + s.slice(vt + 1); if (cs >= 6 && R() < .5) { var v2 = R.nguyen(1, cs - 2); s = s.slice(0, v2) + '0' + s.slice(v2 + 1); } }
    return s;
  }
  function soTheoCap(R, cap, thu) {
    if (cap === '1') return String(R.nguyen(thu < 5 ? 11 : 21, 99));
    if (cap === '2') return soCs(R, 3, R() < .45);
    if (cap === '3') return soCs(R, thu < 5 ? R.chon([4, 4, 5]) : 5, R() < .5);
    return soCs(R, thu < 5 ? R.chon([6, 7]) : R.chon([7, 8, 9]), R() < .6);
  }
  function tpTheoCap(R, thu) {   /* → { ng, le } chữ số cuối khác 0 */
    var k = thu < 5 ? R.chon([1, 2]) : R.chon([2, 3]), ng = String(R.nguyen(0, thu < 5 ? 99 : 999)), le = '';
    for (var i = 0; i < k; i++) le += String(i === k - 1 ? R.nguyen(1, 9) : R.nguyen(0, 9));
    return { ng: ng, le: le };
  }
  /* các số "na ná" để làm lựa chọn sai: đổi chỗ hai chữ số, dời chữ số 0, đổi một chữ số, dời dấu phẩy */
  function naNa(R, ng, le) {
    var ds = {}, goc = ng + (le ? ',' + le : ''), s = ng + le, i, t;
    function them(a, b) { a = S.bo0(a); var k = a + (b ? ',' + b : ''); if (k !== goc && (!b || /[1-9]$/.test(b))) ds[k] = { ng: a, le: b || '' }; }
    for (i = 0; i + 1 < s.length; i++) if (s.charAt(i) !== s.charAt(i + 1)) { t = s.slice(0, i) + s.charAt(i + 1) + s.charAt(i) + s.slice(i + 2); if (t.charAt(0) !== '0' || ng.length === 1) them(t.slice(0, ng.length), t.slice(ng.length)); }
    for (i = 0; i < s.length; i++) {
      var c = +s.charAt(i), m = String(c === 9 ? 8 : c + 1);
      if (i === 0 && ng.length > 1 && m === '0') continue;
      t = s.slice(0, i) + m + s.slice(i + 1); them(t.slice(0, ng.length), t.slice(ng.length));
    }
    if (!le) {
      /* thêm / bớt một chữ số 0 ở giữa: 4 205 ↔ 42 005 ↔ 425 */
      for (i = 1; i < ng.length; i++) { them(ng.slice(0, i) + '0' + ng.slice(i), ''); if (ng.charAt(i) === '0') them(ng.slice(0, i) + ng.slice(i + 1), ''); }
    } else {
      if (ng.length > 1) them(ng.slice(0, -1), ng.slice(-1) + le);
      if (le.length > 1) them(ng + le.charAt(0), le.slice(1));
      them(ng, '0' + le); if (le.charAt(0) === '0' && le.length > 1) them(ng, le.slice(1));
    }
    var ra = []; for (var k2 in ds) ra.push(ds[k2]);
    return R.tron(ra);
  }
  D._naNa = naNa;
  var CS_TOI_DA = { '1': 2, '2': 3, '3': 5, '4': 9, '5': 4 };
  function hopCap(cap, x) { return x.ng.length <= CS_TOI_DA[cap] && x.le.length <= 3; }   /* số na ná vẫn phải nằm trong phạm vi của cấp */
  function giaTriTP(o) { return S.tp(o.ng + o.le, o.le.length, false); }

  D.taoCau = function (cap, thu, ng0) {
    var R = ng0 || ngauMacDinh(), dang = DANG[cap][thu % 10], tp = cap === '5', lan = 0, q, n, o, i;
    while (lan++ < 300) {
      o = tp ? tpTheoCap(R, thu) : { ng: soTheoCap(R, cap, thu), le: '' };
      var so = vietSo(o.ng, o.le), doc = S.docTP(o.ng, o.le);
      q = { cap: cap, dang: dang, so: so, ng: o.ng, le: o.le };
      if (dang === 'doc') {
        var nn = naNa(R, o.ng, o.le).filter(function (x) { return hopCap(cap, x) && S.tpSS(giaTriTP(x), giaTriTP(o)) !== 0; }).slice(0, 3);
        if (nn.length < 3) continue;
        var lc = R.tron([doc.chinh].concat(nn.map(function (x) { return S.docTP(x.ng, x.le).chinh; })));
        q.luaChon = lc.map(S.hoaDau); q.dung = lc.indexOf(doc.chinh); q.dap = S.hoaDau(doc.chinh); q.khac = doc.khac;
        return q;
      }
      if (dang === 'viet') { q.doc = S.hoaDau(doc.chinh); q.dap = so; q.dapGo = o.ng + (o.le ? ',' + o.le : ''); return q; }
      if (dang === 'chucdv') { q.chuc = o.ng.charAt(0); q.dv = o.ng.charAt(1); q.dap = q.chuc + ' chục và ' + q.dv + ' đơn vị'; return q; }
      if (dang === 'tong') {
        var t = tongSo(o.ng, o.le);
        if (t.length < 2) continue;
        q.tong = t.join(' + '); q.dap = so; q.dapGo = o.ng;
        return q;
      }
      if (dang === 'giatri' || dang === 'hang' || dang === 'lop') {
        /* chọn một chữ số khác 0 chỉ xuất hiện một lần trong số */
        var s2 = o.ng + o.le, ung = [];
        for (i = 0; i < s2.length; i++) if (s2.charAt(i) !== '0' && s2.indexOf(s2.charAt(i)) === s2.lastIndexOf(s2.charAt(i))) ung.push(i);
        if (tp && dang !== 'giatri') ung = ung.filter(function (v) { return v >= o.ng.length || R() < .35; });
        if (!ung.length) continue;
        var vt = R.chon(ung), cs = s2.charAt(vt), laLe = vt >= o.ng.length, mu = laLe ? -(vt - o.ng.length + 1) : o.ng.length - 1 - vt;
        q.cs = cs; q.mu = mu;
        q.tenHang = laLe ? S.TEN_HANG_LE[-mu - 1] : S.TEN_HANG[mu];
        if (dang === 'giatri') {
          q.dap = laLe ? '0,' + S.lap('0', -mu - 1) + cs : V(cs + S.lap('0', mu)); q.dapGo = q.dap.replace(/\s/g, '');
          return q;
        }
        if (dang === 'lop') {
          if (o.ng.length < 7) continue;
          var tenLop = ['Lớp đơn vị', 'Lớp nghìn', 'Lớp triệu'];
          q.luaChon = tenLop.slice().reverse(); q.dung = q.luaChon.indexOf(tenLop[Math.floor(mu / 3)]); q.dap = q.luaChon[q.dung];
          return q;
        }
        /* hàng: các hàng có trong số (và lân cận) làm lựa chọn */
        var ten = [], k;
        for (k = Math.max(o.ng.length - 1, 2); k >= 0; k--) ten.push(S.TEN_HANG[k]);
        if (tp) for (k = 0; k < Math.max(o.le.length, 2); k++) ten.push(S.TEN_HANG_LE[k]);
        var dungTen = q.tenHang, khac = R.tron(ten.filter(function (x) { return x !== dungTen; })).slice(0, 3), lc2 = [dungTen].concat(khac);
        /* xếp theo thứ tự hàng từ lớn đến bé cho dễ đọc */
        lc2.sort(function (a, b) { return ten.indexOf(a) - ten.indexOf(b); });
        q.luaChon = lc2.map(function (x) { return 'Hàng ' + x; }); q.dung = lc2.indexOf(dungTen); q.dap = 'Hàng ' + dungTen;
        return q;
      }
      if (dang === 'sosanh') {
        var o2, bang = tp && o.le.length <= 2 && R() < .22;
        if (bang) o2 = { ng: o.ng, le: o.le + '0' };
        else {
          var ung2 = naNa(R, o.ng, o.le).filter(function (x) { return hopCap(cap, x) && S.tpSS(giaTriTP(x), giaTriTP(o)) !== 0 && (tp || Math.abs(x.ng.length - o.ng.length) <= (R() < .25 ? 1 : 0)); });
          if (!ung2.length) continue;
          o2 = ung2[0];
        }
        if (R() < .5) { var tam = o; o = o2; o2 = tam; }
        q.a = vietSo(o.ng, o.le); q.b = vietSo(o2.ng, o2.le);
        var ss = S.tpSS(giaTriTP(o), giaTriTP(o2));
        q.dau = ss < 0 ? '<' : ss > 0 ? '>' : '='; q.luaChon = ['>', '<', '=']; q.dung = q.luaChon.indexOf(q.dau); q.dap = q.a + ' ' + q.dau + ' ' + q.b; q.so = q.a + ' … ' + q.b;
        return q;
      }
      if (dang === 'lon') {
        var ds = naNa(R, o.ng, o.le).filter(function (x) { return hopCap(cap, x) && S.tpSS(giaTriTP(x), giaTriTP(o)) !== 0 && (tp || x.ng.length === o.ng.length); }).slice(0, 3);
        if (ds.length < 3) continue;
        ds = R.tron(ds.concat([o]));
        var gt = ds.map(giaTriTP), trung = false, a, b2;
        for (a = 0; a < 4; a++) for (b2 = a + 1; b2 < 4; b2++) if (S.tpSS(gt[a], gt[b2]) === 0) trung = true;
        if (trung) continue;
        q.hoi = R() < .5 ? 'lớn nhất' : 'bé nhất';
        var best = 0;
        for (a = 1; a < 4; a++) if ((q.hoi === 'lớn nhất') === (S.tpSS(gt[a], gt[best]) > 0)) best = a;
        q.luaChon = ds.map(function (x) { return vietSo(x.ng, x.le); }); q.dung = best; q.dap = q.luaChon[best]; q.so = q.luaChon.join('; ');
        return q;
      }
      if (dang === 'lamtron') {
        var id;
        if (tp) { if (o.le.length < 2 && R() < .5) continue; id = 'l' + R.nguyen(0, Math.min(2, o.le.length - 1)); }
        else id = 'h' + (cap === '3' ? R.nguyen(1, Math.min(thu < 5 ? 2 : 4, o.ng.length - 1)) : R.nguyen(2, Math.min(5, o.ng.length - 1)));
        var r = D.lamTron(o.ng + (o.le ? ',' + o.le : ''), id);
        if (r.loi) continue;
        q.id = id; q.hangDen = r.hangDen; q.dap = r.kq; q.dapGo = r.kq.replace(/\s/g, ''); q.giai = r.giai;
        return q;
      }
    }
    return { cap: cap, dang: 'viet', so: '25', ng: '25', le: '', doc: 'Hai mươi lăm', dap: '25', dapGo: '25' };
  };

  goc.TIDS = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
