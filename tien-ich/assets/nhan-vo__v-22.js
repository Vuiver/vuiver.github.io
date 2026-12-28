/* =====================================================================
   TẠO NHÃN VỞ MÔN HỌC (gochoctap.vn/tien-ich/nhan-vo-mon-hoc), 20/12/2026
   Một bộ vẽ chung theo milimét (canvas 2D + Path2D từ đường SVG) cho:
   khung xem trước, 30 ảnh thu nhỏ trong thư viện, ảnh PNG nét cao và trang A4 (TIIN).
   Cần: tien-ich-common.js (TI), tien-ich-in.js (TIIN).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var PI = Math.PI;

  /* ---------- Phông chữ có đủ dấu tiếng Việt (67 phông, 5 nhóm; 20/12) ----------
     [họ phông, nét đậm, nét thường, tên hiện trong bảng chọn, nhóm, tệp phông tự đóng gói ('' = Google Fonts), làm dày nét (theo cỡ chữ), hệ số cỡ chữ điền, nạp sẵn]
     Phông tự đóng gói là phông của Phiếu luyện viết chữ (assets/tap-viet*.woff2, cùng ?v= PHIEN_PHONG trong cc20) – chỉ nạp khi được chọn.
     Ảnh xem trước trong bảng chọn: assets/nhan-vo-phong.webp, mỗi phông một ô 300 × 64 theo đúng thứ tự mảng này (vẽ lại khi thêm, bớt hoặc đổi thứ tự phông). */
  var PHONG = [
    ['Baloo 2', 800, 600, 'Baloo tròn đậm', 'tron', '', 0, 1, 1],
    ['Nunito', 800, 600, 'Nunito tròn gọn', 'tron', '', 0, 1, 1],
    ['Quicksand', 700, 500, 'Quicksand thanh', 'tron', '', 0, 1, 1],
    ['Fuzzy Bubbles', 700, 400, 'Bong bóng', 'tron', '', 0, 1],
    ['Grandstander', 800, 600, 'Nghịch ngợm', 'tron', '', 0, 1],
    ['Playpen Sans', 800, 500, 'Bút dạ', 'tron', '', 0, 1],
    ['Lemonada', 700, 500, 'Kẹo dẻo', 'tron', '', 0, 0.95],
    ['Paytone One', 400, 400, 'Béo tròn', 'tron', '', 0, 1],
    ['Comfortaa', 700, 500, 'Tròn thanh mảnh', 'tron', '', 0, 1],
    ['Itim', 400, 400, 'Hồn nhiên', 'tron', '', 0, 1.05],
    ['Mali', 700, 500, 'Trẻ thơ', 'tron', '', 0, 0.98, 1],
    ['Pangolin', 400, 400, 'Viết tay vui', 'tron', '', 0, 1, 1],
    ['Patrick Hand', 400, 400, 'Chữ tay gọn', 'tron', '', 0, 1.1, 1],
    ['Sriracha', 400, 400, 'Bút lông nhỏ', 'tron', '', 0, 1.05],
    ['Be Vietnam Pro', 800, 600, 'Không chân rõ ràng', 'noi', '', 0, 1, 1],
    ['Bungee', 400, 400, 'Khối vuông', 'noi', '', 0, 0.9],
    ['Bangers', 400, 400, 'Truyện tranh', 'noi', '', 0, 1.05],
    ['Oi', 400, 400, 'Siêu đậm', 'noi', '', 0, 0.8],
    ['Dela Gothic One', 400, 400, 'Đậm vuông', 'noi', '', 0, 0.9],
    ['Chakra Petch', 700, 500, 'Kĩ thuật', 'noi', '', 0, 1],
    ['Pacifico', 400, 400, 'Uốn đậm', 'thu', '', 0, 0.9, 1],
    ['Lobster', 400, 400, 'Cách điệu', 'thu', '', 0, 1.02, 1],
    ['Dancing Script', 700, 600, 'Uốn lượn', 'thu', '', 0, 1.2, 1],
    ['Charm', 700, 400, 'Nét bút mềm', 'thu', '', 0, 1.14, 1],
    ['Charmonman', 700, 400, 'Nét Thái mềm', 'thu', '', 0, 1.1],
    ['Srisakdi', 700, 400, 'Hoa văn cổ', 'thu', '', 0, 1.05],
    ['Pattaya', 400, 400, 'Bút lông đậm', 'thu', '', 0, 1],
    ['Great Vibes', 400, 400, 'Lượn bay', 'thu', '', 0, 1.3],
    ['GHT Nghe Thuat MC', 400, 400, 'Cung đình', 'thu', 'tap-viet-mc.woff2', 0, 1.26],
    ['GHT Nghe Thuat GV', 400, 400, 'Uyển chuyển', 'thu', 'tap-viet-gv.woff2', 0, 1.22],
    ['GHT Nghe Thuat PS', 400, 400, 'Bút sắt', 'thu', 'tap-viet-ps.woff2', 0, 1.26],
    ['GHT Nghe Thuat IT', 400, 400, 'Thanh tú', 'thu', 'tap-viet-it.woff2', 0, 1.35],
    ['GHT Nghe Thuat AL', 400, 400, 'Dịu dàng', 'thu', 'tap-viet-al.woff2', 0, 1.32],
    ['GHT Nghe Thuat ME', 400, 400, 'Hoa văn', 'thu', 'tap-viet-me.woff2', 0, 1.31],
    ['GHT Nghe Thuat IM', 400, 400, 'Hoàng gia', 'thu', 'tap-viet-im.woff2', 0, 1.25],
    ['GHT Nghe Thuat CA', 400, 400, 'Kiêu sa', 'thu', 'tap-viet-ca.woff2', 0, 1.23],
    ['GHT Nghe Thuat BR', 400, 400, 'Phóng khoáng', 'thu', 'tap-viet-br.woff2', 0, 1.22],
    ['GHT Nghe Thuat CH', 400, 400, 'Duyên dáng', 'thu', 'tap-viet-ch.woff2', 0, 1.06],
    ['GHT Nghe Thuat AB', 400, 400, 'Bút lông', 'thu', 'tap-viet-ab.woff2', 0, 1.27],
    ['GHT Nghe Thuat DS', 400, 400, 'Nhịp nhàng', 'thu', 'tap-viet-ds.woff2', 0, 1.25],
    ['GHT Nghe Thuat PA', 400, 400, 'Cọ tròn', 'thu', 'tap-viet-pa.woff2', 0, 1.07],
    ['GHT Nghe Thuat LO', 400, 400, 'Đậm đà', 'thu', 'tap-viet-lo.woff2', 0, 1.02],
    ['GHT Nghe Thuat GG', 400, 400, 'Gô-tích', 'thu', 'tap-viet-gg.woff2', 0, 1.07],
    ['GHT Nghe Thuat EP', 400, 400, 'Tròn đầy', 'thu', 'tap-viet-ep.woff2', 0, 1.32],
    ['GHT Nghe Thuat BO', 400, 400, 'Quý phái', 'thu', 'tap-viet-bo.woff2', 0, 1.34],
    ['GHT Nghe Thuat CO', 400, 400, 'Mảnh mai', 'thu', 'tap-viet-co.woff2', 0, 1.35],
    ['GHT Nghe Thuat GW', 400, 400, 'Nhẹ nhàng', 'thu', 'tap-viet-gw.woff2', 0, 1.34],
    ['GHT Nghe Thuat SF', 400, 400, 'Bút kim', 'thu', 'tap-viet-sf.woff2', 0, 1.14],
    ['GHT Nghe Thuat MD', 400, 400, 'Thư thả', 'thu', 'tap-viet-md.woff2', 0, 1.21],
    ['GHT Nghe Thuat SS', 400, 400, 'Tròn đậm', 'thu', 'tap-viet-ss.woff2', 0, 1.08],
    ['GHT Nghe Thuat NA', 400, 400, 'Thon thả', 'thu', 'tap-viet-na.woff2', 0, 1.35],
    ['GHT Tap Viet', 400, 400, 'Tiểu học', 'tay', 'tap-viet.woff2', 0.055, 1.22],
    ['GHT Tap Viet CD', 400, 400, 'Cổ điển', 'tay', 'tap-viet-cd.woff2', 0.055, 1.22],
    ['GHT Tap Viet HM', 400, 400, 'Hoa mỹ', 'tay', 'tap-viet-hm.woff2', 0.055, 1.22],
    ['GHT Tap Viet BB', 400, 400, 'Bay bướm', 'tay', 'tap-viet-bb.woff2', 0.055, 1.22],
    ['GHT Tap Viet MM', 400, 400, 'Mềm mại', 'tay', 'tap-viet-mm.woff2', 0.055, 1.22],
    ['GHT Tap Viet TT', 400, 400, 'Tròn trịa', 'tay', 'tap-viet-tt.woff2', 0.055, 1.22],
    ['GHT Thuong Ngay BL', 400, 400, 'Tròn nối nét', 'tay', 'tap-viet-bl.woff2', 0, 1.04],
    ['GHT Thuong Ngay BH', 400, 400, 'In nghiêng', 'tay', 'tap-viet-bh.woff2', 0, 1.01],
    ['GHT Thuong Ngay ML', 400, 400, 'Bút chì', 'tay', 'tap-viet-ml.woff2', 0, 1.02],
    ['GHT Thuong Ngay MW', 400, 400, 'Bút bi', 'tay', 'tap-viet-mw.woff2', 0, 1.25],
    ['GHT Thuong Ngay OB', 400, 400, 'Viết nhanh', 'tay', 'tap-viet-ob.woff2', 0, 1.2],
    ['Mynerve', 400, 400, 'Viết vội', 'tay', '', 0, 1.05],
    ['Sedgwick Ave', 400, 400, 'Phấn bảng', 'tay', '', 0, 1.05],
    ['Playfair Display', 800, 600, 'Có chân sang trọng', 'chan', '', 0, 1, 1],
    ['Merriweather', 700, 400, 'Có chân học thuật', 'chan', '', 0, 1, 1],
    ['Yeseva One', 400, 400, 'Cổ điển đậm', 'chan', '', 0, 1]
  ];
  var NHOM_PHONG = [['tron', 'Tròn vui, hợp tên môn'], ['noi', 'Nổi bật, đậm'], ['thu', 'Thư pháp, chữ uốn'], ['tay', 'Chữ viết tay'], ['chan', 'Có chân, trang trọng']];
  var PHIEN_TRANH = '10';   /* 5 (21/12): chữ NHÃN VỞ trên dải mẫu tranh do công cụ vẽ; 6: sticker làm sạch vết cắt; 7: lớp chữ vẽ tay riêng (-t); 8 (21/12): bộ Bút lông tách cụm tên (chữ + vệt bút + viền) gọn, nền xóa khớp lớp chữ; 9 (21/12): cả 50 sticker cắt lại – lớp chữ chỉ còn chữ + viền trắng, nền xóa sạch; 10 (21/12): nền vẽ tiếp hình bị chữ che (cờ, sách, cầu vồng…) */   /* 2 (21/12): xóa chữ bằng LaMa; 3: xóa cả chữ nhãn và dòng kẻ, công cụ tự vẽ khối thông tin */
  var PV = (document.getElementById('nvTool') || { dataset: {} }).dataset.pv || '2';
  function pc(ten) { for (var i = 0; i < PHONG.length; i++) if (PHONG[i][0] === ten) return PHONG[i]; return PHONG[0]; }
  function font(ten, dam, co, nghieng) { var p = pc(ten); return (nghieng ? 'italic ' : '') + (dam ? p[1] : p[2]) + ' ' + co + 'px "' + p[0] + '", "Be Vietnam Pro", Arial, sans-serif'; }
  function dayNet(ten) { return pc(ten)[6] || 0; }   /* phông nét mảnh (chữ viết tay học sinh): vẽ thêm viền cùng màu cho đủ độ dày */
  function cssGoogle(ds) { return 'https://fonts.googleapis.com/css2?' + ds.map(function (p) { var t = p[0].replace(/ /g, '+'); return p[1] === p[2] ? 'family=' + t + (p[1] === 400 ? '' : ':wght@' + p[1]) : 'family=' + t + ':wght@' + Math.min(p[1], p[2]) + ';' + Math.max(p[1], p[2]); }).join('&') + '&display=swap'; }
  (function napCss() { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = cssGoogle(PHONG.filter(function (p) { return p[8]; })); document.head.appendChild(l); })();
  var daNap = {}, dangNap = {};
  function chuoiPhong(p) { var a = [p[1] + ' 20px "' + p[0] + '"']; if (p[2] !== p[1]) a.push(p[2] + ' 20px "' + p[0] + '"'); return a; }
  function napMot(ten) {
    if (daNap[ten]) return Promise.resolve(); if (dangNap[ten]) return dangNap[ten];
    var p = pc(ten), pr;
    if (!document.fonts || !document.fonts.load) pr = Promise.resolve();
    else if (p[5]) { if (!window.FontFace) pr = Promise.resolve(); else { var ff = new FontFace(p[0], 'url(/tien-ich/assets/' + p[5] + '?v=' + PV + ') format("woff2")'); document.fonts.add(ff); pr = ff.load(); } }
    else {
      pr = new Promise(function (xong) {
        if (p[8]) return xong(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = cssGoogle([p]); l.onload = l.onerror = function () { xong(); }; document.head.appendChild(l);
      }).then(function () { return Promise.all(chuoiPhong(p).map(function (f) { return document.fonts.load(f, 'Toán Tiếng Việt ữỳẫ'); })); });
    }
    return (dangNap[ten] = Promise.resolve(pr).then(function () { daNap[ten] = 1; if (window.TIIN && !p[8]) TIIN.themPhong(chuoiPhong(p)); }, function () { daNap[ten] = 1; }));
  }
  function napPhong(ds) { return Promise.all(ds.map(napMot)); }

  /* ---------- Môn học ---------- */
  var MON = [['Toán', 'Mathematics'], ['Tiếng Việt', 'Vietnamese'], ['Tập viết', 'Handwriting'], ['Chính tả', 'Dictation'], ['Ngữ văn', 'Literature'],
    ['Tiếng Anh', 'English'], ['Tiếng Nga', 'Russian'], ['Tiếng Trung', 'Chinese'], ['Tiếng Nhật', 'Japanese'], ['Tiếng Hàn', 'Korean'], ['Tiếng Đức', 'German'], ['Tiếng Pháp', 'French'],
    ['Tự nhiên và Xã hội', 'Nature & Society'], ['Khoa học', 'Science'], ['Khoa học tự nhiên', 'Natural Science'], ['Vật lí', 'Physics'], ['Hóa học', 'Chemistry'], ['Sinh học', 'Biology'],
    ['Lịch sử và Địa lí', 'History & Geography'], ['Lịch sử', 'History'], ['Địa lý', 'Geography'], ['Đạo đức', 'Ethics'], ['Giáo dục công dân', 'Civic Education'],
    ['Giáo dục Kinh tế và pháp luật', 'Economic & Legal Education'], ['Tin học', 'Informatics'], ['Công nghệ', 'Technology'], ['Âm nhạc', 'Music'], ['Mĩ thuật', 'Fine Arts'],
    ['Hoạt động trải nghiệm', 'Experiential Activities'], ['Hoạt động trải nghiệm, hướng nghiệp', 'Experiential Activities & Career Guidance'], ['Giáo dục thể chất', 'Physical Education'],
    ['Giáo dục Quốc phòng', 'National Defence Education'], ['Vở ghi', 'Notebook'], ['Vở bài tập', 'Workbook'], ['Vở ô li', 'Grid Notebook']];
  var BO_MON = {
    l12: ['Toán', 'Tiếng Việt', 'Tập viết', 'Chính tả', 'Tiếng Anh', 'Tự nhiên và Xã hội', 'Đạo đức', 'Âm nhạc', 'Mĩ thuật', 'Hoạt động trải nghiệm', 'Giáo dục thể chất', 'Vở bài tập'],
    l3: ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Tự nhiên và Xã hội', 'Đạo đức', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Hoạt động trải nghiệm', 'Giáo dục thể chất', 'Vở bài tập'],
    l45: ['Toán', 'Tiếng Việt', 'Tiếng Anh', 'Khoa học', 'Lịch sử và Địa lí', 'Đạo đức', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Hoạt động trải nghiệm', 'Giáo dục thể chất'],
    thcs: ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Khoa học tự nhiên', 'Lịch sử và Địa lí', 'Giáo dục công dân', 'Tin học', 'Công nghệ', 'Âm nhạc', 'Mĩ thuật', 'Hoạt động trải nghiệm, hướng nghiệp', 'Giáo dục thể chất'],
    thpt: ['Toán', 'Ngữ văn', 'Tiếng Anh', 'Lịch sử', 'Giáo dục thể chất', 'Giáo dục Quốc phòng', 'Hoạt động trải nghiệm, hướng nghiệp', 'Vật lí', 'Hóa học', 'Sinh học', 'Địa lý', 'Giáo dục Kinh tế và pháp luật', 'Tin học', 'Công nghệ']
  };
  function boDau(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  /* nhóm hình theo môn: chọn biểu tượng và màu cho mẫu "đổi màu theo môn" */
  function loaiMon(t) {
    var s = boDau(t);
    var D = [[/tu nhien (va )?xa hoi|nature/, 'tnxh'], [/toan|math|hinh hoc|dai so/, 'toan'], [/tieng viet|tap viet|chinh ta|ngu van|van hoc|literature|vietnamese|handwriting|dictation/, 'tv'],
      [/tieng anh|english/, 'anh'], [/tieng (nga|trung|nhat|han|duc|phap)|ngoai ngu|russian|chinese|japanese|korean|german|french/, 'nn'], [/vat li|vat ly|physics/, 'ly'],
      [/hoa hoc|chemistry/, 'hoa'], [/sinh hoc|biology/, 'sinh'], [/khoa hoc|science/, 'khoa'], [/kinh te|phap luat|economic/, 'ktpl'], [/quoc phong|an ninh|defence/, 'qp'],
      [/lich su|history/, 'su'], [/dia li|dia ly|geography/, 'dia'], [/dao duc|cong dan|gdcd|ethic|civic/, 'dd'], [/tin hoc|informatic|computer/, 'tin'], [/cong nghe|technology/, 'cn'], [/am nhac|music/, 'nhac'],
      [/mi thuat|my thuat|art/, 'mt'], [/trai nghiem|experiential|huong nghiep|career/, 'hdtn'], [/the chat|the duc|physical|the thao/, 'tc'], [/^vo |vo ghi|vo bai|vo o|notebook|workbook/, 'vo']];
    for (var i = 0; i < D.length; i++) if (D[i][0].test(s)) return D[i][1];
    return 'khac';
  }
  var HINH_MON = { toan: ['tamgiac', 'so'], tv: ['sach', 'but'], anh: ['abc', 'maybay'], khoa: ['binh', 'nguyentu'], su: ['cuon', 'dia'], dia: ['dia', 'laban'],
    tnxh: ['la', 'dia'], dd: ['tim', 'sach'], tin: ['maytinh', 'robot'], cn: ['banhrang', 'den'], nhac: ['not', 'sao'], mt: ['mau', 'but'], hdtn: ['den', 'laban'],
    tc: ['bong', 'cup'], vo: ['vo', 'but'], khac: ['sach', 'sao'] };
  var MAU_MON = { toan: ['#2f9de0', '#1456b8'], tv: ['#f0642d', '#c2410c'], anh: ['#e0344b', '#9f1239'], khoa: ['#16a34a', '#166534'], su: ['#d97706', '#92400e'],
    dia: ['#0891b2', '#155e75'], tnxh: ['#65a30d', '#3f6212'], dd: ['#d9a400', '#a16207'], tin: ['#4f46e5', '#3730a3'], cn: ['#0d9488', '#115e59'],
    nhac: ['#db2777', '#9d174d'], mt: ['#e11d48', '#9f1239'], hdtn: ['#059669', '#065f46'], tc: ['#0284c7', '#075985'], vo: ['#7c3aed', '#5b21b6'], khac: ['#2563eb', '#1e40af'],
    nn: ['#0ea5e9', '#0369a1'], ly: ['#6366f1', '#3730a3'], hoa: ['#14b8a6', '#0f766e'], sinh: ['#22c55e', '#15803d'], ktpl: ['#b45309', '#78350f'], qp: ['#16a34a', '#14532d'] };

  /* ---------- Biểu tượng (hình vẽ trong ô 24 × 24, nhiều lớp) ----------
     ['f', đường, màu, {r:'evenodd'}] tô · ['s', đường, màu, nét] vẽ nét · ['c', x, y, r, màu] tròn · ['e', x, y, rx, ry, góc, màu, nét?] elip · ['t', chữ, x, y, cỡ, màu]
     màu 'a' = màu nhấn, 'b' = màu phụ của mẫu */
  function hoaCanh() { var d = ''; for (var i = 0; i < 5; i++) { var g = -PI / 2 + i * 2 * PI / 5, x = 12 + 5.3 * Math.cos(g), y = 12 + 5.3 * Math.sin(g); d += 'M' + (x + 3.9) + ' ' + y + 'A3.9 3.9 0 1 0 ' + (x - 3.9) + ' ' + y + 'A3.9 3.9 0 1 0 ' + (x + 3.9) + ' ' + y + 'Z'; } return d; }
  function banhRang() {
    var d = '', n = 8;
    for (var i = 0; i < n * 2; i++) { var g0 = i * PI / n, g1 = (i + 1) * PI / n, r = i % 2 ? 7.4 : 10;
      var a = [12 + r * Math.cos(g0 + .08), 12 + r * Math.sin(g0 + .08)], b = [12 + r * Math.cos(g1 - .08), 12 + r * Math.sin(g1 - .08)];
      d += (i ? 'L' : 'M') + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'L' + b[0].toFixed(2) + ' ' + b[1].toFixed(2); }
    return d + 'ZM15.2 12A3.2 3.2 0 1 0 8.8 12A3.2 3.2 0 1 0 15.2 12Z';
  }
  var IC = {
    but: [['f', 'M4 17L15 6L18 9L7 20Z', '#fbbf24'], ['f', 'M15 6L16.6 4.4Q18 3 19.4 4.4L19.6 4.6Q21 6 19.6 7.4L18 9Z', '#f472b6'], ['f', 'M4 17L7 20L2.6 21.4Z', '#fde7c8'], ['f', 'M2.6 21.4L3.3 19.1L4.9 20.7Z', '#374151']],
    thuoc: [['f', 'M2.5 15.5L15.5 2.5L21.5 8.5L8.5 21.5Z', '#fcd34d'], ['s', 'M5.8 12.2L7.6 14M8.4 9.6L9.6 10.8M11 7L12.8 8.8M13.6 4.4L14.8 5.6', '#92400e', 1]],
    tamgiac: [['f', 'M3 21V3.5L20.5 21ZM6.6 17.4H12.5L6.6 11.5Z', '#60a5fa', { r: 'evenodd' }], ['s', 'M3 7.5H5M3 11H5M3 14.5H5M3 18H5', '#1e3a8a', .8]],
    sach: [['f', 'M1.5 6V20.5Q7 19.5 12 21.5Q17 19.5 22.5 20.5V6L12 7.5Z', 'a'], ['f', 'M12 6.5Q8 3.8 3 4.6V18.6Q8 17.8 12 20Z', '#fff'], ['f', 'M12 6.5Q16 3.8 21 4.6V18.6Q16 17.8 12 20Z', '#fff'], ['s', 'M5 8.4Q8 7.8 10 9M5 11.4Q8 10.8 10 12M14 9Q16 7.8 19 8.4M14 12Q16 10.8 19 11.4', '#9ca3af', .9]],
    sao: [['f', 'M12 2.5L14.9 8.6L21.5 9.4L16.6 13.9L17.9 20.5L12 17.2L6.1 20.5L7.4 13.9L2.5 9.4L9.1 8.6Z', '#fbbf24']],
    lap: [['f', 'M12 1.5Q13 11 22.5 12Q13 13 12 22.5Q11 13 1.5 12Q11 11 12 1.5Z', '#fbbf24']],
    maybay: [['f', 'M2 11.5L22 3L15.5 21L11 14Z', '#fff'], ['f', 'M11 14L22 3L12.5 19.5Z', '#dbeafe'], ['s', 'M11 14L22 3', '#64748b', .8]],
    den: [['f', 'M12 2.5A6.8 6.8 0 0 1 16.4 14.6L15.8 16.8H8.2L7.6 14.6A6.8 6.8 0 0 1 12 2.5Z', '#fde047'], ['f', 'M8.4 17.4H15.6V19.4H8.4ZM9.4 20H14.6V21.6H9.4Z', '#9ca3af'], ['s', 'M9.8 13L11 9.8L12 12L13 9.8L14.2 13', '#f59e0b', .9]],
    dongho: [['c', 5.6, 5.4, 2.6, 'a'], ['c', 18.4, 5.4, 2.6, 'a'], ['s', 'M7.2 19.6L5.6 21.8M16.8 19.6L18.4 21.8', '#374151', 1.4], ['c', 12, 13, 8, 'a'], ['c', 12, 13, 6, '#fff'], ['s', 'M12 9V13.2L14.8 14.8', '#1f2937', 1.3]],
    dia: [['s', 'M5.2 4.6A9.6 9.6 0 0 0 18.6 18', '#b45309', 1.4], ['s', 'M12 18V21.4', '#b45309', 1.6], ['f', 'M8.5 21.2H15.5V22.6H8.5Z', '#b45309'], ['c', 12, 11, 7, '#60a5fa'],
      ['f', 'M9 6.8Q12 5.8 12.6 8.4Q11.2 10.2 9.4 9.6Q7.8 8.9 9 6.8ZM13 11Q16.3 10.4 16.8 13Q15.4 16.4 13.6 14.8Q12.4 13.2 13 11ZM6.2 12.5Q8.3 12.4 8.8 14.4Q7.6 15.4 6.6 14.6Z', '#4ade80']],
    nguyentu: [['e', 12, 12, 10, 3.6, 0, 'a', 1.3], ['e', 12, 12, 10, 3.6, 60, 'a', 1.3], ['e', 12, 12, 10, 3.6, -60, 'a', 1.3], ['c', 12, 12, 2.3, '#f472b6']],
    binh: [['f', 'M9.5 3H14.5V8.6L19.6 18.6Q20.6 21 17.6 21H6.4Q3.4 21 4.4 18.6L9.5 8.6Z', '#fff'], ['f', 'M6.9 14H17.1L19.2 18.6Q19.8 20.2 17.6 20.2H6.4Q4.2 20.2 4.8 18.6Z', 'a'], ['c', 10, 17, 1, '#fff'], ['c', 13.5, 16, .8, '#fff'], ['s', 'M8.3 3H15.7', '#475569', 1.4]],
    not: [['s', 'M10.6 18.2V5.4L20 3.2V15.6', '#1f2937', 1.6], ['s', 'M10.6 7.6L20 5.4', '#1f2937', 2.4], ['e', 7.8, 18.4, 3.1, 2.4, -20, 'a'], ['e', 17.2, 15.8, 3.1, 2.4, -20, 'a']],
    mau: [['f', 'M12 3C6 3 2.5 7 2.5 11.5C2.5 16 6 19.5 10.5 19.5C12.6 19.5 12.6 17.6 12 16.6C11.4 15.3 12.3 14 13.8 14H16C19.5 14 21.5 12 21.5 9.5C21.5 5.5 17.5 3 12 3Z', '#fde68a'],
      ['c', 7, 10, 1.7, '#ef4444'], ['c', 10.4, 6.6, 1.7, '#3b82f6'], ['c', 15, 6.6, 1.7, '#22c55e'], ['c', 18, 10, 1.7, '#a855f7'], ['c', 7.6, 14.6, 1.4, '#f97316']],
    la: [['f', 'M4 20C4 10 10 4 20 4C20 14 14 20 4 20Z', '#4ade80'], ['s', 'M4 20L15.5 8.5M9 15V11.6M12.2 11.8L12.6 8.4', '#15803d', .9]],
    hoa: [['f', hoaCanh(), 'a'], ['c', 12, 12, 2.9, '#fde047']],
    meo: [['f', 'M4.2 9.2L5.2 3L9.6 6.6Q12 6.1 14.4 6.6L18.8 3L19.8 9.2Q21.4 12.2 19.9 15.6Q17.6 20.2 12 20.2Q6.4 20.2 4.1 15.6Q2.6 12.2 4.2 9.2Z', '#fde2ea'], ['f', 'M6 5.4L6.5 8.4L8.2 7.2ZM18 5.4L17.5 8.4L15.8 7.2Z', '#f9a8d4'],
      ['c', 8.8, 12.6, 1.2, '#1f2937'], ['c', 15.2, 12.6, 1.2, '#1f2937'], ['f', 'M11.1 14.6H12.9L12 15.7Z', '#f472b6'], ['c', 7.2, 15.6, 1.1, '#fda4af'], ['c', 16.8, 15.6, 1.1, '#fda4af'],
      ['s', 'M2.6 13.6L6.4 14.2M2.6 16.2L6.4 15.6M21.4 13.6L17.6 14.2M21.4 16.2L17.6 15.6', '#6b7280', .6]],
    gau: [['c', 5.8, 6.2, 3.2, '#c58a5a'], ['c', 18.2, 6.2, 3.2, '#c58a5a'], ['c', 5.8, 6.2, 1.6, '#f3c9a5'], ['c', 18.2, 6.2, 1.6, '#f3c9a5'], ['c', 12, 13.2, 8, '#d8a172'],
      ['e', 12, 15.8, 3.8, 2.9, 0, '#f6e0c6'], ['c', 9, 11.6, 1.1, '#1f2937'], ['c', 15, 11.6, 1.1, '#1f2937'], ['e', 12, 14.5, 1.4, 1, 0, '#1f2937'], ['c', 7.3, 15, 1.1, '#f8a5a5'], ['c', 16.7, 15, 1.1, '#f8a5a5']],
    tho: [['f', 'M8.2 10.5Q5.8 1.2 8.8 1.4Q11 1.8 10.6 10.2ZM15.8 10.5Q18.2 1.2 15.2 1.4Q13 1.8 13.4 10.2Z', '#fff'], ['f', 'M8.7 9Q7.6 3.4 8.9 3.2Q9.9 3.4 9.7 9ZM15.3 9Q16.4 3.4 15.1 3.2Q14.1 3.4 14.3 9Z', '#fbcfe8'],
      ['c', 12, 15.2, 7.2, '#fff'], ['c', 9.3, 14.2, 1.05, '#1f2937'], ['c', 14.7, 14.2, 1.05, '#1f2937'], ['f', 'M11.2 16.1H12.8L12 17.1Z', '#f472b6'], ['c', 7.6, 16.6, 1, '#fbcfe8'], ['c', 16.4, 16.6, 1, '#fbcfe8']],
    mattroi: [['s', 'M12 1.5V4M12 20V22.5M1.5 12H4M20 12H22.5M4.6 4.6L6.4 6.4M17.6 17.6L19.4 19.4M4.6 19.4L6.4 17.6M17.6 6.4L19.4 4.6', '#f59e0b', 1.6], ['c', 12, 12, 5.4, '#fbbf24']],
    may: [['f', 'M6.6 18.5A4.4 4.4 0 0 1 6.2 9.7A6 6 0 0 1 17.6 8.4A5 5 0 0 1 17.8 18.5Z', '#fff']],
    tenlua: [['f', 'M8 11L4.6 16.4L8.6 15.4ZM16 11L19.4 16.4L15.4 15.4Z', 'a'], ['f', 'M12 1.8Q17.4 6 16.2 15.4H7.8Q6.6 6 12 1.8Z', '#fff'], ['c', 12, 8.8, 2.1, '#60a5fa'], ['f', 'M9.6 15.8Q12 23.2 14.4 15.8Z', '#fb923c']],
    hanhtinh: [['c', 12, 12, 6.4, '#a78bfa'], ['e', 12, 12, 10.6, 3, -22, '#fcd34d', 1.5], ['c', 9.6, 10, 1.2, '#c4b5fd']],
    trang: [['f', 'M15 3A9 9 0 1 0 21 15A7 7 0 1 1 15 3Z', '#fde68a']],
    kinh: [['s', 'M14.8 14.8L21 21', '#374151', 3], ['c', 10, 10, 6.6, '#e0f2fe'], ['e', 10, 10, 6.6, 6.6, 0, 'a', 2.2]],
    maytinh: [['f', 'M2.8 3.6H21.2V16.2H2.8Z', '#1f2937'], ['f', 'M4.4 5.2H19.6V14.6H4.4Z', '#60a5fa'], ['f', 'M6 12.4L9 9L11 11L14 7.6L18 12.4Z', '#bfdbfe'], ['f', 'M10 16.4H14L15 19.2H9Z', '#9ca3af'], ['f', 'M6.6 19.4H17.4V21H6.6Z', '#6b7280']],
    bong: [['c', 12, 12, 9, '#fff'], ['f', 'M12 8.4L15.1 10.7L13.9 14.3H10.1L8.9 10.7Z', '#1f2937'],
      ['f', 'M12 3.2L13.4 4.4L12 5.6L10.6 4.4ZM20.2 9.6L19.4 11.4L18 10.6L18.6 8.8ZM3.8 9.6L4.6 11.4L6 10.6L5.4 8.8ZM16.6 19.4L15.2 18.6L16 17.2L17.6 17.8ZM7.4 19.4L8.8 18.6L8 17.2L6.4 17.8Z', '#1f2937']],
    cup: [['s', 'M7.2 5.2H4.4Q4 9.4 7.8 10.2M16.8 5.2H19.6Q20 9.4 16.2 10.2', '#d97706', 1.5], ['f', 'M6.8 3H17.2V8.2A5.2 5.2 0 0 1 6.8 8.2Z', '#fbbf24'], ['f', 'M10.8 13.2H13.2V16.4H10.8Z', '#d97706'],
      ['f', 'M7.8 16.6H16.2V19.6H7.8Z', '#92400e'], ['f', 'M12 4.6L12.8 6.4L14.6 6.6L13.3 7.8L13.6 9.6L12 8.7L10.4 9.6L10.7 7.8L9.4 6.6L11.2 6.4Z', '#fff7d6']],
    set: [['f', 'M13 2L5 13.5H11L9.5 22L19 9.5H13Z', '#facc15']],
    tim: [['f', 'M12 20.5C5 15.5 2.5 12 2.5 8.5A4.8 4.8 0 0 1 12 6.5A4.8 4.8 0 0 1 21.5 8.5C21.5 12 19 15.5 12 20.5Z', '#fb7185']],
    banhrang: [['f', banhRang(), '#94a3b8', { r: 'evenodd' }]],
    abc: [['f', 'M2 12.5H9.4V19.9H2Z', '#f87171'], ['f', 'M9.8 12.5H17.2V19.9H9.8Z', '#4ade80'], ['f', 'M5.8 4.4H13.2V11.8H5.8Z', '#60a5fa'], ['t', 'A', 5.7, 16.4, 5.6, '#fff'], ['t', 'B', 13.5, 16.4, 5.6, '#fff'], ['t', 'C', 9.5, 8.3, 5.6, '#fff']],
    so: [['t', '1', 5, 13.4, 11, '#ef4444'], ['t', '2', 12, 14.4, 11, '#3b82f6'], ['t', '3', 19, 12.6, 11, '#22c55e']],
    cuon: [['f', 'M6 4.5H18V19.5H6Z', '#fef3c7'], ['f', 'M4 3H20V6H4Z', '#d97706'], ['f', 'M4 18H20V21H4Z', '#d97706'], ['s', 'M8.5 9H15.5M8.5 12H15.5M8.5 15H13.5', '#a16207', .9]],
    laban: [['c', 12, 12, 9, '#fff'], ['f', 'M12 3.5L14 10L20.5 12L14 14L12 20.5L10 14L3.5 12L10 10Z', 'a'], ['f', 'M12 3.5L14 10L12 12L10 10Z', '#ef4444'], ['c', 12, 12, 1.3, '#fff']],
    robot: [['s', 'M12 2.5V5.5', '#475569', 1.2], ['c', 12, 2.3, 1.2, '#f43f5e'], ['f', 'M2.4 9H4.5V13.4H2.4ZM19.5 9H21.6V13.4H19.5Z', '#64748b'], ['f', 'M4.5 5.8H19.5V17H4.5Z', '#a5f3fc'], ['c', 9, 10.6, 2, '#1f2937'],
      ['c', 15, 10.6, 2, '#1f2937'], ['c', 9.5, 10.1, .6, '#fff'], ['c', 15.5, 10.1, .6, '#fff'], ['f', 'M8.6 13.8H15.4V15H8.6Z', '#0e7490'], ['f', 'M7.5 17.5H16.5V21.5H7.5Z', '#67e8f9']],
    nui: [['f', 'M1 20L8 8.5L12 14L16 6.5L23 20Z', '#4ade80'], ['f', 'M16 6.5L18.2 10.6L16.8 10L15.6 11.2L14.6 10L13.8 10.4Z', '#fff']],
    thong: [['f', 'M10.8 18H13.2V22H10.8Z', '#92400e'], ['f', 'M12 2L17.6 10.4H14.6L19.6 18.2H4.4L9.4 10.4H6.4Z', '#16a34a']],
    nam: [['f', 'M9 12H15L14.4 20.4H9.6Z', '#fef3c7'], ['f', 'M2.6 12.4Q12 0.4 21.4 12.4Z', '#ef4444'], ['c', 8, 9, 1.3, '#fff'], ['c', 13, 6.4, 1.4, '#fff'], ['c', 16.6, 10, 1.1, '#fff']],
    ca: [['f', 'M16.6 12L22 7.4V16.6Z', 'a'], ['f', 'M2.6 12Q10 3.6 17.4 12Q10 20.4 2.6 12Z', 'a'], ['c', 7, 11, 1.1, '#1f2937'], ['s', 'M11 8.4Q12.6 12 11 15.6', '#fff', .9]],
    ong: [['e', 8.6, 7.4, 3.6, 2.4, -30, '#e0f2fe'], ['e', 15.4, 7.4, 3.6, 2.4, 30, '#e0f2fe'], ['f', 'M5.2 13.6L2.6 14.4L5.4 15.2Z', '#1f2937'], ['e', 12, 13.6, 6.6, 5, 0, '#facc15'], ['s', 'M10 9.2V18M13.8 9.2V18', '#1f2937', 1.6], ['c', 16.8, 12.6, .9, '#1f2937']],
    bongro: [['c', 12, 12, 9, '#fb923c'], ['s', 'M3 12H21M12 3V21M5.6 5.6Q12 12 5.6 18.4M18.4 5.6Q12 12 18.4 18.4', '#7c2d12', 1]],
    cauvong: [['s', 'M3 18.5A9 9 0 0 1 21 18.5', '#ef4444', 2.2], ['s', 'M5.4 18.5A6.6 6.6 0 0 1 18.6 18.5', '#facc15', 2.2], ['s', 'M7.8 18.5A4.2 4.2 0 0 1 16.2 18.5', '#3b82f6', 2.2]],
    vo: [['f', 'M5 2.8H19V21.2H5Z', 'a'], ['f', 'M7.4 2.8H8.4V21.2H7.4Z', '#fff'], ['f', 'M10.4 6.8H17V9.6H10.4Z', '#fff']],
    vanh: [['c', 12, 12, 2.6, 'a']]
  };
  var KHONG_VIEN = { lap: 1, cauvong: 1, nguyentu: 1, vanh: 1, so: 1 };
  var P2 = {};
  function p2(d) { return P2[d] || (P2[d] = new Path2D(d)); }
  function mauLop(v, m) { return v === 'a' ? m.a : v === 'b' ? m.b : v; }
  function hinhLop(c, L) {
    if (L[0] === 'f') return p2(L[1]);
    var p = new Path2D();
    if (L[0] === 'c') p.arc(L[1], L[2], L[3], 0, 2 * PI);
    else if (L[0] === 'e') p.ellipse(L[1], L[2], L[3], L[4], L[5] * PI / 180, 0, 2 * PI);
    return p;
  }
  function veIcon(c, key, x, y, s, m, goc, khongHao) {
    var L = IC[key]; if (!L) return;
    c.save(); c.translate(x, y); if (goc) c.rotate(goc * PI / 180); c.scale(s / 24, s / 24); c.translate(-12, -12);
    c.lineJoin = 'round'; c.lineCap = 'round';
    var vien = !KHONG_VIEN[key];
    if (vien && !khongHao) {   /* viền trắng kiểu sticker */
      c.strokeStyle = '#fff'; c.lineWidth = 3.4;
      L.forEach(function (l) { if (l[0] === 's') { c.lineWidth = l[3] + 3; c.stroke(p2(l[1])); c.lineWidth = 3.4; } else if (l[0] !== 't' && !(l[0] === 'e' && l[7])) c.stroke(hinhLop(c, l)); });
    }
    L.forEach(function (l) {
      if (l[0] === 's') { c.strokeStyle = mauLop(l[2], m); c.lineWidth = l[3]; c.stroke(p2(l[1])); return; }
      if (l[0] === 't') { c.font = '800 ' + l[4] + 'px "Baloo 2", "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.strokeText(l[1], l[2], l[3]); c.fillStyle = mauLop(l[5], m); c.fillText(l[1], l[2], l[3]); return; }
      var p = hinhLop(c, l);
      if (l[0] === 'e' && l[7]) { c.strokeStyle = mauLop(l[6], m); c.lineWidth = l[7]; c.stroke(p); return; }
      c.fillStyle = mauLop(l[0] === 'f' ? l[2] : l[0] === 'c' ? l[4] : l[6], m); c.fill(p, l[0] === 'f' && l[3] && l[3].r ? 'evenodd' : 'nonzero');
      if (vien) { c.strokeStyle = 'rgba(47,42,61,.85)'; c.lineWidth = .85; c.stroke(p); }
    });
    c.restore();
  }

  /* ---------- Hình minh họa chi tiết (ô 100 × 100, nhiều lớp, có bóng sáng, viền trắng kiểu sticker) ----------
     Lớp: [đường SVG, màu tô, cờ, nét]. Màu: chuỗi màu | 'a' (màu nhấn) | 'b' (màu phụ) | G(màu trên, màu dưới, y1, y2).
     Cờ: n = không viền đậm · l = chỉ vẽ nét (màu = màu nét, nét = độ dày) · e = tô chẵn lẻ (có lỗ) · h = vệt sáng trắng · k = không viền trắng
         u = khối gộp (viền chỉ ở mép ngoài) · d = nét đứt. Lớp chữ: ['#t', chữ, x, y, cỡ, màu, cờ]. */
  var OL = '#2f2a44';
  function C(x, y, r) { return 'M' + (x + r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0z'; }
  function E(x, y, rx, ry) { return 'M' + (x + rx) + ' ' + y + 'a' + rx + ' ' + ry + ' 0 1 0 ' + (-2 * rx) + ' 0a' + rx + ' ' + ry + ' 0 1 0 ' + (2 * rx) + ' 0z'; }
  function Er(x, y, rx, ry, g, a0, a1) {
    g = g * PI / 180; a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? 2 * PI : a1; var d = '', n = 40;
    for (var i = 0; i <= n; i++) { var t = a0 + (a1 - a0) * i / n, px = rx * Math.cos(t), py = ry * Math.sin(t);
      d += (i ? 'L' : 'M') + (x + px * Math.cos(g) - py * Math.sin(g)).toFixed(2) + ' ' + (y + px * Math.sin(g) + py * Math.cos(g)).toFixed(2); }
    return a1 - a0 >= 2 * PI - .001 ? d + 'Z' : d;
  }
  function R(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + r + 'h' + (2 * r - w) + 'a' + r + ' ' + r + ' 0 0 1 ' + (-r) + ' ' + (-r) + 'v' + (2 * r - h) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + (-r) + 'z'; }
  function P() { var a = arguments, d = 'M' + a[0] + ' ' + a[1]; for (var i = 2; i < a.length; i += 2) d += 'L' + a[i] + ' ' + a[i + 1]; return d + 'Z'; }
  function SAO(x, y, r1, r2, n, ky) { var d = ''; ky = ky || 1; for (var i = 0; i < n * 2; i++) { var g = -PI / 2 + i * PI / n, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + (x + r * Math.cos(g)).toFixed(2) + ' ' + (y + r * Math.sin(g) * ky).toFixed(2); } return d + 'Z'; }
  function G(a, b, y1, y2) { return { g: [a, b], y: [y1 === undefined ? 0 : y1, y2 === undefined ? 100 : y2] }; }
  function lap(n, f) { var d = ''; for (var i = 0; i < n; i++) d += f(i); return d; }
  function khoi3(x, y, s, mau, toi, sang, ch) {   /* khối lập phương có chữ */
    var k = s * .32;
    return [[P(x, y + k, x + s, y + k, x + s, y + k + s, x, y + k + s), mau], [P(x, y + k, x + k, y, x + s + k, y, x + s, y + k), sang], [P(x + s, y + k, x + s + k, y, x + s + k, y + s, x + s, y + k + s), toi],
      ['#t', ch, x + s / 2, y + k + s * .56, s * .72, '#fff', '']];
  }
  function butChi(x0, y0, dai, day, than, toi, dau) {   /* bút chì nằm ngang, đầu nhọn bên trái */
    var y1 = y0 - day / 2, y2 = y0 + day / 2, a = x0 + day * .85, b = x0 + dai - day * 1.1, cx = x0 + dai - day * .55;
    return [[P(x0, y0, a, y1, a, y2), '#f8d7a8'], [P(x0, y0, x0 + day * .32, y0 - day * .19, x0 + day * .32, y0 + day * .19), '#3f3f46', 'n'],
      [P(a, y1, b, y1, b, y2, a, y2), G(than, toi, y1, y2)], ['M' + a + ' ' + (y0 - day * .17) + 'H' + b + 'M' + a + ' ' + (y0 + day * .17) + 'H' + b, toi, 'ln', day * .07],
      [P(b, y1, b + day * .45, y1, b + day * .45, y2, b, y2), G('#f1f5f9', '#94a3b8', y1, y2)],
      [P(b + day * .45, y1, cx, y1, cx + day * .3, y1 + day * .2, cx + day * .3, y2 - day * .2, cx, y2, b + day * .45, y2), dau || '#f9a8d4'],
      [R(a + day * .2, y1 + day * .12, b - a - day * .4, day * .16, day * .08), '#fff', 'h']];
  }
  function canhHoa(x, y, r, n) { var d = ''; for (var i = 0; i < n; i++) { var g = -PI / 2 + i * 2 * PI / n, cx = x + r * Math.cos(g), cy = y + r * Math.sin(g); d += C(cx, cy, r * .78); } return d; }
  function banhRang2(x, y, r1, r2, n) { var d = '', i; for (i = 0; i < n * 2; i++) { var g0 = i * PI / n, g1 = (i + 1) * PI / n, r = i % 2 ? r2 : r1;
      d += (i ? 'L' : 'M') + (x + r * Math.cos(g0 + .1)).toFixed(2) + ' ' + (y + r * Math.sin(g0 + .1)).toFixed(2) + 'L' + (x + r * Math.cos(g1 - .1)).toFixed(2) + ' ' + (y + r * Math.sin(g1 - .1)).toFixed(2); }
    return d + 'Z' + C(x, y, r2 * .38); }
  function tiaNang(x, y, r1, r2, n) { var d = ''; for (var i = 0; i < n; i++) { var g = i * 2 * PI / n, g1 = g - PI / n * .45, g2 = g + PI / n * .45;
      d += P(+(x + r1 * Math.cos(g1)).toFixed(2), +(y + r1 * Math.sin(g1)).toFixed(2), +(x + r2 * Math.cos(g)).toFixed(2), +(y + r2 * Math.sin(g)).toFixed(2), +(x + r1 * Math.cos(g2)).toFixed(2), +(y + r1 * Math.sin(g2)).toFixed(2)); } return d; }

  var HINH = {
    but: butChi(4, 50, 92, 22, '#fde047', '#f59e0b'),
    butdo: butChi(4, 50, 92, 22, '#93c5fd', '#2563eb', '#fda4af'),
    thuoc: [[R(4, 34, 92, 30, 4), G('#fef08a', '#facc15', 34, 64)], ['M12 34V46M19 34V41M26 34V46M33 34V41M40 34V46M47 34V41M54 34V46M61 34V41M68 34V46M75 34V41M82 34V46M89 34V41', '#854d0e', 'ln', 1.5],
      ['#t', '1', 26, 55, 10, '#854d0e', 'n'], ['#t', '2', 54, 55, 10, '#854d0e', 'n'], ['#t', '3', 82, 55, 10, '#854d0e', 'n'], [R(7, 37, 86, 4, 2), '#fff', 'h']],
    eke: [['M10 92V10L90 92ZM25 77H57L25 45Z', G('#7dd3fc', '#2563eb', 10, 92), 'e'], ['M10 22H16M10 32H19M10 42H16M10 52H19M10 62H16M10 72H19M10 82H16', '#1e3a8a', 'ln', 1.4],
      ['M14 20L14 86L18 86L18 26Z', '#fff', 'h'], ['M30 89L44 89', '#fff', 'lnk', 2.4]],
    mtcam: [[R(18, 4, 64, 92, 14), G('#60a5fa', '#1d4ed8', 4, 96)], [R(27, 13, 46, 22, 5), G('#ecfccb', '#bef264', 13, 35)], ['#t', '123', 50, 25, 14, '#365314', 'n'],
      ].concat((function () { var L = [], mau = ['#fff', '#fff', '#fb923c', '#fff', '#fff', '#fb923c', '#fff', '#fff', '#fb923c', '#fde047', '#fff', '#4ade80'], i;
        for (i = 0; i < 12; i++) { var cx = 29 + (i % 3) * 15, cy = 44 + Math.floor(i / 3) * 12.5; L.push([R(cx, cy, 12, 9.5, 3), mau[i]]); } return L; })())
      .concat([['#t', '+', 65, 49, 9, '#fff', 'n'], ['#t', '=', 65, 86.5, 9, '#fff', 'n'], [R(22, 8, 6, 40, 3), '#fff', 'h']]),
    bantinh: [[R(8, 84, 14, 12, 3), '#92400e'], [R(78, 84, 14, 12, 3), '#92400e'], [R(10, 8, 10, 82, 4), G('#d97706', '#92400e', 8, 90)], [R(80, 8, 10, 82, 4), G('#d97706', '#92400e', 8, 90)],
      [R(6, 8, 88, 10, 4), '#b45309'], [R(6, 78, 88, 10, 4), '#b45309'], ['M20 30H80M20 44H80M20 58H80M20 72H80', '#78716c', 'ln', 1.6]].concat((function () {
        var L = [], hang = [[30, '#ef4444', [25, 33, 41, 49, 74]], [44, '#facc15', [25, 33, 60, 68, 76]], [58, '#22c55e', [25, 52, 60, 68, 76]], [72, '#3b82f6', [25, 33, 41, 68, 76]]];
        hang.forEach(function (h) { h[2].forEach(function (x) { L.push([E(x, h[0], 4.4, 5.6), h[1]]); L.push([E(x - 1.3, h[0] - 2.2, 1.4, 1.6), '#fff', 'h']); }); }); return L; })()),
    khoi: [[P(6, 66, 30, 66, 30, 92, 6, 92), '#ef4444'], [P(6, 66, 15, 57, 39, 57, 30, 66), '#fca5a5'], [P(30, 66, 39, 57, 39, 83, 30, 92), '#b91c1c'],
      [P(44, 92, 58, 44, 72, 92), '#4ade80'], [P(58, 44, 72, 92, 80, 84), '#15803d'], [C(84, 76, 14), G('#fde047', '#eab308', 62, 90)], [E(79, 70, 4, 3), '#fff', 'h']],
    sachmo: [['M4 30Q4 26 8 26H92Q96 26 96 30V82Q96 86 92 86H8Q4 86 4 82Z', 'a'], ['M50 33Q32 22 9 26V78Q32 74 50 82Z', '#fff'], ['M50 33Q68 22 91 26V78Q68 74 50 82Z', '#fff'],
      ['M16 37Q30 34 43 39M16 45Q30 42 43 47M16 53Q30 50 43 55M16 61Q28 58 38 62', '#94a3b8', 'ln', 1.8], ['M57 39Q70 34 84 37M57 47Q70 42 84 45M57 55Q70 50 84 53M62 62Q72 58 84 61', '#94a3b8', 'ln', 1.8],
      ['M50 33V82', '#cbd5e1', 'ln', 1.4]],
    chongsach: [[R(8, 72, 80, 20, 4), '#2563eb'], [P(80, 75, 88, 75, 88, 89, 80, 89), '#fff'], ['M15 72V92M21 72V92', '#bfdbfe', 'ln', 2],
      [R(14, 52, 74, 20, 4), '#16a34a'], [P(80, 55, 88, 55, 88, 69, 80, 69), '#fff'], ['M21 52V72M27 52V72', '#bbf7d0', 'ln', 2],
      ['M10 48L80 30L85 49L15 67Z', '#ef4444'], ['M17 40L23 62M23 38L29 60', '#fecaca', 'ln', 2], [R(30, 4, 30, 20, 3), '#facc15'], ['M45 4V24', '#a16207', 'ln', 1.5]],
    dongho: [['M28 82L18 95M72 82L82 95', OL, 'l', 6], [C(25, 20, 12), G('#fde68a', '#f59e0b', 8, 32)], [C(75, 20, 12), G('#fde68a', '#f59e0b', 8, 32)], ['M50 6V18', OL, 'l', 4],
      [C(50, 56, 36), G('#fb7185', '#be123c', 20, 92)], [C(50, 56, 28), '#fff'], ['M50 31V37M50 75V81M25 56H31M69 56H75M37.5 34.4L40 38.7M62.5 34.4L60 38.7M37.5 77.6L40 73.3M62.5 77.6L60 73.3', '#475569', 'ln', 2.2],
      ['M50 56V39M50 56L62 64', OL, 'ln', 3.6], [C(50, 56, 3.4), OL, 'n'], [E(34, 36, 7, 4.5), '#fff', 'h']],
    quyen: [[R(14, 22, 62, 60, 2), '#fef3c7'], [R(8, 12, 74, 14, 7), G('#fde68a', '#d97706', 12, 26)], [R(8, 76, 74, 14, 7), G('#fde68a', '#d97706', 76, 90)],
      ['M22 38H66M22 47H66M22 56H58M22 65H62', '#b45309', 'ln', 1.6], ['M54 76Q70 34 96 4Q88 38 62 72Z', G('#f0f9ff', '#bae6fd', 4, 76)], ['M58 74Q74 40 94 8', '#60a5fa', 'ln', 1.3],
      [P(50, 84, 54, 72, 62, 74), OL]],
    khoiABC: [].concat(khoi3(8, 52, 34, '#ef4444', '#b91c1c', '#fca5a5', 'A'), khoi3(46, 52, 34, '#22c55e', '#15803d', '#86efac', 'B'), khoi3(27, 12, 34, '#3b82f6', '#1d4ed8', '#93c5fd', 'C')),
    khoiVN: [].concat(khoi3(8, 52, 34, '#f97316', '#c2410c', '#fdba74', 'Ă'), khoi3(46, 52, 34, '#a855f7', '#7e22ce', '#d8b4fe', 'Â'), khoi3(27, 12, 34, '#ec4899', '#be185d', '#f9a8d4', 'Ê')),
    quacau: [[E(48, 93, 24, 5.5), '#b45309'], ['M48 86V80', '#d97706', 'l', 7], ['M14 46A34 34 0 0 0 78 76', '#f59e0b', 'l', 5.5], [C(44, 44, 31), G('#7dd3fc', '#1d4ed8', 13, 75)],
      ['M26 30Q34 18 47 24Q53 33 44 39Q35 46 28 40Q22 35 26 30Z', '#4ade80'], ['M50 50Q62 44 69 53Q66 65 57 67Q49 60 50 50Z', '#4ade80'], ['M24 55Q31 52 34 59Q30 66 25 62Z', '#4ade80'],
      [E(32, 26, 8, 5), '#fff', 'h']],
    thap: [[R(36, 30, 28, 62, 2), G('#e7d3b0', '#b9925e', 30, 92)], [P(32, 32, 50, 2, 68, 32), G('#94a3b8', '#475569', 2, 32)], [R(30, 30, 40, 6, 2), '#78716c'],
      [C(50, 48, 9), '#fff'], ['M50 48V42M50 48L55 51', OL, 'ln', 1.8], [R(42, 64, 6, 10, 3), '#57534e'], [R(52, 64, 6, 10, 3), '#57534e'], [R(42, 80, 16, 12, 6), '#57534e'], [R(28, 90, 44, 6, 2), '#a8a29e']],
    maybay: [['M4 84Q16 70 30 78', '#94a3b8', 'lnd', 2], ['M6 46L94 14L60 88L46 60Z', '#fff'], ['M46 60L94 14L54 76Z', '#dbeafe'], ['M46 60L94 14', '#64748b', 'ln', 1.4]],
    binhtn: [['M40 10H60V36L84 80Q88 92 76 92H24Q12 92 16 80L40 36Z', 'rgba(224,242,254,.95)'], ['M29 60H71L82 81Q85 89 76 89H24Q15 89 18 81Z', G('#f9a8d4', '#db2777', 60, 89), 'n'],
      [C(40, 76, 3.2), '#fff', 'n'], [C(53, 70, 2.2), '#fff', 'n'], [C(60, 80, 3.8), '#fff', 'n'], [R(36, 3, 28, 10, 3), G('#e7b98a', '#b07c48', 3, 13)], ['M23 80L41 44', '#fff', 'lnk', 3.5],
      [C(66, 26, 4), 'rgba(191,219,254,.95)'], [C(74, 14, 3), 'rgba(191,219,254,.95)']],
    kinhhv: [[R(14, 84, 66, 10, 5), G('#64748b', '#334155', 84, 94)], ['M64 84Q82 60 62 32', '#64748b', 'l', 10], [R(26, 62, 46, 7, 2), '#334155'],
      ['M38 12L54 7L66 52L50 57Z', G('#cbd5e1', '#94a3b8', 7, 57)], ['M35 4L51 -1L54 9L38 14Z', OL], ['M50 57L66 52L68 61L56 64Z', '#475569'], [C(70, 44, 6), '#f59e0b'], [C(48, 74, 5), '#38bdf8']],
    kinhlup: [['M64 64L91 91', OL, 'l', 15], ['M64 64L91 91', '#b45309', 'lnk', 10], [C(40, 40, 31), 'rgba(186,230,253,.55)'], ['M40 9a31 31 0 1 0 .01 0', 'a', 'l', 7], ['M22 34Q26 22 38 18', '#fff', 'lnk', 4]],
    nguyentu: [[Er(50, 50, 44, 15, 0), 'a', 'l', 4], [Er(50, 50, 44, 15, 60), 'a', 'l', 4], [Er(50, 50, 44, 15, -60), 'a', 'l', 4], [C(50, 50, 11), G('#fda4af', '#e11d48', 39, 61)], [E(46, 46, 4, 3), '#fff', 'h'],
      [C(94, 50, 4.5), '#facc15'], [C(28, 88, 4.5), '#22c55e'], [C(28, 12, 4.5), '#3b82f6']],
    cayla: [['M50 62V30', '#15803d', 'l', 4], ['M50 58Q28 52 22 30Q46 30 50 58Z', '#4ade80'], ['M50 50Q72 44 80 20Q54 24 50 50Z', '#22c55e'], ['M50 36Q42 18 52 6Q62 22 50 36Z', '#86efac'],
      [P(30, 66, 70, 66, 64, 95, 36, 95), G('#fb923c', '#c2410c', 66, 95)], [R(25, 59, 50, 11, 4), '#ea580c']],
    trongdong: [['M12 40V72Q12 90 50 90Q88 90 88 72V40Z', G('#fcd34d', '#a16207', 40, 90)], ['M12 58Q50 72 88 58M12 66Q50 80 88 66', '#92400e', 'ln', 2],
      [E(50, 40, 38, 13), G('#fde68a', '#d97706', 27, 53)], [E(50, 40, 28, 9.5), '#b45309', 'ln', 1.5], [E(50, 40, 18, 6), '#b45309', 'ln', 1.5], [SAO(50, 40, 10, 3, 10, .34), '#92400e', 'n']],
    dongcat: [[R(20, 4, 60, 9, 3), '#b45309'], [R(20, 87, 60, 9, 3), '#b45309'], ['M27 13V87M73 13V87', '#d97706', 'l', 4.5],
      ['M33 13H67Q67 36 53 50Q67 64 67 87H33Q33 64 47 50Q33 36 33 13Z', 'rgba(224,242,254,.95)'], ['M38 26H62Q60 38 50 46Q40 38 38 26Z', '#fbbf24', 'n'], ['M35 85Q41 68 50 66Q59 68 65 85Z', '#fbbf24', 'n'],
      ['M50 46V70', '#f59e0b', 'ln', 1.5]],
    laban: [[C(50, 50, 44), G('#fde68a', '#d97706', 6, 94)], [C(50, 50, 35), '#fff'], ['M50 17V23M50 77V83M17 50H23M77 50H83', '#475569', 'ln', 2.2],
      [P(50, 20, 57, 50, 43, 50), '#ef4444'], [P(43, 50, 57, 50, 50, 80), '#334155'], [C(50, 50, 4), '#fbbf24'], ['#t', 'N', 50, 12.5, 11, '#7c2d12', 'n']],
    bando: [[P(8, 20, 36, 28, 36, 90, 8, 82), '#fef3c7'], [P(36, 28, 64, 20, 64, 82, 36, 90), '#fde68a'], [P(64, 20, 92, 28, 92, 90, 64, 82), '#fef3c7'],
      ['M14 40Q22 32 30 38Q32 48 22 50Q14 48 14 40Z', '#86efac', 'n'], ['M46 30Q56 28 58 38Q52 46 44 42Z', '#86efac', 'n'], ['M70 60Q80 54 86 62Q82 74 72 72Z', '#86efac', 'n'],
      ['M16 74Q32 52 46 64Q58 74 72 48', '#dc2626', 'lnd', 2.4], ['M70 40L80 50M80 40L70 50', '#dc2626', 'ln', 3.5]],
    cay: [[R(43, 56, 14, 38, 5), G('#b45309', '#78350f', 56, 94)], [C(50, 38, 27) + C(28, 52, 17) + C(72, 52, 17), G('#86efac', '#16a34a', 10, 70), 'u'], [E(40, 24, 9, 5), '#fff', 'h'],
      [C(36, 46, 4), '#ef4444'], [C(60, 32, 4), '#ef4444'], [C(66, 54, 4), '#ef4444']],
    nha: [[R(64, 18, 10, 20, 2), '#9ca3af'], [R(20, 46, 60, 46, 3), G('#fef3c7', '#fcd34d', 46, 92)], [P(12, 52, 50, 14, 88, 52), G('#f87171', '#dc2626', 14, 52)],
      [R(43, 64, 16, 28, 3), '#b45309'], [C(55, 78, 1.6), '#fde68a', 'n'], [R(26, 58, 12, 12, 2), '#bae6fd'], [R(64, 58, 12, 12, 2), '#bae6fd']],
    mattroi: [[tiaNang(50, 50, 30, 48, 12), '#fbbf24'], [C(50, 50, 29), G('#fef08a', '#f59e0b', 21, 79)], [E(41, 46, 3, 4), OL, 'n'], [E(59, 46, 3, 4), OL, 'n'],
      ['M40 57Q50 66 60 57', OL, 'ln', 2.6], [E(34, 56, 4.5, 3), '#fb7185', 'n'], [E(66, 56, 4.5, 3), '#fb7185', 'n']],
    tim: [['M50 90C20 68 5 51 5 32A21 21 0 0 1 50 22A21 21 0 0 1 95 32C95 51 80 68 50 90Z', G('#fda4af', '#e11d48', 10, 90)], [E(26, 32, 8, 5.5), '#fff', 'h']],
    sao: [[SAO(50, 53, 46, 21, 5), G('#fef08a', '#f59e0b', 7, 95)], ['M34 38L44 38', '#fff', 'lnk', 4]],
    huychuong: [[P(30, 2, 48, 2, 56, 42, 38, 42), '#3b82f6'], [P(52, 2, 70, 2, 62, 42, 44, 42), '#ef4444'], [C(50, 64, 30), G('#fde68a', '#d97706', 34, 94)], [C(50, 64, 22), '#f59e0b', 'n'],
      [SAO(50, 65, 16, 7, 5), '#fff7d6', 'n']],
    maytinh: [[R(8, 8, 84, 58, 7), '#334155'], [R(14, 14, 72, 46, 4), G('#7dd3fc', '#2563eb', 14, 60)], [R(20, 20, 26, 16, 2), 'rgba(255,255,255,.85)', 'n'], [R(50, 20, 30, 7, 2), 'rgba(255,255,255,.6)', 'n'],
      [R(50, 31, 22, 5, 2), 'rgba(255,255,255,.6)', 'n'], [R(20, 41, 60, 13, 2), 'rgba(255,255,255,.35)', 'n'], [P(42, 66, 58, 66, 62, 80, 38, 80), '#94a3b8'], [R(26, 80, 48, 9, 4), '#64748b'],
      [E(84, 88, 7, 9), '#e5e7eb']],
    robot: [['M50 6V18', OL, 'l', 3.5], [C(50, 6, 5), '#f43f5e'], [R(14, 28, 9, 18, 3), '#94a3b8'], [R(77, 28, 9, 18, 3), '#94a3b8'], [R(22, 17, 56, 40, 12), G('#bae6fd', '#38bdf8', 17, 57)],
      [C(39, 36, 8), '#fff'], [C(61, 36, 8), '#fff'], [C(40, 37, 4), OL, 'n'], [C(62, 37, 4), OL, 'n'], [C(41.5, 35, 1.5), '#fff', 'n'], [C(63.5, 35, 1.5), '#fff', 'n'],
      ['M42 48Q50 53 58 48', '#0e7490', 'ln', 2.6], ['M28 70L14 84M72 70L86 84', '#94a3b8', 'l', 7], [R(28, 60, 44, 34, 9), G('#a5f3fc', '#22d3ee', 60, 94)], [C(50, 76, 6.5), '#fbbf24'], [R(25, 20, 6, 22, 3), '#fff', 'h']],
    bongden: [['M50 1V9M17 13L23 19M83 13L77 19M6 44H14M86 44H94', '#fbbf24', 'ln', 3.2], ['M50 14A29 29 0 0 1 67 64L65 72H35L33 64A29 29 0 0 1 50 14Z', G('#fef9c3', '#fde047', 14, 72)],
      ['M42 62L45 46L50 56L55 46L58 62', '#f59e0b', 'ln', 2.2], [R(35, 72, 30, 8, 3), '#94a3b8'], [R(37, 80, 26, 7, 3), '#64748b'], [R(43, 87, 14, 6, 3), '#475569'], [E(38, 32, 5, 9), '#fff', 'h']],
    banhrang: [[banhRang2(38, 58, 34, 26, 9), G('#cbd5e1', '#64748b', 24, 92), 'e'], [banhRang2(78, 24, 20, 15, 7), G('#fde68a', '#f59e0b', 4, 44), 'e']],
    notnhac: [['M38 74V20L86 10V64', OL, 'l', 4.5], [P(38, 20, 86, 10, 86, 22, 38, 32), OL, 'n'], [Er(27, 76, 13, 9.5, -20), G('a', 'b', 66, 86)], [Er(75, 66, 13, 9.5, -20), G('a', 'b', 56, 76)],
      [E(22, 72, 4, 2.5), '#fff', 'h'], [E(70, 62, 4, 2.5), '#fff', 'h']],
    ghita: [['M60 40L88 12', '#78350f', 'l', 9], [P(84, 4, 97, 1, 98, 14, 90, 18), '#451a03'], [C(36, 66, 25) + C(58, 44, 18), G('#fdba74', '#c2410c', 26, 91), 'u'], [C(48, 55, 8), '#431407'],
      [R(24, 70, 16, 6, 2), '#78350f'], ['M32 73L92 13M35 75L94 16', '#fef3c7', 'lnk', .8], [E(24, 56, 5, 8), '#fff', 'h']],
    trong: [['M18 6L46 40M82 6L54 40', '#d97706', 'l', 5], [C(18, 6, 4), '#fde68a'], [C(82, 6, 4), '#fde68a'], ['M12 46V74Q12 88 50 88Q88 88 88 74V46Z', G('a', 'b', 46, 88)],
      ['M12 50L25 82L38 52L50 84L62 52L75 82L88 50', '#fff', 'ln', 2.4], [E(50, 46, 38, 11), G('#ffffff', '#e2e8f0', 35, 57)]],
    phim: [[R(4, 26, 92, 52, 5), '#fff']].concat((function () { var L = [], i; for (i = 1; i < 8; i++) L.push(['M' + (4 + i * 11.5) + ' 26V78', '#94a3b8', 'ln', 1.2]);
        [1, 2, 4, 5, 6].forEach(function (k) { L.push([R(4 + k * 11.5 - 3.8, 26, 7.6, 30, 1.5), OL, 'n']); }); return L; })()).concat([[R(4, 18, 92, 10, 4), 'a']]),
    bangmau: [['M50 10C82 10 98 32 93 53C89 72 70 70 62 70C54 70 54 80 58 86C62 94 50 97 41 95C17 89 4 70 7 50C10 27 28 10 50 10Z', G('#fde7c8', '#e7b98a', 10, 97)],
      [C(28, 40, 7.5), '#ef4444'], [C(45, 26, 7.5), '#3b82f6'], [C(66, 26, 7.5), '#22c55e'], [C(80, 44, 7.5), '#a855f7'], [C(24, 62, 7), '#facc15'],
      ['M96 4L56 60', '#b45309', 'l', 6], [P(56, 60, 47, 74, 60, 67), 'a']],
    butsap: [].concat((function () { var L = []; [['#ef4444', '#b91c1c', -24, 30], ['#3b82f6', '#1d4ed8', 0, 50], ['#22c55e', '#15803d', 24, 70]].forEach(function (b) {
        L.push(['#xoay', b[2], b[3], 54]); butChi(4, 54, 92, 18, b[0], b[1], b[0]).forEach(function (l) { L.push(l); }); L.push(['#het']); }); return L; })()),
    bong: [[C(50, 50, 45), '#fff'], [SAO(50, 50, 15, 12.5, 5), OL, 'n'], ['M50 35V8M64 45L88 36M59 62L74 84M41 62L26 84M36 45L12 36', OL, 'ln', 2], [E(32, 26, 8, 5), '#e2e8f0', 'n']],
    bongro: [[C(50, 50, 45), G('#fdba74', '#c2410c', 5, 95)], ['M5 50H95M50 5V95M18 18Q42 50 18 82M82 18Q58 50 82 82', OL, 'ln', 2.2], [E(32, 26, 8, 5), '#fff', 'h']],
    cup: [['M28 18H12Q10 44 32 48M72 18H88Q90 44 68 48', '#f59e0b', 'l', 6], ['M24 8H76V34A26 26 0 0 1 24 34Z', G('#fef08a', '#d97706', 8, 60)], [R(43, 58, 14, 14, 2), '#d97706'],
      [R(30, 72, 40, 9, 3), '#f59e0b'], [R(22, 81, 56, 13, 3), '#92400e'], [SAO(50, 30, 11, 5, 5), '#fff7d6', 'n'], [R(30, 12, 5, 30, 2.5), '#fff', 'h']],
    balo: [['M36 16Q50 0 64 16', OL, 'l', 6], [R(16, 14, 68, 82, 18), G('a', 'b', 14, 96)], [R(16, 14, 68, 34, 17), 'b'], [R(28, 58, 44, 30, 9), 'rgba(255,255,255,.35)'],
      [R(45, 40, 10, 13, 3), '#fbbf24'], ['M34 66H66', '#fff', 'lnd', 2], [R(20, 20, 6, 22, 3), '#fff', 'h']],
    leu: [['M50 14V2L64 7L50 12', '#ef4444'], [P(6, 92, 50, 14, 94, 92), G('#86efac', '#16a34a', 14, 92)], [P(50, 14, 94, 92, 76, 92), '#15803d', 'n'], [P(36, 92, 50, 52, 64, 92), '#14532d']],
    vo: [[R(18, 6, 68, 88, 7), G('a', 'b', 6, 94)], [R(34, 22, 42, 20, 3), '#fff'], ['M40 29H70M40 35H64', '#94a3b8', 'ln', 1.6],
      [lap(8, function (i) { return 'M12 ' + (14 + i * 10) + 'H26'; }), '#94a3b8', 'l', 3.4], [R(22, 50, 5, 38, 2.5), '#fff', 'h']],
    tenlua: [[P(30, 58, 14, 84, 33, 78), 'a'], [P(70, 58, 86, 84, 67, 78), 'a'], ['M38 74Q50 102 62 74Z', G('#fde047', '#f97316', 74, 96)], ['M50 2Q76 24 71 74H29Q24 24 50 2Z', G('#ffffff', '#cbd5e1', 2, 74)],
      [C(50, 36, 10), '#60a5fa'], [E(47, 33, 3, 2.4), '#fff', 'h'], [R(30, 60, 40, 5, 2), 'a', 'n'], [R(35, 16, 6, 40, 3), '#fff', 'h']],
    hanhtinh: [[Er(50, 54, 47, 13, -16, PI, 2 * PI), '#fbbf24', 'l', 5], [C(50, 52, 30), G('#c4b5fd', '#7c3aed', 22, 82)], ['M24 44Q50 36 77 44M22 60Q50 54 78 62', '#a78bfa', 'ln', 3],
      [Er(50, 54, 47, 13, -16, 0, PI), '#fbbf24', 'lk', 5], [E(38, 36, 7, 4), '#fff', 'h']],
    meo2: [['M14 40L18 8L40 26Q50 23 60 26L82 8L86 40Q94 58 84 74Q72 92 50 92Q28 92 16 74Q6 58 14 40Z', G('#ffffff', '#fde2ea', 8, 92)],
      ['M22 16L25 33L35 26ZM78 16L75 33L65 26Z', '#f9a8d4', 'n'], [E(36, 56, 6, 7.5), OL, 'n'], [E(64, 56, 6, 7.5), OL, 'n'], [C(38, 53, 2.4), '#fff', 'n'], [C(66, 53, 2.4), '#fff', 'n'],
      [P(46, 66, 54, 66, 50, 71), '#f472b6', 'n'], ['M50 71Q46 77 41 74M50 71Q54 77 59 74', OL, 'ln', 1.8], [E(25, 70, 6, 3.5), '#fda4af', 'n'], [E(75, 70, 6, 3.5), '#fda4af', 'n'],
      ['M2 60L18 64M2 70L18 68M98 60L82 64M98 70L82 68', '#64748b', 'lnk', 1.6], [P(66, 12, 76, 6, 72, 18), '#f472b6']],
    gau2: [[C(20, 24, 14), '#b9784a'], [C(80, 24, 14), '#b9784a'], [C(20, 24, 7), '#f3c9a5', 'n'], [C(80, 24, 7), '#f3c9a5', 'n'], [C(50, 56, 38), G('#d8a172', '#b9784a', 18, 94)],
      [E(50, 70, 16, 12), '#f6e0c6'], [E(36, 52, 4.5, 5.5), OL, 'n'], [E(64, 52, 4.5, 5.5), OL, 'n'], [C(37.5, 50, 1.8), '#fff', 'n'], [C(65.5, 50, 1.8), '#fff', 'n'],
      [E(50, 64, 6, 4.4), OL, 'n'], ['M50 68V73M50 73Q45 77 42 74M50 73Q55 77 58 74', OL, 'ln', 1.8], [E(25, 66, 6, 4), '#f8a5a5', 'n'], [E(75, 66, 6, 4), '#f8a5a5', 'n']],
    tho2: [['M30 46Q16 2 30 2Q42 4 42 44ZM70 46Q84 2 70 2Q58 4 58 44Z', '#fff'], ['M31 38Q24 10 31 9Q37 11 37 38ZM69 38Q76 10 69 9Q63 11 63 38Z', '#fbcfe8', 'n'],
      [C(50, 66, 32), G('#ffffff', '#f1e7ff', 34, 98)], [E(38, 62, 4.5, 5.5), OL, 'n'], [E(62, 62, 4.5, 5.5), OL, 'n'], [C(39.5, 60, 1.8), '#fff', 'n'], [C(63.5, 60, 1.8), '#fff', 'n'],
      [P(46, 71, 54, 71, 50, 75), '#f472b6', 'n'], ['M50 75Q46 80 42 77M50 75Q54 80 58 77', OL, 'ln', 1.7], [E(28, 74, 6, 3.5), '#fbcfe8', 'n'], [E(72, 74, 6, 3.5), '#fbcfe8', 'n']],
    keo: [['M50 56V98', '#f8fafc', 'l', 6], [C(50, 34, 32), '#fff'], [lap(1, function () { var d = '', i; for (i = 0; i < 6; i++) { var g0 = i * PI / 3, g1 = g0 + PI / 6;
        d += 'M50 34L' + (50 + 32 * Math.cos(g0)).toFixed(1) + ' ' + (34 + 32 * Math.sin(g0)).toFixed(1) + 'A32 32 0 0 1 ' + (50 + 32 * Math.cos(g1)).toFixed(1) + ' ' + (34 + 32 * Math.sin(g1)).toFixed(1) + 'Z'; } return d; }), 'a', 'n'],
      [C(50, 34, 32), 'rgba(0,0,0,0)'], [E(38, 20, 7, 4), '#fff', 'h'], [P(50, 72, 38, 64, 40, 78) + P(50, 72, 62, 64, 60, 78), '#f472b6']],
    ca: [[P(70, 50, 96, 30, 92, 50, 96, 70), 'b'], ['M6 50Q30 18 72 50Q30 82 6 50Z', G('a', 'b', 22, 78)], [C(24, 46, 5), '#fff'], [C(25, 46, 2.6), OL, 'n'],
      ['M40 34Q48 50 40 66M52 38Q58 50 52 62', '#fff', 'ln', 2], ['M12 56Q16 60 20 58', OL, 'ln', 1.6]],
    ong: [[Er(38, 30, 15, 10, -30), 'rgba(224,242,254,.95)'], [Er(62, 30, 15, 10, 30), 'rgba(224,242,254,.95)'], [P(14, 56, 2, 60, 14, 64), OL], [E(50, 58, 34, 25), G('#fde047', '#eab308', 33, 83)],
      ['M40 35Q36 58 40 82M58 35Q62 58 58 82', OL, 'ln', 6], [C(73, 52, 3), OL, 'n'], ['M80 62Q76 66 72 64', OL, 'ln', 1.8]],
    hoa2: [[canhHoa(50, 50, 22, 6), 'a'], [C(50, 50, 13), G('#fef08a', '#f59e0b', 37, 63)], [C(46, 46, 3.5), '#fff', 'h']],
    la2: [['M8 92C8 40 40 8 92 8C92 60 60 92 8 92Z', G('#86efac', '#16a34a', 8, 92)], ['M8 92L70 30M30 70V50M44 56L46 40M56 44L60 30M30 70H48M44 56H60', '#15803d', 'ln', 2]],
    may2: [['M24 78A16 16 0 0 1 22 46A24 24 0 0 1 66 36A20 20 0 0 1 80 78Z', G('#ffffff', '#e0f2fe', 26, 78)]],
    cauvong: [['M6 80A44 44 0 0 1 94 80', '#ef4444', 'lk', 8], ['M14 80A36 36 0 0 1 86 80', '#f97316', 'lk', 8], ['M22 80A28 28 0 0 1 78 80', '#facc15', 'lk', 8],
      ['M30 80A20 20 0 0 1 70 80', '#22c55e', 'lk', 8], ['M38 80A12 12 0 0 1 62 80', '#3b82f6', 'lk', 8], [E(14, 82, 14, 9) + E(28, 84, 12, 8), '#fff', 'u'], [E(86, 82, 14, 9) + E(72, 84, 12, 8), '#fff', 'u']],
    can: [[R(30, 86, 40, 9, 3), '#92400e'], ['M50 86V14', '#b45309', 'l', 5], [C(50, 11, 5), '#fbbf24'], ['M12 26H88', '#b45309', 'l', 4.5],
      ['M12 26L3 58M12 26L21 58M88 26L79 58M88 26L97 58', '#78716c', 'ln', 1.4], ['M1 58Q12 76 23 58Z', G('#fde68a', '#d97706', 58, 72)], ['M77 58Q88 76 99 58Z', G('#fde68a', '#d97706', 58, 72)]],
    co: [['M14 97V5', '#94a3b8', 'l', 4.5], ['M16 9Q38 1 58 9T96 9V59Q76 51 56 59T16 59Z', G('#ef4444', '#b91c1c', 9, 59)], [SAO(54, 33, 15, 6, 5), '#fde047', 'n']],
    dau_be: [[C(50, 50, 38), '#3b2a20'], [C(16, 58, 6), '#ffe0c7'], [C(84, 58, 6), '#ffe0c7'], [C(50, 58, 33), '#ffe0c7'], ['M17 52Q16 18 50 16Q84 18 83 52Q74 34 62 38Q56 28 46 34Q34 30 17 52Z', '#3b2a20', 'n'],
      ['M50 18Q44 6 34 6Q38 16 50 18ZM50 18Q58 4 70 8Q64 16 50 18Z', '#4ade80'], [E(39, 60, 4.5, 6), OL, 'n'], [E(61, 60, 4.5, 6), OL, 'n'], [C(40.5, 58, 1.8), '#fff', 'n'], [C(62.5, 58, 1.8), '#fff', 'n'],
      [E(30, 70, 5, 3), '#fda4af', 'n'], [E(70, 70, 5, 3), '#fda4af', 'n'], ['M44 72Q50 78 56 72Z', '#f87171']],
    betrai: [['M20 99Q20 70 50 68Q80 70 80 99Z', G('a', 'b', 68, 99)], ['M44 70V84M56 70V84', '#fff', 'ln', 1.8], [C(50, 40, 30), '#2b2540'], [C(28, 44, 5), '#ffe0c7'], [C(72, 44, 5), '#ffe0c7'],
      [C(50, 44, 23), '#ffe0c7'], ['M25 40Q24 12 50 12Q76 12 75 40Q68 28 60 30Q56 22 47 28Q38 26 25 40Z', '#2b2540', 'n'], [P(44, 14, 50, 2, 54, 14), '#2b2540', 'n'],
      [E(41, 47, 4, 5.5), OL, 'n'], [E(59, 47, 4, 5.5), OL, 'n'], [C(42.3, 45, 1.7), '#fff', 'n'], [C(60.3, 45, 1.7), '#fff', 'n'], [E(35, 55, 4.5, 2.6), '#fda4af', 'n'], [E(65, 55, 4.5, 2.6), '#fda4af', 'n'],
      ['M45 56Q50 62 55 56Z', '#f87171'], ['M24 88Q38 80 50 86Q62 80 76 88V100H24Z', '#fff'], ['M50 86V100', '#cbd5e1', 'ln', 1.4], [C(27, 90, 5.5), '#ffe0c7'], [C(73, 90, 5.5), '#ffe0c7']],
    begai: [[C(20, 40, 12), '#7c4a2d'], [C(80, 40, 12), '#7c4a2d'], [SAO(22, 26, 7, 3, 4), '#f472b6'], [SAO(78, 26, 7, 3, 4), '#f472b6'], ['M20 99Q20 70 50 68Q80 70 80 99Z', G('a', 'b', 68, 99)],
      [P(42, 68, 58, 68, 50, 78), '#fff'], [C(50, 40, 29), '#7c4a2d'], [C(50, 44, 23), '#ffe0c7'], ['M26 42Q26 14 50 14Q74 14 74 42Q64 30 50 28Q36 30 26 42Z', '#7c4a2d', 'n'],
      [E(41, 47, 4, 5.5), OL, 'n'], [E(59, 47, 4, 5.5), OL, 'n'], [C(42.3, 45, 1.7), '#fff', 'n'], [C(60.3, 45, 1.7), '#fff', 'n'], [E(35, 55, 4.5, 2.6), '#fda4af', 'n'], [E(65, 55, 4.5, 2.6), '#fda4af', 'n'],
      ['M45 56Q50 62 55 56Z', '#f87171'], ['M74 92L90 62', '#facc15', 'l', 4.5], [P(89, 63, 93, 55, 93.5, 65), '#3f3f46'], [C(74, 91, 5.5), '#ffe0c7'], [C(27, 91, 5.5), '#ffe0c7']]
  };
  /* Chọn hình theo môn: [hình chính, hình phụ, hình nhỏ] */
  var HINH_MON2 = { toan: ['mtcam', 'eke', 'bantinh', 'thuoc', 'khoi'], tv: ['sachmo', 'quyen', 'dongho', 'khoiVN', 'but'], anh: ['thap', 'khoiABC', 'maybay', 'quacau', 'sachmo'],
    khoa: ['binhtn', 'kinhhv', 'nguyentu', 'kinhlup', 'cayla'], su: ['trongdong', 'dongcat', 'quyen', 'quacau', 'laban'], dia: ['quacau', 'bando', 'laban', 'maybay', 'cay'],
    tnxh: ['cay', 'nha', 'mattroi', 'la2', 'hoa2'], dd: ['tim', 'huychuong', 'sachmo', 'sao', 'hoa2'], tin: ['maytinh', 'robot', 'bongden', 'banhrang', 'sao'],
    cn: ['banhrang', 'bongden', 'robot', 'thuoc', 'eke'], nhac: ['ghita', 'notnhac', 'trong', 'phim', 'sao'], mt: ['bangmau', 'butsap', 'but', 'hoa2', 'sao'],
    hdtn: ['balo', 'leu', 'laban', 'mattroi', 'la2'], tc: ['bong', 'cup', 'bongro', 'huychuong', 'sao'], vo: ['vo', 'but', 'sachmo', 'thuoc', 'sao'], khac: ['sachmo', 'but', 'chongsach', 'sao', 'dongho'],
    nn: ['quacau', 'maybay', 'sachmo', 'chongsach', 'laban'], ly: ['nguyentu', 'bongden', 'kinhlup', 'banhrang', 'thuoc'], hoa: ['binhtn', 'nguyentu', 'kinhhv', 'kinhlup', 'sao'],
    sinh: ['cayla', 'kinhhv', 'la2', 'hoa2', 'kinhlup'], ktpl: ['can', 'sachmo', 'huychuong', 'chongsach', 'sao'], qp: ['co', 'laban', 'huychuong', 'sao', 'balo'] };
  /* Họa tiết rắc theo môn: chữ, số hoặc hình nhỏ */
  var RAC_MON = { toan: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '−', '×', '÷', '='], tv: ['a', 'ă', 'â', 'b', 'c', 'đ', 'ê', 'ô', 'ơ', 'ư'], anh: ['A', 'B', 'C', 'a', 'b', 'c', 'Hi!'],
    khoa: ['@bot', '@la', '@lap'], su: ['@sao', '@lap', '@cham'], dia: ['@lap', '@may', '@cham'], tnxh: ['@la', '@hoa', '@lap'], dd: ['@tim', '@sao', '@lap'], tin: ['0', '1', '<>', '@lap'],
    cn: ['@lap', '@cham', '@sao'], nhac: ['@not', '@not', '@lap'], mt: ['@cham', '@sao', '@tim'], hdtn: ['@la', '@sao', '@lap'], tc: ['@sao', '@lap', '@cham'], vo: ['@sao', '@lap', '@cham'], khac: ['@sao', '@lap', '@cham'],
    nn: ['@lap', '@may', '@sao'], ly: ['@lap', '@cham', '+', '−'], hoa: ['@bot', '@lap', '@cham'], sinh: ['@la', '@hoa', '@lap'], ktpl: ['@sao', '@lap', '@cham'], qp: ['@sao', '@lap', '@cham'] };

  var P2b = {};
  function p2b(d) { return P2b[d] || (P2b[d] = new Path2D(d)); }
  function toMau(c, v, m) {
    if (v && v.g) { var g = c.createLinearGradient(0, v.y[0], 0, v.y[1]); g.addColorStop(0, mauLop(v.g[0], m)); g.addColorStop(1, mauLop(v.g[1], m)); return g; }
    return mauLop(v, m);
  }
  function veHinh(c, key, x, y, s, m, goc, khongHao) {
    var L = HINH[key]; if (!L) return veIcon(c, key, x, y, s, m, goc, khongHao);
    c.save(); c.translate(x, y); if (goc) c.rotate(goc * PI / 180); c.scale(s / 100, s / 100); c.translate(-50, -50);
    c.lineJoin = 'round'; c.lineCap = 'round';
    function moiLop(f) {
      var xoay = 0;
      L.forEach(function (l) {
        if (l[0] === '#xoay') { c.save(); xoay = 1; c.translate(50, l[2]); c.rotate(l[1] * PI / 180); c.translate(-50, -l[2]); return; }
        if (l[0] === '#het') { if (xoay) c.restore(); xoay = 0; return; }
        f(l);
      });
    }
    if (!khongHao) {   /* viền trắng sticker quanh toàn hình */
      c.strokeStyle = '#fff';
      moiLop(function (l) {
        if (l[0] === '#t') return;
        var co = l[2] || '';
        if (co.indexOf('h') >= 0 || co.indexOf('k') >= 0) return;
        c.lineWidth = co.indexOf('l') >= 0 ? (l[3] || 2) + 9 : 9; c.stroke(p2b(l[0]));
      });
    }
    moiLop(function (l) {
      var co = (l[0] === '#t' ? l[6] : l[2]) || '';
      if (l[0] === '#t') {
        c.font = '800 ' + l[4] + 'px "Baloo 2", "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        if (co.indexOf('n') < 0) { c.lineWidth = l[4] * .22; c.strokeStyle = OL; c.strokeText(l[1], l[2], l[3]); }
        c.fillStyle = mauLop(l[5], m); c.fillText(l[1], l[2], l[3]); return;
      }
      var p = p2b(l[0]);
      if (co.indexOf('h') >= 0) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(p); return; }
      if (co.indexOf('l') >= 0) {
        if (co.indexOf('d') >= 0) c.setLineDash([(l[3] || 2) * 2.2, (l[3] || 2) * 1.8]);
        if (co.indexOf('n') < 0) { c.strokeStyle = OL; c.lineWidth = (l[3] || 2) + 2.6; c.stroke(p); }
        c.strokeStyle = toMau(c, l[1], m); c.lineWidth = l[3] || 2; c.stroke(p); c.setLineDash([]); return;
      }
      if (co.indexOf('u') >= 0) { c.strokeStyle = OL; c.lineWidth = 4.8; c.stroke(p); c.fillStyle = toMau(c, l[1], m); c.fill(p); return; }
      c.fillStyle = toMau(c, l[1], m); c.fill(p, co.indexOf('e') >= 0 ? 'evenodd' : 'nonzero');
      if (co.indexOf('n') < 0) { c.strokeStyle = OL; c.lineWidth = l[3] || 2.4; c.stroke(p); }
    });
    c.restore();
  }

  /* ---------- Hàm vẽ nền, khung dùng chung (đơn vị mm) ---------- */
  function rr(c, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function hop(c, x, y, w, h, r, nen, vien, lw, gach) {
    rr(c, x, y, w, h, r); if (nen) { c.fillStyle = nen; c.fill(); }
    if (vien) { c.strokeStyle = vien; c.lineWidth = lw || .3; if (gach) c.setLineDash(gach); c.stroke(); c.setLineDash([]); }
  }
  function rng(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  /* khung viền gợn: mỗi đoạn cạnh phồng ra ngoài; bien(i) cho độ phồng của đoạn thứ i */
  function vienGon(c, x, y, w, h, buoc, bien) {
    var d = [], nx = Math.max(2, Math.round(w / buoc)), ny = Math.max(2, Math.round(h / buoc)), i, k = 0;
    for (i = 0; i < nx; i++) d.push([x + i * w / nx, y, x + (i + 1) * w / nx, y, 0, -1]);
    for (i = 0; i < ny; i++) d.push([x + w, y + i * h / ny, x + w, y + (i + 1) * h / ny, 1, 0]);
    for (i = 0; i < nx; i++) d.push([x + w - i * w / nx, y + h, x + w - (i + 1) * w / nx, y + h, 0, 1]);
    for (i = 0; i < ny; i++) d.push([x, y + h - i * h / ny, x, y + h - (i + 1) * h / ny, -1, 0]);
    c.beginPath(); c.moveTo(d[0][0], d[0][1]);
    d.forEach(function (s) { var b = bien(k++), mx = (s[0] + s[2]) / 2 + s[4] * b * 2, my = (s[1] + s[3]) / 2 + s[5] * b * 2; c.quadraticCurveTo(mx, my, s[2], s[3]); });
    c.closePath();
  }
  /* viền nét vẽ tay: chu vi hình chữ nhật bo góc, lệch nhẹ theo đường pháp tuyến */
  function vienTay(c, x, y, w, h, r, bien, hat) {
    var R = rng(hat), pts = [], n = Math.round((w + h) * 2 / 1.2), i;
    function diem(t) {
      var L = [w - 2 * r, PI * r / 2, h - 2 * r, PI * r / 2, w - 2 * r, PI * r / 2, h - 2 * r, PI * r / 2], tong = L.reduce(function (a, b) { return a + b; }, 0), d = t * tong, j = 0;
      while (j < 7 && d > L[j]) { d -= L[j]; j++; }
      var g;
      switch (j) {
        case 0: return [x + r + d, y, 0, -1];
        case 1: g = -PI / 2 + d / r; return [x + w - r + r * Math.cos(g), y + r + r * Math.sin(g), Math.cos(g), Math.sin(g)];
        case 2: return [x + w, y + r + d, 1, 0];
        case 3: g = d / r; return [x + w - r + r * Math.cos(g), y + h - r + r * Math.sin(g), Math.cos(g), Math.sin(g)];
        case 4: return [x + w - r - d, y + h, 0, 1];
        case 5: g = PI / 2 + d / r; return [x + r + r * Math.cos(g), y + h - r + r * Math.sin(g), Math.cos(g), Math.sin(g)];
        case 6: return [x, y + h - r - d, -1, 0];
        default: g = PI + d / r; return [x + r + r * Math.cos(g), y + r + r * Math.sin(g), Math.cos(g), Math.sin(g)];
      }
    }
    var lech = 0;
    for (i = 0; i <= n; i++) { var p = diem(i / n); lech = lech * .7 + (R() - .5) * bien; pts.push([p[0] + p[2] * lech, p[1] + p[3] * lech]); }
    c.beginPath(); pts.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath();
  }
  function luoi(c, x, y, w, h, st, mau, lw) { c.beginPath(); for (var a = x; a <= x + w + .01; a += st) { c.moveTo(a, y); c.lineTo(a, y + h); } for (var b = y; b <= y + h + .01; b += st) { c.moveTo(x, b); c.lineTo(x + w, b); } c.strokeStyle = mau; c.lineWidth = lw || .15; c.stroke(); }
  function cham(c, x, y, w, h, st, r, mau) { c.fillStyle = mau; for (var b = y + st / 2, i = 0; b < y + h; b += st, i++) for (var a = x + (i % 2 ? st / 2 : st / 4); a < x + w; a += st) { c.beginPath(); c.arc(a, b, r, 0, 2 * PI); c.fill(); } }
  function soc(c, x, y, w, h, st, mau, lw) { c.beginPath(); for (var t = -h; t < w + h; t += st) { c.moveTo(x + t, y + h); c.lineTo(x + t + h, y); } c.strokeStyle = mau; c.lineWidth = lw; c.stroke(); }
  function ke(c, x, y, w, h, st, mau, lw) { c.beginPath(); for (var b = y + st; b < y + h; b += st) { c.moveTo(x, b); c.lineTo(x + w, b); } c.strokeStyle = mau; c.lineWidth = lw || .2; c.stroke(); }
  function chan(c, x, y, s, mau, g) {   /* dấu chân mèo */
    c.save(); c.translate(x, y); c.rotate((g || 0) * PI / 180); c.fillStyle = mau;
    c.beginPath(); c.ellipse(0, s * .25, s * .32, s * .26, 0, 0, 2 * PI); c.fill();
    [[-.36, -.12], [-.13, -.34], [.13, -.34], [.36, -.12]].forEach(function (p) { c.beginPath(); c.ellipse(p[0] * s, p[1] * s, s * .12, s * .15, 0, 0, 2 * PI); c.fill(); });
    c.restore();
  }
  function bangDinh(c, x, y, w, h, g, mau, soc2) {   /* băng dính washi */
    c.save(); c.translate(x, y); c.rotate(g * PI / 180); c.globalAlpha = .82; c.fillStyle = mau;
    c.beginPath(); c.moveTo(-w / 2, -h / 2); for (var i = 0; i <= 6; i++) c.lineTo(-w / 2 + i * w / 6, -h / 2 + (i % 2 ? .35 : 0)); c.lineTo(w / 2, h / 2);
    for (var j = 0; j <= 6; j++) c.lineTo(w / 2 - j * w / 6, h / 2 - (j % 2 ? .35 : 0)); c.closePath(); c.fill();
    if (soc2) { c.clip(); soc(c, -w / 2, -h / 2, w, h, 1.6, soc2, .55); }
    c.restore();
  }
  function lucGiac(c, x, y, r) { c.beginPath(); for (var i = 0; i < 6; i++) { var g = PI / 6 + i * PI / 3; c.lineTo(x + r * Math.cos(g), y + r * Math.sin(g)); } c.closePath(); }
  function noBung(c, x, y, r1, r2, n, g) { c.beginPath(); for (var i = 0; i < n * 2; i++) { var a = (g || 0) + i * PI / n, r = i % 2 ? r2 : r1; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); }
  function sao5(c, x, y, r, mau) { noBung(c, x, y, r, r * .45, 5, -PI / 2); c.fillStyle = mau; c.fill(); }
  function linhVat(c, x, y, s) {   /* bạn nhỏ tóc nâu có mầm cây trên đầu (hình tự vẽ) */
    c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.lineJoin = 'round';
    c.fillStyle = '#4ade80'; c.beginPath(); c.moveTo(12, 3.4); c.quadraticCurveTo(8.6, .6, 8.4, 3.6); c.quadraticCurveTo(10.4, 4.8, 12, 3.4); c.moveTo(12, 3.4); c.quadraticCurveTo(15.4, .6, 15.6, 3.6); c.quadraticCurveTo(13.6, 4.8, 12, 3.4); c.fill();
    c.strokeStyle = '#15803d'; c.lineWidth = .7; c.beginPath(); c.moveTo(12, 3.6); c.lineTo(12, 6); c.stroke();
    c.fillStyle = '#fde1c7'; c.beginPath(); c.arc(12, 13.6, 8.6, 0, 2 * PI); c.fill(); c.strokeStyle = '#5b4636'; c.lineWidth = .8; c.stroke();
    c.fillStyle = '#7c4a2d'; c.beginPath(); c.moveTo(3.4, 13); c.quadraticCurveTo(3.6, 4.6, 12, 5); c.quadraticCurveTo(20.4, 4.6, 20.6, 13); c.quadraticCurveTo(17, 9, 13, 10.6); c.quadraticCurveTo(9, 8.6, 3.4, 13); c.fill();
    c.fillStyle = '#2b2b3a'; c.beginPath(); c.ellipse(9, 14.6, 1, 1.25, 0, 0, 2 * PI); c.ellipse(15, 14.6, 1, 1.25, 0, 0, 2 * PI); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(9.35, 14.1, .35, 0, 2 * PI); c.arc(15.35, 14.1, .35, 0, 2 * PI); c.fill();
    c.fillStyle = '#fca5a5'; c.beginPath(); c.arc(6.8, 17, 1.2, 0, 2 * PI); c.arc(17.2, 17, 1.2, 0, 2 * PI); c.fill();
    c.strokeStyle = '#5b4636'; c.lineWidth = .7; c.beginPath(); c.arc(12, 17, 1.6, .2 * PI, .8 * PI); c.stroke();
    c.restore();
  }
  function gradDoc(c, y, h, a, b) { var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function gradNgang(c, x, w, a, b) { var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; }

  /* ---------- 30 mẫu nhãn vở (bản 2, 20/12: chữ nhiều lớp viền, hình minh họa chi tiết, họa tiết rắc theo môn) ----------
     tieu, tt: [x, y, w, h] theo tỉ lệ khổ nhãn · tk: kiểu chữ tên môn { to: 'cv' | 'grad' | 'mot' | 'trang' | 'phan', vien, vd, trong, hao, bong, sang, xoay, phat, gach, bac }
     ic: hình theo môn [x, y, cỡ (theo chiều cao), góc, thứ tự hình] · deco: hình cố định [tên, x, y, cỡ, góc, màu] · nv: nhân vật [tên, x, y, cỡ, góc]
     dan: khung sticker cắt bế [x, y, w, h], danHinh: hình nhô ra ngoài khung ('nv', số thứ tự ic, 'd' + số thứ tự deco) · rac: họa tiết rắc { n, kieu, co, vung, bo }
     dau: chấm đầu dòng 'sao' | 'tim' | 'cham' | 'la' · nhan: kiểu nhãn dòng { mau, dam, phai, f } · fV: phông chữ điền */
  var NHOM = [['goc', 'Phát triển từ mẫu gốc'], ['xinh', 'Dễ thương, pastel'], ['gian', 'Tối giản, học thuật'], ['thien', 'Thiên nhiên, động vật'], ['vutru', 'Vũ trụ, khoa học'], ['dong', 'Năng động, hình học']];
  var CV = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
  var CV2 = ['#2563eb', '#f97316', '#16a34a', '#e11d48', '#7c3aed', '#0891b2', '#ca8a04'];
  function songVien(c, x, y, w, h, buoc, cao) { vienGon(c, x, y, w, h, buoc, function () { return cao; }); }
  function mayTrang(c, x, y, s) { veHinh(c, 'may2', x, y, s, {}, 0); }
  var M = [
    /* ===== 1. Phát triển từ mẫu gốc ===== */
    { id: 't01', ten: 'Sticker ô li, chữ uốn', nhom: 'goc', theoMon: 1, fT: 'Pacifico', fC: 'Merriweather', fV: 'Merriweather', bo: 3, can: 'trai', phu: 'goc', phuXY: [.64, .26],
      m: { n: '#fff', a: '#2f9de0', b: '#1456b8', c: '#1f2937', g: '#be123c', k: 'rgba(100,116,139,.55)' }, dan: [.025, .2, .95, .76], danHinh: ['d0'],
      tieu: [.05, .03, .55, .36], tk: { to: 'grad', vien: 'toi', vd: .09, trong: .06, hao: .44, bong: 1, xoay: -4 },
      tt: [.17, .41, .6, .5], nhan: { phai: 1, dam: 1 }, ic: [[.87, .71, .36, -10, 1], [.09, .77, .2, -25, 4]], deco: [['maybay', .91, .14, .16, 0]],
      rac: { n: 6, kieu: ['@lap'], co: .06, vung: [[.05, .26, .9, .66]], bo: ['#f59e0b', '#38bdf8', '#f472b6'] },
      ve: function (c, W, H, m) {
        var x = W * .025 + H * .035, y = H * .2 + H * .035, w = W * .95 - H * .07, h = H * .76 - H * .07;
        rr(c, x, y, w, h, H * .045); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(x, y, w, h); luoi(c, x, y, w, h, H * .045, '#e6edf6', .12); c.restore();
        hop(c, x, y, w, h, H * .045, null, m.a, H * .012);
      } },
    { id: 't02', ten: 'Viền sóng, chữ bảy màu', nhom: 'goc', theoMon: 2, fT: 'Baloo 2', fC: 'Be Vietnam Pro', fV: 'Charm', bo: 3, can: 'giua', phu: 'goc', phuXY: [.07, .11],
      m: { n: '#fff', a: '#f97316', b: '#c2410c', c: '#1e293b', g: '#1e293b', k: '#fb923c' },
      tieu: [.33, .06, .48, .31], tk: { to: 'cv', vien: '#1e3a8a', vd: .1, trong: .07, hao: .36, bong: 1, sang: 1 },
      tt: [.31, .39, .45, .48], dau: 'sao', nhan: { dam: 1 }, nv: ['betrai', .155, .64, .46], ic: [[.875, .62, .31, 8, 0]],
      rac: { n: 18, kieu: 'mon', co: .085, vung: [[.06, .07, .88, .3], [.12, .85, .76, .1], [.3, .3, .02, .55]] },
      ve: function (c, W, H, m) {
        var b = H * .03; songVien(c, b, b, W - 2 * b, H - 2 * b, H * .11, H * .022); c.fillStyle = gradDoc(c, 0, H, sang(m.a, .15), m.a); c.fill();
        var i = H * .07; songVien(c, i, i, W - 2 * i, H - 2 * i, H * .11, H * .016); c.fillStyle = '#fff'; c.fill();
        var j = H * .1; songVien(c, j, j, W - 2 * j, H - 2 * j, H * .11, H * .012); c.strokeStyle = m.a; c.lineWidth = H * .008; c.setLineDash([H * .03, H * .022]); c.stroke(); c.setLineDash([]);
      } },
    { id: 't03', ten: 'Khung màu nước, chữ nét cọ', nhom: 'goc', theoMon: 2, fT: 'Lobster', fC: 'Dancing Script', fV: 'Charm', bo: 4, can: 'phai', phu: 'goc', phuXY: [.07, .09],
      m: { n: '#fff', a: '#1d8fd6', b: '#0b5c99', c: '#0b5c99', g: '#1f2937', k: '#1d8fd6' },
      tieu: [.38, .03, .56, .31], tk: { to: 'grad', vien: 'toi', vd: .08, trong: .06, hao: .34, bong: 1, xoay: -3 },
      tt: [.17, .37, .54, .47], nhan: { mau: 'a', dam: 1 }, keLien: 1, ic: [[.85, .72, .32, 8, 0], [.08, .8, .17, -12, 2]],
      deco: [['cayla', .42, .87, .13, 0], ['hoa2', .53, .9, .09, 0, { a: '#f9a8d4' }]], rac: { n: 4, kieu: ['@lap'], co: .05, bo: ['#f59e0b', '#f472b6'] },
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
        vienTay(c, W * .05, H * .13, W * .9, H * .77, H * .1, H * .02, 7); c.fillStyle = sang(m.a, .88); c.fill();
        c.save(); c.globalAlpha = .5; vienTay(c, W * .1, H * .2, W * .75, H * .6, H * .2, H * .05, 19); c.fillStyle = sang(m.a, .78); c.fill(); c.restore();
        c.strokeStyle = m.a; c.lineWidth = H * .014; vienTay(c, W * .045, H * .12, W * .91, H * .79, H * .1, H * .025, 11); c.stroke();
        c.globalAlpha = .5; c.lineWidth = H * .007; vienTay(c, W * .055, H * .14, W * .89, H * .75, H * .1, H * .03, 23); c.stroke(); c.globalAlpha = 1;
      } },
    { id: 't04', ten: 'Ô li, bạn nhỏ góc', nhom: 'goc', theoMon: 1, fT: 'Dancing Script', fC: 'Charm', fV: 'Charm', bo: 4, can: 'phai', phu: 'goc', phuXY: [.05, .83],
      m: { n: '#fbfdfb', a: '#16a34a', b: '#166534', c: '#3b2f2a', g: '#1d4ed8', v: '#86c79a' },
      tieu: [.36, .53, .6, .43], tk: { to: 'grad', vien: 'toi', vd: .08, trong: .06, hao: .34, bong: 1, bac: 1 },
      tt: [.25, .08, .7, .47], nhan: { dam: 1 }, nv: ['dau_be', .125, .22, .3], ic: [[.27, .78, .22, -8, 0]], rac: { n: 4, kieu: ['@lap', '@sao'], co: .05, vung: [[.05, .5, .3, .3]] },
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); luoi(c, 0, 0, W, H, H * .085, '#e3ebe3', .18);
        hop(c, H * .035, H * .035, W - H * .07, H - H * .07, H * .08, null, sang(m.a, .35), H * .028);
      } },
    { id: 't05', ten: 'Cắt bế, bạn nhỏ và đồ vật', nhom: 'goc', theoMon: 1, fT: 'Baloo 2', fC: 'Be Vietnam Pro', fV: 'Charm', bo: 5, can: 'giua', phu: 'goc', phuXY: [.64, .84],
      m: { n: '#fff', a: '#e11d48', b: '#9f1239', c: '#475569', g: '#1f2937', k: 'rgba(148,163,184,.85)' }, dan: [.12, .25, .82, .66], danHinh: ['nv', 0],
      tieu: [.27, .02, .58, .34], tk: { to: 'grad', hao: .36, bong: 1, xoay: -7 },
      tt: [.31, .41, .57, .4], keLien: 1, nv: ['begai', .13, .62, .5], ic: [[.89, .3, .3, 10, 0]],
      rac: { n: 6, kieu: 'mon', co: .065, vung: [[.28, .76, .34, .12], [.6, .4, .3, .1]] },
      ve: function (c, W, H, m) { c.save(); c.globalAlpha = .55; vienTay(c, W * .55, H * .6, W * .34, H * .26, H * .12, H * .04, 5); c.fillStyle = sang(m.a, .9); c.fill(); c.restore(); } },
    /* ===== 2. Dễ thương, pastel ===== */
    { id: 't06', ten: 'Mèo hồng dấu chân', nhom: 'xinh', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 5, can: 'giua', phu: 'tren', phuMau: '#db2777', phuHao: 1,
      m: { n: '#ffe4ef', a: '#ec4899', b: '#be185d', c: '#6b2140', g: '#9d174d', k: 'rgba(236,72,153,.5)' },
      tieu: [.34, .03, .6, .35], tk: { to: 'grad', vien: '#9d174d', vd: .08, trong: .07, hao: .3, sang: 1 },
      tt: [.33, .43, .62, .49], dau: 'tim', dauMau: ['#f472b6', '#fb7185', '#e879f9', '#f9a8d4'], deco: [['meo2', .16, .36, .46, -6]], ic: [[.13, .82, .22, -10, 0]],
      rac: { n: 8, kieu: ['@tim', '@lap', '@tim'], co: .06, bo: ['#f472b6', '#fb7185', '#f9a8d4', '#fbbf24'] },
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); cham(c, 0, 0, W, H, H * .12, H * .012, '#ffd0e1');
        hop(c, W * .3, H * .4, W * .67, H * .55, H * .08, 'rgba(255,255,255,.94)', '#fbcfe8', H * .008);
        for (var i = 0; i < 3; i++) chan(c, W * (.3 + .07 * i), H * (.16 - .04 * i), H * .06, '#f9a8c8', 20);
      } },
    { id: 't07', ten: 'Gấu nâu ấm áp', nhom: 'xinh', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 5, can: 'trai', phu: 'goc', phuXY: [.05, .07],
      m: { n: '#f8ecd9', a: '#a0622d', b: '#5b3a1a', c: '#5b3a1a', g: '#b45309', k: 'rgba(180,83,9,.45)' },
      tieu: [.05, .17, .62, .27], tk: { to: 'grad', vien: '#5b3a1a', vd: .08, trong: .07, hao: .3 },
      tt: [.06, .49, .64, .44], dau: 'cham', dauMau: ['#f59e0b', '#fb923c', '#a3e635', '#f472b6'], deco: [['gau2', .85, .34, .46, 6]], ic: [[.86, .82, .24, -6, 0]],
      rac: { n: 7, kieu: ['@tim', '@cham', '@lap'], co: .06, bo: ['#f472b6', '#fbbf24', '#fb923c'] },
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); cham(c, 0, 0, W, H, H * .1, H * .015, '#f1dcc0');
        hop(c, W * .03, H * .46, W * .7, H * .5, H * .07, '#fffaf3', '#e5c9a6', H * .009);
      } },
    { id: 't08', ten: 'Thỏ tím ngôi sao', nhom: 'xinh', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 5, can: 'giua', phu: 'tren', phuMau: '#7c3aed', phuHao: 1,
      m: { n: '#efe6ff', a: '#8b5cf6', b: '#5b21b6', c: '#4c1d95', g: '#be185d', k: 'rgba(139,92,246,.5)' },
      tieu: [.27, .03, .54, .35], tk: { to: 'grad', vien: '#4c1d95', vd: .08, trong: .07, hao: .3, sang: 1 },
      tt: [.3, .43, .64, .49], dau: 'sao', deco: [['tho2', .14, .66, .46, -4]], ic: [[.9, .2, .22, 10, 0]],
      rac: { n: 9, kieu: ['@sao', '@lap', '@tim'], co: .06, bo: ['#c4b5fd', '#f9a8d4', '#fde68a'] },
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#f3ecff', '#e4d4ff'); c.fillRect(0, 0, W, H);
        hop(c, W * .27, H * .41, W * .7, H * .54, H * .08, '#fff', '#c4b5fd', H * .008, [H * .02, H * .02]);
      } },
    { id: 't09', ten: 'Mây xanh cầu vồng', nhom: 'xinh', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 5, can: 'giua', phu: 'tren', phuMau: '#1d4ed8', phuHao: 1,
      m: { n: '#dff1ff', a: '#2563eb', b: '#1e3a8a', c: '#1e3a5f', g: '#1d4ed8', k: 'rgba(37,99,235,.4)' },
      tieu: [.24, .04, .52, .34], tk: { to: 'cv', vien: '#1e3a8a', vd: .09, trong: .07, hao: .3, sang: 1 },
      tt: [.12, .45, .64, .44], dau: 'sao', deco: [['cauvong', .11, .2, .28, -8], ['mattroi', .9, .16, .25, 0]], ic: [[.89, .67, .26, 8, 0]],
      rac: { n: 5, kieu: ['@sao', '@lap'], co: .055 },
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#cfe9ff', '#f0f8ff'); c.fillRect(0, 0, W, H);
        hop(c, W * .08, H * .41, W * .72, H * .52, H * .1, 'rgba(255,255,255,.95)');
        [[.04, .97, .24], [.2, 1.02, .26], [.66, 1.03, .22], [.96, .95, .26]].forEach(function (p) { mayTrang(c, W * p[0], H * p[1], H * p[2]); });
      } },
    { id: 't10', ten: 'Kẹo ngọt sọc hồng', nhom: 'xinh', fT: 'Baloo 2', fC: 'Quicksand', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#db2777',
      m: { n: '#effcf6', a: '#ec4899', b: '#9d174d', c: '#14532d', g: '#be185d', k: 'rgba(236,72,153,.45)' },
      tieu: [.25, .1, .5, .3], tk: { to: 'cv', bo: ['#ec4899', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6'], vien: '#831843', vd: .08, trong: .07, hao: .3 },
      tt: [.25, .45, .6, .43], dau: 'cham', dauMau: ['#f472b6', '#60a5fa', '#facc15', '#34d399'], deco: [['keo', .13, .6, .36, -12, { a: '#f472b6' }]], ic: [[.87, .66, .26, 8, 0]],
      rac: { n: 14, kieu: ['@cham'], co: .07, vung: [[.08, .1, .84, .82]], bo: ['#f472b6', '#60a5fa', '#facc15', '#34d399', '#a78bfa'] },
      ve: function (c, W, H, m) {
        rr(c, 0, 0, W, H, H * .08); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); soc(c, 0, 0, W, H, H * .06, '#f9a8d4', H * .03); c.restore();
        hop(c, H * .07, H * .07, W - H * .14, H - H * .14, H * .07, m.n, '#fff', H * .012);
      } },
    /* ===== 3. Tối giản, hiện đại, học thuật ===== */
    { id: 't11', ten: 'Tối giản vạch màu', nhom: 'gian', fT: 'Playfair Display', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 2, can: 'trai', phu: 'tren',
      m: { n: '#fff', a: '#0f766e', b: '#134e4a', c: '#111827', g: '#0f766e' }, tieu: [.13, .06, .66, .32], tk: { to: 'mot', gach: 1 },
      tt: [.13, .46, .82, .48], keLien: 1, ic: [[.89, .22, .22, 0, 0]],
      ve: function (c, W, H, m) { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = m.a; c.fillRect(0, 0, W * .055, H); c.fillStyle = '#e5e7eb'; c.fillRect(W * .13, H * .41, W * .82, H * .006); } },
    { id: 't12', ten: 'Học thuật viền kép', nhom: 'gian', fT: 'Merriweather', fC: 'Merriweather', fV: 'Merriweather', bo: 1.5, can: 'giua', phu: 'tren',
      m: { n: '#fbf8f0', a: '#1f4d3a', b: '#0f2e22', c: '#1f2937', g: '#1f4d3a' }, tieu: [.22, .15, .56, .29], tk: { to: 'mot' },
      tt: [.12, .51, .76, .42], keLien: 1, ic: [[.15, .3, .17, -6, 0], [.85, .3, .17, 6, 1]],
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H);
        hop(c, H * .04, H * .04, W - H * .08, H - H * .08, H * .02, null, m.a, H * .012); hop(c, H * .07, H * .07, W - H * .14, H - H * .14, H * .01, null, m.a, H * .004);
        c.strokeStyle = m.a; c.lineWidth = H * .005; c.beginPath(); c.moveTo(W * .25, H * .47); c.lineTo(W * .75, H * .47); c.stroke();
        [[.08, .1], [.92, .1], [.08, .9], [.92, .9]].forEach(function (p) { noBung(c, W * p[0], H * p[1], H * .025, H * .01, 4, 0); c.fillStyle = m.a; c.fill(); });
      } },
    { id: 't13', ten: 'Thẻ thư viện', nhom: 'gian', fT: 'Be Vietnam Pro', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 3, can: 'trai', phu: 'tren', phuMau: '#bfdbfe',
      m: { n: '#fff', a: '#1e3a8a', b: '#172554', c: '#1f2937', g: '#1e40af' }, tieu: [.06, .06, .7, .27], tk: { to: 'trang' },
      tt: [.06, .41, .88, .54], keLien: 1, ic: [[.86, .18, .22, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = gradNgang(c, 0, W, m.a, m.b); c.fillRect(0, 0, W, H * .36);
        ke(c, W * .05, H * .4, W * .9, H * .56, H * .1, '#dbeafe', .2); c.fillStyle = '#ef4444'; c.fillRect(0, H * .36, W, H * .012);
      } },
    { id: 't14', ten: 'Hình khối đen trắng', nhom: 'gian', fT: 'Be Vietnam Pro', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 2, can: 'trai', phu: 'tren', hoa: 1,
      m: { n: '#fff', a: '#111827', b: '#111827', c: '#111827', g: '#dc2626' }, tieu: [.06, .06, .62, .31], tk: { to: 'mot' },
      tt: [.06, .45, .66, .49], keLien: 1, ic: [[.87, .22, .24, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#111827'; c.beginPath(); c.arc(W, 0, H * .5, PI / 2, PI); c.lineTo(W, 0); c.fill();
        c.beginPath(); c.moveTo(W, H); c.lineTo(W * .76, H); c.lineTo(W, H * .6); c.fill();
        c.fillStyle = '#dc2626'; c.beginPath(); c.arc(W * .72, H * .1, H * .03, 0, 2 * PI); c.fill(); cham(c, W * .74, H * .55, W * .18, H * .3, H * .07, H * .008, '#9ca3af');
      } },
    { id: 't15', ten: 'Giấy kraft băng dính', nhom: 'gian', fT: 'Patrick Hand', fC: 'Patrick Hand', fV: 'Patrick Hand', bo: 2, can: 'trai', phu: 'duoi',
      m: { n: '#efe3cf', a: '#7c4a21', b: '#4a2c14', c: '#4a2c14', g: '#1e40af' }, tieu: [.09, .07, .7, .32], tk: { to: 'mot' },
      tt: [.08, .45, .84, .49], keLien: 1, ic: [[.88, .21, .24, 8, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); var R = rng(3); c.fillStyle = 'rgba(120,80,40,.12)'; for (var i = 0; i < 80; i++) { c.beginPath(); c.arc(W * R(), H * R(), H * .006, 0, 2 * PI); c.fill(); }
        hop(c, W * .05, H * .43, W * .9, H * .52, H * .03, '#fffaf0'); ke(c, W * .05, H * .43, W * .9, H * .52, H * .105, '#e9d8bd', .2);
        bangDinh(c, W * .07, H * .08, W * .2, H * .1, -18, '#fca5a5', '#fff'); bangDinh(c, W * .93, H * .9, W * .2, H * .1, -18, '#93c5fd', '#fff');
      } },
    /* ===== 4. Thiên nhiên, hoa lá, động vật ===== */
    { id: 't16', ten: 'Lá xanh tươi', nhom: 'thien', fT: 'Dancing Script', fC: 'Nunito', fV: 'Charm', bo: 4, can: 'giua', phu: 'tren', phuMau: '#15803d', phuHao: 1,
      m: { n: '#f0fbea', a: '#16a34a', b: '#14532d', c: '#14532d', g: '#166534', k: 'rgba(22,163,74,.45)' },
      tieu: [.22, .04, .56, .34], tk: { to: 'grad', vien: '#14532d', vd: .07, trong: .06, hao: .3, bong: 1 },
      tt: [.17, .46, .64, .46], dau: 'la', dauMau: ['#22c55e', '#84cc16', '#16a34a'], ic: [[.89, .19, .22, 8, 0]],
      deco: [['la2', .05, .14, .26, -20], ['la2', .15, .04, .18, 40], ['hoa2', .12, .19, .1, 0, { a: '#fde047' }], ['la2', .96, .88, .28, 160], ['la2', .86, .98, .2, 200], ['la2', .03, .88, .16, -100], ['la2', .97, .55, .14, 120]],
      rac: { n: 4, kieu: ['@la', '@lap'], co: .055, bo: ['#84cc16', '#facc15'] },
      ve: function (c, W, H, m) { c.fillStyle = gradDoc(c, 0, H, '#f0fdf4', '#dcfce7'); c.fillRect(0, 0, W, H); hop(c, W * .14, H * .43, W * .7, H * .52, H * .08, '#fff', '#bbf7d0', H * .008); } },
    { id: 't17', ten: 'Hoa dại đồng nội', nhom: 'thien', fT: 'Charm', fC: 'Quicksand', fV: 'Charm', bo: 4, can: 'giua', phu: 'tren', phuMau: '#be185d', phuHao: 1,
      m: { n: '#fffaf0', a: '#db2777', b: '#831843', c: '#422006', g: '#be185d', k: 'rgba(219,39,119,.4)' },
      tieu: [.22, .03, .56, .36], tk: { to: 'grad', vien: '#831843', vd: .07, trong: .06, hao: .3, bong: 1 },
      tt: [.16, .46, .68, .46], dau: 'cham', dauMau: ['#f472b6', '#fbbf24', '#a78bfa', '#60a5fa'], ic: [[.88, .21, .2, 6, 0]],
      deco: [['la2', .1, .16, .14, -40], ['hoa2', .07, .12, .14, 0, { a: '#f472b6' }], ['hoa2', .16, .06, .1, 0, { a: '#fbbf24' }], ['hoa2', .05, .32, .09, 0, { a: '#a78bfa' }],
        ['la2', .9, .84, .14, 140], ['hoa2', .93, .86, .14, 0, { a: '#fb7185' }], ['hoa2', .84, .95, .1, 0, { a: '#60a5fa' }], ['hoa2', .96, .66, .09, 0, { a: '#fbbf24' }]],
      rac: { n: 5, kieu: ['@hoa', '@lap'], co: .05, bo: ['#f9a8d4', '#fde68a', '#c4b5fd'] },
      ve: function (c, W, H, m) { c.fillStyle = m.n; c.fillRect(0, 0, W, H); hop(c, H * .05, H * .05, W - H * .1, H - H * .1, H * .08, null, '#f5d0a9', H * .009, [H * .03, H * .02]); } },
    { id: 't18', ten: 'Biển xanh sóng vỗ', nhom: 'thien', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#0369a1', phuHao: 1,
      m: { n: '#e0f4ff', a: '#0284c7', b: '#0c4a6e', c: '#0c4a6e', g: '#0e7490', k: 'rgba(2,132,199,.4)' },
      tieu: [.2, .02, .6, .32], tk: { to: 'grad', vien: '#0c4a6e', vd: .08, trong: .07, hao: .3, sang: 1 },
      tt: [.13, .35, .7, .42], ic: [[.9, .17, .22, 8, 0]], deco: [['mattroi', .08, .15, .2, 0], ['ca', .14, .89, .16, -6, { a: '#fb923c', b: '#ea580c' }], ['ca', .78, .92, .14, 186, { a: '#facc15', b: '#ca8a04' }]],
      rac: { n: 6, kieu: ['@bot'], co: .07, vung: [[.3, .82, .4, .14]] },
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#e0f4ff', '#bae6fd'); c.fillRect(0, 0, W, H);
        function song2(y, a, mau) { c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (var x = 0; x <= W + 1; x += 1) c.lineTo(x, y + Math.sin(x / W * PI * 5) * a); c.lineTo(W, H); c.closePath(); c.fillStyle = mau; c.fill(); }
        song2(H * .8, H * .03, '#38bdf8'); song2(H * .88, H * .025, '#0284c7');
        hop(c, W * .1, H * .32, W * .78, H * .47, H * .08, 'rgba(255,255,255,.96)');
      } },
    { id: 't19', ten: 'Rừng xanh, nấm nhỏ', nhom: 'thien', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#166534', phuHao: 1,
      m: { n: '#effaf3', a: '#16a34a', b: '#14532d', c: '#14532d', g: '#15803d', k: 'rgba(22,163,74,.4)' },
      tieu: [.2, .03, .6, .32], tk: { to: 'grad', vien: '#14532d', vd: .08, trong: .07, hao: .3 },
      tt: [.16, .36, .68, .4], ic: [[.9, .17, .22, 8, 0]], deco: [['cay', .06, .84, .26, 0], ['cay', .95, .84, .24, 0]],
      rac: { n: 4, kieu: ['@la', '@lap'], co: .055, vung: [[.04, .04, .92, .3]] },
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#f0fdf4', '#dcfce7'); c.fillRect(0, 0, W, H);
        c.fillStyle = '#bbf7d0'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .8); c.lineTo(W * .2, H * .7); c.lineTo(W * .42, H * .82); c.lineTo(W * .66, H * .68); c.lineTo(W, H * .82); c.lineTo(W, H); c.fill();
        for (var i = 1; i < 8; i++) veIcon(c, 'thong', W * (.06 + i * .113), H * (.91 + (i % 2) * .03), H * (.2 + (i % 3) * .04), m, 0, 1);
        veIcon(c, 'nam', W * .3, H * .9, H * .12, m, -8); veIcon(c, 'nam', W * .7, H * .92, H * .1, m, 8);
        hop(c, W * .1, H * .34, W * .8, H * .44, H * .08, 'rgba(255,255,255,.96)');
      } },
    { id: 't20', ten: 'Tổ ong mật', nhom: 'thien', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'trai', phu: 'tren', phuMau: '#92400e', phuHao: 1,
      m: { n: '#fffbeb', a: '#d97706', b: '#78350f', c: '#713f12', g: '#b45309', k: 'rgba(217,119,6,.45)' },
      tieu: [.06, .05, .58, .33], tk: { to: 'grad', vien: '#78350f', vd: .08, trong: .07, hao: .3, sang: 1 },
      tt: [.06, .44, .66, .5], dau: 'sao', ic: [[.86, .83, .22, 0, 0]], deco: [['ong', .82, .2, .24, 10], ['ong', .66, .1, .14, -15], ['hoa2', .95, .5, .12, 0, { a: '#fb7185' }]],
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); var r = H * .1;
        c.strokeStyle = '#fcd34d'; c.lineWidth = H * .01; for (var j = 0; j < 7; j++) for (var i = 0; i < 6; i++) { var x = W * .66 + i * r * 1.74 + (j % 2) * r * .87, y = j * r * 1.5; lucGiac(c, x, y, r); c.fillStyle = (i + j) % 3 ? '#fef3c7' : '#fde68a'; c.fill(); c.stroke(); }
        hop(c, W * .04, H * .41, W * .7, H * .55, H * .07, '#fff', '#fcd34d', H * .009);
      } },
    /* ===== 5. Vũ trụ, khoa học, khám phá ===== */
    { id: 't21', ten: 'Vũ trụ lấp lánh', nhom: 'vutru', fT: 'Baloo 2', fC: 'Be Vietnam Pro', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#c7d2fe',
      m: { n: '#0f172a', a: '#f59e0b', b: '#c2410c', c: '#1e1b4b', g: '#4338ca', k: 'rgba(67,56,202,.35)' },
      tieu: [.2, .03, .6, .35], tk: { to: 'grad', tren: '#fef9c3', duoi: '#f97316', vien: '#1e1b4b', vd: .09, trong: .06, phat: 'rgba(253,224,71,.55)' },
      tt: [.13, .44, .74, .5], dau: 'sao', ic: [[.09, .22, .18, -10, 0]], deco: [['hanhtinh', .88, .2, .3, 0], ['tenlua', .06, .76, .24, 30, { a: '#ef4444' }]],
      rac: { n: 6, kieu: ['@lap'], co: .05, vung: [[.04, .04, .92, .36]], bo: ['#fde68a', '#fff', '#a5b4fc'] },
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#0b1026', '#312e81'); c.fillRect(0, 0, W, H); var R = rng(21);
        for (var i = 0; i < 70; i++) { c.globalAlpha = .4 + .6 * R(); c.fillStyle = '#fff'; c.beginPath(); c.arc(W * R(), H * R(), H * (.004 + .008 * R()), 0, 2 * PI); c.fill(); } c.globalAlpha = 1;
        hop(c, W * .1, H * .41, W * .8, H * .54, H * .08, 'rgba(255,255,255,.95)');
      } },
    { id: 't22', ten: 'Phòng thí nghiệm', nhom: 'vutru', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#0e7490', phuHao: 1,
      m: { n: '#eef6ff', a: '#0891b2', b: '#164e63', c: '#164e63', g: '#0369a1', k: 'rgba(8,145,178,.4)' },
      tieu: [.2, .03, .6, .33], tk: { to: 'grad', vien: '#164e63', vd: .08, trong: .07, hao: .3, sang: 1 },
      tt: [.19, .43, .62, .5], dau: 'cham', ic: [[.09, .68, .28, -8, 0], [.91, .7, .24, 8, 1]], deco: [['nguyentu', .9, .17, .22, 0, { a: '#06b6d4' }], ['kinhlup', .1, .17, .18, -20, { a: '#0891b2' }]],
      ve: function (c, W, H, m) { c.fillStyle = m.n; c.fillRect(0, 0, W, H); luoi(c, 0, 0, W, H, H * .07, '#d6e6fb', .15); hop(c, W * .16, H * .4, W * .68, H * .55, H * .06, '#fff', '#bae6fd', H * .009); } },
    { id: 't23', ten: 'Bản vẽ kĩ thuật', nhom: 'vutru', fT: 'Be Vietnam Pro', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 2, can: 'trai', phu: 'tren', hoa: 1, phuMau: '#bfdbfe',
      m: { n: '#1e40af', a: '#ffffff', b: '#dbeafe', c: '#1e3a8a', g: '#1d4ed8' }, tieu: [.06, .04, .7, .32], tk: { to: 'trang', vien: '#1e3a8a', vd: .08 },
      tt: [.06, .43, .7, .52], keLien: 1, ic: [[.88, .8, .24, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); luoi(c, 0, 0, W, H, H * .05, 'rgba(255,255,255,.14)', .12); luoi(c, 0, 0, W, H, H * .25, 'rgba(255,255,255,.28)', .2);
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = H * .008; c.beginPath(); c.arc(W * .87, H * .3, H * .17, 0, 2 * PI); c.moveTo(W * .87 - H * .24, H * .3); c.lineTo(W * .87 + H * .24, H * .3);
        c.moveTo(W * .87, H * .06); c.lineTo(W * .87, H * .54); c.stroke();
        hop(c, W * .04, H * .41, W * .74, H * .55, H * .03, 'rgba(255,255,255,.97)');
      } },
    { id: 't24', ten: 'Bản đồ khám phá', nhom: 'vutru', fT: 'Lobster', fC: 'Merriweather', fV: 'Charm', bo: 3, can: 'giua', phu: 'tren', phuMau: '#7c2d12',
      m: { n: '#f6e7c8', a: '#9a3412', b: '#431407', c: '#431407', g: '#9a3412', k: 'rgba(154,52,18,.4)' },
      tieu: [.2, .03, .6, .34], tk: { to: 'grad', vien: '#431407', vd: .07, trong: .06, trongMau: '#fdf6e3' },
      tt: [.16, .44, .68, .44], ic: [[.09, .25, .2, -10, 0]], deco: [['laban', .9, .2, .26, 0, { a: '#b45309' }]],
      ve: function (c, W, H, m) {
        var g = c.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, W * .62); g.addColorStop(0, '#fbf1da'); g.addColorStop(1, '#e2c48e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.strokeStyle = '#9a3412'; c.lineWidth = H * .01; c.setLineDash([H * .03, H * .025]); c.beginPath(); c.moveTo(W * .04, H * .96); c.bezierCurveTo(W * .18, H * .86, W * .3, H, W * .5, H * .95);
        c.bezierCurveTo(W * .7, H * .9, W * .8, H, W * .9, H * .91); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#dc2626'; c.lineWidth = H * .016; c.beginPath(); c.moveTo(W * .91, H * .85); c.lineTo(W * .95, H * .93); c.moveTo(W * .95, H * .85); c.lineTo(W * .91, H * .93); c.stroke();
        hop(c, W * .14, H * .42, W * .72, H * .46, H * .05, 'rgba(255,251,240,.92)');
      } },
    { id: 't25', ten: 'Mạch điện robot', nhom: 'vutru', fT: 'Nunito', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'trai', phu: 'tren', phuMau: '#0f766e', phuHao: 1,
      m: { n: '#ecfeff', a: '#0d9488', b: '#134e4a', c: '#134e4a', g: '#0e7490', k: 'rgba(13,148,136,.4)' },
      tieu: [.06, .04, .6, .32], tk: { to: 'grad', vien: '#134e4a', vd: .08, trong: .07, hao: .3 },
      tt: [.06, .43, .66, .52], dau: 'cham', deco: [['robot', .86, .58, .34, 6]], ic: [[.92, .14, .16, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = gradDoc(c, 0, H, '#ecfeff', '#cffafe'); c.fillRect(0, 0, W, H); c.strokeStyle = '#67e8f9'; c.lineWidth = H * .012; c.fillStyle = '#06b6d4';
        [[[.7, .1], [.76, .1], [.8, .2], [.98, .2]], [[.7, .9], [.76, .78], [.98, .78]], [[.74, .5], [.8, .5], [.84, .4], [.98, .4]], [[.02, .1], [.1, .1]]].forEach(function (l) {
          c.beginPath(); l.forEach(function (p, i) { if (i) c.lineTo(W * p[0], H * p[1]); else c.moveTo(W * p[0], H * p[1]); }); c.stroke();
          [l[0], l[l.length - 1]].forEach(function (p) { c.beginPath(); c.arc(W * p[0], H * p[1], H * .022, 0, 2 * PI); c.fill(); }); });
        hop(c, W * .04, H * .41, W * .7, H * .55, H * .06, '#fff', '#a5f3fc', H * .009);
      } },
    /* ===== 6. Năng động, thể thao, hình học ===== */
    { id: 't26', ten: 'Thể thao sọc chéo', phuDx: .03,   /* dòng NHÃN VỞ lùi khỏi vạch chéo */ nhom: 'dong', fT: 'Be Vietnam Pro', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 3, can: 'trai', phu: 'tren', hoa: 1, nghieng: 1,
      m: { n: '#fff', a: '#dc2626', b: '#7f1d1d', c: '#1f2937', g: '#1d4ed8' }, tieu: [.3, .06, .66, .31], tk: { to: 'grad', vien: '#1f2937', vd: .07, trong: .05, bong: 1 },
      tt: [.29, .45, .67, .49], ic: [[.1, .27, .22, -8, 0], [.1, .73, .24, 8, 1]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(W * .24, 0); c.lineTo(W * .16, H); c.lineTo(0, H); c.clip();
        c.fillStyle = m.a; c.fillRect(0, 0, W, H); soc(c, 0, 0, W * .3, H, H * .09, 'rgba(255,255,255,.3)', H * .03); c.restore();
        c.fillStyle = '#1f2937'; c.beginPath(); c.moveTo(W * .25, 0); c.lineTo(W * .27, 0); c.lineTo(W * .19, H); c.lineTo(W * .17, H); c.fill();
        c.fillStyle = '#f3f4f6'; c.fillRect(W * .27, H * .41, W * .7, H * .006);
      } },
    { id: 't27', ten: 'Hình học Memphis', nhom: 'dong', fT: 'Baloo 2', fC: 'Nunito', fV: 'Mali', bo: 4, can: 'giua', phu: 'tren', phuMau: '#db2777',
      m: { n: '#fff', a: '#7c3aed', b: '#4c1d95', c: '#1f2937', g: '#db2777', k: 'rgba(124,58,237,.35)' },
      tieu: [.18, .05, .64, .33], tk: { to: 'cv', bo: ['#7c3aed', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'], vien: '#1f2937', vd: .08, trong: .07, hao: .28 },
      tt: [.19, .45, .64, .47], dau: 'sao', ic: [[.9, .84, .2, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.lineWidth = H * .02; c.lineCap = 'round';
        c.strokeStyle = '#06b6d4'; c.beginPath(); for (var x = 0; x < W * .2; x += .5) c.lineTo(W * .02 + x, H * .12 + Math.sin(x / H * 22) * H * .03); c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(W * .04, H * .9); c.lineTo(W * .12, H * .62); c.lineTo(W * .16, H * .92); c.fill();
        c.fillStyle = '#f472b6'; c.beginPath(); c.arc(W * .95, H * .1, H * .12, PI / 2, PI * 1.5); c.fill();
        c.strokeStyle = '#7c3aed'; c.lineWidth = H * .014; c.beginPath(); c.arc(W * .9, H * .55, H * .07, 0, 2 * PI); c.stroke();
        cham(c, W * .82, H * .12, W * .1, H * .22, H * .06, H * .008, '#1f2937'); c.strokeStyle = '#22c55e'; c.lineWidth = H * .02;
        c.beginPath(); c.moveTo(W * .1, H * .4); c.lineTo(W * .14, H * .46); c.moveTo(W * .14, H * .4); c.lineTo(W * .1, H * .46); c.stroke(); c.lineCap = 'butt';
      } },
    { id: 't28', ten: 'Tia sét truyện tranh', nhom: 'dong', fT: 'Baloo 2', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 3, can: 'giua', phu: 'tren', phuMau: '#fff',
      m: { n: '#fde047', a: '#ffffff', b: '#111827', c: '#111827', g: '#dc2626' }, tieu: [.2, .05, .6, .35], tk: { to: 'trang', vien: '#111827', vd: .16, bong: 1 },
      tt: [.15, .47, .7, .45], ic: [[.065, .76, .2, -10, 0], [.935, .76, .2, 10, 1]],
      ve: function (c, W, H, m) {
        c.fillStyle = m.n; c.fillRect(0, 0, W, H); for (var j = 0; j < 12; j++) for (var i = 0; i < 24; i++) { c.fillStyle = 'rgba(234,88,12,.25)'; c.beginPath(); c.arc(i * W / 23, j * H / 11, H * .012 * (1 - j / 14), 0, 2 * PI); c.fill(); }
        noBung(c, W * .5, H * .23, W * .36, W * .22, 14, .1); c.fillStyle = '#ef4444'; c.fill(); c.strokeStyle = '#111827'; c.lineWidth = H * .012; c.stroke();
        hop(c, W * .12, H * .45, W * .76, H * .5, H * .03, '#fff', '#111827', H * .016); veIcon(c, 'set', W * .07, H * .2, H * .2, m, -12); veIcon(c, 'set', W * .93, H * .22, H * .18, m, 14);
      } },
    { id: 't29', ten: 'Khối màu Bauhaus', phuDx: .015, nhom: 'dong', fT: 'Be Vietnam Pro', fC: 'Be Vietnam Pro', fV: 'Be Vietnam Pro', bo: 2, can: 'trai', phu: 'tren',
      m: { n: '#fff', a: '#1d4ed8', b: '#1e3a8a', c: '#111827', g: '#1d4ed8' }, tieu: [.32, .06, .64, .31], tk: { to: 'mot' },
      tt: [.32, .45, .64, .49], keLien: 1, ic: [[.135, .5, .17, 0, 0]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); var w = W * .27;
        c.fillStyle = '#ef4444'; c.fillRect(0, 0, w, H * .34); c.fillStyle = '#facc15'; c.fillRect(0, H * .34, w * .5, H * .66); c.fillStyle = '#1d4ed8'; c.fillRect(w * .5, H * .34, w * .5, H * .33);
        c.fillStyle = '#111827'; c.fillRect(w * .5, H * .67, w * .5, H * .33); c.fillStyle = '#fff'; c.beginPath(); c.arc(w * .5, H * .17, H * .11, 0, 2 * PI); c.fill();
        c.fillStyle = '#1d4ed8'; c.beginPath(); c.arc(w * .5, H * .17, H * .055, 0, 2 * PI); c.fill(); c.fillStyle = '#f3f4f6'; c.fillRect(W * .32, H * .41, W * .64, H * .006);
      } },
    { id: 't30', ten: 'Bảng phấn lớp học', nhom: 'dong', fT: 'Patrick Hand', fC: 'Patrick Hand', fV: 'Patrick Hand', bo: 3, can: 'giua', phu: 'tren', phuMau: '#bbf7d0',
      m: { n: '#1f3b2d', a: '#ffffff', b: '#d1fae5', c: '#f1f5f9', g: '#fde68a', k: 'rgba(241,245,249,.55)' }, tieu: [.16, .07, .68, .33], tk: { to: 'phan' },
      tt: [.14, .45, .72, .45], ic: [[.9, .8, .2, 8, 0]], deco: [['sao', .065, .87, .09, -10]],
      ve: function (c, W, H, m) {
        c.fillStyle = '#a16207'; c.fillRect(0, 0, W, H); c.fillStyle = gradDoc(c, 0, H, '#2a4c3a', '#1c3428'); c.fillRect(H * .06, H * .06, W - H * .12, H - H * .12);
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = H * .008; c.beginPath(); c.arc(W * .08, H * .2, H * .06, 0, PI * 1.6); c.stroke();
        c.font = '400 ' + H * .07 + 'px "Patrick Hand", sans-serif'; c.fillStyle = 'rgba(255,255,255,.5)'; c.textAlign = 'center'; c.fillText('a + b', W * .89, H * .2);
        c.fillStyle = '#f8fafc'; c.fillRect(W * .62, H * .91, W * .08, H * .025);
      } }
  ];
  /* ---------- 50 mẫu tranh vẽ (bản 6, 21/12): nền là tranh vẽ sẵn, giữ nguyên dải "NHÃN VỞ" và bốn dòng Trường / Họ và tên / Lớp / Năm học in sẵn;
     công cụ chỉ vẽ tên môn (đúng vị trí, cỡ, màu của mẫu) và điền chữ lên từng dòng kẻ. Ảnh nhỏ cho thư viện, ảnh lớn tải khi xem to hoặc in. ---------- */
  var MAU_ANH = [["kp01","tkp","Phi hành gia nhí","Baloo 2",0,"#0d3f7d","bong","#e2b84a",0,0.8,[0.3915,0.1115,0.4206,0.3077],[0.3733,0.915],[0.3848,0.4385,0.5302,0.3615],"#3a435f","Nunito",0,"#4b5875",[0.0231,0.1654,1],[0.4743,0.7383,0.112,0.0956,0.1043,0.0577,"#fbfbfc","#0e4c8f",0.4743,0.7785],["Baloo 2",1]],["kp02","tkp","Tên lửa","Baloo 2",0,"#0a428a","bong","",0,0.8,[0.387,0.1231,0.4541,0.3307],[0.3489,0.9254],[0.3535,0.4462,0.5459,0.3692],"#454c65","Nunito",0,"#3c4565",[0.0192,0.1692,1],[0.4832,0.7315,0.1178,0.0985,0.1147,0.0615,"#fefafa","#dd4f48",0.4676,0.7472],["Baloo 2",1]],["kp03","tkp","Cá voi xanh","Baloo 2",0,"#0a5ea3","bong","",["luot","#3aa6dc"],0.8,[0.5122,0.1069,0.3947,0.3244],[0.4596,0.9623],[0.4634,0.4504,0.4922,0.3511],"#38486d","Nunito",0,"#374d70",[0.0101,0.1464,1],[0.561,0.8226,0.1062,0.0803,0.0963,0.0573,"#fbfcfc","#449fbf",0.5588,0.8426],["Baloo 2",1]],["kp04","tkp","Rùa biển","Baloo 2",0,"#06585b","bong","",0,0.8,[0.4867,0.0989,0.4337,0.3156],[0.4529,0.9358],[0.4646,0.4411,0.4646,0.346],"#38444b","Nunito",0,"#3f4f60",[0.0062,0.1459,1],[0.5774,0.8009,0.0979,0.0756,0.0913,0.057,"#fbfbfa","#188b7d",0.573,0.8186],["Baloo 2",1]],["kp05","tkp","Thuyền buồm","Baloo 2",0,"#0a4a8c","bong","",["luot","#2f7fc4"],0.8,[0.4027,0.1346,0.4049,0.3269],[0.387,0.9172],[0.4362,0.4577,0.481,0.3462],"#475875","Nunito",0,"#516282",[0.022,0.1473,1],[0.4855,0.7047,0.1066,0.0835,0.1051,0.0538,"#f9f9fa","#245a8c",0.4519,0.7181],["Baloo 2",1]],["kp06","tkp","Tàu hỏa","Baloo 2",0,"#7a2306","bong","",0,0.8,[0.5,0.1217,0.427,0.3042],[0.4757,0.9425],[0.5265,0.4601,0.4004,0.3498],"#3c3d3c","Nunito",0,"#4c494c",[0.01,0.1573,1],[0.5841,0.8252,0.1105,0.0856,0.113,0.0627,"#fdfbf9","#bf7e33",0.5597,0.8296],["Baloo 2",1]],["kp07","tkp","Xe đua","Baloo 2",0,"#c0140b","bong","#1f1415",0,0.8,[0.4638,0.1517,0.4321,0.2646],[0.4638,0.948],[0.5317,0.4319,0.4163,0.358],"#444554","Nunito",0,"#585d6c",[0.0107,0.141,1],[0.5611,0.7986,0.097,0.0775,0.0963,0.0584,"#fdfbfa","#d32e20",0.5339,0.8303],["Baloo 2",1]],["kp08","tkp","Xe buýt trường","Baloo 2",0,"#0a476e","bong","",0,0.8,[0.4638,0.0934,0.4276,0.3191],[0.4389,0.9223],[0.4729,0.4163,0.4434,0.3658],"#4d4c52","Nunito",0,"#50565d",[0.0039,0.1323,1],[0.552,0.7715,0.0905,0.0709,0.0905,0.0564,"#08283e","#f5ca11",0.543,0.7805],["Baloo 2",1]],["kp09","tkp","Rô-bốt","Baloo 2",0,"#0d3d7c","bong","",0,0.8,[0.4488,0.1236,0.403,0.3221],[0.4136,0.8976],[0.4227,0.4419,0.4749,0.3483],"#444d6f","Nunito",0,"#46547c",[0.03,0.1461,1],[0.5381,0.7625,0.0952,0.0927,0.0902,0.0562,"#e8fafc","#145187",0.4684,0.8148],["Baloo 2",1]],["kp10","tkp","Khủng long","Baloo 2",0,"#2b6127","bong","",0,0.8,[0.3856,0.1086,0.4336,0.2922],[0.3577,0.8192],[0.4032,0.4045,0.392,0.3483],"#3f4244","Nunito",0,"#4f535a",[0.0075,0.1498,1],[0.4837,0.7081,0.0954,0.0782,0.0881,0.0618,"#391e0b","#f9ca7d",0.4401,0.7756],["Baloo 2",1]],["xinh01","txinh","Hộp bút chì","Baloo 2",0,"#d0450f","bong","",0,0.8,[0.4978,0.0492,0.4626,0.3409],[0.3767,0.9604],[0.3767,0.3826,0.5529,0.3826],"#6e403c","Nunito",0,"#674142",[0.0851,0.2293,0],[0.2709,0.4626,0.1805,0.1602,0.1676,0.0606,"#580d09","#fdeec9",0.2335,0.4846],["Merriweather",1]],["xinh02","txinh","Cầu vồng mây","Baloo 2",0,"#8f63c6","bong","",0,0.8,[0.3882,0.0604,0.4649,0.317],[0.364,0.9145],[0.364,0.3774,0.5395,0.3849],"#4b4b72","Nunito",0,"#222760",[0.141,0.2892,0],[0.1272,0.3355,0.2335,0.2132,0.1929,0.0642,"#0c0d53","#f4f4fa",0.0855,0.3509],["Merriweather",1]],["xinh03","txinh","Ong mật","Lobster",0,"#8a4203","net","",0,0.9,[0.4789,0.0878,0.4102,0.2481],[0.3921,0.9268],[0.3947,0.4122,0.5211,0.3855],"#87504b","Nunito",0,"#774640",[0.0952,0.2521,0],[0.1619,0.3681,0.1996,0.1733,0.1649,0.063,"#691609","#fbe19f",0.1175,0.4058],["Merriweather",1]],["xinh04","txinh","Dâu tây","Lobster",0,"#c8433a","net","",0,0.78,[0.3942,0.0613,0.4232,0.3563],[0.3363,0.8352],[0.3385,0.4215,0.4922,0.3755],"#654142","Nunito",0,"#594142",[0.0996,0.249,0],[0.1626,0.3675,0.1879,0.1803,0.1728,0.0594,"#750e11","#fbe7db",0.1359,0.3853],["Merriweather",1]],["xinh05","txinh","Bướm hồng","Dancing Script",0,"#6f7a28","mem","",0,0.84,[0.3739,0.0418,0.5265,0.3993],[0.3662,0.9314],[0.3872,0.4525,0.5442,0.3764],"#794846","Nunito",0,"#492f2f",[0.0736,0.2306,0],[0.104,0.3296,0.1303,0.1521,0.1346,0.057,"#810f10","#fbe6e1",0.0819,0.3518],["Merriweather",1]],["xinh06","txinh","Com-pa, thước kẻ","Playfair Display",0,"#f8efd6","toi","",0,0.72,[0.4146,0.0153,0.5255,0.3855],[0.3679,0.969],[0.3681,0.416,0.592,0.3817],"#424554","Nunito",0,"#31374e",[0.0916,0.2099,0],[0.1685,0.3769,0.1589,0.1577,0.1566,0.0553,"#060d37","#f9f0e1",0.1264,0.4058],["Merriweather",1]],["xinh07","txinh","Giấy ô li","Dancing Script",0,"#1d4385","mem","",0,0.84,[0.4047,0.044,0.4256,0.28],[0.3324,0.9116],[0.3442,0.42,0.5558,0.388],"#4e4f66","Nunito",0,"#1c2345",[0.068,0.232,0],[0.1233,0.3442,0.1738,0.154,0.1343,0.064,"#081a59","#f6e8d6",0.086,0.3628],["Merriweather",1]],["xinh08","txinh","Núi thủy mặc","Dancing Script",0,"#33503a","mem","",["luot","#5b7a52"],0.84,[0.3954,0.04,0.4697,0.372],[0.2977,0.907],[0.3,0.424,0.5767,0.38],"#3f3d41","Nunito",0,"#31373e",[0.044,0.168,0],[0.0977,0.3419,0.1145,0.1137,0.1128,0.06,"#264827","#f5eee2",0.0,0.3605],["Merriweather",1]],["xinh09","txinh","Sóng biển","Dancing Script",0,"#134f92","mem","",["luot","#2d63a8"],0.84,[0.3573,0.0077,0.5551,0.4092],[0.3573,1.0],[0.4,0.4363,0.6,0.3629],"#4d577c","Nunito",0,"#2a4474",[0.0888,0.2008,0],[0.0989,0.3124,0.1497,0.149,0.1482,0.0579,"#f9fbfc","#265996",0.0494,0.3393],["Merriweather",1]],["xinh10","txinh","Hoa trắng","Dancing Script",0,"#6b7a36","mem","",["luot","#87954d"],0.84,[0.3753,0.0039,0.5214,0.4093],[0.3371,0.9453],[0.3528,0.4517,0.591,0.3938],"#4a4a4a","Nunito",0,"#16181b",[0.1236,0.2432,0],[0.1124,0.3124,0.191,0.1885,0.186,0.0579,"#121c11","#faf4e6",0.0697,0.3281],["Merriweather",1]],["thu01","tthu","Gấu mật ong","Dancing Script",0,"#9a4a16","mem","",0,0.84,[0.4806,0.1294,0.4192,0.302],[0.4647,0.9598],[0.5148,0.4627,0.4123,0.3765],"#82564e","Nunito",0,"#947265",[0.0378,0.1622,1],[0.5672,0.7631,0.1203,0.1033,0.1121,0.0529,"#681c0b","#fdedc9",0.5399,0.8223],["Merriweather",1]],["thu02","tthu","Mèo nơ hồng","Dancing Script",0,"#cf3f5f","mem","",0,0.84,[0.4139,0.1192,0.4071,0.3115],[0.3848,0.9247],[0.4452,0.4615,0.4765,0.3654],"#6c4c4c","Nunito",0,"#735c5c",[0.0331,0.1592,1],[0.4922,0.6868,0.1121,0.0978,0.1032,0.0558,"#821018","#fce2e5",0.4653,0.7584],["Merriweather",1]],["thu03","tthu","Thỏ oải hương","Dancing Script",0,"#7d4aa6","mem","",0,0.84,[0.4944,0.112,0.3775,0.2896],[0.4719,0.9176],[0.5386,0.4517,0.3783,0.3591],"#755359","Nunito",0,"#856c72",[0.0193,0.1351,1],[0.6045,0.809,0.0945,0.0808,0.0957,0.0541,"#481964","#faf1f6",0.5843,0.8562],["Merriweather",1]],["thu04","tthu","Gấu trúc","Dancing Script",0,"#3e5e29","mem","",["luot","#6f8f4a"],0.84,[0.4885,0.0543,0.4441,0.3953],[0.4685,0.9797],[0.509,0.4651,0.4707,0.3605],"#434143","Nunito",0,"#636260",[0.0155,0.1357,1],[0.5698,0.768,0.0917,0.0797,0.0904,0.0504,"#162711","#c3d595",0.5698,0.768],["Merriweather",1]],["thu05","tthu","Cáo mùa thu","Dancing Script",0,"#a3442b","mem","",0,0.84,[0.4315,0.1158,0.5056,0.332],[0.4045,0.9498],[0.4899,0.4595,0.4427,0.3822],"#634743","Nunito",0,"#7f645d",[0.0309,0.1544,1],[0.4989,0.6921,0.1071,0.0964,0.1046,0.0541,"#2e0a09","#fbe7d5",0.4629,0.7079],["Merriweather",1]],["thu06","tthu","Khủng long xanh","Dancing Script",0,"#4f7d21","mem","",0,0.84,[0.4611,0.1073,0.441,0.3065],[0.4388,0.9547],[0.4766,0.4751,0.4655,0.3716],"#49494b","Nunito",0,"#6c696f",[0.0268,0.1456,1],[0.5367,0.7327,0.0987,0.0925,0.0863,0.0536,"#0c2b0d","#f2f4c9",0.4343,0.8196],["Merriweather",1]],["thu07","tthu","Kỳ lân","Dancing Script",0,"#b065c0","mem","",0,0.84,[0.4804,0.1389,0.4734,0.3174],[0.4804,0.9723],[0.5242,0.4603,0.4203,0.377],"#60474f","Nunito",0,"#755975",[0.0066,0.1323,1],[0.5843,0.7921,0.091,0.0709,0.0851,0.0556,"#65207c","#fbe9f5",0.582,0.8129],["Merriweather",1]],["thu08","tthu","Chim cánh cụt","Dancing Script",0,"#2f5f9a","mem","",0,0.84,[0.3764,0.0595,0.5889,0.4325],[0.3764,0.9654],[0.4434,0.4603,0.4988,0.369],"#404653","Nunito",0,"#646b7a",[0.0119,0.1389,1],[0.5312,0.7275,0.0934,0.0784,0.0874,0.0536,"#0a1c65","#ecf2fa",0.5312,0.7275],["Merriweather",1]],["thu09","tthu","Chuột lang nước","Dancing Script",0,"#a8621c","mem","",0,0.84,[0.4473,0.0906,0.4628,0.366],[0.4298,0.962],[0.5066,0.4717,0.4364,0.3585],"#724b45","Nunito",0,"#836a5f",[0.0151,0.1547,1],[0.5439,0.7412,0.1003,0.0864,0.1019,0.0528,"#4f100a","#fbecce",0.5439,0.7412],["Merriweather",1]],["thu10","tthu","Hươu sao","Dancing Script",0,"#a24e44","mem","",0,0.84,[0.4607,0.1128,0.4126,0.3497],[0.4323,0.9279],[0.4716,0.4624,0.452,0.3609],"#644d4e","Nunito",0,"#715d5c",[0.0301,0.1541,1],[0.548,0.7293,0.1066,0.0942,0.1038,0.0526,"#360f0f","#fcede3",0.5262,0.7642],["Merriweather",1]],["th01","tth","Thiên văn","Playfair Display",1,"vang","toi","",["luot","#d4a85a"],1,[0.3681,0.1565,0.3637,0.2824],[0.3251,0.8581],[0.3304,0.5153,0.5277,0.3359],"#3e3e4e","Be Vietnam Pro",0,"#5b5d6a",[0.0611,0.1527,1],[0.4501,0.6341,0.1089,0.1113,0.1031,0.0458,"#ebdaac","#0a142a",0.4058,0.6785],["Merriweather",1]],["th02","tth","Thư viện cổ","Playfair Display",0,"#f2e5cf","toi","",0,1,[0.3703,0.1489,0.3259,0.2558],[0.3061,0.8241],[0.3193,0.5191,0.4989,0.3244],"#3e3e3f","Be Vietnam Pro",0,"#565553",[0.0573,0.1527,1],[0.4435,0.6275,0.1088,0.1116,0.1029,0.0458,"#dde0d4","#102517",0.4013,0.6696],["Merriweather",1]],["th03","tth","Hóa học","Playfair Display",0,"#43276f","mem","",["luot","#8b6cc0"],1,[0.3903,0.1565,0.4302,0.3168],[0.3647,0.8914],[0.3769,0.542,0.5055,0.3321],"#423d5d","Be Vietnam Pro",0,"#615c8b",[0.0534,0.1527,1],[0.4967,0.6918,0.1082,0.1072,0.1061,0.0496,"#1e134e","#f0eaf8",0.3592,0.7539],["Merriweather",1]],["th04","tth","Hình học","Playfair Display",0,"#1d2b3a","mem","",["luot","#1d2b3a"],1,[0.3742,0.1494,0.412,0.3334],[0.3134,0.8278],[0.3252,0.5517,0.4811,0.3295],"#595e6d","Be Vietnam Pro",0,"#4d5768",[0.0536,0.1533,1],[0.4633,0.6503,0.1081,0.1079,0.1077,0.0498,"#131625","#eeeeef",0.4053,0.8708],["Merriweather",1]],["th05","tth","Số Pi","Be Vietnam Pro",1,"#9ef2f9","phat","",0,1,[0.3773,0.1992,0.4159,0.2461],[0.3591,0.878],[0.3659,0.4727,0.5114,0.3555],"#2f404f","Be Vietnam Pro",0,"#1f2b3d",[0.0547,0.1523,1],[0.4886,0.6773,0.107,0.1102,0.0993,0.0469,"#d2ecee","#042a37",0.4364,0.7318],["Merriweather",1]],["th06","tth","Lập trình","Be Vietnam Pro",1,"#98f0fa","phat","",0,1,[0.3982,0.144,0.4118,0.2529],[0.3756,0.9615],[0.4005,0.4825,0.5475,0.3541],"#3b495e","Be Vietnam Pro",0,"#3c4f64",[0.0467,0.1401,1],[0.4977,0.6833,0.0986,0.0963,0.0939,0.0467,"#e7eef1","#071d36",0.4412,0.7376],["Merriweather",1]],["th07","tth","Toán cổ điển","Playfair Display",0,"#663f1d","mem","",["luot","#7a5530"],1,[0.3502,0.1478,0.4317,0.3257],[0.3282,0.8216],[0.3656,0.5189,0.4449,0.3371],"#463f38","Be Vietnam Pro",0,"#5c564e",[0.053,0.1515,1],[0.4692,0.663,0.1056,0.1088,0.0985,0.0492,"#362114","#f6d8b2",0.348,0.7863],["Merriweather",1]],["th08","tth","Âm nhạc","Playfair Display",1,"#f4e4cd","toi","",0,1,[0.4141,0.1439,0.4692,0.3485],[0.3794,0.9354],[0.3855,0.5189,0.5419,0.3523],"#484854","Be Vietnam Pro",0,"#48545d",[0.0455,0.1402,1],[0.5529,0.7467,0.1002,0.0988,0.0974,0.0473,"#f5f4ec","#2f586d",0.3987,0.7996],["Merriweather",1]],["th09","tth","Bóng rổ","Be Vietnam Pro",1,"#f6e9d8","toi","",["co","#e0600f"],0.9,[0.3551,0.191,0.4858,0.3033],[0.3125,0.8838],[0.3312,0.5094,0.549,0.3221],"#4c4a4e","Be Vietnam Pro",0,"#56575a",[0.0524,0.1423,1],[0.4989,0.6906,0.0996,0.1013,0.0929,0.0449,"#f1f0ed","#1e1e1e",0.4989,0.6906],["Merriweather",1]],["th10","tth","Bóng đá","Playfair Display",1,"#f2e8d2","toi","",["luot","#f2e8d2"],1,[0.3246,0.146,0.4619,0.3072],[0.2527,0.8155],[0.2527,0.5094,0.5512,0.3221],"#454647","Be Vietnam Pro",0,"#717474",[0.0524,0.1423,1],[0.4444,0.6362,0.1012,0.1037,0.0929,0.0487,"#f0f3ea","#173515",0.3856,0.6841],["Merriweather",1]],["vg01","tvg","Máy ảnh phim","Playfair Display",1,"#643842","mem","",0,1,[0.5416,0.1544,0.3932,0.2316],[0.4557,0.9933],[0.4629,0.4479,0.5303,0.3822],"#594a4d","Be Vietnam Pro",0,"#604e51",[0.027,0.1351,1],[0.6315,0.836,0.0874,0.089,0.0804,0.0483,"#42282f","#ead0cd",0.4966,0.9191],["Playfair Display",0]],["vg02","tvg","Hạc giấy","Charm",0,"#45323a","mem","",["luot","#c9616e"],1,[0.3987,0.1395,0.4617,0.2868],[0.3739,0.9234],[0.464,0.469,0.4595,0.3915],"#5a504f","Be Vietnam Pro",0,"#493b3f",[0.0426,0.1628,1],[0.536,0.7568,0.1022,0.1077,0.097,0.0504,"#3a2f35","#f4e7e3",0.536,0.7568],["Playfair Display",0]],["vg03","tvg","Hình khối","Be Vietnam Pro",0,"#1c2d45","mem","",["gach","#ecae48"],1,[0.3843,0.1545,0.4877,0.2895],[0.2861,0.9416],[0.2989,0.4633,0.6404,0.3977],"#55555a","Be Vietnam Pro",0,"#3b3d47",[0.027,0.139,1],[0.5124,0.7258,0.0885,0.0915,0.0811,0.0502,"#171d31","#f7ebe1",0.5124,0.7258],["Playfair Display",0]],["vg04","tvg","Thực vật","Dancing Script",0,"#4a4d25","mem","",0,0.84,[0.3573,0.1429,0.4854,0.2934],[0.3348,0.9146],[0.3775,0.4633,0.5371,0.3938],"#59575a","Be Vietnam Pro",0,"#6f6b65",[0.027,0.1313,1],[0.5281,0.7079,0.0873,0.0865,0.0857,0.0502,"#37372a","#efe4d9",0.5281,0.7079],["Playfair Display",0]],["vg05","tvg","Đá mài","Playfair Display",0,"#8e524c","mem","",0,1,[0.3424,0.1666,0.4527,0.2442],[0.3131,0.8378],[0.3446,0.4651,0.464,0.3915],"#6c5d60","Be Vietnam Pro",0,"#664e51",[0.0426,0.1473,1],[0.4617,0.6419,0.1036,0.102,0.1005,0.0504,"#50282b","#f6e8e1",0.4617,0.6419],["Playfair Display",0]],["vg06","tvg","Thành phố","Playfair Display",0,"#2a3b4f","mem","",0,1,[0.4617,0.1783,0.4437,0.2287],[0.4369,0.9797],[0.5045,0.4496,0.473,0.3876],"#535665","Be Vietnam Pro",0,"#3b4658",[0.062,0.1628,1],[0.5608,0.7432,0.1187,0.1179,0.1171,0.0504,"#1a233b","#e1e1e8",0.4257,0.9887],["Playfair Display",0]],["vg07","tvg","Cờ vua","Playfair Display",1,"vang","toi","",0,1,[0.4978,0.1713,0.3847,0.249],[0.4164,0.9774],[0.4208,0.4514,0.5452,0.3852],"#594e4b","Be Vietnam Pro",0,"#6a605d",[0.0428,0.144,1],[0.5905,0.8009,0.1038,0.0998,0.0957,0.0486,"#d6d0b7","#262421",0.5566,0.9751],["Playfair Display",0]],["vg08","tvg","Trăng tròn","Playfair Display",1,"#f6e6d3","toi","",0,1,[0.2466,0.249,0.4842,0.2529],[0.2247,0.8145],[0.2421,0.5136,0.5566,0.3774],"#4d4e56","Be Vietnam Pro",0,"#3b404a",[0.1634,0.2607,1],[0.405,0.5792,0.2195,0.2185,0.2176,0.0467,"#d8d6d1","#1c3048",0.405,0.5792],["Playfair Display",0]],["vg09","tvg","Cẩm thạch","Playfair Display",1,"#f4e4d0","toi","",0,1,[0.0427,0.1699,0.4427,0.3475],[0.0427,0.9438],[0.4337,0.5212,0.5101,0.3514],"#403f3e","Be Vietnam Pro",0,"#5d5d59",[0.0927,0.2008,1],[0.1775,0.3685,0.1532,0.1498,0.1465,0.0502,"#dfddc9","#0c2a2e",0.0022,0.591],["Playfair Display",0]],["vg10","tvg","Đêm xanh","Playfair Display",0,"#f7e8d7","toi","",["sao","#d9c6ad"],0.78,[0.1213,0.3012,0.3753,0.3436],[0.0876,0.9573],[0.5506,0.1931,0.4067,0.3977],"#c6c7c9","Be Vietnam Pro",0,"#263c5d",[0.1506,0.251,1],[0.218,0.4202,0.2089,0.2082,0.2074,0.0463,"#cdc7c2","#1a263f",0.1034,0.9978],["Playfair Display",0]]];
  NHOM.push(['tkp', 'Tranh: Khám phá'], ['txinh', 'Tranh: Xinh xắn'], ['tthu', 'Tranh: Muôn thú'], ['tth', 'Tranh: Trung học'], ['tvg', 'Tranh: Phong cách']);
  function doSang(h) { var r = hex3(h); return .299 * r[0] + .587 * r[1] + .114 * r[2]; }
  function taoMauAnh(d) {
    var vang = d[5] === 'vang', a = vang ? '#e4b46e' : d[5], ink = d[13], tk;
    if (d[6] === 'bong') tk = { to: 'grad', tren: sang(a, .3), duoi: toi(a, .28), vien: d[7] || toi(a, .45), vd: .05, trong: .075, bong: 1 };
    else if (d[6] === 'net') tk = { to: 'grad', tren: sang(a, .28), duoi: toi(a, .25), vien: '#fff', vd: .1 };
    else if (d[6] === 'toi') tk = { to: 'grad', tren: vang ? '#fcebc9' : sang(a, .45), duoi: vang ? '#b07a35' : toi(a, .14), phat: 'rgba(0,0,0,.55)' };
    else if (d[6] === 'phat') tk = { to: 'grad', tren: '#effeff', duoi: toi(a, .12), phat: 'rgba(34,211,238,.8)' };
    else tk = { to: 'grad', tren: sang(a, .2), duoi: toi(a, .2) };
    var gt = doSang(ink) > 150 ? sang(ink, .25) : toi(ink, .22), ten = doSang(a) <= 165 ? a : doSang(ink) <= 150 ? ink : '#1e3a5f';
    return { id: 'a' + d[0], anh: d[0], nhom: d[1], ten: d[2], fT: d[3], nghieng: d[4], fC: d[14], tk: tk, net: d[8], kc: d[9], anhT: d[10], vung: d[11], mang: d[15], phuY: d[17], chuPhu: d[18], fPhu: d[19],
      m: { a: a, b: toi(a, .3), c: ink, g: gt, k: d[16] }, mTen: { a: ten, b: toi(ten, .25), c: '#334155', g: '#334155', k: '#94a3b8' },
      nhan: { f: 'Merriweather' }, keLien: 1, can: 'giua', phu: 'an', bo: 2.5, tieu: [0, 0, 1, .3], tt: d[12], ve: function () {} };   /* khối thông tin do công cụ vẽ (veTT) như mẫu thường */
  }
  M = M.concat(MAU_ANH.map(taoMauAnh));   /* 50 mẫu tranh xếp sau 30 mẫu vẽ bằng máy */
  var ANH_MAU = {}, henAnh = 0;
  function anhMau(ten, lon) {   /* ảnh nền của mẫu tranh: trả về ảnh đã tải xong, chưa xong thì bắt đầu tải và vẽ lại khi xong */
    var k = ten + (lon ? '' : '-nho'), a = ANH_MAU[k];
    if (!a) { a = ANH_MAU[k] = new Image(); a.decoding = 'async'; a.onload = function () { a.xong = 1; clearTimeout(henAnh); henAnh = setTimeout(veLai, 60); }; a.src = '/tien-ich/assets/nhan-vo-anh/' + k + '.webp?v=' + PHIEN_TRANH; }
    return a.xong ? a : null;
  }
  var DO_CHU = {}, cvDo = null;
  function doChu(ph, it) {   /* chiều cao thật của chữ "Toán" theo phông (tỉ lệ cỡ chữ) và độ lệch tâm so với đường giữa */
    var f = font(ph, 1, 100, it), r = DO_CHU[f]; if (r) return r;
    if (!cvDo) cvDo = document.createElement('canvas').getContext('2d');
    cvDo.font = f; cvDo.textBaseline = 'middle'; var mt = cvDo.measureText('Toán'), a = mt.actualBoundingBoxAscent || 0, d = mt.actualBoundingBoxDescent || 0;
    r = a + d > 20 ? { cao: (a + d) / 100, lech: (d - a) / 200 } : { cao: .8, lech: -.08 };
    if (!document.fonts || document.fonts.check(f)) DO_CHU[f] = r;
    return r;
  }
  var CAO_H = {};
  function caoChuHoa(f) {   /* chiều cao chữ hoa (theo chữ H) trên cỡ 100 của phông, để chữ "NHÃN VỞ" vẽ lại đúng cỡ chữ gốc */
    var r = CAO_H[f]; if (r) return r; if (!cvDo) cvDo = document.createElement('canvas').getContext('2d');
    cvDo.font = f; var mt = cvDo.measureText('H'); r = ((mt.actualBoundingBoxAscent || 70) + (mt.actualBoundingBoxDescent || 0)) / 100;   /* cao mực chữ H, không phụ thuộc textBaseline của canvas đo */
    if (!document.fonts || document.fonts.check(f)) CAO_H[f] = r; return r;
  }
  function veChuPhuAnh(c, T, o, W, H) {   /* chữ trên dải/biển "NHÃN VỞ" của mẫu tranh: theo ô Dòng phụ, đúng chỗ, cỡ, màu, độ cong của chữ gốc */
    var d = T.chuPhu, s = o.coPhu && o.phu ? String(o.phu).trim() : ''; if (!d || !s) return;
    var fp = T.fPhu || ['Merriweather', 1], x0 = d[0] * W, x1 = d[1] * W, xm = (x0 + x1) / 2, ya = d[2] * H, ym = d[3] * H, yb = d[4] * H, cao = d[5] * H, mau = d[6];
    function yc(x) { var u = (x - x0) / Math.max(1e-6, x1 - x0); return ya * (1 - u) * (1 - 2 * u) + ym * 4 * u * (1 - u) + yb * u * (2 * u - 1); }   /* đường giữa chữ qua 3 điểm đo */
    var tl = caoChuHoa(font(fp[0], fp[1], 100)), fs = cao / tl, ch = Array.from(s), rg = x1 - x0;
    c.save(); c.font = font(fp[0], fp[1], fs);
    var mt0 = c.measureText('NHÃN VỞ'), w0 = (mt0.actualBoundingBoxLeft || 0) + (mt0.actualBoundingBoxRight || mt0.width), gian = Math.max(-.04 * fs, Math.min(.45 * fs, (rg - w0) / 6));   /* giãn chữ để bề rộng mực bằng chữ gốc */
    if (gian < .02 * fs) { var kc = Math.max(.88, Math.min(1, (rg * 1.03 - .12 * fs) / Math.max(1, w0))); fs *= kc; gian = .02 * fs; c.font = font(fp[0], fp[1], fs); }   /* phông rộng hơn chữ gốc: thu nhẹ cỡ thay vì ép chữ dính nhau */
    function rong() { var t = 0; ch.forEach(function (k) { t += c.measureText(k).width; }); return t + gian * (ch.length - 1); }
    var tw = rong(), toiDa = rg * 1.12 + fs * .3;
    if (d[9] > d[8]) toiDa = Math.max(rg * 1.02, Math.min(rg * 1.6, 2 * Math.min(xm - d[8] * W, d[9] * W - xm) - cao * .8));   /* chữ dài được dùng hết lòng dải, chừa mép */
    if (tw > toiDa) { gian = Math.min(gian, .08 * fs); tw = rong(); if (tw > toiDa) { var k0 = toiDa / tw; fs *= k0; gian *= k0; c.font = font(fp[0], fp[1], fs); tw = rong(); } }   /* chữ dài: bớt giãn rồi thu nhỏ cho vừa dải */
    var capH = fs * tl; c.fillStyle = mau; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (doSang(mau) > 160) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = fs * .08; c.shadowOffsetY = fs * .05; }   /* chữ sáng trên dải màu: bóng nhẹ như mẫu */
    var x = xm - tw / 2;
    ch.forEach(function (k) {
      var w = c.measureText(k).width, cx = x + w / 2, cy = yc(cx), g = Math.atan((yc(cx + 1) - yc(cx - 1)) / 2);
      c.save(); c.translate(cx, cy); c.rotate(g); c.fillText(k, 0, capH / 2); c.restore(); x += w + gian;
    });
    c.restore();
  }
  function veNetAnh(c, T, o, m, L) {   /* nét trang trí dưới/sau tên môn như tranh gốc: nét lượn, vệt cọ, gạch đậm, đường kẻ có ngôi sao */
    var n = T.net; if (!n || !L.dong.length) return;
    var d = L.dong[L.dong.length - 1], cs = L.cs, x0 = d.x, w = d.w, x1 = x0 + w, y = Math.min(d.y + cs * .38, L.day - cs * .16);
    if (n[0] !== 'co' && y < d.y + cs * .3) return;   /* tên môn đã sát dòng Trường: bỏ nét trang trí, không gạch ngang chữ */
    c.save(); quayTieu(c, L); c.fillStyle = c.strokeStyle = o.mauRieng ? m.a : n[1];
    if (n[0] === 'luot') {
      c.beginPath(); c.moveTo(x0 + w * .04, y + cs * .04); c.quadraticCurveTo(x0 + w * .55, y + cs * .26, x1 + w * .1, y - cs * .1);
      c.quadraticCurveTo(x0 + w * .55, y + cs * .1, x0 + w * .04, y + cs * .04); c.fill();
    } else if (n[0] === 'gach') { rr(c, x0 + w * .06, y - cs * .02, w * .88, cs * .085, cs * .04); c.fill(); }
    else if (n[0] === 'co') {
      c.globalAlpha = .92; c.beginPath(); c.moveTo(x0 - w * .06, d.y + cs * .34); c.lineTo(x0 + w * .02, d.y - cs * .08); c.quadraticCurveTo(x0 + w * .5, d.y - cs * .2, x1 + w * .12, d.y - cs * .16);
      c.lineTo(x1 + w * .02, d.y + cs * .28); c.quadraticCurveTo(x0 + w * .5, d.y + cs * .4, x0 - w * .06, d.y + cs * .34); c.fill();
    } else if (n[0] === 'sao') {
      var yy = y + cs * .1, cx = x0 + w / 2, s = cs * .11; c.lineWidth = Math.max(.08, cs * .018);
      c.beginPath(); c.moveTo(x0 - w * .04, yy); c.lineTo(cx - s * 1.6, yy); c.moveTo(cx + s * 1.6, yy); c.lineTo(x1 + w * .04, yy); c.stroke();
      c.beginPath(); for (var i = 0; i < 8; i++) { var g = i * PI / 4, rr2 = i % 2 ? s * .28 : s; c.lineTo(cx + rr2 * Math.cos(g), yy + rr2 * Math.sin(g)); } c.closePath(); c.fill();
    }
    c.restore();
  }
  function veNhanAnh(c, T, o, X, Y, W, H) {
    var m = bangMau(T, o), r = o.bo >= 0 ? o.bo : T.bo, tf = c.getTransform ? c.getTransform() : null, px = W * (tf ? Math.sqrt(tf.a * tf.a + tf.b * tf.b) : 8);
    var dungMon = T.sk && !o.fT && !o.mauRieng && !o.hoa && chuanMon(o.mon) === chuanMon(T.monGoc), kG = (o.coT || 100) / 100, goc = dungMon && Math.abs(kG - 1) < .001, lopG = dungMon && !goc && T.lopTen, key = T.anh + (goc ? '-g' : '');   /* sticker đúng môn: giữ chữ tên môn vẽ tay gốc; đổi cỡ thì phóng/thu chính lớp chữ vẽ tay */
    var img = px > 380 ? (anhMau(key, 1) || anhMau(key, 0)) : anhMau(key, 0);
    c.save(); c.translate(X, Y); if (!T.sk) rr(c, 0, 0, W, H, r); c.save(); if (!T.sk) c.clip();
    var tl = img ? img.naturalWidth / img.naturalHeight : 90 / 55, tn = W / H, dx = 0, dy = 0, dw = W, dh = H;
    if (T.sk) { var ks = khungSk(T, W, H); dx = ks.x; dy = ks.y; dw = ks.w; dh = ks.h; }   /* sticker cắt bế: đặt vừa khít, giữ nguyên hình */
    else if (Math.abs(tn / tl - 1) > .12) { if (tn > tl) { dh = W / tl; dy = (H - dh) / 2; } else { dw = H * tl; dx = (W - dw) / 2; } }   /* lệch tỉ lệ nhiều: phủ kín, cắt bớt mép */
    if (img) c.drawImage(img, dx, dy, dw, dh); else if (T.sk) { duongBe(c, T, 0, 0, W, H); c.fillStyle = sang(T.m.a, .9); c.fill(); } else { c.fillStyle = sang(T.m.c, .88); c.fillRect(0, 0, W, H); }
    c.translate(dx, dy);
    if (goc) { veTT(c, T, o, m, dw, dh); c.restore(); c.restore(); return; }
    if (lopG) {   /* cỡ tên môn khác 100%: vẽ lớp chữ vẽ tay (đã tách khỏi ảnh) theo cỡ mới, nền dưới đã xóa sạch chữ */
      var li = px > 380 ? (anhMau(T.anh + '-t', 1) || anhMau(T.anh + '-t', 0)) : anhMau(T.anh + '-t', 0), B = T.lopTen, lx = B[0] * dw, ly = B[1] * dh, lw = B[2] * dw, lh = B[3] * dh, cxl = lx + lw / 2, kL = kG, TtG = T;
      if (kL > 1) {   /* to hơn: neo mép trên, ngang không quá mép hình bế, khối thông tin lùi xuống tối đa 30% */
        kL = Math.min(kL, 1.4, 2 * Math.min(cxl - dw * .02, dw * .98 - cxl) / lw, 1 + T.tt[3] * dh * .3 / lh);
        var lui = lh * (kL - 1);
        if (lui > 0) {   /* khối thông tin lùi xuống nhưng dòng cuối không thấp hơn lúc 100% (không đè hình trang trí ở đáy) */
          var hT0 = T.tt[3] * dh, nD = Math.max(1, cacDong(o).length), rh0 = Math.min(hT0 / nD, dh * .15 * (o.gian || 100) / 100), L0 = (hT0 - rh0 * nD) / 2 + rh0 * (nD - .5);   /* L0: tâm dòng cuối lúc 100% */
          TtG = Object.create(T); TtG.tt = [T.tt[0], T.tt[1] + lui / dh, T.tt[2], Math.max(rh0 * nD * .6, (L0 - lui) * nD / (nD - .5)) / dh];
        }
      }
      if (li) c.drawImage(li, cxl - lw * kL / 2, kL > 1 ? ly : ly + lh * (1 - kL) / 2, lw * kL, lh * kL);
      veTT(c, TtG, o, m, dw, dh); c.restore(); c.restore(); return;
    }
    var ph = o.fT || T.fT, d = doChu(ph, T.nghieng), t = T.anhT, cs = t[3] * dh / d.cao * (T.kc || 1), hz = cs / .8;
    var cx = (t[0] + t[2] / 2) * dw, cy = (t[1] + t[3] / 2) * dh, v0 = (T.vung[0] + .015) * dw, v1 = (T.vung[1] - .03) * dw;
    var chongNgang = Math.min(t[0] + t[2], T.tt[0] + T.tt[2]) - Math.max(t[0], T.tt[0]), benCanh0 = t[1] + t[3] > T.tt[1] + .03 && chongNgang < t[2] * .3,   /* tên môn nằm ngang hàng khối thông tin (không chồng theo chiều ngang) */ kh = dh * .025, tren = T.phuY && T.phuY[2] ? T.phuY[1] * dh + kh : kh, duoi = benCanh0 ? dh - kh : T.tt[1] * dh - kh, cao0 = cs * (d.cao + (T.tk.trong ? .14 : .05));
    if (cao0 > duoi - tren) { cs *= (duoi - tren) / cao0; cao0 = duoi - tren; hz = cs / .8; }   /* tên môn nằm gọn giữa dải "NHÃN VỞ" và khối thông tin */
    var s1 = o.mon || 'Nhãn vở', nua1 = Math.max(t[2] * dw * .55, Math.min(cx - v0, v1 - cx)); c.font = font(ph, 1, cs, T.nghieng);   /* đo ở cỡ gốc: nới tên ngắn không phụ thuộc thanh Cỡ tên môn */
    var rw1 = c.measureText(o.hoa ? s1.toUpperCase() : s1).width * 1.08;
    if (rw1 < nua1 * 2 * .62) { var g0 = Math.min(1.22, nua1 * 2 * .7 / rw1, (duoi - tren) / cao0); if (g0 > 1.03) { cs *= g0; cao0 *= g0; hz = cs / .8; } }   /* tên môn ngắn (Toán thay Khoa học tự nhiên…): nới to cho đỡ trống, vẫn gọn giữa dải và khối thông tin */
    var kT = o.coT / 100, Tt = T;
    if (kT > 1.001 && !benCanh0 && cao0 * kT > duoi - tren) {   /* Cỡ tên môn trên 100% mà dải không đủ cao: đẩy khối thông tin lùi xuống tối đa 30% */
      var day1 = Math.min(cao0 * kT - (duoi - tren), T.tt[3] * dh * .3); duoi += day1; Tt = Object.create(T); Tt.tt = [T.tt[0], T.tt[1] + day1 / dh, T.tt[2], T.tt[3] - day1 / dh];
    }
    cy = Math.min(Math.max(cy, tren + cao0 / 2), duoi - cao0 / 2);
    var nua = Math.max(t[2] * dw * .55, Math.min(cx - v0, v1 - cx)), T2 = Object.create(T), s0 = o.mon || 'Nhãn vở', kE = o.coT / 100;
    if (kE < 1) { c.font = font(ph, 1, cs, T.nghieng); var w100 = c.measureText(o.hoa ? s0.toUpperCase() : s0).width * 1.08; kE *= Math.min(1, (v1 - v0) / w100); T2.kTieu = kE; }   /* dưới 100%: thu theo cỡ chữ thật lúc 100% (tên dài đã co cho vừa bề ngang) */
    c.font = font(ph, 1, cs * kE, T.nghieng); var can0 = c.measureText(o.hoa ? s0.toUpperCase() : s0).width * 1.08;
    var benCanh = benCanh0;   /* tên môn nằm cạnh khối thông tin (không ở trên): không nới ô */
    if (can0 > 2 * nua && !benCanh) { var x0z = cx - nua, x1z = cx + nua; if (x0z > v0) x0z = Math.max(v0, cx + nua - can0); if (x1z - x0z < can0) x1z = Math.min(v1, x0z + can0); cx = (x0z + x1z) / 2; nua = (x1z - x0z) / 2; }   /* tên môn dài: nới ô sang phần trống của khung */
    T2.motDong = 0; T2.tieu = [(cx - nua) / dw, (cy - d.lech * cs - .04 * cs - hz / 2) / dh, 2 * nua / dw, hz / dh];
    var L = boTieu(c, T2, o, m, dw, dh);
    for (var lan = 0; lan < 3; lan++) {   /* phần mực thật của chữ (nét lượn, chữ nghiêng nhô khỏi bề rộng) không được tràn mép nhãn hay mép ô */
      c.font = L.font; c.textAlign = 'left'; c.textBaseline = 'middle'; var trai = 1e9, phai = -1e9;
      L.dong.forEach(function (q) { var mt = c.measureText(q.s); trai = Math.min(trai, q.x - (mt.actualBoundingBoxLeft || 0)); phai = Math.max(phai, q.x + (mt.actualBoundingBoxRight || q.w)); });
      var pad = L.cs * (T.tk.trong ? .2 : .06), lo = Math.max(dw * .02, Math.min(v0, (cx - nua))), hi = Math.min(dw * .98, Math.max(v1, cx + nua));
      var tr = lo - (trai - pad), ph2 = (phai + pad) - hi; if (tr <= .3 && ph2 <= .3) break;
      var dich = tr > 0 && ph2 < 0 ? Math.min(tr, -ph2) : ph2 > 0 && tr < 0 ? -Math.min(ph2, -tr) : 0, con = Math.max(tr - dich, ph2 + dich, 0);   /* dời ô sang phía còn chỗ, thiếu nữa thì thu hẹp ô cho chữ co lại */
      var z = T2.tieu.slice(); z[0] += (dich + con) / dw; z[2] = Math.max(z[2] * .3, z[2] - 2 * con / dw); T2.tieu = z; L = boTieu(c, T2, o, m, dw, dh);
    }
    for (var lv = 0; lv < 3; lv++) {   /* phần mực theo chiều dọc (một hoặc hai dòng) nằm gọn giữa dải "NHÃN VỞ" và khối thông tin */
      c.font = L.font; c.textAlign = 'left'; c.textBaseline = 'middle'; var top = 1e9, bot = -1e9;
      L.dong.forEach(function (q) { var mt = c.measureText(q.s); top = Math.min(top, q.y - (mt.actualBoundingBoxAscent || L.cs * .7)); bot = Math.max(bot, q.y + (mt.actualBoundingBoxDescent || L.cs * .2)); });
      var pv = L.cs * (T.tk.trong ? .12 : .04); top -= pv; bot += pv;
      if (top >= tren - .3 && bot <= duoi + .3) break;
      var hI = bot - top, sc = Math.min(1, (duoi - tren) / hI), z = T2.tieu.slice(), by = z[1] * dh, bh = z[3] * dh, off = (top + bot) / 2 - (by + bh / 2);
      var hI2 = hI * sc, cI = Math.min(Math.max((top + bot) / 2, tren + hI2 / 2), duoi - hI2 / 2);
      bh *= sc; by = cI - off * sc - bh / 2; z[1] = by / dh; z[3] = bh / dh; T2.tieu = z; L = boTieu(c, T2, o, m, dw, dh);
    }
    L.day = Tt.tt[1] * dh;
    if (T.mang) {   /* vệt nền mềm che vết xóa chữ cũ */
      var mx = L.cx, my = L.cy, ma = (Math.max.apply(null, L.dong.map(function (q) { return q.w; })) / 2 + L.cs * .25) * T.mang[1], mb = L.cs * .62 * T.mang[1], g = c.createRadialGradient(0, 0, 0, 0, 0, 1), cm = hex3(T.mang[0]).join(',');
      g.addColorStop(0, 'rgba(' + cm + ',.96)'); g.addColorStop(.6, 'rgba(' + cm + ',.85)'); g.addColorStop(1, 'rgba(' + cm + ',0)');
      c.save(); c.translate(mx, my); c.scale(ma, mb); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 2 * PI); c.fill(); c.restore();
    }
    if (T.net && T.net[0] === 'co') veNetAnh(c, T, o, m, L);
    veTieu(c, T2, o, m, L, dw, dh);
    if (T.net && T.net[0] !== 'co') veNetAnh(c, T, o, m, L);
    veChuPhuAnh(c, T, o, dw, dh);
    veTT(c, Tt, o, m, dw, dh);
    c.restore(); c.restore();
  }
  /* ---------- Bộ 50 sticker theo môn (bản 10, 21/12): 5 bộ × 10 môn, cắt bế theo hình sticker. Mỗi sticker có hai ảnh nền:
     "<mã>-g" giữ chữ tên môn gốc (dùng khi tên môn trùng môn của sticker), "<mã>" đã xóa tên môn (công cụ vẽ tên môn khác).
     Khi in nhiều môn, mỗi môn tự lấy sticker đúng môn trong cùng bộ. ---------- */
  var MAU_SK = [["s101",1,"Toán",[0.2618,0.0646,0.4953,0.3584],[0.1222,0.9056],[0.2851,0.4337,0.6041,0.3865],"#191c32","#a2b0cb","#154584",1.8083,[0.005,0.446,0.004,0.497,0.023,0.584,0.026,0.613,0.021,0.643,0.008,0.672,0.005,0.687,0.004,0.753,0.014,0.896,0.022,0.949,0.027,0.968,0.041,0.985,0.091,0.986,0.136,0.98,0.178,0.968,0.24,0.96,0.264,0.946,0.275,0.946,0.293,0.959,0.322,0.957,0.338,0.963,0.361,0.965,0.386,0.959,0.422,0.934,0.436,0.933,0.473,0.962,0.505,0.974,0.528,0.971,0.557,0.951,0.572,0.949,0.615,0.974,0.648,0.98,0.663,0.976,0.688,0.957,0.7,0.954,0.738,0.974,0.766,0.98,0.793,0.992,0.806,0.992,0.92,0.949,0.969,0.926,0.981,0.917,0.991,0.891,0.993,0.859,0.992,0.764,0.996,0.701,0.991,0.66,0.978,0.612,0.978,0.594,0.991,0.543,0.997,0.497,0.994,0.451,0.978,0.387,0.978,0.357,0.99,0.293,0.99,0.245,0.984,0.209,0.963,0.146,0.945,0.117,0.925,0.103,0.896,0.098,0.85,0.118,0.828,0.117,0.805,0.098,0.784,0.054,0.777,0.047,0.729,0.04,0.722,0.046,0.712,0.071,0.702,0.083,0.662,0.083,0.648,0.074,0.625,0.032,0.603,0.018,0.583,0.025,0.554,0.06,0.546,0.066,0.538,0.066,0.532,0.06,0.514,0.023,0.495,0.006,0.488,0.006,0.473,0.017,0.466,0.017,0.454,0.008,0.441,0.008,0.4,0.028,0.382,0.028,0.345,0.018,0.293,0.04,0.254,0.045,0.205,0.087,0.192,0.087,0.174,0.08,0.16,0.081,0.154,0.087,0.139,0.118,0.093,0.173,0.078,0.204,0.068,0.236,0.054,0.322,0.03,0.37],0.877,[0.3172,0.0261,0.4377,0.3804]],["s102",1,"Tiếng Việt",[0.3198,0.1147,0.5068,0.2993],[0.202,0.895],[0.3642,0.4524,0.5271,0.3759],"#17161e","#a9a1b2","#b32354",1.8824,[0.03,0.218,0.03,0.237,0.045,0.273,0.046,0.313,0.042,0.339,0.027,0.383,0.018,0.428,0.017,0.464,0.023,0.507,0.023,0.531,0.015,0.566,0.005,0.595,0.003,0.633,0.019,0.739,0.05,0.911,0.057,0.938,0.071,0.957,0.078,0.96,0.113,0.957,0.17,0.938,0.22,0.951,0.238,0.943,0.265,0.913,0.275,0.909,0.285,0.916,0.301,0.94,0.325,0.963,0.367,0.981,0.394,0.978,0.412,0.967,0.434,0.944,0.448,0.943,0.473,0.965,0.502,0.979,0.527,0.979,0.563,0.965,0.589,0.949,0.627,0.976,0.643,0.983,0.662,0.984,0.687,0.976,0.709,0.96,0.726,0.941,0.738,0.938,0.769,0.962,0.793,0.971,0.818,0.994,0.854,0.984,0.889,0.989,0.9,0.983,0.916,0.962,0.938,0.954,0.951,0.941,0.96,0.919,0.966,0.879,0.981,0.851,0.987,0.831,0.987,0.773,0.995,0.728,0.996,0.708,0.975,0.62,0.986,0.561,0.989,0.521,0.987,0.469,0.977,0.415,0.985,0.358,0.978,0.278,0.97,0.258,0.949,0.243,0.942,0.23,0.924,0.165,0.895,0.111,0.879,0.094,0.866,0.086,0.824,0.081,0.799,0.043,0.785,0.029,0.767,0.021,0.742,0.022,0.726,0.032,0.703,0.057,0.686,0.059,0.677,0.054,0.641,0.021,0.628,0.016,0.604,0.016,0.586,0.024,0.57,0.038,0.535,0.089,0.519,0.092,0.495,0.083,0.476,0.057,0.467,0.057,0.451,0.07,0.444,0.07,0.418,0.037,0.388,0.006,0.375,0.005,0.311,0.019,0.289,0.037,0.262,0.081,0.254,0.089,0.245,0.087,0.231,0.072,0.212,0.06,0.2,0.06,0.185,0.068,0.161,0.091,0.132,0.089,0.126,0.097,0.123,0.108,0.12,0.145,0.112,0.165,0.104,0.172,0.074,0.177,0.058,0.191,0.042,0.199,0.035,0.205],0.891,[0.3024,0.0811,0.5228,0.3625]],["s103",1,"Tiếng Anh",[0.2053,0.0683,0.6776,0.3699],[0.1584,0.9382],[0.3218,0.4553,0.5747,0.3699],"#11111a","#afabc5","#733293",1.7803,[0.007,0.245,0.003,0.282,0.003,0.311,0.017,0.376,0.017,0.389,0.007,0.436,0.005,0.461,0.007,0.489,0.015,0.529,0.015,0.549,0.007,0.594,0.004,0.629,0.007,0.691,0.015,0.733,0.027,0.774,0.07,0.85,0.075,0.908,0.08,0.933,0.087,0.947,0.1,0.959,0.123,0.968,0.15,0.973,0.197,0.965,0.286,0.992,0.306,0.992,0.321,0.985,0.353,0.955,0.364,0.949,0.419,0.953,0.438,0.946,0.465,0.942,0.511,0.971,0.531,0.977,0.555,0.977,0.587,0.968,0.612,0.949,0.626,0.942,0.651,0.947,0.695,0.942,0.746,0.973,0.788,0.986,0.803,0.986,0.835,0.974,0.965,0.911,0.979,0.9,0.986,0.882,0.988,0.846,0.986,0.748,0.988,0.703,0.985,0.647,0.995,0.597,0.997,0.558,0.995,0.536,0.983,0.485,0.983,0.47,0.995,0.411,0.997,0.368,0.994,0.339,0.986,0.302,0.96,0.249,0.957,0.232,0.963,0.17,0.98,0.089,0.98,0.07,0.978,0.061,0.969,0.049,0.951,0.049,0.912,0.067,0.879,0.074,0.851,0.092,0.843,0.092,0.837,0.083,0.826,0.044,0.815,0.026,0.801,0.014,0.782,0.012,0.769,0.018,0.758,0.03,0.73,0.086,0.715,0.089,0.707,0.079,0.698,0.047,0.688,0.027,0.672,0.012,0.655,0.009,0.64,0.017,0.631,0.027,0.615,0.055,0.598,0.102,0.591,0.114,0.583,0.115,0.546,0.096,0.518,0.094,0.509,0.089,0.503,0.079,0.491,0.038,0.481,0.023,0.463,0.012,0.447,0.015,0.422,0.039,0.415,0.041,0.382,0.011,0.37,0.006,0.35,0.006,0.312,0.02,0.266,0.044,0.244,0.046,0.209,0.039,0.18,0.046,0.151,0.073,0.103,0.067,0.085,0.074,0.069,0.091,0.056,0.114,0.04,0.173,0.016,0.215],0.8843,[0.2349,0.0333,0.6102,0.3879]],["s104",1,"Khoa học",[0.2566,0.0654,0.5499,0.3173],[0.0619,0.9329],[0.2265,0.4636,0.5443,0.3728],"#12131a","#9ea2af","#326844",1.8702,[0.987,0.147,0.982,0.131,0.973,0.115,0.946,0.099,0.925,0.064,0.911,0.053,0.886,0.059,0.865,0.054,0.852,0.058,0.843,0.07,0.832,0.107,0.817,0.119,0.805,0.117,0.78,0.103,0.752,0.109,0.712,0.103,0.704,0.098,0.698,0.086,0.689,0.046,0.679,0.026,0.667,0.011,0.656,0.006,0.638,0.01,0.621,0.026,0.614,0.038,0.605,0.074,0.593,0.104,0.584,0.119,0.577,0.119,0.547,0.103,0.529,0.104,0.511,0.115,0.497,0.115,0.476,0.107,0.458,0.107,0.447,0.093,0.44,0.062,0.428,0.037,0.417,0.024,0.405,0.018,0.358,0.022,0.331,0.035,0.287,0.03,0.273,0.04,0.259,0.061,0.248,0.067,0.232,0.059,0.196,0.022,0.18,0.016,0.171,0.022,0.16,0.05,0.147,0.067,0.124,0.07,0.101,0.059,0.092,0.061,0.087,0.066,0.081,0.08,0.083,0.135,0.08,0.147,0.046,0.205,0.033,0.245,0.027,0.296,0.028,0.356,0.026,0.367,0.009,0.396,0.006,0.41,0.007,0.426,0.02,0.466,0.018,0.487,0.005,0.54,0.003,0.593,0.008,0.636,0.021,0.689,0.021,0.705,0.012,0.739,0.008,0.774,0.009,0.803,0.015,0.846,0.021,0.905,0.03,0.926,0.059,0.947,0.104,0.961,0.175,0.992,0.2,0.987,0.244,0.958,0.272,0.963,0.308,0.96,0.351,0.979,0.384,0.979,0.485,0.933,0.524,0.937,0.565,0.96,0.592,0.982,0.606,0.987,0.652,0.978,0.712,0.955,0.728,0.957,0.76,0.97,0.814,0.968,0.848,0.982,0.902,0.978,0.93,0.966,0.938,0.957,0.945,0.941,0.967,0.867,0.991,0.766,0.99,0.747,0.98,0.708,0.981,0.686,0.992,0.644,0.996,0.62,0.996,0.591,0.99,0.554,0.987,0.508,0.981,0.466,0.982,0.445,0.991,0.402,0.993,0.375,0.992,0.336,0.984,0.236,0.984,0.215,0.99,0.173],0.7704,[0.2382,0.0304,0.5844,0.383]],["s105",1,"Hoạt động trải nghiệm",[0.2159,0.0331,0.6589,0.4184],[0.1892,0.872],[0.3524,0.4794,0.5439,0.3827],"#181518","#90898d","#e35825",1.7888,[0.989,0.191,0.981,0.166,0.969,0.144,0.954,0.129,0.935,0.122,0.906,0.126,0.895,0.122,0.89,0.112,0.888,0.08,0.88,0.053,0.871,0.038,0.851,0.026,0.834,0.03,0.81,0.059,0.801,0.059,0.785,0.04,0.777,0.038,0.768,0.046,0.755,0.07,0.746,0.071,0.726,0.056,0.699,0.046,0.688,0.047,0.669,0.058,0.636,0.055,0.627,0.049,0.607,0.02,0.585,0.015,0.572,0.006,0.562,0.006,0.553,0.014,0.536,0.041,0.517,0.053,0.506,0.052,0.487,0.03,0.476,0.03,0.467,0.038,0.447,0.076,0.406,0.094,0.399,0.084,0.398,0.055,0.394,0.04,0.383,0.026,0.353,0.024,0.331,0.046,0.322,0.046,0.308,0.038,0.3,0.04,0.289,0.05,0.275,0.079,0.258,0.084,0.243,0.078,0.236,0.068,0.23,0.032,0.224,0.018,0.219,0.014,0.209,0.014,0.198,0.024,0.178,0.055,0.149,0.058,0.122,0.093,0.113,0.091,0.094,0.073,0.084,0.073,0.075,0.087,0.071,0.117,0.065,0.131,0.058,0.137,0.035,0.144,0.027,0.152,0.019,0.169,0.014,0.187,0.003,0.295,0.003,0.322,0.011,0.372,0.011,0.397,0.004,0.445,0.004,0.471,0.011,0.518,0.011,0.547,0.005,0.591,0.005,0.618,0.014,0.679,0.013,0.719,0.005,0.76,0.003,0.795,0.01,0.863,0.018,0.909,0.024,0.93,0.034,0.948,0.047,0.959,0.068,0.967,0.091,0.965,0.195,0.933,0.233,0.96,0.261,0.97,0.308,0.965,0.332,0.974,0.359,0.976,0.43,0.95,0.452,0.948,0.484,0.956,0.533,0.976,0.558,0.976,0.59,0.964,0.6,0.964,0.639,0.988,0.675,0.992,0.715,0.974,0.743,0.976,0.81,0.957,0.904,0.962,0.93,0.953,0.945,0.938,0.96,0.907,0.967,0.878,0.97,0.844,0.987,0.79,0.992,0.764,0.992,0.722,0.981,0.666,0.981,0.641,0.985,0.603,0.984,0.57,0.975,0.517,0.975,0.494,0.992,0.438,0.997,0.392,0.995,0.362,0.988,0.319,0.988,0.298,0.994,0.24],0.8955,[0.2481,0.0046,0.599,0.4772]],["s106",1,"Ngữ văn",[0.1598,0.0345,0.6205,0.3956],[0.1231,0.9341],[0.2858,0.4616,0.4613,0.3694],"#0d0d10","#88818f","#892b48",1.891,[0.019,0.33,0.016,0.356,0.017,0.393,0.031,0.46,0.031,0.481,0.026,0.527,0.013,0.585,0.014,0.659,0.003,0.72,0.003,0.75,0.011,0.812,0.013,0.861,0.02,0.897,0.034,0.926,0.059,0.95,0.077,0.958,0.102,0.96,0.123,0.968,0.146,0.968,0.173,0.958,0.199,0.957,0.231,0.965,0.254,0.945,0.268,0.928,0.281,0.926,0.324,0.952,0.347,0.96,0.383,0.955,0.42,0.931,0.439,0.934,0.471,0.955,0.496,0.96,0.52,0.953,0.551,0.933,0.564,0.931,0.612,0.957,0.646,0.961,0.7,0.934,0.716,0.933,0.741,0.939,0.771,0.96,0.795,0.965,0.82,0.99,0.837,0.994,0.864,0.987,0.95,0.95,0.986,0.925,0.991,0.917,0.996,0.897,0.994,0.833,0.987,0.753,0.975,0.694,0.967,0.638,0.969,0.619,0.983,0.577,0.99,0.548,0.995,0.5,0.992,0.436,0.979,0.383,0.975,0.348,0.975,0.316,0.981,0.264,0.981,0.237,0.968,0.194,0.963,0.13,0.948,0.058,0.936,0.042,0.926,0.038,0.89,0.04,0.854,0.053,0.825,0.069,0.789,0.078,0.779,0.074,0.76,0.053,0.742,0.038,0.714,0.034,0.666,0.054,0.64,0.053,0.617,0.058,0.589,0.047,0.575,0.048,0.559,0.058,0.54,0.077,0.53,0.077,0.503,0.058,0.486,0.054,0.465,0.062,0.447,0.08,0.436,0.082,0.426,0.072,0.408,0.04,0.392,0.029,0.362,0.03,0.325,0.062,0.301,0.064,0.291,0.059,0.278,0.038,0.267,0.03,0.237,0.03,0.205,0.021,0.186,0.008,0.176,0.006,0.168,0.013,0.147,0.051,0.127,0.062,0.113,0.078,0.092,0.086,0.083,0.099,0.067,0.167,0.059,0.211,0.033,0.276],0.7466,[0.2076,0.0529,0.5898,0.4103]],["s107",1,"Toán",[0.2398,0.0678,0.6985,0.3859],[0.095,0.8933],[0.2551,0.4428,0.5243,0.4053],"#131630","#95a2bc","#163667",1.9215,[0.007,0.393,0.004,0.434,0.005,0.495,0.015,0.567,0.006,0.617,0.002,0.665,0.007,0.739,0.006,0.825,0.013,0.862,0.021,0.881,0.045,0.928,0.054,0.936,0.078,0.938,0.101,0.931,0.142,0.934,0.184,0.963,0.324,0.992,0.354,0.989,0.38,0.968,0.39,0.968,0.444,0.99,0.477,0.989,0.5,0.981,0.525,0.966,0.561,0.933,0.571,0.928,0.606,0.944,0.625,0.947,0.649,0.942,0.686,0.923,0.726,0.954,0.758,0.968,0.921,0.978,0.955,0.968,0.968,0.95,0.971,0.938,0.973,0.909,0.971,0.841,0.961,0.793,0.96,0.764,0.967,0.723,0.97,0.676,0.986,0.628,0.993,0.595,0.996,0.569,0.995,0.524,0.991,0.494,0.973,0.431,0.976,0.361,0.972,0.322,0.962,0.289,0.935,0.24,0.913,0.104,0.908,0.087,0.898,0.075,0.888,0.075,0.849,0.095,0.814,0.117,0.784,0.143,0.76,0.149,0.741,0.16,0.722,0.16,0.706,0.147,0.691,0.115,0.686,0.111,0.62,0.095,0.59,0.062,0.578,0.056,0.545,0.058,0.536,0.064,0.525,0.082,0.518,0.085,0.501,0.05,0.469,0.014,0.452,0.006,0.432,0.006,0.413,0.013,0.367,0.04,0.319,0.08,0.276,0.13,0.267,0.127,0.204,0.077,0.178,0.075,0.158,0.088,0.138,0.114,0.119,0.13,0.103,0.159,0.079,0.175,0.065,0.197,0.048,0.212,0.043,0.224,0.037,0.252,0.033,0.32,0.015,0.364],0.779,[0.2627,0.0176,0.4704,0.4792]],["s108",1,"Khoa học tự nhiên",[0.2532,0.0604,0.4808,0.3929],[0.0755,0.9029],[0.2367,0.4682,0.5157,0.3807],"#171d21","#a5b0aa","#235934",2.0394,[0.005,0.312,0.002,0.349,0.009,0.409,0.007,0.488,0.017,0.548,0.019,0.572,0.015,0.606,0.006,0.647,0.003,0.687,0.008,0.733,0.027,0.805,0.031,0.863,0.04,0.896,0.06,0.925,0.076,0.933,0.102,0.937,0.133,0.959,0.166,0.964,0.21,0.952,0.227,0.952,0.25,0.962,0.268,0.962,0.285,0.956,0.307,0.94,0.321,0.938,0.352,0.947,0.404,0.974,0.43,0.98,0.457,0.971,0.486,0.952,0.512,0.928,0.522,0.928,0.564,0.961,0.645,0.993,0.674,0.986,0.689,0.99,0.711,0.986,0.728,0.971,0.744,0.945,0.756,0.937,0.793,0.942,0.845,0.978,0.87,0.978,0.935,0.935,0.948,0.921,0.96,0.899,0.966,0.877,0.968,0.855,0.969,0.796,0.986,0.738,0.992,0.699,0.993,0.675,0.989,0.61,0.995,0.57,0.996,0.522,0.992,0.49,0.979,0.437,0.98,0.416,0.99,0.361,0.99,0.324,0.986,0.294,0.976,0.255,0.952,0.206,0.938,0.164,0.927,0.111,0.917,0.08,0.898,0.051,0.869,0.036,0.849,0.031,0.83,0.032,0.795,0.051,0.753,0.063,0.733,0.084,0.714,0.125,0.704,0.134,0.69,0.123,0.664,0.091,0.648,0.082,0.599,0.072,0.588,0.063,0.563,0.032,0.554,0.032,0.546,0.039,0.537,0.055,0.525,0.098,0.518,0.111,0.505,0.116,0.472,0.087,0.423,0.074,0.415,0.06,0.402,0.027,0.386,0.01,0.31,0.024,0.296,0.017,0.269,0.015,0.254,0.007,0.238,0.005,0.211,0.017,0.188,0.039,0.18,0.039,0.162,0.017,0.152,0.015,0.137,0.029,0.124,0.055,0.109,0.096,0.103,0.101,0.077,0.096,0.065,0.106,0.052,0.135,0.044,0.168,0.034,0.231,0.013,0.281],0.7406,[0.2343,0.0308,0.5172,0.4829]],["s109",1,"Lịch sử và Địa lí",[0.2389,0.0384,0.6903,0.2928],[0.1475,0.9282],[0.307,0.41,0.4899,0.4195],"#1e1c1e","#a3918e","#8b2825",1.9836,[0.958,0.081,0.952,0.066,0.918,0.041,0.898,0.018,0.877,0.005,0.863,0.015,0.845,0.061,0.836,0.071,0.819,0.061,0.806,0.039,0.795,0.03,0.785,0.028,0.773,0.035,0.763,0.035,0.747,0.023,0.731,0.02,0.706,0.03,0.687,0.028,0.669,0.043,0.645,0.046,0.634,0.056,0.62,0.079,0.613,0.084,0.56,0.048,0.549,0.049,0.52,0.072,0.488,0.077,0.456,0.048,0.435,0.023,0.42,0.028,0.4,0.071,0.389,0.072,0.373,0.059,0.356,0.03,0.34,0.015,0.325,0.015,0.311,0.023,0.301,0.036,0.287,0.064,0.278,0.067,0.267,0.053,0.257,0.021,0.243,0.01,0.203,0.026,0.174,0.023,0.139,0.026,0.124,0.035,0.09,0.063,0.071,0.082,0.046,0.124,0.025,0.145,0.016,0.173,0.017,0.252,0.028,0.385,0.024,0.41,0.011,0.448,0.005,0.491,0.006,0.537,0.012,0.577,0.007,0.649,0.009,0.679,0.017,0.715,0.017,0.73,0.007,0.776,0.003,0.81,0.003,0.853,0.008,0.896,0.015,0.921,0.027,0.946,0.044,0.965,0.058,0.974,0.088,0.974,0.11,0.961,0.131,0.939,0.151,0.937,0.184,0.947,0.239,0.987,0.257,0.993,0.273,0.992,0.344,0.967,0.38,0.946,0.449,0.944,0.475,0.919,0.485,0.919,0.527,0.942,0.558,0.944,0.6,0.964,0.629,0.961,0.669,0.939,0.693,0.939,0.738,0.957,0.755,0.956,0.786,0.944,0.806,0.944,0.905,0.975,0.917,0.975,0.934,0.967,0.948,0.952,0.957,0.934,0.966,0.903,0.97,0.873,0.974,0.794,0.996,0.603,0.994,0.567,0.977,0.516,0.966,0.458,0.964,0.384,0.973,0.334,0.973,0.318,0.971,0.308,0.957,0.283,0.953,0.264,0.954,0.198,0.95,0.168,0.95,0.147,0.958,0.102],0.7907,[0.245,0.0132,0.701,0.3526]],["s110",1,"Tiếng Anh",[0.2331,0.0676,0.5398,0.3401],[0.1207,0.9035],[0.2808,0.419,0.5087,0.3794],"#14131b","#9889ab","#7a3692",2.0357,[0.022,0.243,0.021,0.27,0.025,0.306,0.024,0.331,0.003,0.416,0.003,0.443,0.018,0.572,0.025,0.686,0.024,0.725,0.015,0.779,0.015,0.817,0.022,0.857,0.031,0.88,0.045,0.905,0.061,0.92,0.084,0.929,0.118,0.929,0.143,0.954,0.158,0.961,0.183,0.958,0.209,0.939,0.221,0.937,0.241,0.947,0.276,0.952,0.387,0.981,0.404,0.981,0.42,0.973,0.44,0.954,0.465,0.949,0.494,0.932,0.584,0.93,0.628,0.937,0.653,0.929,0.684,0.9,0.699,0.896,0.713,0.908,0.726,0.939,0.731,0.944,0.74,0.944,0.755,0.92,0.764,0.919,0.789,0.958,0.802,0.968,0.823,0.971,0.84,0.963,0.851,0.963,0.877,0.986,0.904,0.993,0.927,0.98,0.943,0.952,0.978,0.808,0.982,0.747,0.979,0.72,0.972,0.684,0.971,0.664,0.984,0.592,0.985,0.555,0.981,0.499,0.995,0.375,0.996,0.323,0.993,0.307,0.977,0.263,0.965,0.214,0.938,0.16,0.92,0.07,0.906,0.047,0.89,0.046,0.869,0.063,0.836,0.073,0.811,0.059,0.784,0.058,0.756,0.014,0.746,0.007,0.731,0.007,0.712,0.024,0.686,0.08,0.667,0.088,0.661,0.083,0.65,0.051,0.641,0.037,0.612,0.039,0.593,0.031,0.579,0.047,0.561,0.104,0.551,0.119,0.543,0.119,0.525,0.105,0.51,0.1,0.475,0.104,0.468,0.09,0.46,0.051,0.452,0.037,0.444,0.036,0.421,0.047,0.393,0.047,0.384,0.042,0.367,0.019,0.353,0.007,0.34,0.007,0.254,0.039,0.216,0.046,0.199,0.063,0.181,0.098,0.172,0.107,0.16,0.105,0.136,0.066,0.116,0.056,0.099,0.07,0.08,0.115,0.062,0.139,0.053,0.158,0.039,0.2,0.026,0.228],0.789,[0.2143,0.0306,0.5746,0.4092]],["s201",2,"Ngữ văn",[0.3809,0.0877,0.5079,0.3958],[0.197,0.8376],[0.3617,0.5044,0.5365,0.3981],"#131112","#b69295","#941410",1.819,[0.015,0.281,0.015,0.303,0.027,0.329,0.028,0.342,0.009,0.377,0.004,0.402,0.003,0.725,0.006,0.816,0.015,0.856,0.039,0.905,0.064,0.972,0.078,0.991,0.095,0.991,0.177,0.947,0.214,0.947,0.275,0.977,0.299,0.975,0.335,0.956,0.36,0.927,0.39,0.925,0.438,0.903,0.449,0.905,0.468,0.92,0.491,0.92,0.507,0.939,0.516,0.945,0.6,0.925,0.679,0.925,0.725,0.941,0.736,0.941,0.763,0.922,0.774,0.92,0.779,0.928,0.783,0.958,0.79,0.969,0.8,0.97,0.822,0.959,0.83,0.966,0.842,0.986,0.854,0.989,0.863,0.978,0.87,0.941,0.877,0.924,0.92,0.908,0.949,0.875,0.966,0.839,0.978,0.791,0.982,0.743,0.978,0.671,0.994,0.629,0.996,0.572,0.991,0.54,0.978,0.494,0.975,0.452,0.961,0.418,0.964,0.388,0.963,0.37,0.957,0.357,0.948,0.348,0.943,0.335,0.943,0.32,0.953,0.276,0.953,0.248,0.95,0.232,0.939,0.207,0.93,0.198,0.922,0.195,0.899,0.198,0.89,0.193,0.883,0.179,0.876,0.15,0.864,0.134,0.847,0.133,0.828,0.137,0.805,0.128,0.8,0.117,0.799,0.081,0.789,0.065,0.744,0.061,0.736,0.069,0.72,0.103,0.712,0.103,0.701,0.095,0.69,0.095,0.665,0.123,0.639,0.131,0.63,0.119,0.62,0.089,0.59,0.064,0.548,0.064,0.535,0.07,0.526,0.081,0.511,0.12,0.502,0.134,0.49,0.139,0.446,0.142,0.44,0.13,0.44,0.089,0.434,0.059,0.425,0.041,0.414,0.031,0.401,0.031,0.395,0.036,0.368,0.069,0.36,0.067,0.346,0.041,0.335,0.028,0.323,0.022,0.304,0.022,0.275,0.034,0.244,0.058,0.22,0.05,0.195,0.07,0.185,0.07,0.165,0.039,0.145,0.02,0.113,0.008,0.093,0.006,0.082,0.014,0.077,0.034,0.081,0.05,0.1,0.081,0.104,0.095,0.105,0.114,0.102,0.131,0.093,0.147,0.076,0.162,0.039,0.215,0.024,0.248],0.8199,[0.2075,0.0203,0.6973,0.4899]],["s202",2,"Lịch sử",[0.2933,0.06,0.5371,0.4672],[0.0112,0.881],[0.1754,0.5237,0.5165,0.3549],"#0f1011","#a29c9c","#b84706",1.9212,[0.018,0.269,0.015,0.399,0.019,0.417,0.029,0.442,0.031,0.457,0.026,0.473,0.015,0.498,0.012,0.511,0.01,0.535,0.013,0.555,0.029,0.59,0.033,0.613,0.03,0.629,0.009,0.677,0.003,0.706,0.003,0.744,0.013,0.783,0.037,0.826,0.044,0.882,0.052,0.91,0.068,0.936,0.085,0.949,0.102,0.956,0.121,0.956,0.169,0.934,0.183,0.944,0.209,0.974,0.226,0.984,0.25,0.99,0.297,0.985,0.333,0.972,0.362,0.956,0.375,0.957,0.395,0.987,0.414,0.99,0.427,0.984,0.458,0.957,0.477,0.952,0.499,0.959,0.547,0.987,0.567,0.992,0.598,0.992,0.646,0.982,0.687,0.98,0.703,0.974,0.749,0.943,0.778,0.939,0.812,0.952,0.855,0.982,0.875,0.984,0.891,0.974,0.917,0.934,0.944,0.923,0.95,0.913,0.958,0.87,0.967,0.859,0.983,0.849,0.991,0.831,0.991,0.811,0.986,0.782,0.986,0.762,0.996,0.713,0.995,0.677,0.991,0.657,0.985,0.645,0.978,0.64,0.963,0.64,0.958,0.629,0.961,0.604,0.971,0.562,0.968,0.532,0.96,0.499,0.959,0.47,0.963,0.427,0.97,0.388,0.974,0.325,0.987,0.251,0.987,0.233,0.98,0.21,0.961,0.171,0.894,0.103,0.884,0.09,0.874,0.069,0.865,0.061,0.852,0.064,0.835,0.1,0.831,0.103,0.823,0.1,0.802,0.067,0.78,0.066,0.743,0.099,0.72,0.112,0.697,0.138,0.676,0.151,0.634,0.192,0.622,0.191,0.605,0.177,0.598,0.163,0.6,0.11,0.596,0.087,0.585,0.071,0.567,0.069,0.55,0.082,0.542,0.095,0.536,0.131,0.53,0.143,0.512,0.156,0.499,0.179,0.489,0.184,0.483,0.179,0.477,0.164,0.478,0.102,0.472,0.069,0.463,0.049,0.45,0.035,0.431,0.031,0.418,0.038,0.38,0.085,0.358,0.1,0.349,0.102,0.344,0.099,0.328,0.062,0.304,0.051,0.285,0.03,0.254,0.012,0.214,0.007,0.203,0.016,0.174,0.059,0.147,0.074,0.125,0.118,0.07,0.163,0.063,0.174,0.054,0.209,0.044,0.223,0.028,0.238,0.021,0.253],0.6915,[0.2718,0.0296,0.5786,0.5369]],["s203",2,"Địa lí",[0.3315,0.0806,0.5937,0.3908],[0.2383,0.7899],[0.4012,0.5277,0.5051,0.382],"#10131e","#93a3a5","#045c36",1.8685,[0.027,0.231,0.02,0.28,0.02,0.349,0.025,0.404,0.036,0.461,0.037,0.48,0.034,0.498,0.027,0.51,0.011,0.523,0.003,0.544,0.007,0.62,0.021,0.685,0.019,0.754,0.023,0.781,0.034,0.818,0.069,0.889,0.083,0.946,0.094,0.962,0.107,0.962,0.153,0.935,0.17,0.935,0.211,0.96,0.251,0.965,0.288,0.989,0.319,0.992,0.369,0.968,0.405,0.971,0.421,0.967,0.454,0.941,0.472,0.933,0.5,0.938,0.546,0.97,0.575,0.971,0.595,0.962,0.629,0.932,0.647,0.929,0.663,0.938,0.703,0.935,0.747,0.96,0.78,0.971,0.815,0.975,0.853,0.965,0.885,0.948,0.911,0.924,0.927,0.903,0.942,0.878,0.957,0.84,0.968,0.802,0.975,0.764,0.981,0.699,0.98,0.621,0.993,0.542,0.996,0.479,0.991,0.436,0.983,0.409,0.946,0.341,0.947,0.322,0.973,0.234,0.976,0.211,0.975,0.192,0.97,0.168,0.962,0.154,0.95,0.143,0.933,0.141,0.919,0.152,0.909,0.174,0.903,0.223,0.897,0.233,0.889,0.228,0.867,0.201,0.849,0.193,0.827,0.196,0.808,0.212,0.798,0.215,0.793,0.209,0.791,0.196,0.809,0.138,0.808,0.112,0.796,0.097,0.768,0.092,0.756,0.07,0.746,0.06,0.731,0.06,0.707,0.084,0.694,0.087,0.679,0.079,0.661,0.059,0.649,0.055,0.6,0.095,0.578,0.124,0.567,0.125,0.546,0.112,0.516,0.12,0.509,0.114,0.488,0.078,0.472,0.06,0.445,0.043,0.417,0.036,0.389,0.044,0.353,0.075,0.339,0.092,0.317,0.138,0.31,0.141,0.301,0.128,0.28,0.081,0.242,0.016,0.221,0.008,0.177,0.006,0.155,0.013,0.134,0.03,0.111,0.063,0.073,0.108,0.048,0.157],0.8991,[0.3087,0.0365,0.5021,0.4723]],["s204",2,"Giáo dục công dân",[0.3245,0.0431,0.5706,0.4806],[0.2166,0.9248],[0.3802,0.531,0.5167,0.382],"#101122","#9696a3","#6d165e",1.9309,[0.028,0.189,0.024,0.245,0.018,0.283,0.022,0.342,0.014,0.388,0.017,0.408,0.026,0.434,0.038,0.459,0.04,0.469,0.034,0.485,0.021,0.5,0.014,0.515,0.008,0.531,0.003,0.564,0.003,0.617,0.011,0.689,0.011,0.707,0.004,0.761,0.006,0.826,0.011,0.85,0.025,0.875,0.065,0.908,0.099,0.906,0.132,0.952,0.158,0.977,0.176,0.984,0.204,0.98,0.219,0.972,0.235,0.956,0.264,0.909,0.271,0.905,0.29,0.916,0.297,0.916,0.324,0.901,0.347,0.898,0.367,0.905,0.383,0.916,0.437,0.974,0.458,0.992,0.474,0.99,0.537,0.949,0.578,0.937,0.625,0.937,0.649,0.942,0.751,0.984,0.771,0.987,0.81,0.984,0.83,0.977,0.865,0.957,0.879,0.941,0.896,0.913,0.945,0.868,0.974,0.822,0.987,0.788,0.994,0.755,0.995,0.707,0.983,0.66,0.992,0.561,0.992,0.521,0.988,0.477,0.984,0.454,0.974,0.421,0.959,0.393,0.945,0.377,0.939,0.359,0.941,0.344,0.954,0.312,0.957,0.296,0.958,0.273,0.956,0.24,0.962,0.207,0.966,0.171,0.965,0.148,0.961,0.127,0.948,0.09,0.939,0.079,0.932,0.077,0.924,0.082,0.904,0.123,0.895,0.132,0.889,0.132,0.87,0.115,0.859,0.113,0.832,0.13,0.815,0.127,0.8,0.135,0.791,0.135,0.773,0.102,0.764,0.092,0.687,0.084,0.68,0.074,0.671,0.039,0.66,0.026,0.64,0.03,0.619,0.062,0.606,0.074,0.577,0.085,0.551,0.087,0.54,0.081,0.528,0.053,0.52,0.044,0.51,0.044,0.495,0.059,0.485,0.061,0.468,0.044,0.445,0.033,0.424,0.011,0.395,0.005,0.371,0.011,0.353,0.025,0.336,0.041,0.312,0.076,0.289,0.095,0.273,0.128,0.263,0.137,0.25,0.137,0.223,0.12,0.175,0.041,0.166,0.036,0.124,0.036,0.117,0.039,0.091,0.067,0.067,0.084,0.059,0.1,0.047,0.145,0.032,0.174],0.8893,[0.2836,0.0049,0.6252,0.5773]],["s205",2,"Âm nhạc",[0.2644,0.0457,0.6106,0.4192],[0.2071,0.7038],[0.3707,0.4757,0.5139,0.3768],"#0f0f25","#8b8c9e","#5e186a",1.8695,[0.012,0.323,0.003,0.408,0.004,0.489,0.016,0.578,0.016,0.607,0.012,0.645,0.015,0.731,0.009,0.768,0.009,0.809,0.016,0.844,0.033,0.884,0.053,0.909,0.086,0.935,0.164,0.957,0.209,0.992,0.225,0.989,0.288,0.949,0.337,0.936,0.389,0.941,0.47,0.971,0.527,0.979,0.582,0.96,0.601,0.944,0.626,0.909,0.642,0.901,0.658,0.9,0.685,0.909,0.77,0.965,0.796,0.973,0.823,0.973,0.869,0.963,0.934,0.933,0.948,0.916,0.963,0.888,0.978,0.831,0.98,0.782,0.978,0.755,0.972,0.726,0.971,0.702,0.992,0.597,0.996,0.546,0.996,0.513,0.988,0.444,0.963,0.358,0.96,0.312,0.96,0.264,0.954,0.236,0.944,0.218,0.93,0.21,0.918,0.212,0.902,0.221,0.894,0.218,0.888,0.204,0.881,0.169,0.872,0.154,0.86,0.145,0.842,0.143,0.816,0.15,0.774,0.129,0.757,0.129,0.736,0.138,0.727,0.137,0.72,0.123,0.722,0.084,0.721,0.056,0.715,0.038,0.705,0.027,0.689,0.026,0.681,0.03,0.66,0.06,0.637,0.073,0.604,0.113,0.566,0.135,0.543,0.159,0.532,0.158,0.513,0.143,0.494,0.14,0.475,0.148,0.454,0.167,0.445,0.167,0.438,0.158,0.437,0.145,0.45,0.112,0.45,0.092,0.438,0.043,0.425,0.022,0.406,0.024,0.374,0.073,0.348,0.091,0.308,0.137,0.292,0.147,0.284,0.14,0.279,0.126,0.28,0.065,0.275,0.03,0.268,0.014,0.261,0.006,0.248,0.006,0.24,0.013,0.231,0.029,0.215,0.088,0.208,0.1,0.188,0.112,0.123,0.126,0.095,0.145,0.065,0.178,0.038,0.228,0.019,0.288],0.8842,[0.2419,0.0191,0.6533,0.4841]],["s206",2,"Mĩ thuật",[0.2302,0.0729,0.5975,0.3742],[0.1204,0.9265],[0.2842,0.476,0.443,0.357],"#16151a","#908e96","#c72a42",1.9501,[0.013,0.153,0.012,0.176,0.021,0.195,0.029,0.201,0.032,0.215,0.014,0.27,0.009,0.316,0.009,0.343,0.019,0.373,0.021,0.393,0.016,0.433,0.017,0.501,0.012,0.551,0.019,0.617,0.019,0.644,0.006,0.797,0.003,0.895,0.006,0.91,0.011,0.92,0.043,0.933,0.073,0.963,0.093,0.965,0.117,0.958,0.142,0.99,0.175,0.99,0.24,0.945,0.273,0.948,0.285,0.943,0.323,0.907,0.339,0.899,0.349,0.902,0.367,0.937,0.382,0.948,0.406,0.952,0.433,0.945,0.457,0.955,0.471,0.955,0.49,0.947,0.535,0.907,0.561,0.9,0.632,0.932,0.667,0.932,0.73,0.953,0.76,0.957,0.791,0.972,0.812,0.972,0.894,0.938,0.92,0.924,0.928,0.912,0.938,0.877,0.971,0.824,0.98,0.797,0.992,0.749,0.996,0.704,0.994,0.624,0.985,0.571,0.968,0.511,0.968,0.464,0.964,0.431,0.948,0.378,0.949,0.353,0.971,0.24,0.986,0.181,0.99,0.112,0.984,0.091,0.979,0.087,0.971,0.087,0.961,0.097,0.944,0.123,0.936,0.127,0.926,0.12,0.918,0.102,0.91,0.042,0.908,0.032,0.9,0.02,0.892,0.02,0.887,0.025,0.865,0.085,0.858,0.1,0.845,0.113,0.835,0.115,0.829,0.11,0.821,0.093,0.816,0.068,0.811,0.057,0.803,0.048,0.792,0.047,0.783,0.053,0.764,0.091,0.755,0.091,0.731,0.076,0.707,0.082,0.667,0.113,0.644,0.127,0.615,0.16,0.607,0.163,0.603,0.161,0.598,0.15,0.596,0.083,0.59,0.065,0.581,0.057,0.567,0.058,0.55,0.083,0.541,0.09,0.521,0.082,0.508,0.082,0.482,0.112,0.47,0.115,0.425,0.102,0.414,0.087,0.397,0.045,0.386,0.035,0.371,0.035,0.346,0.055,0.335,0.06,0.289,0.037,0.262,0.01,0.236,0.005,0.207,0.015,0.172,0.045,0.164,0.045,0.154,0.038,0.137,0.042,0.12,0.062,0.102,0.1,0.096,0.107,0.085,0.107,0.072,0.098,0.056,0.098,0.042,0.105,0.026,0.123],0.727,[0.2125,0.0449,0.6297,0.4293]],["s207",2,"Giáo dục thể chất",[0.2685,0.0366,0.7063,0.4771],[0.2366,0.7242],[0.4003,0.5138,0.4407,0.3951],"#0f0f14","#bbb99c","#f16811",1.8502,[0.985,0.197,0.974,0.162,0.961,0.139,0.947,0.123,0.92,0.102,0.875,0.088,0.846,0.09,0.807,0.102,0.781,0.122,0.756,0.161,0.748,0.166,0.74,0.151,0.742,0.091,0.732,0.071,0.716,0.06,0.656,0.043,0.646,0.033,0.636,0.014,0.624,0.006,0.605,0.009,0.584,0.039,0.561,0.06,0.552,0.06,0.529,0.046,0.506,0.043,0.49,0.022,0.481,0.016,0.471,0.017,0.454,0.028,0.395,0.014,0.367,0.016,0.352,0.022,0.339,0.033,0.31,0.082,0.292,0.076,0.282,0.079,0.274,0.093,0.268,0.114,0.258,0.128,0.246,0.126,0.214,0.106,0.19,0.099,0.152,0.101,0.106,0.122,0.066,0.159,0.045,0.202,0.04,0.222,0.039,0.267,0.021,0.315,0.007,0.377,0.007,0.396,0.009,0.407,0.026,0.434,0.027,0.442,0.026,0.457,0.009,0.527,0.003,0.588,0.006,0.648,0.02,0.721,0.016,0.79,0.018,0.825,0.025,0.847,0.043,0.88,0.062,0.905,0.079,0.921,0.111,0.938,0.157,0.946,0.194,0.975,0.232,0.987,0.258,0.987,0.281,0.981,0.317,0.961,0.331,0.961,0.365,0.973,0.408,0.97,0.498,0.923,0.515,0.923,0.532,0.935,0.552,0.942,0.574,0.973,0.599,0.983,0.633,0.981,0.678,0.956,0.689,0.957,0.703,0.975,0.714,0.981,0.743,0.979,0.777,0.959,0.788,0.959,0.817,0.987,0.838,0.992,0.891,0.943,0.914,0.943,0.942,0.964,0.962,0.961,0.98,0.938,0.988,0.912,0.991,0.894,0.99,0.852,0.979,0.804,0.978,0.779,0.993,0.702,0.996,0.667,0.995,0.626,0.988,0.579,0.98,0.549,0.956,0.486,0.959,0.443,0.975,0.399,0.986,0.344,0.986,0.323,0.981,0.293,0.987,0.237],0.8346,[0.3171,0.0047,0.6138,0.511]],["s208",2,"Trải nghiệm, hướng nghiệp",[0.2018,0.0446,0.6311,0.5685],[0.1488,0.857],[0.3112,0.5177,0.4844,0.3869],"#111326","#afc087","#0a525d",1.9766,[0.956,0.196,0.952,0.182,0.94,0.164,0.9,0.12,0.875,0.102,0.848,0.099,0.842,0.087,0.839,0.058,0.833,0.044,0.828,0.04,0.805,0.044,0.788,0.022,0.776,0.027,0.761,0.058,0.739,0.074,0.695,0.05,0.674,0.044,0.654,0.022,0.645,0.017,0.587,0.02,0.563,0.007,0.535,0.012,0.476,0.052,0.458,0.058,0.437,0.057,0.42,0.038,0.411,0.035,0.392,0.04,0.364,0.04,0.338,0.057,0.313,0.033,0.287,0.017,0.267,0.015,0.249,0.023,0.212,0.065,0.189,0.107,0.183,0.107,0.173,0.099,0.163,0.099,0.15,0.112,0.128,0.124,0.123,0.134,0.098,0.232,0.09,0.246,0.061,0.269,0.045,0.288,0.033,0.311,0.02,0.348,0.007,0.408,0.003,0.437,0.004,0.468,0.016,0.574,0.015,0.599,0.008,0.62,0.004,0.641,0.006,0.719,0.014,0.764,0.014,0.776,0.003,0.811,0.005,0.831,0.024,0.878,0.049,0.911,0.055,0.937,0.064,0.95,0.08,0.956,0.101,0.956,0.124,0.945,0.133,0.945,0.145,0.951,0.174,0.982,0.196,0.992,0.22,0.992,0.261,0.972,0.285,0.967,0.344,0.928,0.362,0.921,0.394,0.926,0.457,0.97,0.502,0.985,0.542,0.98,0.587,0.955,0.602,0.958,0.635,0.98,0.666,0.982,0.685,0.972,0.717,0.94,0.735,0.931,0.757,0.935,0.801,0.958,0.844,0.97,0.869,0.97,0.907,0.96,0.926,0.95,0.948,0.926,0.963,0.89,0.97,0.853,0.969,0.796,0.989,0.751,0.996,0.712,0.996,0.686,0.99,0.657,0.987,0.592,0.977,0.572,0.963,0.562,0.959,0.554,0.955,0.532,0.957,0.493,0.976,0.42,0.971,0.391,0.952,0.345,0.947,0.323,0.947,0.306,0.954,0.261,0.957,0.221],0.791,[0.2081,0.0268,0.5905,0.4264]],["s209",2,"Giáo dục địa phương",[0.3818,0.0328,0.4972,0.4539],[0.2191,0.9057],[0.3818,0.508,0.4501,0.3387],"#161517","#b7b8ba","#a62712",1.882,[0.984,0.131,0.981,0.121,0.974,0.112,0.951,0.11,0.939,0.101,0.924,0.073,0.914,0.064,0.906,0.065,0.888,0.083,0.88,0.081,0.861,0.067,0.849,0.067,0.84,0.08,0.836,0.105,0.83,0.118,0.791,0.116,0.767,0.081,0.702,0.061,0.694,0.048,0.688,0.024,0.682,0.013,0.673,0.006,0.664,0.006,0.653,0.014,0.636,0.053,0.61,0.077,0.601,0.077,0.587,0.067,0.564,0.059,0.548,0.034,0.536,0.027,0.514,0.045,0.505,0.045,0.491,0.037,0.464,0.038,0.445,0.032,0.431,0.034,0.416,0.041,0.389,0.07,0.364,0.059,0.327,0.084,0.298,0.077,0.281,0.086,0.271,0.086,0.261,0.072,0.256,0.051,0.245,0.037,0.236,0.037,0.219,0.048,0.209,0.048,0.197,0.04,0.173,0.034,0.148,0.038,0.108,0.086,0.098,0.084,0.081,0.069,0.031,0.078,0.023,0.091,0.021,0.099,0.021,0.12,0.027,0.152,0.027,0.166,0.009,0.212,0.003,0.289,0.005,0.308,0.014,0.333,0.014,0.349,0.004,0.389,0.003,0.432,0.011,0.469,0.01,0.547,0.006,0.582,0.006,0.611,0.017,0.678,0.018,0.836,0.022,0.85,0.04,0.882,0.065,0.909,0.085,0.92,0.124,0.925,0.172,0.907,0.196,0.907,0.216,0.917,0.267,0.955,0.311,0.971,0.337,0.971,0.358,0.965,0.406,0.93,0.442,0.917,0.491,0.922,0.58,0.968,0.618,0.979,0.648,0.979,0.68,0.97,0.729,0.936,0.741,0.943,0.753,0.966,0.764,0.981,0.78,0.992,0.796,0.99,0.817,0.968,0.847,0.962,0.874,0.946,0.882,0.946,0.901,0.958,0.932,0.97,0.949,0.968,0.957,0.958,0.961,0.943,0.959,0.879,0.964,0.869,0.985,0.855,0.992,0.837,0.992,0.821,0.981,0.777,0.981,0.754,0.995,0.703,0.997,0.657,0.99,0.573,0.977,0.48,0.977,0.461,0.995,0.423,0.996,0.375,0.992,0.343,0.984,0.313,0.963,0.27,0.959,0.257,0.959,0.238,0.97,0.187,0.983,0.15],0.8195,[0.3559,0.0048,0.5466,0.5263]],["s210",2,"Khoa học tự nhiên",[0.2232,0.0441,0.5642,0.4601],[0.1269,0.9122],[0.2912,0.5184,0.4849,0.3769],"#131524","#8c9ca0","#0a4552",1.8764,[0.993,0.122,0.986,0.103,0.974,0.093,0.938,0.088,0.914,0.04,0.896,0.026,0.884,0.027,0.873,0.037,0.851,0.077,0.846,0.082,0.824,0.075,0.8,0.077,0.788,0.083,0.764,0.111,0.757,0.112,0.733,0.085,0.72,0.079,0.68,0.082,0.664,0.074,0.638,0.075,0.634,0.069,0.624,0.026,0.617,0.013,0.607,0.006,0.597,0.008,0.586,0.019,0.577,0.04,0.565,0.087,0.558,0.096,0.552,0.096,0.535,0.077,0.526,0.074,0.492,0.093,0.482,0.091,0.463,0.08,0.427,0.09,0.42,0.079,0.414,0.043,0.405,0.029,0.394,0.022,0.381,0.026,0.337,0.051,0.309,0.048,0.293,0.055,0.28,0.064,0.254,0.098,0.231,0.087,0.202,0.09,0.179,0.101,0.156,0.122,0.146,0.119,0.13,0.093,0.111,0.074,0.103,0.069,0.092,0.071,0.083,0.085,0.073,0.132,0.069,0.165,0.071,0.217,0.068,0.231,0.062,0.239,0.039,0.252,0.013,0.276,0.007,0.286,0.003,0.299,0.003,0.311,0.009,0.332,0.028,0.382,0.056,0.429,0.068,0.472,0.066,0.49,0.039,0.535,0.025,0.571,0.013,0.616,0.007,0.657,0.005,0.703,0.008,0.738,0.013,0.771,0.027,0.828,0.027,0.844,0.022,0.881,0.025,0.913,0.038,0.942,0.059,0.965,0.071,0.971,0.096,0.971,0.167,0.957,0.196,0.955,0.224,0.978,0.251,0.979,0.34,0.945,0.393,0.942,0.428,0.95,0.524,0.989,0.589,0.992,0.631,0.979,0.654,0.965,0.668,0.949,0.683,0.92,0.691,0.912,0.701,0.913,0.729,0.942,0.749,0.949,0.77,0.963,0.78,0.965,0.796,0.953,0.803,0.941,0.812,0.913,0.824,0.899,0.834,0.897,0.856,0.913,0.871,0.915,0.902,0.888,0.943,0.884,0.962,0.875,0.985,0.848,0.993,0.822,0.996,0.804,0.995,0.766,0.989,0.729,0.954,0.608,0.95,0.581,0.951,0.552,0.957,0.51,0.955,0.472,0.959,0.416,0.963,0.398,0.976,0.369,0.979,0.35,0.979,0.326,0.972,0.281,0.971,0.26,0.975,0.239,0.991,0.194,0.994,0.151],0.7305,[0.2429,0.0048,0.5723,0.5409]],["s301",3,"Toán",[0.3292,0.0469,0.5288,0.4281],[0.2366,0.8838],[0.4008,0.5231,0.4978,0.3682],"#0f111b","#b3bfc8","#0439a7",1.7685,[0.983,0.168,0.973,0.145,0.96,0.13,0.906,0.091,0.882,0.083,0.85,0.091,0.843,0.082,0.837,0.061,0.816,0.021,0.807,0.014,0.792,0.017,0.769,0.041,0.728,0.045,0.701,0.059,0.69,0.059,0.667,0.027,0.654,0.015,0.637,0.006,0.625,0.006,0.597,0.024,0.571,0.067,0.562,0.074,0.533,0.067,0.5,0.071,0.465,0.051,0.431,0.05,0.403,0.064,0.388,0.076,0.348,0.139,0.338,0.135,0.318,0.101,0.309,0.094,0.283,0.085,0.258,0.053,0.249,0.047,0.22,0.048,0.186,0.029,0.172,0.029,0.159,0.035,0.135,0.068,0.104,0.097,0.082,0.126,0.073,0.132,0.057,0.133,0.047,0.142,0.038,0.168,0.038,0.201,0.035,0.227,0.012,0.281,0.005,0.307,0.003,0.35,0.01,0.386,0.014,0.433,0.018,0.451,0.032,0.484,0.03,0.499,0.015,0.536,0.015,0.579,0.009,0.611,0.013,0.638,0.029,0.66,0.035,0.675,0.025,0.75,0.028,0.803,0.056,0.89,0.066,0.906,0.08,0.92,0.115,0.933,0.152,0.937,0.232,0.979,0.329,0.994,0.353,0.991,0.409,0.973,0.44,0.955,0.471,0.959,0.492,0.958,0.522,0.964,0.538,0.962,0.566,0.952,0.607,0.924,0.62,0.924,0.68,0.945,0.721,0.947,0.772,0.929,0.802,0.912,0.861,0.909,0.908,0.888,0.935,0.862,0.955,0.831,0.972,0.784,0.978,0.746,0.979,0.699,0.972,0.654,0.972,0.634,0.991,0.579,0.997,0.534,0.996,0.501,0.986,0.436,0.989,0.355,0.984,0.337,0.968,0.306,0.97,0.28,0.986,0.215,0.986,0.189],0.8717,[0.3798,0.0938,0.4106,0.3525]],["s302",3,"Tiếng Việt",[0.3529,0.1078,0.5034,0.3767],[0.2384,0.9409],[0.4018,0.5123,0.469,0.3767],"#0f0f1b","#d6c8d5","#d6246c",1.9262,[0.973,0.143,0.969,0.128,0.947,0.085,0.926,0.066,0.894,0.018,0.882,0.007,0.87,0.008,0.855,0.021,0.839,0.03,0.831,0.038,0.82,0.061,0.81,0.069,0.786,0.074,0.762,0.066,0.732,0.085,0.723,0.082,0.704,0.057,0.682,0.041,0.663,0.039,0.642,0.049,0.631,0.049,0.602,0.026,0.575,0.02,0.561,0.023,0.542,0.034,0.515,0.074,0.506,0.082,0.494,0.08,0.46,0.047,0.44,0.041,0.42,0.041,0.4,0.051,0.372,0.082,0.337,0.098,0.296,0.066,0.273,0.031,0.258,0.03,0.244,0.043,0.222,0.085,0.167,0.098,0.134,0.121,0.115,0.146,0.097,0.18,0.089,0.188,0.071,0.197,0.06,0.22,0.049,0.305,0.027,0.339,0.022,0.362,0.023,0.388,0.032,0.441,0.032,0.459,0.023,0.498,0.02,0.533,0.022,0.567,0.029,0.598,0.029,0.615,0.009,0.67,0.003,0.705,0.003,0.736,0.014,0.788,0.018,0.831,0.025,0.857,0.035,0.874,0.048,0.885,0.078,0.897,0.112,0.956,0.128,0.967,0.157,0.975,0.212,0.967,0.247,0.98,0.284,0.98,0.32,0.964,0.357,0.929,0.364,0.926,0.38,0.929,0.403,0.947,0.415,0.951,0.435,0.946,0.47,0.923,0.483,0.923,0.517,0.938,0.541,0.938,0.565,0.929,0.603,0.9,0.615,0.902,0.636,0.921,0.67,0.938,0.7,0.939,0.728,0.929,0.74,0.929,0.775,0.959,0.872,0.992,0.899,0.987,0.942,0.964,0.97,0.939,0.977,0.928,0.981,0.911,0.982,0.846,0.978,0.8,0.97,0.78,0.957,0.767,0.951,0.756,0.95,0.733,0.991,0.605,0.996,0.579,0.996,0.562,0.992,0.547,0.974,0.516,0.973,0.502,0.978,0.462,0.978,0.441,0.975,0.425,0.962,0.384,0.962,0.364,0.974,0.275,0.974,0.252,0.968,0.215,0.968,0.197,0.974,0.162],0.7557,[0.3353,0.0738,0.5132,0.3328]],["s303",3,"Tiếng Anh",[0.3152,0.0616,0.6078,0.4071],[0.2432,0.9105],[0.4039,0.5329,0.47,0.3777],"#0d0d17","#adaeba","#4a33b5",1.8908,[0.013,0.267,0.006,0.315,0.002,0.366,0.004,0.419,0.012,0.472,0.007,0.535,0.007,0.555,0.014,0.587,0.034,0.628,0.038,0.66,0.034,0.723,0.028,0.764,0.031,0.824,0.028,0.848,0.028,0.875,0.032,0.896,0.04,0.913,0.059,0.932,0.086,0.937,0.109,0.962,0.126,0.973,0.201,0.992,0.217,0.992,0.266,0.975,0.334,0.959,0.374,0.942,0.387,0.942,0.424,0.962,0.458,0.965,0.503,0.949,0.534,0.959,0.563,0.959,0.583,0.951,0.624,0.923,0.648,0.926,0.679,0.943,0.701,0.949,0.736,0.948,0.771,0.93,0.784,0.929,0.82,0.965,0.859,0.983,0.885,0.987,0.905,0.983,0.943,0.962,0.963,0.946,0.976,0.921,0.978,0.881,0.973,0.829,0.973,0.798,0.987,0.752,0.995,0.706,0.994,0.676,0.985,0.642,0.984,0.627,0.992,0.574,0.996,0.472,0.982,0.41,0.982,0.38,0.977,0.331,0.98,0.267,0.976,0.231,0.967,0.203,0.95,0.161,0.92,0.067,0.912,0.055,0.9,0.052,0.866,0.057,0.843,0.047,0.828,0.046,0.809,0.054,0.783,0.082,0.768,0.084,0.734,0.054,0.7,0.047,0.668,0.06,0.637,0.093,0.627,0.097,0.593,0.063,0.573,0.054,0.546,0.054,0.52,0.067,0.511,0.067,0.482,0.041,0.464,0.032,0.429,0.029,0.394,0.04,0.354,0.009,0.32,0.006,0.291,0.021,0.27,0.043,0.258,0.065,0.244,0.104,0.233,0.117,0.226,0.117,0.209,0.106,0.182,0.076,0.17,0.068,0.149,0.065,0.127,0.076,0.087,0.112,0.059,0.149,0.031,0.207],0.7732,[0.3674,0.0807,0.5138,0.4146]],["s304",3,"Khoa học",[0.2942,0.0345,0.5524,0.4277],[0.2225,0.9004],[0.3845,0.513,0.4441,0.3905],"#0c0e19","#8e93a3","#066e8f",2.0085,[0.948,0.11,0.942,0.095,0.92,0.08,0.91,0.051,0.9,0.036,0.891,0.036,0.874,0.046,0.851,0.037,0.845,0.039,0.829,0.064,0.816,0.071,0.806,0.066,0.798,0.056,0.786,0.017,0.776,0.007,0.762,0.008,0.738,0.032,0.711,0.042,0.692,0.071,0.629,0.056,0.6,0.058,0.583,0.068,0.559,0.1,0.55,0.107,0.516,0.103,0.485,0.051,0.461,0.03,0.439,0.022,0.418,0.022,0.398,0.029,0.358,0.068,0.346,0.063,0.332,0.036,0.32,0.024,0.311,0.024,0.293,0.037,0.265,0.037,0.225,0.058,0.218,0.056,0.205,0.037,0.192,0.03,0.171,0.051,0.138,0.056,0.094,0.08,0.081,0.098,0.073,0.124,0.035,0.2,0.025,0.232,0.018,0.28,0.006,0.305,0.002,0.322,0.004,0.342,0.012,0.376,0.014,0.429,0.019,0.459,0.052,0.522,0.058,0.542,0.058,0.556,0.054,0.568,0.039,0.581,0.028,0.602,0.023,0.629,0.022,0.673,0.008,0.724,0.008,0.751,0.017,0.805,0.015,0.856,0.027,0.915,0.03,0.946,0.039,0.971,0.053,0.983,0.127,0.991,0.188,0.983,0.221,0.959,0.234,0.959,0.267,0.971,0.359,0.971,0.445,0.941,0.46,0.941,0.483,0.954,0.516,0.961,0.543,0.959,0.581,0.941,0.598,0.941,0.63,0.958,0.69,0.964,0.726,0.952,0.765,0.924,0.787,0.924,0.811,0.942,0.83,0.949,0.856,0.968,0.869,0.971,0.918,0.971,0.97,0.958,0.981,0.942,0.984,0.929,0.983,0.856,0.994,0.8,0.997,0.768,0.996,0.739,0.992,0.707,0.973,0.637,0.973,0.617,0.982,0.576,0.983,0.549,0.97,0.5,0.965,0.461,0.965,0.427,0.971,0.39,0.971,0.371,0.964,0.346,0.938,0.322,0.917,0.285,0.915,0.271,0.921,0.251,0.941,0.241,0.949,0.222,0.949,0.198,0.94,0.171,0.94,0.158,0.948,0.129],0.7823,[0.346,0.0881,0.4717,0.3559]],["s305",3,"Lịch sử và Địa lí",[0.2439,0.0796,0.4626,0.3801],[0.2325,0.9028],[0.3938,0.5422,0.3941,0.3721],"#0d0e18","#80818a","#94410f",1.9381,[0.981,0.166,0.972,0.138,0.954,0.106,0.928,0.083,0.897,0.033,0.865,0.007,0.844,0.011,0.812,0.007,0.761,0.042,0.683,0.047,0.657,0.062,0.629,0.07,0.616,0.068,0.586,0.033,0.56,0.02,0.529,0.021,0.499,0.038,0.487,0.038,0.457,0.018,0.428,0.015,0.405,0.023,0.367,0.057,0.355,0.059,0.319,0.015,0.302,0.011,0.293,0.016,0.273,0.039,0.243,0.055,0.229,0.068,0.196,0.073,0.161,0.117,0.103,0.134,0.083,0.16,0.053,0.22,0.032,0.28,0.021,0.349,0.019,0.435,0.004,0.521,0.002,0.559,0.006,0.59,0.011,0.606,0.03,0.64,0.032,0.648,0.026,0.695,0.009,0.757,0.01,0.79,0.024,0.85,0.03,0.912,0.041,0.94,0.053,0.954,0.113,0.99,0.142,0.989,0.181,0.971,0.217,0.976,0.249,0.972,0.271,0.966,0.309,0.943,0.325,0.941,0.359,0.961,0.388,0.969,0.432,0.967,0.477,0.948,0.491,0.95,0.515,0.964,0.563,0.969,0.594,0.961,0.627,0.943,0.648,0.943,0.689,0.964,0.733,0.971,0.758,0.966,0.798,0.95,0.805,0.954,0.828,0.987,0.846,0.992,0.867,0.982,0.924,0.933,0.941,0.927,0.971,0.93,0.981,0.924,0.992,0.907,0.996,0.886,0.996,0.855,0.988,0.717,0.984,0.692,0.972,0.658,0.971,0.645,0.988,0.585,0.993,0.555,0.995,0.511,0.992,0.451,0.997,0.406,0.996,0.378,0.985,0.319,0.981,0.279,0.986,0.218,0.985,0.189],0.7874,[0.3126,0.0765,0.5429,0.4202]],["s306",3,"Tin học",[0.3359,0.0378,0.509,0.4686],[0.2181,0.7985],[0.3807,0.5328,0.4102,0.404],"#12131d","#a9aebd","#472fac",2.0119,[0.026,0.261,0.025,0.301,0.031,0.325,0.041,0.353,0.042,0.371,0.037,0.399,0.024,0.434,0.018,0.458,0.014,0.513,0.021,0.571,0.038,0.622,0.041,0.642,0.027,0.68,0.018,0.726,0.006,0.767,0.003,0.785,0.006,0.819,0.014,0.845,0.028,0.862,0.043,0.87,0.058,0.886,0.091,0.903,0.144,0.959,0.173,0.964,0.295,0.93,0.312,0.93,0.343,0.957,0.375,0.976,0.409,0.985,0.432,0.985,0.462,0.976,0.489,0.961,0.54,0.976,0.564,0.976,0.618,0.952,0.677,0.973,0.706,0.974,0.731,0.968,0.76,0.949,0.77,0.947,0.806,0.971,0.927,0.993,0.944,0.986,0.958,0.971,0.972,0.935,0.984,0.881,0.985,0.857,0.98,0.833,0.962,0.796,0.962,0.78,0.979,0.722,0.985,0.678,0.981,0.632,0.965,0.588,0.964,0.574,0.977,0.543,0.986,0.489,0.996,0.313,0.997,0.259,0.994,0.235,0.985,0.209,0.976,0.199,0.949,0.192,0.94,0.186,0.921,0.146,0.894,0.112,0.872,0.107,0.844,0.126,0.831,0.124,0.825,0.112,0.817,0.073,0.81,0.054,0.796,0.031,0.78,0.017,0.762,0.012,0.734,0.017,0.72,0.029,0.7,0.058,0.694,0.061,0.66,0.058,0.639,0.063,0.612,0.039,0.591,0.038,0.56,0.058,0.519,0.065,0.468,0.015,0.452,0.008,0.431,0.007,0.41,0.014,0.383,0.032,0.359,0.058,0.329,0.078,0.318,0.078,0.289,0.056,0.259,0.053,0.223,0.068,0.197,0.099,0.189,0.102,0.183,0.097,0.171,0.075,0.157,0.068,0.131,0.094,0.108,0.109,0.098,0.131,0.079,0.199,0.042,0.22,0.032,0.238],0.7519,[0.3243,0.0613,0.4522,0.368]],["s307",3,"Công nghệ",[0.3242,0.0435,0.6579,0.3603],[0.2318,0.9424],[0.3951,0.5099,0.4469,0.3934],"#0d0e16","#c3bfc6","#e01b2a",1.9765,[0.015,0.239,0.014,0.262,0.017,0.296,0.015,0.336,0.017,0.422,0.021,0.439,0.041,0.477,0.046,0.494,0.048,0.513,0.046,0.521,0.025,0.558,0.005,0.634,0.003,0.676,0.006,0.692,0.025,0.761,0.037,0.78,0.06,0.805,0.072,0.859,0.084,0.884,0.14,0.946,0.157,0.955,0.18,0.956,0.207,0.968,0.236,0.973,0.264,0.99,0.281,0.992,0.299,0.983,0.322,0.958,0.367,0.97,0.4,0.955,0.426,0.96,0.453,0.958,0.492,0.939,0.526,0.956,0.582,0.956,0.613,0.945,0.648,0.918,0.661,0.919,0.683,0.936,0.708,0.948,0.746,0.953,0.786,0.939,0.825,0.909,0.839,0.906,0.852,0.913,0.88,0.953,0.896,0.961,0.921,0.963,0.938,0.958,0.958,0.941,0.967,0.926,0.974,0.899,0.98,0.837,0.981,0.763,0.992,0.692,0.992,0.669,0.984,0.623,0.984,0.608,0.994,0.566,0.985,0.494,0.986,0.425,0.974,0.363,0.974,0.339,0.98,0.272,0.994,0.219,0.996,0.166,0.992,0.141,0.983,0.109,0.973,0.091,0.957,0.074,0.941,0.067,0.918,0.067,0.9,0.052,0.882,0.044,0.848,0.049,0.826,0.039,0.806,0.037,0.789,0.045,0.763,0.072,0.729,0.082,0.719,0.077,0.696,0.042,0.678,0.025,0.659,0.017,0.631,0.013,0.619,0.017,0.585,0.039,0.553,0.067,0.528,0.062,0.503,0.082,0.469,0.084,0.449,0.072,0.409,0.019,0.389,0.015,0.346,0.03,0.333,0.047,0.318,0.076,0.31,0.079,0.293,0.067,0.276,0.064,0.244,0.04,0.216,0.008,0.202,0.007,0.173,0.035,0.139,0.045,0.097,0.077,0.069,0.129,0.051,0.15,0.046,0.161,0.037,0.205],0.8095,[0.369,0.0689,0.5468,0.3681]],["s308",3,"Âm nhạc",[0.2665,0.0378,0.5981,0.4499],[0.2553,0.8758],[0.4193,0.5229,0.4341,0.4058],"#0e0f18","#94819c","#8e2291",2.0986,[0.98,0.249,0.963,0.206,0.958,0.199,0.938,0.188,0.931,0.17,0.919,0.124,0.903,0.093,0.869,0.041,0.848,0.027,0.824,0.029,0.792,0.059,0.758,0.068,0.752,0.063,0.724,0.014,0.686,0.005,0.655,0.02,0.624,0.056,0.587,0.052,0.562,0.061,0.544,0.073,0.531,0.072,0.509,0.047,0.491,0.034,0.468,0.029,0.447,0.038,0.418,0.077,0.406,0.079,0.399,0.066,0.385,0.025,0.377,0.016,0.367,0.016,0.358,0.027,0.351,0.043,0.341,0.091,0.336,0.1,0.33,0.102,0.321,0.09,0.312,0.027,0.302,0.011,0.286,0.009,0.275,0.014,0.266,0.027,0.263,0.045,0.263,0.077,0.26,0.088,0.253,0.102,0.246,0.108,0.185,0.095,0.165,0.075,0.15,0.068,0.121,0.077,0.098,0.072,0.078,0.077,0.059,0.097,0.029,0.156,0.021,0.183,0.017,0.212,0.017,0.292,0.012,0.324,0.012,0.346,0.017,0.385,0.006,0.434,0.003,0.468,0.003,0.495,0.008,0.521,0.027,0.577,0.026,0.591,0.012,0.62,0.008,0.643,0.013,0.672,0.029,0.711,0.028,0.733,0.02,0.76,0.016,0.787,0.017,0.833,0.021,0.857,0.034,0.896,0.042,0.948,0.05,0.966,0.062,0.975,0.12,0.991,0.136,0.991,0.16,0.982,0.189,0.986,0.203,0.98,0.245,0.986,0.32,0.984,0.363,0.971,0.396,0.944,0.414,0.946,0.429,0.937,0.439,0.939,0.461,0.957,0.484,0.968,0.507,0.971,0.546,0.968,0.582,0.984,0.607,0.984,0.629,0.977,0.675,0.941,0.686,0.941,0.71,0.957,0.755,0.971,0.786,0.97,0.822,0.953,0.857,0.959,0.886,0.937,0.896,0.937,0.919,0.957,0.93,0.957,0.94,0.946,0.948,0.923,0.946,0.896,0.932,0.873,0.927,0.857,0.931,0.771,0.938,0.749,0.96,0.724,0.968,0.701,0.976,0.663,0.994,0.538,0.996,0.495,0.993,0.477,0.978,0.434,0.969,0.392,0.959,0.358,0.959,0.341,0.962,0.328,0.979,0.283],0.6695,[0.3945,0.0502,0.4902,0.4409]],["s309",3,"Mĩ thuật",[0.3366,0.0796,0.5071,0.3878],[0.2213,0.9161],[0.3838,0.4926,0.3671,0.352],"#10121c","#9f888e","#eb7010",1.8987,[0.006,0.27,0.002,0.323,0.007,0.357,0.013,0.384,0.013,0.403,0.01,0.421,0.011,0.444,0.022,0.473,0.033,0.514,0.058,0.561,0.062,0.576,0.059,0.59,0.031,0.64,0.016,0.687,0.009,0.728,0.009,0.783,0.014,0.813,0.023,0.839,0.036,0.863,0.062,0.889,0.084,0.932,0.091,0.94,0.104,0.947,0.135,0.949,0.158,0.965,0.183,0.973,0.285,0.976,0.316,0.969,0.349,0.952,0.385,0.952,0.429,0.929,0.446,0.931,0.473,0.945,0.52,0.949,0.544,0.94,0.572,0.921,0.593,0.92,0.658,0.94,0.668,0.95,0.686,0.984,0.698,0.992,0.71,0.992,0.743,0.984,0.79,0.958,0.828,0.944,0.842,0.945,0.871,0.969,0.91,0.971,0.959,0.944,0.971,0.926,0.976,0.905,0.974,0.77,0.984,0.719,0.986,0.685,0.975,0.635,0.974,0.606,0.991,0.429,0.996,0.338,0.991,0.313,0.974,0.281,0.965,0.222,0.957,0.206,0.937,0.191,0.93,0.178,0.93,0.156,0.938,0.121,0.935,0.095,0.928,0.082,0.904,0.071,0.887,0.048,0.87,0.045,0.853,0.056,0.817,0.048,0.785,0.074,0.744,0.088,0.732,0.088,0.717,0.08,0.693,0.084,0.644,0.08,0.605,0.101,0.589,0.092,0.563,0.059,0.541,0.048,0.517,0.051,0.495,0.066,0.487,0.066,0.46,0.053,0.421,0.058,0.395,0.05,0.368,0.072,0.347,0.079,0.34,0.087,0.323,0.122,0.308,0.129,0.291,0.122,0.264,0.095,0.255,0.08,0.235,0.035,0.219,0.016,0.199,0.006,0.179,0.006,0.157,0.015,0.133,0.03,0.072,0.098,0.028,0.196,0.016,0.23],0.7384,[0.3937,0.0852,0.4657,0.3312]],["s310",3,"Dặn dò",[0.3487,0.0593,0.565,0.4557],[0.2482,0.9227],[0.4113,0.4856,0.4104,0.3519],"#0f111a","#9c999a","#c63c3e",1.9983,[0.007,0.222,0.003,0.272,0.008,0.316,0.016,0.343,0.033,0.37,0.041,0.389,0.041,0.404,0.033,0.441,0.03,0.475,0.033,0.542,0.031,0.557,0.017,0.589,0.01,0.613,0.007,0.635,0.007,0.665,0.013,0.696,0.027,0.728,0.031,0.742,0.029,0.808,0.032,0.828,0.048,0.871,0.064,0.929,0.073,0.946,0.089,0.963,0.124,0.981,0.15,0.978,0.186,0.963,0.262,0.973,0.31,0.964,0.334,0.954,0.359,0.934,0.392,0.929,0.416,0.929,0.479,0.958,0.508,0.959,0.527,0.952,0.568,0.922,0.588,0.918,0.625,0.944,0.659,0.952,0.697,0.949,0.734,0.929,0.747,0.929,0.765,0.946,0.8,0.964,0.865,0.99,0.89,0.991,0.907,0.983,0.963,0.934,0.987,0.905,0.993,0.888,0.996,0.801,0.992,0.718,0.992,0.665,0.99,0.565,0.985,0.538,0.969,0.508,0.968,0.487,0.974,0.46,0.973,0.435,0.941,0.351,0.949,0.29,0.951,0.238,0.965,0.175,0.965,0.139,0.956,0.093,0.949,0.08,0.941,0.073,0.917,0.068,0.909,0.061,0.891,0.019,0.884,0.012,0.867,0.01,0.83,0.032,0.815,0.051,0.799,0.085,0.786,0.095,0.775,0.09,0.753,0.053,0.736,0.034,0.712,0.022,0.692,0.025,0.669,0.042,0.622,0.046,0.582,0.08,0.572,0.078,0.545,0.044,0.526,0.029,0.494,0.024,0.468,0.036,0.45,0.056,0.433,0.085,0.421,0.092,0.397,0.087,0.39,0.075,0.384,0.051,0.377,0.036,0.341,0.007,0.332,0.007,0.325,0.014,0.304,0.058,0.293,0.07,0.284,0.07,0.26,0.053,0.213,0.039,0.183,0.041,0.144,0.058,0.105,0.095,0.078,0.098,0.06,0.112,0.031,0.158,0.018,0.183],0.7587,[0.3713,0.0543,0.4189,0.3514]],["s401",4,"Toán",[0.2673,0.0348,0.6143,0.4974],[0.1278,0.78],[0.2916,0.5589,0.4501,0.3764],"#0a0b3d","#948176","#113a82",1.6461,[0.944,0.202,0.94,0.191,0.933,0.18,0.921,0.174,0.899,0.173,0.868,0.124,0.839,0.105,0.822,0.082,0.799,0.07,0.773,0.043,0.76,0.036,0.743,0.034,0.7,0.051,0.694,0.045,0.677,0.014,0.662,0.006,0.643,0.008,0.628,0.021,0.601,0.062,0.584,0.102,0.574,0.114,0.55,0.114,0.496,0.124,0.479,0.122,0.45,0.104,0.446,0.095,0.443,0.063,0.438,0.046,0.427,0.034,0.417,0.031,0.394,0.045,0.386,0.045,0.373,0.038,0.362,0.038,0.354,0.043,0.344,0.065,0.341,0.093,0.338,0.104,0.318,0.125,0.311,0.124,0.305,0.114,0.296,0.087,0.283,0.069,0.272,0.062,0.22,0.067,0.194,0.087,0.175,0.09,0.151,0.11,0.124,0.118,0.099,0.139,0.078,0.145,0.029,0.197,0.016,0.222,0.013,0.239,0.019,0.313,0.033,0.386,0.036,0.41,0.033,0.423,0.011,0.451,0.008,0.469,0.014,0.517,0.003,0.552,0.003,0.569,0.014,0.602,0.022,0.657,0.021,0.677,0.01,0.714,0.005,0.742,0.005,0.772,0.008,0.789,0.017,0.819,0.037,0.857,0.049,0.903,0.087,0.962,0.099,0.973,0.116,0.98,0.171,0.969,0.213,0.982,0.234,0.982,0.281,0.968,0.319,0.987,0.358,0.993,0.382,0.987,0.415,0.97,0.427,0.97,0.451,0.985,0.478,0.993,0.503,0.993,0.528,0.985,0.549,0.972,0.562,0.97,0.601,0.989,0.632,0.992,0.66,0.983,0.689,0.966,0.753,0.979,0.803,0.966,0.843,0.948,0.925,0.972,0.944,0.968,0.957,0.952,0.967,0.917,0.988,0.72,0.996,0.577,0.991,0.559,0.967,0.521,0.962,0.508,0.948,0.424,0.928,0.357,0.929,0.343,0.944,0.32,0.949,0.302,0.948,0.285,0.94,0.257,0.944,0.22],0.7398,[0.2355,0.0042,0.6758,0.5787]],["s402",4,"Tiếng Việt",[0.0196,0.1488,0.8135,0.5651],[0.0277,0.8975],[0.1916,0.571,0.5808,0.3759],"#080838","#947d90","#b71b1f",1.6055,[0.914,0.051,0.903,0.026,0.892,0.011,0.885,0.005,0.875,0.005,0.863,0.015,0.855,0.029,0.833,0.081,0.819,0.084,0.786,0.068,0.769,0.032,0.762,0.023,0.745,0.02,0.727,0.03,0.716,0.03,0.693,0.01,0.679,0.005,0.663,0.018,0.642,0.052,0.609,0.06,0.583,0.105,0.575,0.112,0.547,0.111,0.522,0.119,0.507,0.129,0.494,0.142,0.485,0.145,0.463,0.13,0.434,0.122,0.405,0.074,0.378,0.038,0.365,0.029,0.346,0.027,0.313,0.037,0.268,0.062,0.224,0.06,0.202,0.068,0.177,0.086,0.147,0.118,0.112,0.131,0.072,0.157,0.044,0.186,0.023,0.219,0.018,0.24,0.016,0.274,0.009,0.304,0.011,0.33,0.032,0.407,0.03,0.423,0.006,0.46,0.003,0.481,0.005,0.53,0.013,0.568,0.01,0.634,0.014,0.649,0.031,0.673,0.033,0.684,0.032,0.699,0.02,0.757,0.02,0.8,0.028,0.834,0.037,0.855,0.058,0.885,0.082,0.901,0.11,0.91,0.12,0.916,0.141,0.951,0.165,0.974,0.181,0.982,0.206,0.988,0.235,0.984,0.272,0.967,0.287,0.968,0.311,0.982,0.34,0.992,0.375,0.99,0.414,0.974,0.426,0.974,0.462,0.99,0.495,0.994,0.529,0.986,0.564,0.967,0.574,0.967,0.607,0.985,0.639,0.993,0.671,0.99,0.714,0.97,0.729,0.97,0.761,0.981,0.785,0.981,0.822,0.967,0.853,0.937,0.884,0.927,0.893,0.92,0.909,0.896,0.923,0.842,0.947,0.821,0.957,0.805,0.964,0.784,0.967,0.769,0.965,0.736,0.955,0.71,0.934,0.682,0.932,0.664,0.939,0.642,0.958,0.608,0.974,0.566,0.988,0.519,0.996,0.477,0.996,0.453,0.989,0.404,0.985,0.39,0.97,0.367,0.966,0.355,0.971,0.31,0.967,0.274,0.958,0.249,0.946,0.229,0.916,0.201,0.909,0.185,0.91,0.167,0.921,0.14,0.924,0.121,0.923,0.088],0.7722,[0.1561,0.2068,0.6894,0.4014]],["s403",4,"Tiếng Anh",[0.13,0.0863,0.7353,0.3907],[0.1581,0.8867],[0.3218,0.4981,0.4336,0.3884],"#0c0c3e","#5e5789","#48167c",1.7149,[0.017,0.184,0.013,0.211,0.013,0.246,0.018,0.275,0.034,0.311,0.062,0.342,0.064,0.358,0.047,0.398,0.042,0.415,0.035,0.459,0.011,0.523,0.01,0.559,0.026,0.648,0.028,0.673,0.024,0.692,0.006,0.731,0.003,0.759,0.011,0.792,0.064,0.953,0.078,0.982,0.087,0.991,0.105,0.993,0.176,0.956,0.193,0.956,0.21,0.962,0.224,0.961,0.252,0.943,0.263,0.943,0.314,0.968,0.339,0.972,0.377,0.966,0.42,0.944,0.43,0.944,0.478,0.968,0.515,0.969,0.543,0.961,0.578,0.939,0.591,0.939,0.629,0.958,0.659,0.962,0.701,0.95,0.739,0.924,0.754,0.924,0.806,0.943,0.853,0.943,0.894,0.93,0.921,0.911,0.941,0.883,0.951,0.857,0.954,0.836,0.954,0.808,0.942,0.756,0.942,0.743,0.948,0.724,0.968,0.686,0.985,0.633,0.994,0.575,0.996,0.516,0.993,0.484,0.984,0.433,0.966,0.379,0.943,0.333,0.939,0.319,0.94,0.304,0.959,0.284,0.966,0.272,0.969,0.259,0.968,0.238,0.956,0.203,0.954,0.167,0.951,0.155,0.94,0.142,0.918,0.137,0.897,0.12,0.883,0.121,0.865,0.14,0.859,0.14,0.838,0.118,0.816,0.08,0.803,0.072,0.79,0.07,0.779,0.075,0.767,0.086,0.757,0.107,0.748,0.142,0.741,0.154,0.727,0.156,0.716,0.142,0.71,0.11,0.703,0.089,0.689,0.067,0.67,0.057,0.652,0.06,0.637,0.072,0.609,0.117,0.602,0.123,0.569,0.123,0.541,0.117,0.518,0.127,0.506,0.127,0.477,0.116,0.43,0.064,0.423,0.06,0.414,0.06,0.393,0.072,0.382,0.072,0.363,0.063,0.346,0.063,0.328,0.073,0.32,0.073,0.314,0.064,0.307,0.036,0.301,0.026,0.288,0.019,0.269,0.019,0.253,0.007,0.243,0.006,0.233,0.013,0.216,0.047,0.211,0.05,0.165,0.048,0.147,0.053,0.121,0.064,0.075,0.094,0.043,0.127,0.026,0.158],0.7553,[0.208,0.0556,0.6752,0.4503]],["s404",4,"Tập viết",[0.2713,0.0529,0.5742,0.4264],[0.0741,0.8762],[0.2385,0.4762,0.5413,0.3983],"#0a0b3a","#747898","#c0360a",1.7329,[0.014,0.168,0.011,0.183,0.012,0.209,0.039,0.407,0.041,0.436,0.034,0.451,0.013,0.461,0.003,0.485,0.004,0.507,0.015,0.54,0.015,0.555,0.009,0.585,0.01,0.647,0.015,0.672,0.015,0.688,0.005,0.752,0.006,0.826,0.013,0.872,0.025,0.901,0.039,0.921,0.067,0.947,0.092,0.958,0.111,0.958,0.155,0.947,0.168,0.951,0.195,0.97,0.23,0.981,0.265,0.979,0.319,0.961,0.362,0.985,0.389,0.991,0.428,0.984,0.461,0.964,0.473,0.966,0.51,0.988,0.539,0.994,0.577,0.988,0.619,0.964,0.631,0.966,0.669,0.987,0.699,0.991,0.735,0.981,0.772,0.954,0.785,0.955,0.81,0.972,0.833,0.981,0.877,0.985,0.913,0.975,0.95,0.945,0.975,0.906,0.99,0.864,0.997,0.81,0.996,0.776,0.99,0.734,0.972,0.68,0.942,0.628,0.939,0.605,0.986,0.417,0.993,0.372,0.992,0.349,0.984,0.319,0.948,0.264,0.946,0.221,0.935,0.187,0.936,0.145,0.932,0.132,0.921,0.117,0.902,0.108,0.884,0.082,0.867,0.082,0.861,0.087,0.848,0.114,0.841,0.117,0.831,0.105,0.821,0.059,0.812,0.041,0.797,0.027,0.78,0.025,0.753,0.049,0.706,0.08,0.694,0.082,0.674,0.076,0.601,0.079,0.586,0.083,0.562,0.099,0.536,0.098,0.417,0.043,0.395,0.041,0.382,0.049,0.351,0.089,0.322,0.099,0.311,0.086,0.298,0.03,0.289,0.013,0.277,0.006,0.236,0.01,0.198,0.024,0.108,0.071,0.045,0.119,0.026,0.141],0.7791,[0.244,0.0237,0.6267,0.5]],["s405",4,"Tự nhiên và Xã hội",[0.2902,0.0399,0.5684,0.4708],[0.1182,0.9345],[0.282,0.5149,0.513,0.4182],"#090a36","#9aa0a0","#075f20",1.7785,[0.023,0.173,0.021,0.184,0.023,0.228,0.006,0.259,0.003,0.276,0.005,0.302,0.021,0.349,0.021,0.364,0.009,0.423,0.009,0.449,0.019,0.483,0.019,0.501,0.006,0.569,0.004,0.643,0.008,0.68,0.016,0.722,0.042,0.797,0.04,0.812,0.022,0.841,0.02,0.85,0.02,0.87,0.046,0.942,0.053,0.955,0.063,0.964,0.105,0.98,0.158,0.983,0.218,0.967,0.26,0.964,0.294,0.951,0.307,0.951,0.355,0.976,0.393,0.979,0.418,0.973,0.446,0.956,0.459,0.953,0.492,0.974,0.521,0.986,0.55,0.992,0.582,0.992,0.622,0.98,0.659,0.956,0.672,0.956,0.701,0.971,0.723,0.977,0.755,0.976,0.793,0.961,0.802,0.961,0.82,0.982,0.835,0.985,0.858,0.973,0.893,0.971,0.917,0.955,0.936,0.93,0.949,0.906,0.968,0.844,0.979,0.785,0.984,0.728,0.977,0.703,0.957,0.668,0.953,0.654,0.953,0.639,0.977,0.578,0.982,0.551,0.983,0.522,0.975,0.496,0.959,0.486,0.949,0.469,0.95,0.455,0.956,0.445,0.975,0.425,0.986,0.395,0.989,0.367,0.988,0.341,0.976,0.27,0.979,0.253,0.994,0.217,0.996,0.19,0.987,0.167,0.963,0.153,0.957,0.143,0.955,0.097,0.951,0.077,0.94,0.064,0.922,0.064,0.91,0.073,0.887,0.1,0.879,0.1,0.829,0.052,0.809,0.045,0.796,0.053,0.774,0.08,0.749,0.085,0.731,0.08,0.691,0.058,0.662,0.021,0.646,0.011,0.576,0.024,0.561,0.024,0.543,0.014,0.53,0.012,0.52,0.017,0.508,0.029,0.487,0.071,0.475,0.079,0.461,0.079,0.439,0.07,0.41,0.067,0.375,0.05,0.339,0.056,0.322,0.055,0.304,0.043,0.286,0.012,0.271,0.006,0.257,0.021,0.247,0.052,0.242,0.059,0.235,0.059,0.217,0.043,0.2,0.035,0.185,0.035,0.17,0.043,0.157,0.056,0.144,0.079,0.135,0.106,0.123,0.123,0.108,0.123,0.083,0.106,0.071,0.106,0.062,0.115,0.048,0.144,0.031,0.158],0.7935,[0.2577,0.0091,0.6314,0.5584]],["s406",4,"Đạo đức",[0.3074,0.0534,0.6462,0.3763],[0.2683,0.8909],[0.4321,0.4967,0.4774,0.4312],"#0b0b3f","#6e6e97","#bc1d4a",1.9437,[0.003,0.524,0.003,0.554,0.006,0.572,0.015,0.602,0.035,0.642,0.045,0.716,0.057,0.761,0.057,0.786,0.055,0.798,0.037,0.831,0.032,0.849,0.027,0.892,0.028,0.914,0.034,0.93,0.048,0.945,0.1,0.969,0.184,0.983,0.266,0.983,0.37,0.967,0.402,0.954,0.413,0.954,0.462,0.978,0.485,0.983,0.519,0.983,0.549,0.975,0.584,0.952,0.593,0.95,0.627,0.975,0.657,0.988,0.701,0.992,0.729,0.983,0.766,0.96,0.803,0.969,0.825,0.967,0.845,0.959,0.872,0.937,0.916,0.935,0.951,0.912,0.965,0.894,0.979,0.864,0.99,0.828,0.996,0.788,0.996,0.748,0.989,0.701,0.989,0.677,0.996,0.622,0.993,0.577,0.987,0.546,0.977,0.514,0.945,0.454,0.945,0.443,0.958,0.411,0.961,0.363,0.973,0.347,0.98,0.327,0.98,0.309,0.978,0.299,0.966,0.282,0.958,0.262,0.965,0.207,0.963,0.166,0.949,0.134,0.919,0.119,0.913,0.105,0.91,0.076,0.904,0.06,0.898,0.055,0.877,0.056,0.856,0.028,0.842,0.033,0.828,0.068,0.811,0.081,0.806,0.091,0.8,0.116,0.797,0.123,0.793,0.123,0.765,0.073,0.75,0.056,0.714,0.053,0.687,0.028,0.665,0.027,0.647,0.042,0.632,0.061,0.618,0.088,0.601,0.128,0.591,0.134,0.571,0.116,0.553,0.108,0.536,0.11,0.51,0.121,0.461,0.119,0.454,0.113,0.433,0.076,0.415,0.06,0.4,0.053,0.37,0.053,0.335,0.075,0.327,0.075,0.321,0.065,0.314,0.025,0.308,0.013,0.3,0.007,0.29,0.008,0.275,0.025,0.247,0.018,0.233,0.037,0.23,0.056,0.229,0.086,0.22,0.105,0.214,0.11,0.174,0.105,0.149,0.114,0.129,0.134,0.097,0.182,0.08,0.25,0.077,0.307,0.068,0.337,0.062,0.373,0.023,0.444,0.009,0.489],0.9087,[0.2875,0.0232,0.5512,0.4411]],["s407",4,"Âm nhạc",[0.2508,0.057,0.7111,0.4692],[0.1537,0.906],[0.3175,0.5156,0.563,0.3546],"#0e0a3a","#9e91b4","#7a114a",1.7035,[0.973,0.203,0.951,0.15,0.908,0.071,0.899,0.065,0.872,0.074,0.834,0.071,0.823,0.065,0.799,0.038,0.778,0.028,0.766,0.028,0.747,0.039,0.733,0.041,0.682,0.03,0.647,0.009,0.615,0.006,0.601,0.014,0.582,0.036,0.551,0.048,0.538,0.046,0.518,0.032,0.507,0.035,0.482,0.079,0.46,0.096,0.45,0.096,0.441,0.09,0.42,0.061,0.41,0.052,0.387,0.049,0.369,0.062,0.344,0.094,0.324,0.108,0.317,0.106,0.314,0.1,0.314,0.064,0.311,0.048,0.306,0.038,0.295,0.029,0.282,0.029,0.27,0.038,0.249,0.07,0.243,0.074,0.233,0.073,0.211,0.045,0.189,0.03,0.165,0.028,0.142,0.035,0.125,0.054,0.086,0.139,0.084,0.167,0.093,0.202,0.094,0.218,0.091,0.222,0.072,0.221,0.064,0.227,0.028,0.286,0.024,0.305,0.026,0.358,0.023,0.368,0.009,0.391,0.006,0.404,0.006,0.432,0.015,0.49,0.005,0.526,0.005,0.544,0.016,0.584,0.018,0.613,0.023,0.642,0.021,0.664,0.009,0.703,0.003,0.74,0.003,0.789,0.008,0.821,0.026,0.871,0.067,0.937,0.084,0.958,0.101,0.972,0.143,0.99,0.167,0.99,0.195,0.983,0.271,0.94,0.282,0.942,0.325,0.967,0.36,0.975,0.398,0.97,0.432,0.952,0.444,0.951,0.491,0.977,0.551,0.993,0.578,0.993,0.62,0.984,0.648,0.972,0.68,0.952,0.696,0.954,0.729,0.971,0.76,0.975,0.78,0.971,0.814,0.954,0.858,0.956,0.901,0.942,0.935,0.91,0.959,0.865,0.969,0.826,0.975,0.763,0.989,0.721,0.996,0.682,0.997,0.657,0.993,0.621,0.985,0.587,0.969,0.542,0.972,0.519,0.984,0.497,0.991,0.475,0.994,0.456,0.993,0.427,0.984,0.379,0.964,0.342,0.958,0.321,0.96,0.302,0.974,0.238,0.975,0.22],0.8677,[0.2287,0.048,0.6954,0.5087]],["s408",4,"Mĩ thuật",[0.2537,0.1425,0.538,0.3681],[0.147,0.9284],[0.3107,0.5034,0.4831,0.4186],"#0d0e44","#9996b1","#231d75",1.8386,[0.025,0.221,0.026,0.293,0.037,0.335,0.036,0.39,0.039,0.423,0.035,0.44,0.016,0.464,0.013,0.478,0.013,0.497,0.021,0.52,0.044,0.549,0.046,0.566,0.026,0.627,0.009,0.699,0.003,0.751,0.004,0.798,0.015,0.854,0.027,0.892,0.054,0.933,0.073,0.951,0.091,0.962,0.129,0.973,0.163,0.97,0.193,0.958,0.235,0.925,0.246,0.922,0.3,0.964,0.334,0.975,0.364,0.975,0.408,0.959,0.449,0.983,0.482,0.988,0.506,0.981,0.535,0.966,0.543,0.966,0.586,0.988,0.627,0.992,0.67,0.978,0.716,0.945,0.766,0.962,0.803,0.958,0.821,0.948,0.875,0.906,0.886,0.906,0.907,0.923,0.923,0.926,0.932,0.92,0.941,0.897,0.942,0.834,0.947,0.815,0.96,0.79,0.968,0.766,0.969,0.712,0.987,0.691,0.996,0.671,0.996,0.65,0.989,0.624,0.989,0.607,0.995,0.578,0.995,0.556,0.986,0.535,0.969,0.522,0.963,0.506,0.955,0.45,0.955,0.397,0.949,0.362,0.949,0.346,0.953,0.321,0.974,0.267,0.982,0.233,0.984,0.161,0.976,0.139,0.956,0.132,0.951,0.124,0.945,0.046,0.94,0.03,0.932,0.017,0.924,0.016,0.915,0.023,0.869,0.097,0.862,0.097,0.856,0.091,0.843,0.064,0.837,0.058,0.825,0.058,0.812,0.08,0.801,0.124,0.794,0.138,0.784,0.136,0.767,0.108,0.754,0.094,0.737,0.086,0.719,0.086,0.693,0.102,0.667,0.147,0.658,0.155,0.614,0.152,0.592,0.158,0.581,0.15,0.561,0.114,0.559,0.107,0.561,0.067,0.558,0.052,0.552,0.041,0.543,0.035,0.521,0.035,0.5,0.009,0.488,0.009,0.477,0.023,0.471,0.044,0.466,0.088,0.462,0.094,0.455,0.094,0.413,0.049,0.373,0.022,0.328,0.006,0.284,0.008,0.211,0.033,0.183,0.049,0.133,0.107,0.107,0.146,0.098,0.15,0.086,0.147,0.069,0.15,0.04,0.183,0.032,0.198],0.7818,[0.2293,0.0972,0.5848,0.4545]],["s409",4,"Hoạt động trải nghiệm",[0.2725,0.0615,0.5694,0.4154],[0.0802,0.8727],[0.2438,0.517,0.4486,0.3701],"#090a39","#517093","#044443",1.6351,[0.018,0.241,0.013,0.27,0.014,0.301,0.021,0.331,0.034,0.361,0.035,0.372,0.029,0.383,0.012,0.4,0.008,0.418,0.011,0.464,0.026,0.511,0.026,0.528,0.011,0.568,0.006,0.593,0.007,0.61,0.02,0.643,0.02,0.659,0.012,0.691,0.005,0.731,0.004,0.795,0.014,0.848,0.031,0.896,0.054,0.932,0.085,0.96,0.112,0.971,0.129,0.974,0.179,0.965,0.216,0.98,0.246,0.987,0.281,0.983,0.322,0.964,0.336,0.961,0.378,0.985,0.411,0.993,0.433,0.993,0.463,0.986,0.518,0.954,0.53,0.955,0.57,0.979,0.607,0.987,0.65,0.98,0.701,0.951,0.714,0.953,0.751,0.969,0.785,0.971,0.813,0.962,0.842,0.946,0.874,0.942,0.911,0.926,0.94,0.925,0.956,0.918,0.978,0.893,0.992,0.852,0.997,0.798,0.985,0.702,0.99,0.616,0.989,0.57,0.985,0.533,0.972,0.482,0.971,0.426,0.959,0.37,0.961,0.343,0.98,0.294,0.98,0.265,0.968,0.237,0.94,0.212,0.928,0.194,0.926,0.185,0.927,0.146,0.923,0.132,0.916,0.121,0.901,0.114,0.892,0.103,0.886,0.064,0.875,0.047,0.867,0.045,0.848,0.052,0.816,0.079,0.8,0.079,0.783,0.074,0.726,0.078,0.692,0.068,0.67,0.046,0.658,0.039,0.61,0.035,0.596,0.043,0.572,0.072,0.563,0.078,0.554,0.075,0.533,0.058,0.518,0.057,0.504,0.065,0.486,0.086,0.452,0.1,0.434,0.103,0.417,0.096,0.397,0.072,0.387,0.067,0.371,0.067,0.349,0.075,0.298,0.07,0.292,0.061,0.282,0.021,0.271,0.007,0.257,0.006,0.24,0.017,0.211,0.011,0.201,0.017,0.195,0.025,0.182,0.065,0.146,0.077,0.133,0.089,0.114,0.127,0.106,0.138,0.074,0.146,0.052,0.164,0.033,0.198],0.6917,[0.2538,0.0334,0.6039,0.4721]],["s410",4,"Giáo dục thể chất",[0.2765,0.0358,0.477,0.4531],[0.1246,0.9297],[0.2881,0.5096,0.4829,0.3596],"#0d0f3f","#9ea6be","#3d3f5e",1.7627,[0.026,0.204,0.018,0.273,0.019,0.311,0.026,0.369,0.023,0.384,0.008,0.404,0.004,0.417,0.003,0.443,0.008,0.475,0.025,0.536,0.023,0.549,0.015,0.571,0.014,0.59,0.028,0.635,0.028,0.658,0.008,0.779,0.008,0.812,0.017,0.845,0.039,0.878,0.074,0.901,0.11,0.94,0.129,0.954,0.148,0.959,0.176,0.959,0.22,0.944,0.253,0.967,0.288,0.979,0.319,0.977,0.367,0.959,0.403,0.982,0.439,0.992,0.485,0.988,0.533,0.959,0.547,0.961,0.589,0.987,0.614,0.992,0.639,0.991,0.664,0.984,0.704,0.956,0.717,0.956,0.748,0.969,0.779,0.967,0.829,0.952,0.847,0.941,0.865,0.923,0.893,0.881,0.918,0.869,0.932,0.857,0.941,0.842,0.945,0.83,0.946,0.784,0.969,0.745,0.977,0.718,0.978,0.7,0.974,0.683,0.963,0.67,0.943,0.661,0.938,0.653,0.936,0.64,0.942,0.62,0.968,0.569,0.979,0.533,0.994,0.444,0.996,0.38,0.99,0.33,0.98,0.288,0.967,0.258,0.944,0.224,0.937,0.207,0.941,0.192,0.962,0.168,0.966,0.141,0.963,0.126,0.95,0.096,0.95,0.053,0.942,0.034,0.935,0.028,0.913,0.025,0.898,0.01,0.883,0.007,0.853,0.028,0.833,0.056,0.822,0.056,0.807,0.046,0.796,0.045,0.767,0.063,0.756,0.06,0.727,0.063,0.711,0.056,0.659,0.053,0.65,0.045,0.63,0.015,0.623,0.01,0.609,0.01,0.594,0.022,0.567,0.071,0.559,0.077,0.548,0.077,0.509,0.049,0.49,0.022,0.48,0.016,0.463,0.02,0.444,0.042,0.436,0.046,0.394,0.038,0.368,0.024,0.35,0.022,0.326,0.033,0.293,0.071,0.284,0.075,0.278,0.065,0.273,0.024,0.263,0.009,0.249,0.006,0.23,0.015,0.213,0.006,0.204,0.006,0.196,0.012,0.19,0.022,0.182,0.056,0.176,0.065,0.14,0.065,0.119,0.069,0.101,0.078,0.08,0.096,0.064,0.117,0.046,0.149],0.7709,[0.2521,0.009,0.5247,0.5195]],["s501",5,"Toán",[0.2433,0.0803,0.6662,0.3977],[0.0865,0.8726],[0.2514,0.5108,0.544,0.3831],"#090b32","#8d8eaa","#15428e",1.7908,[0.004,0.82,0.008,0.832,0.025,0.862,0.029,0.892,0.035,0.908,0.045,0.917,0.071,0.932,0.227,0.986,0.251,0.983,0.29,0.989,0.322,0.986,0.381,0.965,0.434,0.925,0.461,0.914,0.488,0.92,0.545,0.96,0.576,0.975,0.638,0.992,0.692,0.989,0.743,0.968,0.757,0.968,0.785,0.977,0.808,0.977,0.839,0.965,0.877,0.925,0.91,0.908,0.954,0.863,0.974,0.831,0.984,0.8,0.995,0.682,0.996,0.614,0.989,0.589,0.974,0.568,0.966,0.549,0.961,0.466,0.975,0.411,0.981,0.371,0.983,0.334,0.976,0.246,0.979,0.232,0.993,0.203,0.993,0.168,0.988,0.146,0.975,0.131,0.96,0.134,0.939,0.155,0.909,0.146,0.897,0.131,0.885,0.1,0.873,0.08,0.861,0.068,0.837,0.059,0.815,0.062,0.786,0.08,0.759,0.089,0.718,0.126,0.676,0.132,0.649,0.123,0.619,0.141,0.579,0.139,0.575,0.131,0.579,0.1,0.576,0.072,0.562,0.054,0.55,0.051,0.539,0.055,0.528,0.068,0.503,0.123,0.49,0.169,0.468,0.202,0.457,0.206,0.452,0.191,0.466,0.134,0.466,0.114,0.457,0.094,0.438,0.082,0.4,0.079,0.329,0.095,0.321,0.08,0.324,0.048,0.321,0.022,0.312,0.008,0.299,0.006,0.276,0.035,0.26,0.037,0.252,0.043,0.234,0.069,0.216,0.072,0.204,0.088,0.199,0.122,0.193,0.132,0.178,0.137,0.168,0.146,0.164,0.169,0.165,0.192,0.161,0.202,0.154,0.202,0.101,0.143,0.088,0.141,0.078,0.154,0.074,0.179,0.074,0.286,0.068,0.379,0.058,0.4,0.038,0.429,0.024,0.455,0.01,0.497,0.005,0.526,0.003,0.549,0.005,0.615,0.014,0.655,0.026,0.688,0.027,0.703,0.004,0.803],0.7947,[0.2139,0.0508,0.5326,0.5123]],["s502",5,"Đại số",[0.1785,0.0344,0.7839,0.4481],[0.0535,0.7676],[0.2183,0.4867,0.5396,0.4606],"#0f0e3a","#aca4c4","#33185c",1.9547,[0.996,0.602,0.991,0.574,0.972,0.525,0.97,0.446,0.975,0.401,0.971,0.376,0.958,0.357,0.951,0.341,0.952,0.285,0.948,0.25,0.937,0.235,0.922,0.237,0.903,0.257,0.899,0.253,0.895,0.243,0.894,0.2,0.904,0.133,0.903,0.107,0.897,0.094,0.887,0.091,0.881,0.096,0.875,0.109,0.864,0.158,0.861,0.164,0.857,0.164,0.848,0.149,0.84,0.143,0.798,0.143,0.789,0.138,0.783,0.122,0.785,0.065,0.778,0.04,0.77,0.027,0.752,0.025,0.731,0.032,0.722,0.045,0.716,0.079,0.707,0.084,0.699,0.072,0.694,0.037,0.688,0.022,0.673,0.008,0.657,0.007,0.646,0.02,0.637,0.05,0.631,0.059,0.624,0.055,0.607,0.03,0.587,0.02,0.557,0.022,0.509,0.05,0.499,0.049,0.478,0.027,0.457,0.023,0.443,0.029,0.42,0.045,0.37,0.102,0.361,0.102,0.338,0.08,0.311,0.069,0.284,0.069,0.257,0.077,0.228,0.094,0.193,0.127,0.173,0.158,0.16,0.201,0.151,0.211,0.145,0.208,0.14,0.198,0.131,0.171,0.118,0.143,0.108,0.134,0.1,0.136,0.092,0.153,0.087,0.203,0.081,0.218,0.077,0.221,0.051,0.22,0.041,0.235,0.041,0.258,0.054,0.302,0.052,0.349,0.062,0.377,0.064,0.396,0.058,0.411,0.033,0.44,0.022,0.468,0.017,0.498,0.015,0.545,0.004,0.596,0.003,0.643,0.005,0.669,0.011,0.688,0.04,0.735,0.052,0.763,0.052,0.775,0.044,0.802,0.044,0.819,0.049,0.839,0.068,0.871,0.091,0.891,0.098,0.908,0.102,0.94,0.111,0.951,0.124,0.95,0.147,0.926,0.159,0.921,0.172,0.931,0.19,0.958,0.212,0.977,0.238,0.985,0.26,0.985,0.295,0.975,0.362,0.938,0.407,0.936,0.523,0.977,0.549,0.982,0.593,0.982,0.651,0.965,0.716,0.928,0.746,0.926,0.789,0.94,0.864,0.985,0.894,0.993,0.913,0.985,0.924,0.973,0.942,0.938,0.961,0.914,0.976,0.881,0.982,0.856,0.984,0.825,0.984,0.802,0.979,0.769,0.979,0.743,0.996,0.644],0.6876,[0.1588,0.005,0.5399,0.5034]],["s503",5,"Hình học",[0.1588,0.0324,0.5495,0.4629],[0.1292,0.9184],[0.2932,0.5183,0.5274,0.3912],"#0b0c33","#6a6783","#033b34",1.9072,[0.004,0.484,0.005,0.515,0.021,0.557,0.021,0.568,0.009,0.637,0.006,0.707,0.035,0.821,0.038,0.87,0.048,0.886,0.082,0.922,0.152,0.972,0.172,0.976,0.199,0.964,0.211,0.964,0.239,0.979,0.264,0.982,0.368,0.95,0.449,0.945,0.49,0.951,0.634,0.989,0.711,0.992,0.765,0.977,0.807,0.956,0.841,0.925,0.877,0.871,0.883,0.871,0.89,0.883,0.905,0.954,0.915,0.969,0.928,0.971,0.944,0.958,0.957,0.924,0.979,0.91,0.985,0.899,0.989,0.876,0.992,0.792,0.983,0.746,0.983,0.726,0.99,0.684,0.991,0.648,0.986,0.606,0.976,0.557,0.975,0.536,0.987,0.489,0.992,0.456,0.996,0.388,0.995,0.339,0.99,0.295,0.983,0.282,0.971,0.27,0.964,0.254,0.965,0.241,0.978,0.192,0.977,0.168,0.963,0.14,0.962,0.101,0.957,0.078,0.951,0.062,0.939,0.052,0.926,0.06,0.885,0.142,0.871,0.15,0.862,0.142,0.843,0.108,0.831,0.06,0.822,0.041,0.809,0.023,0.793,0.011,0.768,0.008,0.741,0.021,0.73,0.033,0.715,0.07,0.706,0.076,0.693,0.07,0.676,0.036,0.668,0.026,0.658,0.021,0.645,0.023,0.636,0.031,0.631,0.042,0.621,0.106,0.614,0.119,0.608,0.122,0.585,0.109,0.581,0.101,0.576,0.059,0.568,0.036,0.557,0.026,0.544,0.024,0.532,0.033,0.525,0.046,0.516,0.111,0.509,0.13,0.499,0.138,0.469,0.138,0.459,0.134,0.45,0.121,0.442,0.099,0.432,0.057,0.426,0.046,0.417,0.038,0.399,0.038,0.372,0.052,0.354,0.055,0.319,0.033,0.291,0.033,0.26,0.052,0.226,0.095,0.215,0.099,0.207,0.09,0.189,0.031,0.18,0.013,0.173,0.007,0.165,0.007,0.155,0.021,0.145,0.081,0.138,0.103,0.102,0.116,0.093,0.125,0.084,0.143,0.082,0.176,0.088,0.212,0.088,0.246,0.084,0.318,0.078,0.332,0.045,0.368,0.025,0.399,0.014,0.43],0.8198,[0.1887,0.0195,0.6909,0.5277]],["s504",5,"Ngữ văn",[0.1695,0.0459,0.6328,0.4693],[0.1374,0.7427],[0.3017,0.5036,0.5118,0.4349],"#0d0b37","#897a8e","#811c2e",2.0491,[0.02,0.333,0.021,0.356,0.028,0.37,0.05,0.395,0.055,0.405,0.056,0.419,0.036,0.484,0.029,0.546,0.004,0.649,0.003,0.674,0.01,0.721,0.044,0.884,0.061,0.949,0.068,0.963,0.074,0.968,0.084,0.97,0.111,0.961,0.172,0.928,0.193,0.925,0.208,0.928,0.218,0.937,0.229,0.977,0.24,0.991,0.277,0.984,0.294,0.953,0.3,0.949,0.342,0.974,0.382,0.979,0.412,0.97,0.473,0.933,0.499,0.926,0.526,0.926,0.562,0.935,0.626,0.967,0.655,0.975,0.701,0.974,0.736,0.954,0.748,0.953,0.775,0.975,0.789,0.977,0.816,0.96,0.83,0.932,0.842,0.919,0.852,0.919,0.891,0.937,0.914,0.935,0.938,0.926,0.959,0.902,0.967,0.872,0.967,0.839,0.955,0.798,0.954,0.781,0.971,0.742,0.973,0.719,0.96,0.681,0.96,0.635,0.945,0.607,0.943,0.586,0.969,0.453,0.987,0.379,0.997,0.291,0.995,0.26,0.99,0.239,0.979,0.221,0.971,0.216,0.957,0.217,0.946,0.226,0.928,0.258,0.906,0.326,0.896,0.339,0.833,0.335,0.826,0.326,0.826,0.317,0.837,0.291,0.837,0.263,0.832,0.249,0.819,0.239,0.812,0.226,0.805,0.188,0.796,0.16,0.771,0.114,0.753,0.1,0.721,0.091,0.704,0.058,0.697,0.051,0.676,0.056,0.65,0.054,0.644,0.06,0.626,0.098,0.59,0.109,0.57,0.103,0.532,0.067,0.492,0.068,0.478,0.081,0.471,0.095,0.463,0.126,0.459,0.135,0.451,0.14,0.439,0.139,0.429,0.13,0.424,0.117,0.425,0.1,0.438,0.075,0.443,0.061,0.443,0.042,0.44,0.032,0.428,0.016,0.412,0.016,0.398,0.026,0.378,0.061,0.365,0.096,0.353,0.102,0.347,0.095,0.323,0.046,0.303,0.03,0.287,0.032,0.271,0.042,0.241,0.091,0.225,0.089,0.212,0.075,0.205,0.046,0.197,0.03,0.182,0.012,0.165,0.007,0.151,0.021,0.133,0.058,0.104,0.054,0.092,0.061,0.058,0.112,0.056,0.123,0.056,0.14,0.063,0.174,0.063,0.195,0.058,0.23,0.056,0.27,0.046,0.295,0.027,0.312],0.8134,[0.1507,0.014,0.6687,0.5386]],["s505",5,"Tiếng Anh",[0.2055,0.0849,0.6464,0.4143],[0.1365,0.9203],[0.3003,0.5317,0.4764,0.418],"#0a0a32","#615d78","#921022",1.8227,[0.038,0.168,0.036,0.183,0.036,0.236,0.044,0.37,0.039,0.392,0.02,0.435,0.009,0.47,0.004,0.501,0.003,0.544,0.007,0.574,0.021,0.625,0.03,0.683,0.048,0.75,0.047,0.765,0.03,0.818,0.026,0.84,0.027,0.859,0.035,0.877,0.056,0.897,0.075,0.939,0.09,0.955,0.166,0.989,0.191,0.992,0.277,0.957,0.289,0.957,0.331,0.975,0.353,0.975,0.437,0.935,0.457,0.936,0.517,0.969,0.562,0.98,0.608,0.975,0.686,0.946,0.716,0.944,0.746,0.958,0.779,0.983,0.811,0.989,0.837,0.977,0.869,0.947,0.9,0.963,0.915,0.964,0.933,0.957,0.947,0.943,0.958,0.922,0.968,0.894,0.974,0.851,0.976,0.79,0.981,0.729,0.982,0.666,0.994,0.586,0.996,0.536,0.993,0.512,0.982,0.467,0.979,0.44,0.979,0.372,0.982,0.33,0.979,0.288,0.972,0.257,0.952,0.202,0.938,0.124,0.931,0.053,0.928,0.044,0.921,0.033,0.91,0.033,0.904,0.042,0.9,0.054,0.897,0.09,0.89,0.107,0.845,0.135,0.834,0.135,0.826,0.124,0.822,0.092,0.814,0.073,0.803,0.062,0.785,0.059,0.776,0.065,0.77,0.079,0.76,0.138,0.751,0.152,0.735,0.154,0.698,0.134,0.691,0.121,0.683,0.081,0.676,0.067,0.665,0.057,0.654,0.056,0.643,0.062,0.634,0.078,0.613,0.14,0.603,0.16,0.592,0.171,0.584,0.171,0.554,0.154,0.532,0.154,0.5,0.171,0.451,0.179,0.446,0.17,0.447,0.162,0.471,0.095,0.471,0.075,0.464,0.059,0.455,0.053,0.434,0.056,0.427,0.064,0.411,0.096,0.382,0.115,0.378,0.11,0.376,0.101,0.381,0.056,0.379,0.028,0.368,0.014,0.346,0.014,0.326,0.006,0.305,0.028,0.276,0.047,0.256,0.048,0.248,0.053,0.213,0.092,0.202,0.1,0.178,0.101,0.138,0.092,0.115,0.092,0.088,0.101,0.059,0.127],0.7765,[0.1826,0.0513,0.6903,0.493]],["s506",5,"Vật lí",[0.2736,0.04,0.5021,0.4133],[0.0724,0.9258],[0.236,0.492,0.4797,0.4645],"#090c48","#778eb9","#032e6e",2.0615,[0.969,0.141,0.959,0.107,0.945,0.083,0.928,0.07,0.909,0.065,0.882,0.032,0.865,0.023,0.838,0.028,0.802,0.055,0.792,0.056,0.778,0.026,0.772,0.019,0.766,0.019,0.759,0.025,0.737,0.058,0.727,0.067,0.72,0.067,0.697,0.033,0.667,0.023,0.65,0.009,0.632,0.005,0.608,0.019,0.587,0.056,0.579,0.063,0.528,0.049,0.51,0.058,0.493,0.076,0.485,0.076,0.47,0.06,0.448,0.025,0.437,0.016,0.427,0.016,0.411,0.028,0.393,0.053,0.372,0.107,0.364,0.12,0.359,0.118,0.344,0.076,0.329,0.049,0.291,0.019,0.257,0.018,0.224,0.035,0.211,0.035,0.188,0.021,0.169,0.023,0.146,0.048,0.126,0.093,0.115,0.1,0.089,0.104,0.073,0.112,0.064,0.123,0.056,0.139,0.051,0.158,0.049,0.199,0.054,0.255,0.052,0.295,0.048,0.315,0.028,0.357,0.015,0.397,0.008,0.436,0.003,0.481,0.004,0.529,0.01,0.573,0.021,0.615,0.045,0.673,0.044,0.685,0.025,0.715,0.023,0.74,0.026,0.75,0.033,0.761,0.055,0.763,0.062,0.771,0.063,0.793,0.051,0.833,0.052,0.851,0.056,0.863,0.069,0.877,0.082,0.882,0.106,0.859,0.113,0.872,0.128,0.921,0.138,0.944,0.152,0.961,0.164,0.968,0.177,0.97,0.203,0.963,0.242,0.986,0.285,0.993,0.333,0.979,0.382,0.947,0.42,0.932,0.44,0.933,0.495,0.963,0.534,0.974,0.575,0.97,0.644,0.937,0.666,0.935,0.685,0.942,0.737,0.972,0.752,0.974,0.796,0.965,0.931,0.99,0.952,0.986,0.973,0.965,0.983,0.944,0.992,0.916,0.997,0.874,0.996,0.844,0.985,0.775,0.98,0.506,0.977,0.487,0.964,0.45,0.968,0.406,0.963,0.371,0.961,0.311,0.976,0.26,0.974,0.19],0.7153,[0.2523,0.0053,0.4655,0.4868]],["s507",5,"Hóa học",[0.2196,0.0641,0.5876,0.4348],[0.1481,0.93],[0.3132,0.5179,0.5279,0.3938],"#0d0d28","#9e9eb0","#04542f",1.916,[0.994,0.158,0.983,0.127,0.967,0.112,0.951,0.112,0.931,0.125,0.918,0.12,0.907,0.099,0.9,0.053,0.893,0.031,0.881,0.013,0.866,0.005,0.85,0.008,0.835,0.025,0.825,0.048,0.819,0.084,0.812,0.096,0.782,0.087,0.764,0.089,0.75,0.097,0.73,0.119,0.721,0.124,0.688,0.12,0.664,0.125,0.656,0.122,0.646,0.11,0.641,0.099,0.635,0.066,0.628,0.048,0.62,0.038,0.609,0.033,0.598,0.035,0.587,0.043,0.58,0.059,0.568,0.119,0.56,0.132,0.552,0.137,0.496,0.138,0.486,0.129,0.471,0.097,0.463,0.089,0.434,0.087,0.408,0.058,0.387,0.053,0.365,0.063,0.341,0.084,0.314,0.071,0.289,0.073,0.263,0.097,0.229,0.152,0.219,0.155,0.214,0.143,0.218,0.105,0.217,0.076,0.205,0.046,0.192,0.036,0.181,0.036,0.169,0.045,0.152,0.076,0.143,0.084,0.076,0.104,0.068,0.112,0.055,0.143,0.052,0.183,0.057,0.211,0.057,0.229,0.025,0.325,0.018,0.359,0.018,0.384,0.029,0.483,0.029,0.506,0.025,0.517,0.01,0.534,0.003,0.555,0.006,0.585,0.025,0.666,0.03,0.723,0.03,0.755,0.017,0.825,0.016,0.858,0.02,0.888,0.027,0.909,0.039,0.933,0.054,0.949,0.071,0.957,0.094,0.962,0.186,0.961,0.205,0.965,0.279,0.965,0.316,0.984,0.34,0.99,0.365,0.989,0.465,0.956,0.52,0.942,0.566,0.946,0.718,0.989,0.777,0.99,0.831,0.972,0.867,0.941,0.924,0.906,0.953,0.876,0.986,0.809,0.995,0.781,0.993,0.755,0.987,0.743,0.975,0.732,0.97,0.715,0.978,0.652,0.978,0.605,0.974,0.58,0.967,0.555,0.95,0.526,0.946,0.511,0.941,0.425,0.942,0.4,0.959,0.376,0.968,0.351,0.97,0.316,0.964,0.27,0.966,0.262,0.99,0.219,0.996,0.193],0.8409,[0.1952,0.0329,0.6363,0.514]],["s508",5,"Sinh học",[0.1674,0.0412,0.6175,0.4278],[0.0982,0.926],[0.2629,0.4959,0.5017,0.4519],"#08091a","#9fa4a3","#235c1a",2.0971,[0.964,0.093,0.954,0.07,0.948,0.063,0.925,0.058,0.901,0.045,0.892,0.036,0.877,0.013,0.867,0.005,0.857,0.009,0.846,0.02,0.824,0.052,0.78,0.086,0.739,0.086,0.703,0.119,0.675,0.11,0.66,0.111,0.645,0.12,0.633,0.119,0.623,0.108,0.614,0.084,0.614,0.052,0.611,0.034,0.605,0.023,0.593,0.013,0.579,0.014,0.569,0.027,0.563,0.045,0.558,0.093,0.547,0.113,0.537,0.113,0.524,0.102,0.52,0.093,0.515,0.065,0.509,0.045,0.497,0.032,0.485,0.031,0.471,0.047,0.461,0.093,0.454,0.108,0.426,0.122,0.416,0.117,0.397,0.075,0.39,0.067,0.326,0.031,0.309,0.029,0.279,0.04,0.256,0.058,0.228,0.093,0.22,0.09,0.201,0.058,0.189,0.043,0.158,0.022,0.136,0.02,0.123,0.025,0.087,0.052,0.072,0.074,0.055,0.117,0.047,0.155,0.042,0.234,0.045,0.257,0.055,0.291,0.055,0.311,0.046,0.358,0.045,0.412,0.042,0.426,0.037,0.437,0.018,0.455,0.009,0.48,0.009,0.502,0.015,0.527,0.015,0.552,0.005,0.593,0.003,0.617,0.006,0.631,0.02,0.66,0.022,0.673,0.022,0.696,0.017,0.727,0.004,0.761,0.004,0.786,0.014,0.818,0.022,0.883,0.029,0.906,0.049,0.939,0.069,0.959,0.085,0.968,0.241,0.95,0.3,0.986,0.337,0.991,0.39,0.973,0.446,0.942,0.473,0.933,0.525,0.935,0.583,0.962,0.621,0.971,0.664,0.964,0.72,0.933,0.746,0.933,0.776,0.946,0.791,0.946,0.829,0.933,0.849,0.939,0.886,0.959,0.907,0.951,0.935,0.915,0.968,0.847,0.984,0.793,0.991,0.741,0.991,0.694,0.989,0.656,0.971,0.511,0.977,0.493,0.991,0.473,0.996,0.457,0.996,0.434,0.992,0.417,0.975,0.376,0.973,0.335,0.969,0.32,0.963,0.308,0.942,0.282,0.938,0.27,0.94,0.255,0.955,0.219,0.963,0.183,0.967,0.14],0.7616,[0.199,0.0108,0.6089,0.509]],["s509",5,"Tin học",[0.1004,0.0342,0.6848,0.4171],[0.1761,0.9048],[0.3407,0.4702,0.4585,0.4199],"#0c0c41","#9990b9","#34217e",1.8929,[0.978,0.13,0.97,0.107,0.952,0.078,0.933,0.06,0.907,0.049,0.878,0.05,0.843,0.068,0.806,0.071,0.785,0.079,0.75,0.079,0.711,0.107,0.675,0.105,0.653,0.114,0.644,0.112,0.631,0.102,0.623,0.089,0.618,0.073,0.618,0.049,0.615,0.029,0.605,0.013,0.595,0.006,0.578,0.008,0.564,0.021,0.557,0.044,0.546,0.099,0.538,0.115,0.527,0.122,0.471,0.127,0.462,0.114,0.458,0.073,0.449,0.054,0.42,0.031,0.399,0.024,0.359,0.028,0.315,0.041,0.285,0.057,0.255,0.081,0.248,0.078,0.242,0.067,0.229,0.031,0.22,0.024,0.175,0.032,0.089,0.075,0.062,0.099,0.055,0.11,0.05,0.133,0.049,0.198,0.043,0.213,0.027,0.234,0.023,0.252,0.027,0.383,0.021,0.411,0.007,0.45,0.005,0.502,0.027,0.685,0.027,0.704,0.024,0.714,0.007,0.739,0.003,0.765,0.004,0.804,0.009,0.821,0.024,0.846,0.035,0.891,0.076,0.948,0.097,0.959,0.131,0.954,0.161,0.984,0.183,0.993,0.203,0.99,0.346,0.925,0.364,0.925,0.406,0.948,0.434,0.95,0.459,0.943,0.526,0.911,0.557,0.914,0.626,0.959,0.653,0.967,0.689,0.964,0.724,0.943,0.759,0.95,0.803,0.946,0.823,0.954,0.861,0.951,0.868,0.942,0.877,0.911,0.882,0.899,0.888,0.894,0.922,0.891,0.943,0.872,0.975,0.821,0.99,0.761,0.997,0.679,0.97,0.589,0.961,0.541,0.962,0.524,0.974,0.502,0.979,0.479,0.979,0.445,0.972,0.411,0.977,0.367,0.975,0.334,0.968,0.317,0.952,0.308,0.934,0.317,0.92,0.344,0.912,0.351,0.9,0.349,0.893,0.329,0.895,0.31,0.915,0.279,0.925,0.25,0.975,0.166,0.979,0.153],0.7796,[0.2316,0.0049,0.5806,0.4951]],["s510",5,"Công nghệ",[0.2578,0.0383,0.685,0.4072],[0.1247,0.926],[0.2883,0.4965,0.4447,0.4214],"#141532","#74766e","#bd3f0a",2.1423,[0.995,0.369,0.992,0.356,0.979,0.329,0.977,0.319,0.982,0.288,0.982,0.272,0.975,0.252,0.965,0.245,0.946,0.25,0.938,0.232,0.939,0.21,0.948,0.179,0.953,0.142,0.953,0.102,0.947,0.068,0.936,0.044,0.911,0.026,0.899,0.024,0.883,0.031,0.852,0.075,0.842,0.071,0.82,0.046,0.805,0.04,0.787,0.051,0.763,0.082,0.755,0.082,0.749,0.069,0.745,0.036,0.739,0.02,0.729,0.009,0.717,0.007,0.705,0.016,0.686,0.068,0.674,0.079,0.639,0.095,0.61,0.095,0.578,0.104,0.528,0.095,0.492,0.113,0.458,0.12,0.441,0.117,0.418,0.086,0.398,0.073,0.37,0.036,0.355,0.029,0.336,0.031,0.31,0.047,0.294,0.068,0.268,0.115,0.261,0.111,0.244,0.079,0.231,0.062,0.216,0.055,0.198,0.057,0.131,0.113,0.123,0.124,0.098,0.181,0.043,0.239,0.03,0.265,0.008,0.33,0.003,0.374,0.004,0.414,0.008,0.438,0.015,0.465,0.043,0.522,0.052,0.553,0.054,0.567,0.051,0.586,0.037,0.626,0.031,0.657,0.029,0.739,0.014,0.839,0.013,0.863,0.016,0.883,0.026,0.9,0.106,0.92,0.114,0.929,0.134,0.967,0.156,0.984,0.177,0.982,0.204,0.96,0.216,0.96,0.237,0.973,0.253,0.976,0.264,0.967,0.282,0.934,0.29,0.927,0.299,0.927,0.331,0.942,0.35,0.942,0.412,0.916,0.439,0.912,0.462,0.92,0.516,0.949,0.549,0.96,0.583,0.962,0.641,0.945,0.648,0.951,0.662,0.975,0.675,0.976,0.713,0.954,0.736,0.953,0.826,0.989,0.855,0.989,0.874,0.973,0.946,0.87,0.959,0.839,0.97,0.783,0.989,0.734,0.996,0.692,0.996,0.65,0.985,0.602,0.963,0.553,0.959,0.533,0.959,0.5,0.964,0.473,0.983,0.414,0.993,0.391],0.707,[0.2351,0.0055,0.6201,0.5091]]];
  var BO_SK = { 1: ['Ô li pastel', 'Pacifico'], 2: ['Thư pháp', 'Lobster'], 3: ['Bé học sinh', 'Baloo 2'], 4: ['Kẹo ngọt', 'Baloo 2'], 5: ['Bút lông', 'Pattaya'] };
  NHOM.push(['sk', 'Sticker theo môn']);
  function chuanMon(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/y/g, 'i').replace(/[^a-z0-9]/g, ''); }
  function tkSk(bo, a) {   /* kiểu chữ máy của sticker gần với chữ vẽ tay của từng bộ: viền trắng dày, viền màu đậm (bộ chữ tròn), ánh sáng trên mặt chữ, bóng đổ */
    var t = { to: 'grad', tren: sang(a, .3), duoi: toi(a, .16), vien: '#fff', vd: .24, bong: 1 };
    if (bo === 3 || bo === 4) { t.trong = .055; t.trongMau = toi(a, .42); t.sang = 1; t.vd = .26; }   /* Bé học sinh, Kẹo ngọt: chữ tròn có viền màu đậm, bóng sáng */
    if (bo === 1) { t.sang = 1; t.tren = sang(a, .18); }
    return t;
  }
  function taoMauSk(d) {
    var a = d[8], ten = BO_SK[d[1]];
    return { id: 'k' + d[0], anh: d[0], sk: 1, boSk: d[1], monGoc: d[2], nhom: 'sk', ten: d[2] + ' · ' + ten[0], fT: ten[1], fC: 'Nunito', nghieng: 0,
      tk: tkSk(d[1], a), kc: 1, anhT: d[3], vung: d[4], tt: d[5], tl: d[9], vien: d[10], ttPhai: d[11], lopTen: d[12],
      m: { a: a, b: toi(a, .3), c: d[6], g: toi(a, .15), k: d[7] }, mTen: { a: a, b: toi(a, .25), c: '#334155', g: '#334155', k: '#94a3b8' },
      nhan: { f: 'Nunito' }, keLien: 1, ghep: 1, can: 'giua', phu: 'an', bo: 0, tieu: [0, 0, 1, .3], ve: function () {} };
  }
  var SK = MAU_SK.map(taoMauSk);
  M = M.concat(SK);
  function anhBo(T, mon) {   /* sticker cùng bộ đúng môn: trùng tên trước, rồi cùng loại môn, không có thì giữ sticker đang chọn */
    var cm = chuanMon(mon); if (!cm || chuanMon(T.monGoc) === cm) return T;
    var bo = SK.filter(function (t) { return t.boSk === T.boSk; }), r = bo.filter(function (t) { return chuanMon(t.monGoc) === cm; })[0];
    if (r) return r;
    var gan = GAN_MON[cm] || [];   /* môn gần nghĩa: Tự nhiên và Xã hội → Khoa học, Đạo đức → Giáo dục công dân, Vật lí → Khoa học tự nhiên… */
    for (var i = 0; i < gan.length; i++) { r = bo.filter(function (t) { return chuanMon(t.monGoc) === gan[i]; })[0]; if (r) return r; }
    var lm = loaiMon(mon); if (lm && lm !== 'khac' && loaiMon(T.monGoc) === lm) return T;
    return (lm && lm !== 'khac' ? bo.filter(function (t) { return loaiMon(t.monGoc) === lm; })[0] : null) || T;
  }
  var GAN_MON = (function () {
    var nhom = [['Tự nhiên và Xã hội', 'Khoa học', 'Khoa học tự nhiên'], ['Khoa học', 'Khoa học tự nhiên', 'Tự nhiên và Xã hội'], ['Khoa học tự nhiên', 'Khoa học', 'Sinh học', 'Vật lí', 'Hóa học'],
      ['Vật lí', 'Khoa học tự nhiên', 'Khoa học'], ['Hóa học', 'Khoa học tự nhiên', 'Khoa học'], ['Sinh học', 'Khoa học tự nhiên', 'Khoa học'], ['Đạo đức', 'Giáo dục công dân'], ['Giáo dục công dân', 'Đạo đức'],
      ['Giáo dục kinh tế và pháp luật', 'Giáo dục công dân', 'Đạo đức'], ['Tập viết', 'Tiếng Việt', 'Ngữ văn'], ['Tiếng Việt', 'Ngữ văn'], ['Ngữ văn', 'Tiếng Việt'], ['Đại số', 'Toán'], ['Hình học', 'Toán'], ['Toán', 'Đại số', 'Hình học'],
      ['Lịch sử', 'Lịch sử và Địa lí'], ['Địa lí', 'Lịch sử và Địa lí'], ['Lịch sử và Địa lí', 'Lịch sử', 'Địa lí'], ['Hoạt động trải nghiệm', 'Trải nghiệm, hướng nghiệp'], ['Trải nghiệm, hướng nghiệp', 'Hoạt động trải nghiệm'],
      ['Hoạt động trải nghiệm, hướng nghiệp', 'Trải nghiệm, hướng nghiệp', 'Hoạt động trải nghiệm'], ['Thể dục', 'Giáo dục thể chất'], ['Giáo dục thể chất', 'Thể dục'], ['Mĩ thuật', 'Mỹ thuật'], ['Mỹ thuật', 'Mĩ thuật'], ['Tin học', 'Công nghệ'], ['Công nghệ', 'Tin học']];
    var r = {}; nhom.forEach(function (n) { r[chuanMon(n[0])] = n.slice(1).map(chuanMon); }); return r;
  })();
  function khungSk(T, W, H) {   /* ô ảnh sticker vừa khít trong nhãn (giữ tỉ lệ) */
    var tn = W / H; return tn > T.tl ? { x: (W - H * T.tl) / 2, y: 0, w: H * T.tl, h: H } : { x: 0, y: (H - W / T.tl) / 2, w: W, h: W / T.tl };
  }
  function duongBe(c, T, X, Y, W, H) {   /* đường cắt bế theo hình sticker */
    var k = khungSk(T, W, H), v = T.vien; c.beginPath();
    for (var i = 0; i < v.length; i += 2) { var x = X + k.x + v[i] * k.w, y = Y + k.y + v[i + 1] * k.h; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.closePath();
  }
  var THEO_ID = {}; M.forEach(function (t) { THEO_ID[t.id] = t; });

  /* ---------- Trạng thái, lưu trên máy ---------- */
  function namHoc() { var d = new Date(), y = d.getFullYear(); return d.getMonth() >= 7 ? y + ' – ' + (y + 1) : (y - 1) + ' – ' + y; }
  function macDinh() {
    return { mau: 'akp02', tt: { truong: 'Tiểu học Hòa Bình', ten: 'Nguyễn Minh An', lop: '3A', nam: namHoc(), mon: 'Toán', gv: '', sdt: '', to: '', ghi: '' },
      bat: { truong: 1, ten: 1, lop: 1, nam: 1, gv: 0, sdt: 0, to: 0, ghi: 0 }, phu: 'NHÃN VỞ', coPhu: 1, nn: 'vi', che: 'dien',
      fT: '', fC: '', fN: '', coT: 100, coC: 100, coN: 100, coV: 100, mN: '', mV: '', gian: 100, can: 'mau', dam: 0, nghieng: 0, hoa: 0, mauRieng: 0, mNhan: '#e11d48', mChu: '#1f2937', ke: 'mau', bo: -1,
      kt: '65x40', w: 65, h: 40, le: 8, gap: 4, cat: 1, mon: BO_MON.l3.slice(), monThem: [], sao: ['t01', 't05', 't06', 't11', 't18', 't21'],
      dsLop: '', anhKhung: 'tron', anhCo: 100, anhKieu: 'goc', anhX: 0, anhY: 0, anhZoom: 1, nhom: '', tab: 'tt', nv: 'mau', them: [], mauMon: {}, soTuy: 1, mb: 'mau', ttD: { x: 0, y: 0, r: 100 }, ttMau: {}, dauChan: 1 };
  }
  var S = (function () { var d = macDinh(), v = TI.doc('nhan-vo', null); if (!v) return d; if (v.coN === undefined && v.fC) v.fN = v.fC;   /* bản cũ: một phông chung cho cả nhãn dòng và nội dung */ Object.keys(d).forEach(function (k) { if (v[k] === undefined) v[k] = d[k]; }); ['tt', 'bat'].forEach(function (k) { Object.keys(d[k]).forEach(function (j) { if (v[k][j] === undefined) v[k][j] = d[k][j]; }); }); if (!THEO_ID[v.mau]) v.mau = 't01'; return v; })();
  var anh = null;
  (function () { var u = TI.doc('nhan-vo-anh', null); if (u) { anh = new Image(); anh.onload = function () { capNhatAnh(); dungThuVien(); }; anh.src = u; } })();
  var NHAN = { vi: { truong: 'Trường', ten: 'Họ và tên', lop: 'Lớp', nam: 'Năm học', gv: 'Giáo viên', sdt: 'SĐT phụ huynh', to: 'Tổ', ghi: 'Ghi chú' },
    en: { truong: 'School', ten: 'Name', lop: 'Class', nam: 'Year', gv: 'Teacher', sdt: "Parent's phone", to: 'Group', ghi: 'Note' } };

  /* ---------- Hoạt hình hóa ảnh của bé ngay trên máy (20/12) ----------
     Không dùng AI và không gửi ảnh đi: làm mịn mảng màu kiểu tranh (Kuwahara), gom màu phẳng (k-means), kẻ nét mực (hiệu hai lớp làm mờ Gauss).
     Ba kiểu: 'hoathinh' (hoạt hình, màu tươi), 'truyen' (truyện tranh: ít màu, nét đậm, chấm tram ở vùng tối), 'chi' (chì màu). */
  function kuwahara(R, G, B, W, H, r) {
    var n = W * H, W1 = W + 1, S = [new Float64Array(W1 * (H + 1)), new Float64Array(W1 * (H + 1)), new Float64Array(W1 * (H + 1)), new Float64Array(W1 * (H + 1)), new Float64Array(W1 * (H + 1))];
    var x, y, i, j, k;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; j = (y + 1) * W1 + x + 1; var l = .299 * R[i] + .587 * G[i] + .114 * B[i], v = [R[i], G[i], B[i], l, l * l];
      for (k = 0; k < 5; k++) S[k][j] = v[k] + S[k][j - 1] + S[k][j - W1] - S[k][j - W1 - 1];
    }
    function tong(k, x0, y0, x1, y1) { return S[k][(y1 + 1) * W1 + x1 + 1] - S[k][y0 * W1 + x1 + 1] - S[k][(y1 + 1) * W1 + x0] + S[k][y0 * W1 + x0]; }
    var oR = new Float32Array(n), oG = new Float32Array(n), oB = new Float32Array(n);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var tot = 1e18, best = null, Q = [[x - r, y - r, x, y], [x, y - r, x + r, y], [x - r, y, x, y + r], [x, y, x + r, y + r]];
      for (k = 0; k < 4; k++) {
        var q = Q[k], x0 = Math.max(0, q[0]), y0 = Math.max(0, q[1]), x1 = Math.min(W - 1, q[2]), y1 = Math.min(H - 1, q[3]), a = (x1 - x0 + 1) * (y1 - y0 + 1);
        var mL = tong(3, x0, y0, x1, y1) / a, va = tong(4, x0, y0, x1, y1) / a - mL * mL;
        if (va < tot) { tot = va; best = [x0, y0, x1, y1, a]; }
      }
      i = y * W + x; oR[i] = tong(0, best[0], best[1], best[2], best[3]) / best[4]; oG[i] = tong(1, best[0], best[1], best[2], best[3]) / best[4]; oB[i] = tong(2, best[0], best[1], best[2], best[3]) / best[4];
    }
    R.set(oR); G.set(oG); B.set(oB);
  }
  function mo(A, W, H, s) {   /* làm mờ Gauss tách hai chiều */
    var r = Math.ceil(s * 3), ker = [], t = 0, i, x, y, k;
    for (i = -r; i <= r; i++) { var v = Math.exp(-i * i / (2 * s * s)); ker.push(v); t += v; }
    ker = ker.map(function (v) { return v / t; });
    var T1 = new Float32Array(W * H), O = new Float32Array(W * H);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var a = 0; for (k = -r; k <= r; k++) a += A[y * W + Math.min(W - 1, Math.max(0, x + k))] * ker[k + r]; T1[y * W + x] = a; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var b = 0; for (k = -r; k <= r; k++) b += T1[Math.min(H - 1, Math.max(0, y + k)) * W + x] * ker[k + r]; O[y * W + x] = b; }
    return O;
  }
  function songPhuong(R, G, B, W, H, r, ss, sr) {   /* lọc song phương: làm mịn mà giữ cạnh (mắt, miệng, tóc) */
    var n = W * H, oR = new Float32Array(n), oG = new Float32Array(n), oB = new Float32Array(n), wS = [], x, y, dx, dy, i, kq = -1 / (2 * sr * sr), mu = [];
    for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) wS.push(Math.exp(-(dx * dx + dy * dy) / (2 * ss * ss)));
    for (i = 0; i < 766; i++) mu.push(Math.exp(i * i / 3 * kq));   /* bảng tra theo tổng chênh lệch ba kênh */
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; var r0 = R[i], g0 = G[i], b0 = B[i], tR = 0, tG = 0, tB = 0, tw = 0, k = 0;
      for (dy = -r; dy <= r; dy++) { var yy = y + dy; if (yy < 0) yy = 0; else if (yy >= H) yy = H - 1;
        for (dx = -r; dx <= r; dx++, k++) { var xx = x + dx; if (xx < 0) xx = 0; else if (xx >= W) xx = W - 1;
          var j = yy * W + xx, dc = Math.abs(R[j] - r0) + Math.abs(G[j] - g0) + Math.abs(B[j] - b0), w = wS[k] * mu[dc > 765 ? 765 : dc | 0];
          tR += R[j] * w; tG += G[j] * w; tB += B[j] * w; tw += w; } }
      oR[i] = tR / tw; oG[i] = tG / tw; oB[i] = tB / tw;
    }
    R.set(oR); G.set(oG); B.set(oB);
  }
  function kmeans(R, G, B, n, k) {
    var buoc = Math.max(1, Math.floor(n / 6000)), mau = [], i, j, it;
    for (i = 0; i < n; i += buoc) mau.push([R[i], G[i], B[i], .299 * R[i] + .587 * G[i] + .114 * B[i]]);
    mau.sort(function (a, b) { return a[3] - b[3]; });
    var C = []; for (j = 0; j < k; j++) { var p = mau[Math.min(mau.length - 1, Math.floor((j + .5) * mau.length / k))]; C.push([p[0], p[1], p[2]]); }
    for (it = 0; it < 10; it++) {
      var S = C.map(function () { return [0, 0, 0, 0]; });
      mau.forEach(function (p) { var bi = 0, bd = 1e18; for (j = 0; j < k; j++) { var d = (p[0] - C[j][0]) * (p[0] - C[j][0]) + (p[1] - C[j][1]) * (p[1] - C[j][1]) + (p[2] - C[j][2]) * (p[2] - C[j][2]); if (d < bd) { bd = d; bi = j; } }
        S[bi][0] += p[0]; S[bi][1] += p[1]; S[bi][2] += p[2]; S[bi][3]++; });
      for (j = 0; j < k; j++) if (S[j][3]) C[j] = [S[j][0] / S[j][3], S[j][1] / S[j][3], S[j][2] / S[j][3]];
    }
    return C;
  }
  function tuoi(c, kS, kL) {   /* tăng độ bão hòa và độ sáng cho màu kiểu hoạt hình */
    var l = .299 * c[0] + .587 * c[1] + .114 * c[2];
    return c.map(function (v) { v = l + (v - l) * kS; v = v + (255 - v) * kL; return Math.max(0, Math.min(255, v)); });
  }
  function locAnh(img, kieu) {
    var k0 = Math.min(1, 480 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)), W = Math.max(1, Math.round((img.naturalWidth || img.width) * k0)), H = Math.max(1, Math.round((img.naturalHeight || img.height) * k0));
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'); c.drawImage(img, 0, 0, W, H);
    var d = c.getImageData(0, 0, W, H), p = d.data, n = W * H, R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), L = new Float32Array(n), i, x, y;
    for (i = 0; i < n; i++) { R[i] = p[i * 4]; G[i] = p[i * 4 + 1]; B[i] = p[i * 4 + 2]; L[i] = .299 * R[i] + .587 * G[i] + .114 * B[i]; }
    if (kieu === 'chi') {   /* chì màu: lấy nét bằng phép "color dodge" giữa ảnh xám và ảnh xám đảo đã làm mờ, tô màu nhạt bên dưới */
      var I = new Float32Array(n); for (i = 0; i < n; i++) I[i] = 255 - L[i];
      var Bm = mo(I, W, H, Math.max(2, W / 120)), Rm = mo(R, W, H, 2), Gm = mo(G, W, H, 2), Bb = mo(B, W, H, 2);
      for (i = 0; i < n; i++) {
        var net = Math.min(255, L[i] * 255 / Math.max(1, 255 - Bm[i])), t = Math.pow(net / 255, 2.2), m = tuoi([Rm[i], Gm[i], Bb[i]], 1.15, .45);
        p[i * 4] = m[0] * t; p[i * 4 + 1] = m[1] * t; p[i * 4 + 2] = m[2] * t;
      }
      c.putImageData(d, 0, 0); return cv;
    }
    var truyen = kieu === 'truyen';
    var G1 = mo(L, W, H, 1.0), G2 = mo(L, W, H, 1.6);   /* nét mực: hiệu hai lớp làm mờ trên ảnh gốc */
    songPhuong(R, G, B, W, H, 4, 3, 28); songPhuong(R, G, B, W, H, 4, 3, 28); if (truyen) songPhuong(R, G, B, W, H, 4, 3, 28);
    var C = kmeans(R, G, B, n, truyen ? 8 : 16).map(function (m) { return tuoi(m, truyen ? 1.35 : 1.25, truyen ? .03 : .06); });
    var nguong = truyen ? 2.0 : 2.8, doc = truyen ? 4 : 6, net2 = new Float32Array(n);
    for (i = 0; i < n; i++) { var D = G1[i] - G2[i]; net2[i] = D < -nguong ? Math.min(1, (-D - nguong) / doc) : 0; }
    if (truyen) { var dd = new Float32Array(n); for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; dd[i] = Math.max(net2[i], x > 0 ? net2[i - 1] : 0, y > 0 ? net2[i - W] : 0); } net2 = dd; }
    var o = truyen ? 4 : 0;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; var bi = 0, bd = 1e18;
      for (var j = 0; j < C.length; j++) { var e = (R[i] - C[j][0]) * (R[i] - C[j][0]) + (G[i] - C[j][1]) * (G[i] - C[j][1]) + (B[i] - C[j][2]) * (B[i] - C[j][2]); if (e < bd) { bd = e; bi = j; } }
      var mm = C[bi], r = mm[0], g = mm[1], b = mm[2];
      if (o) { var l2 = .299 * r + .587 * g + .114 * b; if (l2 < 120) { var cx = (x % o) - o / 2 + .5, cy = (y % o) - o / 2 + .5, rd = (120 - l2) / 120 * o * .55; if (cx * cx + cy * cy < rd * rd) { r *= .62; g *= .62; b *= .62; } } }
      var a = net2[i] * .92; p[i * 4] = r * (1 - a) + 38 * a; p[i * 4 + 1] = g * (1 - a) + 30 * a; p[i * 4 + 2] = b * (1 - a) + 52 * a;
    }
    c.putImageData(d, 0, 0); return cv;
  }

  var boLoc = {};
  function coAnh() { return !!(anh && anh.complete && anh.naturalWidth); }
  function anhDung(kieu) {   /* ảnh theo kiểu đã chọn, xử lí một lần rồi giữ lại */
    if (!coAnh()) return null; if (!kieu || kieu === 'goc') return anh;
    if (!boLoc[kieu]) { try { boLoc[kieu] = locAnh(anh, kieu); } catch (e) { return anh; } }
    return boLoc[kieu];
  }
  function vungCat(src, o) {   /* ô vuông cắt từ ảnh: tâm dịch theo anhX, anhY (phần của cạnh ảnh), phóng theo anhZoom */
    var sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, z = Math.max(1, o.anhZoom || 1), side = Math.min(sw, sh) / z;
    var cx = sw / 2 + (o.anhX || 0) * sw, cy = sh / 2 + (o.anhY || 0) * sh;
    cx = Math.max(side / 2, Math.min(sw - side / 2, cx)); cy = Math.max(side / 2, Math.min(sh - side / 2, cy));
    return [cx - side / 2, cy - side / 2, side];
  }
  function duongKhung(c, x, y, d, khung) { if (khung === 'tron') { c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2, 0, 2 * PI); } else rr(c, x, y, d, d, khung === 'bo' ? d * .22 : d * .04); }
  function veAnhBe(c, o, m, x, y, d, sticker) {   /* ảnh của bé: cắt vuông, khung tròn hoặc bo góc, viền trắng kiểu sticker và viền màu nhấn */
    var src = anhDung(o.anhKieu); if (!src) return;
    var q = vungCat(src, o), khung = o.anhKhung || 'tron';
    c.save();
    if (sticker) { duongKhung(c, x, y, d, khung); c.strokeStyle = '#fff'; c.lineWidth = d * .16; c.lineJoin = 'round'; c.stroke(); }
    duongKhung(c, x, y, d, khung); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.drawImage(src, q[0], q[1], q[2], q[2], x, y, d, d); c.restore();
    duongKhung(c, x, y, d, khung); c.strokeStyle = sticker ? m.a : '#fff'; c.lineWidth = d * (sticker ? .035 : .06); c.stroke();
    if (!sticker) { c.strokeStyle = m.a; c.lineWidth = d * .022; c.stroke(); }
    c.restore();
  }

  /* ---------- Vẽ một nhãn (bản 2, 20/12) ---------- */
  function bangMau(T, o) {
    var m = {}; Object.keys(T.m).forEach(function (k) { m[k] = T.m[k]; });
    if (T.theoMon) { var cm = MAU_MON[loaiMon(o.mon)]; m.a = cm[0]; m.b = cm[1]; if (m.v) m.v = cm[0]; if (T.theoMon === 2) m.k = cm[0]; }
    if (o.mauRieng) { m.a = o.mNhan; m.b = toi(o.mNhan, .35); m.c = o.mChu; m.g = o.mNhan; if (m.v) m.v = o.mNhan; }
    if (!m.k) m.k = 'rgba(100,116,139,.7)';
    return m;
  }
  function hex3(v) { if (v.charAt(0) === '#') { var n = parseInt(v.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; } var a = v.match(/[\d.]+/g); return [+a[0], +a[1], +a[2]]; }
  function toi(v, k) { var r = hex3(v); return 'rgb(' + Math.round(r[0] * (1 - k)) + ',' + Math.round(r[1] * (1 - k)) + ',' + Math.round(r[2] * (1 - k)) + ')'; }
  function sang(v, k) { var r = hex3(v); return 'rgb(' + Math.round(r[0] + (255 - r[0]) * k) + ',' + Math.round(r[1] + (255 - r[1]) * k) + ',' + Math.round(r[2] + (255 - r[2]) * k) + ')'; }
  function heSo(ten) { return pc(ten)[7] || 1; }

  /* Bố cục tên môn: tính trước để dùng cho cả đường cắt bế và lúc vẽ chữ */
  function boTieu(c, T, o, m, W, H) {
    var R = T.tieu, x = R[0] * W, y = R[1] * H, w = R[2] * W, h = R[3] * H, ph = o.fT || T.fT, tk = T.tk || {}, phu = o.coPhu && o.phu ? o.phu : '', L = { phu: null };
    if (T.phu === 'an') phu = '';
    var s = o.mon || 'Nhãn vở'; if (o.hoa || T.hoa) s = s.toUpperCase();
    var can = o.can === 'mau' ? T.can : o.can;
    if (phu && (T.phu === 'tren' || T.phu === 'trong')) {
      var cp = Math.min(h * .2, H * .072); L.phu = { s: phu, x: can === 'trai' ? x + (T.phuDx || 0) * W : can === 'phai' ? x + w : x + w / 2, y: y + cp * .6, cs: cp, can: can, kieu: 'chu' };
      y += cp * 1.2; h -= cp * 1.2;
      if (T.kTieu) { y += h * .07; h *= .93; }   /* tên môn đã nới to: dấu thanh cao hơn, chừa thêm khoảng dưới dòng NHÃN VỞ */
    }
    if (phu && T.phu === 'duoi') { var cd = Math.min(h * .2, H * .068); h -= cd * 1.25; L.phu = { s: phu, x: x, y: y + h + cd * .85, cs: cd, can: 'trai', kieu: 'chu' }; }
    if (phu && T.phu === 'goc') { var p0 = T.phuXY || [.05, .06]; L.phu = { s: phu, x: W * p0[0], y: H * p0[1], cs: H * .06, kieu: 'nhan' }; }
    var dem = Math.max(tk.hao || 0, (tk.vien ? .12 : 0) + (tk.trong || 0) * 2, .06);
    var kT = T.kTieu || o.coT / 100, cs = h * .8 * kT, it = T.nghieng; c.font = font(ph, 1, cs, it);
    var rw = c.measureText(s).width, dong = [s];
    if (rw + dem * cs > w) {
      var tu = s.split(' ');
      if (tu.length > 1 && !T.motDong && (w / (rw + dem * cs)) * cs < h * .5 * Math.min(1, kT)) {   /* cỡ tên môn nhỏ hơn 100%: chỉ tách 2 dòng khi chữ một dòng quá nhỏ so với cỡ đã chọn */
        var cat = 1, tot = 1e9; for (var i = 1; i < tu.length; i++) { var a = tu.slice(0, i).join(' ').length, b = tu.slice(i).join(' ').length, d = Math.abs(a - b); if (d < tot) { tot = d; cat = i; } }
        dong = [tu.slice(0, cat).join(' '), tu.slice(cat).join(' ')]; cs = Math.min(h * .46 * kT, cs); c.font = font(ph, 1, cs, it);
        var mw = Math.max(c.measureText(dong[0]).width, c.measureText(dong[1]).width); if (mw + dem * cs > w) cs *= w / (mw + dem * cs);
      } else cs *= w / (rw + dem * cs);
    }
    c.font = font(ph, 1, cs, it);
    L.cs = cs; L.font = c.font; L.net = dayNet(ph); L.dong = dong.map(function (d, i) {
      var dw = c.measureText(d).width, pad = dem * cs / 2, dx = can === 'trai' ? x + pad : can === 'phai' ? x + w - dw - pad : x + (w - dw) / 2;
      if (dong.length > 1 && tk.bac && i === 1) dx += can === 'phai' ? 0 : cs * .5;
      return { s: d, x: dx, w: dw, y: dong.length > 1 ? y + h / 2 + (i - .5) * cs * 1.0 : y + h / 2 + cs * .04 };
    });
    var x0 = 1e9, x1 = -1e9; L.dong.forEach(function (d) { x0 = Math.min(x0, d.x); x1 = Math.max(x1, d.x + d.w); });
    L.cx = (x0 + x1) / 2; L.cy = y + h / 2; L.xoay = (tk.xoay || 0) * PI / 180;
    return L;
  }
  function quayTieu(c, L) { if (L.xoay) { c.translate(L.cx, L.cy); c.rotate(L.xoay); c.translate(-L.cx, -L.cy); } }
  function netTieu(c, L, lw, mau) {   /* viền dày quanh chữ tên môn (dùng cho cắt bế, viền trắng) */
    c.save(); quayTieu(c, L); c.font = L.font; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = mau; c.fillStyle = mau; c.lineWidth = lw;
    L.dong.forEach(function (d) { c.strokeText(d.s, d.x, d.y); c.fillText(d.s, d.x, d.y); }); c.restore();
  }
  function veTieu(c, T, o, m, L, W, H) {
    var tk = T.tk || {}, cs = L.cs;
    if (tk.hao) netTieu(c, L, cs * tk.hao, '#fff');
    c.save(); quayTieu(c, L); c.font = L.font; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineCap = 'round';
    var vienMau = tk.vien === 'toi' ? toi(m.a, .5) : tk.vien === 'b' ? m.b : tk.vien, trong = tk.trong || 0, vd = tk.vd || .11;
    var ngoai = (vienMau ? vd : 0) + trong * 2;
    L.dong.forEach(function (d) {
      if (tk.bong) { c.fillStyle = c.strokeStyle = 'rgba(15,23,42,.22)'; c.lineWidth = Math.max(ngoai * cs, .01); c.strokeText(d.s, d.x + cs * .05, d.y + cs * .07); c.fillText(d.s, d.x + cs * .05, d.y + cs * .07); }
      if (tk.phat) { c.save(); c.shadowColor = tk.phat; c.shadowBlur = cs * .45; c.fillStyle = tk.phat; c.fillText(d.s, d.x, d.y); c.restore(); }
      if (vienMau) { c.strokeStyle = vienMau; c.lineWidth = cs * (vd + trong * 2); c.strokeText(d.s, d.x, d.y); }
      if (trong) { c.strokeStyle = tk.trongMau || '#fff'; c.lineWidth = cs * trong * 2; c.strokeText(d.s, d.x, d.y); }
      var to = o.mauRieng && tk.to === 'cv' ? 'grad' : tk.to || 'mot', y0 = d.y - cs * .5, y1 = d.y + cs * .42;
      if (to === 'cv') {
        var xx = d.x, bo = tk.bo || CV2;
        Array.from(d.s).forEach(function (ch, i) {
          var cm = bo[i % bo.length], g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, sang(cm, .35)); g.addColorStop(.55, cm); g.addColorStop(1, toi(cm, .2));
          c.fillStyle = g; c.fillText(ch, xx, d.y); if (L.net) { c.strokeStyle = g; c.lineWidth = cs * L.net; c.strokeText(ch, xx, d.y); } xx += c.measureText(ch).width;
        });
      } else if (to === 'grad') {
        var g2 = c.createLinearGradient(0, y0, 0, y1); g2.addColorStop(0, tk.tren ? tk.tren : sang(m.a, .3)); g2.addColorStop(.5, m.a); g2.addColorStop(1, tk.duoi ? tk.duoi : m.b);
        c.fillStyle = g2; c.fillText(d.s, d.x, d.y); if (L.net) { c.strokeStyle = g2; c.lineWidth = cs * L.net; c.strokeText(d.s, d.x, d.y); }
      } else { c.fillStyle = to === 'trang' && !o.mauRieng ? '#fff' : to === 'phan' && !o.mauRieng ? 'rgba(248,250,252,.95)' : m.a; c.fillText(d.s, d.x, d.y); if (L.net) { c.strokeStyle = c.fillStyle; c.lineWidth = cs * L.net; c.strokeText(d.s, d.x, d.y); } }
      if (tk.sang) { var g3 = c.createLinearGradient(0, y0, 0, d.y); g3.addColorStop(0, 'rgba(255,255,255,.75)'); g3.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g3; c.fillText(d.s, d.x, d.y); }
      if (tk.gach) { c.strokeStyle = m.a; c.lineWidth = cs * .07; c.beginPath(); c.moveTo(d.x, d.y + cs * .46); c.quadraticCurveTo(d.x + d.w / 2, d.y + cs * .62, d.x + d.w, d.y + cs * .4); c.stroke(); }
    });
    c.restore();
    var P0 = L.phu; if (!P0) return;
    if (P0.kieu === 'nhan') {
      c.font = font('Be Vietnam Pro', 1, P0.cs); var pw = c.measureText(P0.s).width + P0.cs * 1.3, ph2 = P0.cs * 1.6;
      hop(c, P0.x - P0.cs * .25, P0.y - P0.cs * .25, pw + P0.cs * .5, ph2 + P0.cs * .5, (ph2 + P0.cs * .5) / 2, '#fff');
      hop(c, P0.x, P0.y, pw, ph2, ph2 / 2, T.phuMau || m.a); c.fillStyle = T.phuChu || '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(P0.s, P0.x + P0.cs * .65, P0.y + ph2 / 2 + P0.cs * .04);
    } else {
      c.font = font('Be Vietnam Pro', 1, P0.cs); c.textBaseline = 'middle'; c.textAlign = P0.can === 'trai' ? 'left' : P0.can === 'phai' ? 'right' : 'center';
      if ('letterSpacing' in c) c.letterSpacing = (P0.cs * .2) + 'px';
      if (T.phuHao) { c.strokeStyle = '#fff'; c.lineWidth = P0.cs * .4; c.lineJoin = 'round'; c.strokeText(P0.s, P0.x, P0.y); }
      c.fillStyle = T.phuMau || m.g; c.fillText(P0.s, P0.x, P0.y); if ('letterSpacing' in c) c.letterSpacing = '0px';
    }
  }

  /* Bóng (khối đặc) của một hình, dùng làm đường cắt bế */
  function veBong(c, key, x, y, s, goc, mau, them) {
    var L = HINH[key]; if (!L) return;
    c.save(); c.translate(x, y); if (goc) c.rotate(goc * PI / 180); c.scale(s / 100, s / 100); c.translate(-50, -50); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = c.strokeStyle = mau; var t = them * 100 / s * 2, xoay = 0;
    L.forEach(function (l) {
      if (l[0] === '#xoay') { c.save(); xoay = 1; c.translate(50, l[2]); c.rotate(l[1] * PI / 180); c.translate(-50, -l[2]); return; }
      if (l[0] === '#het') { if (xoay) c.restore(); xoay = 0; return; }
      if (l[0] === '#t') return; var co = l[2] || ''; if (co.indexOf('h') >= 0 || co.indexOf('k') >= 0) return;
      var p = p2b(l[0]); if (co.indexOf('l') >= 0) { c.lineWidth = (l[3] || 2) + 9 + t; c.stroke(p); } else { c.fill(p); c.lineWidth = 9 + t; c.stroke(p); }
    });
    c.restore();
  }

  /* Họa tiết rắc: đặt ngẫu nhiên có hạt giống, tránh vùng chữ và hình chính */
  function bam(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h || 1; }
  function vungTranh(T, W, H, nvDung, o) {
    var v = [], pad = H * .02;
    [T.tieu, o ? hopTT(T, o) : T.tt].forEach(function (r) { v.push([r[0] * W - pad, r[1] * H - pad, r[2] * W + 2 * pad, r[3] * H + 2 * pad]); });
    (T.ic || []).concat(T.deco || []).forEach(function (p) { var k = typeof p[0] === 'string' ? 1 : 0, s = p[k + 2] * H * .55; v.push([p[k] * W - s, p[k + 1] * H - s, 2 * s, 2 * s]); });
    if (nvDung) { var s2 = nvDung[3] * H * .55; v.push([nvDung[1] * W - s2, nvDung[2] * H - s2, 2 * s2, 2 * s2]); }
    if (T.phu === 'goc' && T.phuXY) v.push([T.phuXY[0] * W - pad, T.phuXY[1] * H - pad, W * .26, H * .14]);
    return v;
  }
  function veRac(c, T, o, m, W, H, nvDung) {
    var cfg = T.rac; if (!cfg || !cfg.n) return;
    var cat = loaiMon(o.mon), ds = cfg.kieu === 'mon' || !cfg.kieu ? RAC_MON[cat] || RAC_MON.khac : cfg.kieu, R = rng(bam(T.id + '|' + cat)), tranh = vungTranh(T, W, H, nvDung, o);
    var vung = cfg.vung || [[.03, .03, .94, .94]], co = (cfg.co || .07) * H, dat = [], thu = 0, bo = cfg.bo || CV2;
    while (dat.length < cfg.n && thu < 600) {
      thu++; var z = vung[Math.floor(R() * vung.length)], x = (z[0] + z[2] * R()) * W, y = (z[1] + z[3] * R()) * H, s = co * (.75 + .5 * R());
      if (tranh.some(function (r) { return x > r[0] - s * .4 && x < r[0] + r[2] + s * .4 && y > r[1] - s * .4 && y < r[1] + r[3] + s * .4; })) continue;
      if (dat.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < co * 1.6; })) continue;
      dat.push([x, y, s, ds[dat.length % ds.length], bo[Math.floor(R() * bo.length)], (R() - .5) * 50]);
    }
    dat.forEach(function (p) {
      var k = p[3], x = p[0], y = p[1], s = p[2];
      if (k.charAt(0) !== '@') {
        c.save(); c.translate(x, y); c.rotate(p[5] * PI / 180); c.font = '800 ' + s + 'px "Baloo 2", "Be Vietnam Pro", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.strokeStyle = '#fff'; c.lineWidth = s * .3; c.strokeText(k, 0, 0); c.strokeStyle = toi(p[4], .35); c.lineWidth = s * .08; c.strokeText(k, 0, 0);
        var g = c.createLinearGradient(0, -s * .5, 0, s * .4); g.addColorStop(0, sang(p[4], .35)); g.addColorStop(1, p[4]); c.fillStyle = g; c.fillText(k, 0, 0); c.restore(); return;
      }
      var mm = { a: p[4], b: toi(p[4], .3) };
      if (k === '@cham') { c.fillStyle = p[4]; c.beginPath(); c.arc(x, y, s * .2, 0, 2 * PI); c.fill(); return; }
      if (k === '@bot') { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = s * .08; c.beginPath(); c.arc(x, y, s * .25, 0, 2 * PI); c.stroke(); return; }
      var map = { '@sao': ['sao', .7], '@lap': ['lap', .7], '@tim': ['tim', .6], '@la': ['la', .7], '@hoa': ['hoa', .7], '@not': ['not', .8], '@may': ['may', .9] }[k];
      if (map) veIcon(c, map[0], x, y, s * map[1], k === '@sao' || k === '@lap' ? { a: p[4] } : mm, p[5], k === '@lap');
    });
  }

  /* Dòng thông tin: chấm đầu dòng, nhãn, dòng kẻ, chữ điền */
  function cacDong(o) {
    var b = o.bat, d = [];
    if (b.truong) d.push(['truong']); if (b.ten) d.push(['ten']);
    if (b.lop && b.nam) d.push(['lop', 'nam']); else if (b.lop) d.push(['lop']); else if (b.nam) d.push(['nam']);
    ['gv', 'sdt', 'to', 'ghi'].forEach(function (k) { if (b[k]) d.push([k]); });
    (o.them || []).forEach(function (t, i) { if (t.bat && (t.nhan || '').trim()) d.push(['x' + i]); });
    return d;
  }
  function veDau(c, kieu, x, y, s, mau) {
    c.save(); c.translate(x, y);
    if (kieu === 'sao') { c.beginPath(); for (var i = 0; i < 10; i++) { var g = -PI / 2 + i * PI / 5, r = i % 2 ? s * .22 : s * .5; c.lineTo(r * Math.cos(g), r * Math.sin(g)); } c.closePath();
      c.fillStyle = mau; c.fill(); c.strokeStyle = toi(mau, .3); c.lineWidth = s * .06; c.lineJoin = 'round'; c.stroke(); }
    else if (kieu === 'tim') { c.scale(s / 100, s / 100); c.translate(-50, -55); c.fillStyle = mau; c.fill(p2b(HINH.tim[0][0])); }
    else if (kieu === 'la') { c.rotate(-PI / 4); c.fillStyle = mau; c.beginPath(); c.ellipse(0, 0, s * .45, s * .22, 0, 0, 2 * PI); c.fill(); }
    else { c.fillStyle = mau; c.beginPath(); c.arc(0, 0, s * .26, 0, 2 * PI); c.fill(); }
    c.restore();
  }
  /* ---------- Vị trí khối thông tin (bản 25, 21/12): dời ngang/dọc, đổi bề rộng; chỉnh chung (S.ttD) hoặc riêng từng mẫu (S.ttMau[id mẫu vẽ ra]) ----------
     x, y: % bề ngang / bề cao nhãn (âm = sang trái / lên); r: % bề rộng khối, giữ mép trái. Mẫu sticker tính theo sticker đúng môn đang vẽ. */
  var VT0 = { x: 0, y: 0, r: 100 }, VT_X = 30, VT_R = [60, 140];
  function vtSach(v) { v = v || {}; return { x: Math.max(-VT_X, Math.min(VT_X, Math.round(+v.x || 0))), y: Math.max(-VT_X, Math.min(VT_X, Math.round(+v.y || 0))), r: Math.max(VT_R[0], Math.min(VT_R[1], Math.round(+v.r || 100))) }; }
  function vtCua(o, T) { var r = o.ttMau && T && T.id && o.ttMau[T.id]; return r || o.ttD || VT0; }
  function vtGoc(v) { return !v || (!v.x && !v.y && (v.r || 100) === 100); }
  function hopTT(T, o) { var R = T.tt, v = vtCua(o, T); if (vtGoc(v)) return R; return [R[0] + (v.x || 0) / 100, R[1] + (v.y || 0) / 100, R[2] * (v.r || 100) / 100, R[3]]; }
  function veTT(c, T, o, m, W, H, anhONv) {
    var R = hopTT(T, o), x = R[0] * W, y = R[1] * H, w = R[2] * W, h = R[3] * H, NH = NHAN[o.nn] || NHAN.vi, pC = o.fC || T.fC, pV = o.fC || T.fV || T.fC, nk = T.nhan || {};
    var pN0 = nk.f || T.fC, pN = o.fN || pN0;   /* phông nhãn dòng (Trường, Họ và tên…) chọn riêng, không theo phông nội dung */
    if (o.ghiHop) { var tf = c.getTransform ? c.getTransform() : null; if (tf) o.ghiHop({ x0: tf.a * x + tf.e, y0: tf.d * y + tf.f, x1: tf.a * (x + w) + tf.e, y1: tf.d * (y + h) + tf.f, W: tf.a * W, H: tf.d * H, id: T.id }); }   /* khung xem trước: ghi chỗ khối thông tin để kéo thả */
    if (o.vienHop) { c.save(); c.setLineDash([H * .02, H * .015]); c.lineWidth = Math.max(.2, H * .006); c.strokeStyle = 'rgba(27,98,232,.9)'; c.fillStyle = 'rgba(27,98,232,.06)'; rr(c, x - H * .015, y - H * .01, w + H * .03, h + H * .02, H * .02); c.fill(); c.stroke(); c.restore(); }
    if (coAnh() && !anhONv) {
      var s = Math.min(h, w * .3) * o.anhCo / 100, ax = x, ay = y + (h - s) / 2;
      veAnhBe(c, o, m, ax, ay, s, false);
      x += s + H * .05; w -= s + H * .05;
    }
    var ds = cacDong(o); if (!ds.length) return;
    var wD = T.ttPhai ? Math.max(w * .6, Math.min(w, T.ttPhai * W - x)) : w;   /* sticker: dòng cuối dừng trước hình trang trí ở góc dưới phải */
    function tenNhan(k) { if (k.charAt(0) === 'x') return (o.them[+k.slice(1)] || {}).nhan || ''; return NH[k]; }
    var ke2 = o.ke === 'mau' ? (T.keLien ? 'lien' : 'cham') : o.ke, dam = o.dam ? 1 : 0, kv = heSo(pV), kn = o.fN ? heSo(o.fN) / heSo(pN0) : 1, dau = T.dau, lan;
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    function fNhan(cs) { return font(pN, nk.dam === 0 ? 0 : nk.dam ? 1 : 0, cs, o.nghieng); }
    function fGT(cs) { return font(pV, dam, cs, o.nghieng); }
    function doRong(k, f) { c.font = fNhan(f); return c.measureText(tenNhan(k) + (nk.haiCham === 0 ? '' : ':')).width; }
    function giaTri(k) { if (o.che !== 'dien') return ''; if (k.charAt(0) === 'x') return String((o.them[+k.slice(1)] || {}).gt || ''); return String(o.tt[k] || ''); }
    function rongGT(k, f) { var v = giaTri(k); if (!v) return 0; c.font = fGT(f); return c.measureText(v).width; }
    function cao(n) { return Math.min(h / n, H * .15 * o.gian / 100); }
    /* Đo một cách xếp dòng với cỡ nhãn fN, cỡ nội dung fV: k = hệ số phải thu nhỏ để vừa bề ngang và bề cao khung (1 = vừa); cap = dòng ghép (Lớp + Năm học) chật nhất */
    var coND = .8;
    function thu(lay, fN, fV, cu) {   /* cu = 1: phép thử cũ (chỉ xét dòng ghép), dùng tìm cách xếp gốc của mẫu; cu = 2: phép thử mới nhưng dòng cuối tính đủ bề ngang */
      var rh = cao(lay.length), dw = dau ? fN * 1.25 : 0, gap = fN * .45, lw = 0, kW = 9, kx = 9, cap = -1;
      lay.forEach(function (r) { lw = Math.max(lw, doRong(r[0], fN)); });
      lay.forEach(function (r, i) {
        var can, v1 = rongGT(r[0], fV);
        if (cu === 1) { if (r.length === 2) can = dw + lw + gap + Math.max(v1 + fN * .6, fN * 2.6) + fN * .8 + (dau ? fN * 1.1 : 0) + doRong(r[1], fN) + gap + Math.max(rongGT(r[1], fV), fN * 5); else return; }
        var cuoi = !cu && i === lay.length - 1 && wD < w, co = cu ? .8 : coND;   /* dòng cuối bị hình trang trí lấn (sticker): tính theo bề ngang còn lại */
        if (cu === 1) { }
        else if (r.length === 1) can = dw + lw + gap + (v1 ? v1 * co + fV * .3 : fV * 4);   /* nội dung dài được co riêng tối đa 20%, hơn nữa thì thu cả khối cho nhãn và nội dung cân nhau */
        else { var v2 = rongGT(r[1], fV); can = dw + lw + gap + Math.max(v1 ? v1 + fN * .6 : 0, fN * (v1 ? 2.6 : 3.2)) + fN * .8 + dw + doRong(r[1], fN) + gap + (v2 ? v2 * co + fV * .3 : fV * 4); }
        var q = (cuoi ? wD : w) / can; kW = Math.min(kW, q); if (r.length === 2 && q < kx) { kx = q; cap = i; }
      });
      return { k: Math.min(1, kW, rh / (Math.max(fN, Math.min(fV, rh / 1.15)) * 1.22)), cap: kx < 1 ? cap : -1 };   /* nội dung to hơn dòng thì tự thu riêng nội dung (bên dưới), không kéo nhãn dòng nhỏ theo */
    }
    /* Cỡ gốc (ứng với 100%): giữ đúng cách mẫu tự xếp như trước */
    var lay0 = ds.slice(), fB = 1.4, coGhep = 1;
    for (lan = 0; lan < 6; lan++) {
      fB = Math.max(1.4, cao(lay0.length) * .44 * coGhep); var lw0 = 0; lay0.forEach(function (r) { lw0 = Math.max(lw0, doRong(r[0], fB)); });
      if (lw0 > w * .42) fB *= w * .42 / lw0;
      var r0 = thu(lay0, fB, fB * 1.08 * kv, 1); if (r0.cap < 0) break;
      if (T.ghep && coGhep > .6) { coGhep *= .9; continue; }   /* sticker: giữ Lớp và Năm học chung một dòng như mẫu gốc, chữ nhỏ lại chút */
      lay0.splice(r0.cap, 1, [lay0[r0.cap][0]], [lay0[r0.cap][1]]);
    }
    var dung = Math.min(1, thu(lay0, fB, fB * 1.08 * kv, 2).k);   /* độ chật sẵn có của mẫu ở cỡ 100% (không tính phần dòng cuối bị hình lấn): không tính là lỗi */
    /* Cỡ người dùng chọn: cả khối × riêng nhãn dòng / riêng nội dung; chữ to không vừa thì tách dòng ghép trước, vẫn chật mới thu cả khối (giữ tỉ lệ) */
    var sN = o.coC / 100 * (o.coN || 100) / 100, sV = o.coC / 100 * (o.coV || 100) / 100, fN = fB * kn * sN, fV = fB * 1.08 * kv * sV, tot = null;
    coND = sV > sN * 1.05 ? .55 : .8;   /* nội dung điền được chọn to hơn nhãn dòng: cho nội dung dài tự co riêng trên dòng nhiều hơn, giữ cỡ nhãn dòng */
    var lay = (Math.max(sN, sV) < .85 ? ds : lay0).slice();   /* chữ nhỏ hẳn thì Lớp – Năm học được ghép lại một dòng; từ 85% trở lên giữ cách xếp gốc của mẫu */
    for (lan = 0; lan < 6; lan++) {
      var r1 = thu(lay, fN, fV), k1 = Math.min(1, r1.k / dung);
      if (!tot || k1 > tot.k + .02) tot = { lay: lay.slice(), k: k1 };
      if (k1 >= .999 || r1.cap < 0 || (T.ghep && k1 >= .9)) break;
      lay.splice(r1.cap, 1, [lay[r1.cap][0]], [lay[r1.cap][1]]);
    }
    ds = tot.lay; fN *= tot.k; fV *= tot.k; fV = Math.min(fV, cao(ds.length) / 1.15);   /* nội dung không cao quá dòng */
    var fM = Math.max(fN, Math.min(fV / 1.08 / kv, fN * 1.35)), rh = cao(ds.length), y0 = y + (h - rh * ds.length) / 2, dw = dau ? fN * 1.25 : 0, gap = fN * .45, lw = 0;
    ds.forEach(function (r) { lw = Math.max(lw, doRong(r[0], fN)); });
    var vx0 = x + dw + lw + gap, mauN = o.mN || (nk.mau === 'a' ? m.a : nk.mau || m.c), mauV = o.mV || m.g;
    var mauDau = T.dauMau || ['#f59e0b', '#22c55e', '#38bdf8', '#a855f7', '#f43f5e', '#f97316'], soDau = 0;
    function ke1(x1, x2, yb) {
      if (ke2 === 'an' || x2 - x1 < fM) return; c.beginPath(); c.moveTo(x1, yb + fM * .3); c.lineTo(x2, yb + fM * .3); c.strokeStyle = m.k; c.lineWidth = Math.max(.12, fM * .06);
      if (ke2 === 'cham') { c.setLineDash([.01, fM * .24]); c.lineCap = 'round'; c.lineWidth = Math.max(.2, fM * .1); } c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
    }
    function nhan(k, x1, yb, canPhai) {
      if (dau) { veDau(c, dau, x1 + fN * .5, yb - fN * .32, fN * 1.05, mauDau[soDau++ % mauDau.length]); x1 += dw; }
      c.font = fNhan(fN); c.fillStyle = mauN; var t = tenNhan(k) + (nk.haiCham === 0 ? '' : ':');
      var nd = dayNet(pN); if (nd) { c.strokeStyle = c.fillStyle; c.lineWidth = fN * nd; c.lineJoin = 'round'; }
      if (canPhai) { c.textAlign = 'right'; c.fillText(t, x1 + lw, yb); if (nd) c.strokeText(t, x1 + lw, yb); c.textAlign = 'left'; } else { c.fillText(t, x1, yb); if (nd) c.strokeText(t, x1, yb); }
    }
    function viet(v, x1, x2, yb) {
      if (!v) return; var vf = fV; c.font = fGT(vf); var vw = c.measureText(v).width, max = x2 - x1 - fM * .15;
      if (vw > max) { vf *= Math.max(.5, max / vw); c.font = fGT(vf); } c.fillStyle = mauV; c.fillText(v, x1 + fM * .12, yb); var nv2 = dayNet(pV); if (nv2) { c.strokeStyle = mauV; c.lineWidth = vf * nv2; c.lineJoin = 'round'; c.strokeText(v, x1 + fM * .12, yb); }
    }
    ds.forEach(function (r, i) {
      var yb = y0 + rh * (i + .5) + fM * .36, xe = x + (i === ds.length - 1 ? wD : w);
      nhan(r[0], x, yb, nk.phai);
      if (r.length === 1) { ke1(vx0, xe, yb); viet(giaTri(r[0]), vx0, xe, yb); return; }
      var v1 = giaTri(r[0]); c.font = fGT(fV);
      var x1e = vx0 + Math.max(v1 ? c.measureText(v1).width + fN * .6 : 0, fN * (v1 ? 2.6 : 3.2)), x2 = x1e + fN * .8, l2 = doRong(r[1], fN);
      ke1(vx0, x1e, yb); viet(v1, vx0, x1e, yb);
      nhan(r[1], x2, yb, false); var x3 = x2 + dw + l2 + gap;
      ke1(x3, xe, yb); viet(giaTri(r[1]), x3, xe, yb);
    });
  }

  function nhanVat(T, o) { if (!T.nv) return null; var v = o.nv || 'mau'; if (v === 'an') return null; var n = T.nv.slice(); if (v === 'trai') n[0] = 'betrai'; else if (v === 'gai') n[0] = 'begai'; else if (v === 'anh' && coAnh()) n[0] = '#anh'; return n; }
  function veNv(c, o, m, nv, W, H) { if (nv[0] === '#anh') { var d = H * nv[3] * .86 * (o.anhCo || 100) / 100; veAnhBe(c, o, m, W * nv[1] - d / 2, H * nv[2] - d / 2, d, true); } else veHinh(c, nv[0], W * nv[1], H * nv[2], H * nv[3], m, nv[4] || 0); }
  var TIEU_MAX = {"t01":[0.05,0.03,0.59,0.51],"t02":[0.29,0.06,0.55,0.84],"t03":[0.38,0.03,0.56,0.59],"t04":[0.34,0.05,0.63,0.92],"t05":[0.16,0.02,0.71,0.5],"t06":[0.32,0.03,0.66,0.36],"t07":[0.03,0.17,0.69,0.28],"t08":[0.03,0.03,0.8,0.37],"t09":[0.2,0.03,0.63,0.38],"t10":[0.16,0.07,0.79,0.66],"t11":[0.06,0.03,0.76,0.38],"t12":[0.2,0.08,0.75,0.38],"t13":[0.03,0.03,0.76,0.33],"t14":[0.03,0.03,0.67,0.94],"t15":[0.09,0.03,0.71,0.4],"t16":[0.19,0.03,0.63,0.39],"t17":[0.18,0.03,0.64,0.91],"t18":[0.18,0.02,0.64,0.76],"t19":[0.18,0.03,0.64,0.75],"t20":[0.03,0.03,0.61,0.37],"t21":[0.16,0.03,0.64,0.37],"t22":[0.13,0.03,0.68,0.36],"t23":[0.04,0.03,0.72,0.36],"t24":[0.15,0.03,0.67,0.39],"t25":[0.03,0.03,0.84,0.37],"t26":[0.26,0.03,0.72,0.94],"t27":[0.14,0.03,0.74,0.94],"t28":[0.2,0.04,0.6,0.38],"t29":[0.27,0.03,0.71,0.94],"t30":[0.04,0.06,0.92,0.69]};   /* vùng nền trơn quanh ô tên môn của mẫu vẽ (đo bằng do_tieu.py, bản 14): tên môn to hơn 100% chỉ nới trong vùng này */
  function noTieu(T, o) {   /* Cỡ tên môn trên 100%: nới ô tên môn trong vùng nền trơn của mẫu (không lấn hình, huy hiệu, mảng màu); ô đè lên khối thông tin thì đẩy khối lùi tối đa 30% */
    var k = o.coT / 100, R = T.tieu, Q = T.tt, Z = TIEU_MAX[T.id]; if (k <= 1.001 || !R || !Q) return T;
    if (!Z) Z = R; var cach = .02;   /* chừa khoảng với hình, viền, mảng màu chặn vùng trống (mép nhãn thì không cần) */
    Z = [Z[0] > .035 ? Z[0] + cach : Z[0], Z[1] > .035 ? Z[1] + cach : Z[1], Z[2], Z[3]]; Z[2] = Math.max(0, Z[2] - (Z[0] + Z[2] < .965 ? cach : 0) - (Z[0] - (TIEU_MAX[T.id] || R)[0])); Z[3] = Math.max(0, Z[3] - (Z[1] + Z[3] < .965 ? cach : 0) - (Z[1] - (TIEU_MAX[T.id] || R)[1]));
    var can = o.can === 'mau' ? T.can : o.can, x0 = R[0], x1 = R[0] + R[2], y0 = R[1], y1 = R[1] + R[3], cy = (y0 + y1) / 2;
    var lo = Math.min(x0, Z[0]), hi = Math.max(x1, Z[0] + Z[2]), tLim = Math.min(y0, Z[1]), bLim = Math.max(y1, Z[1] + Z[3]);
    var ngang = Math.min(x1, Q[0] + Q[2]) - Math.max(x0, Q[0]) > .05, trenTT = ngang && y1 <= Q[1] + .06, duoiTT = ngang && !trenTT && y0 >= Q[1] + Q[3] - .06;
    if (trenTT) bLim = Math.min(bLim, Q[1] + Q[3] * .3); if (duoiTT) tLim = Math.max(tLim, Q[1] + Q[3] * .7);
    var w2 = Math.min(R[2] * k, hi - lo), nx = can === 'trai' ? x0 : can === 'phai' ? x1 - w2 : (x0 + x1) / 2 - w2 / 2;
    nx = Math.min(Math.max(nx, lo), hi - w2);
    var h2 = Math.min(R[3] * k, bLim - tLim), ny = Math.min(Math.max(cy - h2 / 2, tLim), bLim - h2), tt2 = Q;
    if (trenTT && ny + h2 > Q[1] - .01) { var lan = ny + h2 - (Q[1] - .01); tt2 = [Q[0], Q[1] + lan, Q[2], Q[3] - lan]; }
    if (duoiTT && ny < Q[1] + Q[3] + .01) { var lan2 = Q[1] + Q[3] + .01 - ny; tt2 = [Q[0], Q[1], Q[2], Q[3] - lan2]; }
    var T2 = Object.create(T); T2.tieu = [nx, ny, w2, h2]; T2.kTieu = Math.min(k * R[3] / h2, o.coPhu && (T.phu === 'tren' || T.phu === 'trong') ? 1.08 : 1.18); T2.tt = tt2; return T2;   /* chữ lấy theo ô đã nới; ô không cao thêm được thì chữ vẫn to thêm tới 18% trong ô */
  }
  function veNhan(c, T, o, X, Y, W, H) {
    if (T.sk) T = anhBo(T, o.mon);
    if (T.anh) return veNhanAnh(c, T, o, X, Y, W, H);
    var T0 = T; T = noTieu(T, o);
    var m = bangMau(T, o), r = o.bo >= 0 ? o.bo : T.bo, cat = loaiMon(o.mon), hm = HINH_MON2[cat] || HINH_MON2.khac, nv = nhanVat(T, o);
    c.save(); c.translate(X, Y);
    var L = boTieu(c, T, o, m, W, H);
    rr(c, 0, 0, W, H, T.dan ? 0 : r); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    if (T.dan) {   /* nhãn kiểu sticker cắt bế: đường cắt bao quanh khung, chữ tên môn và hình nhô ra */
      var D = T.dan, dx = D[0] * W, dy = D[1] * H, dw = D[2] * W, dh = D[3] * H, dr = r, vc = Math.max(.22, H * .004), ds = [];
      (T.danHinh || []).forEach(function (k) { if (typeof k === 'string' && k.charAt(0) === 'd' && T.deco[+k.slice(1)]) { var q = T.deco[+k.slice(1)]; ds.push([q[0], q[1], q[2], q[3], q[4] || 0]); } if (k === 'nv' && nv) ds.push([nv[0], nv[1], nv[2], nv[3], nv[4] || 0]); if (typeof k === 'number' && T.ic[k]) ds.push([hm[T.ic[k][4] === undefined ? k : T.ic[k][4]], T.ic[k][0], T.ic[k][1], T.ic[k][2], T.ic[k][3] || 0]); });
      [['rgba(15,23,42,.08)', vc * 3, H * .012], ['#cbd5e1', vc, 0], ['#fff', 0, 0]].forEach(function (b) {
        c.save(); c.translate(0, b[2]); c.fillStyle = b[0]; rr(c, dx - b[1], dy - b[1], dw + 2 * b[1], dh + 2 * b[1], dr + b[1]); c.fill();
        if (T.tk && T.tk.hao) netTieu(c, L, L.cs * T.tk.hao + 2 * b[1], b[0]);
        ds.forEach(function (h) {
          if (h[0] === '#anh') { var d0 = h[3] * H * .86 * (o.anhCo || 100) / 100, e = d0 * .08 + b[1]; duongKhung(c, h[1] * W - d0 / 2 - e, h[2] * H - d0 / 2 - e, d0 + 2 * e, o.anhKhung || 'tron'); c.fill(); }
          else veBong(c, h[0], h[1] * W, h[2] * H, h[3] * H, h[4], b[0], b[1]); });
        c.restore();
      });
    }
    try { T.ve(c, W, H, m, r); } catch (e) { if (window.console) console.error(e); }
    veRac(c, T, o, m, W, H, nv);
    (T.deco || []).forEach(function (p) { veHinh(c, p[0], W * p[1], H * p[2], H * p[3], p[5] || m, p[4] || 0); });
    (T.ic || []).forEach(function (p, i) { veHinh(c, hm[p[4] === undefined ? i : p[4]], W * p[0], H * p[1], H * p[2], m, p[3] || 0); });
    if (nv) veNv(c, o, m, nv, W, H);
    veTieu(c, T, o, m, L, W, H); veTT(c, T, o, m, W, H, nv && nv[0] === '#anh');
    if (T0.tren) T0.tren(c, W, H, m, r);
    c.restore(); c.restore();
  }
  function duLieu(o) { var d = {}; Object.keys(S).forEach(function (k) { d[k] = S[k]; }); if (o) Object.keys(o).forEach(function (k) { d[k] = o[k]; }); d.dsMon = S.mon; d.mon = (o && o.mon !== undefined) ? o.mon : S.tt.mon; d.tt = S.tt;
    if (o && (o.ten || o.lop)) { d.tt = Object.assign({}, S.tt); if (o.ten) d.tt.ten = o.ten; if (o.lop) d.tt.lop = o.lop; }   /* in cả lớp: mỗi nhãn một tên */
    return d; }

  /* ---------- Giao diện ---------- */
  function phongDung() { var ds = {}; if (S.fT) ds[S.fT] = 1; if (S.fC) ds[S.fC] = 1; if (S.fN) ds[S.fN] = 1; M.forEach(function (t) { if (!S.fT) ds[t.fT] = 1; if (!S.fC) { ds[t.fC] = 1; if (t.fV) ds[t.fV] = 1; } if (!S.fN && t.nhan && t.nhan.f) ds[t.nhan.f] = 1; }); ds['Be Vietnam Pro'] = 1; return Object.keys(ds); }
  /* Bảng chọn phông có ảnh xem trước; rê chuột (hoặc chuyển tiêu điểm) lên một phông thì khung xem trước đổi thử phông đó */
  var tamPhong = null;
  function viTri(i) { return (i / (PHONG.length - 1) * 100).toFixed(4) + '%'; }   /* ô thứ i trong ảnh xem trước, co giãn theo bề rộng ô */
  function dungBangPhong(id) {
    var b = $(id + 'Bang'); if (b.dataset.xong) return; b.dataset.xong = '1';
    b.innerHTML = '<div class="nv-pl"><button type="button" class="nv-po" data-f=""><span class="nv-pa nv-pa-mau">Theo mẫu</span><small>Phông có sẵn của mẫu</small></button></div>'
      + NHOM_PHONG.map(function (n) {
        return '<p class="nv-pg">' + n[1] + '</p><div class="nv-pl">' + PHONG.map(function (p, i) {
          return p[4] !== n[0] ? '' : '<button type="button" class="nv-po" data-f="' + p[0] + '"><span class="nv-pa" style="background-position:0 ' + viTri(i) + '" aria-hidden="true"></span><small>' + p[3] + '</small></button>';
        }).join('') + '</div>';
      }).join('');
  }
  function nutPhong() {
    var T = THEO_ID[S.mau];
    [['nvFT', S.fT, T.fT], ['nvFN', S.fN, (T.nhan && T.nhan.f) || T.fC], ['nvFC', S.fC, T.fV || T.fC]].forEach(function (x) {
      var ten = x[1] || x[2], b = $(x[0]); if (!b) return;
      b.querySelector('.nv-pa').style.backgroundPosition = '0 ' + viTri(PHONG.indexOf(pc(ten)));
      b.querySelector('.nv-pt').textContent = x[1] ? pc(x[1])[3] : 'Theo mẫu: ' + pc(x[2])[3];
      var bang = $(x[0] + 'Bang'); if (bang.dataset.xong) bang.querySelectorAll('[data-f]').forEach(function (o) { o.setAttribute('aria-pressed', String(o.dataset.f === x[1])); });
    });
  }
  function dongBangPhong() { ['nvFT', 'nvFN', 'nvFC'].forEach(function (k) { $(k + 'Bang').hidden = true; $(k).setAttribute('aria-expanded', 'false'); }); if (tamPhong) { tamPhong = null; veLai(); } }
  var henLuu = 0, henThu = 0, khung = 0;
  function luu() { clearTimeout(henLuu); henLuu = setTimeout(function () { TI.luu('nhan-vo', S); }, 300); }
  function veLai() { verTuy++; clearTimeout(henTuy); henTuy = setTimeout(veAnhTuy, 320); demThemIn(); if (khung) return; khung = requestAnimationFrame(function () { khung = 0; veXem(); }); clearTimeout(henThu); henThu = setTimeout(veThuVien, 220); if (window.nvpVe) window.nvpVe(); if (veHopVt) { clearTimeout(henHopVt); henHopVt = setTimeout(function () { if (veHopVt) veHopVt(); }, 80); } }
  function veXem() {
    var cv = $('nvXem'); if (!cv) return; cv.parentNode.style.setProperty('--tl', (S.w / S.h).toFixed(4)); var T = THEO_ID[S.mau], dpr = Math.min(3, window.devicePixelRatio || 1), cw = cv.parentNode.clientWidth - 2, k = cw / S.w;
    var ch = S.h * k; cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    var o = {}; if (tamPhong) o[tamPhong.k] = tamPhong.f;
    hopXem = null; o.ghiHop = function (h) { hopXem = h; }; if (vtSang) o.vienHop = 1;   /* khối thông tin: nhớ chỗ để kéo thả, rê chuột vào thì hiện khung */
    var c = cv.getContext('2d'); c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); c.clearRect(0, 0, S.w, S.h); veNhan(c, T, duLieu(o), 0, 0, S.w, S.h); napVt();
    $('nvTenMau').textContent = (M.indexOf(T) + 1) + '. ' + T.ten; document.querySelectorAll('#nvXemMon [data-mon]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mon === S.tt.mon)); }); $('nvCo').textContent = S.w + ' × ' + S.h + ' mm';
    var sao = S.sao.indexOf(S.mau) >= 0; $('nvSao').setAttribute('aria-pressed', sao); $('nvSao').innerHTML = sao ? '★<span class="nv-an-nho"> Đã gắn sao</span>' : '☆<span class="nv-an-nho"> Gắn sao</span><span class="nv-an-dd"> mẫu này</span>'; $('nvSao').setAttribute('aria-label', sao ? 'Bỏ sao mẫu này' : 'Gắn sao mẫu này');
  }
  function loc() {
    var q = boDau($('nvTim').value.trim()), nh = S.nhom;
    return M.filter(function (t) {
      if (nh === 'sao' && S.sao.indexOf(t.id) < 0) return false; if (nh && nh !== 'sao' && t.nhom !== nh) return false;
      if (!q) return true; var ten = boDau(t.ten + ' ' + NHOM.filter(function (n) { return n[0] === t.nhom; })[0][1]); return q.split(/\s+/).every(function (w) { return ten.indexOf(w) >= 0; });
    });
  }
  function dungThuVien() {
    var ds = loc();
    $('nvThu').innerHTML = ds.length ? ds.map(function (t) {
      return '<div class="nv-thu" data-mau="' + t.id + '"><button type="button" class="nv-thu-chon" aria-pressed="' + (t.id === S.mau) + '" aria-label="Chọn mẫu ' + TI.e(t.ten) + '"><canvas></canvas><span>' + (M.indexOf(t) + 1) + '. ' + TI.e(t.ten) + '</span></button>'
        + '<button type="button" class="nv-thu-sao" aria-pressed="' + (S.sao.indexOf(t.id) >= 0) + '" aria-label="Gắn sao ' + TI.e(t.ten) + '">' + (S.sao.indexOf(t.id) >= 0 ? '★' : '☆') + '</button></div>';
    }).join('') : '<p class="nv-rong">' + (S.nhom === 'sao' ? 'Chưa gắn sao mẫu nào. Bấm ☆ ở góc mỗi mẫu để thêm vào Yêu thích.' : 'Không có mẫu phù hợp từ khóa.') + '</p>';
    $('nvDem').textContent = ds.length + '/' + M.length + ' mẫu';
    veThuVien();
  }
  function veThuVien() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), d = duLieu();
    document.querySelectorAll('#nvThu .nv-thu').forEach(function (el) {
      var cv = el.querySelector('canvas'), T = THEO_ID[el.dataset.mau], cw = cv.parentNode.clientWidth - 12 || 200, k = cw / S.w;
      cv.style.width = cw + 'px'; cv.style.height = S.h * k + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(S.h * k * dpr);
      var c = cv.getContext('2d'); c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); veNhan(c, T, T.sk ? Object.assign({}, d, { mon: T.monGoc }) : d, 0, 0, S.w, S.h);
    });
  }
  function chon(id) { var T0 = THEO_ID[id]; if (T0 && T0.sk && chuanMon(S.tt.mon) !== chuanMon(T0.monGoc)) { S.tt.mon = T0.monGoc; $('nvMon').value = S.tt.mon; }   /* bấm sticker môn nào thì tên môn theo môn đó */
    S.mau = id; luu(); nutPhong(); dongBoMauPhan(); document.querySelectorAll('#nvThu .nv-thu-chon').forEach(function (b) { b.setAttribute('aria-pressed', b.parentNode.dataset.mau === id); }); veLai(); }
  function doiSao(id) { var i = S.sao.indexOf(id); if (i >= 0) S.sao.splice(i, 1); else { S.sao.push(id); TI.am.ting(); } luu(); dungThuVien(); veXem(); if (window.nvpVe) window.nvpVe(); }

  function napO() {
    ['truong', 'ten', 'lop', 'nam', 'gv', 'sdt', 'to', 'ghi'].forEach(function (k) { $('nvO_' + k).value = S.tt[k] || ''; $('nvB_' + k).checked = !!S.bat[k]; });
    $('nvMon').value = S.tt.mon; $('nvPhu').value = S.phu; $('nvCoPhu').checked = !!S.coPhu;
    nutPhong(); $('nvCoT').value = S.coT; $('nvCoC').value = S.coC; $('nvCoN').value = S.coN; $('nvCoV').value = S.coV; $('nvGian').value = S.gian; dongBoMauPhan();
    $('nvMauRieng').checked = !!S.mauRieng; $('nvMNhan').value = S.mNhan; $('nvMChu').value = S.mChu; $('nvBoMau').checked = S.bo < 0; $('nvBo').value = S.bo < 0 ? 3 : S.bo;
    $('nvW').value = S.w; $('nvH').value = S.h; $('nvLe').value = S.le; $('nvGap').value = S.gap; $('nvCat').checked = !!S.cat; if ($('nvDauChan')) $('nvDauChan').checked = S.dauChan !== 0; $('nvAnhCo').value = S.anhCo;
    document.querySelectorAll('[data-nv]').forEach(function (g) { var k = g.dataset.nv, v = k === 'kt' ? S.w + 'x' + S.h : String(S[k]); g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', v === b.dataset.v); }); });   /* cỡ nhãn: sáng nút trùng rộng × cao, kể cả khi đã gõ tay */
    $('nvAnhZoom').value = Math.round((S.anhZoom || 1) * 100);
    nhanO(); dongBoMau(); veDoTrang(); veMon(); if ($('nvpDsLop')) $('nvpDsLop').value = S.dsLop || ''; veThem(); capNhatAnh(true); $('nvBo').disabled = S.bo < 0;
  }
  function nhanO() { var NH = NHAN[S.nn]; Object.keys(NH).forEach(function (k) { var el = document.querySelector('[for="nvO_' + k + '"]'); if (el) el.textContent = NH[k]; }); }
  function dongBoMau() { $('nvMNhan').disabled = $('nvMChu').disabled = !S.mauRieng; dongBoMauPhan(); }
  function hexMau(v) { try { var r = hex3(v); return '#' + r.map(function (n) { return ('0' + Math.max(0, Math.min(255, Math.round(n))).toString(16)).slice(-2); }).join(''); } catch (e) { return '#1f2937'; } }
  function dongBoMauPhan() {   /* ô màu riêng của nhãn dòng / nội dung: chưa tích thì hiện (mờ) màu mẫu đang dùng */
    var T = THEO_ID[S.mau], m = bangMau(T, duLieu()), nk = T.nhan || {}, mn = nk.mau === 'a' ? m.a : nk.mau || m.c;
    [['nvMN', 'mN', mn], ['nvMV', 'mV', m.g]].forEach(function (p) { var b = $(p[0] + 'Bat'); if (!b) return; b.checked = !!S[p[1]]; $(p[0]).disabled = !S[p[1]]; $(p[0]).value = S[p[1]] || hexMau(p[2] || '#1f2937'); });
  }
  function luoiTrang(o) {
    var W = o.w, H = o.h, m = o.le, g = o.gap, cot = Math.max(1, Math.floor((210 - 2 * m + g) / (W + g))), hang = Math.max(1, Math.floor((297 - 2 * m + g) / (H + g)));
    if (W > 210 - 2 * m) cot = 1; if (H > 297 - 2 * m) hang = 1;
    return { cot: cot, hang: hang, n: cot * hang, x0: (210 - (cot * W + (cot - 1) * g)) / 2, y0: (297 - (hang * H + (hang - 1) * g)) / 2 };
  }
  function veDoTrang() {
    var l = luoiTrang(S), t = 'Vừa <b>' + l.cot + ' cột × ' + l.hang + ' hàng = ' + l.n + ' nhãn</b> trên một trang A4.';
    for (var le = S.le - 1; le >= 3; le--) { var l2 = luoiTrang({ w: S.w, h: S.h, le: le, gap: S.gap }); if (l2.n > l.n) { t += ' Giảm lề xuống ' + le + ' mm sẽ vừa ' + l2.n + ' nhãn.'; break; } }
    $('nvDoTrang').innerHTML = t;
  }
  function tatCaMon() { var ds = MON.map(function (x) { return x[0]; }); S.monThem.forEach(function (t) { if (ds.indexOf(t) < 0) ds.push(t); }); return ds; }
  /* Tiện ích bản 13: đổi mẫu trước/sau, mẫu ngẫu nhiên (trong nhóm đang lọc), xem nhanh mẫu với từng môn đã chọn */
  function doiMau(buoc) {
    var ds = loc(); if (!ds.length) return; var i = ds.indexOf(THEO_ID[S.mau]);
    i = i < 0 ? (buoc > 0 ? 0 : ds.length - 1) : (i + buoc + ds.length) % ds.length; chon(ds[i].id); hienThu(ds[i].id);
  }
  function ngauNhien() { var ds = loc().filter(function (t) { return t.id !== S.mau; }); if (!ds.length) return; var t = ds[Math.floor(Math.random() * ds.length)]; chon(t.id); hienThu(t.id); TI.am.click(); }
  function hienThu(id) {   /* thư viện cuộn riêng (màn rộng): đưa ô mẫu đang chọn vào tầm nhìn, không kéo cả trang */
    var el = document.querySelector('#nvThu .nv-thu[data-mau="' + id + '"]'), tv = document.querySelector('.nv-tv'); if (!el || !tv) return;
    var cs = getComputedStyle(tv).overflowY; if (cs !== 'auto' && cs !== 'scroll') return;
    var a = el.getBoundingClientRect(), b = tv.getBoundingClientRect(); if (a.top < b.top + 70 || a.bottom > b.bottom - 8) tv.scrollTop += a.top - b.top - (b.height - a.height) / 2;
  }
  function veChipMon() {
    var h = $('nvXemMon'); if (!h) return; var ds = S.mon.map(tenMon).slice(0, 30);
    if (S.tt.mon && ds.indexOf(S.tt.mon) < 0) ds.unshift(S.tt.mon);
    h.innerHTML = ds.length > 1 ? '<span>Xem với môn</span>' + ds.map(function (m) { return '<button type="button" data-mon="' + TI.e(m) + '" aria-pressed="' + (m === S.tt.mon) + '">' + TI.e(m) + '</button>'; }).join('') : '';
  }
  function soMon() {   /* số môn đã tích: dưới danh sách môn và trên nút thêm môn của danh sách tự chọn */
    $('nvSoMon').textContent = 'Đã tích ' + S.mon.length + ' môn.'; if (typeof veDsTuy === 'function' && $('nvpTuy')) veDsTuy();
  }
  function tenMon(t) { if (S.nn !== 'en') return t; for (var i = 0; i < MON.length; i++) if (MON[i][0] === t) return MON[i][1]; return t; }
  function veMon() {
    $('nvDsMon').innerHTML = tatCaMon().map(function (t) { return '<label class="nv-mon"><input type="checkbox" value="' + TI.e(t) + '"' + (S.mon.indexOf(t) >= 0 ? ' checked' : '') + '><span>' + TI.e(t) + '</span></label>'; }).join('');
    soMon(); veChipMon();
    $('nvGoiY').innerHTML = tatCaMon().map(function (t) { return '<option value="' + TI.e(tenMon(t)) + '">'; }).join('');
  }

  var chonAnhChoNv = false;
  function veCat() {   /* khung căn ảnh: cả ảnh (theo kiểu đã chọn) và vòng cắt sáng, phần ngoài tối đi */
    var cv = $('nvAnhCat'); if (!cv) return; var c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H); cv._map = null;
    var src = anhDung(S.anhKieu); if (!src) return;
    var sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, k = Math.min(W / sw, H / sh), ox = (W - sw * k) / 2, oy = (H - sh * k) / 2;
    c.fillStyle = '#f1f5f9'; c.fillRect(0, 0, W, H); c.drawImage(src, ox, oy, sw * k, sh * k);
    var q = vungCat(src, S), x = ox + q[0] * k, y = oy + q[1] * k, d = q[2] * k;
    c.save(); c.beginPath(); c.rect(0, 0, W, H); if ((S.anhKhung || 'tron') === 'tron') { c.moveTo(x + d, y + d / 2); c.arc(x + d / 2, y + d / 2, d / 2, 0, 2 * PI, true); } else { c.rect(x + d, y, -d, d); }
    c.fillStyle = 'rgba(15,23,42,.55)'; c.fill('evenodd'); c.restore();
    duongKhung(c, x, y, d, S.anhKhung || 'tron'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    cv._map = { k: k, sw: sw, sh: sh, src: src };
  }
  function capNhatAnh(chiGiaoDien) {
    var co = coAnh(); $('nvAnhGo').hidden = !co; $('nvAnhKhoi').hidden = !co; $('nvAnhChon').textContent = co ? '🖼️ Đổi ảnh' : '🖼️ Chọn ảnh';
    if (co) veCat(); if (!chiGiaoDien) veLai();
  }
  function veThem() {   /* dòng mở rộng tự đặt tên */
    $('nvThem').innerHTML = S.them.map(function (t, i) {
      return '<div class="nv-dong nv-dong-them" data-i="' + i + '"><input type="checkbox" data-k="bat"' + (t.bat ? ' checked' : '') + ' aria-label="Hiện dòng tự đặt tên ' + (i + 1) + '">'
        + '<input class="nv-o" data-k="nhan" maxlength="24" placeholder="Tên dòng" value="' + TI.e(t.nhan || '') + '" aria-label="Tên dòng ' + (i + 1) + '" autocomplete="off">'
        + '<input class="nv-o" data-k="gt" maxlength="60" placeholder="Nội dung" value="' + TI.e(t.gt || '') + '" aria-label="Nội dung dòng ' + (i + 1) + '" autocomplete="off">'
        + '<button type="button" class="nv-xoa" data-k="xoa" aria-label="Xóa dòng ' + (i + 1) + '">✕</button></div>';
    }).join('');
    $('nvThemDong').hidden = S.them.length >= 5;
  }
  function ganSuKien() {
    $('nvThemDong').addEventListener('click', function () { if (S.them.length >= 5) return; S.them.push({ nhan: '', gt: '', bat: 1 }); veThem(); luu(); var o = $('nvThem').querySelectorAll('[data-k=nhan]'); if (o.length) o[o.length - 1].focus(); });
    $('nvThem').addEventListener('input', function (e) { var d = e.target.closest('[data-i]'), k = e.target.dataset.k; if (!d || !k || k === 'bat') return; S.them[+d.dataset.i][k] = e.target.value; luu(); veLai(); });
    $('nvThem').addEventListener('change', function (e) { var d = e.target.closest('[data-i]'); if (!d || e.target.dataset.k !== 'bat') return; S.them[+d.dataset.i].bat = e.target.checked ? 1 : 0; luu(); veLai(); });
    $('nvThem').addEventListener('click', function (e) { var b = e.target.closest('[data-k=xoa]'); if (!b) return; S.them.splice(+b.closest('[data-i]').dataset.i, 1); veThem(); luu(); veLai(); });
    ['truong', 'ten', 'lop', 'nam', 'gv', 'sdt', 'to', 'ghi'].forEach(function (k) {
      $('nvO_' + k).addEventListener('input', function () { S.tt[k] = this.value; luu(); veLai(); });
      $('nvB_' + k).addEventListener('change', function () { S.bat[k] = this.checked ? 1 : 0; luu(); veLai(); });
    });
    $('nvMon').addEventListener('input', function () { S.tt.mon = this.value; luu(); veLai(); clearTimeout(this._h); this._h = setTimeout(veChipMon, 400); });
    $('nvPhu').addEventListener('input', function () { S.phu = this.value; luu(); veLai(); });
    $('nvCoPhu').addEventListener('change', function () { S.coPhu = this.checked ? 1 : 0; luu(); veLai(); });
    document.querySelectorAll('[data-nv]').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-v]'); if (!b) return; var k = g.dataset.nv, v = b.dataset.v;
        S[k] = /^-?\d+$/.test(v) ? +v : v;
        if (k === 'nn') { if (v === 'en' && S.phu === 'NHÃN VỞ') S.phu = 'NOTEBOOK'; if (v === 'vi' && S.phu === 'NOTEBOOK') S.phu = 'NHÃN VỞ'; $('nvPhu').value = S.phu; S.tt.mon = tenMonDoi(S.tt.mon, v); $('nvMon').value = S.tt.mon; nhanO(); veMon(); }
        if (k === 'kt') { var p = v.split('x'); S.w = +p[0]; S.h = +p[1]; $('nvW').value = S.w; $('nvH').value = S.h; veDoTrang(); }
        if (k === 'nv' && v === 'anh' && !coAnh()) { chonAnhChoNv = true; $('nvAnhTep').click(); }
        if (k === 'anhKieu' || k === 'anhKhung') veCat();
        g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); luu(); veLai(); dungThuVien();
      });
    });
    function tenMonDoi(t, nn) { for (var i = 0; i < MON.length; i++) { if (nn === 'en' && MON[i][0] === t) return MON[i][1]; if (nn === 'vi' && MON[i][1] === t) return MON[i][0]; } return t; }
    ['nvFT', 'nvFN', 'nvFC'].forEach(function (id) {
      var khoa = { nvFT: 'fT', nvFN: 'fN', nvFC: 'fC' }[id], bang = $(id + 'Bang');
      $(id).addEventListener('click', function () { var mo = bang.hidden; dongBangPhong(); if (!mo) return; dungBangPhong(id); bang.hidden = false; this.setAttribute('aria-expanded', 'true'); nutPhong(); });
      function thu(e) { var o = e.target.closest('[data-f]'); if (!o) return; var f = o.dataset.f; tamPhong = { k: khoa, f: f }; if (f) napMot(f).then(function () { if (tamPhong && tamPhong.f === f) veXem(); }); veXem(); }
      bang.addEventListener('mouseover', thu); bang.addEventListener('focusin', thu);
      bang.addEventListener('mouseleave', function () { if (tamPhong) { tamPhong = null; veXem(); } });
      bang.addEventListener('click', function (e) {
        var o = e.target.closest('[data-f]'); if (!o) return; S[khoa] = o.dataset.f; tamPhong = null; luu(); nutPhong(); dongBangPhong(); $(id).focus();
        napPhong(phongDung()).then(function () { veLai(); dungThuVien(); }); veLai();
      });
      bang.addEventListener('keydown', function (e) { if (e.key === 'Escape') { dongBangPhong(); $(id).focus(); } });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nv-pn, .nv-pb')) { var mo = !$('nvFTBang').hidden || !$('nvFNBang').hidden || !$('nvFCBang').hidden; if (mo) dongBangPhong(); } });
    [['nvCoT', 'coT'], ['nvCoC', 'coC'], ['nvCoN', 'coN'], ['nvCoV', 'coV'], ['nvGian', 'gian'], ['nvAnhCo', 'anhCo']].forEach(function (p) { $(p[0]).addEventListener('input', function () { S[p[1]] = +this.value; luu(); veLai(); }); });
    $('nvMauRieng').addEventListener('change', function () { S.mauRieng = this.checked ? 1 : 0; dongBoMau(); luu(); veLai(); });
    $('nvMNhan').addEventListener('input', function () { S.mNhan = this.value; luu(); veLai(); });
    $('nvMChu').addEventListener('input', function () { S.mChu = this.value; luu(); veLai(); });
    [['nvMN', 'mN'], ['nvMV', 'mV']].forEach(function (p) {   /* màu riêng cho nhãn dòng / nội dung điền; bỏ tích là theo màu của mẫu */
      $(p[0] + 'Bat').addEventListener('change', function () { S[p[1]] = this.checked ? $(p[0]).value : ''; dongBoMauPhan(); luu(); veLai(); });
      $(p[0]).addEventListener('input', function () { if (!$(p[0] + 'Bat').checked) return; S[p[1]] = this.value; luu(); veLai(); });
    });
    $('nvBoMau').addEventListener('change', function () { S.bo = this.checked ? -1 : +$('nvBo').value; $('nvBo').disabled = this.checked; luu(); veLai(); });
    $('nvBo').addEventListener('input', function () { S.bo = +this.value; luu(); veLai(); });
    function kichThuoc() { var w = Math.min(200, Math.max(30, +$('nvW').value || 65)), h = Math.min(140, Math.max(20, +$('nvH').value || 40)); S.w = w; S.h = h; S.kt = document.querySelector('[data-nv=kt] [data-v="' + w + 'x' + h + '"]') ? w + 'x' + h : 'rieng';
      document.querySelectorAll('[data-nv=kt] button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === w + 'x' + h); }); veDoTrang(); luu(); veLai(); dungThuVien(); }
    $('nvW').addEventListener('change', kichThuoc); $('nvH').addEventListener('change', kichThuoc);
    [['nvLe', 'le'], ['nvGap', 'gap']].forEach(function (p) { $(p[0]).addEventListener('input', function () { S[p[1]] = +this.value; $(p[0] + 'So').textContent = this.value + ' mm'; veDoTrang(); luu(); if (window.nvpVe) window.nvpVe(); }); });
    $('nvCat').addEventListener('change', function () { S.cat = this.checked ? 1 : 0; luu(); if (window.nvpVe) window.nvpVe(); });
    if ($('nvDauChan')) $('nvDauChan').addEventListener('change', function () { S.dauChan = this.checked ? 1 : 0; luu(); if (window.nvpVe) window.nvpVe(); });
    $('nvDsMon').addEventListener('change', function (e) { var t = e.target.value, i = S.mon.indexOf(t); if (e.target.checked && i < 0) S.mon.push(t); if (!e.target.checked && i >= 0) S.mon.splice(i, 1); soMon(); luu(); if (window.nvpVe) window.nvpVe(); });
    $('nvBoNhanh').addEventListener('click', function (e) { var b = e.target.closest('[data-bo]'); if (!b) return; var k = b.dataset.bo;
      S.mon = k === 'het' ? tatCaMon() : k === 'bo' ? [] : BO_MON[k].slice(); veMon(); luu(); if (window.nvpVe) window.nvpVe(); TI.bao(k === 'bo' ? 'Đã bỏ chọn tất cả môn' : 'Đã chọn ' + S.mon.length + ' môn'); });
    $('nvThemMon').addEventListener('click', function () { var t = $('nvMonMoi').value.trim(); if (!t) return; if (tatCaMon().indexOf(t) < 0) S.monThem.push(t); if (S.mon.indexOf(t) < 0) S.mon.push(t); $('nvMonMoi').value = ''; veMon(); luu(); if (window.nvpVe) window.nvpVe(); });
    $('nvMonMoi').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('nvThemMon').click(); } });
    $('nvTab').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; S.tab = b.dataset.tab; moTab(); luu(); });
    $('nvThu').addEventListener('click', function (e) { var s = e.target.closest('.nv-thu-sao'); if (s) { doiSao(s.parentNode.dataset.mau); return; } var b = e.target.closest('.nv-thu-chon'); if (b) { chon(b.parentNode.dataset.mau); TI.am.click(); } });
    $('nvLoc').addEventListener('click', function (e) { var b = e.target.closest('[data-nhom]'); if (!b) return; S.nhom = b.dataset.nhom; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if ($('nvLocChon')) $('nvLocChon').value = S.nhom; luu(); dungThuVien(); });
    if ($('nvLocChon')) { $('nvLocChon').value = S.nhom || ''; $('nvLocChon').addEventListener('change', function () { S.nhom = this.value; document.querySelectorAll('#nvLoc button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.nhom === S.nhom)); }); luu(); dungThuVien(); }); }   /* màn rộng: chọn chủ đề bằng ô thả xuống */
    $('nvTim').addEventListener('input', dungThuVien);
    $('nvSao').addEventListener('click', function () { doiSao(S.mau); });
    $('nvTruoc').addEventListener('click', function () { doiMau(-1); }); $('nvSau').addEventListener('click', function () { doiMau(1); }); $('nvNgau').addEventListener('click', ngauNhien);
    $('nvXemMon').addEventListener('click', function (e) { var b = e.target.closest('[data-mon]'); if (!b) return; S.tt.mon = b.dataset.mon; $('nvMon').value = S.tt.mon; luu(); veLai(); });
    document.addEventListener('keydown', function (e) {   /* ← → đổi mẫu khi đang ở công cụ, không gõ chữ */
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target; if (t && t.closest && t.closest('input, textarea, select, [contenteditable=true], .nv-pb, #nvAnhCat, [role=tablist]')) return;
      var r = $('nvTool').getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 120) return;
      e.preventDefault(); doiMau(e.key === 'ArrowLeft' ? -1 : 1);
    });
    $('nvPng').addEventListener('click', taiPng);
    $('nvDatLai').addEventListener('click', function () {
      TIEX.hop({ tieu: 'Đặt lại mặc định?', noi: '<p>Thông tin học sinh, phông chữ, màu sắc, bộ môn và kích thước nhãn trở về như ban đầu. Các mẫu đã gắn sao, mẫu riêng đã chọn cho từng môn và ảnh đã chèn được giữ lại.</p>', nut: [{ t: 'Hủy', v: false }, { t: 'Đặt lại', lop: 'do', v: true }] })
        .then(function (ok) { if (!ok) return; var sao = S.sao, mm = S.mauMon, st = S.soTuy; S = macDinh(); S.sao = sao; S.mauMon = mm; S.soTuy = st; luu(); veDsTuy(); napO(); moTab(); dungThuVien(); veLai(); TI.bao('Đã đặt lại mặc định'); });
    });
    $('nvAnhChon').addEventListener('click', function () { $('nvAnhTep').click(); });
    $('nvAnhTep').addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return; var doc = new FileReader();
      doc.onload = function () { var im = new Image(); im.onload = function () {
        var k = Math.min(1, 600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); var u = cv.toDataURL(/png|gif|webp/.test(f.type) ? 'image/png' : 'image/jpeg', .9);
        boLoc = {}; S.anhX = 0; S.anhZoom = 1; S.anhY = cv.height > cv.width * 1.15 ? -(cv.height - cv.width) / cv.height * .4 : 0;   /* ảnh đứng: mặt thường ở nửa trên */
        if (chonAnhChoNv) { S.nv = 'anh'; chonAnhChoNv = false; document.querySelectorAll('[data-nv=nv] button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === 'anh'); }); }
        $('nvAnhZoom').value = 100; luu();
        anh = new Image(); anh.onload = function () { capNhatAnh(); dungThuVien(); }; anh.src = u; if (!TI.luu('nhan-vo-anh', u)) TI.bao('Ảnh lớn, chỉ dùng trong lần này (không lưu được trên máy)');
        }; im.src = doc.result; };
      doc.readAsDataURL(f); this.value = '';
    });
    $('nvAnhGo').addEventListener('click', function () { anh = null; boLoc = {}; TI.xoa('nhan-vo-anh'); capNhatAnh(); dungThuVien(); });
    $('nvAnhTep').addEventListener('cancel', function () { chonAnhChoNv = false; });
    $('nvAnhZoom').addEventListener('input', function () { S.anhZoom = +this.value / 100; luu(); veCat(); veLai(); });
    (function () {   /* kéo vòng tròn trong khung để căn mặt bé */
      var cv = $('nvAnhCat'), keo = null;
      function diem(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; }
      cv.addEventListener('pointerdown', function (e) { if (!cv._map) return; keo = { p: diem(e), x: S.anhX || 0, y: S.anhY || 0 }; cv.setPointerCapture(e.pointerId); e.preventDefault(); });
      cv.addEventListener('pointermove', function (e) { if (!keo) return; var p = diem(e), mp = cv._map;
        S.anhX = keo.x + (p[0] - keo.p[0]) / mp.k / mp.sw; S.anhY = keo.y + (p[1] - keo.p[1]) / mp.k / mp.sh;
        var q = vungCat(mp.src, S); S.anhX = (q[0] + q[2] / 2) / mp.sw - .5; S.anhY = (q[1] + q[2] / 2) / mp.sh - .5; veCat(); veXem(); });
      cv.addEventListener('pointerup', function () { if (keo) { keo = null; luu(); veLai(); } });
      cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (!d || !cv._map) return; e.preventDefault();
        S.anhX = (S.anhX || 0) + d[0]; S.anhY = (S.anhY || 0) + d[1]; var q = vungCat(cv._map.src, S); S.anhX = (q[0] + q[2] / 2) / cv._map.sw - .5; S.anhY = (q[1] + q[2] / 2) / cv._map.sh - .5; luu(); veCat(); veLai(); });
    })();
    window.addEventListener('resize', function () { veLai(); });
  }
  function moTab() {
    if (S.tab !== 'tt' && S.tab !== 'chu') S.tab = 'tt';   /* bản 19: chỉ còn 2 thẻ */
    document.querySelectorAll('#nvTab [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === S.tab); });
    document.querySelectorAll('.nv-pane').forEach(function (p) { p.hidden = p.dataset.pane !== S.tab; });
    veBuoc();
  }
  function taiPng() {
    var T = THEO_ID[S.mau], k = 12, cv = document.createElement('canvas'); cv.width = Math.round(S.w * k); cv.height = Math.round(S.h * k);
    var c = cv.getContext('2d'); c.scale(k, k); veNhan(c, T, duLieu(), 0, 0, S.w, S.h);
    cv.toBlob(function (b) { TI.taiXuong(b, 'nhan-vo-' + boDau(S.tt.mon || 'nhan').replace(/[^a-z0-9]+/g, '-') + '-' + S.w + 'x' + S.h + 'mm.png'); TI.am.ok(); }, 'image/png');
  }

  /* ---------- Trang A4 (khối in dùng chung TIIN): 7 cách dàn trang (20/12) ----------
     Mỗi trang là danh sách ô đã có toạ độ mm: { k: 'nhan' | 'ten', mau, mon, che?, x, y, w, h } */
  var CACH_IN = {
    day: ['ca-trang', 'Cả trang A4 cùng một mẫu, cùng môn đang gõ ở ô "Môn học / Tên vở".'],
    mon: ['theo-mon', 'Mẫu đang chọn, mỗi nhãn một môn trong danh sách "Môn cần in"; nhiều môn tự sang trang.'],
    tuy: ['tu-chon', 'Mỗi môn đã tích ở "Môn cần in" là một dòng nên không sót môn nào. Bấm ảnh hoặc "Đổi mẫu" để chọn mẫu riêng cho môn đó; môn chưa chọn dùng mẫu đang xem. Sticker tự lấy hình đúng môn trong bộ.'],
    moimau: ['moi-mon-mot-mau', 'Mỗi môn đã tích dùng một mẫu khác nhau: bắt đầu từ mẫu đang chọn rồi lần lượt các mẫu tiếp theo trong thư viện.'],
    tron: ['phoi-tron', 'Các mẫu đã gắn sao xếp xen kẽ, điền lần lượt các môn đã tích. Chưa gắn sao thì dùng mẫu đang chọn.'],
    trong: ['chua-dong', 'Mẫu đang chọn, mỗi môn đã tích có nhãn chừa dòng trống để bé tự viết trường, họ tên, lớp, năm học.'],
    ten: ['nhan-ten', 'Cả trang nhãn tên nhỏ ghi họ tên, lớp để dán bút, thước, hộp màu, bình nước; màu và hình theo mẫu đang chọn.'],
    bo: ['nhan-mon-kem-ten', 'Mỗi môn đã tích một nhãn ở đầu trang, phần còn lại lấp nhãn tên nhỏ, giống bộ nhãn bán sẵn.'],
    lop: ['ca-lop', 'Mỗi bạn trong danh sách lớp một bộ nhãn theo các môn đã tích, họ tên in sẵn; nhãn của từng bạn liền nhau để cắt phát.']
  };
  function dsLop(o) {   /* danh sách lớp: mỗi dòng một bạn, "Tên; lớp" nếu khác lớp chung */
    return String(o.dsLop || '').split(/\r?\n/).map(function (d) { var p = d.split(/[;\t]/); return { ten: p[0].trim().replace(/\s+/g, ' '), lop: (p[1] || '').trim() }; })
      .filter(function (h) { return h.ten; }).slice(0, 80);
  }
  function coTen(o) { var p = String(o.coTen || '50x20').split('x'); return [+p[0] || 50, +p[1] || 20]; }
  function xepLuoi(ds, w, h, o, x0, y0, cot, hang) {   /* gán toạ độ cho tối đa cot × hang ô, trả về số ô đã xếp */
    var n = Math.min(ds.length, cot * hang);
    for (var i = 0; i < n; i++) { ds[i].x = x0 + (i % cot) * (w + o.gap); ds[i].y = y0 + Math.floor(i / cot) * (h + o.gap); ds[i].w = w; ds[i].h = h; }
    return n;
  }
  function trangIn(o, cach) { var ds = trangIn0(o, cach); ds.forEach(function (t, i) { t.i = i; t.n = ds.length; t.cach = cach; }); return ds; }   /* số trang, cách in cho đầu/chân trang */
  function trangIn0(o, cach) {
    var l = luoiTrang(o), ds = [], i, k, trang = [], mons = (o.dsMon.length ? o.dsMon : [o.tt.mon]).map(tenMon), so = o.soMoi || 1;
    function nhan(mau, mon, che) { var d = { k: 'nhan', mau: mau, mon: mon }; if (che) d.che = che; return d; }
    if (cach === 'ten' || cach === 'bo') {
      var t = coTen(o), lt = luoiTrang({ w: t[0], h: t[1], le: o.le, gap: o.gap }), tenO = function (n) { var a = []; for (var j = 0; j < n; j++) a.push({ k: 'ten' }); return a; };
      if (cach === 'ten') { var a0 = tenO(lt.n); xepLuoi(a0, t[0], t[1], o, lt.x0, lt.y0, lt.cot, lt.hang); return [{ o: a0 }]; }
      var nm = mons.map(function (m0) { return nhan(o.mau, m0); }), y0 = o.le, hangMon = Math.max(1, l.hang - 1);   /* chừa ít nhất một hàng cuối trang cho nhãn tên */
      while (nm.length) {
        var phan = nm.splice(0, l.cot * hangMon); xepLuoi(phan, o.w, o.h, o, l.x0, y0, l.cot, hangMon);
        var hangDung = Math.ceil(phan.length / l.cot), yT = y0 + hangDung * (o.h + o.gap) + o.gap, conLai = 297 - o.le - yT + o.gap;
        var hangTen = Math.floor(conLai / (t[1] + o.gap)), cotTen = lt.cot, oTen = [];
        if (hangTen > 0) { oTen = tenO(cotTen * hangTen); xepLuoi(oTen, t[0], t[1], o, lt.x0, yT, cotTen, hangTen); }
        trang.push({ o: phan.concat(oTen) });
        if (!nm.length && hangTen < 1) { var a1 = tenO(lt.n); xepLuoi(a1, t[0], t[1], o, lt.x0, lt.y0, lt.cot, lt.hang); trang.push({ o: a1 }); }
      }
      return trang;
    }
    if (cach === 'day') { for (i = 0; i < l.n; i++) ds.push(nhan(o.mau, o.tt.mon)); }
    else if (cach === 'mon') mons.forEach(function (m0) { for (k = 0; k < so; k++) ds.push(nhan(o.mau, m0)); });
    else if (cach === 'tuy') { (o.dsMon.length ? o.dsMon : [o.tt.mon]).forEach(function (m0) { var r = mauCua(m0); for (k = 0; k < r.s; k++) ds.push(nhan(r.m, tenMon(m0))); }); clearTimeout(henTuy); henTuy = setTimeout(veAnhTuy, 250); }
    else if (cach === 'moimau') { var b0 = Math.max(0, M.indexOf(THEO_ID[o.mau])); mons.forEach(function (m0, j) { for (k = 0; k < so; k++) ds.push(nhan(M[(b0 + j) % M.length].id, m0)); }); }
    else if (cach === 'trong') mons.forEach(function (m0) { for (k = 0; k < so; k++) ds.push(nhan(o.mau, m0, 'trong')); });
    else if (cach === 'lop') { var hs = dsLop(o); if (!hs.length) hs = [{ ten: o.tt.ten || '', lop: '' }];
      hs.forEach(function (h) { mons.forEach(function (m0) { for (k = 0; k < so; k++) { var d = nhan(o.mau, m0); d.ten = h.ten || ' '; if (h.lop) d.lop = h.lop; ds.push(d); } }); }); }
    else { var sao = o.sao.length ? o.sao : [o.mau], n = Math.ceil(Math.max(sao.length, mons.length) / l.n) * l.n; for (i = 0; i < n; i++) ds.push(nhan(sao[i % sao.length], mons[i % mons.length])); }
    for (i = 0; i < ds.length; i += l.n) { var p = ds.slice(i, i + l.n); xepLuoi(p, o.w, o.h, o, l.x0, l.y0, l.cot, l.hang); trang.push({ o: p }); }
    return trang.length ? trang : [{ o: [] }];
  }
  /* Nhãn tên nhỏ dán đồ dùng: ô hình bên trái, họ tên to, lớp (và trường khi nhãn đủ cao) */
  function veNhanTen(c, T, o, X, Y, W, H) {
    var m = bangMau(T.mTen ? { m: T.mTen } : T, o), pT = o.fT || 'Baloo 2', pC = o.fC || T.fV || T.fC, r = Math.min(H * .3, 4), NH = NHAN[o.nn] || NHAN.vi, dien = o.che === 'dien';
    c.save(); c.translate(X, Y);
    rr(c, 0, 0, W, H, r); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip();
    c.fillStyle = sang(m.a, .86); c.fillRect(0, 0, H * .98, H); cham(c, H * .98, 0, W - H * .98, H, H * .22, H * .018, sang(m.a, .82)); c.restore();
    hop(c, H * .06, H * .06, W - H * .12, H - H * .12, r * .8, null, m.a, Math.max(.3, H * .04));
    var thu = (T.deco || []).filter(function (d) { return /^(meo2|gau2|tho2|robot|ong)$/.test(d[0]); })[0];
    var key = o.nv === 'gai' ? 'begai' : o.nv === 'trai' ? 'betrai' : o.nv === 'an' ? 'sao' : T.nv ? T.nv[0] : thu ? thu[0] : 'dau_be';
    if (o.nv === 'anh' && coAnh()) veAnhBe(c, o, m, H * .14, H * .14, H * .72, false); else veHinh(c, key, H * .5, H * .52, H * .76, m, 0);
    var x0 = H * 1.08, w = W - x0 - H * .22, coTruong = H >= 23 && o.bat.truong && o.tt.truong, dong2 = !dien || (o.bat.lop && o.tt.lop);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.lineJoin = 'round';
    function coVua(s, ph, dam, co) { c.font = font(ph, dam, co); var wd = c.measureText(s).width; return wd > w ? co * w / wd : co; }
    function chu(s, ph, dam, co, mau, y) { c.font = font(ph, dam, co); c.fillStyle = mau; c.fillText(s, x0, y); var nd = dayNet(ph); if (nd) { c.strokeStyle = mau; c.lineWidth = co * nd; c.strokeText(s, x0, y); } }
    function dongTrong(nhanD, y, co) { c.font = font(o.fN || pC, 1, co); c.fillStyle = o.mN || m.c; c.fillText(nhanD + ':', x0, y); var xs = x0 + c.measureText(nhanD + ':').width + co * .4;
      c.beginPath(); c.moveTo(xs, y + co * .25); c.lineTo(x0 + w, y + co * .25); c.strokeStyle = m.k; c.lineWidth = Math.max(.18, co * .09); c.setLineDash([.01, co * .25]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    var ten = o.tt.ten || '', lop = NH.lop + ' ' + (o.tt.lop || ''), csN, co2, coTr, tong, y;
    if (dien) {   /* tên luôn to nhất; dòng lớp, trường nhỏ dần; cả khối căn giữa theo chiều cao */
      csN = coVua(ten, pT, 1, H * (coTruong ? .32 : dong2 ? .38 : .46) * heSo(pT) * .95);
      co2 = dong2 ? Math.min(coVua(lop, pC, 0, H * .2 * heSo(pC)), csN * .8) : 0; coTr = coTruong ? Math.min(coVua(o.tt.truong, pC, 0, H * .16 * heSo(pC)), co2 * .9 || csN * .7) : 0;
      tong = csN * .95 + (co2 ? co2 * 1.3 : 0) + (coTr ? coTr * 1.3 : 0); y = (H - tong) / 2 + csN * .8;
      chu(ten, pT, 1, csN, m.b, y);
      if (co2) { y += co2 * 1.3; chu(lop, pC, 0, co2, m.c, y); }
      if (coTr) { y += coTr * 1.3; chu(o.tt.truong, pC, 0, coTr, o.mV || m.g, y); }
    } else { dongTrong(NH.ten, H * .44, H * .2); dongTrong(NH.lop, H * .76, H * .2); }
    c.restore();
  }
  function veTrang(K, t, o) {
    K.nen(); var c = K.c, T = THEO_ID[o.mau], b = [1e9, 1e9, -1e9, -1e9], g = o.gap ? o.gap / 2 : 0;
    if (c.canvas && c.canvas.id === 'nvpXem') { trangXem = t.o; clearTimeout(henVt); henVt = setTimeout(veVtIn, 150); }
    t.o.forEach(function (it) {
      if (it.k === 'ten') veNhanTen(c, T, duLieu(), it.x, it.y, it.w, it.h);
      else { if (THEO_ID[it.mau].anh) anhMau(THEO_ID[it.mau].anh, 1); if (THEO_ID[it.mau].sk) { anhMau(anhBo(THEO_ID[it.mau], it.mon).anh + '-g', 1); anhMau(anhBo(THEO_ID[it.mau], it.mon).anh + '-t', 1); } var oo = { mon: it.mon }; if (it.che) oo.che = it.che; if (it.ten) oo.ten = it.ten; if (it.lop) oo.lop = it.lop; veNhan(c, THEO_ID[it.mau], duLieu(oo), it.x, it.y, it.w, it.h); }
      var Tc = it.k === 'nhan' && THEO_ID[it.mau].sk ? anhBo(THEO_ID[it.mau], it.mon) : null;   /* sticker: đường cắt bế theo hình */
      if (o.cat) { c.save(); c.strokeStyle = '#9ca3af'; c.lineWidth = .18; c.setLineDash([1.2, 1]); if (Tc) { duongBe(c, Tc, it.x, it.y, it.w, it.h); c.stroke(); } else c.strokeRect(it.x - g, it.y - g, it.w + 2 * g, it.h + 2 * g); c.restore(); }
      b = [Math.min(b[0], it.x), Math.min(b[1], it.y), Math.max(b[2], it.x + it.w), Math.max(b[3], it.y + it.h)];
    });
    if (o.cat && t.o.length) { c.save(); c.strokeStyle = '#64748b'; c.lineWidth = .2;
      [[b[0], b[1], -1, -1], [b[2], b[1], 1, -1], [b[0], b[3], -1, 1], [b[2], b[3], 1, 1]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] + p[2] * 1.5, p[1]); c.lineTo(p[0] + p[2] * 5, p[1]); c.moveTo(p[0], p[1] + p[3] * 1.5); c.lineTo(p[0], p[1] + p[3] * 5); c.stroke(); }); c.restore(); }
    if (o.dauChan !== 0) veDauChan(K, c, t, o, b);
  }
  /* Đầu trang, chân trang gochoctap.vn (bản 26, 21/12): nằm trong phần lề trống trên và dưới các nhãn, không làm giảm số nhãn trên trang.
     Lề quá hẹp thì chữ nhỏ lại và lùi vào giữa (tránh dấu góc cắt); hẹp hẳn thì bỏ dòng đó. */
  function veDauChan(K, c, t, o, b) {
    var co = b[0] < 1e8, top = co ? b[1] : 297, bot = co ? b[3] : 0, xa = co ? b[0] : 10, xb = co ? b[2] : 200, cach = o.cat ? 5.8 : 2.2, XANH = '#1b62e8', XAM = '#7b8db0';
    var ten = t.cach === 'ten' ? 'Nhãn tên dán đồ dùng' : t.cach === 'bo' ? 'Nhãn vở kèm nhãn tên' : 'Nhãn vở môn học';
    function dat(rong, gan, xa0, xb0) {   /* rong: bề lề trống; gan: true = dòng đầu trang. Trả về { y: đường chân chữ, cs: cỡ, x0, x1 } hoặc null */
      var cs = rong >= 12 ? 3.1 : rong >= 9 ? 2.7 : 2.3, mien = rong - cach, yb;
      if (mien >= cs * .8 + 3) { yb = gan ? Math.min(9, rong - cach) : Math.max(297 - 7, 297 - rong + cach + cs * .78); return { y: yb, cs: cs, x0: 10, x1: 200 }; }
      if (rong - 1.8 >= cs * .8 + 3 && xb0 - xa0 > 70) { yb = gan ? rong - 1.8 : 297 - rong + 1.8 + cs * .78; return { y: yb, cs: cs, x0: xa0 + 7, x1: xb0 - 7 }; }   /* sát nhãn nhưng ở giữa, xa dấu góc cắt */
      return null;
    }
    c.save();
    var d = dat(top, true, xa, xb);
    if (d && d.x0 === 10 && d.y >= 7.4) {   /* lề đủ rộng: đầu trang có biểu tượng, cùng kiểu với các công cụ khác (K.dauChan của tien-ich-in.js, 27/12) */
      K.logo(10, d.y - 5.5, 6.4); K.T('gochoctap.vn', 18, d.y - 2.4, 3.7, { c: '#10326b' }); K.T('GÓC HỌC TẬP · TIỆN ÍCH', 18, d.y + .4, 2.1, { c: '#5b6b86', w: 600, f: 'v' });
      K.T(ten, 200, d.y - .8, 3, { c: '#10326b', w: 700, f: 'v', a: 'right' }); K.duong(10, d.y + 1.7, 200, d.y + 1.7, '#1e3a6e', .3);
    } else if (d) {
      var w1 = K.T('Góc Học Tập', d.x0, d.y, d.cs, { c: XANH, w: 800 }), w2 = K.T('  ·  gochoctap.vn', d.x0 + w1, d.y, d.cs * .92, { c: XANH, w: 700, f: 'v' });
      if (d.x1 - d.x0 - w1 - w2 > K.rong(ten, d.cs * .88, { w: 600, f: 'v' }) + 6) K.T(ten, d.x1, d.y, d.cs * .88, { c: XAM, w: 600, f: 'v', a: 'right' });
      if (d.x0 === 10) K.duong(10, d.y + d.cs * .55, 200, d.y + d.cs * .55, '#dbe6f5', .25);
    }
    var f = dat(297 - bot, false, xa, xb);
    if (f) {
      var so = t.n > 1 ? 'Trang ' + (t.i + 1) + '/' + t.n : '';
      if (f.x0 === 10) K.duong(10, f.y - f.cs * 1.05, 200, f.y - f.cs * 1.05, '#dbe6f5', .25);
      K.T('In miễn phí tại gochoctap.vn  ·  Góc Học Tập – Vừa chơi vừa học', (f.x0 + f.x1) / 2, f.y, f.cs * .9, { c: XAM, w: 600, f: 'v', a: 'center', max: f.x1 - f.x0 - (so ? 40 : 0) });
      if (so) K.T(so, f.x1, f.y, f.cs * .9, { c: XAM, w: 600, f: 'v', a: 'right' });
    }
    c.restore();
  }

  /* ---------- Chọn mẫu cho từng môn (bản 20, 21/12): mỗi môn đã tích ở "Môn cần in" là một dòng, nên không sót môn ----------
     S.mauMon = { 'Toán': { m: id mẫu riêng, s: số nhãn riêng } } (không có m = dùng mẫu đang xem, không có s = số nhãn chung S.soTuy).
     Sticker: lưu một sticker của bộ; khi vẽ, anhBo đổi sang sticker cùng bộ đúng môn. */
  var henTuy = 0, verTuy = 0, tuyKhoa = '';
  var SO_TUY = (function () { var s = ''; for (var i = 1; i <= 10; i++) s += '<option value="' + i + '">' + i + ' nhãn</option>'; return s; })();
  function dsMonIn() { return S.mon.length ? S.mon.slice() : (S.tt.mon ? [S.tt.mon] : []); }
  function mauCua(mon) {
    var r = (S.mauMon || {})[mon] || {}, rieng = !!(r.m && THEO_ID[r.m]);
    return { m: rieng ? r.m : S.mau, s: Math.max(1, Math.min(10, +r.s || +S.soTuy || 1)), rieng: rieng };
  }
  function mauVe(id, mon) { var T = THEO_ID[id]; if (T && T.sk && typeof anhBo === 'function') T = anhBo(T, mon) || T; return T; }
  function tenMauCho(id, mon) { var T = mauVe(id, mon); return T ? (M.indexOf(T) + 1) + '. ' + T.ten : ''; }
  function soMauRieng() { return dsMonIn().filter(function (m) { return mauCua(m).rieng; }).length; }
  function tongTuy() { return dsMonIn().reduce(function (t, m) { return t + mauCua(m).s; }, 0); }
  function datMau(mon, id, so) {
    if (!S.mauMon) S.mauMon = {}; var r = S.mauMon[mon] || {};
    if (id !== undefined) { if (id && THEO_ID[id]) r.m = id; else delete r.m; }
    if (so !== undefined) { if (so && so !== (+S.soTuy || 1)) r.s = so; else delete r.s; }
    if (r.m || r.s) S.mauMon[mon] = r; else delete S.mauMon[mon];
  }
  function demThemIn() {
    var b = $('nvThemIn'); if (!b) return; var n = soMauRieng();
    b.innerHTML = '＋<span class="nv-an-nho"> Dùng cho môn</span>' + (n ? '<span class="nv-dem-in">' + n + '</span>' : '');
    b.title = 'Dùng mẫu này cho môn "' + (S.tt.mon || '…') + '" khi in "Chọn mẫu từng môn"';
    b.setAttribute('aria-label', b.title + (n ? '. Đã có ' + n + ' môn chọn mẫu riêng' : ''));
  }
  function ghiTuy() {
    var g = $('nvpTuyGhi'); if (!g) return; var ds = dsMonIn(), t = tongTuy(), l = luoiTrang(S), n = soMauRieng();
    g.innerHTML = ds.length ? '<b>' + ds.length + ' môn · ' + t + ' nhãn · ' + Math.ceil(t / Math.max(1, l.n)) + ' trang A4</b> (mỗi trang ' + l.n + ' nhãn ' + S.w + ' × ' + S.h + ' mm). '
      + (n ? n + ' môn có mẫu riêng, ' + (ds.length - n ? (ds.length - n) + ' môn dùng mẫu đang xem.' : 'không còn môn nào dùng mẫu đang xem.') : 'Tất cả đang dùng mẫu đang xem; bấm ảnh hoặc "Đổi mẫu" ở từng dòng để chọn mẫu riêng.')
      : 'Chưa tích môn nào. Chọn nhanh theo lớp hoặc tích môn ở danh sách "Môn cần in" phía trên.';
  }
  function dongTuy(mon, i) {
    var r = mauCua(mon), e = TI.e(mon);
    return '<li class="nv-tuy-dong' + (r.rieng ? ' rieng' : '') + '" data-i="' + i + '"><span class="nv-tuy-so">' + (i + 1) + '</span>'
      + '<button type="button" class="nv-tuy-xem" data-l="doi" aria-label="Chọn mẫu cho môn ' + e + '"><canvas class="nv-tuy-anh" aria-hidden="true"></canvas></button>'
      + '<span class="nv-tuy-o"><b class="nv-tuy-mon">' + e + '</b><span class="nv-tuy-mau">' + TI.e(tenMauCho(r.m, mon)) + (r.rieng ? '' : ' <em>· mẫu đang xem</em>') + '</span></span>'
      + '<select class="nv-o nv-tuy-sl" data-k="s" aria-label="Số nhãn môn ' + e + '">' + SO_TUY + '</select>'
      + '<span class="nv-tuy-dk"><button type="button" class="ti-btn nho" data-l="doi">Đổi mẫu</button>'
      + '<button type="button" class="nv-tuy-bo" data-l="bo" title="Bỏ mẫu riêng, dùng mẫu đang xem" aria-label="Bỏ mẫu riêng của môn ' + e + '"' + (r.rieng ? '' : ' disabled') + '>↺</button></span></li>';
  }
  function veDsTuy() {
    demThemIn(); var ul = $('nvpTuy'); if (!ul) return; var ds = dsMonIn();
    tuyKhoa = S.mau + '|' + S.w + 'x' + S.h + '|' + S.nn;
    ul.innerHTML = ds.map(dongTuy).join('');
    ul.querySelectorAll('.nv-tuy-dong').forEach(function (li, i) { li.querySelector('[data-k=s]').value = mauCua(ds[i]).s; });
    document.querySelectorAll('#nvpTuySo button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.v === (+S.soTuy || 1)); });
    ghiTuy(); veAnhTuy();
  }
  function veMotTuy(li, ep) {
    var mon = dsMonIn()[+li.dataset.i], cv = li.querySelector('canvas'); if (!mon || !cv) return; var r = mauCua(mon);
    var key = r.m + '|' + mon + '|' + S.w + 'x' + S.h + '|' + verTuy; if (!ep && li._k === key) return; li._k = key;
    var dpr = Math.min(2, window.devicePixelRatio || 1), cw = li.clientWidth < 440 ? 76 : 100, k = cw / S.w, ch = S.h * k;
    cv.style.width = cw + 'px'; cv.style.height = ch.toFixed(1) + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    var c = cv.getContext('2d'); c.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
    try { veNhan(c, THEO_ID[r.m], duLieu({ mon: tenMon(mon) }), 0, 0, S.w, S.h); } catch (er) { if (window.console) console.error(er); }
  }
  function veAnhTuy() {   /* mẫu đang xem / cỡ / ngôn ngữ đổi thì dựng lại dòng (tên mẫu mặc định đổi), còn lại chỉ vẽ lại ảnh */
    var ul = $('nvpTuy'); if (!ul) return;
    if (tuyKhoa !== S.mau + '|' + S.w + 'x' + S.h + '|' + S.nn) { veDsTuy(); return; }
    if (ul.closest('[hidden]') || !ul.offsetParent) return;
    ul.querySelectorAll('.nv-tuy-dong').forEach(function (li) { veMotTuy(li); });
  }
  function chonMauMon(mon) {   /* hộp chọn mẫu cho một môn: ảnh đã ghi sẵn môn đó; sticker mỗi bộ một ô */
    var daCo = {}, muc = M.filter(function (t) { if (!t.sk) return true; if (daCo[t.boSk]) return false; daCo[t.boSk] = 1; return true; });
    var ht = mauCua(mon), T0 = ht.rieng ? THEO_ID[ht.m] : null, idChon = null, io = null;
    function tenO(t) { return t.sk ? 'Sticker · ' + ((typeof BO_SK !== 'undefined' && BO_SK[t.boSk]) ? BO_SK[t.boSk][0] : 'bộ ' + t.boSk) : (M.indexOf(t) + 1) + '. ' + t.ten; }
    function tenNhom(k) { var g = NHOM.filter(function (n) { return n[0] === k; })[0]; return g ? g[1] : ''; }
    var nhom = NHOM.filter(function (g) { return muc.some(function (t) { return t.nhom === g[0]; }); });
    var noi = '<div class="nv-hop-loc"><select class="nv-o" id="nvHopNhom" aria-label="Lọc nhóm mẫu"><option value="">Tất cả ' + muc.length + ' mẫu</option>'
      + nhom.map(function (g) { return '<option value="' + g[0] + '">' + TI.e(g[1]) + '</option>'; }).join('') + '</select>'
      + '<input class="nv-o" id="nvHopTim" type="search" autocomplete="off" placeholder="Tìm mẫu: gấu, tên lửa, ô li…" aria-label="Tìm mẫu"></div>'
      + '<p class="nv-ghi nv-hop-ghi">Ảnh đã ghi sẵn môn <b>' + TI.e(mon) + '</b>. Sticker tự lấy hình đúng môn trong bộ.</p>'
      + '<div class="nv-hop-luoi" id="nvHopLuoi">' + muc.map(function (t) {
        var dang = !!T0 && (t.id === T0.id || (t.sk && T0.sk && t.boSk === T0.boSk)), ten = tenO(t);
        return '<button type="button" class="nv-hop-thu" data-id="' + t.id + '" data-nhom="' + t.nhom + '" data-tim="' + TI.e(boDau(ten + ' ' + tenNhom(t.nhom))) + '" aria-pressed="' + dang + '"><canvas aria-hidden="true"></canvas><span>' + TI.e(ten) + '</span></button>';
      }).join('') + '</div><p class="nv-rong" id="nvHopRong" hidden>Không có mẫu phù hợp từ khóa.</p>';
    return TIEX.hop({
      tieu: 'Chọn mẫu cho môn ' + mon, noi: noi,
      nut: [{ t: 'Hủy', v: null }, { t: 'Dùng mẫu đang xem', v: '' }, { t: 'Chọn', lop: 'nv-an', gt: function () { return idChon; } }],
      mo: function (k) {
        k.classList.add('nv-hop-rong'); var hop = k.querySelector('.tx-hop-o'), luoi = k.querySelector('#nvHopLuoi'), d = duLieu({ mon: tenMon(mon) }), dpr = Math.min(2, window.devicePixelRatio || 1);
        function ve(el) {
          var cv = el.querySelector('canvas'), cw = Math.max(80, el.clientWidth - 12), kk = cw / S.w, ch = S.h * kk;
          cv.style.width = cw + 'px'; cv.style.height = ch.toFixed(1) + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
          var c = cv.getContext('2d'); c.setTransform(kk * dpr, 0, 0, kk * dpr, 0, 0); try { veNhan(c, THEO_ID[el.dataset.id], d, 0, 0, S.w, S.h); } catch (er) { }
        }
        var cac = luoi.querySelectorAll('.nv-hop-thu');
        if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { ve(e.target); io.unobserve(e.target); } }); }, { root: hop, rootMargin: '300px' }); cac.forEach(function (el) { io.observe(el); }); }
        else cac.forEach(ve);
        function locHop() {
          var nh = k.querySelector('#nvHopNhom').value, q = boDau(k.querySelector('#nvHopTim').value.trim()), con = 0;
          cac.forEach(function (el) { var an = (nh && el.dataset.nhom !== nh) || (q && !q.split(/\s+/).every(function (w) { return el.dataset.tim.indexOf(w) >= 0; })); el.hidden = !!an; if (!an) con++; });
          k.querySelector('#nvHopRong').hidden = con > 0;
        }
        k.querySelector('#nvHopNhom').addEventListener("change", locHop); k.querySelector('#nvHopTim').addEventListener("input", locHop);
        luoi.addEventListener('click', function (e) { var b = e.target.closest('.nv-hop-thu'); if (!b) return; idChon = b.dataset.id; var n = k.querySelector('[data-nut="2"]'); if (n) n.click(); });
        var dang = luoi.querySelector('[aria-pressed=true]'); if (dang) setTimeout(function () { dang.scrollIntoView({ block: 'center' }); }, 60);
      }
    }).then(function (v) { var k = document.querySelector('.tx-hop'); if (k) k.classList.remove('nv-hop-rong'); if (io) io.disconnect(); return v; });
  }
  function tuyXong(thongBao) { luu(); veDsTuy(); veChipMon(); if (window.nvpVe) window.nvpVe(); if (thongBao) TI.bao(thongBao); }
  function ganTuy() {
    if (!S.mauMon || typeof S.mauMon !== 'object' || Array.isArray(S.mauMon)) S.mauMon = {};
    if (Array.isArray(S.tuChon)) {   /* bản 18 lưu danh sách dòng mẫu – môn: chuyển sang mẫu riêng theo môn */
      S.tuChon.forEach(function (r) { if (r && r.n && THEO_ID[r.m] && !S.mauMon[r.n]) S.mauMon[r.n] = r.s > 1 ? { m: r.m, s: Math.min(10, r.s) } : { m: r.m }; });
      delete S.tuChon;
    }
    Object.keys(S.mauMon).forEach(function (k) { var r = S.mauMon[k]; if (!r || (r.m && !THEO_ID[r.m])) delete S.mauMon[k]; });
    if (!(+S.soTuy >= 1)) S.soTuy = 1;
    var nut = $('nvThemIn');
    if (nut) nut.addEventListener('click', function () {   /* dùng mẫu đang xem cho môn đang gõ; môn chưa có trong danh sách thì thêm vào */
      var mon = (S.tt.mon || '').trim(); if (!mon) { TI.bao('Gõ tên môn ở ô "Môn học / Tên vở" trước đã'); return; }
      var moi = S.mon.indexOf(mon) < 0; if (moi) { if (tatCaMon().indexOf(mon) < 0) S.monThem.push(mon); S.mon.push(mon); veMon(); }
      datMau(mon, S.mau); luu(); veDsTuy();
      if (dk && dk.mau() !== 'tuy') dk.chon('tuy'); else if (window.nvpVe) window.nvpVe();
      TI.bao('Môn ' + mon + ' in bằng mẫu ' + tenMauCho(S.mau, mon) + (moi ? ' (đã thêm môn vào danh sách)' : '') + '. Xem ở ' + (hep() ? 'bước 4 In A4.' : 'phần In nhãn vở.')); TI.am.click();
    });
    var ul = $('nvpTuy'); veDsTuy(); if (!ul) return;
    ul.addEventListener('click', function (e) {
      var b = e.target.closest('[data-l]'); if (!b || b.disabled) return; var li = b.closest('.nv-tuy-dong'), mon = dsMonIn()[+li.dataset.i]; if (!mon) return;
      if (b.dataset.l === 'bo') { datMau(mon, ''); tuyXong(); var f = ul.querySelector('.nv-tuy-dong[data-i="' + li.dataset.i + '"] [data-l=doi].ti-btn'); if (f) f.focus(); return; }
      chonMauMon(mon).then(function (v) {
        if (v === null || v === undefined) { b.focus(); return; }
        datMau(mon, v); tuyXong(); TI.am.click();
        var f = ul.querySelector('.nv-tuy-dong[data-i="' + li.dataset.i + '"] [data-l=doi].ti-btn'); if (f) f.focus({ preventScroll: true });
      });
    });
    ul.addEventListener('change', function (e) { if (e.target.dataset.k !== 's') return; var li = e.target.closest('.nv-tuy-dong'), mon = dsMonIn()[+li.dataset.i]; if (!mon) return; datMau(mon, undefined, +e.target.value || 1); luu(); ghiTuy(); if (window.nvpVe) window.nvpVe(); });
    var nh = $('nvpTuyNhanh');
    if (nh) {
      var bo = $('nvpTuyBo');
      if (bo && typeof BO_SK !== 'undefined') bo.innerHTML = '<option value="">Một bộ sticker…</option>' + Object.keys(BO_SK).map(function (k) { return '<option value="' + k + '">Sticker · ' + TI.e(BO_SK[k][0]) + '</option>'; }).join('');
      nh.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a]'); if (!b) return; var ds = dsMonIn(); if (!ds.length) return;
        if (b.dataset.a === 'xem') { ds.forEach(function (m) { datMau(m, ''); }); tuyXong('Tất cả ' + ds.length + ' môn dùng mẫu đang xem'); }
        else if (b.dataset.a === 'khac') {   /* như "Mỗi môn một mẫu": các mẫu kế tiếp nhau, bắt đầu từ mẫu đang xem (bỏ qua sticker để mỗi môn một kiểu) */
          var ll = M.filter(function (t) { return !t.sk; }), b0 = Math.max(0, ll.indexOf(THEO_ID[S.mau]));
          ds.forEach(function (m, j) { datMau(m, ll[(b0 + j) % ll.length].id); }); tuyXong('Mỗi môn một mẫu khác nhau, đổi từng dòng nếu cần');
        }
      });
      if (bo) bo.addEventListener('change', function () {
        var v = +bo.value; if (!v) return; var t = M.filter(function (x) { return x.sk && x.boSk === v; })[0]; bo.value = ''; if (!t) return;
        dsMonIn().forEach(function (m) { datMau(m, t.id); }); tuyXong('Tất cả các môn dùng bộ sticker ' + BO_SK[v][0]);
      });
    }
    var so = $('nvpTuySo');
    if (so) so.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return; S.soTuy = +b.dataset.v;
      Object.keys(S.mauMon).forEach(function (k) { delete S.mauMon[k].s; if (!S.mauMon[k].m) delete S.mauMon[k]; }); tuyXong();
    });
  }

  /* ---------- Các bước (bản 19): 1 chọn mẫu · 2 thông tin · 3 chữ & màu · 4 in A4 ----------
     Màn rộng: thanh bước ở đầu công cụ, bấm để tới đúng chỗ (2, 3 là hai thẻ của bảng bên trái).
     Màn ≤ 1020 px: thanh bước nằm trong khung xem dính trên đầu, mỗi lần chỉ hiện một phần (html[data-nvb]);
     phần In nhãn vở được đưa vào trong công cụ để khung xem và thanh bước vẫn dính khi cuộn. */
  var MQ_HEP = window.matchMedia ? window.matchMedia('(max-width:1020px)') : { matches: false };
  function hep() { return MQ_HEP.matches; }
  function veBuoc() {
    if (['mau', 'tt', 'chu', 'in'].indexOf(S.mb) < 0) S.mb = 'mau';
    document.documentElement.dataset.nvb = S.mb;
    document.querySelectorAll('#nvBuocDd [data-b]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.b === S.mb); });
    document.querySelectorAll('#nvBuoc [data-b]').forEach(function (b) { if (b.dataset.b === S.tab) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  var neoIn = null;
  function choIn() {   /* màn hẹp: phần In vào trong công cụ (cuối khung); màn rộng: trả về chỗ cũ ngay sau công cụ */
    var el = $('nvpIn'), k = document.querySelector('#nvTool .nv-khung'); if (!el || !k) return;
    if (!neoIn) { neoIn = document.createComment('cho-phan-in'); el.parentNode.insertBefore(neoIn, el); }
    if (hep()) { if (el.parentNode !== k) k.appendChild(el); } else if (el.parentNode === k) neoIn.parentNode.insertBefore(el, neoIn);
  }
  function denBuoc(b) {
    if (b === 'tt' || b === 'chu') { S.tab = b; moTab(); }
    if (hep()) {
      S.mb = b; veBuoc(); luu();
      requestAnimationFrame(function () {   /* đưa phần vừa mở lên ngay dưới khung xem đang dính */
        var xem = document.querySelector('.nv-xem'), el = b === 'mau' ? document.querySelector('.nv-tv') : b === 'in' ? $('nvpIn') : document.querySelector('.nv-trai');
        if (!xem || !el) return; var day = xem.getBoundingClientRect().bottom, y = el.getBoundingClientRect().top;
        if (y < day + 4 || y > innerHeight - 80) window.scrollTo({ top: Math.max(0, scrollY + y - day - 10), behavior: 'smooth' });
      });
      if (b === 'in' && window.nvpVe) window.nvpVe();
      return;
    }
    luu();
    if (b === 'mau') { var tv = document.querySelector('.nv-tv'); if (tv && (tv.getBoundingClientRect().top < 0 || tv.getBoundingClientRect().top > innerHeight - 120)) tv.scrollIntoView({ behavior: 'smooth', block: 'start' }); var tim = $('nvTim'); if (tim) tim.focus({ preventScroll: true }); }
    else if (b === 'in') { var pi = $('nvpIn'); if (pi) pi.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else { var tr = document.querySelector('.nv-trai'), r = tr && tr.getBoundingClientRect(); if (r && (r.top < 60 || r.top > innerHeight - 120)) $('nvTool').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  function ganBuoc() {
    ['nvBuoc', 'nvBuocDd'].forEach(function (id) { var g = $(id); if (g) g.addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (b) { denBuoc(b.dataset.b); TI.am.click(); } }); });
    var dd = $('nvBuocDd');   /* thanh bước dạng thẻ: ← → chuyển bước */
    if (dd) dd.addEventListener('keydown', function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); e.stopPropagation();
      var ds = ['mau', 'tt', 'chu', 'in'], i = (ds.indexOf(S.mb) + (e.key === 'ArrowRight' ? 1 : 3)) % 4; denBuoc(ds[i]); var n = dd.querySelector('[data-b="' + ds[i] + '"]'); if (n) n.focus(); });
    choIn(); veBuoc();
    if (MQ_HEP.addEventListener) MQ_HEP.addEventListener('change', function () { choIn(); veBuoc(); veLai(); });
  }

  /* ---------- Vị trí khối thông tin: bảng chỉnh ở bước 3 (chung / riêng mẫu đang xem), kéo thả trên ảnh xem trước,
     hộp chỉnh riêng từng mẫu ở phần In (danh sách mẫu có trên trang, hoặc bấm vào nhãn trên trang xem trước) ---------- */
  var hopXem = null, vtSang = false, veHopVt = null, henHopVt = 0, trangXem = null, henVt = 0, vtKhoa = '';
  function idDang() { var T = mauVe(S.mau, S.tt.mon); return T ? T.id : S.mau; }
  function vtRieng(id) { return !!(id && S.ttMau && S.ttMau[id]); }
  function vtLay(id) { return vtSach(vtRieng(id) ? S.ttMau[id] : S.ttD); }
  function vtDat(id, v) { v = vtSach(v); if (id) S.ttMau[id] = v; else S.ttD = v; luu(); veLai(); }   /* id: ghi riêng mẫu đó; không có id: chỉnh chung */
  function soVt(k, v) { return k === 'r' ? v + '%' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%'; }
  function napVt() {
    if (!$('nvVtX')) return; var id = idDang(), rieng = vtRieng(id), v = vtLay(id);
    ['x', 'y', 'r'].forEach(function (k) { var K = k.toUpperCase(); $('nvVt' + K).value = v[k]; $('nvVt' + K + 'So').textContent = soVt(k, v[k]); });
    document.querySelectorAll('#nvVtAp button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.v === 'rieng') === rieng)); });
    $('nvVtTT').textContent = rieng ? 'Đang chỉnh riêng mẫu ' + tenMauCho(id, S.tt.mon) + '.' : 'Đang chỉnh chung cho mọi mẫu (mẫu có vị trí riêng giữ nguyên).';
    var n = Object.keys(S.ttMau || {}).length, b = $('nvVtBoHet'); b.hidden = !n; b.textContent = 'Bỏ vị trí riêng của ' + n + ' mẫu';
    $('nvVtLai').disabled = vtGoc(v);
  }
  function ganKeoTT(cv, layHop, layGT, dat) {   /* kéo khối thông tin trên một khung xem; tọa độ tính theo điểm ảnh thật của canvas */
    var keo = null, tren = false;
    function diem(e) { var b = cv.getBoundingClientRect(), s = cv.width / Math.max(1, b.width); return [(e.clientX - b.left) * s, (e.clientY - b.top) * s]; }
    function trong(p) { var h = layHop(); if (!h) return false; var pad = cv.width * .015; return p[0] >= h.x0 - pad && p[0] <= h.x1 + pad && p[1] >= h.y0 - pad && p[1] <= h.y1 + pad; }
    cv.addEventListener('pointerdown', function (e) { if (e.button > 0) return; var p = diem(e); if (!trong(p)) return; var h = layHop(); keo = { p: p, v: layGT(), W: h.W, H: h.H }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); cv.classList.add('nv-keo'); });
    cv.addEventListener('pointermove', function (e) {
      var p = diem(e);
      if (!keo) { var t = trong(p); if (t !== tren) { tren = t; cv.style.cursor = t ? 'move' : ''; dat(null, t); } return; }
      dat({ x: keo.v.x + (p[0] - keo.p[0]) / keo.W * 100, y: keo.v.y + (p[1] - keo.p[1]) / keo.H * 100 }, true);
    });
    function het() { if (!keo) return; keo = null; cv.classList.remove('nv-keo'); dat(null, tren); }
    cv.addEventListener('pointerup', het); cv.addEventListener('pointercancel', het);
    cv.addEventListener('pointerleave', function () { if (!keo && tren) { tren = false; cv.style.cursor = ''; dat(null, false); } });
    cv.addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t && trong(diem(t))) e.preventDefault(); }, { passive: false });   /* chạm đúng khối thông tin: kéo khối, không cuộn trang */
  }
  function ganVt() {
    if (!S.ttMau || typeof S.ttMau !== 'object' || Array.isArray(S.ttMau)) S.ttMau = {};
    S.ttD = vtSach(S.ttD); Object.keys(S.ttMau).forEach(function (k) { if (!THEO_ID[k]) delete S.ttMau[k]; else S.ttMau[k] = vtSach(S.ttMau[k]); });
    if (!$('nvVtX')) return;
    ['x', 'y', 'r'].forEach(function (k) { $('nvVt' + k.toUpperCase()).addEventListener('input', function () { var id = idDang(), v = vtLay(id); v[k] = +this.value; vtDat(vtRieng(id) ? id : null, v); }); });
    $('nvVtAp').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return; var id = idDang(), r = vtRieng(id);
      if (b.dataset.v === 'rieng' && !r) { S.ttMau[id] = vtLay(null); TI.bao('Mẫu này có vị trí riêng: chỉnh tiếp chỉ đổi mẫu này'); }
      else if (b.dataset.v === 'chung' && r) { delete S.ttMau[id]; TI.bao('Mẫu này dùng lại vị trí chung'); }
      luu(); veLai();
    });
    $('nvVtLai').addEventListener('click', function () { var id = idDang(); vtDat(vtRieng(id) ? id : null, VT0); });
    $('nvVtBoHet').addEventListener('click', function () { var n = Object.keys(S.ttMau).length; S.ttMau = {}; luu(); veLai(); TI.bao('Đã bỏ vị trí riêng của ' + n + ' mẫu'); });
    ganKeoTT($('nvXem'), function () { return hopXem; }, function () { return vtLay(idDang()); }, function (v, sang) {
      if (v) { var id = idDang(), cu = vtLay(id); cu.x = v.x; cu.y = v.y; vtDat(vtRieng(id) ? id : null, cu); }
      if (sang !== vtSang) { vtSang = sang; veLai(); }
    });
  }
  function chinhViTri(id, mon) {   /* hộp chỉnh riêng một mẫu (khi in): kéo trên nhãn lớn hoặc thanh trượt; Hủy trả lại như trước */
    var T = THEO_ID[id]; if (!T || !window.TIEX) return; var cu = vtRieng(id) ? vtSach(S.ttMau[id]) : null, hop = null, sang = false;
    function thanhH(k, ten, mn, mx) { return '<label class="nv-thanh" for="nvVtH' + k + '"><span>' + ten + '</span><input type="range" id="nvVtH' + k + '" min="' + mn + '" max="' + mx + '" step="1"><span class="so" id="nvVtH' + k + 'So"></span></label>'; }
    var noi = '<div class="nv-vt-hop"><div class="nv-vt-giay"><canvas id="nvVtCv" role="img" aria-label="Xem trước nhãn, kéo khối thông tin để dời"></canvas></div>'
      + '<p class="nv-ghi">Kéo khối Trường, Họ và tên… ngay trên nhãn, hoặc dùng thanh trượt. Chỉ đổi mẫu này, các mẫu khác giữ nguyên.</p>'
      + thanhH('X', 'Trái ↔ phải', -VT_X, VT_X) + thanhH('Y', 'Lên ↕ xuống', -VT_X, VT_X) + thanhH('R', 'Bề rộng', VT_R[0], VT_R[1])
      + '<div class="nv-vt-hang"><span class="nv-vt-tt" id="nvVtHTT"></span><button type="button" class="ti-btn nho" id="nvVtHChung">↺ Theo vị trí chung</button></div></div>';
    return TIEX.hop({
      tieu: 'Vị trí thông tin · ' + tenMauCho(id, mon), noi: noi, nut: [{ t: 'Hủy', v: 'huy' }, { t: 'Xong', lop: 'chinh', v: 'xong' }],
      mo: function (k) {
        var cv = k.querySelector('#nvVtCv');
        function ve() {
          if (!cv.isConnected) return; var dpr = Math.min(3, window.devicePixelRatio || 1), cw = Math.max(200, Math.min(560, (cv.parentNode.clientWidth || 480) - 2)), kk = cw / S.w, ch = S.h * kk;
          cv.style.width = cw + 'px'; cv.style.height = ch.toFixed(1) + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
          var c = cv.getContext('2d'); c.setTransform(kk * dpr, 0, 0, kk * dpr, 0, 0); c.clearRect(0, 0, S.w, S.h);
          var o = { mon: mon, ghiHop: function (h) { hop = h; } }; if (sang) o.vienHop = 1;
          try { veNhan(c, T, duLieu(o), 0, 0, S.w, S.h); } catch (er) { if (window.console) console.error(er); }
          var v = vtLay(id), r = vtRieng(id);
          ['x', 'y', 'r'].forEach(function (q) { var K = q.toUpperCase(); k.querySelector('#nvVtH' + K).value = v[q]; k.querySelector('#nvVtH' + K + 'So').textContent = soVt(q, v[q]); });
          k.querySelector('#nvVtHTT').textContent = r ? 'Mẫu này có vị trí riêng.' : 'Mẫu này đang theo vị trí chung.';
          k.querySelector('#nvVtHChung').disabled = !r;
        }
        function dat(v) { var g = vtLay(id); Object.keys(v).forEach(function (q) { g[q] = v[q]; }); vtDat(id, g); ve(); }
        ['x', 'y', 'r'].forEach(function (q) { k.querySelector('#nvVtH' + q.toUpperCase()).addEventListener('input', function () { var o2 = {}; o2[q] = +this.value; dat(o2); }); });
        k.querySelector('#nvVtHChung').addEventListener('click', function () { delete S.ttMau[id]; luu(); veLai(); ve(); });
        ganKeoTT(cv, function () { return hop; }, function () { return vtLay(id); }, function (v, s2) { if (v) dat({ x: v.x, y: v.y }); if (s2 !== sang) { sang = s2; ve(); } });
        veHopVt = ve; ve(); setTimeout(ve, 60);
      }
    }).then(function (v) {
      veHopVt = null;
      if (v === 'huy') { if (cu) S.ttMau[id] = cu; else delete S.ttMau[id]; luu(); veLai(); }
      vtKhoa = ''; veVtIn();
    });
  }
  function vtDsIn() {   /* các mẫu (đúng hình vẽ ra) có trên những trang sẽ in, theo cách in đang chọn */
    if (!dk || !window.TIIN) return []; var cach = dk.mau(); if (cach === 'ten') return [];
    var o = duLieu(), ds = [], thay = {}; o.soMoi = +TIIN.gt('nvpSoMoi') || 2;
    try { trangIn(o, cach).forEach(function (t) { t.o.forEach(function (it) { if (it.k !== 'nhan') return; var T = mauVe(it.mau, it.mon); if (!T) return; if (thay[T.id]) { thay[T.id].n++; return; } thay[T.id] = { id: T.id, mon: it.mon, n: 1 }; ds.push(thay[T.id]); }); }); } catch (er) { if (window.console) console.error(er); }
    return ds;
  }
  function veVtIn() {
    var ul = $('nvpVt'); if (!ul) return; var ds = vtDsIn();
    var khoa = ds.map(function (d) { return d.id + ':' + d.mon + ':' + d.n + ':' + (vtRieng(d.id) ? 1 : 0); }).join('|') + '|' + S.nn;
    if (khoa !== vtKhoa) {
      vtKhoa = khoa;
      ul.innerHTML = ds.length ? ds.map(function (d) {
        var r = vtRieng(d.id), ten = TI.e(tenMauCho(d.id, d.mon));
        return '<li><button type="button" class="nv-vt-the' + (r ? ' rieng' : '') + '" data-id="' + d.id + '" data-mon="' + TI.e(d.mon) + '" aria-label="Chỉnh vị trí thông tin mẫu ' + ten + '">'
          + '<canvas aria-hidden="true"></canvas><span class="nv-vt-ten">' + ten + '</span><span class="nv-vt-nhan">' + (r ? 'Vị trí riêng' : 'Theo chung') + ' · ' + d.n + ' nhãn</span></button></li>';
      }).join('') : '<li class="nv-rong">Chưa có nhãn nào trên trang.</li>';
    }
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    ul.querySelectorAll('.nv-vt-the').forEach(function (b) {
      var cv = b.querySelector('canvas'), cw = 96, kk = cw / S.w, ch = S.h * kk;
      cv.style.width = cw + 'px'; cv.style.height = ch.toFixed(1) + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      var c = cv.getContext('2d'); c.setTransform(kk * dpr, 0, 0, kk * dpr, 0, 0);
      try { veNhan(c, THEO_ID[b.dataset.id], duLieu({ mon: b.dataset.mon }), 0, 0, S.w, S.h); } catch (er) { }
    });
  }
  function ganVtIn() {
    var ul = $('nvpVt'); if (ul) ul.addEventListener('click', function (e) { var b = e.target.closest('.nv-vt-the'); if (b) chinhViTri(b.dataset.id, b.dataset.mon); });
    var px = $('nvpXem'); if (!px) return;
    function nhanTai(e) {
      if (!trangXem || !dk || dk.mau() === 'ten') return null; var b = px.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 210, y = (e.clientY - b.top) / b.height * 297;
      for (var i = 0; i < trangXem.length; i++) { var it = trangXem[i]; if (it.k === 'nhan' && x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h) return it; }
      return null;
    }
    px.addEventListener('click', function (e) { var it = nhanTai(e); if (!it) return; var T = mauVe(it.mau, it.mon); if (T) chinhViTri(T.id, it.mon); });
    px.addEventListener('pointermove', function (e) { var co = !!nhanTai(e); px.style.cursor = co ? 'pointer' : ''; px.title = co ? 'Bấm để chỉnh vị trí thông tin của mẫu này' : ''; });
  }
  var dk = null;
  function taoIn() {
    if (!window.TIIN || !$('nvpIn')) return;
    var ph = []; PHONG.forEach(function (p) { if (p[8] || daNap[p[0]]) ph = ph.concat(chuoiPhong(p)); }); TIIN.themPhong(ph);
    function mau(id) { return { id: id, dau: false, trang: function (o) { return trangIn(o, id); }, ve: veTrang, ghi: CACH_IN[id][1] }; }
    dk = TIIN.tao({ ma: 'nvp', mau: Object.keys(CACH_IN).map(mau),
      doc: function () { var o = duLieu(); o.soMoi = +TIIN.gt('nvpSoMoi') || 2; o.coTen = TIIN.gt('nvpCoTen') || '50x20'; return o; },
      tenTep: function (o, m) { var t = coTen(o); return 'nhan-vo-' + CACH_IN[m][0] + '-' + (m === 'ten' ? t[0] + 'x' + t[1] : o.w + 'x' + o.h) + 'mm'; } });
    var hen = 0; window.nvpVe = function () { clearTimeout(hen); hen = setTimeout(function () { dk.ve(); }, 350); };
    var ta = $('nvpDsLop'), ghi = $('nvpDsGhi'), ghi0 = ghi ? ghi.textContent : '';
    function demLop() { if (!ghi) return; var n = dsLop(S).length, m = Math.max(1, S.mon.length), so = +TIIN.gt('nvpSoMoi') || 2, l = luoiTrang(S);
      ghi.textContent = n ? n + ' bạn × ' + m + ' môn × ' + so + ' nhãn = ' + n * m * so + ' nhãn, khoảng ' + Math.ceil(n * m * so / Math.max(1, l.n)) + ' trang A4.' : ghi0; }
    ganTuy(); ganVtIn();
    var gm = $('nvpGhiMau'), tm = document.querySelector('#nvpIn .tin-mau'); if (gm && tm) tm.parentNode.insertBefore(gm, tm.nextSibling);   /* bản 19: lời giải thích cách in nằm ngay dưới các nút chọn */
    if (ta) { ta.value = S.dsLop || ''; ta.addEventListener('input', function () { S.dsLop = this.value; luu(); demLop(); window.nvpVe(); }); demLop();
      $('nvpIn').addEventListener('click', function (e) { if (e.target.closest('#nvpSoMoi')) setTimeout(demLop, 30); }); }
  }

  /* ---------- Khởi động ---------- */
  ganVt(); napO(); moTab(); ganSuKien(); dungThuVien(); veXem(); taoIn(); ganBuoc();
  document.querySelectorAll('#nvLoc button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.nhom === S.nhom); });

  napPhong(phongDung()).then(function () { veLai(); dungThuVien(); });
  if (document.fonts) document.fonts.addEventListener('loadingdone', function () { DO_CHU = {}; CAO_H = {}; veLai(); });   /* phông (cả phần chữ có dấu) vừa tải xong: đo lại kích thước chữ, tránh giữ số đo của phông tạm */
  window.NV_TEST = { M: M, S: function () { return S; }, veNhan: veNhan, loaiMon: loaiMon, luoiTrang: luoiTrang, PHONG: PHONG, napPhong: napPhong, font: font, dayNet: dayNet, anhMau: anhMau, hop: function () { return hopXem; }, anhBo: anhBo };
})();
