/* =====================================================================
   TIỆN ÍCH – THƯỚC ĐO GÓC ẢO: phần hình học và đề luyện tập (25/12/2026)
   Không đụng tới giao diện, chạy được trong Node để kiểm thử (kiem/kiem_goc.py).
   Hướng tính bằng độ, ngược chiều kim đồng hồ kể từ trục nằm ngang hướng sang phải (màn hình: x = cx + r·cos, y = cy − r·sin).
   Thước: tâm P, hướng ρ của nửa đường vạch 0 phía "vạch trong"; nửa hình tròn phủ các hướng từ ρ đến ρ + 180.
     vạch trong: 0 ở hướng ρ, tăng dần đến 180 ở hướng ρ + 180;  vạch ngoài: 0 ở hướng ρ + 180, tăng dần đến 180 ở hướng ρ.
   TIGO.chuan(a) · lech(a, b) · soDo(α, β) · loai(độ) · docThuoc(ρ, φ) → { trong, ngoai } | null
   TIGO.datThuoc(P, ρ, O, α, β, o) → { tam, canh, doc, vach } (thước đã đặt đúng chưa, và đọc được số đo nào)
   TIGO.kimDongHo(giờ) · tamGiac(gócA, gócB, cạnh, hướng) · taoCau(cap, thu, ngau) → đề luyện tập 5 cấp
   ===================================================================== */
(function (goc) {
  'use strict';
  var G = {};
  var RAD = Math.PI / 180;
  G.chuan = function (a) { a = a % 360; return a < 0 ? a + 360 : a; };
  G.lech = function (a, b) { var d = G.chuan(a - b); return d > 180 ? d - 360 : d; };   /* a − b, trong khoảng (−180, 180] */
  G.soDo = function (a, b) { return Math.abs(G.lech(a, b)); };
  G.diem = function (O, huong, r) { return { x: O.x + r * Math.cos(huong * RAD), y: O.y - r * Math.sin(huong * RAD) }; };
  G.huong = function (O, M) { return G.chuan(Math.atan2(O.y - M.y, M.x - O.x) / RAD); };
  G.TEN_LOAI = { nhon: 'góc nhọn', vuong: 'góc vuông', tu: 'góc tù', bet: 'góc bẹt' };
  G.loai = function (d) { return d === 90 ? 'vuong' : d === 180 ? 'bet' : d < 90 ? 'nhon' : 'tu'; };
  G.moTaLoai = function (d) {
    var l = G.loai(d);
    return l === 'nhon' ? 'bé hơn 90°' : l === 'vuong' ? 'bằng 90°' : l === 'tu' ? 'lớn hơn 90° và bé hơn 180°' : 'bằng 180°, hai cạnh tạo thành một đường thẳng';
  };
  /* tia hướng φ cắt thước (hướng ρ) ở vạch nào; ngoài nửa hình tròn (quá 0,5°) thì null */
  G.docThuoc = function (rho, phi) {
    var d = G.chuan(phi - rho);
    if (d > 359.5) d = 0;
    if (d > 180.5) return null;
    if (d > 180) d = 180;
    return { trong: d, ngoai: 180 - d };
  };
  /* thước đặt đúng: tâm trùng đỉnh (sai không quá o.tam) và vạch 0 nằm trên một cạnh (sai không quá o.goc độ), cạnh kia nằm trong nửa hình tròn */
  G.datThuoc = function (P, rho, O, alpha, beta, o) {
    o = o || {};
    var tam = Math.sqrt((P.x - O.x) * (P.x - O.x) + (P.y - O.y) * (P.y - O.y)) <= (o.tam == null ? 4 : o.tam), tolG = o.goc == null ? 1 : o.goc, kq = { tam: tam, canh: false, doc: null, vach: '' };
    var thu = [[alpha, beta, 'trong', 0], [beta, alpha, 'trong', 0], [alpha, beta, 'ngoai', 180], [beta, alpha, 'ngoai', 180]];
    var tot = 999;   /* trong các cách hợp lệ, lấy cách có vạch 0 sát cạnh nhất */
    for (var i = 0; i < thu.length; i++) {
      var day = thu[i][0], kia = thu[i][1], vach = thu[i][2], le = Math.abs(G.lech(rho + thu[i][3], day));
      if (le > tolG || le >= tot) continue;
      var r = G.docThuoc(rho, kia);
      if (!r) continue;
      tot = le; kq.canh = true; kq.doc = r[vach]; kq.vach = vach;
    }
    return kq;
  };
  /* góc giữa kim giờ và kim phút lúc đúng `gio` giờ (1…12) */
  G.kimDongHo = function (gio) { var d = (gio % 12) * 30; return d > 180 ? 360 - d : d; };
  /* tam giác ABC có góc A, góc B (độ), cạnh AB dài c, hướng AB là theta; đỉnh A ở gốc tọa độ → { A, B, C } (C nằm phía ngược chiều kim đồng hồ của tia AB) */
  G.tamGiac = function (gA, gB, c, theta) {
    var gC = 180 - gA - gB, b = c * Math.sin(gB * RAD) / Math.sin(gC * RAD), A = { x: 0, y: 0 };
    return { A: A, B: G.diem(A, theta, c), C: G.diem(A, theta + gA, b) };
  };
  G.gocDinh = function (O, M, N) { return G.soDo(G.huong(O, M), G.huong(O, N)); };

  /* ================= Đề luyện tập ================= */
  G.CAP = [
    { id: '1', ten: 'Cấp 1', phu: 'Nhận biết góc nhọn, vuông, tù, bẹt' },
    { id: '2', ten: 'Cấp 2', phu: 'Đọc số đo trên thước đặt sẵn' },
    { id: '3', ten: 'Cấp 3', phu: 'Tự đặt thước để đo góc' },
    { id: '4', ten: 'Cấp 4', phu: 'Vẽ góc theo số đo' },
    { id: '5', ten: 'Cấp 5', phu: 'Góc trong hình, ước lượng' }
  ];
  var DANG = {
    '1': ['loai', 'loai', 'chonhinh', 'loai', 'sosanh90', 'chonhinh', 'loai', 'loaiSo', 'chonhinh', 'loaiSo'],
    '2': ['doc', 'doc', 'doc', 'doc', 'doc', 'doc', 'doc', 'doc', 'doc', 'doc'],
    '3': ['do', 'do', 'do', 'do', 'do', 'do', 'do', 'do', 'do', 'do'],
    '4': ['ve', 've', 've', 've', 've', 'veTu', 'veTu', 'veTu', 'veTu', 'veTu'],
    '5': ['uocluong', 'tamgiac', 'dongho', 'lonnhat', 'tamgiac', 'uocluong', 'dongho', 'tamgiac', 'lonnhat', 'tamgiac']
  };
  G.DANG = DANG;
  function ngauMacDinh() { var f = function () { return Math.random(); }; f.nguyen = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }; f.chon = function (ds) { return ds[Math.floor(Math.random() * ds.length)]; }; f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }; return f; }
  var TEN_DINH = [['O', 'A', 'B'], ['O', 'M', 'N'], ['I', 'H', 'K'], ['O', 'P', 'Q'], ['A', 'B', 'C'], ['E', 'D', 'G']];
  /* góc theo loại, cách xa ranh giới để mắt thường phân biệt được */
  function gocTheoLoai(R, l) { return l === 'nhon' ? R.nguyen(4, 15) * 5 : l === 'vuong' ? 90 : l === 'tu' ? R.nguyen(21, 33) * 5 : 180; }
  var LOAI = ['nhon', 'vuong', 'tu', 'bet'];
  function ten3(t) { return t[1] + t[0] + t[2]; }   /* góc AOB */

  G.taoCau = function (cap, thu, ng0) {
    var R = ng0 || ngauMacDinh(), dang = DANG[cap][thu % 10], lan = 0;
    while (lan++ < 200) {
      var t = R.chon(TEN_DINH), q = { cap: cap, dang: dang, ten: t, tenGoc: ten3(t) }, d, l, i;
      if (dang === 'loai' || dang === 'loaiSo') {
        l = LOAI[(thu + R.nguyen(0, 3)) % 4]; d = gocTheoLoai(R, l);
        q.do = d; q.loai = l; q.alpha = d === 180 ? R.nguyen(-2, 2) * 10 : R.chon([0, 0, 15, 30, 150, 180, 200, 330, 345]);
        q.luaChon = LOAI.map(function (x) { return G.TEN_LOAI[x]; }); q.dung = LOAI.indexOf(l); q.dap = G.TEN_LOAI[l];
        q.khoa = dang + d + '-' + q.alpha;
        return q;
      }
      if (dang === 'chonhinh') {
        l = LOAI[(thu + R.nguyen(0, 3)) % 4];
        /* đặt cạnh nhau nên chọn góc nhọn đến 65°, góc tù từ 120° cho dễ phân biệt bằng mắt */
        var ds = R.tron(LOAI).map(function (x) { return { loai: x, do: x === 'nhon' ? R.nguyen(5, 13) * 5 : x === 'tu' ? R.nguyen(24, 32) * 5 : gocTheoLoai(R, x), alpha: x === 'bet' ? R.nguyen(-1, 1) * 10 : R.chon([0, 20, 160, 200, 340]) }; });
        q.hinh = ds; q.loai = l; q.dung = ds.map(function (x) { return x.loai; }).indexOf(l); q.dap = 'Hình ' + 'ABCD'.charAt(q.dung);
        q.khoa = dang + l + ds.map(function (x) { return x.do; }).join('-');
        return q;
      }
      if (dang === 'sosanh90') {
        d = R.chon([R.nguyen(4, 14) * 5, R.nguyen(22, 33) * 5]);
        q.do = d; q.alpha = R.chon([0, 0, 180, 20, 340]);
        q.luaChon = ['Bé hơn góc vuông', 'Bằng góc vuông', 'Lớn hơn góc vuông']; q.dung = d < 90 ? 0 : 2; q.dap = q.luaChon[q.dung];
        q.khoa = dang + d + '-' + q.alpha;
        return q;
      }
      if (dang === 'doc' || dang === 'do') {
        /* cấp 2: thước đặt sẵn; nửa đầu lượt số đo tròn chục, nửa sau tròn 5. Cấp 3: tự đặt thước; nửa sau góc xoay nghiêng và số đo bất kỳ */
        d = dang === 'doc' ? (thu < 5 ? R.nguyen(2, 16) * 10 : R.nguyen(4, 34) * 5) : (thu < 5 ? R.nguyen(4, 33) * 5 : R.nguyen(18, 168));
        var ngang = dang === 'doc' ? true : thu < 4, alpha = ngang ? R.chon([0, 180]) : R.nguyen(0, 35) * 10, chieu = alpha === 180 && ngang ? -1 : alpha === 0 && ngang ? 1 : R.chon([1, -1]);
        q.do = d; q.alpha = alpha; q.beta = G.chuan(alpha + chieu * d);
        if (ngang && G.chuan(q.beta) > 180 && q.beta !== 0) continue;   /* góc mở lên trên để thước nằm ngang đọc được */
        /* thước đặt sẵn (cấp 2): vạch 0 nằm trên cạnh thứ nhất; cạnh nằm bên phải thì đọc vạch trong, bên trái thì đọc vạch ngoài */
        q.rho = alpha === 180 ? 0 : alpha; q.vach = alpha === 180 ? 'ngoai' : 'trong';
        q.nham = 180 - d;   /* số đọc nhầm sang vạch kia */
        q.dap = d + '°'; q.sai = dang === 'doc' ? 0 : 2;
        q.khoa = dang + d + '-' + alpha + '-' + chieu;
        return q;
      }
      if (dang === 've' || dang === 'veTu') {
        d = dang === 've' ? R.nguyen(2, 16) * 10 : R.nguyen(4, 34) * 5;
        q.do = d; q.alpha = dang === 've' ? R.chon([0, 180]) : R.chon([0, 180, 0, 180, 20, 160]); q.sai = 2;
        q.dap = d + '°'; q.khoa = dang + d + '-' + q.alpha;
        return q;
      }
      if (dang === 'uocluong') {
        d = R.chon([20, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165]);
        var khac = R.tron([15, 45, 75, 105, 135, 165, 30, 60, 90, 120, 150].filter(function (x) { return Math.abs(x - d) >= 30; })).slice(0, 3), lc = [d].concat(khac).sort(function (a, b) { return a - b; });
        /* các lựa chọn cách nhau ít nhất 25° để ước lượng bằng mắt phân biệt được */
        var gan = false; for (i = 1; i < lc.length; i++) if (lc[i] - lc[i - 1] < 25) gan = true;
        if (gan) continue;
        q.do = d; q.alpha = R.nguyen(0, 35) * 10; q.luaChon = lc.map(function (x) { return 'Khoảng ' + x + '°'; }); q.dung = lc.indexOf(d); q.dap = 'Khoảng ' + d + '°';
        q.khoa = dang + d + '-' + q.alpha;
        return q;
      }
      if (dang === 'dongho') {
        var gio = R.nguyen(1, 11); d = G.kimDongHo(gio); l = G.loai(d);
        q.gio = gio; q.do = d; q.loai = l; q.luaChon = LOAI.map(function (x) { return G.TEN_LOAI[x]; }); q.dung = LOAI.indexOf(l); q.dap = G.TEN_LOAI[l];
        q.khoa = dang + gio;
        return q;
      }
      if (dang === 'tamgiac' || dang === 'lonnhat') {
        var gA = R.nguyen(6, 22) * 5, gB = R.nguyen(6, 22) * 5, gC = 180 - gA - gB;
        if (gC < 30 || gC > 110) continue;
        if (dang === 'lonnhat') { var s3 = [gA, gB, gC].sort(function (a, b) { return a - b; }); if (s3[2] - s3[1] < 15) continue; }
        var tn = R.chon([['A', 'B', 'C'], ['M', 'N', 'P'], ['D', 'E', 'G']]);
        q.ten = tn; q.gocs = [gA, gB, gC]; q.theta = R.chon([0, 0, 10, 350, 180]); q.sai = 2;
        if (dang === 'tamgiac') { i = R.nguyen(0, 2); q.dinh = i; q.do = q.gocs[i]; q.dap = q.gocs[i] + '°'; q.tenGoc = 'đỉnh ' + tn[i]; }
        else { i = q.gocs.indexOf(Math.max(gA, gB, gC)); q.dinh = i; q.do = q.gocs[i]; q.luaChon = tn.map(function (x) { return 'Góc đỉnh ' + x; }); q.dung = i; q.dap = 'Góc đỉnh ' + tn[i]; }
        q.khoa = dang + q.gocs.join('-') + '-' + q.theta + '-' + q.dinh;
        return q;
      }
    }
    return { cap: cap, dang: 'loai', ten: ['O', 'A', 'B'], tenGoc: 'AOB', do: 60, loai: 'nhon', alpha: 0, luaChon: LOAI.map(function (x) { return G.TEN_LOAI[x]; }), dung: 0, dap: 'góc nhọn', khoa: 'loai60x' };
  };

  goc.TIGO = G;
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
