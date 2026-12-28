/* =====================================================================
   TIỆN ÍCH – HỌC THUỘC LÒNG: lõi phân tích bài, che dần, chấm bài gõ lại (25/12/2026)
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Cần TITV (tien-ich-tv.js), nên có TISO (đọc số).
   Kiểm bằng tools/tien-ich/kiem/kiem_thuoc_long.py.

   TITL.chuan(s)                 → văn bản đã dọn: chuẩn NFC, bỏ khoảng trắng thừa, gộp dòng trống liền nhau
   TITL.phanTich(s)              → { van, tho, dong[], dv[], nhom[], ve[], soChu, soTieng, soDong, soKho }
        dong[i] = { kho, tk: [{ t, k, dv }] }   tk: các mảnh của dòng (chữ, số, dấu, khoảng trắng); dv: chỉ số đơn vị che (chỉ có ở chữ và số)
        dv[i]   = { t, so, dong, nhom, ve, khoa[] }   một chữ (tiếng) hoặc một số; khoa: khóa so khớp (số được đọc ra tiếng)
        nhom    = các "dòng che": bài thơ lấy từng dòng thơ, bài văn xuôi lấy từng câu
        ve      = các vế: phần của dòng che nằm giữa hai dấu câu
   TITL.soChe(n, p)              → số đơn vị phải che ở mức p% (ít nhất 1; dưới 100% thì chừa lại ít nhất 1)
   TITL.che(pt, muc, kieu, hat)  → { an[], k, kieu }   muc: '25' | '50' | '75' | 'dau' | '100'; kieu: 'ngau' | 'cuoi' | 've'
        Cùng hạt giống và cùng kiểu thì chỗ che của mức 25% nằm trong mức 50%, mức 50% nằm trong mức 75%.
   TITL.cham(pt, go)             → { tong, dung, sai[], thua[], nham[], tyLe, sao }   chấm bài gõ lại: bỏ qua hoa thường, dấu câu, vị trí đặt dấu thanh
   ===================================================================== */
(function (goc) {
  'use strict';
  var V = goc.TITV || (typeof require !== 'undefined' ? require('./tien-ich-tv.js') : null);
  var S = goc.TISO || (typeof require !== 'undefined' ? require('./tien-ich-so.js') : null);
  var L = {};

  L.TOI_DA_CHU = 400;      /* bài dài hơn nên chia thành nhiều phần để học */
  L.TOI_DA_KI_TU = 4000;
  L.DONG_THO = 10;         /* bài có từ 2 dòng trở lên và không dòng nào quá 10 chữ thì coi là thơ */
  L.MUC = [
    { id: '25', ten: 'Che 1/4', phu: 'Làm quen' },
    { id: '50', ten: 'Che một nửa', phu: 'Nhớ từng ý' },
    { id: '75', ten: 'Che 3/4', phu: 'Gần thuộc' },
    { id: 'dau', ten: 'Chữ cái đầu', phu: 'Chỉ còn gợi ý' },
    { id: '100', ten: 'Che hết', phu: 'Thuộc làu' }
  ];
  L.KIEU = [
    { id: 'ngau', ten: 'Rải đều', phu: 'Che rải rác trong từng dòng' },
    { id: 'cuoi', ten: 'Cuối dòng', phu: 'Che dần từ cuối mỗi dòng' },
    { id: 've', ten: 'Cả vế', phu: 'Che trọn từng dòng, từng vế' }
  ];

  L.chuan = function (s) {
    s = String(s == null ? '' : s).normalize('NFC').replace(/\r\n?|\u2028|\u2029/g, '\n').replace(/[\t\u00a0\u2000-\u200b\u202f\u3000\ufeff]/g, ' ');
    var dong = s.split('\n').map(function (d) { return d.replace(/ {2,}/g, ' ').trim(); }), ra = [], i;
    for (i = 0; i < dong.length; i++) {
      if (dong[i]) ra.push(dong[i]);
      else if (ra.length && ra[ra.length - 1] !== '') ra.push('');
    }
    while (ra.length && ra[ra.length - 1] === '') ra.pop();
    return ra.join('\n');
  };

  var KET_CAU = '.!?…', NGAT_VE = ',;:.!?…–—()';
  function khoaSo(t) {   /* số viết bằng chữ số → khóa của từng tiếng khi đọc */
    if (S && /^\d{1,15}$/.test(t)) return S.doc(S.bo0(t)).split(/\s+/).filter(Boolean).map(V.khoa);
    if (S && /^\d{1,3}(\.\d{3}){1,4}$/.test(t)) return S.doc(S.bo0(t.replace(/\./g, ''))).split(/\s+/).filter(Boolean).map(V.khoa);
    return [t];
  }
  L.khoaSo = khoaSo;

  L.phanTich = function (s) {
    var van = L.chuan(s), pt = { van: van, tho: false, dong: [], dv: [], nhom: [], ve: [], soChu: 0, soTieng: 0, soDong: 0, soKho: 0 };
    if (!van) return pt;
    var tho = van.split('\n'), kho = 0, coDong = false, toiDa = 0, i;
    tho.forEach(function (d) {
      if (!d) { if (coDong) kho++; coDong = false; return; }
      coDong = true;
      var tk = V.tach(d).map(function (x) { return { t: x.t, k: x.k, dv: -1 }; }), n = 0;
      tk.forEach(function (x) { if (x.k === 'tieng' || x.k === 'so') n++; });
      if (n > toiDa) toiDa = n;
      pt.dong.push({ kho: kho, tk: tk });
    });
    pt.soDong = pt.dong.length; pt.soKho = pt.dong.length ? pt.dong[pt.dong.length - 1].kho + 1 : 0;
    pt.tho = pt.soDong >= 2 && toiDa <= L.DONG_THO;
    /* đơn vị che, dòng che (nhóm), vế */
    var nhom = -1, ve = -1, moNhom = true, moVe = true;
    pt.dong.forEach(function (dg, di) {
      moNhom = true; moVe = true;                                   /* xuống dòng luôn ngắt nhóm và ngắt vế */
      dg.tk.forEach(function (x, j) {
        if (x.k === 'tieng' || x.k === 'so') {
          if (moNhom) { nhom++; pt.nhom.push([]); moNhom = false; moVe = true; }
          if (moVe) { ve++; pt.ve.push([]); moVe = false; }
          x.dv = pt.dv.length;
          pt.nhom[nhom].push(x.dv); pt.ve[ve].push(x.dv);
          pt.dv.push({ t: x.t, so: x.k === 'so', dong: di, nhom: nhom, ve: ve, khoa: x.k === 'so' ? khoaSo(x.t) : [V.khoa(x.t)] });
        } else if (x.k === 'dau') {
          var c = x.t, truoc = j > 0 ? dg.tk[j - 1].k : 'trang', sau = j < dg.tk.length - 1 ? dg.tk[j + 1].k : 'trang';
          if (c === '-' ? (truoc === 'trang' && sau === 'trang') : NGAT_VE.indexOf(c) >= 0) moVe = true;      /* gạch nối trong từ (ra-đi-ô) không ngắt vế */
          if (!pt.tho && KET_CAU.indexOf(c) >= 0) moNhom = true;                                               /* văn xuôi: hết câu thì sang dòng che mới */
        }
      });
    });
    pt.soChu = pt.dv.length;
    pt.soTieng = V.demTieng(van).tieng;
    for (i = 0; i < pt.dv.length; i++) pt.dv[i].vt = pt.nhom[pt.dv[i].nhom].indexOf(i);
    return pt;
  };

  L.soChe = function (n, p) {
    if (n <= 0) return 0;
    var k = Math.floor(n * p / 100 + 0.5);
    if (k < 1) k = 1;
    if (p < 100 && n >= 2 && k > n - 1) k = n - 1;
    return k;
  };

  /* Thứ tự che của từng kiểu: đơn vị đứng trước bị che trước. */
  L.thuTu = function (pt, kieu, hat) {
    var khoa = [], R = V.ngau(hat);
    pt.nhom.forEach(function (g) {
      var n = g.length;
      if (kieu === 'cuoi') { g.forEach(function (dv, r) { khoa.push([(n - 1 - r + 0.5) / n, dv]); }); return; }
      var u = R(), hv;
      if (n === 1) { khoa.push([u, g[0]]); return; }
      hv = R.tron(g.slice(1)); hv.push(g[0]);                       /* chữ đầu dòng là mốc gợi nhớ: che sau cùng */
      hv.forEach(function (dv, r) { khoa.push([(r + u) / n, dv]); });
    });
    khoa.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return khoa.map(function (x) { return x[1]; });
  };
  L.thuTuVe = function (pt, hat) {   /* vế thứ 2, 4, 6… che trước (xáo trộn), rồi tới vế thứ 3, 5, 7…, vế đầu bài che sau cùng */
    var R = V.ngau(hat), le = [], chan = [], i;
    for (i = 1; i < pt.ve.length; i++) (i % 2 ? le : chan).push(i);
    return R.tron(le).concat(R.tron(chan), pt.ve.length ? [0] : []);
  };

  L.che = function (pt, muc, kieu, hat) {
    var n = pt.dv.length, an = [], i, k, m;
    muc = String(muc);
    for (i = 0; i < n; i++) an.push(false);
    if (muc === 'dau' || muc === '100') { for (i = 0; i < n; i++) an[i] = true; return { an: an, k: n, kieu: kieu }; }
    k = L.soChe(n, +muc);
    if (kieu === 've' && pt.ve.length >= 2) {
      var tt = L.thuTuVe(pt, hat), tong = 0, tot = 0, lech = Infinity;
      for (m = 1; m <= pt.ve.length - 1; m++) {
        tong += pt.ve[tt[m - 1]].length;
        if (Math.abs(tong - k) < lech) { lech = Math.abs(tong - k); tot = m; }
      }
      k = 0;
      for (m = 0; m < tot; m++) pt.ve[tt[m]].forEach(function (dv) { an[dv] = true; k++; });
      return { an: an, k: k, kieu: 've' };
    }
    var kieuThuc = kieu === 've' ? 'cuoi' : kieu === 'cuoi' ? 'cuoi' : 'ngau', thu = L.thuTu(pt, kieuThuc, hat);
    for (i = 0; i < k; i++) an[thu[i]] = true;
    return { an: an, k: k, kieu: kieuThuc };
  };

  /* Chữ gợi ý ở mức "Chữ cái đầu": chữ cái (hoặc chữ số) đầu tiên của đơn vị. */
  L.chuDau = function (t) { var m = /^[\p{L}\p{N}]\p{M}*/u.exec(String(t).normalize('NFC')); return m ? m[0] : String(t).charAt(0); };

  L.cham = function (pt, go) {
    var A = [], cua = [], B = [], manh = [], cuaGo = [], n = pt.dv.length, i;
    pt.dv.forEach(function (d, di) { d.khoa.forEach(function (k) { A.push(k); cua.push(di); }); });
    V.tach(L.chuan(go)).forEach(function (x) {                      /* manh: các chữ, số đã gõ; cuaGo[j]: khóa thứ j thuộc mảnh nào */
      if (x.k === 'tieng') { B.push(V.khoa(x.t)); cuaGo.push(manh.length); manh.push(x.t); }
      else if (x.k === 'so') { khoaSo(x.t).forEach(function (k) { B.push(k); cuaGo.push(manh.length); }); manh.push(x.t); }
    });
    var ops = V.khop(A, B), khop = [], khopGo = [], sai = [], thua = [], nham = [], dung = 0;
    for (i = 0; i < n; i++) khop.push(0);
    for (i = 0; i < manh.length; i++) khopGo.push(0);
    ops.forEach(function (o) { if (o.k === '=') { khop[cua[o.i]]++; khopGo[cuaGo[o.j]]++; } });
    for (i = 0; i < n; i++) { var ok = khop[i] === pt.dv[i].khoa.length; sai.push(!ok); if (ok) dung++; }
    /* gom từng đoạn lệch nằm giữa hai chỗ khớp: đơn vị của bài bị thiếu và mảnh gõ không khớp → cặp "gõ nhầm" */
    var thieu = [], du = [];
    function them(ds, x) { if (ds.indexOf(x) < 0) ds.push(x); }
    function chot() {
      var t = thieu.filter(function (dv) { return sai[dv]; }), g = du.filter(function (m) { return !khopGo[m]; });
      if (t.length && g.length && t.length <= 4 && g.length <= 4) nham.push({ dv: t, go: g.map(function (m) { return manh[m]; }) });   /* đoạn lệch dài thì coi là thiếu và thừa, không ghép cặp */
      else g.forEach(function (m) { thua.push(manh[m]); });
      thieu = []; du = [];
    }
    ops.forEach(function (o) {
      if (o.k === '=') chot();
      else if (o.k === '-') them(thieu, cua[o.i]);
      else them(du, cuaGo[o.j]);
    });
    chot();
    var tyLe = n ? dung / n : 0, soGo = manh.length, soThua = thua.length + nham.reduce(function (a, x) { return a + Math.max(0, x.go.length - x.dv.length); }, 0);
    return { tong: n, dung: dung, sai: sai, thua: thua, nham: nham, soGo: soGo, soThua: soThua, tyLe: tyLe,
      sao: !n || !soGo ? 0 : tyLe >= 0.95 && soThua <= Math.max(1, Math.floor(n * 0.05)) ? 3 : tyLe >= 0.8 ? 2 : tyLe >= 0.5 ? 1 : 0 };
  };
  /* Dạng gọi bằng văn bản, tiện cho bộ kiểm chạy trong Node. */
  L.cheVan = function (s, muc, kieu, hat) { return L.che(L.phanTich(s), muc, kieu, hat); };
  L.chamVan = function (s, go) { return L.cham(L.phanTich(s), go); };

  /* Bài mẫu do Góc Học Tập tự soạn (không lấy từ sách giáo khoa), xếp theo độ dài yêu cầu học thuộc của từng lớp. */
  L.MAU = [
    { id: 'nang-som', lop: 1, ten: 'Nắng sớm', loai: 'Thơ 4 chữ', van: 'Nắng lên bên cửa\nGọi bé dậy mau\nChim ca ngoài ngõ\nGió đùa hàng cau\n\nBé chào nắng sớm\nBé chào cỏ hoa\nKhoác chiếc cặp nhỏ\nĐến trường cùng ba' },
    { id: 'cay-bang', lop: 2, ten: 'Cây bàng sân trường', loai: 'Thơ 5 chữ', van: 'Cây bàng giữa sân trường\nXoè tán như chiếc ô\nGiờ chơi em ngồi mát\nNghe chim hót líu lo\n\nThu sang lá bàng đỏ\nĐông về cành trơ trụi\nXuân đến chồi non nhú\nHè lại xanh mát rượi' },
    { id: 'san-truong', lop: 2, ten: 'Buổi sáng ở sân trường', loai: 'Đoạn văn', van: 'Buổi sáng, sân trường rộn rã tiếng cười. Những chiếc lá bàng còn ướt sương đêm. Bác trống đứng im trên giá, chờ giờ vào lớp. Chúng em xếp hàng ngay ngắn, chào lá cờ đỏ tung bay trong nắng sớm.' },
    { id: 'goc-hoc-tap', lop: 3, ten: 'Góc học tập của em', loai: 'Thơ 5 chữ', van: 'Em có góc học tập\nKê sát bên cửa sổ\nChiếc bàn con be bé\nNgăn nắp từng chồng vở\n\nChiếc đèn như mắt sáng\nThức cùng em mỗi tối\nBút chì ngoan nằm ngủ\nTrong hộp gỗ thơm mới\n\nNgoài kia trăng đã lên\nBài cô giao đã xong\nEm khép trang sách lại\nNghe vui cả cõi lòng' },
    { id: 'dong-song', lop: 4, ten: 'Dòng sông quê em', loai: 'Thơ lục bát', van: 'Quê em có một dòng sông\nBốn mùa nước chảy mênh mông hiền hoà\nBình minh nắng rải như hoa\nCon đò chở khách lại qua đôi bờ\nTrưa hè nước mát như mơ\nHàng tre soi bóng lơ thơ mái đầu\nChiều về lũ trẻ chăn trâu\nTắm sông té nước, gọi nhau reo hò\nĐêm trăng sông hát nhỏ to\nRu em giấc ngủ thơm tho hương đồng\nMai này đi khắp tây đông\nEm luôn nhớ mãi dòng sông quê nhà' },
    { id: 'trang-sach', lop: 5, ten: 'Trang sách của em', loai: 'Thơ lục bát', van: 'Mở trang sách nhỏ em xem\nBao điều mới lạ như đêm đầy sao\nSách đưa em tới trời cao\nNgắm vì tinh tú, bay vào không gian\nSách cùng em vượt non ngàn\nGặp người xưa giữ giang san nước nhà\nSách như người bạn hiền hoà\nDạy em biết sống thật thà, yêu thương\nMỗi trang là một con đường\nDẫn em đi khắp bốn phương đất trời\nSách ơi, sách chẳng nói lời\nMà sao thắp sáng một đời tuổi thơ\nEm nâng niu những ước mơ\nGiữ gìn trang sách như chờ ngày mai' },
    { id: 'chu-vi', lop: 3, ten: 'Quy tắc tính chu vi hình chữ nhật', loai: 'Ghi nhớ', van: 'Muốn tính chu vi hình chữ nhật, ta lấy chiều dài cộng với chiều rộng (cùng đơn vị đo) rồi nhân với 2.' }
  ];
  /* Yêu cầu học thuộc lòng theo Chương trình môn Ngữ văn 2018 (Thông tư 32/2018/TT-BGDĐT): số đoạn, bài tối thiểu và độ dài mỗi đoạn, bài (chữ). */
  L.YEU_CAU = { 1: { bai: '4–5', chu: '30–40' }, 2: { bai: 'ít nhất 6', chu: '30–45' }, 3: { bai: 'ít nhất 8', chu: 'khoảng 60' }, 4: { bai: 'ít nhất 10', chu: 'khoảng 80' }, 5: { bai: '10–12', chu: 'khoảng 100' } };

  goc.TITL = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
