/* =====================================================================
   TIỆN ÍCH – LÕI ĐƠN XIN PHÉP, THÔNG BÁO LỚP (28/12/2026), cc63. Không đụng trang, chạy được trong Node.
   Mỗi mẫu có danh sách ô cần điền; từ các ô đó soạn ra tin nhắn (ngan, vua, dai) và tờ giấy A4.
   Trong tờ giấy, dữ liệu người dùng điền nằm giữa ⟦ ⟧ (in đậm); ô chưa điền là ⟦⟧ (in dòng chấm để viết tay).
   Căn cứ: Điều lệ kèm Thông tư 15/2026/TT-BGDĐT, Điều 26 khoản 3: giáo viên chủ nhiệm cho phép học sinh nghỉ có lý do chính đáng không quá 3 ngày liên tục.
   window.TIDN = {
     MAU                                        14 mẫu: { id, vai: 'ph'|'gv', ten, bieu, tieu, truong: [{ k, nhan, kieu, ... }] }
     mau(id), macDinh(id, nay) → các ô điền sẵn (ngày hôm nay…)
     thieu(id, v, h) → [nhãn ô bắt buộc còn trống]      nhac(id, v, nay) → [câu nhắc]
     tin(id, v, h, dai, nay) → chuỗi                    giay(id, v, h, nay) → { qh, dau, tieu, phu, kinh, doan, ky, phieu, ngay }
     thu, ngayNgan, ngayDu, ngayGan, khoang, gio, soNgayHoc, ngayHocSau, lich }
   Kiểm bằng kiem/kiem_don_tu.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {}, TR = '……', L = '⟦', R = '⟧'; C.L = L; C.R = R; C.CHAM = TR;

  /* ---------- ngày, giờ ---------- */
  var THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  function tach(iso) { return iso.split('-').map(Number); }
  function nhuan(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function soNgay(y, m) { return [31, nhuan(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function stt(iso) { var p = tach(iso), y = p[0] - 1, n = y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + p[2]; for (var i = 1; i < p[1]; i++) n += soNgay(p[0], i); return n; }
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  C.hopLe = function (iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return !!m && +m[1] >= 2000 && +m[1] <= 2100 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= soNgay(+m[1], +m[2]); };
  C.cong = function (iso, n) { var p = tach(iso), d = p[2] + n, m = p[1], y = p[0]; while (d > soNgay(y, m)) { d -= soNgay(y, m); m++; if (m > 12) { m = 1; y++; } } while (d < 1) { m--; if (m < 1) { m = 12; y--; } d += soNgay(y, m); } return y + '-' + hai(m) + '-' + hai(d); };
  C.thuSo = function (iso) { return stt(iso) % 7; }; C.thu = function (iso) { return THU[C.thuSo(iso)]; };
  C.ngayNgan = function (iso, nay) { var p = tach(iso); return C.thu(iso) + ' ' + p[2] + '/' + p[1] + (nay && nay.slice(0, 4) === iso.slice(0, 4) ? '' : '/' + p[0]); };
  C.ngayDu = function (iso) { var p = tach(iso); return C.thu(iso) + ', ngày ' + p[2] + '/' + p[1] + '/' + p[0]; };
  C.ngayGan = function (iso, nay) { var d = stt(iso) - stt(nay), n = C.ngayNgan(iso, nay); return d === 0 ? 'hôm nay, ' + n : d === 1 ? 'ngày mai, ' + n : n; };
  C.gio = function (s) { var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return !m || +m[1] > 23 || +m[2] > 59 ? '' : +m[1] + ' giờ' + (+m[2] ? ' ' + m[2] : ''); };
  C.soNgayHoc = function (tu, den, thu7) { var n = 0, k = C.thuSo(tu), d = stt(den) - stt(tu); for (var i = 0; i <= d; i++) { var t = (k + i) % 7; if (t !== 0 && (t !== 6 || thu7)) n++; } return n; };
  C.ngayHocSau = function (iso, thu7) { do { iso = C.cong(iso, 1); var t = C.thuSo(iso); } while (t === 0 || (t === 6 && !thu7)); return iso; };
  C.khoang = function (tu, den, du, nay) { var f = function (x) { return du ? C.ngayDu(x) : C.ngayNgan(x, nay); }; return !den || den === tu ? f(tu) : 'từ ' + f(tu) + ' đến hết ' + f(den); };
  /* mỗi dòng “Toán 5/1, tiết 1” → { ten, ngay, them }; năm lấy năm gần hôm nay nhất */
  C.lich = function (chu, nay) {
    return dong(chu).map(function (s) {
      var m = /^(.*?)[\s:,–—-]*\b(\d{1,2})\s*\/\s*(\d{1,2})(?:\s*\/\s*(\d{4}))?(?!\d)[\s:,;–—-]*(.*)$/.exec(s); if (!m) return { ten: s, ngay: null, them: '' }; var ds = m[4] ? [+m[4]] : [+nay.slice(0, 4) - 1, +nay.slice(0, 4), +nay.slice(0, 4) + 1], t = null;
      ds.forEach(function (y) { var iso = y + '-' + hai(+m[3]) + '-' + hai(+m[2]); if (C.hopLe(iso) && (!t || Math.abs(stt(iso) - stt(nay)) < Math.abs(stt(t) - stt(nay)))) t = iso; });
      var ten = B.gon(m[1]).replace(/[\s:,–—-]*(thứ \S+|chủ nhật)?[\s:,–—-]*(ngày)?$/i, ''); return t && ten ? { ten: ten, ngay: t, them: m[5].trim() } : { ten: s, ngay: null, them: '' };
    });
  };

  /* ---------- chữ ---------- */
  function dong(s) { return String(s || '').split('\n').map(function (x) { return B.gon(x).replace(/^[-–•*+]\s*/, '').replace(/[.;,]+$/, ''); }).filter(Boolean); }
  function hoa(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var DAU_CAU = /^(cháu|con|bé|em|gia|nhà|bị|đi|về|có|phải|ốm|sốt|đau|mẹ|bố|ba|ông|bà|do|vì|cả|xe|trời|tình|ho|mệt|nghỉ|thời|mưa|lớp|trường|các|tết|học|việc|kết)$/;
  /* lý do nói giữa câu: bỏ “vì, do” ở đầu, dấu chấm cuối, viết thường chữ đầu nếu là từ thường gặp (tên riêng giữ nguyên) */
  C.giua = function (s) { s = B.gon(s).replace(/[.;,:!]+$/, '').replace(/^(lý do|lí do)\s*:?\s*/i, '').replace(/^(vì|do|bởi|tại)\s+(vì\s+|là\s+)?/i, ''); var t = s.split(' ')[0]; return t && DAU_CAU.test(t.toLowerCase()) ? t.toLowerCase() + s.slice(t.length) : s; };
  function gon(s) { return B.gon(s).replace(/[.;,:]+$/, ''); }
  function thuong(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  /* “bố” → “bố của cháu”; đã ghi tên riêng thì giữ nguyên */
  function cua(x, con) { var t = x.replace(L, ''); return t.charAt(0) === t.charAt(0).toLowerCase() ? x + ' của ' + con : x; }
  /* ghép câu: bỏ khoảng trắng thừa, dấu câu lặp, viết hoa đầu câu, thêm dấu chấm */
  function cau(s) { s = String(s).replace(/[ \t]+/g, ' ').replace(/ ([,.;:])/g, '$1').replace(/,\s*([,.])/g, '$1').trim(); return s ? hoa(s) + (/[.!?:…]$/.test(s) ? '' : '.') : ''; }
  function noi(a) { return a.filter(Boolean).join(' '); }

  /* ---------- mẫu ---------- */
  var KEM = { k: 'kem', nhan: 'Có giấy khám bệnh gửi kèm', kieu: 'tich' }, T7 = { k: 't7', nhan: 'Lớp học cả thứ Bảy', kieu: 'tich' }, LYDO = { k: 'lydo', nhan: 'Lý do', kieu: 'chu', can: 1, goi: ['{con} bị sốt', '{con} đi khám bệnh', 'gia đình có việc', 'gia đình về quê có việc hiếu', 'gia đình về quê có việc hỉ'] };
  function ng(k, nhan, can, mac) { return { k: k, nhan: nhan, kieu: 'ngay', can: can, mac: mac }; } function g(k, nhan, can) { return { k: k, nhan: nhan, kieu: 'gio', can: can }; }
  C.MAU = [
    { id: 'nghi', vai: 'ph', ten: 'Xin nghỉ học', bieu: '🤒', tieu: 'ĐƠN XIN NGHỈ HỌC', truong: [ng('tu', 'Nghỉ từ ngày', 1, 0), ng('den', 'Đến hết ngày', 0, 0), { k: 'buoi', nhan: 'Nghỉ', kieu: 'chon', ds: [['ca', 'cả ngày'], ['sang', 'buổi sáng'], ['chieu', 'buổi chiều']], khi: function (v) { return !v.den || v.den === v.tu; } }, LYDO, T7, KEM] },
    { id: 'muon', vai: 'ph', ten: 'Đến muộn, về sớm', bieu: '⏰', tieu: 'ĐƠN XIN PHÉP', truong: [{ k: 'loai', nhan: 'Xin cho con', kieu: 'chon', ds: [['muon', 'đến lớp muộn'], ['som', 'về sớm']] }, ng('ngay', 'Ngày', 1, 0), g('gio', 'Giờ đến lớp hoặc giờ đón', 1), LYDO, { k: 'nguoi', nhan: 'Người đón (nếu về sớm)', kieu: 'chu', goi: ['mẹ', 'bố', 'ông ngoại', 'bà nội'], khi: function (v) { return v.loai === 'som'; } }] },
    { id: 'don', vai: 'ph', ten: 'Nhờ người đón con', bieu: '🚸', tieu: 'GIẤY NHỜ ĐÓN HỌC SINH', truong: [ng('tu', 'Từ ngày', 1, 0), ng('den', 'Đến hết ngày', 0, 0), g('gio', 'Giờ đón', 0), { k: 'quanhe', nhan: 'Người đón là', kieu: 'chu', can: 1, goi: ['bà ngoại', 'ông nội', 'cô ruột', 'chú ruột', 'bác hàng xóm'] }, { k: 'nguoi', nhan: 'Họ tên người đón', kieu: 'chu', can: 1 }, { k: 'sdt', nhan: 'Điện thoại người đón', kieu: 'chu', so: 1 }, { k: 'nhan', nhan: 'Dấu hiệu nhận ra', kieu: 'chu', goi: ['áo xanh, xe máy màu đỏ', 'đeo kính, đi xe đạp'] }] },
    { id: 'theduc', vai: 'ph', ten: 'Xin miễn vận động', bieu: '🏃', tieu: 'ĐƠN XIN MIỄN VẬN ĐỘNG', truong: [ng('tu', 'Từ ngày', 1, 0), ng('den', 'Đến hết ngày', 0, 7), { k: 'lydo', nhan: 'Lý do', kieu: 'chu', can: 1, goi: ['{con} bị đau chân', '{con} mới ốm dậy', '{con} đang bó bột tay'] }, { k: 'ngoi', nhan: 'Vẫn ngồi cùng lớp để theo dõi', kieu: 'tich', bat: 1 }, KEM] },
    { id: 'bantru', vai: 'ph', ten: 'Bán trú', bieu: '🍱', tieu: 'ĐƠN VỀ VIỆC BÁN TRÚ', truong: [{ k: 'loai', nhan: 'Việc cần báo', kieu: 'chon', ds: [['dk', 'đăng ký'], ['tam', 'tạm nghỉ'], ['thoi', 'thôi hẳn']] }, ng('tu', 'Từ ngày', 1, 1), { k: 'den', nhan: 'Đến hết ngày', kieu: 'ngay', mac: 1, khi: function (v) { return v.loai === 'tam'; } }, { k: 'lydo', nhan: 'Lý do', kieu: 'chu', goi: ['gia đình đón về ăn trưa', 'gia đình có việc'], khi: function (v) { return v.loai !== 'dk'; } }, { k: 'an', nhan: 'Lưu ý khi ăn', kieu: 'chu', goi: ['không ăn hải sản', 'ăn chay ngày rằm'], khi: function (v) { return v.loai === 'dk'; } }] },
    { id: 'gap', vai: 'ph', ten: 'Xin trao đổi với thầy cô', bieu: '💬', tieu: 'GIẤY ĐỀ NGHỊ TRAO ĐỔI', truong: [{ k: 'noi', nhan: 'Muốn trao đổi về', kieu: 'chu', can: 1, goi: ['việc học của {con} ở lớp', 'chỗ ngồi của {con}', 'nề nếp làm bài ở nhà'] }, { k: 'cach', nhan: 'Hình thức', kieu: 'chon', ds: [['gap', 'gặp trực tiếp'], ['goi', 'gọi điện']] }, ng('ngay', 'Ngày thuận tiện', 0, 1), g('gio', 'Giờ thuận tiện', 0)] },
    { id: 'hop', vai: 'gv', ten: 'Họp phụ huynh', bieu: '👪', tieu: 'THÔNG BÁO', phu: 'Họp phụ huynh', truong: [ng('ngay', 'Ngày họp', 1, 7), g('gio', 'Giờ họp', 1), { k: 'noi', nhan: 'Địa điểm', kieu: 'chu', can: 1, goi: ['phòng học lớp {lop}', 'hội trường'] }, { k: 'viec', nhan: 'Nội dung, mỗi dòng một ý', kieu: 'doan', goi: ['Kết quả học tập và rèn luyện học kì I', 'Kế hoạch học kì II', 'Trao đổi riêng với từng gia đình'] }, { k: 'phieu', nhan: 'Có phần cắt trả lời dưới tờ giấy', kieu: 'tich', bat: 1 }] },
    { id: 'nghile', vai: 'gv', ten: 'Nghỉ lễ, nghỉ học', bieu: '📅', tieu: 'THÔNG BÁO', phu: 'Lịch nghỉ', truong: [{ k: 'dip', nhan: 'Nghỉ dịp gì', kieu: 'chu', can: 1, goi: ['Tết Dương lịch', 'Tết Nguyên đán', 'giữa học kì', 'lễ 30/4 và 1/5'] }, ng('tu', 'Từ ngày', 1, 1), ng('den', 'Đến hết ngày', 0, 1), T7, { k: 'viec', nhan: 'Dặn dò, mỗi dòng một ý', kieu: 'doan', goi: ['Ôn lại bài đã học, đọc sách mỗi ngày', 'Giữ an toàn khi đi chơi, đi đường', 'Chuẩn bị sách vở cho ngày đi học lại'] }] },
    { id: 'dangoai', vai: 'gv', ten: 'Tham quan, trải nghiệm', bieu: '🚌', tieu: 'THÔNG BÁO', phu: 'Hoạt động tham quan, trải nghiệm', truong: [{ k: 'noi', nhan: 'Nơi đến', kieu: 'chu', can: 1 }, ng('ngay', 'Ngày đi', 1, 7), g('gio', 'Giờ tập trung', 1), { k: 'cho', nhan: 'Nơi tập trung', kieu: 'chu', goi: ['cổng trường', 'sân trường'] }, g('ve', 'Giờ về đến trường', 0), { k: 'mang', nhan: 'Mang theo', kieu: 'chu', goi: ['mũ, nước uống, áo mưa mỏng', 'giày thể thao, đồ ăn nhẹ'] }, { k: 'tien', nhan: 'Chi phí mỗi em (đồng)', kieu: 'tien' }, ng('han', 'Đăng ký trước ngày', 0, null), { k: 'phieu', nhan: 'Có phần cắt trả lời dưới tờ giấy', kieu: 'tich', bat: 1 }] },
    { id: 'ktra', vai: 'gv', ten: 'Lịch kiểm tra', bieu: '📝', tieu: 'THÔNG BÁO', phu: 'Lịch kiểm tra', truong: [{ k: 'ki', nhan: 'Kiểm tra', kieu: 'chu', can: 1, goi: ['cuối học kì I', 'giữa học kì II', 'cuối năm học'] }, { k: 'lich', nhan: 'Mỗi dòng: tên môn và ngày, ví dụ Toán 5/1', kieu: 'doan', can: 1 }, { k: 'viec', nhan: 'Dặn dò, mỗi dòng một ý', kieu: 'doan', goi: ['Ôn bài theo đề cương đã phát', 'Ngủ sớm, ăn sáng trước khi đến lớp', 'Mang đủ bút, thước, giấy nháp'] }] },
    { id: 'nop', vai: 'gv', ten: 'Nhắc nộp hồ sơ, khoản thu', bieu: '📌', tieu: 'THÔNG BÁO', phu: 'Hoàn thành hồ sơ, khoản nộp', truong: [{ k: 'viec1', nhan: 'Cần nộp', kieu: 'chu', can: 1, goi: ['bản sao giấy khai sinh', 'phiếu khám sức khỏe', 'tiền bảo hiểm y tế', 'tiền ăn bán trú'] }, { k: 'tien', nhan: 'Số tiền (đồng)', kieu: 'tien' }, ng('han', 'Hạn cuối', 1, 5), { k: 'cach', nhan: 'Cách nộp', kieu: 'chu', goi: ['nộp trực tiếp cho giáo viên chủ nhiệm', 'chuyển khoản theo mã học sinh nhà trường đã gửi'] }] },
    { id: 'dodung', vai: 'gv', ten: 'Chuẩn bị đồ dùng, trang phục', bieu: '🎨', tieu: 'THÔNG BÁO', phu: 'Chuẩn bị đồ dùng, trang phục', truong: [ng('ngay', 'Ngày cần dùng', 1, 1), { k: 'tiet', nhan: 'Cho tiết học, hoạt động', kieu: 'chu', can: 1, goi: ['tiết Mĩ thuật', 'tiết Giáo dục thể chất', 'lễ sơ kết học kì I', 'ngày hội đọc sách'] }, { k: 'viec', nhan: 'Cần chuẩn bị, mỗi dòng một thứ', kieu: 'doan', can: 1, goi: ['Hộp màu, giấy vẽ A4', 'Đồng phục, khăn quàng', 'Giày thể thao, nước uống'] }] },
    { id: 'doigio', vai: 'gv', ten: 'Đổi giờ học, thời tiết xấu', bieu: '🌧️', tieu: 'THÔNG BÁO', phu: 'Thay đổi giờ học', truong: [{ k: 'loai', nhan: 'Việc cần báo', kieu: 'chon', ds: [['gio', 'đổi giờ học'], ['nghi', 'cho nghỉ học']] }, ng('tu', 'Từ ngày', 1, 1), ng('den', 'Đến hết ngày', 0, 1), { k: 'lydo', nhan: 'Lý do', kieu: 'chu', goi: ['trời rét đậm', 'mưa bão', 'nhà trường tổ chức hội thi'] }, { k: 'vao', nhan: 'Giờ vào học', kieu: 'gio', can: 1, khi: function (v) { return v.loai !== 'nghi'; } }, { k: 'tan', nhan: 'Giờ tan học', kieu: 'gio', khi: function (v) { return v.loai !== 'nghi'; } }, { k: 'viec', nhan: 'Dặn dò, mỗi dòng một ý', kieu: 'doan', goi: ['Mặc đủ ấm khi đến lớp', 'Đón các em đúng giờ', 'Theo dõi tin nhắn của lớp để biết ngày đi học lại'] }] },
    { id: 'dau', vai: 'gv', ten: 'Thư đầu năm học', bieu: '🌱', tieu: 'THƯ GỬI PHỤ HUYNH', phu: 'Đầu năm học {nam}', truong: [{ k: 'lienhe', nhan: 'Giờ tiện liên hệ', kieu: 'chu', goi: ['từ 17 giờ đến 20 giờ các ngày trong tuần', 'sau giờ tan học'] }, { k: 'viec', nhan: 'Mong gia đình phối hợp, mỗi dòng một ý', kieu: 'doan', can: 1, goi: ['Cho con đi học đúng giờ, đủ đồ dùng', 'Kiểm tra vở và nhắc con chuẩn bị bài mỗi tối', 'Báo trước khi con nghỉ học', 'Dạy con nhớ số điện thoại của bố mẹ'] }] }
  ];
  C.mau = function (id) { return C.MAU.filter(function (m) { return m.id === id; })[0] || C.MAU[0]; };
  C.hien = function (m, v) { return m.truong.filter(function (t) { return !t.khi || t.khi(v); }); };
  C.macDinh = function (id, nay) { var v = {}; C.mau(id).truong.forEach(function (t) { v[t.k] = t.kieu === 'ngay' ? (t.mac == null ? '' : C.cong(nay, t.mac)) : t.kieu === 'chon' ? t.ds[0][0] : t.kieu === 'tich' ? !!t.bat : ''; }); return v; };
  /* gợi ý điền nhanh, thay {con}, {lop} */
  C.goi = function (t, h) { return (t.goi || []).map(function (s) { return s.replace(/\{con\}/g, h.goi || 'cháu').replace(/ ?\{lop\}/g, B.gon(h.lop) ? ' ' + B.gon(h.lop) : ''); }); };
  function sach(id, v) {   /* chỉ giữ ô đang hiện, đúng kiểu */
    var ra = {}; C.hien(C.mau(id), v || {}).forEach(function (t) { var x = v ? v[t.k] : null; ra[t.k] = t.kieu === 'ngay' ? (C.hopLe(x) ? x : '') : t.kieu === 'gio' ? C.gio(x) : t.kieu === 'tich' ? !!x : t.kieu === 'chon' ? (t.ds.some(function (d) { return d[0] === x; }) ? x : t.ds[0][0]) : t.kieu === 'doan' ? String(x || '') : t.kieu === 'tien' ? (function (n) { return n > 0 ? B.vietTien(n) + ' đồng' : ''; })(B.tien(x)) : gon(x); });
    if (ra.den && (!ra.tu || ra.den < ra.tu)) ra.den = ''; return ra;
  }
  C.sach = sach;
  C.thieu = function (id, v, h) {
    var m = C.mau(id), s = sach(id, v), ra = []; if (m.vai === 'ph') { if (!gon(h.con)) ra.push('Tên con'); if (!gon(h.lop)) ra.push('Lớp'); } else if (!gon(h.lop)) ra.push('Lớp');
    C.hien(m, v).forEach(function (t) { if (t.can && (t.kieu === 'doan' ? !dong(s[t.k]).length : !s[t.k])) ra.push(t.nhan.split(',')[0].replace(/: .*/, '')); }); if (id === 'dau' && !gon(h.ten)) ra.push('Họ tên thầy cô'); return ra;
  };
  C.nhac = function (id, v, nay) {
    var s = sach(id, v), ra = [], a = s.tu || s.ngay; if (v.den && v.tu && C.hopLe(v.den) && C.hopLe(v.tu) && v.den < v.tu) ra.push('Ngày kết thúc đang trước ngày bắt đầu, hãy chọn lại.'); if (a && a < nay) ra.push('Ngày ' + C.ngayNgan(a, nay) + ' đã qua.');
    var hoc = /^(nghi|muon|don|theduc|dodung)$/.test(id) || (id === 'bantru'); if (hoc && a && !C.soNgayHoc(a, s.den || a, s.t7)) ra.push(hoa(C.khoang(a, s.den, false, nay)) + ' không phải ngày học' + (id === 'nghi' ? ', nếu lớp học thứ Bảy thì đánh dấu ô bên dưới.' : '.'));
    if (id === 'nghi' && a && C.soNgayHoc(a, s.den || a, s.t7) > 3) ra.push('Nghỉ quá 3 ngày liên tục thì đơn gửi cả Ban Giám hiệu; giáo viên chủ nhiệm được cho phép nghỉ tối đa 3 ngày liên tục.');
    if (s.han && s.ngay && s.han > s.ngay) ra.push('Hạn đăng ký đang sau ngày đi.'); return ra;
  };

  /* ---------- người gửi, người nhận ---------- */
  function nguoiPh(h) {
    var xg = h.xung === 'em' || h.xung === 'mình' ? h.xung : 'tôi', gg = h.gioi === 'thầy' || h.gioi === 'thầy cô' ? h.gioi : 'cô', gv = gon(h.gv), con = gon(h.con), goi = /^(cháu|con|bé|em)$/.test(h.goi) ? h.goi : 'cháu', la = gon(h.la) || 'phụ huynh', lop = gon(h.lop).replace(/^lớp\s+/i, '');
    return { xg: xg, gg: gg, gv: gv && gg !== 'thầy cô' ? gg + ' ' + B.tenGoi(gv) : gg, gvDu: gv, a: xg === 'em' ? ' ạ' : '', con: con || TR, goi: goi, la: la, lop: lop, ten: gon(h.viet), sdt: gon(h.sdt), truong: gon(h.truong) };
  }
  function laAi(p, du) { var con = p.goi === 'con' ? 'của ' + p.con : (/^(mẹ|bố|ba|má|cha|ông|bà)$/.test(p.la) ? '' : 'của ') + p.goi + ' ' + p.con; return p.xg + ' là ' + (du && p.ten ? p.ten + ', ' : '') + p.la + ' ' + con + (p.lop ? ' lớp ' + p.lop : ''); }
  function nguoiGv(h) {
    var xg = /^(tôi|cô|thầy|em)$/.test(h.xung) ? h.xung : 'tôi', goi = /^(quý phụ huynh|bố mẹ các con|các anh chị)$/.test(h.goi) ? h.goi : 'quý phụ huynh', lop = gon(h.lop).replace(/^lớp\s+/i, '');
    return { xg: xg, goi: goi, hs: goi === 'bố mẹ các con' ? 'các con' : 'các em', a: xg === 'em' ? ' ạ' : '', lop: lop, ten: gon(h.ten), sdt: gon(h.sdt), truong: gon(h.truong) };
  }

  /* ---------- nội dung từng mẫu cho phụ huynh ----------
     p: người; s: ô đã dọn; N(iso) ngày trong tin; trả về { xin, them } */
  var PH = {
    nghi: function (p, s, nay) {
      var n = s.tu ? C.soNgayHoc(s.tu, s.den || s.tu, s.t7) : 0, nhieu = s.den && s.den !== s.tu, buoi = { sang: 'buổi sáng ', chieu: 'buổi chiều ' }[s.buoi] || '';
      return { xin: p.xg + ' xin phép cho ' + p.goi + ' nghỉ học ' + (!s.tu ? TR : nhieu ? (n ? n + ' ngày, ' : '') + C.khoang(s.tu, s.den, false, nay) : buoi + C.ngayGan(s.tu, nay)) + ', vì ' + (C.giua(s.lydo) || TR) + p.a, them: ['gia đình sẽ nhắc ' + p.goi + ' chép bài và làm bài đầy đủ', 'nhờ ' + p.gg + ' nhắn giúp ' + p.xg + ' nội dung bài học trong ' + (nhieu ? 'những ngày ' + p.goi + ' nghỉ' : 'buổi ' + p.goi + ' nghỉ') + p.a, s.kem ? p.xg + ' sẽ gửi giấy khám bệnh khi ' + p.goi + ' đi học lại' : ''] };
    },
    muon: function (p, s, nay) {
      var ng = s.ngay ? C.ngayGan(s.ngay, nay) : TR, ld = ', vì ' + (C.giua(s.lydo) || TR) + p.a; return s.loai === 'som' ? { xin: p.xg + ' xin phép đón ' + p.goi + ' về sớm lúc ' + (s.gio || TR) + ' ' + ng + ld, them: [s.nguoi ? 'người đón là ' + cua(s.nguoi, p.goi) : '', 'nhờ ' + p.gg + ' cho ' + p.goi + ' chuẩn bị sẵn sách vở trước giờ đón' + p.a] }
        : { xin: p.xg + ' xin phép cho ' + p.goi + ' đến lớp muộn ' + ng + ', khoảng ' + (s.gio || TR) + ' ' + p.goi + ' có mặt' + ld, them: ['nhờ ' + p.gg + ' cho ' + p.goi + ' vào lớp khi đến nơi và nhắc giúp phần bài đã học' + p.a] };
    },
    don: function (p, s, nay) {
      return { xin: p.xg + ' nhờ ' + (s.quanhe ? thuong(s.quanhe) : TR) + ' ' + (s.nguoi || TR) + ' đón ' + p.goi + (s.gio ? ' lúc ' + s.gio : '') + ' ' + (!s.tu ? TR : s.den && s.den !== s.tu ? C.khoang(s.tu, s.den, false, nay) : C.ngayGan(s.tu, nay)) + p.a, them: [s.sdt ? 'số điện thoại người đón là ' + s.sdt : '', s.nhan ? 'dấu hiệu nhận ra: ' + s.nhan : '', 'nhờ ' + p.gg + ' chỉ giao ' + p.goi + ' cho đúng người này, có gì chưa rõ thì gọi ngay cho ' + p.xg + p.a] };
    },
    theduc: function (p, s, nay) { return { xin: p.xg + ' xin phép cho ' + p.goi + ' không vận động trong giờ Giáo dục thể chất ' + (!s.tu ? TR : s.den && s.den !== s.tu ? C.khoang(s.tu, s.den, false, nay) : C.ngayGan(s.tu, nay)) + ', vì ' + (C.giua(s.lydo) || TR) + p.a, them: [s.ngoi ? p.goi + ' vẫn ngồi cùng lớp để theo dõi bài' : '', s.kem ? p.xg + ' gửi kèm giấy khám bệnh' : '', 'nhờ ' + p.gg + ' báo giúp thầy cô dạy thể dục' + p.a] }; },
    bantru: function (p, s, nay) {
      var ld = s.lydo ? ', vì ' + C.giua(s.lydo) : '', tu = s.tu ? C.ngayNgan(s.tu, nay) : TR; if (s.loai === 'tam') return { xin: p.xg + ' báo ' + p.goi + ' tạm nghỉ ăn bán trú ' + (!s.tu ? TR : s.den && s.den !== s.tu ? C.khoang(s.tu, s.den, false, nay) : C.ngayGan(s.tu, nay)) + ld + p.a, them: ['nhờ ' + p.gg + ' báo giúp nhà bếp' + p.a] };
      if (s.loai === 'thoi') return { xin: p.xg + ' xin cho ' + p.goi + ' thôi ăn bán trú từ ' + tu + ld + p.a, them: ['nhờ ' + p.gg + ' cho ' + p.xg + ' biết cần làm thêm thủ tục gì' + p.a] }; return { xin: p.xg + ' đăng ký cho ' + p.goi + ' ăn, nghỉ bán trú từ ' + tu + p.a, them: [s.an ? 'khi ăn nhờ ' + p.gg + ' lưu ý giúp: ' + p.goi + ' ' + C.giua(s.an).replace(new RegExp('^' + p.goi + ' ', 'i'), '') : '', 'nhờ ' + p.gg + ' cho ' + p.xg + ' biết các khoản cần nộp' + p.a] };
    },
    gap: function (p, s, nay) { var luc = [s.gio ? 'lúc ' + s.gio : '', s.ngay ? C.ngayGan(s.ngay, nay) : ''].filter(Boolean).join(' '); return { xin: p.xg + (s.cach === 'goi' ? ' xin gọi điện cho ' : ' xin gặp ') + p.gg + ' để trao đổi về ' + (C.giua(s.noi) || TR) + p.a, them: [luc ? p.xg + ' thuận tiện ' + luc : '', 'nhờ ' + p.gg + ' chọn giúp ' + p.xg + ' giờ phù hợp' + p.a] }; }
  };
  function tinPh(id, s, h, dai, nay) {
    var p = nguoiPh(h), k = PH[id](p, s, nay), them = k.them.filter(Boolean).map(cau), cam = p.xg === 'em' ? 'Em cảm ơn ' + p.gg + ' ạ.' : p.xg === 'mình' ? 'Cảm ơn ' + p.gg + ' nhiều.' : 'Cảm ơn ' + p.gg + '.';
    if (dai === 'dai') return 'Kính gửi ' + p.gg + (p.gvDu ? ' ' + p.gvDu : '') + ',\n\n' + noi([cau(laAi(p, true)), cau(k.xin)]) + '\n' + noi(them) + '\n\n' + (p.xg === 'em' ? 'Em xin chân thành cảm ơn ' + p.gg + ' ạ.' : 'Trân trọng cảm ơn ' + p.gg + '.') + (p.ten || p.sdt ? '\n' + [p.ten, p.sdt ? 'ĐT: ' + p.sdt : ''].filter(Boolean).join(', ') : '');
    var dau = p.xg === 'em' ? 'Em chào ' + p.gv + ' ạ. ' + cau(laAi(p, dai === 'vua')) : cau('Chào ' + p.gv + ', ' + laAi(p, dai === 'vua')); return noi([dau, cau(k.xin)].concat(dai === 'vua' ? them : id === 'don' ? them.slice(0, -1) : [], [cam]));
  }

  /* ---------- nội dung từng mẫu cho giáo viên: { chinh: [câu], y: [gạch đầu dòng], nho: [câu nhờ] } ---------- */
  function y0(y) { return y.length ? y : [TR]; }   /* danh sách bắt buộc còn trống thì để chỗ */
  var GV = {
    hop: function (p, s) { return { chinh: ['kính mời ' + p.goi + ' dự họp phụ huynh' + (p.lop ? ' lớp ' + p.lop : '') + ' lúc ' + (s.gio || TR) + ', ' + (s.ngay ? C.ngayDu(s.ngay) : TR) + ', tại ' + (s.noi || TR)], dauY: 'Nội dung:', y: dong(s.viec), nho: ['mong ' + p.goi + ' sắp xếp thời gian đến dự đầy đủ, ai bận thì báo trước cho ' + p.xg + p.a] }; },
    nghile: function (p, s) { var n = s.tu ? C.soNgayHoc(s.tu, s.den || s.tu, s.t7) : 0; return { chinh: [p.hs + ' nghỉ ' + (/^(học|tết|lễ)/i.test(s.dip) ? '' : s.dip ? 'học dịp ' : '') + (s.dip || TR) + ' ' + (s.tu ? C.khoang(s.tu, s.den, true) : TR), s.tu ? 'ngày đi học lại: ' + C.ngayDu(C.ngayHocSau(s.den || s.tu, s.t7)) + (n > 1 ? ', nghỉ ' + n + ' ngày học' : '') : ''], dauY: 'Trong những ngày nghỉ, nhờ ' + p.goi + ' nhắc ' + p.hs + ':', y: dong(s.viec), nho: [] }; },
    dangoai: function (p, s) { return { chinh: ['lớp' + (p.lop ? ' ' + p.lop : '') + ' tổ chức cho ' + p.hs + ' đi tham quan, trải nghiệm tại ' + (s.noi || TR) + ', ' + (s.ngay ? C.ngayDu(s.ngay) : TR)], dauY: '', y: ['Tập trung: ' + (s.gio || TR) + (s.cho ? ', ' + s.cho : ''), s.ve ? 'Về đến trường: khoảng ' + s.ve : '', s.mang ? 'Mang theo: ' + s.mang : '', s.tien ? 'Chi phí: ' + s.tien + ' mỗi em' : ''].filter(Boolean), nho: [s.han ? 'nhờ ' + p.goi + ' đăng ký trước ' + C.ngayDu(s.han) + p.a : 'nhờ ' + p.goi + ' đăng ký với ' + p.xg + ' để chuẩn bị xe và người đi cùng' + p.a] }; },
    ktra: function (p, s, nay) { return { chinh: [], dauY: 'Lịch kiểm tra ' + (s.ki || TR) + (p.lop ? ' của lớp ' + p.lop : '') + ':', y: y0(C.lich(s.lich, nay).map(function (l) { return l.ngay ? hoa(l.ten) + ': ' + C.ngayDu(l.ngay) + (l.them ? ', ' + l.them : '') : hoa(l.ten); })), dauY2: 'Nhờ ' + p.goi + ' nhắc ' + p.hs + ':', y2: dong(s.viec), nho: [] }; },
    nop: function (p, s) { return { chinh: ['nhờ ' + p.goi + ' ' + (/^(nộp|đóng) /i.test(s.viec1) ? '' : 'nộp ') + (s.viec1 ? s.viec1.charAt(0).toLowerCase() + s.viec1.slice(1) : TR) + (s.tien ? ' (' + s.tien + ')' : '') + ', chậm nhất ' + (s.han ? C.ngayDu(s.han) : TR) + p.a], dauY: '', y: s.cach ? ['Cách nộp: ' + s.cach] : [], nho: ['gia đình nào đã nộp xin bỏ qua tin này, có khó khăn thì nhắn riêng cho ' + p.xg + p.a] }; },
    dodung: function (p, s) { return { chinh: [(s.ngay ? C.ngayDu(s.ngay) : TR) + ', ' + p.hs + ' có ' + (s.tiet || TR)], dauY: 'Nhờ ' + p.goi + ' chuẩn bị cho ' + p.hs + ':', y: y0(dong(s.viec)), nho: [] }; },
    doigio: function (p, s) { var k = s.tu ? (s.den && s.den !== s.tu ? '' : 'vào ') + C.khoang(s.tu, s.den, true) : TR, ld = s.lydo ? ' do ' + C.giua(s.lydo) : ''; return s.loai === 'nghi' ? { chinh: [p.hs + ' nghỉ học ' + k + ld], dauY: 'Nhờ ' + p.goi + ' lưu ý:', y: dong(s.viec), nho: [] } : { chinh: ['giờ học của lớp' + (p.lop ? ' ' + p.lop : '') + ' thay đổi ' + k + ld, 'vào học lúc ' + (s.vao || TR) + (s.tan ? ', tan học lúc ' + s.tan : '')], dauY: 'Nhờ ' + p.goi + ' lưu ý:', y: dong(s.viec), nho: [] }; },
    dau: function (p, s) { return { chinh: [p.xg + ' là ' + (p.ten || TR) + ', giáo viên chủ nhiệm lớp ' + (p.lop || TR) + ' năm học ' + p.nam, p.sdt || s.lienhe ? 'khi cần trao đổi, ' + p.goi + ' liên hệ với ' + p.xg + (p.sdt ? ' qua số ' + p.sdt : '') + (s.lienhe ? ', ' + s.lienhe : '') : ''], dauY: 'Để ' + p.hs + ' học tốt, mong ' + p.goi + ' cùng phối hợp:', y: y0(dong(s.viec)), nho: [] }; }
  };
  C.namHoc = function (nay) { var p = tach(nay), y = p[1] >= 6 ? p[0] : p[0] - 1; return y + '–' + (y + 1); };
  function thanGv(id, s, h, nay) { var p = nguoiGv(h); p.nam = C.namHoc(nay); var k = GV[id](p, s, nay); k.p = p; k.chinh = k.chinh.filter(Boolean).map(cau); k.nho = k.nho.filter(Boolean).map(cau); return k; }
  function tinGv(id, s, h, dai, nay) {
    var k = thanGv(id, s, h, nay), p = k.p, lop = p.lop ? ' lớp ' + p.lop : '', chao = p.goi === 'quý phụ huynh' ? 'Kính gửi quý phụ huynh' + lop + ',' : p.goi === 'bố mẹ các con' ? 'Chào bố mẹ các con' + lop + ',' : 'Chào các anh chị phụ huynh' + lop + ',', cam = p.goi === 'quý phụ huynh' ? 'Trân trọng cảm ơn quý phụ huynh.' : 'Cảm ơn ' + p.goi + p.a + '.', ky = p.ten ? 'GVCN: ' + p.ten + (p.sdt ? ' – ' + p.sdt : '') : '';
    function khoi(d, y, ngang) { if (!y || !y.length) return ''; return ngang ? (d ? d + ' ' : '') + y.join('; ') + '.' : (d ? d + '\n' : '') + y.map(function (x) { return '- ' + x; }).join('\n'); }
    if (dai === 'ngan') return noi([chao.replace(/,$/, ':')].concat(k.chinh, [khoi(k.dauY, k.y, 1)], id === 'hop' || id === 'dangoai' ? k.nho : [], [cam]));
    var ra = [chao, noi(k.chinh), khoi(k.dauY, k.y), khoi(k.dauY2, k.y2), noi(k.nho), cam].filter(Boolean); if (dai === 'dai') { if (p.truong) ra.unshift(hoa(p.truong)); ra.push(ky || 'Giáo viên chủ nhiệm'); return ra.join('\n\n'); } return ra.join('\n') + (ky && id !== 'dau' ? '\n' + ky : '');
  }
  C.tin = function (id, v, h, dai, nay) { var m = C.mau(id), s = sach(id, v); return (m.vai === 'ph' ? tinPh : tinGv)(id, s, h, dai, nay); };

  /* ---------- tờ giấy ---------- */
  function d(x) { return L + (x === TR ? '' : x || '') + R; }
  C.giay = function (id, v, h, nay) {
    var m = C.mau(id), s = sach(id, v), ng = tach(nay), noiN = gon(h.noi), ngay = (noiN ? noiN + ', ngày ' : 'Ngày ') + ng[2] + ' tháng ' + ng[1] + ' năm ' + ng[0];
    if (m.vai === 'gv') {
      var k = thanGv(id, s, h, nay), p = k.p, doan = k.chinh.map(function (c) { return { t: c }; }); if (k.y.length) { if (k.dauY) doan.push({ t: k.dauY }); k.y.forEach(function (y) { doan.push({ y: y }); }); } if (k.y2 && k.y2.length) { doan.push({ t: k.dauY2 }); k.y2.forEach(function (y) { doan.push({ y: y }); }); } k.nho.forEach(function (c) { doan.push({ t: c }); }); doan.push({ t: 'Trân trọng cảm ơn ' + p.goi + '.' });
      return { qh: false, dau: [hoa(p.truong || 'Trường ' + TR + TR), 'Lớp ' + (p.lop || TR)], tieu: m.tieu, phu: (m.phu || '').replace('{nam}', p.nam), kinh: ['Kính gửi: ' + (p.goi === 'quý phụ huynh' ? 'Quý phụ huynh' : p.goi === 'bố mẹ các con' ? 'Bố mẹ các con' : 'Các anh chị phụ huynh') + (p.lop ? ' lớp ' + p.lop : '')], doan: doan, ky: { phai: 'Giáo viên chủ nhiệm', ten: p.ten, trai: '' }, ngay: ngay, phieu: s.phieu ? { hoi: id === 'hop' ? 'Dự họp phụ huynh' + (s.ngay ? ' ' + C.ngayNgan(s.ngay) : '') : 'Đăng ký đi ' + (s.noi || TR) + (s.ngay ? ', ' + C.ngayNgan(s.ngay) : ''), chon: id === 'hop' ? ['Có dự', 'Không dự được'] : ['Đồng ý cho con tham gia', 'Không tham gia'] } : null };
    }
    var q = nguoiPh(h), cd = h.goi === 'em' ? 'em' : 'cháu', gg = q.gg, n = s.tu ? C.soNgayHoc(s.tu, s.den || s.tu, s.t7) : 0, nhieu = s.den && s.den !== s.tu, kh = s.tu ? C.khoang(s.tu, s.den, true) : '', ld = C.giua(s.lydo), da = [], tren = id === 'nghi' && n > 3;
    da.push({ t: 'Tôi là ' + d(q.ten) + ', ' + (h.la ? q.la : d('')) + ' của ' + cd + ' ' + d(q.con) + ', học sinh lớp ' + d(q.lop) + (q.truong ? ' ' + q.truong.replace(/^Trường/, 'trường') : '') + '.' });
    if (id === 'nghi') { da.push({ t: 'Tôi viết đơn này kính xin ' + (tren ? 'nhà trường và ' : '') + gg + ' cho ' + cd + ' được nghỉ học ' + (!s.tu ? d('') : nhieu ? (n ? d(n + ' ngày') + ', ' : '') + d(kh) : d(({ sang: 'buổi sáng ', chieu: 'buổi chiều ' }[s.buoi] || '') + kh)) + '.' }, { t: 'Lý do: ' + d(ld) + '.' }, { t: 'Trong thời gian nghỉ, gia đình sẽ nhắc ' + cd + ' chép bài và làm bài đầy đủ.' }); if (s.kem) da.push({ t: 'Gửi kèm đơn: giấy khám bệnh.' }); }
    else if (id === 'muon') { da.push({ t: s.loai === 'som' ? 'Tôi viết đơn này xin phép ' + gg + ' cho tôi đón ' + cd + ' về sớm lúc ' + d(s.gio) + ', ' + d(s.ngay ? C.ngayDu(s.ngay) : '') + '.' : 'Tôi viết đơn này xin phép ' + gg + ' cho ' + cd + ' đến lớp muộn ' + d(s.ngay ? C.ngayDu(s.ngay) : '') + ', ' + cd + ' sẽ có mặt khoảng ' + d(s.gio) + '.' }, { t: 'Lý do: ' + d(ld) + '.' }); if (s.loai === 'som') da.push({ t: 'Người đến đón: ' + (s.nguoi ? cua(d(s.nguoi), cd) : d('')) + '.' }); }
    else if (id === 'don') da.push({ t: 'Do không đến đón ' + cd + ' được, tôi nhờ ' + d(s.quanhe ? thuong(s.quanhe) : '') + ' của ' + cd + ' là ' + d(s.nguoi) + ' đón ' + cd + (s.gio ? ' lúc ' + d(s.gio) : '') + ', ' + d(kh) + '.' }, { t: 'Điện thoại người đón: ' + d(s.sdt) + (s.nhan ? '. Dấu hiệu nhận ra: ' + d(s.nhan) : '') + '.' }, { t: 'Nhờ ' + gg + ' chỉ giao ' + cd + ' cho đúng người có tên trên. Khi có điều chưa rõ, xin gọi ngay cho tôi.' });
    else if (id === 'theduc') { da.push({ t: 'Tôi viết đơn này kính xin ' + gg + ' cho ' + cd + ' không vận động trong giờ Giáo dục thể chất ' + d(kh) + '.' }, { t: 'Lý do: ' + d(ld) + '.' }); if (s.ngoi) da.push({ t: hoa(cd) + ' vẫn ngồi cùng lớp để theo dõi bài.' }); if (s.kem) da.push({ t: 'Gửi kèm đơn: giấy khám bệnh.' }); }
    else if (id === 'bantru') { da.push({ t: s.loai === 'tam' ? 'Tôi xin báo ' + cd + ' tạm nghỉ ăn bán trú ' + d(kh) + '.' : s.loai === 'thoi' ? 'Tôi xin cho ' + cd + ' thôi ăn bán trú từ ' + d(s.tu ? C.ngayDu(s.tu) : '') + '.' : 'Tôi xin đăng ký cho ' + cd + ' ăn, nghỉ bán trú tại trường từ ' + d(s.tu ? C.ngayDu(s.tu) : '') + '.' }); if (s.loai !== 'dk') da.push({ t: 'Lý do: ' + d(ld) + '.' }); else da.push({ t: 'Lưu ý khi ăn: ' + (s.an ? d(s.an) : 'không có') + '.' }, { t: 'Gia đình xin thực hiện đúng các quy định và khoản nộp bán trú của nhà trường.' }); }
    else da.push({ t: 'Tôi xin được ' + (s.cach === 'goi' ? 'gọi điện cho ' : 'gặp ') + gg + ' để trao đổi về ' + d(C.giua(s.noi)) + '.' }, { t: 'Thời gian gia đình thuận tiện: ' + d([s.gio, s.ngay ? C.ngayDu(s.ngay) : ''].filter(Boolean).join(', ')) + '.' });
    da.push({ t: 'Kính mong ' + (tren ? 'nhà trường và ' : '') + gg + ' xem xét, giúp đỡ. Tôi xin chân thành cảm ơn.' }); if (q.sdt) da.push({ t: 'Điện thoại liên hệ: ' + d(q.sdt) + '.' });
    return { qh: true, dau: [], tieu: m.tieu, phu: '', kinh: (tren ? ['Ban Giám hiệu ' + (q.truong || 'Trường ' + TR + TR)] : []).concat([hoa(gg) + (gg === 'thầy cô' ? ' ' : ' giáo ') + (q.gvDu ? d(q.gvDu) : d('')) + ', chủ nhiệm lớp ' + d(q.lop)]), doan: da, ky: { phai: 'Người viết đơn', ten: q.ten, trai: id === 'gap' ? '' : 'Ý kiến của giáo viên chủ nhiệm' }, ngay: ngay, phieu: null };
  };
  C.tron = function (t) { return String(t).split(L).join('').split(R).join(''); };
  /* chữ có ⟦ ⟧ → [{ t, b, trong }] */
  C.manh = function (t) { var ra = []; String(t).split(L).forEach(function (x, i) { if (!i) { if (x) ra.push({ t: x }); return; } var k = x.indexOf(R), a = x.slice(0, k), b = x.slice(k + 1); ra.push(a ? { t: a, b: 1 } : { t: '……………………', trong: 1 }); if (b) ra.push({ t: b }); }); return ra; };
  goc.TIDN = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
