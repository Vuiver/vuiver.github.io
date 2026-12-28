/* =====================================================================
   TIỆN ÍCH – LÕI CHUẨN BỊ VÀO LỚP 1 (28/12/2026), cc64. Không đụng trang, chạy được trong Node.
   Năm nhóm việc. Mỗi việc có tuần nên làm trước ngày khai giảng; việc tập cho con có ba mức: chưa, đang tập, làm được; đồ dùng có số lượng và giá.
   Căn cứ phần hồ sơ: Thông tư 113/2026/TT-BGDĐT (hiệu lực 06/02/2027) và Nghị định 165/2026/NĐ-CP (rà soát tiêm chủng khi nhập học).
   window.TIVL = {
     NHOM, VIEC                       5 nhóm; việc: { ma, nhom, ten, meo, tuan, kieu: 'viec'|'tap'|'mua', sl, dv, lk }
     moi(ngay), nhan(kho)             kho: { ten, ngay, tt: { ma: 0|1|2 }, bo: { ma: 1 }, them: [{ ma, nhom, ten, kieu, tuan, sl }], sl: { ma: n }, gia: { ma: đồng } }
     ds(kho, nhom), dat(kho, ma, tt), them(kho, nhom, ten), bo(kho, ma), xoa(kho, ma)
     dem(kho) → { chung, nhom }       phần trăm theo việc: việc xong tính 2, đang làm tính 1
     han(kho, viec) → ngày nên xong   moc(kho, nay) → [{ ten, tu, den, viec }] theo năm chặng thời gian
     mua(kho) → { hang, tong, da }    tính tiền
     khaiGiang(nay) → 5/9 sắp tới     conLai(kho, nay) → số ngày }
   Kiểm bằng kiem/kiem_vao_lop_1.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {};
  C.NHOM = [
    { ma: 'hs', ten: 'Hồ sơ nhập học', bieu: '📁', kieu: 'viec' }, { ma: 'dd', ten: 'Sách vở, đồ dùng', bieu: '🎒', kieu: 'mua' }, { ma: 'tu', ten: 'Tự phục vụ', bieu: '🧦', kieu: 'tap' },
    { ma: 'hoc', ten: 'Nếp học, làm quen chữ và số', bieu: '✏️', kieu: 'tap' }, { ma: 'nha', ten: 'Góc học và đường đến trường', bieu: '🏡', kieu: 'viec' }
  ];
  function v(ma, nhom, tuan, ten, meo, o) { o = o || {}; return { ma: ma, nhom: nhom, ten: ten, meo: meo || '', tuan: tuan, kieu: o.k || { hs: 'viec', dd: 'mua', tu: 'tap', hoc: 'tap', nha: 'viec' }[nhom], sl: o.sl || 1, dv: o.dv || '', lk: o.lk || null }; }
  C.VIEC = [
    v('hs1', 'hs', 16, 'Hỏi trường hoặc xem cổng thông tin địa phương để biết con thuộc trường nào', 'Các trường nhận trẻ vào lớp 1 theo địa bàn; ngày đăng ký do địa phương công bố.'),
    v('hs2', 'hs', 14, 'Kiểm tra thông tin nơi ở của con trên VNeID hoặc giấy tờ cư trú', 'Thông tin nơi ở là căn cứ chính để xếp địa bàn.'),
    v('hs3', 'hs', 14, 'Chuẩn bị giấy khai sinh: bản chính để đối chiếu, bản sao, ảnh chụp rõ chữ', 'Nơi nào dữ liệu đã có sẵn thì nhà trường không yêu cầu nộp lại.'),
    v('hs4', 'hs', 12, 'Chép sẵn số định danh của con, số điện thoại của bố mẹ', 'Phiếu đăng ký trực tuyến thường hỏi hai mục này.'),
    v('hs5', 'hs', 10, 'Đăng ký vào lớp 1 đúng ngày, trực tuyến hoặc tại trường', 'Còn trong thời gian đăng ký thì vẫn được chỉnh lại thông tin.'),
    v('hs6', 'hs', 8, 'Xem kết quả, xác nhận nhập học đúng hạn', 'Lưu lại ảnh màn hình hoặc giấy hẹn.'),
    v('hs7', 'hs', 8, 'Tìm sổ tiêm chủng, hỏi trạm y tế các mũi còn thiếu', 'Trường tiểu học rà soát tiền sử tiêm chủng khi trẻ nhập học.'),
    v('hs8', 'hs', 6, 'Cho con khám mắt, khám răng', 'Con nhìn bảng rõ thì mới theo kịp bài viết trên bảng.'),
    v('dd1', 'dd', 4, 'Cặp sách nhẹ, có quai đeo hai vai', 'Cho con đeo thử khi đã xếp sách vào.', { dv: 'cái' }),
    v('dd2', 'dd', 4, 'Bộ sách giáo khoa lớp 1', 'Mua theo danh mục nhà trường thông báo.', { dv: 'bộ' }),
    v('dd3', 'dd', 3, 'Vở ô li, vở tập viết', 'Hỏi cô loại ô li trước khi mua nhiều.', { sl: 5, dv: 'quyển' }),
    v('dd4', 'dd', 3, 'Bút chì, loại mềm vừa', 'Vài chiếc gọt sẵn để thay khi gãy.', { sl: 5, dv: 'cái' }),
    v('dd5', 'dd', 3, 'Tẩy, gọt bút chì', '', { sl: 2, dv: 'cái' }),
    v('dd6', 'dd', 3, 'Bảng con, phấn hoặc bút lông, khăn lau', 'Hỏi lớp dùng phấn hay bút lông.', { dv: 'bộ' }),
    v('dd7', 'dd', 3, 'Bút màu, giấy màu, kéo đầu tròn, hồ dán', 'Dùng trong giờ Mĩ thuật và thủ công.', { dv: 'bộ' }),
    v('dd8', 'dd', 3, 'Thước kẻ, hộp bút, que tính', '', { dv: 'bộ' }),
    v('dd9', 'dd', 2, 'Đồng phục, giày hoặc dép có quai hậu', 'Chọn loại con tự mặc, tự cài được.', { sl: 2, dv: 'bộ' }),
    v('dd10', 'dd', 2, 'Bình nước, khăn giấy, mũ, áo mưa', '', { dv: 'bộ' }),
    v('dd11', 'dd', 1, 'Dán nhãn tên lên sách, vở, bình nước, áo khoác', 'Có mẫu nhãn in sẵn.', { k: 'viec', lk: ['nhan-vo-mon-hoc', 'Làm nhãn vở'] }),
    v('tu1', 'tu', 12, 'Tự đi vệ sinh, xả nước, rửa tay', 'Tập với cả bồn cầu ở nơi lạ.'), v('tu2', 'tu', 12, 'Tự xúc ăn gọn gàng, xong bữa cùng lúc với cả nhà', 'Tập ăn cùng giờ với bữa trưa ở trường.'),
    v('tu3', 'tu', 10, 'Tự mặc, cởi áo quần, cài khuy, kéo khóa', 'Bắt đầu bằng khuy to.'), v('tu4', 'tu', 10, 'Tự đi giày, tất đúng chân', 'Dán hình ở mép trong hai chiếc giày để con ghép.'),
    v('tu5', 'tu', 8, 'Tự đánh răng, rửa mặt buổi sáng', ''), v('tu6', 'tu', 8, 'Cất đồ dùng đúng chỗ sau khi dùng', 'Chơi trò tìm nhà cho đồ vật.'),
    v('tu7', 'tu', 6, 'Tự soạn cặp theo danh sách có hình', 'Bố mẹ xem lại cùng con, không soạn thay.'), v('tu8', 'tu', 6, 'Nói được khi cần giúp: đau bụng, muốn đi vệ sinh, mất đồ', 'Đóng vai cô giáo và học sinh.'),
    v('tu9', 'tu', 4, 'Nhớ họ tên mình, tên bố mẹ, một số điện thoại', 'Hát số điện thoại theo một giai điệu con thích.'),
    v('hoc1', 'hoc', 12, 'Nghe hết một truyện ngắn và kể lại một chi tiết', 'Mỗi tối một truyện.'), v('hoc2', 'hoc', 12, 'Ngồi làm liền một việc khoảng 10 phút', 'Tô màu, xếp hình, nặn đất.', { lk: ['dong-ho-pomodoro', 'Đồng hồ tập trung'] }),
    v('hoc3', 'hoc', 10, 'Cầm bút bằng ba ngón, ngồi thẳng lưng', 'Bàn ghế vừa chiều cao thì con ngồi đúng dễ hơn.', { lk: ['chon-co-ban-ghe', 'Chọn cỡ bàn ghế'] }), v('hoc4', 'hoc', 10, 'Tô, đồ các nét thẳng, xiên, móc, cong', 'Chưa cần viết thành chữ.', { lk: ['tap-viet-co-ban', 'Tập viết cơ bản'] }),
    v('hoc5', 'hoc', 8, 'Nhận ra một số chữ cái, chữ trong tên mình', 'Chỉ chữ trên biển hiệu, hộp sữa.', { lk: ['ghep-van-tieng-viet', 'Bảng chữ cái'] }), v('hoc6', 'hoc', 8, 'Đếm đồ vật trong phạm vi 10, so nhiều hơn, ít hơn', 'Đếm bát đũa, đếm bậc thang.', { lk: ['do-dung-toan', 'Đồ dùng Toán'] }),
    v('hoc7', 'hoc', 6, 'Giơ tay khi muốn nói, chờ đến lượt', 'Chơi trò có luật theo lượt.'), v('hoc8', 'hoc', 6, 'Làm theo lời dặn có hai, ba việc liền nhau', 'Ví dụ: cất dép, rửa tay rồi ngồi vào bàn.'), v('hoc9', 'hoc', 4, 'Biết sáng, trưa, chiều, tối và các ngày trong tuần', '', { lk: ['hoc-xem-lich', 'Học xem lịch'] }),
    v('nha1', 'nha', 6, 'Sắp góc học đủ sáng, bàn ghế vừa chiều cao', 'Đo chiều cao của con trước khi mua bàn.', { lk: ['chon-co-ban-ghe', 'Chọn cỡ bàn ghế'] }), v('nha2', 'nha', 6, 'Đi thử đường đến trường vào đúng giờ đi học', 'Ghi lại mất bao nhiêu phút.'),
    v('nha3', 'nha', 4, 'Dạy con qua đường cùng người lớn, đội mũ bảo hiểm', 'Mũ cài quai vừa cằm.'), v('nha4', 'nha', 4, 'Thống nhất ai đưa, ai đón, đứng đợi ở đâu', 'Dặn con chỉ về với người đã thống nhất.', { lk: ['don-xin-phep-thong-bao-lop', 'Giấy nhờ đón con'] }),
    v('nha5', 'nha', 4, 'Cho con đi ngủ, thức dậy theo giờ đi học', 'Trẻ 6 đến 12 tuổi cần ngủ 9 đến 12 giờ mỗi ngày.'), v('nha6', 'nha', 3, 'Làm thời khóa biểu, thời gian biểu dán chỗ con nhìn thấy', '', { lk: ['thoi-khoa-bieu', 'Tạo thời khóa biểu'] }),
    v('nha7', 'nha', 3, 'Thăm trường, gặp cô giáo, làm quen một vài bạn cùng lớp', 'Chụp một tấm ảnh trước cổng trường.'), v('nha8', 'nha', 1, 'Tối trước khai giảng: soạn cặp, quần áo, ăn no, ngủ sớm', '')
  ];
  C.TOI_DA = { them: 40, ten: 140 }; var THEO = {}; C.VIEC.forEach(function (x) { THEO[x.ma] = x; });
  C.TEN_TT = { viec: ['Chưa làm', 'Đang làm', 'Xong'], tap: ['Chưa làm được', 'Đang tập', 'Làm được'], mua: ['Chưa mua', 'Đã đặt', 'Đã có'] };

  /* ---------- ngày ---------- */
  function tach(iso) { return iso.split('-').map(Number); } function nhuan(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; } function hai(n) { return (n < 10 ? '0' : '') + n; }
  function soNgay(y, m) { return [31, nhuan(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function stt(iso) { var p = tach(iso), y = p[0] - 1, n = y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + p[2]; for (var i = 1; i < p[1]; i++) n += soNgay(p[0], i); return n; }
  C.hopLe = function (iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return !!m && +m[1] >= 2020 && +m[1] <= 2100 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= soNgay(+m[1], +m[2]); };
  C.cong = function (iso, n) { var p = tach(iso), y = p[0], m = p[1], d = p[2] + n; while (d < 1) { m--; if (m < 1) { m = 12; y--; } d += soNgay(y, m); } while (d > soNgay(y, m)) { d -= soNgay(y, m); m++; if (m > 12) { m = 1; y++; } } return y + '-' + hai(m) + '-' + hai(d); };
  C.viet = function (iso) { var p = tach(iso); return p[2] + '/' + p[1] + '/' + p[0]; };
  C.khaiGiang = function (nay) { var y = +nay.slice(0, 4); return (nay > y + '-09-05' ? y + 1 : y) + '-09-05'; };
  C.conLai = function (k, nay) { return stt(k.ngay) - stt(nay); };

  /* ---------- sổ ---------- */
  C.moi = function (ngay) { return { ten: '', ngay: ngay, tt: {}, bo: {}, them: [], sl: {}, gia: {} }; };
  function nhomOk(m) { return C.NHOM.some(function (n) { return n.ma === m; }); }
  C.nhan = function (k, nay) {
    var x = C.moi(C.khaiGiang(nay)); if (!k || typeof k !== 'object') return x; x.ten = B.gon(k.ten).slice(0, 40); if (C.hopLe(k.ngay)) x.ngay = k.ngay;
    (Array.isArray(k.them) ? k.them : []).slice(0, C.TOI_DA.them).forEach(function (t) { if (!t || !nhomOk(t.nhom) || !B.gon(t.ten) || !/^t\d{1,6}$/.test(t.ma) || x.them.some(function (y) { return y.ma === t.ma; })) return; x.them.push({ ma: t.ma, nhom: t.nhom, ten: B.gon(t.ten).slice(0, C.TOI_DA.ten) }); });
    function co(m) { return THEO.hasOwnProperty(m) || x.them.some(function (t) { return t.ma === m; }); }
    Object.keys(k.tt || {}).forEach(function (m) { if (co(m) && (k.tt[m] === 1 || k.tt[m] === 2)) x.tt[m] = k.tt[m]; }); Object.keys(k.bo || {}).forEach(function (m) { if (THEO.hasOwnProperty(m) && k.bo[m]) x.bo[m] = 1; });
    Object.keys(k.sl || {}).forEach(function (m) { var n = Math.floor(+k.sl[m]); if (co(m) && n >= 1 && n <= 99) x.sl[m] = n; }); Object.keys(k.gia || {}).forEach(function (m) { var n = Math.floor(+k.gia[m]); if (co(m) && n > 0 && n <= 99999999) x.gia[m] = n; }); return x;
  };
  function vThem(t) { return { ma: t.ma, nhom: t.nhom, ten: t.ten, meo: '', tuan: 4, kieu: { hs: 'viec', dd: 'mua', tu: 'tap', hoc: 'tap', nha: 'viec' }[t.nhom], sl: 1, dv: '', lk: null, rieng: true }; }
  C.tatCa = function (k) { return C.VIEC.filter(function (x) { return !k.bo[x.ma]; }).concat(k.them.map(vThem)); };
  C.ds = function (k, nhom) { return C.tatCa(k).filter(function (x) { return x.nhom === nhom; }); };
  C.tt = function (k, ma) { return k.tt[ma] || 0; };
  C.dat = function (k, ma, t) { if (t === 1 || t === 2) k.tt[ma] = t; else delete k.tt[ma]; };
  C.them = function (k, nhom, ten) { ten = B.gon(ten).slice(0, C.TOI_DA.ten); if (!ten || !nhomOk(nhom) || k.them.length >= C.TOI_DA.them) return null; var n = 1; k.them.forEach(function (t) { n = Math.max(n, +t.ma.slice(1) + 1); }); var t = { ma: 't' + n, nhom: nhom, ten: ten }; k.them.push(t); return t.ma; };
  C.xoa = function (k, ma) { if (THEO.hasOwnProperty(ma)) k.bo[ma] = 1; else k.them = k.them.filter(function (t) { return t.ma !== ma; }); delete k.tt[ma]; delete k.sl[ma]; delete k.gia[ma]; };
  C.lay = function (k, nhom) { Object.keys(k.bo).forEach(function (m) { if (!nhom || THEO[m].nhom === nhom) delete k.bo[m]; }); };

  /* ---------- tiến độ ---------- */
  function dem(ds, k) { var n = ds.length, xong = 0, dang = 0; ds.forEach(function (x) { var t = C.tt(k, x.ma); if (t === 2) xong++; else if (t === 1) dang++; }); return { n: n, xong: xong, dang: dang, pt: n ? Math.floor((xong * 2 + dang) * 100 / (n * 2)) : 0 }; }
  C.dem = function (k) { var a = C.tatCa(k), r = { chung: dem(a, k), nhom: {} }; C.NHOM.forEach(function (g) { r.nhom[g.ma] = dem(a.filter(function (x) { return x.nhom === g.ma; }), k); }); return r; };
  /* việc của tuần thứ “tuan” tính ngược từ khai giảng: nên xong vào ngày cuối của tuần đó; tuần 1 kết thúc hôm trước khai giảng */
  C.han = function (k, x) { return C.cong(k.ngay, -7 * (x.tuan - 1) - 1); };
  var CHANG = [[11, 99, 'Trước khai giảng hơn 10 tuần'], [7, 10, 'Trước khai giảng 7 đến 10 tuần'], [4, 6, 'Trước khai giảng 4 đến 6 tuần'], [2, 3, 'Trước khai giảng 2 đến 3 tuần'], [1, 1, 'Tuần cuối']];
  C.moc = function (k, nay) {
    var a = C.tatCa(k); return CHANG.map(function (c, i) { var tu = i ? C.cong(k.ngay, -7 * c[1]) : null, den = C.cong(k.ngay, -7 * (c[0] - 1) - 1), ds = a.filter(function (x) { return x.tuan >= c[0] && x.tuan <= c[1]; }); return { ten: c[2], tu: tu, den: den, viec: ds, nay: (!tu || nay >= tu) && nay <= den, qua: nay > den, con: ds.filter(function (x) { return C.tt(k, x.ma) < 2; }).length }; });
  };
  /* việc nên làm lúc này: chưa xong, đã tới hoặc qua chặng của nó; việc gấp trước */
  C.nenLam = function (k, nay, n) { var m = C.moc(k, nay), i = 0; m.forEach(function (c, j) { if (c.nay || c.qua) i = Math.max(i, c.nay ? j : Math.min(j + 1, 4)); }); var ds = []; m.slice(0, i + 1).forEach(function (c) { c.viec.forEach(function (x) { if (C.tt(k, x.ma) < 2) ds.push(x); }); }); ds.sort(function (a, b) { return b.tuan - a.tuan; }); return n ? ds.slice(0, n) : ds; };

  /* ---------- mua sắm ---------- */
  C.mua = function (k) { var r = { hang: [], tong: 0, da: 0, sl: 0 }; C.ds(k, 'dd').forEach(function (x) { if (x.kieu !== 'mua') return; var n = k.sl[x.ma] || x.sl, g = k.gia[x.ma] || 0, t = n * g; r.hang.push({ ma: x.ma, ten: x.ten, sl: n, dv: x.dv, gia: g, tien: t, tt: C.tt(k, x.ma) }); r.tong += t; if (C.tt(k, x.ma) === 2) r.da += t; r.sl++; }); return r; };
  C.chepMua = function (k) { var m = C.mua(k), c = m.hang.filter(function (h) { return h.tt < 2; }); return 'Đồ cần mua cho ' + (k.ten || 'con') + ' vào lớp 1:\n' + (c.length ? c.map(function (h) { return '- ' + h.ten + ': ' + h.sl + (h.dv ? ' ' + h.dv : '') + (h.tt === 1 ? ' (đã đặt)' : '') + (h.gia ? ', ' + B.vietTien(h.gia) + ' đồng' : ''); }).join('\n') + (m.tong ? '\nCòn phải chi: ' + B.vietTien(m.tong - m.da) + ' đồng' : '') : 'Đã mua đủ.'); };
  goc.TIVL = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
