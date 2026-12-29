/* =====================================================================
   TIỆN ÍCH – SỔ TAY KIẾN THỨC TIẾNG VIỆT lớp 2–5: lõi tra thẻ và sinh câu tự kiểm tra 3 mức (25/12/2026)
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Dữ liệu: tien-ich-so-tay-dl.js (tự sinh từ du_lieu_so_tay.py).
   Kiểm bằng tools/tien-ich/kiem/kiem_so_tay.py.

   TIST.NHOM[] → { id, ten }      TIST.THE[] → { id, lop[], nhom, ten, dn, nho, vd[] }      TIST.MUC[] → 3 mức tự kiểm tra
   TIST.the(id)                        → thẻ theo id
   TIST.tim(q, { lop, nhom })          → các thẻ khớp từ khóa (không phân biệt dấu, hoa thường), lọc theo lớp và nhóm
   TIST.DANG['<lớp>-<mức>']            → tên các dạng câu hỏi của lớp và mức đó
   TIST.taoCau(lop, muc, hat, dang)    → một câu hỏi; cùng hạt giống thì cùng câu hỏi; dang (không bắt buộc): chỉ số dạng
        chung: { kieu, dang, lop, muc, de, goi, giai, the, khoa, dl }
        dang 'chon': luaChon[], dung (chỉ số), cot
        dang 'xep':  nhom[], ngan[], cac[{ t, n }]      xếp từng mục t vào nhóm thứ n
        dang 'sap':  manh[], thuTu[], cau               xếp manh[thuTu[0]], manh[thuTu[1]]… thành câu
   TIST.taoDe(lop, muc, hat, n)        → n câu hỏi khác nhau, các dạng xoay vòng (dùng cho phiếu in)
   Trong de, giai và các lựa chọn: phần giữa hai dấu * là phần cần làm nổi; dấu xuống dòng tách lời hỏi với câu văn được hỏi.
   ===================================================================== */
(function (goc) {
  'use strict';
  var D = goc.TIST_DL || (typeof require === 'function' ? require('./tien-ich-so-tay-dl.js') : null);
  var T = {}, B = D.B;
  T.NHOM = D.NHOM; T.THE = D.THE; T.NGAN_HANG = B;
  T.MUC = [{ id: '1', ten: 'Mức 1', phu: 'Nhận biết' }, { id: '2', ten: 'Mức 2', phu: 'Phân loại' }, { id: '3', ten: 'Mức 3', phu: 'Đặt câu' }];
  T.LOP = [2, 3, 4, 5];

  function boDau(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim(); }
  T.boDau = boDau;
  var theoId = {}, tenNhom = {};
  T.THE.forEach(function (t) { theoId[t.id] = t; });
  T.NHOM.forEach(function (n) { tenNhom[n.id] = n.ten; });
  T.the = function (id) { return theoId[id] || null; };
  T.tenNhom = function (id) { return tenNhom[id] || ''; };
  T.tim = function (q, o) {
    o = o || {}; var k = boDau(q), lop = +o.lop || 0, nhom = o.nhom || '';
    return T.THE.filter(function (t) {
      if (lop && t.lop.indexOf(lop) < 0) return false;
      if (nhom && t.nhom !== nhom) return false;
      if (!k) return true;
      return boDau([t.ten, tenNhom[t.nhom], t.dn, t.nho, t.vd.join(' ')].join(' ').replace(/\*/g, '')).indexOf(k) >= 0;
    });
  };

  /* ====================== SỐ NGẪU NHIÊN CÓ HẠT GIỐNG ====================== */
  function ngau(hat) {
    var h = (hat >>> 0) || 1;
    function f() { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return ((h >>> 8) & 0xffffff) / 16777216; }
    f.so = function (n) { return Math.floor(f() * n); };
    f.chon = function (ds) { return ds[Math.floor(f() * ds.length)]; };
    f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    f.lay = function (ds, n) { return f.tron(ds).slice(0, n); };
    return f;
  }
  T.ngau = ngau;

  /* ====================== KHUÔN CÂU HỎI ====================== */
  function thuong(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function chon(R, o) {          /* o.dap: đáp án đúng, o.sai: các lựa chọn sai; thứ tự được trộn */
    o.dang = 'chon'; o.luaChon = R.tron([o.dap].concat(o.sai)); o.dung = o.luaChon.indexOf(o.dap); delete o.sai; return o;
  }
  function chonCD(o) { o.dang = 'chon'; o.dung = o.luaChon.indexOf(o.dap); return o; }      /* các lựa chọn giữ nguyên thứ tự */
  function xep(R, o) {           /* o.kho: [[mục của nhóm 0…], [mục của nhóm 1…]…]; lấy o.soMuc mục, nhóm nào cũng có mặt → o.cac: [{ t, n }] */
    var muc = [], con = [];
    o.kho.forEach(function (ds, n) { var tr = R.tron(ds); muc.push({ t: tr[0], n: n }); tr.slice(1).forEach(function (t) { con.push({ t: t, n: n }); }); });
    muc = R.tron(muc.concat(R.tron(con).slice(0, o.soMuc - muc.length)));
    o.dang = 'xep'; o.cac = muc; o.khoa = o.kieu + ':' + muc.map(function (m) { return m.t; }).sort().join('|');
    delete o.kho; delete o.soMuc;
    return o;
  }
  function sap(R, o) {           /* o.m: các mảnh theo đúng thứ tự; đưa ra theo thứ tự đã trộn, không trùng thứ tự đúng */
    var n = o.m.length, goc0 = [], tr, i;
    for (i = 0; i < n; i++) goc0.push(i);
    do { tr = R.tron(goc0); } while (n > 1 && tr.join() === goc0.join());
    o.dang = 'sap'; o.manh = tr.map(function (k) { return o.m[k]; });
    o.thuTu = goc0.map(function (k) { return tr.indexOf(k); });
    o.cau = o.m.join(' '); o.khoa = o.kieu + ':' + o.cau;
    delete o.m;
    return o;
  }
  function nhay(s) { return '“' + s + '”'; }

  /* ====================== BẢNG TÊN ====================== */
  var TU2 = { ds: [B.suVat, B.hoatDong, B.dacDiem], ten: ['Từ chỉ sự vật', 'Từ chỉ hoạt động', 'Từ chỉ đặc điểm'], ngan: ['Sự vật', 'Hoạt động', 'Đặc điểm'], the: ['tu-su-vat', 'tu-hoat-dong', 'tu-dac-diem'],
    hoi: ['trả lời câu hỏi Ai? Cái gì? Con gì?', 'trả lời câu hỏi Làm gì?', 'trả lời câu hỏi Thế nào?'],
    goi: 'Từ chỉ sự vật trả lời câu hỏi Ai? Cái gì? Con gì? Từ chỉ hoạt động trả lời câu hỏi Làm gì? Từ chỉ đặc điểm trả lời câu hỏi Thế nào?' };
  var TU4 = { ds: [B.danhTu, B.dongTu, B.tinhTu], ten: ['Danh từ', 'Động từ', 'Tính từ'], ngan: ['Danh từ', 'Động từ', 'Tính từ'], the: ['danh-tu', 'dong-tu', 'tinh-tu'],
    hoi: ['chỉ sự vật', 'chỉ hoạt động, trạng thái', 'chỉ đặc điểm'],
    goi: 'Danh từ chỉ sự vật. Động từ chỉ hoạt động, trạng thái. Tính từ chỉ đặc điểm.' };
  var CAU2 = { ds: [B.cauGioiThieu, B.cauHoatDong, B.cauDacDiem], ten: ['Câu giới thiệu', 'Câu nêu hoạt động', 'Câu nêu đặc điểm'], ngan: ['Giới thiệu', 'Hoạt động', 'Đặc điểm'],
    the: ['cau-gioi-thieu', 'cau-hoat-dong', 'cau-dac-diem'], ly: ['câu có từ “là” để giới thiệu', 'câu kể về việc làm', 'câu nói về đặc điểm'],
    goi: 'Câu giới thiệu thường có từ “là”. Câu nêu hoạt động có từ chỉ hoạt động. Câu nêu đặc điểm có từ chỉ đặc điểm.' };
  var CAU3 = { ds: [B.cauKe, B.cauHoi, B.cauKhien, B.cauCam], ten: ['Câu kể', 'Câu hỏi', 'Câu khiến', 'Câu cảm'], the: ['cau-ke', 'cau-hoi', 'cau-khien', 'cau-cam'],
    ly: ['câu dùng để kể, tả, giới thiệu', 'câu dùng để hỏi điều chưa biết', 'câu nêu yêu cầu, đề nghị', 'câu bộc lộ cảm xúc'],
    goi: 'Câu kể dùng để kể, tả, cuối câu có dấu chấm. Câu hỏi có dấu chấm hỏi. Câu khiến nêu yêu cầu, thường có hãy, đừng, nhé. Câu cảm bộc lộ cảm xúc, thường có ôi, quá, lắm.' };
  var LOAI_TN = { tg: 'Thời gian', nc: 'Nơi chốn', nn: 'Nguyên nhân', md: 'Mục đích', pt: 'Phương tiện' }, MA_TN = ['tg', 'nc', 'nn', 'md', 'pt'];
  var HOI_TN = { tg: 'Khi nào?', nc: 'Ở đâu?', nn: 'Vì sao?', md: 'Để làm gì?', pt: 'Bằng gì?' };
  var GOI_TN = 'Khi nào: thời gian. Ở đâu: nơi chốn. Vì sao: nguyên nhân. Để làm gì: mục đích. Bằng gì: phương tiện.';
  var LOAI5 = ['danh', 'dong', 'tinh', 'dai', 'ket'], TEN5 = { danh: 'Danh từ', dong: 'Động từ', tinh: 'Tính từ', dai: 'Đại từ', ket: 'Kết từ' };
  var THE5 = { danh: 'danh-tu', dong: 'dong-tu', tinh: 'tinh-tu', dai: 'dai-tu', ket: 'ket-tu' };
  var GOI5 = 'Đại từ dùng để xưng hô, để hỏi, để thay thế. Kết từ dùng để nối. Danh từ chỉ sự vật, động từ chỉ hoạt động, trạng thái, tính từ chỉ đặc điểm.';
  var TU_TU = { ten: ['So sánh', 'Nhân hoá', 'Điệp từ, điệp ngữ'], ds: [B.soSanh, B.nhanHoa, B.diep], the: ['so-sanh', 'nhan-hoa', 'diep-tu'],
    ly: ['Câu có từ so sánh “như”.', 'Sự vật được gọi hoặc tả bằng từ ngữ vốn dùng cho người.', 'Từ ngữ được lặp lại nhiều lần để nhấn mạnh.'] };
  var LK = { ma: ['lap', 'noi', 'the'], ten: { lap: 'Lặp lại từ ngữ', noi: 'Dùng từ ngữ nối', the: 'Dùng từ ngữ thay thế' } };
  var GOI_DAU = { 2: 'Cuối câu kể, câu giới thiệu đặt dấu chấm. Cuối câu hỏi đặt dấu chấm hỏi. Cuối câu bộc lộ cảm xúc đặt dấu chấm than. Các từ ngữ cùng loại đứng liền nhau ngăn cách bằng dấu phẩy.',
    3: 'Dấu hai chấm báo hiệu phần liệt kê, phần giải thích hoặc lời nói trực tiếp. Câu hỏi có dấu chấm hỏi; câu khiến, câu cảm thường có dấu chấm than.',
    4: 'Trạng ngữ đứng đầu câu ngăn cách với chủ ngữ và vị ngữ bằng dấu phẩy. Dấu gạch ngang nối các từ ngữ trong một liên danh.',
    5: 'Các vế của câu ghép có thể ngăn cách bằng dấu phẩy. Dấu gạch ngang đánh dấu bộ phận chú thích, giải thích.' };
  var GOI_VH = { 2: 'Tên riêng Việt Nam: viết hoa chữ cái đầu của mỗi tiếng.', 4: 'Tên cơ quan, tổ chức: viết hoa chữ cái đầu của mỗi bộ phận tạo thành tên.',
    5: 'Tên nước ngoài phiên âm: viết hoa chữ cái đầu của mỗi bộ phận, các tiếng trong một bộ phận nối bằng dấu gạch nối. Tên đọc theo âm Hán Việt viết như tên riêng Việt Nam.' };
  var LY_VH = { vn: 'Tên riêng Việt Nam viết hoa chữ cái đầu của mỗi tiếng.', cq: 'Tên cơ quan, tổ chức viết hoa chữ cái đầu của mỗi bộ phận tạo thành tên.',
    pa: 'Tên nước ngoài phiên âm viết hoa chữ cái đầu của mỗi bộ phận; các tiếng trong một bộ phận nối bằng dấu gạch nối.', hv: 'Tên nước ngoài đọc theo âm Hán Việt viết như tên riêng Việt Nam.' };
  var THE_VH = { vn: 'viet-hoa-ten-rieng', cq: 'viet-hoa-co-quan', pa: 'viet-hoa-nuoc-ngoai', hv: 'viet-hoa-nuoc-ngoai' };
  var GOI_SAP = { 2: 'Từ ngữ viết hoa đứng đầu câu. Từ ngữ có dấu chấm đứng cuối câu.', 3: 'Từ ngữ viết hoa đứng đầu câu. Từ ngữ có dấu chấm câu đứng cuối câu.',
    4: 'Trạng ngữ đứng đầu câu, sau nó có dấu phẩy. Tiếp theo là chủ ngữ rồi đến vị ngữ.', 5: 'Mỗi vế câu có đủ chủ ngữ và vị ngữ. Kết từ hoặc dấu phẩy nằm giữa hai vế.' };

  /* từ nhiễu cho câu hỏi về nghĩa: lấy ở cặp khác trường nghĩa, không chung tiếng với cặp được hỏi, mỗi cặp tối đa một từ */
  function tiengChung(a, b) { var x = a.toLowerCase().split(' '), y = b.toLowerCase().split(' '); return x.some(function (t) { return y.indexOf(t) >= 0; }); }
  function nhieuNghia(R, p, kho) {
    var ung = R.tron(kho.filter(function (x) { return x[2] !== p[2]; })), ra = [], i, c, k, t;
    for (i = 0; i < ung.length && ra.length < 3; i++) {
      c = ung[i]; k = R.so(2); t = c[k];
      if (tiengChung(t, p[0]) || tiengChung(t, p[1])) { t = c[1 - k]; if (tiengChung(t, p[0]) || tiengChung(t, p[1])) continue; }
      if (ra.indexOf(t) < 0) ra.push(t);
    }
    return ra;
  }
  function cauTP(c, k) {          /* câu từ một hàng thành phần câu, làm nổi bộ phận k (0 trạng ngữ, 2 chủ ngữ, 3 vị ngữ; -1: không làm nổi) */
    function d(i) { return i === k ? '*' + c[i] + '*' : c[i]; }
    return (c[0] ? d(0) + ', ' : '') + d(2) + ' ' + d(3) + '.';
  }
  T.cauThanhPhan = cauTP;
  T.duLieu = function () { return { NHOM: T.NHOM, THE: T.THE, B: B, DANG: T.DANG, MUC: T.MUC, LOP: T.LOP }; };

  /* ====================== CÁC DẠNG CÂU HỎI ====================== */
  var G = {};
  function tuNhan(kieu, X, cauHoi) {
    return function (R) { var n = R.so(3), t = R.chon(X.ds[n]);
      return chonCD({ kieu: kieu, de: 'Từ *' + t + '* ' + cauHoi, luaChon: X.ten.slice(), dap: X.ten[n], cot: 1, goi: X.goi, giai: nhay(t) + ' là ' + thuong(X.ten[n]) + ': ' + X.hoi[n] + '.', the: X.the[n], khoa: kieu + ':' + t, dl: { t: t } }); };
  }
  function tuXep(kieu, X, de, the) {
    return function (R) { return xep(R, { kieu: kieu, de: de, nhom: X.ten.slice(), ngan: X.ngan.slice(), kho: X.ds, soMuc: 6, goi: X.goi, giai: X.goi, the: the }); };
  }
  function cauNhan(kieu, X) {
    return function (R) { var n = R.so(X.ds.length), c = R.chon(X.ds[n]);
      return chonCD({ kieu: kieu, de: 'Câu sau thuộc kiểu câu nào?\n' + nhay(c), luaChon: X.ten.slice(), dap: X.ten[n], cot: X.ten.length === 4 ? 2 : 1, goi: X.goi, giai: 'Đây là ' + thuong(X.ten[n]) + ': ' + X.ly[n] + '.', the: X.the[n], khoa: kieu + ':' + c, dl: { c: c } }); };
  }
  function tu2Tim(R) {
    var n = R.so(3), a = (n + 1) % 3, b = (n + 2) % 3, dap = R.chon(TU2.ds[n]), s1 = R.chon(TU2.ds[a]), s2 = R.chon(TU2.ds[b]), s3;
    do { s3 = R.chon(TU2.ds[R.so(2) ? a : b]); } while (s3 === s1 || s3 === s2);
    return chon(R, { kieu: 'tu2-tim', de: 'Từ nào là ' + thuong(TU2.ten[n]) + '?', dap: dap, sai: [s1, s2, s3], cot: 2, goi: TU2.goi, giai: nhay(dap) + ' là ' + thuong(TU2.ten[n]) + ': ' + TU2.hoi[n] + '.', the: TU2.the[n],
      khoa: 'tu2-tim:' + n + ':' + [dap, s1, s2, s3].sort().join('|'), dl: { n: n } });
  }
  function sapCau(lop) {
    return function (R) { var d = R.chon(B.sap[lop]);
      return sap(R, { kieu: 'sap', de: lop === 4 ? 'Sắp xếp các từ ngữ thành câu có trạng ngữ đứng đầu.' : lop === 5 ? 'Sắp xếp các từ ngữ thành một câu ghép.' : 'Sắp xếp các từ ngữ thành câu.', m: d.m.slice(), goi: GOI_SAP[lop], giai: 'Câu đúng: ' + d.m.join(' '), the: d.the }); };
  }
  function dauDien(lop) {
    var ds = B.dienDau.filter(function (x) { return x[0] === lop; });
    function nhan(k) { return B.tenDau[k] + ' ( ' + k + ' )'; }
    return function (R) { var d = R.chon(ds);
      return chonCD({ kieu: 'dau-dien', de: 'Chọn dấu câu điền vào ô trống.\n' + nhay(d[1]), luaChon: d[3].map(nhan), dap: nhan(d[2]), cot: 2, goi: GOI_DAU[lop], giai: 'Câu đúng: ' + d[1].replace('▢', d[2]), the: d[4], khoa: 'dau-dien:' + d[1], dl: { c: d[1], d: d[2] } }); };
  }
  function chinhTa(R) {
    var d = R.chon(B.chinhTa);
    return chonCD({ kieu: 'chinh-ta', de: 'Chọn chữ điền vào chỗ trống.\n' + nhay(d[0]), luaChon: d[2].slice(), dap: d[1], cot: 2, goi: 'Trước i, e, ê viết k, gh, ngh. Trước các âm còn lại viết c, g, ng.',
      giai: 'Viết đúng: ' + d[0].replace(/___/g, d[1]) + '. Trước i, e, ê viết k, gh, ngh; trước các âm còn lại viết c, g, ng.', the: 'c-k', khoa: 'chinh-ta:' + d[0], dl: { t: d[0] } });
  }
  function vietHoa(lop) {
    var ds = B.vietHoa.filter(function (x) { return x[0] === lop; });
    return function (R) { var d = R.chon(ds);
      return chon(R, { kieu: 'viet-hoa', de: 'Cách viết nào đúng cho ' + d[1] + '?', dap: d[2], sai: d[3].slice(), cot: 1, goi: GOI_VH[lop], giai: 'Viết đúng: ' + d[2] + '. ' + LY_VH[d[4]], the: THE_VH[d[4]], khoa: 'viet-hoa:' + d[2], dl: { t: d[2] } }); };
  }
  function giongNghia(R) {
    var p = R.chon(B.giongNghia), k = R.so(2);
    return chon(R, { kieu: 'giong-nghia', de: 'Từ nào có nghĩa giống với từ *' + p[k] + '*?', dap: p[1 - k], sai: nhieuNghia(R, p, B.traiNghia), cot: 2, goi: 'Thử thay từ ấy vào một câu: câu vẫn giữ nghĩa thì hai từ có nghĩa giống nhau.',
      giai: nhay(p[0]) + ' và ' + nhay(p[1]) + ' có nghĩa giống nhau.', the: 'tu-giong-nghia', khoa: 'giong-nghia:' + p[k], dl: { t: p[k] } });
  }
  function traiNghia(R) {
    var p = R.chon(B.traiNghia), k = R.so(2);
    return chon(R, { kieu: 'trai-nghia', de: 'Từ nào có nghĩa trái ngược với từ *' + p[k] + '*?', dap: p[1 - k], sai: nhieuNghia(R, p, B.giongNghia), cot: 2, goi: 'Hai từ có nghĩa trái ngược nhau nói về hai điều ngược hẳn nhau.',
      giai: nhay(p[0]) + ' và ' + nhay(p[1]) + ' có nghĩa trái ngược nhau.', the: 'tu-trai-nghia', khoa: 'trai-nghia:' + p[k], dl: { t: p[k] } });
  }
  function nghiaXep(R) {
    function cap(p) { return p[0] + ' – ' + p[1]; }
    return xep(R, { kieu: 'nghia-xep', de: 'Mỗi cặp từ sau có nghĩa giống nhau hay trái ngược nhau?', nhom: ['Nghĩa giống nhau', 'Nghĩa trái ngược nhau'], ngan: ['Giống nhau', 'Trái ngược'], kho: [B.giongNghia.map(cap), B.traiNghia.map(cap)], soMuc: 6,
      goi: 'Hai từ dùng thay cho nhau được là có nghĩa giống nhau. Hai từ nói về hai điều ngược hẳn nhau là có nghĩa trái ngược nhau.', giai: 'Hai từ dùng thay cho nhau được là có nghĩa giống nhau. Hai từ nói về hai điều ngược hẳn nhau là có nghĩa trái ngược nhau.', the: 'tu-giong-nghia' });
  }
  function soSanhTim(R) {
    var dap = R.chon(B.soSanh), sai = R.lay(B.khongTuTu, 3);
    return chon(R, { kieu: 'so-sanh-tim', de: 'Câu nào có hình ảnh so sánh?', dap: dap, sai: sai, cot: 1, goi: 'Câu có hình ảnh so sánh thường có từ: như, tựa, giống.', giai: 'Câu ' + nhay(dap) + ' có từ so sánh “như”.', the: 'so-sanh',
      khoa: 'so-sanh-tim:' + [dap].concat(sai).sort().join('|'), dl: {} });
  }
  function tacDung(lop, dau) {
    var ds = B.tacDung.filter(function (x) { return x[0] === lop; }), lc = B.cacTacDung[lop];
    return function (R) { var d = R.chon(ds);
      return chonCD({ kieu: lop === 3 ? 'hai-cham' : 'gach-ngang', de: dau + ' trong câu sau có tác dụng gì?\n' + nhay(d[1]), luaChon: lc.slice(), dap: d[2], cot: 1,
        goi: lop === 3 ? 'Em xem phần đứng sau dấu hai chấm là lời nói, là các thứ được kể ra hay là lời giải thích.' : 'Em xem dấu gạch ngang đứng ở đầu dòng, đứng giữa hai tên riêng hay bao quanh một lời giải thích.',
        giai: d[2] + '.', the: d[3], khoa: 'tac-dung:' + d[1], dl: { c: d[1] } }); };
  }
  function traiNghiaCau(R) {
    var d = R.chon(B.cauTraiNghia), p = B.traiNghia.filter(function (x) { return (x[0] === d[1] && x[1] === d[2]) || (x[1] === d[1] && x[0] === d[2]); })[0];
    return chon(R, { kieu: 'trai-nghia-cau', de: 'Chọn từ có nghĩa trái ngược với từ *' + d[1] + '* để hoàn thành câu.\n' + nhay(d[0]), dap: d[2], sai: nhieuNghia(R, p, B.traiNghia.filter(function (x) { return x !== p; })), cot: 2,
      goi: 'Em tìm từ nói điều ngược lại với từ in đậm.', giai: 'Câu đúng: ' + d[0].replace('___', d[2]), the: 'tu-trai-nghia', khoa: 'trai-nghia-cau:' + d[0], dl: { c: d[0] } });
  }
  function soSanhHoan(R) {
    var d = R.chon(B.hoanSoSanh);
    return chon(R, { kieu: 'so-sanh-hoan', de: 'Chọn hình ảnh so sánh hợp nhất để hoàn thành câu.\n' + nhay(d[0] + ' …'), dap: d[1], sai: d[2].slice(), cot: 2, goi: 'Hai sự vật được so sánh phải có nét giống nhau.', giai: 'Câu đúng: ' + d[0] + ' ' + d[1] + '.', the: 'so-sanh',
      khoa: 'so-sanh-hoan:' + d[0], dl: { c: d[0] } });
  }
  function thanhPhan(R) {
    var c = R.chon(B.thanhPhan), k = R.chon(c[0] ? [0, 2, 3] : [2, 3]), ten = { 0: 'Trạng ngữ', 2: 'Chủ ngữ', 3: 'Vị ngữ' };
    return chonCD({ kieu: 'thanh-phan', de: 'Bộ phận in đậm là thành phần nào của câu?\n' + nhay(cauTP(c, k)), luaChon: ['Trạng ngữ', 'Chủ ngữ', 'Vị ngữ'], dap: ten[k], cot: 1,
      goi: 'Chủ ngữ trả lời: Ai? Cái gì? Con gì? Vị ngữ trả lời: Làm gì? Thế nào? Là ai, là gì? Trạng ngữ thường đứng đầu câu, sau nó có dấu phẩy.',
      giai: nhay(c[k]) + ' là ' + thuong(ten[k]) + ' của câu.', the: k === 0 ? 'trang-ngu' : 'chu-ngu-vi-ngu', khoa: 'thanh-phan:' + k + ':' + cauTP(c, -1), dl: { c: cauTP(c, -1), k: k } });
  }
  var CO_TN = B.thanhPhan.filter(function (x) { return x[0]; });
  function loaiTrangNgu(R) {
    var c = R.chon(CO_TN);
    return chonCD({ kieu: 'loai-trang-ngu', de: 'Trạng ngữ in đậm bổ sung thông tin gì cho câu?\n' + nhay(cauTP(c, 0)), luaChon: MA_TN.map(function (m) { return LOAI_TN[m]; }), dap: LOAI_TN[c[1]], cot: 2, goi: GOI_TN,
      giai: nhay(c[0]) + ' là trạng ngữ chỉ ' + thuong(LOAI_TN[c[1]]) + ': trả lời câu hỏi ' + HOI_TN[c[1]], the: 'trang-ngu', khoa: 'loai-trang-ngu:' + c[0], dl: { c: cauTP(c, -1) } });
  }
  function trangNguXep(R) {
    var cs = R.lay(MA_TN, 3);
    return xep(R, { kieu: 'trang-ngu-xep', de: 'Trạng ngữ in đậm trong mỗi câu bổ sung thông tin gì?', nhom: cs.map(function (m) { return 'Trạng ngữ chỉ ' + thuong(LOAI_TN[m]); }), ngan: cs.map(function (m) { return LOAI_TN[m]; }),
      kho: cs.map(function (m) { return CO_TN.filter(function (x) { return x[1] === m; }).map(function (x) { return cauTP(x, 0); }); }), soMuc: 5, goi: GOI_TN, giai: GOI_TN, the: 'trang-ngu' });
  }
  function tuTu(kieu, soLoai) {
    var GOI = soLoai === 2 ? 'So sánh có từ như, tựa, giống. Nhân hoá gọi hoặc tả sự vật bằng từ ngữ vốn dùng cho người.' : 'So sánh có từ như. Nhân hoá tả vật như người. Điệp từ, điệp ngữ lặp lại từ ngữ để nhấn mạnh.';
    return function (R) { var n = R.so(soLoai), c = R.chon(TU_TU.ds[n]);
      return chonCD({ kieu: kieu, de: 'Câu sau dùng biện pháp tu từ nào?\n' + nhay(c), luaChon: TU_TU.ten.slice(0, soLoai), dap: TU_TU.ten[n], cot: 1, goi: GOI, giai: TU_TU.ly[n], the: TU_TU.the[n], khoa: kieu + ':' + c, dl: { c: c } }); };
  }
  function tuTuXep(kieu, soLoai) {
    var GOI = soLoai === 2 ? 'So sánh có từ như, tựa, giống. Nhân hoá gọi hoặc tả sự vật bằng từ ngữ vốn dùng cho người.' : 'So sánh có từ như. Nhân hoá tả vật như người. Điệp từ, điệp ngữ lặp lại từ ngữ để nhấn mạnh.';
    return function (R) { return xep(R, { kieu: kieu, de: 'Mỗi câu sau dùng biện pháp tu từ nào?', nhom: TU_TU.ten.slice(0, soLoai), ngan: ['So sánh', 'Nhân hoá', 'Điệp ngữ'].slice(0, soLoai), kho: TU_TU.ds.slice(0, soLoai), soMuc: 5, goi: GOI, giai: GOI, the: soLoai === 2 ? 'nhan-hoa' : 'diep-tu' }); };
  }
  function themTrangNgu(R) {
    var d = R.chon(B.themTrangNgu);
    return chon(R, { kieu: 'them-trang-ngu', de: 'Chọn trạng ngữ hợp nhất để hoàn thành câu.\n' + nhay('… ' + d[0]), dap: d[1], sai: d[2].slice(), cot: 2, goi: 'Trạng ngữ phải hợp nghĩa với phần còn lại của câu.', giai: 'Câu đúng: ' + d[1] + ' ' + d[0], the: 'trang-ngu',
      khoa: 'them-trang-ngu:' + d[0], dl: { c: d[0] } });
  }
  function tu5Nhan(R) {
    var c = R.chon(B.tuTrongCau), tu = /\*(.+?)\*/.exec(c[0])[1];
    return chonCD({ kieu: 'tu5-nhan', de: 'Từ in đậm trong câu sau thuộc từ loại nào?\n' + nhay(c[0]), luaChon: LOAI5.map(function (k) { return TEN5[k]; }), dap: TEN5[c[1]], cot: 2, goi: GOI5, giai: nhay(tu) + ' trong câu này là ' + thuong(TEN5[c[1]]) + '.', the: THE5[c[1]],
      khoa: 'tu5-nhan:' + c[0], dl: { c: c[0] } });
  }
  function tu5Xep(R) {
    var cs = R.lay(LOAI5, 3);
    return xep(R, { kieu: 'tu5-xep', de: 'Từ in đậm trong mỗi câu thuộc từ loại nào?', nhom: cs.map(function (k) { return TEN5[k]; }), ngan: cs.map(function (k) { return TEN5[k]; }),
      kho: cs.map(function (k) { return B.tuTrongCau.filter(function (x) { return x[1] === k; }).map(function (x) { return x[0]; }); }), soMuc: 6, goi: GOI5, giai: GOI5, the: cs.indexOf('dai') >= 0 ? 'dai-tu' : cs.indexOf('ket') >= 0 ? 'ket-tu' : 'danh-tu' });
  }
  var GOI_DG = 'Em đếm số cụm chủ ngữ – vị ngữ: một cụm là câu đơn, từ hai cụm trở lên là câu ghép.';
  function donGhep(R) {
    var n = R.so(2), c = R.chon([B.cauDon, B.cauGhep][n]);
    return chonCD({ kieu: 'don-ghep', de: 'Câu sau là câu đơn hay câu ghép?\n' + nhay(c), luaChon: ['Câu đơn', 'Câu ghép'], dap: ['Câu đơn', 'Câu ghép'][n], cot: 2, goi: GOI_DG,
      giai: n ? 'Câu có hai cụm chủ ngữ – vị ngữ nên là câu ghép.' : 'Câu chỉ có một cụm chủ ngữ – vị ngữ nên là câu đơn.', the: 'cau-don-cau-ghep', khoa: 'don-ghep:' + c, dl: { c: c } });
  }
  function donGhepXep(R) {
    return xep(R, { kieu: 'don-ghep-xep', de: 'Mỗi câu sau là câu đơn hay câu ghép?', nhom: ['Câu đơn', 'Câu ghép'], ngan: ['Câu đơn', 'Câu ghép'], kho: [B.cauDon, B.cauGhep], soMuc: 6, goi: GOI_DG, giai: GOI_DG, the: 'cau-don-cau-ghep' });
  }
  var GOI_DN = 'Nghĩa gốc là nghĩa đầu tiên của từ, thường chỉ bộ phận cơ thể, hoạt động hay mùi vị quen thuộc. Nghĩa chuyển được suy ra từ nghĩa gốc.';
  function daNghia(R) {
    var d = R.chon(B.daNghia), goc0 = d[1][0];
    if (R.so(2)) return chon(R, { kieu: 'da-nghia', de: 'Trong câu nào, từ *' + d[0] + '* được dùng với nghĩa gốc?', dap: goc0, sai: d[2].slice(), cot: 1, goi: GOI_DN, giai: 'Nghĩa gốc: ' + goc0 + ' Các câu còn lại dùng nghĩa chuyển.', the: 'tu-da-nghia',
      khoa: 'da-nghia:goc:' + d[0], dl: { t: d[0] } });
    var laGoc = R.so(2) === 0, c = laGoc ? goc0 : R.chon(d[2]);
    return chonCD({ kieu: 'da-nghia', de: 'Trong câu sau, từ *' + d[0] + '* được dùng với nghĩa gốc hay nghĩa chuyển?\n' + nhay(c), luaChon: ['Nghĩa gốc', 'Nghĩa chuyển'], dap: laGoc ? 'Nghĩa gốc' : 'Nghĩa chuyển', cot: 2, goi: GOI_DN,
      giai: laGoc ? 'Đây là nghĩa gốc của từ ' + nhay(d[0]) + '.' : 'Đây là nghĩa chuyển. Nghĩa gốc của từ ' + nhay(d[0]) + ' có trong câu: ' + goc0, the: 'tu-da-nghia', khoa: 'da-nghia:' + c, dl: { t: d[0], c: c } });
  }
  function daNghiaXep(R) {
    var d = R.chon(B.daNghia);
    return xep(R, { kieu: 'da-nghia-xep', de: 'Từ *' + d[0] + '* trong mỗi câu được dùng với nghĩa gốc hay nghĩa chuyển?', nhom: ['Nghĩa gốc', 'Nghĩa chuyển'], ngan: ['Nghĩa gốc', 'Nghĩa chuyển'], kho: [d[1], d[2]], soMuc: 3, goi: GOI_DN,
      giai: 'Nghĩa gốc: ' + d[1][0] + ' Các câu còn lại dùng nghĩa chuyển.', the: 'tu-da-nghia', dl: { t: d[0] } });
  }
  function lienKet(R) {
    var d = R.chon(B.lienKet);
    return chonCD({ kieu: 'lien-ket', de: 'Hai câu sau liên kết với nhau bằng cách nào?\n' + nhay(d[0]), luaChon: LK.ma.map(function (m) { return LK.ten[m]; }), dap: LK.ten[d[1]], cot: 1,
      goi: 'Em tìm ở câu sau: từ ngữ lặp lại của câu trước, từ ngữ nối ở đầu câu, hay từ ngữ thay cho từ ngữ ở câu trước.', giai: LK.ten[d[1]] + '.', the: 'lien-ket-cau', khoa: 'lien-ket:' + d[0], dl: { c: d[0] } });
  }
  function capKetTu(R) {
    var d = R.chon(B.capKetTu), p = d[1].split(' … '), i = 0;
    return chon(R, { kieu: 'cap-ket-tu', de: 'Chọn cặp kết từ hợp nhất để điền vào hai ô trống.\n' + nhay(d[0]), dap: d[1], sai: d[2].slice(), cot: 1,
      goi: 'Vì … nên: nguyên nhân – kết quả. Nếu … thì: điều kiện – kết quả. Tuy … nhưng: hai ý trái ngược. Không những … mà còn: ý sau thêm vào ý trước.', giai: 'Câu đúng: ' + d[0].replace(/▢/g, function () { return p[i++]; }), the: 'ket-tu',
      khoa: 'cap-ket-tu:' + d[0], dl: { c: d[0] } });
  }
  function dongNghiaCau(R) {
    var d = R.chon(B.cauDongNghia);
    return chon(R, { kieu: 'dong-nghia-cau', de: 'Chọn từ đồng nghĩa với từ *' + d[1] + '* để hoàn thành câu.\n' + nhay(d[0]), dap: d[2], sai: d[3].slice(), cot: 2, goi: 'Từ đồng nghĩa có nghĩa giống hoặc gần giống với từ đã cho.', giai: 'Câu đúng: ' + d[0].replace('___', d[2]),
      the: 'tu-dong-nghia', khoa: 'dong-nghia-cau:' + d[0], dl: { c: d[0] } });
  }

  G['2-1'] = [tuNhan('tu2-nhan', TU2, 'là từ chỉ gì?'), cauNhan('cau2-nhan', CAU2), tu2Tim];
  G['2-2'] = [tuXep('tu2-xep', TU2, 'Xếp mỗi từ vào đúng nhóm.', 'tu-su-vat'),
    function (R) { return xep(R, { kieu: 'cau2-xep', de: 'Xếp mỗi câu vào đúng kiểu câu.', nhom: CAU2.ten.slice(), ngan: CAU2.ngan.slice(), kho: CAU2.ds, soMuc: 5, goi: CAU2.goi, giai: CAU2.goi, the: 'cau-gioi-thieu' }); }];
  G['2-3'] = [sapCau(2), dauDien(2), chinhTa, vietHoa(2)];
  G['3-1'] = [cauNhan('cau3-nhan', CAU3), giongNghia, traiNghia, soSanhTim, tacDung(3, 'Dấu hai chấm')];
  G['3-2'] = [function (R) { var cs = R.lay([0, 1, 2, 3], 3).sort(); return xep(R, { kieu: 'cau3-xep', de: 'Xếp mỗi câu vào đúng kiểu câu.', nhom: cs.map(function (i) { return CAU3.ten[i]; }), ngan: cs.map(function (i) { return CAU3.ten[i]; }),
      kho: cs.map(function (i) { return CAU3.ds[i]; }), soMuc: 5, goi: CAU3.goi, giai: CAU3.goi, the: CAU3.the[cs[0]] }); },
    nghiaXep, tuXep('tu3-xep', TU2, 'Xếp mỗi từ vào đúng nhóm.', 'tu-su-vat')];
  G['3-3'] = [sapCau(3), traiNghiaCau, dauDien(3), soSanhHoan];
  G['4-1'] = [tuNhan('tu4-nhan', TU4, 'thuộc từ loại nào?'), thanhPhan, loaiTrangNgu, tuTu('tu-tu4', 2), tacDung(4, 'Dấu gạch ngang')];
  G['4-2'] = [tuXep('tu4-xep', TU4, 'Xếp mỗi từ vào đúng từ loại.', 'danh-tu'), tuTuXep('tu-tu4-xep', 2), trangNguXep];
  G['4-3'] = [sapCau(4), themTrangNgu, dauDien(4), vietHoa(4)];
  G['5-1'] = [tu5Nhan, donGhep, tuTu('tu-tu5', 3), daNghia, lienKet, tacDung(5, 'Dấu gạch ngang')];
  G['5-2'] = [donGhepXep, daNghiaXep, tuTuXep('tu-tu5-xep', 3), tu5Xep];
  G['5-3'] = [sapCau(5), capKetTu, dongNghiaCau, dauDien(5), vietHoa(5)];

  T.DANG = {};
  Object.keys(G).forEach(function (k) { T.DANG[k] = G[k].map(function (f) { return f(ngau(7)).kieu; }); });

  T.taoCau = function (lop, muc, hat, dang) {
    var ds = G[lop + '-' + muc]; if (!ds) return null;
    var R = ngau(hat), i = dang == null ? R.so(ds.length) : ((dang % ds.length) + ds.length) % ds.length, q = ds[i](R);
    q.lop = +lop; q.muc = String(muc);
    return q;
  };
  T.taoDe = function (lop, muc, hat, n) {
    var ds = G[lop + '-' + muc]; if (!ds) return [];
    var R = ngau(hat), vong = R.tron(ds.map(function (f, i) { return i; })), ra = [], khoa = {}, lan = 0, trung = 0, truot = 0, q;
    while (ra.length < n && lan < n * 60) {          /* các dạng xoay vòng; một dạng hết câu mới (trùng 6 lần liền) thì chuyển sang dạng kế tiếp */
      q = T.taoCau(lop, muc, R.so(1073741824) + 1, vong[(ra.length + truot) % vong.length]); lan++;
      if (khoa[q.khoa]) { if (++trung >= 6) { truot++; trung = 0; } continue; }
      trung = 0; khoa[q.khoa] = 1; ra.push(q);
    }
    return ra;
  };

  goc.TIST = T;
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
