/* =====================================================================
   BỘ SƯU TẬP STICKER & HUY HIỆU (TOÁN 1–5, TIẾNG ANH & TIẾNG VIỆT 1)
   Tách riêng theo từng môn học và từng học sinh (sdt + passcode / khách).
   Hỗ trợ đồng thời trình duyệt (window.BoSuuTap) và Node.js (module.exports).
   ===================================================================== */
(function (root) {
  'use strict';

  var TIEN_TO_LUU = 'gc_bst_v1_';
  var SVG_UID = 0;

  /* ---------- Chuẩn hoá & ngày tháng ---------- */
  function soGon(s) {
    var d = String(s || '').replace(/\D/g, '');
    if (/^84\d{9}$/.test(d)) d = d.slice(2);
    return d.replace(/^0+/, '');
  }

  function chuanKhoaHS(tk) {
    if (!tk || !tk.sdt || !tk.pass) return 'khach';
    var s = soGon(tk.sdt);
    var p = String(tk.pass).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, function (ch) {
      return '_x' + ch.charCodeAt(0).toString(16) + '_';
    });
    if (!s || !p) return 'khach';
    return 'hs_' + s + '_' + p;
  }

  function ngayHomNay(nowMs) {
    var d = nowMs ? new Date(nowMs) : new Date();
    var y = d.getFullYear();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function ngayTuMs(ms) {
    var n = Number(ms);
    if (!isFinite(n) || n <= 0) return '';
    return ngayHomNay(n);
  }

  function hopNhatMangChu(a, b) {
    var seen = {};
    var out = [];
    [a, b].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (v) {
        var s = String(v || '').trim();
        if (s && !seen[s]) { seen[s] = true; out.push(s); }
      });
    });
    return out;
  }

  function phanTichNgayUTC(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return Math.floor(dt.getTime() / 86400000);
  }

  function tinhChuoiNgay(dsNgay, homNayStr) {
    var map = {};
    (Array.isArray(dsNgay) ? dsNgay : []).forEach(function (s) {
      var u = phanTichNgayUTC(s);
      if (u !== null) map[u] = true;
    });
    var days = Object.keys(map).map(Number).sort(function (a, b) { return a - b; });
    if (!days.length) return { chuoiHienTai: 0, chuoiMax: 0, tongNgay: 0 };

    var max = 1, curRun = 1;
    for (var i = 1; i < days.length; i++) {
      if (days[i] === days[i - 1] + 1) {
        curRun++;
        if (curRun > max) max = curRun;
      } else {
        curRun = 1;
      }
    }

    var todayU = phanTichNgayUTC(homNayStr || ngayHomNay());
    var last = days[days.length - 1];
    var hienTai = 0;
    if (todayU !== null && (last === todayU || last === todayU - 1)) {
      hienTai = 1;
      for (var j = days.length - 2; j >= 0; j--) {
        if (days[j] === days[j + 1] - 1) hienTai++;
        else break;
      }
    }
    return { chuoiHienTai: hienTai, chuoiMax: max, tongNgay: days.length };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- Danh mục môn học & mốc sao theo khối lớp ---------- */
  var DANH_MUC_MON = {
    'toan-1': { nhom: 'toan', ten: 'Toán lớp 1', ngan: 'Toán 1', bieu: '📐', buoc: 5, tongSticker: 48, donVi: 'sao', mocSao: [30, 80, 140, 210], mocBaSao: 60, tongBai: 41 },
    'toan-2': { nhom: 'toan', ten: 'Toán lớp 2', ngan: 'Toán 2', bieu: '📐', buoc: 5, tongSticker: 48, donVi: 'sao', mocSao: [40, 120, 220, 340], mocBaSao: 100, tongBai: 75 },
    'toan-3': { nhom: 'toan', ten: 'Toán lớp 3', ngan: 'Toán 3', bieu: '📐', buoc: 5, tongSticker: 48, donVi: 'sao', mocSao: [40, 120, 220, 340], mocBaSao: 100, tongBai: 81 },
    'toan-4': { nhom: 'toan', ten: 'Toán lớp 4', ngan: 'Toán 4', bieu: '📐', buoc: 5, tongSticker: 48, donVi: 'sao', mocSao: [40, 120, 220, 340], mocBaSao: 100, tongBai: 73 },
    'toan-5': { nhom: 'toan', ten: 'Toán lớp 5', ngan: 'Toán 5', bieu: '📐', buoc: 5, tongSticker: 48, donVi: 'sao', mocSao: [40, 120, 220, 340], mocBaSao: 100, tongBai: 75 },
    'ta-sgk-1': { nhom: 'ta-sgk', ten: 'Tiếng Anh Lớp 1', ngan: 'TA Lớp 1', bieu: '📘', buoc: 2, tongSticker: 30, donVi: 'sao' },
    'ta-sgk-2': { nhom: 'ta-sgk', ten: 'Tiếng Anh Lớp 2', ngan: 'TA Lớp 2', bieu: '📘', buoc: 2, tongSticker: 30, donVi: 'sao' },
    'ta-sgk-3': { nhom: 'ta-sgk', ten: 'Tiếng Anh Lớp 3', ngan: 'TA Lớp 3', bieu: '📘', buoc: 2, tongSticker: 37, donVi: 'sao' },
    'ta-sgk-4': { nhom: 'ta-sgk', ten: 'Tiếng Anh Lớp 4', ngan: 'TA Lớp 4', bieu: '📘', buoc: 2, tongSticker: 37, donVi: 'sao' },
    'ta-sgk-5': { nhom: 'ta-sgk', ten: 'Tiếng Anh Lớp 5', ngan: 'TA Lớp 5', bieu: '📘', buoc: 2, tongSticker: 37, donVi: 'sao' },
    'ta-nghe': { nhom: 'ta-nghe', ten: 'Luyện nghe Tiếng Anh', ngan: 'Luyện nghe', bieu: '🎧', buoc: 3, tongSticker: 48, donVi: 'bài nghe' },
    'ta-pre-a1': { nhom: 'ta-nghe', ten: 'Tiếng Anh Pre A1', ngan: 'Pre A1', bieu: '🎧', buoc: 3, tongSticker: 48, donVi: 'bài nghe' },
    'ta-giao-tiep': { nhom: 'ta-giao-tiep', ten: 'Luyện giao tiếp', ngan: 'Giao tiếp', bieu: '💬', buoc: 5, tongSticker: 48, donVi: 'câu' },
    /* Tiếng Việt 1 (02/12): 142 bài (Tập 1: 85, Tập 2: 57) + 13 bài kiểm tra chủ đề, tối đa ~465 sao; 8 sao mở 1 sticker */
    'tv-1': { nhom: 'tv', ten: 'Tiếng Việt lớp 1', ngan: 'TV Lớp 1', bieu: '📗', buoc: 8, tongSticker: 48, donVi: 'sao', mocSao: [40, 120, 240, 360], mocBaSao: 100, tongBai: 142, tongKT: 13, tenDH: 'Tiếng Việt' },
    /* Tiếng Việt 2 (02/12): 66 bài (Tập 1: 34, Tập 2: 32) + 8 bài kiểm tra chủ đề, tối đa 222 sao; 4 sao mở 1 sticker (48 sticker ở 192 sao) */
    'tv-2': { nhom: 'tv', ten: 'Tiếng Việt lớp 2', ngan: 'TV Lớp 2', bieu: '📗', buoc: 4, tongSticker: 48, donVi: 'sao', mocSao: [20, 60, 120, 180], mocBaSao: 45, tongBai: 66, tongKT: 8, tenDH: 'Tiếng Việt' },
    /* Tiếng Việt 3, 4, 5 (19/12): mỗi lớp 66 bài (Tập 1: 34, Tập 2: 32) + 8 bài kiểm tra chủ đề, tối đa 222 sao; 4 sao mở 1 sticker (48 sticker ở 192 sao), như Lớp 2 */
    'tv-3': { nhom: 'tv', ten: 'Tiếng Việt lớp 3', ngan: 'TV Lớp 3', bieu: '📗', buoc: 4, tongSticker: 48, donVi: 'sao', mocSao: [20, 60, 120, 180], mocBaSao: 45, tongBai: 66, tongKT: 8, tenDH: 'Tiếng Việt' },
    'tv-4': { nhom: 'tv', ten: 'Tiếng Việt lớp 4', ngan: 'TV Lớp 4', bieu: '📗', buoc: 4, tongSticker: 48, donVi: 'sao', mocSao: [20, 60, 120, 180], mocBaSao: 45, tongBai: 66, tongKT: 8, tenDH: 'Tiếng Việt' },
    'tv-5': { nhom: 'tv', ten: 'Tiếng Việt lớp 5', ngan: 'TV Lớp 5', bieu: '📗', buoc: 4, tongSticker: 48, donVi: 'sao', mocSao: [20, 60, 120, 180], mocBaSao: 45, tongBai: 66, tongKT: 8, tenDH: 'Tiếng Việt' },
    /* Toán TIMO lớp 1 (10/12): 35 dạng × 2 mức × 3 sao + 5 kiểm tra chủ đề + thi thử = 228 sao; 4 sao mở 1 sticker (48 sticker ở 192 sao) */
    'timo-1': { nhom: 'toan', ten: 'Toán TIMO lớp 1', ngan: 'TIMO 1', bieu: '🚀', buoc: 4, tongSticker: 48, donVi: 'sao', mocSao: [30, 80, 130, 190], mocBaSao: 50, tongBai: 35, tenDH: 'TIMO' },
    /* Toán Kangaroo IKMC lớp 1–2 (18/12): 47 dạng × 2 mức × 3 sao + 8 kiểm tra chủ đề + thi thử = 309 sao; 6 sao mở 1 sticker (48 sticker ở 288 sao) */
    'ikmc-1': { nhom: 'toan', ten: 'Toán Kangaroo IKMC lớp 1–2', ngan: 'IKMC 1–2', bieu: '🏅', buoc: 6, tongSticker: 48, donVi: 'sao', mocSao: [40, 110, 180, 260], mocBaSao: 65, tongBai: 47, tenDH: 'Kangaroo' },
    'ikmc-3': { nhom: 'toan', ten: 'Toán Kangaroo IKMC lớp 3–4', ngan: 'IKMC 3–4', bieu: '🏅', buoc: 9, tongSticker: 48, donVi: 'sao', mocSao: [68, 187, 305, 442], mocBaSao: 110, tongBai: 83, tenDH: 'Kangaroo' },
    /* Toán Kangaroo IKMC lớp 5–6 (23/12, bản 2, chia lại 11 chủ đề): 134 dạng × 2 mức × 3 sao + 11 kiểm tra chủ đề × 3 + thi thử 3 = 840 sao; trọn 3 sao 134 × 2 + 12 = 280 */
    'ikmc-5': { nhom: 'toan', ten: 'Toán Kangaroo IKMC lớp 5–6', ngan: 'IKMC 5–6', bieu: '🏅', buoc: 17, tongSticker: 48, donVi: 'sao', mocSao: [108, 299, 489, 706], mocBaSao: 177, tongBai: 134, tenDH: 'Kangaroo' }
  };

  /* ---------- Bảng màu sống động + hoạ tiết cho Die-Cut Stickers ---------- */
  var CHU_DE_TOAN = [
    { ma: 'thu', ten: 'Bạn thú thông minh', mau1: '#ffe066', mau2: '#ff9f1c', vien: '#b45309', hoaVan: 'tia' },
    { ma: 'vutru', ten: 'Vũ trụ & Số học', mau1: '#60a5fa', mau2: '#4f46e5', vien: '#1e3a8a', hoaVan: 'sao' },
    { ma: 'vuon', ten: 'Khu vườn diệu kỳ', mau1: '#6ee7b7', mau2: '#059669', vien: '#065f46', hoaVan: 'soc' },
    { ma: 'dungcu', ten: 'Dụng cụ siêu đẳng', mau1: '#f9a8d4', mau2: '#db2777', vien: '#9d174d', hoaVan: 'cham' },
    { ma: 'phieuluu', ten: 'Chuyến phiêu lưu', mau1: '#fdba74', mau2: '#ea580c', vien: '#9a3412', hoaVan: 'vong' },
    { ma: 'khobau', ten: 'Kho báu Huyền thoại', mau1: '#fde047', mau2: '#f59e0b', mau3: '#ec4899', vien: '#92400e', hoaVan: 'cauvong' }
  ];

  var CHU_DE_TA = [
    { ma: 'animals', ten: 'Cute Animals', mau1: '#fda4af', mau2: '#e11d48', vien: '#881337', hoaVan: 'tia' },
    { ma: 'food', ten: 'Yummy Food', mau1: '#fde047', mau2: '#f97316', vien: '#9a3412', hoaVan: 'vong' },
    { ma: 'world', ten: 'Around The World', mau1: '#38bdf8', mau2: '#1d4ed8', vien: '#1e3a8a', hoaVan: 'sao' },
    { ma: 'music', ten: 'Music & Art', mau1: '#c4b5fd', mau2: '#7c3aed', vien: '#4c1d95', hoaVan: 'cham' },
    { ma: 'sport', ten: 'Sports & Fun', mau1: '#86efac', mau2: '#16a34a', vien: '#14532d', hoaVan: 'soc' },
    { ma: 'royal', ten: 'Royal Treasure', mau1: '#fef08a', mau2: '#eab308', mau3: '#6366f1', vien: '#78350f', hoaVan: 'cauvong' }
  ];

  var CHU_DE_TV = [
    { ma: 'chucai', ten: 'Chữ cái tinh nghịch', mau1: '#c4b5fd', mau2: '#7c3aed', vien: '#4c1d95', hoaVan: 'cham' },
    { ma: 'truyen', ten: 'Bạn thú trong truyện', mau1: '#ffe066', mau2: '#ff9f1c', vien: '#b45309', hoaVan: 'tia' },
    { ma: 'vuontho', ten: 'Vườn thơ xanh', mau1: '#6ee7b7', mau2: '#059669', vien: '#065f46', hoaVan: 'soc' },
    { ma: 'goc', ten: 'Góc học tập', mau1: '#93c5fd', mau2: '#2563eb', vien: '#1e3a8a', hoaVan: 'sao' },
    { ma: 'quehuong', ten: 'Quê hương em', mau1: '#fdba74', mau2: '#ea580c', vien: '#9a3412', hoaVan: 'vong' },
    { ma: 'cotich', ten: 'Kho báu cổ tích', mau1: '#fde047', mau2: '#f59e0b', mau3: '#ec4899', vien: '#92400e', hoaVan: 'cauvong' }
  ];

  var STICKER_TV_RAW = [
    // 1. Chữ cái tinh nghịch (8)
    ['Chữ A Vui Tươi', '🅰️', 'A a', 'chucai', 1, 'Chữ cái đầu tiên đã về chung nhà với bé!'],
    ['Dấu Huyền Nghiêng Nghiêng', '✏️', '`', 'chucai', 1, 'Bé đọc đúng ba, bà — giỏi quá!'],
    ['Chú Ong Đánh Vần', '🐝', 'b-a', 'chucai', 1, 'Bờ – a – ba, bé đánh vần thật rành rọt!'],
    ['Bảng Con Chăm Chỉ', '🧑‍🏫', 'abc', 'chucai', 1, 'Mỗi ngày một chữ, bảng con đầy ắp niềm vui!'],
    ['Vần An Ăn Ân', '🍚', 'an', 'chucai', 2, 'Vần nào khó cũng thành dễ khi bé chăm đọc!'],
    ['Chữ Ngh Kép Đôi', '🎎', 'ngh', 'chucai', 2, 'Nhớ quy tắc ngh đứng trước e, ê, i rồi nhé!'],
    ['Dấu Ngã Uốn Lượn', '🌊', '~', 'chucai', 2, 'Đọc rõ từng dấu thanh như cô giáo dạy!'],
    ['Phù Thủy Vần Khó', '🧙', 'uyên', 'chucai', 3, 'Vần uyên, uyêt khó mấy bé cũng đọc trơn tru!'],
    // 2. Bạn thú trong truyện (8)
    ['Thỏ Tai Dài', '🐰', 'Thỏ', 'truyen', 1, 'Như chú thỏ trong "Đôi tai xấu xí", bé tự tin lắm!'],
    ['Rùa Chăm Chỉ', '🐢', 'Rùa', 'truyen', 1, 'Chậm mà chắc, đọc từng câu thật cẩn thận!'],
    ['Voi Con Sinh Nhật', '🐘', 'Voi', 'truyen', 1, 'Chúc mừng bé thêm một bài đọc thật hay!'],
    ['Kiến Nhỏ Đoàn Kết', '🐜', 'Kiến', 'truyen', 1, 'Chung sức chung lòng như đàn kiến chăm ngoan!'],
    ['Bồ Câu Tốt Bụng', '🕊️', 'Câu', 'truyen', 2, 'Biết giúp đỡ bạn bè như chim bồ câu!'],
    ['Quạ Thông Minh', '🐦', 'Quạ', 'truyen', 2, 'Nghĩ ra cách hay như chú quạ thông minh!'],
    ['Sói Hay Hỏi', '🐺', 'Sói', 'truyen', 2, 'Đọc kĩ câu hỏi là trả lời đúng ngay!'],
    ['Hổ Chúa Rừng Xanh', '🐯', 'Hổ', 'truyen', 3, 'Mạnh mẽ chinh phục cả chủ điểm Thiên nhiên kì thú!'],
    // 3. Vườn thơ xanh (8)
    ['Mầm Xanh Biết Đọc', '🌱', '+1', 'vuontho', 1, 'Mỗi bài đọc là một chiếc lá non mới!'],
    ['Hoa Cúc Trắng', '🌼', 'Cúc', 'vuontho', 1, 'Thơm ngát như truyện sự tích hoa cúc trắng!'],
    ['Cầu Vồng Bảy Sắc', '🌈', '7 màu', 'vuontho', 1, 'Bảy màu tươi thắm, bé mừng vui trông!'],
    ['Cây Bàng Lớp Học', '🌳', 'Bàng', 'vuontho', 2, 'Tán bàng che mát lớp học yêu thương!'],
    ['Hoa Phượng Đỏ', '🌺', 'Hè', 'vuontho', 2, 'Mùa hè rực đỏ, bé đọc thơ thật hay!'],
    ['Cây Liễu Dẻo Dai', '🌿', 'Liễu', 'vuontho', 2, 'Bền bỉ như cây liễu trước gió mưa!'],
    ['Tia Nắng Ban Mai', '☀️', 'Nắng', 'vuontho', 2, 'Tia nắng đi đâu? Tia nắng đến bên bé!'],
    ['Ruộng Bậc Thang', '🏞️', 'Sa Pa', 'vuontho', 3, 'Từng bậc thang tri thức bé đã leo lên!'],
    // 4. Góc học tập (8)
    ['Bút Chì Tập Viết', '✏️', 'Viết', 'goc', 1, 'Nét chữ nết người — bé viết thật nắn nót!'],
    ['Quyển Vở Sạch Đẹp', '📒', 'Vở', 'goc', 1, 'Giữ vở sạch, viết chữ đẹp mỗi ngày!'],
    ['Cặp Sách Xinh', '🎒', 'Cặp', 'goc', 1, 'Sẵn sàng đến trường cùng Tiếng Việt 1!'],
    ['Bác Trống Trường', '🥁', 'Tùng', 'goc', 2, 'Tùng tùng tùng — giờ học bắt đầu rồi!'],
    ['Đèn Đọc Sách', '💡', 'Đọc', 'goc', 2, 'Chăm đọc sách, em biết nhiều điều hay!'],
    ['Loa Đọc Mẫu', '🔊', 'Nghe', 'goc', 2, 'Nghe đọc mẫu rồi đọc theo thật to, thật rõ!'],
    ['Tranh Hoa Yêu Thương', '🎨', 'Yêu', 'goc', 3, 'Cả lớp ai cũng thấy mình trong bức tranh!'],
    ['Sách Tiếng Việt 1', '📗', 'TV1', 'goc', 3, 'Người bạn thân thiết suốt năm học lớp 1!'],
    // 5. Quê hương em (8)
    ['Lũy Tre Xanh', '🎋', 'Tre', 'quehuong', 1, 'Quê ngoại có lũy tre xanh rì rào!'],
    ['Con Thuyền Buồm', '⛵', 'Buồm', 'quehuong', 1, 'Thuyền buồm xuôi theo chiều gió!'],
    ['Bánh Chưng Ngày Tết', '🎍', 'Tết', 'quehuong', 2, 'Gói trọn yêu thương ngày Tết sum vầy!'],
    ['Cánh Cò Trắng', '🦢', 'Cò', 'quehuong', 2, 'Những cánh cò bay lả bay la!'],
    ['Biển Xanh Việt Nam', '🏖️', 'Biển', 'quehuong', 2, 'Du lịch biển Việt Nam thật đẹp!'],
    ['Lính Cứu Hỏa', '🚒', '114', 'quehuong', 2, 'Dũng cảm như chú lính cứu hỏa!'],
    ['Cậu Bé Thông Minh', '👦', 'Giỏi', 'quehuong', 3, 'Nhanh trí, lễ phép như cậu bé thông minh!'],
    ['Đất Nước Tươi Đẹp', '🗺️', 'VN', 'quehuong', 3, 'Yêu Tổ quốc, yêu tiếng Việt thân thương!'],
    // 6. Kho báu cổ tích (8)
    ['Ngôi Sao Chăm Đọc', '⭐', '★1', 'cotich', 2, 'Ngôi sao dành cho bạn nhỏ siêng đọc bài!'],
    ['Huy Chương Bạc', '🥈', '#2', 'cotich', 2, 'Thành tích đọc hiểu xuất sắc!'],
    ['Huy Chương Vàng', '🥇', '#1', 'cotich', 3, 'Nhà vô địch đọc trơn Tiếng Việt!'],
    ['Viên Ngọc Chữ', '💎', 'VIP', 'cotich', 3, 'Từng chữ bé đọc sáng như ngọc!'],
    ['Cúp Đọc Hay', '🏆', 'CUP', 'cotich', 3, 'Phần thưởng cho giọng đọc to, rõ, hay!'],
    ['Vương Miện Chữ Vàng', '👑', 'BOSS', 'cotich', 3, 'Bậc thầy Tiếng Việt nhí đáng ngưỡng mộ!'],
    ['Rương Truyện Cổ', '🎁', 'GOLD', 'cotich', 3, 'Mở khóa gần trọn kho báu truyện cổ tích!'],
    ['Huy Hiệu Huyền Thoại', '🌟', '100%', 'cotich', 3, 'Biểu tượng vinh quang cao nhất môn Tiếng Việt!']
  ];

  var STICKER_TOAN_RAW = [
    // 1. Bạn thú thông minh (8)
    ['Cú Mèo Tính Nhẩm', '🦉', '1+1', 'thu', 1, 'Chăm quan sát và suy nghĩ thấu đáo như bác cú thông minh!'],
    ['Mèo Con Đếm Số', '🐱', '123', 'thu', 1, 'Nhanh nhẹn, khéo léo vượt qua từng phép tính đầu tiên!'],
    ['Thỏ Trắng Nhanh Trí', '🐰', '×2', 'thu', 1, 'Tính nhẩm thoăn thoắt như bước nhảy của chú thỏ trắng!'],
    ['Gấu Trúc Thư Giãn', '🐼', '10/10', 'thu', 1, 'Bình tĩnh, chắc chắn trong mọi câu hỏi Toán học!'],
    ['Cáo Nhỏ Lanh Lợi', '🦊', '+5', 'thu', 2, 'Đôi mắt tinh anh nhận ra quy luật thật nhanh!'],
    ['Cá Heo Vui Nhộn', '🐬', '9★', 'thu', 2, 'Vượt sóng bài tập nhẹ nhàng và vui tươi!'],
    ['Sư Tử Dũng Cảm', '🦁', 'TOP', 'thu', 2, 'Không ngại bài khó, dám chinh phục mức nâng cao!'],
    ['Kỳ Lân Phép Thuật', '🦄', '✦', 'thu', 3, 'Tỏa sáng rực rỡ với tư duy sáng tạo tuyệt vời!'],
    // 2. Vũ trụ & Số học (8)
    ['Sao Băng May Mắn', '💫', '+10', 'vutru', 1, 'Một khởi đầu lấp lánh trên bầu trời tri thức!'],
    ['Mặt Trăng Tò Mò', '🌙', '÷2', 'vutru', 1, 'Mỗi tối ôn vài câu, kiến thức ngày càng tròn đầy!'],
    ['Hành Tinh Vòng Nhẫn', '🪐', '360°', 'vutru', 1, 'Xoay quanh thế giới hình học đầy kỳ thú!'],
    ['Tên Lửa Tăng Tốc', '🚀', '×10', 'vutru', 2, 'Tốc độ làm bài đang vươn lên vùn vụt!'],
    ['Phi Hành Gia Nhí', '👨‍🚀', 'A+', 'vutru', 2, 'Tự tin khám phá những chủ đề Toán mới lạ!'],
    ['Đĩa Bay Thông Minh', '🛸', '99%', 'vutru', 2, 'Hạ cánh chuẩn xác vào mọi đáp án đúng!'],
    ['Tinh Vân Cầu Vồng', '🔮', '∞', 'vutru', 3, 'Trí tưởng tượng phong phú không có giới hạn!'],
    ['Mặt Trời Tỏa Sáng', '☀️', '100', 'vutru', 3, 'Rực rỡ như mặt trời với điểm số ấn tượng!'],
    // 3. Khu vườn diệu kỳ (8)
    ['Mầm Non Chăm Chỉ', '🌱', '+1', 'vuon', 1, 'Từng bài học nhỏ vun đắp khu vườn tri thức lớn!'],
    ['Ong Thợ Cần Cù', '🐝', '2×5', 'vuon', 1, 'Chăm chỉ tích từng ngôi sao mỗi ngày!'],
    ['Bướm Xinh Rực Rỡ', '🦋', '50%', 'vuon', 1, 'Tiến bộ từng ngày thật đáng tự hào!'],
    ['Cỏ Bốn Lá May Mắn', '🍀', '4★', 'vuon', 2, 'Nỗ lực bền bỉ luôn mang lại niềm vui bất ngờ!'],
    ['Rùa Kiên Nhẫn', '🐢', '100%', 'vuon', 2, 'Chậm mà chắc — làm bài kiểm tra rất cẩn thận!'],
    ['Hoa Hướng Dương', '🌻', '★', 'vuon', 2, 'Luôn hướng về những mục tiêu cao hơn!'],
    ['Cây Cổ Thụ Tri Thức', '🌳', 'Lv5', 'vuon', 3, 'Nền tảng Toán học vững vàng qua từng chủ đề!'],
    ['Cầu Vồng Sau Mưa', '🌈', 'PRO', 'vuon', 3, 'Vượt qua bài khó sẽ thấy cầu vồng rạng rỡ!'],
    // 4. Dụng cụ siêu đẳng (8)
    ['Bút Chì Thần Kỳ', '✏️', 'ABC', 'dungcu', 1, 'Ghi chép nháp gọn gàng giúp tính toán chính xác!'],
    ['Thước Kẻ Chuẩn Xác', '📏', 'cm', 'dungcu', 1, 'Đo lường chuẩn chỉnh từng milimét!'],
    ['Bàn Tính Siêu Tốc', '🧮', '123', 'dungcu', 2, 'Đôi tay và trí óc phối hợp nhịp nhàng!'],
    ['Đồng Hồ Kỷ Luật', '⏰', '15\'', 'dungcu', 2, 'Quản lý thời gian làm bài thật tài tình!'],
    ['Sách Phép Thuật', '📘', 'SUM', 'dungcu', 2, 'Kho công thức nằm gọn trong trí nhớ của bé!'],
    ['Kính Lúp Thám Tử', '🔎', '?!', 'dungcu', 2, 'Tìm ra bẫy đề bài chỉ trong chớp mắt!'],
    ['Rô-bốt Siêu Tính', '🤖', '999', 'dungcu', 3, 'Bộ não tính toán nhanh chẳng kém rô-bốt thông minh!'],
    ['La Bàn Định Hướng', '🧭', '360°', 'dungcu', 3, 'Luôn tìm ra lời giải đúng cho bài toán đố!'],
    // 5. Chuyến phiêu lưu (8)
    ['Xe Đạp Nhanh Nhẹn', '🚲', 'Go!', 'phieuluu', 1, 'Bắt đầu hành trình khám phá thật hứng khởi!'],
    ['Khinh Khí Cầu', '🎈', 'Up!', 'phieuluu', 1, 'Bay cao qua từng cấp độ Cơ bản đến Nâng cao!'],
    ['Thuyền Buồm Ra Khơi', '⛵', 'Sea', 'phieuluu', 2, 'Vững tay chèo vượt qua mọi bài kiểm tra!'],
    ['Tàu Hỏa Thần Tốc', '🚂', 'Choo', 'phieuluu', 2, 'Giữ vững nhịp học đều đặn mỗi ngày!'],
    ['Lâu Đài Trí Tuệ', '🏰', 'King', 'phieuluu', 2, 'Xây dựng lâu đài kiến thức thật kiên cố!'],
    ['Hải Đăng Dẫn Lối', '🗼', 'Light', 'phieuluu', 3, 'Ngọn đèn sáng soi rõ mọi phép tính khó!'],
    ['Ngọn Núi Vinh Quang', '⛰️', 'Peak', 'phieuluu', 3, 'Đứng trên đỉnh cao thành tích của lớp!'],
    ['Rồng Con Dũng Sĩ', '🐉', 'Win', 'phieuluu', 3, 'Bản lĩnh phi thường chinh phục Toán học!'],
    // 6. Kho báu Huyền thoại (8)
    ['Ngôi Sao Vàng Rực', '⭐', '★1', 'khobau', 2, 'Ngôi sao lấp lánh dành cho bạn nhỏ siêng năng!'],
    ['Huy Chương Bạc', '🥈', '#2', 'khobau', 2, 'Thành tích xuất sắc vượt trội!'],
    ['Huy Chương Vàng', '🥇', '#1', 'khobau', 3, 'Nhà vô địch của sự nỗ lực không ngừng!'],
    ['Viên Kim Cương Xanh', '💎', 'VIP', 'khobau', 3, 'Tư duy sáng trong và sắc bén như kim cương!'],
    ['Chiếc Cúp Danh Giá', '🏆', 'CUP', 'khobau', 3, 'Chiến thắng ngọt ngào sau bao giờ ôn luyện!'],
    ['Vương Miện Hoàng Gia', '👑', 'BOSS', 'khobau', 3, 'Bậc thầy Toán học nhí đáng ngưỡng mộ!'],
    ['Rương Kho Báu', '🎁', 'GOLD', 'khobau', 3, 'Mở khóa gần trọn bộ kho báu kiến thức!'],
    ['Huy Hiệu Huyền Thoại', '🌟', '100%', 'khobau', 3, 'Biểu tượng vinh quang cao nhất của môn Toán!']
  ];

  var STICKER_TA_RAW = [
    // 1. Cute Animals (8)
    ['Cute Puppy · Cún con', '🐶', 'Woof!', 'animals', 1, 'Say hello to English with a happy smile!'],
    ['Happy Kitty · Mèo xinh', '🐱', 'Meow', 'animals', 1, 'Good job! Bé nhớ từ vựng rất nhanh đấy!'],
    ['Little Bunny · Thỏ con', '🐰', 'Hop!', 'animals', 1, 'Nhảy thật cao cùng những bài học đầu tiên!'],
    ['Red Panda · Gấu trúc', '🐼', 'Hi!', 'animals', 1, 'Học đều mỗi ngày giúp bé thuộc từ cực lâu!'],
    ['Clever Fox · Cáo nhỏ', '🦊', 'Smart', 'animals', 2, 'Phát âm rõ ràng và tự tin lắm nhé!'],
    ['Baby Penguin · Cánh cụt', '🐧', 'Cool!', 'animals', 2, 'Thật ngầu khi hoàn thành xuất sắc bài học!'],
    ['Friendly Koala · Gấu túi', '🐨', 'Love', 'animals', 2, 'Yêu thích Tiếng Anh mỗi ngày một nhiều hơn!'],
    ['Magic Unicorn · Kỳ lân', '🦄', 'Magic', 'animals', 3, 'Tiếng Anh của bé đang tỏa sáng diệu kỳ!'],
    // 2. Yummy Food (8)
    ['Red Apple · Quả táo đỏ', '🍎', 'Apple', 'food', 1, 'An apple a day keeps mistakes away!'],
    ['Sweet Berry · Dâu tây', '🍓', 'Sweet', 'food', 1, 'Học thật vui và ngọt ngào như quả dâu chín!'],
    ['Sunny Orange · Cam tươi', '🍊', 'Fresh', 'food', 1, 'Nạp đầy năng lượng học Tiếng Anh nào!'],
    ['Ice Cream · Kem mát lạnh', '🍦', 'Yum!', 'food', 2, 'Phần thưởng mát lành cho đôi tai thính!'],
    ['Donut Glaze · Bánh vòng', '🍩', 'Nice!', 'food', 2, 'Tròn trịa như những điểm 10 rực rỡ!'],
    ['Birthday Cake · Bánh kem', '🍰', 'Party', 'food', 2, 'Chúc mừng cột mốc mới của bé!'],
    ['Hot Pizza · Pizza nóng', '🍕', 'Hot!', 'food', 3, 'Chia sẻ niềm vui học giỏi cùng cả nhà!'],
    ['Golden Boba · Trà sữa vàng', '🧋', 'Star', 'food', 3, 'Ngọt ngào chiến thắng sau mỗi thử thách!'],
    // 3. Around The World (8)
    ['Hello Globe · Quả địa cầu', '🌍', 'Hello', 'world', 1, 'Học Tiếng Anh để kết bạn khắp năm châu!'],
    ['London Bus · Xe buýt đỏ', '🚌', 'UK', 'world', 1, 'Chuyến xe khám phá từ vựng hàng ngày!'],
    ['Big Ben Clock · Đồng hồ', '🕰️', 'Tick', 'world', 2, 'Chuẩn xác từng nhịp nghe và phát âm!'],
    ['Hot Air Balloon · Khinh khí cầu', '🎈', 'Fly!', 'world', 2, 'Bay trên bầu trời câu giao tiếp tự nhiên!'],
    ['Airplane · Máy bay', '✈️', 'Trip', 'world', 2, 'Sẵn sàng cất cánh ra thế giới!'],
    ['Cruise Ship · Du thuyền', '🚢', 'Wave', 'world', 2, 'Vượt biển lớn tự tin giao tiếp tiếng Anh!'],
    ['Island Camp · Đảo xanh', '🌴', 'Camp', 'world', 3, 'Chuyến dã ngoại ngôn ngữ đầy thú vị!'],
    ['World Passport · Hộ chiếu', '🧳', 'Pass', 'world', 3, 'Tấm vé thông hành công dân toàn cầu nhí!'],
    // 4. Music & Art (8)
    ['Happy Note · Nốt nhạc vui', '🎵', 'Sing!', 'music', 1, 'Nghe giai điệu Tiếng Anh thật say mê!'],
    ['Color Palette · Bảng màu', '🎨', 'Art!', 'music', 1, 'Tô điểm vốn từ vựng đầy màu sắc!'],
    ['Karaoke Mic · Micro', '🎤', 'Speak', 'music', 2, 'Nói to, rõ và tự tin trước micro nhé!'],
    ['Headphones · Tai nghe', '🎧', 'Listen', 'music', 2, 'Luyện nghe chăm chỉ từng bài một!'],
    ['Acoustic Guitar · Đàn guitar', '🎸', 'Rock', 'music', 2, 'Nhịp điệu Tiếng Anh thật cuốn hút!'],
    ['Story Book · Sách truyện', '📖', 'Read', 'music', 2, 'Đọc hiểu nhiều câu chuyện tiếng Anh hay!'],
    ['Theater Mask · Kịch nghệ', '🎭', 'Act!', 'music', 3, 'Nhập vai giao tiếp tự nhiên như người bản xứ!'],
    ['Magic Wand · Đũa thần', '🪄', 'Spell', 'music', 3, 'Biến mọi từ mới thành quen thuộc ngay lập tức!'],
    // 5. Sports & Fun (8)
    ['Soccer Star · Bóng đá', '⚽', 'Goal!', 'sport', 1, 'Ghi bàn thắng ngoạn mục ở bài học này!'],
    ['Basketball · Bóng rổ', '🏀', 'Jump', 'sport', 1, 'Ném chuẩn vào rổ kiến thức!'],
    ['Skateboard · Ván trượt', '🛹', 'Fast', 'sport', 2, 'Lướt qua các bài luyện nghe siêu mượt!'],
    ['Cycling Champ · Xe đạp', '🚲', 'Go!', 'sport', 2, 'Bền bỉ giữ vững chuỗi ngày học tập!'],
    ['Archery Target · Bắn cung', '🎯', '100%', 'sport', 2, 'Nhắm trúng hồng tâm không sai câu nào!'],
    ['Kite Flying · Thả diều', '🪁', 'Wind', 'sport', 3, 'Ước mơ vươn cao cùng Tiếng Anh!'],
    ['Rocket Boost · Tên lửa', '🚀', 'Boost', 'sport', 3, 'Bứt phá vượt trội trong giao tiếp!'],
    ['Hero Shield · Khiên anh hùng', '🛡️', 'Hero', 'sport', 3, 'Siêu anh hùng chinh phục tiếng Anh!'],
    // 6. Royal Treasure (8)
    ['English ABC · Bảng chữ cái', '🔤', 'A-Z', 'royal', 2, 'Nền tảng vững vàng phát âm chuẩn!'],
    ['Silver Star · Sao bạc', '⭐', 'Nice', 'royal', 2, 'Sưu tầm sao vàng chăm chỉ mỗi tuần!'],
    ['Gold Medal · Huy chương vàng', '🥇', '#1', 'royal', 3, 'Xứng danh học sinh xuất sắc nhất!'],
    ['Royal Diamond · Kim cương', '💎', 'Gem', 'royal', 3, 'Vốn từ vựng lấp lánh như bảo vật!'],
    ['Victory Cup · Cúp vô địch', '🏆', 'Win!', 'royal', 3, 'Chinh phục thử thách lớn thật vẻ vang!'],
    ['King Crown · Vương miện', '👑', 'King', 'royal', 3, 'Vương miện dành cho nhà vô địch nhí!'],
    ['Treasure Box · Rương báu', '🎁', 'Gift', 'royal', 3, 'Mở gần hết kho báu Tiếng Anh rồi!'],
    ['Legend Galaxy · Huyền thoại', '🌟', 'TOP', 'royal', 3, 'Bậc thầy Tiếng Anh nhí tỏa sáng rạng ngời!']
  ];

  function taoDanhSachSticker(nhom, tongSticker, buoc) {
    var src = nhom === 'toan' ? STICKER_TOAN_RAW : (nhom === 'tv' ? STICKER_TV_RAW : STICKER_TA_RAW);
    var cdList = nhom === 'toan' ? CHU_DE_TOAN : (nhom === 'tv' ? CHU_DE_TV : CHU_DE_TA);
    var cdMap = {};
    cdList.forEach(function (c) { cdMap[c.ma] = c; });

    var n = Math.max(1, Math.min(src.length, tongSticker || src.length));
    var out = [];
    for (var i = 0; i < n; i++) {
      var r = src[i];
      var cd = cdMap[r[3]] || cdList[0];
      out.push({
        idx: i,
        ma: (nhom === 'toan' ? 't-' : (nhom === 'tv' ? 'v-' : 'e-')) + (i + 1),
        ten: r[0],
        bieu: r[1],
        nhan: r[2],
        chuDe: r[3],
        tenChuDe: cd.ten,
        mau1: cd.mau1,
        mau2: cd.mau2,
        mau3: cd.mau3 || '',
        vien: cd.vien,
        hoaVan: cd.hoaVan || 'tia',
        hiem: r[4],
        loi: r[5],
        moc: (i + 1) * buoc
      });
    }
    return { ds: out, chuDe: cdList };
  }

  /* ---------- Vẽ SVG Die-Cut Vinyl Sticker (120×120) ---------- */
  function taoDuongVienSticker(hinhDang) {
    if (hinhDang === 0) {
      // Con dấu vỏ sò 12 cánh đều (Scalloped Badge)
      var pts = [];
      for (var i = 0; i < 12; i++) {
        var a1 = (i * 30) * Math.PI / 180;
        var a2 = ((i + 0.5) * 30) * Math.PI / 180;
        var a3 = ((i + 1) * 30) * Math.PI / 180;
        var x1 = (60 + 48 * Math.cos(a1)).toFixed(1);
        var y1 = (60 + 48 * Math.sin(a1)).toFixed(1);
        var cx = (60 + 56 * Math.cos(a2)).toFixed(1);
        var cy = (60 + 56 * Math.sin(a2)).toFixed(1);
        var x3 = (60 + 48 * Math.cos(a3)).toFixed(1);
        var y3 = (60 + 48 * Math.sin(a3)).toFixed(1);
        if (i === 0) pts.push('M' + x1 + ' ' + y1);
        pts.push('Q' + cx + ' ' + cy + ' ' + x3 + ' ' + y3);
      }
      return pts.join(' ') + ' Z';
    }
    if (hinhDang === 1) {
      // Squircle Vinyl Patch bo tròn mềm
      return 'M36 12 H84 Q108 12 108 36 V84 Q108 108 84 108 H36 Q12 108 12 84 V36 Q12 12 36 12 Z';
    }
    if (hinhDang === 2) {
      // Starburst 16 cánh bế viền mịn
      var sb = [];
      for (var j = 0; j < 16; j++) {
        var ang = (j * 22.5 - 90) * Math.PI / 180;
        var rad = (j % 2 === 0) ? 53 : 44;
        var sx = (60 + rad * Math.cos(ang)).toFixed(1);
        var sy = (60 + rad * Math.sin(ang)).toFixed(1);
        sb.push((j === 0 ? 'M' : 'L') + sx + ' ' + sy);
      }
      return sb.join(' ') + ' Z';
    }
    // Khiên bầu dục mềm mại
    return 'M60 11 C88 11 107 24 107 52 C107 82 85 101 60 110 C35 101 13 82 13 52 C13 24 32 11 60 11 Z';
  }

  function veHoaVanSticker(hoaVan, daMo) {
    var op = daMo ? '0.24' : '0.14';
    var mau = daMo ? '#ffffff' : '#64748b';
    if (hoaVan === 'tia') {
      var rays = '';
      for (var i = 0; i < 8; i++) {
        rays += '<polygon points="60,60 54,-6 66,-6" fill="' + mau + '" opacity="' + op + '" transform="rotate(' + (i * 45) + ' 60 60)"/>';
      }
      return rays;
    }
    if (hoaVan === 'sao') {
      return '<circle cx="28" cy="30" r="2.2" fill="' + mau + '" opacity="0.55"/>'
        + '<circle cx="90" cy="34" r="2.6" fill="' + mau + '" opacity="0.55"/>'
        + '<circle cx="34" cy="84" r="2" fill="' + mau + '" opacity="0.45"/>'
        + '<circle cx="88" cy="78" r="1.8" fill="' + mau + '" opacity="0.45"/>'
        + '<path d="M92 22 L93.5 26 L97.5 27.5 L93.5 29 L92 33 L90.5 29 L86.5 27.5 L90.5 26 Z" fill="' + mau + '" opacity="0.55"/>'
        + '<path d="M27 52 L28 55 L31 56 L28 57 L27 60 L26 57 L23 56 L26 55 Z" fill="' + mau + '" opacity="0.45"/>';
    }
    if (hoaVan === 'soc') {
      return '<g transform="rotate(-28 60 60)" fill="' + mau + '" opacity="' + op + '">'
        + '<rect x="-10" y="18" width="140" height="9"/><rect x="-10" y="42" width="140" height="9"/>'
        + '<rect x="-10" y="66" width="140" height="9"/><rect x="-10" y="90" width="140" height="9"/>'
        + '</g>';
    }
    if (hoaVan === 'cham') {
      return '<g fill="' + mau + '" opacity="0.32">'
        + '<circle cx="29" cy="32" r="5"/><circle cx="91" cy="32" r="4.5"/>'
        + '<circle cx="24" cy="64" r="3.8"/><circle cx="96" cy="64" r="4.2"/>'
        + '<circle cx="34" cy="90" r="4.5"/><circle cx="86" cy="90" r="4"/>'
        + '</g>';
    }
    if (hoaVan === 'vong') {
      return '<circle cx="60" cy="58" r="22" fill="none" stroke="' + mau + '" stroke-width="2.5" opacity="' + op + '"/>'
        + '<circle cx="60" cy="58" r="35" fill="none" stroke="' + mau + '" stroke-width="2.2" opacity="' + op + '"/>'
        + '<circle cx="60" cy="58" r="47" fill="none" stroke="' + mau + '" stroke-width="2" opacity="' + op + '"/>';
    }
    // cauvong holographic bands
    return '<g transform="rotate(-32 60 60)" opacity="' + (daMo ? '0.28' : '0.14') + '">'
      + '<rect x="-20" y="24" width="160" height="14" fill="#ffffff"/>'
      + '<rect x="-20" y="54" width="160" height="18" fill="#ffffff"/>'
      + '<rect x="-20" y="88" width="160" height="10" fill="#ffffff"/>'
      + '</g>';
  }

  function veSvgSticker(st, daMo) {
    var uid = ++SVG_UID;
    var gId = 'bstG_' + uid;
    var rId = 'bstR_' + uid;
    var cId = 'bstC_' + uid;
    var pathD = taoDuongVienSticker(st.idx % 4);
    var vienNgoai = daMo ? '#ffffff' : '#f8fafc';
    var vienTrong = daMo ? st.vien : '#94a3b8';

    var gradStops = daMo
      ? (st.mau3
        ? '<stop offset="0%" stop-color="' + st.mau1 + '"/><stop offset="52%" stop-color="' + st.mau2 + '"/><stop offset="100%" stop-color="' + st.mau3 + '"/>'
        : '<stop offset="0%" stop-color="' + st.mau1 + '"/><stop offset="100%" stop-color="' + st.mau2 + '"/>')
      : '<stop offset="0%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#cbd5e1"/>';

    var sparkle = '';
    if (daMo && st.hiem >= 2) {
      sparkle += '<path d="M97 19 L99.5 26.5 L107 29 L99.5 31.5 L97 39 L94.5 31.5 L87 29 L94.5 26.5 Z" fill="#ffffff" stroke="' + st.vien + '" stroke-width="1.2"/>';
    }
    if (daMo && st.hiem === 3) {
      sparkle += '<path d="M23 21 L25 26.5 L30.5 28.5 L25 30.5 L23 36 L21 30.5 L15.5 28.5 L21 26.5 Z" fill="#fef08a" stroke="' + st.vien + '" stroke-width="1.1"/>';
    }

    var badge = daMo && st.nhan
      ? '<rect x="31" y="83" width="58" height="20" rx="10" fill="#ffffff" stroke="' + st.vien + '" stroke-width="1.8"/>'
        + '<text x="60" y="96.5" text-anchor="middle" font-family="Baloo 2,Be Vietnam Pro,sans-serif" font-weight="800" font-size="11.5" fill="' + st.vien + '">' + esc(st.nhan) + '</text>'
      : '';

    var iconOpacity = daMo ? '1' : '0.62';
    var haloColor = daMo ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.52)';
    var fSilId = 'bstSil_' + uid;
    var filterDef = daMo ? '' : '<filter id="' + fSilId + '"><feColorMatrix type="saturate" values="0.14"/></filter>';
    var filterAttr = daMo ? '' : ' filter="url(#' + fSilId + ')"';

    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '<defs>'
      + '<linearGradient id="' + gId + '" x1="0.1" y1="0" x2="0.9" y2="1">' + gradStops + '</linearGradient>'
      + '<radialGradient id="' + rId + '" cx="35%" cy="22%" r="62%">'
      + '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>'
      + '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>'
      + '</radialGradient>'
      + '<clipPath id="' + cId + '"><path d="' + pathD + '"/></clipPath>'
      + filterDef
      + '</defs>'
      // Bế viền trắng dày chuẩn sticker Vinyl
      + '<path d="' + pathD + '" fill="' + vienNgoai + '" stroke="' + vienNgoai + '" stroke-width="8" stroke-linejoin="round"/>'
      // Lõi màu + họa tiết nền cắt chuẩn clipPath
      + '<g clip-path="url(#' + cId + ')">'
      + '<rect x="0" y="0" width="120" height="120" fill="url(#' + gId + ')"/>'
      + veHoaVanSticker(st.hoaVan, daMo)
      + '<ellipse cx="48" cy="28" rx="34" ry="15" fill="url(#' + rId + ')"/>'
      + '</g>'
      // Viền nhấn bên trong nhẹ
      + '<path d="' + pathD + '" fill="none" stroke="' + vienTrong + '" stroke-width="2" stroke-linejoin="round" opacity="' + (daMo ? '0.68' : '0.45') + '"' + (daMo ? '' : ' stroke-dasharray="4 3"') + '/>'
      // Vòng sáng tôn chủ thể emoji
      + '<circle cx="60" cy="' + (daMo && st.nhan ? '55' : '60') + '" r="29" fill="' + haloColor + '"/>'
      + '<g opacity="' + iconOpacity + '"' + filterAttr + '>'
      + '<text x="60" y="' + (daMo && st.nhan ? '57' : '62') + '" text-anchor="middle" font-size="48" dominant-baseline="central">' + esc(st.bieu) + '</text>'
      + '</g>'
      + badge
      + sparkle
      + '</svg>';
  }

  /* ---------- Vẽ 10 Huy Hiệu 3D Hoàng Gia Lộng Lẫy (120×128) ---------- */
  var BANG_MAU_HANG = {
    dong: {
      rim1: '#ffe3c2', rim2: '#d97736', rim3: '#7c2d12',
      core1: '#fff4e6', core2: '#f59e0b', core3: '#b45309',
      ribbon1: '#dc2626', ribbon2: '#991b1b', ribbonTrim: '#fde047',
      laurel: '#f59e0b', ink: '#ffffff', accent: '#7c2d12'
    },
    bac: {
      rim1: '#ffffff', rim2: '#cbd5e1', rim3: '#475569',
      core1: '#e0f2fe', core2: '#3b82f6', core3: '#1e3a8a',
      ribbon1: '#2563eb', ribbon2: '#1e3a8a', ribbonTrim: '#e0f2fe',
      laurel: '#e2e8f0', ink: '#ffffff', accent: '#1e3a8a'
    },
    vang: {
      rim1: '#fffbeb', rim2: '#f59e0b', rim3: '#92400e',
      core1: '#fef9c3', core2: '#f97316', core3: '#b45309',
      ribbon1: '#e11d48', ribbon2: '#9f1239', ribbonTrim: '#fde047',
      laurel: '#fde047', ink: '#ffffff', accent: '#78350f'
    },
    kimcuong: {
      rim1: '#f0f9ff', rim2: '#38bdf8', rim3: '#6366f1',
      core1: '#e0f2fe', core2: '#6366f1', core3: '#4c1d95',
      ribbon1: '#7c3aed', ribbon2: '#4338ca', ribbonTrim: '#a5f3fc',
      laurel: '#a5f3fc', ink: '#ffffff', accent: '#312e81'
    }
  };

  function veEmblemHuyHieu(loai, gInk, accentMau, daMo) {
    var net = daMo ? '#ffffff' : '#f1f5f9';
    var phu = daMo ? '#fef08a' : '#cbd5e1';
    var bong = daMo ? accentMau : '#475569';

    if (loai === 'khoihanh') {
      // Ngôi sao cánh buồm tỏa sáng 2 tầng
      return '<path d="M60 31 L67.5 47.2 L85.5 49.6 L72.2 62 L75.6 79.5 L60 71 L44.4 79.5 L47.8 62 L34.5 49.6 L52.5 47.2 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M60 37 L64.5 48 L76 49.6 L67.6 57.5 L69.8 69 L60 63.4 L50.2 69 L52.4 57.5 L44 49.6 L55.5 48 Z" fill="' + phu + '" opacity="0.88"/>'
        + '<circle cx="60" cy="56" r="4.5" fill="' + net + '"/>';
    }
    if (loai === 'chamchi') {
      // Quyển sách mở + ngôi sao tri thức bay lên
      return '<path d="M35 48 C43 44 52 44 60 49 C68 44 77 44 85 48 V76 C77 72 68 72 60 76 C52 72 43 72 35 76 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="1.8" stroke-linejoin="round"/>'
        + '<path d="M60 49 V76" stroke="' + bong + '" stroke-width="1.8"/>'
        + '<path d="M41 55 H54 M41 62 H54 M66 55 H79 M66 62 H79" stroke="' + bong + '" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>'
        + '<path d="M60 28 L63.5 35.5 L71.5 36.6 L65.6 42.2 L67 50 L60 46.2 L53 50 L54.4 42.2 L48.5 36.6 L56.5 35.5 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1.4" stroke-linejoin="round"/>';
    }
    if (loai === 'xuatsac') {
      // Đôi cánh tri thức nâng viên ngọc sáng
      return '<path d="M58 58 C48 45 36 42 29 45 C31 53 36 58 43 60 C34 61 32 67 35 72 C42 73 50 70 57 64 Z" fill="' + net + '" opacity="0.95"/>'
        + '<path d="M62 58 C72 45 84 42 91 45 C89 53 84 58 77 60 C86 61 88 67 85 72 C78 73 70 70 63 64 Z" fill="' + net + '" opacity="0.95"/>'
        + '<polygon points="60,34 73,47 60,72 47,47" fill="' + phu + '" stroke="' + bong + '" stroke-width="2" stroke-linejoin="round"/>'
        + '<polygon points="60,34 66,47 60,72 54,47" fill="' + net + '" opacity="0.65"/>';
    }
    if (loai === 'bacthay') {
      // Cúp Vô Địch chạm nổi tinh xảo
      return '<path d="M44 38 H76 V53 C76 63 69 69 60 69 C51 69 44 63 44 53 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M44 41 H36 C36 52 40 57 45 57 M76 41 H84 C84 52 80 57 75 57" fill="none" stroke="' + net + '" stroke-width="3.6" stroke-linecap="round"/>'
        + '<rect x="56" y="68" width="8" height="10" fill="' + phu + '"/>'
        + '<path d="M46 77 H74 L76 83 H44 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="1.6"/>'
        + '<path d="M60 44 L62.2 49 L67.5 49.7 L63.7 53.4 L64.6 58.6 L60 56.1 L55.4 58.6 L56.3 53.4 L52.5 49.7 L57.8 49 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1"/>';
    }
    if (loai === 'chuoi7') {
      // Ngọn lửa nhiệt huyết + số 7 sắc nét
      return '<path d="M63 29 C69 39 81 47 81 62 C81 74 72 82 60 82 C48 82 39 74 39 61 C39 51 46 44 50 40 C50 47 54 50 56 50 C54 41 56 34 63 29 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M60 51 C66 56 70 62 70 68 C70 74 65.5 78 60 78 C54.5 78 50 74 50 68 C50 62 54 56 60 51 Z" fill="' + phu + '"/>'
        + '<text x="60" y="69" text-anchor="middle" font-family="Baloo 2,Be Vietnam Pro,sans-serif" font-weight="800" font-size="14" fill="' + bong + '">7</text>';
    }
    if (loai === 'chuoi14') {
      // Sao băng rẽ sóng 14 ngày
      return '<g transform="rotate(-20 60 58)">'
        + '<path d="M60 30 C71 42 74 57 69 72 H51 C46 57 49 42 60 30 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="2"/>'
        + '<circle cx="60" cy="51" r="6" fill="' + phu + '" stroke="' + bong + '" stroke-width="1.6"/>'
        + '<path d="M49 62 L39 73 H51 Z M71 62 L81 73 H69 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1.5"/>'
        + '<path d="M55 73 L60 86 L65 73 Z" fill="' + phu + '"/>'
        + '</g>';
    }
    if (loai === 'chuoi30') {
      // Phượng hoàng mặt trời Kim cương 30 ngày
      return '<circle cx="60" cy="56" r="16" fill="' + phu + '" stroke="' + net + '" stroke-width="2.2"/>'
        + '<path d="M60 28 V36 M60 76 V84 M32 56 H40 M80 56 H88 M40 36 L46 42 M74 70 L80 76 M80 36 L74 42 M46 70 L40 76" stroke="' + net + '" stroke-width="3" stroke-linecap="round"/>'
        + '<text x="60" y="61" text-anchor="middle" font-family="Baloo 2,Be Vietnam Pro,sans-serif" font-weight="800" font-size="14.5" fill="' + bong + '">30</text>';
    }
    if (loai === 'thuthach') {
      // Hồng tâm bắn cung xuyên mũi tên
      return '<circle cx="58" cy="59" r="21" fill="' + net + '" stroke="' + bong + '" stroke-width="2"/>'
        + '<circle cx="58" cy="59" r="14" fill="' + phu + '"/>'
        + '<circle cx="58" cy="59" r="7" fill="' + bong + '"/>'
        + '<path d="M59 58 L81 36" stroke="' + bong + '" stroke-width="3.2" stroke-linecap="round"/>'
        + '<polygon points="81,36 80,28 89,29 88,38" fill="' + net + '" stroke="' + bong + '" stroke-width="1.3"/>';
    }
    if (loai === 'dungsi') {
      // Kiếm vàng & Khiên anh hùng
      return '<path d="M40 76 L80 36 M75 34 L84 43 M44 72 L37 65" stroke="' + phu + '" stroke-width="4.2" stroke-linecap="round"/>'
        + '<path d="M60 36 L79 44 V58 C79 70 70 77 60 82 C50 77 41 70 41 58 V44 Z" fill="' + net + '" stroke="' + bong + '" stroke-width="2" stroke-linejoin="round"/>'
        + '<path d="M60 44 L63 52 L71 53 L65 59 L66.5 67 L60 63 L53.5 67 L55 59 L49 53 L57 52 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1.2"/>';
    }
    // tuyetdoi: Dấu ấn 100% Hoàng gia
    return '<rect x="33" y="40" width="54" height="36" rx="11" fill="' + net + '" stroke="' + bong + '" stroke-width="2"/>'
      + '<text x="60" y="61" text-anchor="middle" dominant-baseline="central" font-family="Baloo 2,Be Vietnam Pro,sans-serif" font-weight="800" font-size="21" fill="' + bong + '">100%</text>'
      + '<path d="M44 33 L46.5 38 L52 38.8 L48 42.5 L49 47.5 L44 45 L39 47.5 L40 42.5 L36 38.8 L41.5 38 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1"/>'
      + '<path d="M76 33 L78 37.5 L82.5 38.2 L79.2 41.2 L80 45.6 L76 43.4 L72 45.6 L72.8 41.2 L69.5 38.2 L74 37.5 Z" fill="' + phu + '" stroke="' + bong + '" stroke-width="1"/>';
  }

  function veSvgHuyHieu(h, daMo) {
    var uid = ++SVG_UID;
    var unlocked = (daMo !== undefined) ? !!daMo : !!h.dat;
    var hang = h.hang || 'dong';
    var pal = unlocked ? (BANG_MAU_HANG[hang] || BANG_MAU_HANG.dong) : {
      rim1: '#f1f5f9', rim2: '#cbd5e1', rim3: '#64748b',
      core1: '#cbd5e1', core2: '#94a3b8', core3: '#64748b',
      ribbon1: '#94a3b8', ribbon2: '#64748b', ribbonTrim: '#e2e8f0',
      laurel: '#cbd5e1', ink: '#f8fafc', accent: '#475569'
    };

    var gRim = 'hhRim_' + uid;
    var gCore = 'hhCor_' + uid;
    var gRib = 'hhRib_' + uid;
    var gGl = 'hhGl_' + uid;

    // Ruy băng V phía dưới huy chương (cho Đồng & Vàng & Kim cương)
    var ruyBangDuoi =
      '<path d="M40 90 L30 123 L45 115 L54 123 L58 94 Z" fill="url(#' + gRib + ')" stroke="' + pal.rim3 + '" stroke-width="1.3" stroke-linejoin="round"/>'
      + '<path d="M80 90 L90 123 L75 115 L66 123 L62 94 Z" fill="url(#' + gRib + ')" stroke="' + pal.rim3 + '" stroke-width="1.3" stroke-linejoin="round"/>'
      + '<path d="M44 92 L35 120 M76 92 L85 120" stroke="' + pal.ribbonTrim + '" stroke-width="1.8" opacity="0.85"/>';

    // Vòng lá nguyệt quế hai bên (cho Bạc, Vàng, Kim cương)
    var nguyetQue = (hang === 'bac' || hang === 'vang' || hang === 'kimcuong')
      ? '<g fill="' + pal.laurel + '" stroke="' + pal.rim3 + '" stroke-width="0.9" opacity="' + (unlocked ? '0.96' : '0.65') + '">'
        + '<ellipse cx="14" cy="70" rx="6" ry="3.2" transform="rotate(-25 14 70)"/><ellipse cx="12" cy="56" rx="6.2" ry="3.2" transform="rotate(-12 12 56)"/>'
        + '<ellipse cx="15" cy="42" rx="5.8" ry="3" transform="rotate(10 15 42)"/><ellipse cx="22" cy="83" rx="6" ry="3" transform="rotate(-48 22 83)"/>'
        + '<ellipse cx="106" cy="70" rx="6" ry="3.2" transform="rotate(25 106 70)"/><ellipse cx="108" cy="56" rx="6.2" ry="3.2" transform="rotate(12 108 56)"/>'
        + '<ellipse cx="105" cy="42" rx="5.8" ry="3" transform="rotate(-10 105 42)"/><ellipse cx="98" cy="83" rx="6" ry="3" transform="rotate(48 98 83)"/>'
        + '</g>'
      : '';

    var khungNgoai = '';
    var loiTrong = '';
    var vuongMien = '';

    if (hang === 'dong') {
      khungNgoai = ruyBangDuoi
        + '<circle cx="60" cy="58" r="42" fill="url(#' + gRim + ')" stroke="#ffffff" stroke-width="2.5"/>'
        + '<circle cx="60" cy="58" r="36.5" fill="none" stroke="' + pal.rim3 + '" stroke-width="1.8" stroke-dasharray="3.5 3.5" opacity="0.7"/>';
      loiTrong = '<circle cx="60" cy="58" r="32.5" fill="url(#' + gCore + ')" stroke="' + pal.rim1 + '" stroke-width="1.6"/>';
    } else if (hang === 'bac') {
      khungNgoai = nguyetQue
        // Móc đeo chữ V phía trên
        + '<path d="M46 4 H74 L67 18 H53 Z" fill="url(#' + gRib + ')" stroke="' + pal.rim3 + '" stroke-width="1.4"/>'
        // Khiên hiệp sĩ hoàng gia
        + '<path d="M60 13 L100 26 V61 C100 88 81 106 60 116 C39 106 20 88 20 61 V26 Z" fill="url(#' + gRim + ')" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"/>';
      loiTrong = '<path d="M60 21 L92 31.5 V60 C92 82 77 97 60 106 C43 97 28 82 28 60 V31.5 Z" fill="url(#' + gCore + ')" stroke="' + pal.rim1 + '" stroke-width="1.5"/>';
    } else if (hang === 'vang') {
      // Sao 16 cánh tỏa nắng vàng rực
      var sunPts = [];
      for (var k = 0; k < 32; k++) {
        var ang = (k * 11.25 - 90) * Math.PI / 180;
        var rad = (k % 2 === 0) ? 48 : 39.5;
        sunPts.push((60 + rad * Math.cos(ang)).toFixed(1) + ',' + (58 + rad * Math.sin(ang)).toFixed(1));
      }
      khungNgoai = ruyBangDuoi + nguyetQue
        + '<polygon points="' + sunPts.join(' ') + '" fill="url(#' + gRim + ')" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>'
        + '<circle cx="60" cy="58" r="36" fill="url(#' + gRim + ')" stroke="' + pal.rim3 + '" stroke-width="1.4"/>';
      loiTrong = '<circle cx="60" cy="58" r="31.5" fill="url(#' + gCore + ')" stroke="' + pal.rim1 + '" stroke-width="1.8"/>';
    } else {
      // Hạng Kim cương: Vương miện nhỏ trên đỉnh + Khung bát giác kim cương phát sáng
      vuongMien = '<path d="M43 18 L48 6 L60 13 L72 6 L77 18 Z" fill="url(#' + gRim + ')" stroke="' + pal.rim3 + '" stroke-width="1.6" stroke-linejoin="round"/>'
        + '<circle cx="48" cy="5.5" r="2.2" fill="' + (unlocked ? '#fde047' : '#cbd5e1') + '"/>'
        + '<circle cx="60" cy="11.5" r="2.5" fill="' + (unlocked ? '#38bdf8' : '#e2e8f0') + '"/>'
        + '<circle cx="72" cy="5.5" r="2.2" fill="' + (unlocked ? '#fde047' : '#cbd5e1') + '"/>';
      var oct = '60,16 89,26 102,55 91,86 60,101 29,86 18,55 31,26';
      khungNgoai = ruyBangDuoi + nguyetQue
        + '<polygon points="' + oct + '" fill="url(#' + gRim + ')" stroke="#ffffff" stroke-width="2.5" stroke-linejoin="round"/>';
      loiTrong = '<polygon points="60,24 83,32 94,55 84,80 60,93 36,80 26,55 37,32" fill="url(#' + gCore + ')" stroke="' + pal.rim1 + '" stroke-width="1.6" stroke-linejoin="round"/>'
        + '<polygon points="60,24 83,32 60,56" fill="#ffffff" opacity="0.14"/>'
        + '<polygon points="37,32 60,56 26,55" fill="#ffffff" opacity="0.1"/>';
    }

    var glints = unlocked
      ? (hang === 'vang' || hang === 'kimcuong'
        ? '<path d="M97 22 L99 28 L105 30 L99 32 L97 38 L95 32 L89 30 L95 28 Z" fill="#ffffff" stroke="' + pal.rim3 + '" stroke-width="0.9"/>'
          + '<path d="M22 25 L23.5 29.5 L28 31 L23.5 32.5 L22 37 L20.5 32.5 L16 31 L20.5 29.5 Z" fill="#fef08a" stroke="' + pal.rim3 + '" stroke-width="0.8"/>'
        : '<path d="M95 24 L96.6 28.5 L101 30 L96.6 31.5 L95 36 L93.4 31.5 L89 30 L93.4 28.5 Z" fill="#ffffff" opacity="0.9"/>')
      : '';

    var khoaAnToan = !unlocked
      ? '<g transform="translate(60, 102)">'
        + '<circle cx="0" cy="0" r="12" fill="#334155" stroke="#ffffff" stroke-width="2"/>'
        + '<path d="M-3.5 -1 V-3.5 C-3.5 -5.8 3.5 -5.8 3.5 -3.5 V-1" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>'
        + '<rect x="-5" y="-1" width="10" height="7" rx="2" fill="#fbbf24"/>'
        + '</g>'
      : '';

    return '<svg viewBox="0 0 120 128" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '<defs>'
      + '<linearGradient id="' + gRim + '" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="' + pal.rim1 + '"/>'
      + '<stop offset="52%" stop-color="' + pal.rim2 + '"/>'
      + '<stop offset="100%" stop-color="' + pal.rim3 + '"/>'
      + '</linearGradient>'
      + '<radialGradient id="' + gCore + '" cx="38%" cy="32%" r="68%">'
      + '<stop offset="0%" stop-color="' + pal.core1 + '"/>'
      + '<stop offset="58%" stop-color="' + pal.core2 + '"/>'
      + '<stop offset="100%" stop-color="' + pal.core3 + '"/>'
      + '</radialGradient>'
      + '<linearGradient id="' + gRib + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="' + pal.ribbon1 + '"/>'
      + '<stop offset="100%" stop-color="' + pal.ribbon2 + '"/>'
      + '</linearGradient>'
      + '<radialGradient id="' + gGl + '" cx="42%" cy="28%" r="55%">'
      + '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.45"/>'
      + '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>'
      + '</radialGradient>'
      + '</defs>'
      + khungNgoai
      + loiTrong
      + '<ellipse cx="55" cy="40" rx="22" ry="11" fill="url(#' + gGl + ')"/>'
      + '<g opacity="' + (unlocked ? '1' : '0.88') + '">'
      + veEmblemHuyHieu(h.loai, 'hh', pal.accent, unlocked)
      + '</g>'
      + vuongMien
      + glints
      + khoaAnToan
      + '</svg>';
  }

  function svgHuyChuongNut() {
    var u = ++SVG_UID;
    return '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '<defs><linearGradient id="bstNg' + u + '" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="#fff4b8"/><stop offset="52%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/>'
      + '</linearGradient></defs>'
      + '<path d="M10.5 3 H15.2 L17 12.2 H12.6 Z" fill="#ef4444"/><path d="M16.8 3 H21.5 L19.4 12.2 H15 Z" fill="#2563eb"/>'
      + '<circle cx="16" cy="20" r="9.5" fill="url(#bstNg' + u + ')" stroke="#ffffff" stroke-width="1.3"/>'
      + '<circle cx="16" cy="20" r="7.2" fill="none" stroke="#92400e" stroke-width="0.9" opacity="0.5"/>'
      + '<path d="M16 14.4 L17.6 17.9 L21.4 18.4 L18.6 21 L19.3 24.8 L16 22.9 L12.7 24.8 L13.4 21 L10.6 18.4 L14.4 17.9 Z" fill="#ffffff" stroke="#b45309" stroke-width="0.7" stroke-linejoin="round"/>'
      + '</svg>';
  }

  /* ---------- Lộ trình 5 Danh hiệu học tập (độc lập với 4 Hạng Huy hiệu) ---------- */
  function svgDanhHieu(lv) {
    var icons = {
      1: '<svg viewBox="0 0 48 48"><path d="M24 6l5.4 11 12.1 1.7-8.7 8.5 2.1 12L24 33.5 13.1 39.2l2.1-12-8.7-8.5L18.6 17z" fill="#4ade80" stroke="#16a34a" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="24" r="6" fill="#fef08a"/></svg>',
      2: '<svg viewBox="0 0 48 48"><path d="M24 5c8 5 12 12 12 20 0 4.5-1.6 8.5-4 11.5H16c-2.4-3-4-7-4-11.5C12 17 16 10 24 5z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/><path d="M24 5c3.8 2.4 6.8 5.8 8.8 9.8H15.2C17.2 10.8 20.2 7.4 24 5z" fill="#ef4444"/><circle cx="24" cy="23" r="5" fill="#38bdf8" stroke="#fff" stroke-width="2"/><path d="M12.5 29l-5.5 6.5 5.5 1.5zM35.5 29l5.5 6.5-5.5 1.5z" fill="#f59e0b"/><path d="M20 37h8l-4 7.5z" fill="#fde047"/></svg>',
      3: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#0ea5e9" stroke="#f59e0b" stroke-width="2.4"/><circle cx="24" cy="24" r="13" fill="#082f49"/><path d="M24 11l3.6 10 10 3-10 3-3.6 10-3.6-10-10-3 10-3z" fill="#fde047"/><circle cx="24" cy="24" r="3" fill="#ef4444"/></svg>',
      4: '<svg viewBox="0 0 48 48"><path d="M12 12H6.5c0 6.5 3.2 10 6.8 10.5M36 12h5.5c0 6.5-3.2 10-6.8 10.5" fill="none" stroke="#f59e0b" stroke-width="3.2" stroke-linecap="round"/><path d="M13 8h22v11c0 7-4.8 12.5-11 12.5S13 26 13 19V8z" fill="#fbbf24" stroke="#d97706" stroke-width="1.6"/><rect x="20.5" y="31.5" width="7" height="6" fill="#d97706"/><rect x="14" y="37" width="20" height="5" rx="2.5" fill="#b45309"/></svg>',
      5: '<svg viewBox="0 0 48 48"><path d="M7 33h34l3.5-16-10.5 7L24 11 14 24 3.5 17z" fill="#fde047" stroke="#d97706" stroke-width="1.6" stroke-linejoin="round"/><rect x="8" y="35" width="32" height="5" rx="2.5" fill="#f59e0b"/><circle cx="24" cy="8" r="3" fill="#38bdf8" stroke="#fff" stroke-width="1"/><circle cx="24" cy="26" r="3.2" fill="#ef4444" stroke="#fef08a" stroke-width="1"/></svg>'
    };
    return icons[lv] || icons[1];
  }

  function tinhDanhHieu(cfg, duLieu, soStickerMo, tongSticker) {
    duLieu = duLieu || {};
    var laToan = cfg && (cfg.nhom === 'toan' || cfg.nhom === 'tv');
    var tenDH = (cfg && cfg.tenDH) || 'Toán học';
    var tong = laToan
      ? (Number(duLieu.tongBai) || (cfg && cfg.tongBai) || 41)
      : (tongSticker || (cfg && cfg.tongSticker) || 48);
    var hien = laToan
      ? ((duLieu.soBai !== undefined && duLieu.soBai !== null)
        ? Math.max(0, Number(duLieu.soBai) || 0)
        : Math.min(tong, Math.ceil(Math.max(0, Number(duLieu.sao) || 0) / 3)))
      : Math.max(0, Number(soStickerMo) || 0);
    var pct = tong > 0 ? Math.min(100, Math.round((hien / tong) * 100)) : 0;
    var donVi = laToan ? 'bài' : 'sticker';
    var tenMon = (cfg && cfg.ten) || 'môn học';
    var mau = [
      { lv: 1, moc: 0, ten: laToan ? 'Tân binh ' + tenDH : 'Tân binh', loi: 'Chào mừng bé bắt đầu hành trình chinh phục ' + tenMon + '!' },
      { lv: 2, moc: 15, ten: 'Nhà thám hiểm', loi: 'Bé đã hoàn thành chặng khởi đầu đầy hào hứng ở ' + tenMon + '!' },
      { lv: 3, moc: 40, ten: 'Thuyền trưởng Nhí', loi: 'Tự tin dẫn dắt hành trình học tập với nền tảng vững vàng!' },
      { lv: 4, moc: 70, ten: laToan ? 'Siêu sao ' + tenDH : 'Siêu sao', loi: 'Thành tích vượt trội đáng ngưỡng mộ — chỉ còn một chặng ngắn tới đỉnh cao!' },
      { lv: 5, moc: 95, ten: 'Bậc thầy ' + tenMon, loi: 'Vinh danh bậc thầy xuất sắc làm chủ gần trọn vẹn chương trình ' + tenMon + '!' }
    ];
    var ds = mau.map(function (b) {
      var mocSo = b.moc === 0 ? 0 : Math.min(tong, Math.ceil((b.moc * tong) / 100));
      return {
        lv: b.lv,
        moc: b.moc,
        mocSo: mocSo,
        ten: b.ten,
        loi: b.loi,
        svg: svgDanhHieu(b.lv),
        dat: hien >= mocSo,
        hienTai: false
      };
    });
    var idxHT = 0;
    for (var i = ds.length - 1; i >= 0; i--) {
      if (ds[i].dat) { idxHT = i; break; }
    }
    ds[idxHT].hienTai = true;
    var hienTai = ds[idxHT];
    var tiepTheo = ds[idxHT + 1] || null;
    var conLai = tiepTheo ? Math.max(1, tiepTheo.mocSo - hien) : 0;
    return {
      pct: pct,
      hien: hien,
      tong: tong,
      donVi: donVi,
      hienTai: hienTai,
      tiepTheo: tiepTheo,
      conLai: conLai,
      ds: ds
    };
  }

  /* ---------- Định nghĩa 10 Huy hiệu 4 hạng (3 Đồng · 3 Bạc · 2 Vàng · 2 Kim cương) ---------- */
  var TEN_HANG = { dong: 'Đồng', bac: 'Bạc', vang: 'Vàng', kimcuong: 'Kim cương' };

  function apDungKhoaHang(ds) {
    ds.forEach(function (h) {
      h.datDieuKien = !!h.dat;
    });
    var soDong = 0;
    ds.forEach(function (h) {
      if (h.hang === 'dong') {
        h.khoaHang = false;
        h.lyDoKhoaHang = '';
        h.dat = h.datDieuKien;
        if (h.dat) soDong++;
      }
    });
    var moBac = soDong >= 2;
    var soBac = 0;
    ds.forEach(function (h) {
      if (h.hang === 'bac') {
        h.khoaHang = !moBac;
        h.lyDoKhoaHang = moBac ? '' : ('Đạt ít nhất 2/3 Huy hiệu Đồng (' + soDong + '/2) để mở Hạng Bạc');
        h.dat = moBac && h.datDieuKien;
        if (h.dat) soBac++;
      }
    });
    var moVang = soDong >= 3 && soBac >= 2;
    var soVang = 0;
    ds.forEach(function (h) {
      if (h.hang === 'vang') {
        h.khoaHang = !moVang;
        h.lyDoKhoaHang = moVang ? '' : ('Đạt 3/3 Đồng & 2/3 Bạc để mở Hạng Vàng');
        h.dat = moVang && h.datDieuKien;
        if (h.dat) soVang++;
      }
    });
    var moKC = soDong >= 3 && soBac >= 3 && soVang >= 1;
    ds.forEach(function (h) {
      if (h.hang === 'kimcuong') {
        h.khoaHang = !moKC;
        h.lyDoKhoaHang = moKC ? '' : ('Đạt 3/3 Bạc & 1/2 Vàng để mở Hạng Kim cương');
        h.dat = moKC && h.datDieuKien;
      }
    });
    return ds;
  }

  function tinhHangHuyHieu(ds) {
    var soDong = 0, soBac = 0, soVang = 0, soKC = 0;
    ds.forEach(function (h) {
      if (!h.dat) return;
      if (h.hang === 'dong') soDong++;
      else if (h.hang === 'bac') soBac++;
      else if (h.hang === 'vang') soVang++;
      else if (h.hang === 'kimcuong') soKC++;
    });
    return {
      soDong: soDong,
      soBac: soBac,
      soVang: soVang,
      soKC: soKC,
      moBac: soDong >= 2,
      moVang: soDong >= 3 && soBac >= 2,
      moKC: soDong >= 3 && soBac >= 3 && soVang >= 1
    };
  }

  function chuanHoaHuyHieu(ds, tienTo) {
    ds.forEach(function (h, i) {
      h.tenHang = TEN_HANG[h.hang] || 'Đồng';
      h.uid = tienTo + '_' + i + '_' + (++SVG_UID);
    });
    return apDungKhoaHang(ds);
  }

  function taoDanhSachHuyHieu(nhom, tong, duLieu, cfg) {
    var maxSao = Number(duLieu.maxSao) || 60;
    var tongBai = Number(duLieu.tongBai) || 200;
    var tongChuDe = Number(duLieu.tongChuDe) || 12;

    if (nhom === 'toan') {
      var ms = (cfg && cfg.mocSao) || [30, 80, 140, 210];
      var mcBaSao = (cfg && cfg.mocBaSao) || 60;
      return chuanHoaHuyHieu([
        { id: 'sao_m1', ten: 'Khởi hành vững vàng', dk: 'Đạt ' + ms[0] + ' ngôi sao', dat: tong.sao >= ms[0], hien: Math.min(tong.sao, ms[0]), can: ms[0], loai: 'khoihanh', hang: 'dong', loi: 'Bước khởi đầu thật chắc chắn trên hành trình chinh phục Toán học!' },
        { id: 'sao_m2', ten: 'Học sinh chăm chỉ', dk: 'Đạt ' + ms[1] + ' ngôi sao', dat: tong.sao >= ms[1], hien: Math.min(tong.sao, ms[1]), can: ms[1], loai: 'chamchi', hang: 'dong', loi: 'Từng ngôi sao tích lũy mỗi ngày đang tạo nên nền tảng rất vững!' },
        { id: 'chuoi7', ten: 'Kỷ luật 7 ngày', dk: 'Học 7 ngày liên tiếp', dat: tong.chuoi >= 7, hien: Math.min(tong.chuoi, 7), can: 7, loai: 'chuoi7', hang: 'dong', loi: 'Một tuần học đều đặn không ngắt quãng — thói quen vàng đáng khen!' },
        { id: 'sao_m3', ten: 'Tư duy xuất sắc', dk: 'Đạt ' + ms[2] + ' ngôi sao', dat: tong.sao >= ms[2], hien: Math.min(tong.sao, ms[2]), can: ms[2], loai: 'xuatsac', hang: 'bac', loi: 'Khả năng tính toán và suy luận của bé thật đáng ngưỡng mộ!' },
        { id: 'chuoi14', ten: 'Bền bỉ 14 ngày', dk: 'Học 14 ngày liên tiếp', dat: tong.chuoi >= 14, hien: Math.min(tong.chuoi, 14), can: 14, loai: 'chuoi14', hang: 'bac', loi: 'Hai tuần kiên trì giúp kiến thức in sâu và phản xạ tính nhẩm siêu nhanh!' },
        { id: 'thuthach15', ten: 'Chinh phục thử thách', dk: 'Xong 15 bài Nâng cao/KT', dat: tong.soThuThach >= 15, hien: Math.min(tong.soThuThach, 15), can: 15, loai: 'thuthach', hang: 'bac', loi: 'Không ngại bài khó, tự tin vượt qua 15 bài Nâng cao hoặc Kiểm tra!' },
        { id: 'sao_m4', ten: 'Bậc thầy Toán học', dk: 'Đạt ' + ms[3] + ' ngôi sao', dat: tong.sao >= ms[3], hien: Math.min(tong.sao, ms[3]), can: ms[3], loai: 'bacthay', hang: 'vang', loi: 'Vinh danh nhà chinh phục gần trọn kho sao rực rỡ nhất của lớp!' },
        { id: 'thuthach30', ten: 'Dũng sĩ bài khó', dk: 'Xong 30 bài Nâng cao/KT', dat: tong.soThuThach >= 30, hien: Math.min(tong.soThuThach, 30), can: 30, loai: 'dungsi', hang: 'vang', loi: 'Bản lĩnh dũng sĩ giải gọn tới 30 thử thách hóc búa nhất!' },
        { id: 'chuoi30', ten: 'Huyền thoại 30 ngày', dk: 'Học 30 ngày liên tiếp', dat: tong.chuoi >= 30, hien: Math.min(tong.chuoi, 30), can: 30, loai: 'chuoi30', hang: 'kimcuong', loi: 'Kỷ luật thép suốt trọn 1 tháng — tinh thần học tập đẳng cấp Kim cương!' },
        { id: 'basao_kc', ten: 'Chinh phục hoàn hảo', dk: 'Đạt 3 sao ở ' + mcBaSao + ' phần học', dat: tong.soBaSao >= mcBaSao, hien: Math.min(tong.soBaSao, mcBaSao), can: mcBaSao, loai: 'tuyetdoi', hang: 'kimcuong', loi: 'Đạt điểm tuyệt đối 3 sao ở ' + mcBaSao + ' phần học khác nhau — huy hiệu Kim cương danh giá!' }
      ], 't');
    }

    if (nhom === 'tv') {
      var mv = (cfg && cfg.mocSao) || [40, 120, 240, 360];
      var bsv = (cfg && cfg.mocBaSao) || 100;
      var ktv = (cfg && cfg.tongKT) || 13;
      var kt5 = Math.min(5, ktv);
      return chuanHoaHuyHieu([
        { id: 'sao_m1', ten: 'Khởi hành vững vàng', dk: 'Đạt ' + mv[0] + ' ngôi sao', dat: tong.sao >= mv[0], hien: Math.min(tong.sao, mv[0]), can: mv[0], loai: 'khoihanh', hang: 'dong', loi: 'Bé đã đọc trơn những âm, vần đầu tiên — khởi đầu thật vững vàng!' },
        { id: 'sao_m2', ten: 'Học sinh chăm đọc', dk: 'Đạt ' + mv[1] + ' ngôi sao', dat: tong.sao >= mv[1], hien: Math.min(tong.sao, mv[1]), can: mv[1], loai: 'chamchi', hang: 'dong', loi: 'Mỗi ngày đọc một bài, vốn chữ của bé lớn lên từng ngày!' },
        { id: 'chuoi7', ten: 'Kỷ luật 7 ngày', dk: 'Học 7 ngày liên tiếp', dat: tong.chuoi >= 7, hien: Math.min(tong.chuoi, 7), can: 7, loai: 'chuoi7', hang: 'dong', loi: 'Một tuần đọc bài đều đặn không ngắt quãng!' },
        { id: 'sao_m3', ten: 'Đọc hiểu xuất sắc', dk: 'Đạt ' + mv[2] + ' ngôi sao', dat: tong.sao >= mv[2], hien: Math.min(tong.sao, mv[2]), can: mv[2], loai: 'xuatsac', hang: 'bac', loi: 'Bé đọc hiểu bài văn, bài thơ ngày càng giỏi!' },
        { id: 'chuoi14', ten: 'Bền bỉ 14 ngày', dk: 'Học 14 ngày liên tiếp', dat: tong.chuoi >= 14, hien: Math.min(tong.chuoi, 14), can: 14, loai: 'chuoi14', hang: 'bac', loi: 'Hai tuần kiên trì giúp bé đọc trôi chảy hơn hẳn!' },
        { id: 'kt5', ten: 'Vượt ải chủ đề', dk: 'Hoàn thành ' + kt5 + ' bài kiểm tra chủ đề', dat: tong.soThuThach >= kt5, hien: Math.min(tong.soThuThach, kt5), can: kt5, loai: 'thuthach', hang: 'bac', loi: 'Tự tin làm bài kiểm tra cuối chủ đề!' },
        { id: 'sao_m4', ten: 'Bậc thầy Tiếng Việt', dk: 'Đạt ' + mv[3] + ' ngôi sao', dat: tong.sao >= mv[3], hien: Math.min(tong.sao, mv[3]), can: mv[3], loai: 'bacthay', hang: 'vang', loi: 'Vinh danh bạn nhỏ đọc hay, hiểu giỏi cả năm học!' },
        { id: 'ktall', ten: 'Dũng sĩ kiểm tra', dk: 'Hoàn thành ' + ktv + ' bài kiểm tra chủ đề', dat: tong.soThuThach >= ktv, hien: Math.min(tong.soThuThach, ktv), can: ktv, loai: 'dungsi', hang: 'vang', loi: 'Vượt qua trọn vẹn mọi bài kiểm tra chủ đề cả hai tập!' },
        { id: 'chuoi30', ten: 'Huyền thoại 30 ngày', dk: 'Học 30 ngày liên tiếp', dat: tong.chuoi >= 30, hien: Math.min(tong.chuoi, 30), can: 30, loai: 'chuoi30', hang: 'kimcuong', loi: 'Suốt 30 ngày liền đọc bài — thói quen vàng của bé!' },
        { id: 'basao_kc', ten: 'Chinh phục hoàn hảo', dk: 'Đạt 3 sao ở ' + bsv + ' bài', dat: tong.soBaSao >= bsv, hien: Math.min(tong.soBaSao, bsv), can: bsv, loai: 'tuyetdoi', hang: 'kimcuong', loi: 'Trọn vẹn 3 sao ở thật nhiều bài — tuyệt đỉnh!' }
      ], 'tv');
    }

    if (nhom === 'ta-sgk') {
      var m1 = maxSao >= 72 ? 18 : 15;
      var m2 = maxSao >= 72 ? 38 : 30;
      var m3 = maxSao >= 72 ? 58 : 45;
      var m4 = maxSao >= 72 ? 68 : 54;
      var unitBac = maxSao >= 72 ? 18 : 14;
      var baSaoVang = maxSao >= 72 ? 19 : 15;
      var baSaoKC = maxSao >= 72 ? 23 : 19;
      return chuanHoaHuyHieu([
        { id: 'sao_m1', ten: 'Khởi hành vững vàng', dk: 'Đạt ' + m1 + ' ngôi sao', dat: tong.sao >= m1, hien: Math.min(tong.sao, m1), can: m1, loai: 'khoihanh', hang: 'dong', loi: 'Khởi đầu Tiếng Anh đầy hứng khởi với những Unit đầu tiên!' },
        { id: 'sao_m2', ten: 'Học sinh chăm chỉ', dk: 'Đạt ' + m2 + ' ngôi sao', dat: tong.sao >= m2, hien: Math.min(tong.sao, m2), can: m2, loai: 'chamchi', hang: 'dong', loi: 'Vốn từ vựng và mẫu câu của bé đang lớn lên rõ rệt mỗi ngày!' },
        { id: 'chuoi7', ten: 'Kỷ luật 7 ngày', dk: 'Học 7 ngày liên tiếp', dat: tong.chuoi >= 7, hien: Math.min(tong.chuoi, 7), can: 7, loai: 'chuoi7', hang: 'dong', loi: 'Một tuần tiếp xúc Tiếng Anh đều đặn giúp tai nghe và trí nhớ cực nhạy!' },
        { id: 'sao_m3', ten: 'Tư duy xuất sắc', dk: 'Đạt ' + m3 + ' ngôi sao', dat: tong.sao >= m3, hien: Math.min(tong.sao, m3), can: m3, loai: 'xuatsac', hang: 'bac', loi: 'Thành tích vượt trội qua hàng loạt Unit và bài ôn tập!' },
        { id: 'chuoi14', ten: 'Bền bỉ 14 ngày', dk: 'Học 14 ngày liên tiếp', dat: tong.chuoi >= 14, hien: Math.min(tong.chuoi, 14), can: 14, loai: 'chuoi14', hang: 'bac', loi: 'Hai tuần liền ôn tập không gián đoạn — phản xạ Tiếng Anh cực mượt!' },
        { id: 'unit_bac', ten: 'Học trọn chương trình', dk: 'Hoàn thành ' + unitBac + ' Unit', dat: tong.soUnitXong >= unitBac, hien: Math.min(tong.soUnitXong, unitBac), can: unitBac, loai: 'thuthach', hang: 'bac', loi: 'Hoàn thành vững vàng ' + unitBac + ' Unit trong sách giáo khoa!' },
        { id: 'vodich', ten: 'Nhà vô địch lớp', dk: 'Đạt ' + m4 + ' ngôi sao', dat: tong.sao >= m4, hien: Math.min(tong.sao, m4), can: m4, loai: 'bacthay', hang: 'vang', loi: 'Gần như chinh phục trọn vẹn từng ngôi sao quý giá của cả năm học!' },
        { id: 'basao_vang', ten: 'Chinh phục Unit 3 sao', dk: 'Đạt 3 sao ở ' + baSaoVang + ' Unit', dat: tong.soBaSao >= baSaoVang, hien: Math.min(tong.soBaSao, baSaoVang), can: baSaoVang, loai: 'dungsi', hang: 'vang', loi: 'Đạt điểm tối đa 3 sao lặp đi lặp lại trên nhiều bài học SGK!' },
        { id: 'chuoi30', ten: 'Huyền thoại 30 ngày', dk: 'Học 30 ngày liên tiếp', dat: tong.chuoi >= 30, hien: Math.min(tong.chuoi, 30), can: 30, loai: 'chuoi30', hang: 'kimcuong', loi: 'Suốt 30 ngày liền luyện Tiếng Anh không nghỉ — đẳng cấp Kim cương!' },
        { id: 'basao_kc', ten: 'Chinh phục hoàn hảo', dk: 'Đạt 3 sao ở ' + baSaoKC + ' Unit', dat: tong.soBaSao >= baSaoKC, hien: Math.min(tong.soBaSao, baSaoKC), can: baSaoKC, loai: 'tuyetdoi', hang: 'kimcuong', loi: 'Đạt trọn 3 sao ở ' + baSaoKC + ' Unit khác nhau — thành tích Tiếng Anh Kim cương!' }
      ], 'es');
    }

    if (nhom === 'ta-nghe') {
      var b20 = Math.min(20, tongBai);
      var b60 = Math.min(60, tongBai);
      var b150 = Math.min(150, tongBai);
      var b300 = Math.min(300, tongBai);
      var b600 = Math.min(600, tongBai);
      var mc = Math.min(8, Math.max(4, Math.ceil(tongChuDe * 0.5)));
      return chuanHoaHuyHieu([
        { id: 'bai20', ten: 'Đôi tai làm quen', dk: 'Nghe xong ' + b20 + ' bài', dat: tong.soBai >= b20, hien: Math.min(tong.soBai, b20), can: b20, loai: 'khoihanh', hang: 'dong', loi: 'Hoàn thành 20 bài nghe đầu tiên — đôi tai đã bắt đầu quen ngữ điệu!' },
        { id: 'bai60', ten: 'Đôi tai chăm chỉ', dk: 'Nghe xong ' + b60 + ' bài', dat: tong.soBai >= b60, hien: Math.min(tong.soBai, b60), can: b60, loai: 'chamchi', hang: 'dong', loi: 'Tắm ngôn ngữ đều đặn qua 60 bài nghe chuẩn bản xứ!' },
        { id: 'chuoi7', ten: 'Kỷ luật 7 ngày', dk: 'Luyện nghe 7 ngày liên tiếp', dat: tong.chuoi >= 7, hien: Math.min(tong.chuoi, 7), can: 7, loai: 'chuoi7', hang: 'dong', loi: 'Nghe tiếng Anh mỗi ngày suốt một tuần lễ không ngắt quãng!' },
        { id: 'bai150', ten: 'Người bạn âm thanh', dk: 'Nghe xong ' + b150 + ' bài', dat: tong.soBai >= b150, hien: Math.min(tong.soBai, b150), can: b150, loai: 'xuatsac', hang: 'bac', loi: 'Vượt mốc 150 bài nghe — khả năng nghe hiểu đang tiến bộ vượt bậc!' },
        { id: 'chuoi14', ten: 'Bền bỉ 14 ngày', dk: 'Luyện nghe 14 ngày liên tiếp', dat: tong.chuoi >= 14, hien: Math.min(tong.chuoi, 14), can: 14, loai: 'chuoi14', hang: 'bac', loi: 'Hai tuần liên tiếp đắm chìm trong thế giới âm thanh Tiếng Anh!' },
        { id: 'chudeLon', ten: 'Nhà thám hiểm chủ đề', dk: 'Nghe ít nhất ' + mc + ' chủ đề', dat: tong.soChuDe >= mc, hien: Math.min(tong.soChuDe, mc), can: mc, loai: 'thuthach', hang: 'bac', loi: 'Mở rộng trải nghiệm nghe đa dạng từ nhiều bộ sách và chủ đề hay!' },
        { id: 'bai300', ten: 'Siêu thính tiếng Anh', dk: 'Nghe xong ' + b300 + ' bài', dat: tong.soBai >= b300, hien: Math.min(tong.soBai, b300), can: b300, loai: 'bacthay', hang: 'vang', loi: 'Cột mốc vàng 300 bài nghe — tai nghe Tiếng Anh cực kỳ sắc bén!' },
        { id: 'ngay25', ten: 'Tắm tiếng Anh 25 ngày', dk: 'Luyện nghe đủ 25 ngày', dat: tong.tongNgay >= 25, hien: Math.min(tong.tongNgay, 25), can: 25, loai: 'tuyetdoi', hang: 'vang', loi: 'Duy trì thói quen nghe tiếng Anh bền bỉ đủ 25 ngày khác nhau!' },
        { id: 'bai600', ten: 'Bậc thầy luyện nghe', dk: 'Nghe xong ' + b600 + ' bài', dat: tong.soBai >= b600, hien: Math.min(tong.soBai, b600), can: b600, loai: 'dungsi', hang: 'kimcuong', loi: 'Kho tàng 600 bài nghe tích lũy — nền tảng nghe hiểu chuẩn quốc tế!' },
        { id: 'chuoi30', ten: 'Huyền thoại 30 ngày', dk: 'Luyện nghe 30 ngày liên tiếp', dat: tong.chuoi >= 30, hien: Math.min(tong.chuoi, 30), can: 30, loai: 'chuoi30', hang: 'kimcuong', loi: 'Một tháng luyện nghe bền bỉ mỗi ngày — huy hiệu Kim cương danh giá!' }
      ], 'en');
    }

    // ta-giao-tiep
    return chuanHoaHuyHieu([
      { id: 'cau20', ten: 'Mở lời tự tin', dk: 'Hoàn thành 20 câu', dat: tong.soXong >= 20, hien: Math.min(tong.soXong, 20), can: 20, loai: 'khoihanh', hang: 'dong', loi: 'Làm chủ 20 mẫu câu giao tiếp thông dụng đầu tiên!' },
      { id: 'cau80', ten: 'Trò chuyện chăm chỉ', dk: 'Hoàn thành 80 câu', dat: tong.soXong >= 80, hien: Math.min(tong.soXong, 80), can: 80, loai: 'chamchi', hang: 'dong', loi: 'Vốn câu giao tiếp đời sống phong phú lên từng ngày!' },
      { id: 'chuoi7', ten: 'Kỷ luật 7 ngày', dk: 'Luyện tập 7 ngày liên tiếp', dat: tong.chuoi >= 7, hien: Math.min(tong.chuoi, 7), can: 7, loai: 'chuoi7', hang: 'dong', loi: 'Một tuần duy trì phản xạ giao tiếp đều đặn không gián đoạn!' },
      { id: 'cau200', ten: 'Chiến binh giao tiếp', dk: 'Hoàn thành 200 câu', dat: tong.soXong >= 200, hien: Math.min(tong.soXong, 200), can: 200, loai: 'xuatsac', hang: 'bac', loi: 'Tự tin xử lý 200 tình huống giao tiếp thực tế!' },
      { id: 'chuoi14', ten: 'Bền bỉ 14 ngày', dk: 'Luyện tập 14 ngày liên tiếp', dat: tong.chuoi >= 14, hien: Math.min(tong.chuoi, 14), can: 14, loai: 'chuoi14', hang: 'bac', loi: 'Hai tuần liên tục luyện nói và ôn lặp thông minh cực kỳ hiệu quả!' },
      { id: 'thuoc120', ten: 'Trí nhớ siêu phàm', dk: 'Đạt "Đã thuộc" 120 câu', dat: tong.soThuoc >= 120, hien: Math.min(tong.soThuoc, 120), can: 120, loai: 'thuthach', hang: 'bac', loi: 'Ghi nhớ chắc chắn cấu trúc viết của 120 câu giao tiếp!' },
      { id: 'cau450', ten: 'Bậc thầy giao tiếp', dk: 'Hoàn thành 450 câu', dat: tong.soXong >= 450, hien: Math.min(tong.soXong, 450), can: 450, loai: 'bacthay', hang: 'vang', loi: 'Chinh phục gần nửa kho 1.000 câu giao tiếp — quá xuất sắc!' },
      { id: 'troi250', ten: 'Phát âm trôi chảy', dk: 'Đạt "Nói trôi chảy" 250 câu', dat: tong.soTroi >= 250, hien: Math.min(tong.soTroi, 250), can: 250, loai: 'dungsi', hang: 'vang', loi: 'Khẩu ngữ lưu loát, tự nhiên như người bản xứ ở 250 mẫu câu!' },
      { id: 'chuoi30', ten: 'Huyền thoại 30 ngày', dk: 'Luyện tập 30 ngày liên tiếp', dat: tong.chuoi >= 30, hien: Math.min(tong.chuoi, 30), can: 30, loai: 'chuoi30', hang: 'kimcuong', loi: '30 ngày liền bật nói Tiếng Anh — kỷ luật Kim cương đỉnh cao!' },
      { id: 'toandien350', ten: 'Giao tiếp toàn diện', dk: '350 câu vừa thuộc vừa nói trôi chảy', dat: tong.soVuaThuocVuaTroi >= 350, hien: Math.min(tong.soVuaThuocVuaTroi, 350), can: 350, loai: 'tuyetdoi', hang: 'kimcuong', loi: 'Thuộc làu cả viết lẫn nói trôi chảy ở 350 câu hoàn chỉnh!' }
    ], 'gt');
  }
  /* ---------- Tính toán thuần tiến độ Sticker & Huy hiệu ---------- */
  function tinhTienDo(maMon, duLieu, khoMon) {
    var cfg = DANH_MUC_MON[maMon] || { nhom: 'toan', ten: maMon, ngan: maMon, bieu: '🏅', buoc: 5, tongSticker: 48, donVi: 'sao' };
    duLieu = duLieu || {};
    khoMon = khoMon || {};
    var tk = duLieu.thongKe || {};

    var ngayGop = hopNhatMangChu(khoMon.ngayHoc, tk.ngayHoc);
    var thongKeNgay = tinhChuoiNgay(ngayGop, duLieu.homNay);
    var chuoi = thongKeNgay.chuoiMax;

    var ngayDem = khoMon.ngayDem || {};
    var maxTrongNgay = Math.max(Number(tk.maxTrongNgay) || 0, Number(duLieu.maxTrongNgay) || 0);
    Object.keys(ngayDem).forEach(function (k) {
      var n = Number(ngayDem[k]) || 0;
      if (n > maxTrongNgay) maxTrongNgay = n;
    });

    var chuDeGop = hopNhatMangChu(hopNhatMangChu(khoMon.chuDe, tk.chuDe), duLieu.chuDeDaNghe);
    var sao = Number(duLieu.sao) || 0;
    var soBai = Number(duLieu.soBai) || 0;
    var soXong = Number(duLieu.soXong) || 0;
    var diemToiDa = Math.max(Number(khoMon.diemToiDa) || 0, Number(tk.soDiemToiDa) || 0, Number(duLieu.diemToiDa) || 0);

    var buoc = cfg.buoc;
    var tongSticker = cfg.tongSticker;
    var giaTriSticker = 0;

    if (cfg.nhom === 'toan' || cfg.nhom === 'tv') {
      giaTriSticker = sao;
    } else if (cfg.nhom === 'ta-sgk') {
      giaTriSticker = sao;
      var maxSao = Number(duLieu.maxSao) || 60;
      tongSticker = Math.min(48, Math.max(24, Math.floor(maxSao / buoc)));
    } else if (cfg.nhom === 'ta-nghe') {
      giaTriSticker = soBai;
      var tb = Number(duLieu.tongBai) || 144;
      tongSticker = Math.min(48, tb);
      buoc = tb >= 144 ? 3 : (tb >= 96 ? 2 : 1);
    } else {
      giaTriSticker = soXong;
    }

    var soStickerMo = Math.min(tongSticker, Math.floor(Math.max(0, giaTriSticker) / buoc));
    var conLaiDeMo = soStickerMo >= tongSticker ? 0 : (((soStickerMo + 1) * buoc) - giaTriSticker);
    var phanTramTienDo = soStickerMo >= tongSticker ? 100 : Math.round(((giaTriSticker % buoc) / buoc) * 100);
    var phanTramBo = Math.round((soStickerMo / tongSticker) * 100);

    var album = taoDanhSachSticker(cfg.nhom, tongSticker, buoc);
    var stickers = album.ds.map(function (st, idx) {
      return Object.assign({}, st, { daMo: idx < soStickerMo });
    });

    var soBaSaoVal = (cfg.nhom === 'toan')
      ? ((duLieu.soBaSao !== undefined && duLieu.soBaSao !== null) ? (Number(duLieu.soBaSao) || 0) : Math.floor(Math.max(0, sao) / 3))
      : (Number(duLieu.soBaSao) || 0);

    var tong = {
      sao: sao,
      soThuThach: Number(duLieu.soThuThach) || 0,
      soBaSao: soBaSaoVal,
      soUnitXong: Number(duLieu.soUnitXong) || 0,
      soBai: soBai,
      soChuDe: Math.max(chuDeGop.length, Number(duLieu.soChuDeDaNghe) || 0),
      maxTrongNgay: maxTrongNgay,
      soXong: soXong,
      soThuoc: Number(duLieu.soThuoc) || 0,
      soTroi: Number(duLieu.soTroi) || 0,
      soVuaThuocVuaTroi: Number(duLieu.soVuaThuocVuaTroi) || 0,
      chuoi: chuoi,
      chuoiHienTai: thongKeNgay.chuoiHienTai,
      tongNgay: thongKeNgay.tongNgay,
      diemToiDa: diemToiDa
    };

    var huyHieu = taoDanhSachHuyHieu(cfg.nhom, tong, duLieu, cfg);
    var thongKeHang = tinhHangHuyHieu(huyHieu);
    var soHuyHieuDat = huyHieu.filter(function (h) { return h.dat; }).length;
    var danhHieu = tinhDanhHieu(cfg, duLieu, soStickerMo, tongSticker);

    return {
      maMon: maMon,
      cfg: cfg,
      buoc: buoc,
      donVi: cfg.donVi,
      giaTriSticker: giaTriSticker,
      tongSticker: tongSticker,
      soStickerMo: soStickerMo,
      conLaiDeMo: conLaiDeMo,
      phanTramTienDo: phanTramTienDo,
      phanTramBo: phanTramBo,
      chuDeSticker: album.chuDe,
      stickers: stickers,
      huyHieu: huyHieu,
      thongKeHang: thongKeHang,
      soHuyHieuDat: soHuyHieuDat,
      danhHieu: danhHieu,
      tong: tong
    };
  }

  function taoHangDoiChucMung(cu, kq, khoMon) {
    if (!kq) return [];
    khoMon = khoMon || {};
    var daXemSt = cu ? cu.soStickerMo : (khoMon.daXemSticker || 0);
    var daXemDh = cu
      ? ((cu.danhHieu && cu.danhHieu.hienTai && cu.danhHieu.hienTai.lv) || 1)
      : (khoMon.daXemDanhHieu || 1);
    var hhXemTruoc = cu
      ? (cu.huyHieu || []).filter(function (h) { return h.dat; }).map(function (h) { return h.id; })
      : (khoMon.daXemHuyHieu || []);
    var hangDoi = [];

    if (kq.soStickerMo > daXemSt) {
      var startIdx = Math.max(daXemSt, kq.soStickerMo - 3);
      for (var si = startIdx; si < kq.soStickerMo; si++) {
        if (kq.stickers && kq.stickers[si]) {
          hangDoi.push({
            loai: 'sticker',
            key: 'sticker:' + kq.stickers[si].ma,
            muc: kq.stickers[si],
            donVi: kq.donVi
          });
        }
      }
    }

    var lvMoi = (kq.danhHieu && kq.danhHieu.hienTai && kq.danhHieu.hienTai.lv) || 1;
    if (lvMoi > daXemDh && kq.danhHieu && Array.isArray(kq.danhHieu.ds)) {
      var tenMon = kq.cfg && kq.cfg.ten ? kq.cfg.ten : '';
      kq.danhHieu.ds.forEach(function (dh) {
        if (dh.dat && dh.lv > daXemDh) {
          hangDoi.push({
            loai: 'danhhieu',
            key: 'danhhieu:' + dh.lv,
            muc: dh,
            donVi: kq.danhHieu.donVi,
            pct: kq.danhHieu.pct,
            tenMon: tenMon
          });
        }
      });
    }

    var dsHHMoi = (kq.huyHieu || []).filter(function (h) {
      return h.dat && hhXemTruoc.indexOf(h.id) < 0;
    });
    dsHHMoi.forEach(function (hh) {
      hangDoi.push({
        loai: 'huyhieu',
        key: 'huyhieu:' + hh.id,
        muc: hh,
        donVi: kq.donVi
      });
    });

    return hangDoi;
  }

  /* ---------- Lưu trữ cục bộ theo học sinh ---------- */
  function taoBoNho(storage) {
    function doc(khoaHS) {
      if (!storage) return { mon: {} };
      try {
        var d = JSON.parse(storage.getItem(TIEN_TO_LUU + khoaHS) || 'null');
        if (d && typeof d === 'object' && d.mon) return d;
      } catch (e) {}
      return { mon: {} };
    }
    function ghi(khoaHS, obj) {
      if (!storage) return;
      try { storage.setItem(TIEN_TO_LUU + khoaHS, JSON.stringify(obj)); } catch (e) {}
    }
    return { doc: doc, ghi: ghi };
  }

  /* ---------- Runtime UI trên trình duyệt ---------- */
  function taoController(win) {
    var doc = win && win.document;
    var boNho = taoBoNho(win && win.localStorage);
    var trangThai = {
      maMonChinh: 'toan-1',
      maMonDangXem: 'toan-1',
      locChuDe: 'all',
      khoaHS: 'khach',
      tk: null,
      nutId: 'nutBoSuuTap',
      nutPhuId: '',
      duLieuChinh: {},
      kqChinh: null,
      hangDoiLe: [],
      viTriLe: 0,
      dangChuyenLe: false,
      henChuyenLe: 0,
      phaoHoa: null
    };
    var daGanDom = false;

    function layHoSoHS() {
      return boNho.doc(trangThai.khoaHS);
    }
    function luuHoSoHS(hs) {
      boNho.ghi(trangThai.khoaHS, hs);
    }
    function baoDamMon(hs, maMon) {
      if (!hs.mon[maMon]) {
        hs.mon[maMon] = { ngayHoc: [], ngayDem: {}, diemToiDa: 0, chuDe: [], daXemSticker: 0, daXemDanhHieu: 1, daXemHuyHieu: [], tomTat: {} };
      }
      if (!hs.mon[maMon].daXemDanhHieu) hs.mon[maMon].daXemDanhHieu = 1;
      return hs.mon[maMon];
    }

    /* ---------- Âm thanh chúc mừng đa âm sắc (Web Audio Fanfare) ---------- */
    function phatAmThanhChucMung(loai) {
      try {
        var AC = win.AudioContext || win.webkitAudioContext;
        if (!AC) return;
        var ctx = new AC();
        var t0 = ctx.currentTime + 0.02;

        function playTone(freq, start, dur, type, peak) {
          var osc = ctx.createOscillator();
          var g = ctx.createGain();
          osc.type = type || 'triangle';
          osc.frequency.setValueAtTime(freq, t0 + start);
          g.gain.setValueAtTime(0.0001, t0 + start);
          g.gain.exponentialRampToValueAtTime(peak || 0.08, t0 + start + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(t0 + start);
          osc.stop(t0 + start + dur + 0.02);
        }

        if (loai === 'huyenthoai') {
          [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5].forEach(function (f, i) {
            playTone(f, i * 0.065, 0.34, 'triangle', 0.075);
          });
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f) {
            playTone(f, 0.42, 0.72, 'sine', 0.055);
          });
          playTone(1567.98, 0.48, 0.42, 'sine', 0.06);
          playTone(2093.0, 0.62, 0.5, 'sine', 0.055);
        } else if (loai === 'huyhieu') {
          [392.0, 523.25, 659.25, 783.99].forEach(function (f, i) {
            playTone(f, i * 0.085, 0.28, 'triangle', 0.08);
          });
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f) {
            playTone(f, 0.36, 0.56, 'sine', 0.055);
          });
        } else {
          [523.25, 659.25, 783.99, 987.77, 1046.5].forEach(function (f, i) {
            playTone(f, i * 0.07, 0.26, 'triangle', 0.075);
          });
          playTone(2093.0, 0.38, 0.38, 'sine', 0.05);
        }
        setTimeout(function () { try { if (ctx.close) ctx.close(); } catch (e) {} }, 1800);
      } catch (e) {}
    }

    /* ---------- Pháo hoa & Ruy băng kim tuyến Canvas 60fps ---------- */
    function taoHieuUngPhaoHoa(canvas) {
      var PALETTES = {
        sticker: ['#ffd84d', '#ff6b6b', '#38bdf8', '#34d399', '#c084fc', '#fb923c'],
        danhhieu: ['#38bdf8', '#fde047', '#4ade80', '#818cf8', '#f472b6', '#ffffff'],
        hiem: ['#a78bfa', '#c084fc', '#38bdf8', '#fde047', '#ffffff', '#f472b6'],
        huyenthoai: ['#fef08a', '#fbbf24', '#f59e0b', '#ec4899', '#38bdf8', '#ffffff'],
        dong: ['#fed7aa', '#fb923c', '#f59e0b', '#ef4444', '#fde047', '#ffffff'],
        bac: ['#ffffff', '#e0f2fe', '#93c5fd', '#60a5fa', '#cbd5e1', '#fef08a'],
        vang: ['#fef9c3', '#fde047', '#fbbf24', '#f59e0b', '#fb7185', '#ffffff'],
        kimcuong: ['#e0f2fe', '#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fef08a', '#ffffff']
      };
      var hat = [];
      var rafId = 0;
      var timers = [];
      var w = 0, h = 0, dpr = 1;

      function capNhatKichThuoc() {
        if (!canvas || !win) return;
        w = Math.max(320, win.innerWidth || 800);
        h = Math.max(320, win.innerHeight || 600);
        dpr = Math.min(2, win.devicePixelRatio || 1);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      function themDot(cx, cy, soLuong, bangMau, loaiNo) {
        for (var i = 0; i < soLuong; i++) {
          var angle = (Math.random() * Math.PI * 2);
          var speed = loaiNo === 'trungTam'
            ? (4.2 + Math.random() * 10.5)
            : (2.6 + Math.random() * 6.8);
          var r = Math.random();
          var hinh = r < 0.34 ? 'ruyBang' : (r < 0.62 ? 'sao' : (r < 0.82 ? 'kimCuong' : 'tia'));
          hat.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (loaiNo === 'trungTam' ? 3.8 : 2.0),
            g: hinh === 'tia' ? 0.14 : 0.19,
            drag: hinh === 'tia' ? 0.96 : 0.982,
            size: hinh === 'tia' ? (2.5 + Math.random() * 3) : (6 + Math.random() * 6.5),
            color: bangMau[i % bangMau.length],
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.24,
            tilt: Math.random() * Math.PI,
            vTilt: 0.08 + Math.random() * 0.12,
            alpha: 1,
            decay: loaiNo === 'trungTam' ? (0.008 + Math.random() * 0.006) : (0.011 + Math.random() * 0.007),
            hinh: hinh
          });
        }
      }

      function veSao5Canh(ctx2, radius) {
        ctx2.beginPath();
        for (var k = 0; k < 10; k++) {
          var rad = (k % 2 === 0) ? radius : radius * 0.44;
          var ang = (k * Math.PI / 5) - Math.PI / 2;
          var sx = Math.cos(ang) * rad;
          var sy = Math.sin(ang) * rad;
          if (k === 0) ctx2.moveTo(sx, sy);
          else ctx2.lineTo(sx, sy);
        }
        ctx2.closePath();
        ctx2.fill();
      }

      function buocVe() {
        if (!canvas) return;
        var ctx2 = canvas.getContext('2d');
        if (!ctx2) return;
        ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2.clearRect(0, 0, w, h);

        for (var i = hat.length - 1; i >= 0; i--) {
          var p = hat[i];
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.g;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          p.tilt += p.vTilt;
          p.alpha -= p.decay;
          if (p.alpha <= 0.02 || p.y > h + 40) {
            hat.splice(i, 1);
            continue;
          }
          ctx2.save();
          ctx2.globalAlpha = Math.max(0, Math.min(1, p.alpha));
          ctx2.translate(p.x, p.y);
          ctx2.rotate(p.rot);
          ctx2.fillStyle = p.color;
          if (p.hinh === 'ruyBang') {
            ctx2.scale(1, Math.cos(p.tilt));
            ctx2.fillRect(-p.size * 0.65, -p.size * 0.34, p.size * 1.3, p.size * 0.68);
          } else if (p.hinh === 'sao') {
            veSao5Canh(ctx2, p.size * 0.7);
          } else if (p.hinh === 'kimCuong') {
            ctx2.beginPath();
            ctx2.moveTo(0, -p.size * 0.65);
            ctx2.lineTo(p.size * 0.5, 0);
            ctx2.lineTo(0, p.size * 0.65);
            ctx2.lineTo(-p.size * 0.5, 0);
            ctx2.closePath();
            ctx2.fill();
          } else {
            ctx2.beginPath();
            ctx2.arc(0, 0, p.size * 0.68, 0, Math.PI * 2);
            ctx2.fill();
          }
          ctx2.restore();
        }

        if (hat.length > 0) {
          rafId = win.requestAnimationFrame ? win.requestAnimationFrame(buocVe) : setTimeout(buocVe, 16);
        } else {
          rafId = 0;
        }
      }

      function dung() {
        timers.forEach(function (tid) { clearTimeout(tid); });
        timers = [];
        hat = [];
        if (rafId) {
          if (win.cancelAnimationFrame) win.cancelAnimationFrame(rafId);
          else clearTimeout(rafId);
          rafId = 0;
        }
        if (canvas) {
          var ctx2 = canvas.getContext('2d');
          if (ctx2) ctx2.clearRect(0, 0, canvas.width, canvas.height);
        }
      }

      function chay(themeKey) {
        dung();
        capNhatKichThuoc();
        /* Máy yếu (html.may-yeu, chế độ nhẹ của trang) cũng bỏ pháo hoa toàn màn hình như khi giảm chuyển động */
        var giamDong = (win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches)
          || !!(doc && doc.documentElement && doc.documentElement.classList.contains('may-yeu'));
        if (giamDong) return;

        var bangMau = PALETTES[themeKey] || PALETTES.sticker;
        var mobile = w <= 640;
        themDot(w * 0.5, h * 0.44, mobile ? 68 : 110, bangMau, 'trungTam');
        timers.push(setTimeout(function () {
          themDot(w * 0.22, h * 0.28, mobile ? 28 : 42, bangMau, 'pho');
          if (!rafId) buocVe();
        }, 520));
        timers.push(setTimeout(function () {
          themDot(w * 0.78, h * 0.25, mobile ? 28 : 42, bangMau, 'pho');
          if (!rafId) buocVe();
        }, 1040));
        if (!rafId) buocVe();
      }

      return { chay: chay, dung: dung, capNhatKichThuoc: capNhatKichThuoc };
    }

    function baoDamDom() {
      if (!doc || daGanDom) return;
      daGanDom = true;

      var lop = doc.createElement('div');
      lop.className = 'bst-lop';
      lop.id = 'bstLopModal';
      lop.setAttribute('role', 'dialog');
      lop.setAttribute('aria-modal', 'true');
      lop.setAttribute('aria-labelledby', 'bstTieuDeChinh');
      lop.innerHTML =
        '<div class="bst-hop">'
        + '<div class="bst-dau">'
        + '  <div class="bst-hs-pill">'
        + '    <span class="bst-hs-avt" id="bstHsAvt">👦</span>'
        + '    <span class="bst-hs-info">'
        + '      <b class="bst-hs-ten" id="bstHsTen">Học sinh</b>'
        + '      <small class="bst-hs-phu" id="bstHsPhu">Bộ sưu tập riêng theo môn học</small>'
        + '    </span>'
        + '  </div>'
        + '  <button type="button" class="bst-dong" id="bstDongModal" aria-label="Đóng bộ sưu tập">✕</button>'
        + '</div>'
        + '<div class="bst-than" id="bstThanModal"></div>'
        + '<div class="bst-xem-to" id="bstXemTo" hidden>'
        + '  <div class="bst-xem-card" id="bstXemCard"></div>'
        + '</div>'
        + '</div>';
      doc.body.appendChild(lop);

      var leLop = doc.createElement('div');
      leLop.className = 'bst-le-lop';
      leLop.id = 'bstLeMoKhoa';
      leLop.setAttribute('role', 'dialog');
      leLop.setAttribute('aria-modal', 'true');
      leLop.setAttribute('aria-labelledby', 'bstLeTieuDe');
      leLop.innerHTML =
        '<canvas class="bst-le-canvas" id="bstPhaoHoa"></canvas>'
        + '<div class="bst-le-card" id="bstLeCard"></div>';
      doc.body.appendChild(leLop);

      trangThai.phaoHoa = taoHieuUngPhaoHoa(doc.getElementById('bstPhaoHoa'));

      doc.getElementById('bstDongModal').onclick = dong;
      lop.addEventListener('click', function (e) {
        if (e.target === lop) dong();
      });
      doc.getElementById('bstXemTo').addEventListener('click', function (e) {
        if (e.target.id === 'bstXemTo' || e.target.closest('.bst-xem-dong')) {
          doc.getElementById('bstXemTo').hidden = true;
        }
      });
      leLop.addEventListener('click', function (e) {
        if (e.target === leLop || e.target.id === 'bstPhaoHoa') {
          chuyenLeTiepTheo();
        }
      });
      win.addEventListener('resize', function () {
        if (leLop.classList.contains('hien') && trangThai.phaoHoa) {
          trangThai.phaoHoa.capNhatKichThuoc();
        }
      });
      win.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (leLop.classList.contains('hien')) {
          chuyenLeTiepTheo();
          return;
        }
        if (lop.classList.contains('mo')) {
          var xt = doc.getElementById('bstXemTo');
          if (xt && !xt.hidden) { xt.hidden = true; return; }
          dong();
        }
      });
    }

    function taoTomTatLuu(duLieu) {
      var o = {};
      ['sao', 'maxSao', 'soThuThach', 'soBaSao', 'soUnitXong', 'soBai', 'tongBai', 'tongChuDe', 'soChuDeDaNghe', 'soXong', 'soThuoc', 'soTroi', 'soVuaThuocVuaTroi', 'chuDeDaNghe'].forEach(function (k) {
        if (duLieu[k] !== undefined) o[k] = duLieu[k];
      });
      return o;
    }

    function capNhatNut() {
      if (!doc || !trangThai.kqChinh) return;
      var kq = trangThai.kqChinh;
      var hs = layHoSoHS();
      var khoMon = baoDamMon(hs, trangThai.maMonChinh);
      var hhDatMa = kq.huyHieu.filter(function (h) { return h.dat; }).map(function (h) { return h.id; });
      var lvHienTai = (kq.danhHieu && kq.danhHieu.hienTai && kq.danhHieu.hienTai.lv) || 1;
      var coMoi = (kq.soStickerMo > (khoMon.daXemSticker || 0))
        || (lvHienTai > (khoMon.daXemDanhHieu || 1))
        || hhDatMa.some(function (id) { return (khoMon.daXemHuyHieu || []).indexOf(id) < 0; });

      var nut = doc.getElementById(trangThai.nutId);
      if (nut) {
        nut.innerHTML =
          '<span class="bst-nut-ic">' + svgHuyChuongNut() + '</span>'
          + '<span class="bst-nut-chu">Bộ sưu tập</span>'
          + '<span class="bst-nut-dem">' + kq.soStickerMo + '/' + kq.tongSticker + '</span>'
          + '<i class="bst-cham"' + (coMoi ? '' : ' hidden') + ' aria-hidden="true"></i>';
        nut.setAttribute('title', 'Bộ sưu tập: ' + kq.soStickerMo + '/' + kq.tongSticker + ' Sticker · ' + kq.soHuyHieuDat + '/10 Huy hiệu');
        nut.onclick = function () { mo(); };
      }

      if (trangThai.nutPhuId) {
        var np = doc.getElementById(trangThai.nutPhuId);
        if (np) {
          var dm = np.querySelector('.bst-muc-ben-dem');
          if (dm) dm.textContent = kq.soStickerMo + '/' + kq.tongSticker;
          np.onclick = function () { mo(); };
        }
      }
    }

    function danhDauDaXem(maMon, kq) {
      var hs = layHoSoHS();
      var khoMon = baoDamMon(hs, maMon);
      var lvHienTai = (kq.danhHieu && kq.danhHieu.hienTai && kq.danhHieu.hienTai.lv) || 1;
      khoMon.daXemSticker = Math.max(khoMon.daXemSticker || 0, kq.soStickerMo);
      khoMon.daXemDanhHieu = Math.max(khoMon.daXemDanhHieu || 1, lvHienTai);
      khoMon.daXemHuyHieu = hopNhatMangChu(
        khoMon.daXemHuyHieu,
        kq.huyHieu.filter(function (h) { return h.dat; }).map(function (h) { return h.id; })
      );
      luuHoSoHS(hs);
      capNhatNut();
    }

    function danhDauMucDaXem(item) {
      if (!item || item.xemThu) return;
      var hs = layHoSoHS();
      var khoMon = baoDamMon(hs, trangThai.maMonChinh);
      if (item.loai === 'sticker' && item.muc) {
        khoMon.daXemSticker = Math.max(khoMon.daXemSticker || 0, (Number(item.muc.idx) || 0) + 1);
      } else if (item.loai === 'danhhieu' && item.muc) {
        khoMon.daXemDanhHieu = Math.max(khoMon.daXemDanhHieu || 1, Number(item.muc.lv) || 1);
      } else if (item.loai === 'huyhieu' && item.muc && item.muc.id) {
        khoMon.daXemHuyHieu = hopNhatMangChu(khoMon.daXemHuyHieu, [item.muc.id]);
      }
      luuHoSoHS(hs);
      capNhatNut();
    }

    function tenLoaiPhanThuong(loai) {
      if (loai === 'danhhieu') return 'Danh hiệu';
      if (loai === 'huyhieu') return 'Huy hiệu danh dự';
      return 'Sticker';
    }

    /* ---------- Sân khấu Lễ Vinh Danh Mở Khóa Sticker / Danh Hiệu / Huy Hiệu ---------- */
    function dongLeMoKhoa(markSeen) {
      if (!doc) return;
      clearTimeout(trangThai.henChuyenLe);
      trangThai.henChuyenLe = 0;
      trangThai.dangChuyenLe = false;
      var dsCu = trangThai.hangDoiLe || [];
      var chiXemThu = dsCu.length > 0 && dsCu.every(function (x) { return !!x.xemThu; });
      var card = doc.getElementById('bstLeCard');
      if (card) card.classList.remove('dang-dong');
      var leLop = doc.getElementById('bstLeMoKhoa');
      if (leLop) leLop.classList.remove('hien');
      if (trangThai.phaoHoa) trangThai.phaoHoa.dung();
      trangThai.hangDoiLe = [];
      trangThai.viTriLe = 0;
      if (markSeen && !chiXemThu && trangThai.kqChinh) {
        danhDauDaXem(trangThai.maMonChinh, trangThai.kqChinh);
      }
    }

    function chuyenLeTiepTheo() {
      if (!doc || trangThai.dangChuyenLe) return;
      var ds = trangThai.hangDoiLe || [];
      var mucHienTai = ds[trangThai.viTriLe];
      if (!mucHienTai || trangThai.viTriLe >= ds.length - 1) {
        dongLeMoKhoa(true);
        return;
      }
      danhDauMucDaXem(mucHienTai);
      trangThai.dangChuyenLe = true;
      if (trangThai.phaoHoa) trangThai.phaoHoa.dung();
      var card = doc.getElementById('bstLeCard');
      if (card) card.classList.add('dang-dong');
      var giamDong = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearTimeout(trangThai.henChuyenLe);
      trangThai.henChuyenLe = setTimeout(function () {
        trangThai.henChuyenLe = 0;
        trangThai.dangChuyenLe = false;
        trangThai.viTriLe++;
        if (card) card.classList.remove('dang-dong');
        veCardLeMoKhoa();
      }, giamDong ? 16 : 200);
    }

    function veCardLeMoKhoa() {
      if (!doc) return;
      var ds = trangThai.hangDoiLe || [];
      var item = ds[trangThai.viTriLe];
      if (!item) { dongLeMoKhoa(true); return; }

      var card = doc.getElementById('bstLeCard');
      var themeKey = 'sticker';
      var themeClass = 'le-sticker';
      var ribbonTxt = '🎉 MỞ KHÓA STICKER MỚI! 🎉';
      var soundType = 'sticker';
      var svgHtml = '';
      var badgeHtml = '';
      var ten = '';
      var phu = '';
      var loi = '';
      var mucCuon = 'bstMucSticker';

      if (item.loai === 'sticker') {
        var st = item.muc;
        var nhanHiem = { 1: 'Phổ thông', 2: 'Hiếm', 3: 'Huyền thoại' };
        if (st.hiem === 3) {
          themeKey = 'huyenthoai';
          themeClass = 'le-huyenthoai';
          ribbonTxt = '🌟 STICKER HUYỀN THOẠI! 🌟';
          soundType = 'huyenthoai';
        } else if (st.hiem === 2) {
          themeKey = 'hiem';
          themeClass = 'le-hiem';
          ribbonTxt = '✨ STICKER HIẾM MỚI! ✨';
          soundType = 'sticker';
        }
        svgHtml = '<div class="bst-le-svg">' + veSvgSticker(st, true) + '</div>';
        badgeHtml = '<span class="bst-stk-cap bst-cap-' + st.hiem + '">' + nhanHiem[st.hiem] + '</span>';
        ten = st.ten;
        phu = st.tenChuDe + ' · Mở ở ' + st.moc + ' ' + (item.donVi || 'sao');
        loi = st.loi;
        mucCuon = 'bstMucSticker';
      } else if (item.loai === 'danhhieu') {
        var dh = item.muc;
        themeKey = 'danhhieu';
        themeClass = 'le-danhhieu cap-' + dh.lv;
        ribbonTxt = dh.lv >= 5 ? '👑 DANH HIỆU ĐỈNH CAO! 👑' : '🚀 THĂNG HẠNG DANH HIỆU! 🚀';
        soundType = dh.lv >= 4 ? 'huyenthoai' : 'huyhieu';
        svgHtml = '<div class="bst-le-svg dh">' + dh.svg + '</div>';
        badgeHtml = '<span class="bst-dh-badge-le">Danh hiệu Cấp ' + dh.lv + '/5</span>';
        ten = dh.ten;
        phu = 'Đạt mốc ' + dh.mocSo + ' ' + (item.donVi || 'bài') + ' (' + dh.moc + '%)' + (item.tenMon ? ' · ' + item.tenMon : '');
        loi = dh.loi || 'Chúc mừng bé vừa chinh phục một cột mốc danh hiệu mới!';
        mucCuon = 'bstMucDanhHieu';
      } else {
        var hh = item.muc;
        themeKey = hh.hang || 'dong';
        themeClass = 'le-' + themeKey;
        if (themeKey === 'kimcuong') {
          ribbonTxt = '👑 HUY HIỆU KIM CƯƠNG! 👑';
          soundType = 'huyenthoai';
        } else if (themeKey === 'vang') {
          ribbonTxt = '🏆 HUY HIỆU VÀNG! 🏆';
          soundType = 'huyenthoai';
        } else if (themeKey === 'bac') {
          ribbonTxt = '🛡️ HUY HIỆU BẠC! 🛡️';
          soundType = 'huyhieu';
        } else {
          ribbonTxt = '🎖️ HUY HIỆU ĐỒNG! 🎖️';
          soundType = 'huyhieu';
        }
        svgHtml = '<div class="bst-le-svg hh">' + veSvgHuyHieu(hh, true) + '</div>';
        badgeHtml = '<span class="bst-hh-hang bst-hang-' + esc(themeKey) + '">Hạng ' + esc(hh.tenHang) + '</span>';
        ten = hh.ten;
        phu = hh.dk;
        loi = hh.loi;
        mucCuon = 'bstMucHuyHieu';
      }

      var conTiep = (ds.length - 1) - trangThai.viTriLe;
      var mucSau = conTiep > 0 ? ds[trangThai.viTriLe + 1] : null;
      var demHtml = ds.length > 1
        ? '<span class="bst-le-dem">Phần thưởng ' + (trangThai.viTriLe + 1) + '/' + ds.length
          + (mucSau ? (' · Tiếp theo: ' + esc(tenLoaiPhanThuong(mucSau.loai))) : '')
          + '</span>'
        : '';
      var nutChinhTxt = mucSau
        ? ('Đóng &amp; xem ' + esc(tenLoaiPhanThuong(mucSau.loai)) + ' →')
        : 'Tuyệt vời! 🎉';

      card.style.animation = 'none';
      card.className = 'bst-le-card ' + themeClass;
      void card.offsetWidth;
      card.style.animation = '';

      card.innerHTML =
        '<button type="button" class="bst-le-dong" aria-label="Đóng thông báo">✕</button>'
        + '<div class="bst-le-dau">'
        + '  <span class="bst-le-ribbon">' + esc(ribbonTxt) + '</span>'
        + demHtml
        + '</div>'
        + '<div class="bst-le-san-khau">'
        + '  <div class="bst-le-hao-quang" aria-hidden="true"></div>'
        + '  <span class="bst-le-song s1" aria-hidden="true"></span>'
        + '  <span class="bst-le-song s2" aria-hidden="true"></span>'
        + '  <i class="bst-le-sao s1" aria-hidden="true">✦</i>'
        + '  <i class="bst-le-sao s2" aria-hidden="true">✦</i>'
        + '  <i class="bst-le-sao s3" aria-hidden="true">★</i>'
        + '  <i class="bst-le-sao s4" aria-hidden="true">✦</i>'
        + '  <i class="bst-le-sao s5" aria-hidden="true">★</i>'
        + '  <i class="bst-le-sao s6" aria-hidden="true">✦</i>'
        + svgHtml
        + '</div>'
        + '<div class="bst-le-nhan">' + badgeHtml + '</div>'
        + '<h2 class="bst-le-ten" id="bstLeTieuDe">' + esc(ten) + '</h2>'
        + '<div class="bst-le-phu">' + esc(phu) + '</div>'
        + '<p class="bst-le-loi">' + esc(loi) + '</p>'
        + '<div class="bst-le-nut-hang">'
        + '  <button type="button" class="bst-le-nut-chinh">' + nutChinhTxt + '</button>'
        + '  <button type="button" class="bst-le-nut-phu">Xem Bộ sưu tập →</button>'
        + '</div>';

      card.querySelector('.bst-le-dong').onclick = function () { chuyenLeTiepTheo(); };
      card.querySelector('.bst-le-nut-chinh').onclick = function () { chuyenLeTiepTheo(); };
      card.querySelector('.bst-le-nut-phu').onclick = function () {
        dongLeMoKhoa(true);
        mo(trangThai.maMonChinh);
        setTimeout(function () {
          var target = doc.getElementById(mucCuon);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 180);
      };

      phatAmThanhChucMung(soundType);
      if (trangThai.phaoHoa) trangThai.phaoHoa.chay(themeKey);
    }

    function moLeMoKhoa(danhSach) {
      if (!doc || !Array.isArray(danhSach) || !danhSach.length) return;
      baoDamDom();
      var leLop = doc.getElementById('bstLeMoKhoa');
      if (leLop && leLop.classList.contains('hien') && Array.isArray(trangThai.hangDoiLe) && trangThai.hangDoiLe.length) {
        var daCo = {};
        trangThai.hangDoiLe.forEach(function (x) { if (x && x.key) daCo[x.key] = true; });
        var them = false;
        danhSach.forEach(function (x) {
          if (x && (!x.key || !daCo[x.key])) {
            if (x.key) daCo[x.key] = true;
            trangThai.hangDoiLe.push(x);
            them = true;
          }
        });
        if (them && !trangThai.dangChuyenLe) {
          var ds = trangThai.hangDoiLe;
          var mucSau = ds[trangThai.viTriLe + 1];
          var card = doc.getElementById('bstLeCard');
          var dau = card && card.querySelector('.bst-le-dau');
          if (dau && ds.length > 1) {
            var demEl = dau.querySelector('.bst-le-dem');
            var txtDem = 'Phần thưởng ' + (trangThai.viTriLe + 1) + '/' + ds.length
              + (mucSau ? (' · Tiếp theo: ' + tenLoaiPhanThuong(mucSau.loai)) : '');
            if (!demEl) {
              demEl = doc.createElement('span');
              demEl.className = 'bst-le-dem';
              dau.appendChild(demEl);
            }
            demEl.textContent = txtDem;
          }
          var nutChinh = card && card.querySelector('.bst-le-nut-chinh');
          if (nutChinh && mucSau) {
            nutChinh.textContent = 'Đóng & xem ' + tenLoaiPhanThuong(mucSau.loai) + ' →';
          }
        }
        return;
      }
      clearTimeout(trangThai.henChuyenLe);
      trangThai.henChuyenLe = 0;
      trangThai.dangChuyenLe = false;
      trangThai.hangDoiLe = danhSach.slice();
      trangThai.viTriLe = 0;
      leLop.classList.add('hien');
      veCardLeMoKhoa();
    }

    function thuHieuUng(loai) {
      baoDamDom();
      var kq = trangThai.kqChinh || tinhTienDo(trangThai.maMonChinh, trangThai.duLieuChinh, layHoSoHS().mon[trangThai.maMonChinh]);
      var k = String(loai || 'kimcuong').toLowerCase();
      if (k === 'combo') {
        var stC = kq.stickers[0];
        var dhC = (kq.danhHieu && kq.danhHieu.ds && (kq.danhHieu.ds[1] || kq.danhHieu.ds[0])) || null;
        var hhC = kq.huyHieu[0];
        var list = [];
        if (stC) list.push({ loai: 'sticker', key: 'preview:sticker', muc: stC, donVi: kq.donVi, xemThu: true });
        if (dhC) list.push({ loai: 'danhhieu', key: 'preview:dh', muc: dhC, donVi: kq.danhHieu.donVi, pct: kq.danhHieu.pct, tenMon: kq.cfg && kq.cfg.ten, xemThu: true });
        if (hhC) list.push({ loai: 'huyhieu', key: 'preview:hh', muc: hhC, donVi: kq.donVi, xemThu: true });
        moLeMoKhoa(list);
        return;
      }
      if (k === 'danhhieu' || k === 'dh') {
        var dh = (kq.danhHieu && kq.danhHieu.hienTai) || (kq.danhHieu && kq.danhHieu.ds && kq.danhHieu.ds[0]);
        if (dh) {
          moLeMoKhoa([{ loai: 'danhhieu', key: 'danhhieu:' + dh.lv, muc: dh, donVi: kq.danhHieu.donVi, pct: kq.danhHieu.pct, tenMon: kq.cfg && kq.cfg.ten, xemThu: true }]);
        }
        return;
      }
      if (k === 'sticker' || k === 'hiem' || k === 'huyenthoai') {
        var hiemCan = k === 'huyenthoai' ? 3 : (k === 'hiem' ? 2 : 1);
        var st = kq.stickers.filter(function (s) { return s.hiem === hiemCan; })[0] || kq.stickers[0];
        moLeMoKhoa([{ loai: 'sticker', key: 'sticker:' + st.ma, muc: st, donVi: kq.donVi, xemThu: true }]);
        return;
      }
      var hangCan = (k === 'dong' || k === 'bac' || k === 'vang' || k === 'kimcuong') ? k : 'kimcuong';
      var hh = kq.huyHieu.filter(function (h) { return h.hang === hangCan; })[0] || kq.huyHieu[0];
      moLeMoKhoa([{ loai: 'huyhieu', key: 'huyhieu:' + hh.id, muc: hh, donVi: kq.donVi, xemThu: true }]);
    }

    function veNoiDungModal() {
      if (!doc) return;
      var hs = layHoSoHS();
      var maXem = trangThai.maMonDangXem || trangThai.maMonChinh;
      var duLieuXem = (maXem === trangThai.maMonChinh)
        ? trangThai.duLieuChinh
        : ((hs.mon[maXem] && hs.mon[maXem].tomTat) || {});
      var khoMonXem = baoDamMon(hs, maXem);
      var kq = tinhTienDo(maXem, duLieuXem, khoMonXem);

      var tk = trangThai.tk || {};
      var ten = tk.tenHs || hs.tenHs || '';
      var gt = tk.gioiTinh || hs.gioiTinh || '';
      doc.getElementById('bstHsAvt').textContent = ten ? (gt === 'nu' ? '👧' : '👦') : '🌱';
      doc.getElementById('bstHsTen').textContent = ten ? ('Bé ' + ten) : 'Chế độ học thử';
      doc.getElementById('bstHsPhu').textContent = (ten ? 'SĐT ' + esc(tk.sdt || '') + ' · ' : '') + kq.cfg.ten;

      // Tab các môn học sinh có dữ liệu
      var dsMonTab = [trangThai.maMonChinh];
      Object.keys(hs.mon || {}).forEach(function (m) {
        if (DANH_MUC_MON[m] && dsMonTab.indexOf(m) < 0) dsMonTab.push(m);
      });
      var tabHtml = '';
      if (dsMonTab.length > 1) {
        tabHtml = '<div class="bst-tab-mon">' + dsMonTab.map(function (m) {
          var cfgM = DANH_MUC_MON[m];
          var kM = (m === trangThai.maMonChinh) ? trangThai.kqChinh : tinhTienDo(m, (hs.mon[m] && hs.mon[m].tomTat) || {}, hs.mon[m]);
          return '<button type="button" class="bst-mon-btn' + (m === maXem ? ' chon' : '') + '" data-mon="' + esc(m) + '">'
            + '<span>' + cfgM.bieu + ' ' + esc(cfgM.ngan) + '</span>'
            + '<small>' + kM.soStickerMo + '/' + kM.tongSticker + '</small></button>';
        }).join('') + '</div>';
      }

      var cauTienDo = kq.soStickerMo >= kq.tongSticker
        ? ('🎉 Tuyệt vời! Đã mở trọn bộ <b>' + kq.tongSticker + '/' + kq.tongSticker + '</b> Sticker môn ' + esc(kq.cfg.ngan) + '!')
        : ('Sticker: <b>' + kq.soStickerMo + '/' + kq.tongSticker + '</b> · Còn <b>' + kq.conLaiDeMo + ' ' + esc(kq.donVi) + '</b> nữa để mở sticker mới!');

      var kpiNho = '';
      var dh = kq.danhHieu || tinhDanhHieu(kq.cfg, duLieuXem, kq.soStickerMo, kq.tongSticker);
      var btnDh = '<button type="button" class="bst-kpi-btn dh" data-cuon="bstMucDanhHieu">🏅 Cấp ' + dh.hienTai.lv + '/5 · ' + esc(dh.hienTai.ten) + '</button>';
      if (kq.cfg.nhom === 'toan' || kq.cfg.nhom === 'ta-sgk' || kq.cfg.nhom === 'tv') {
        kpiNho = btnDh
          + '<button type="button" class="bst-kpi-btn" data-cuon="bstMucSticker">✨ ' + kq.tong.sao + ' sao · ' + kq.soStickerMo + '/' + kq.tongSticker + ' sticker</button>'
          + '<span class="bst-kpi-chip">🔥 Chuỗi ' + kq.tong.chuoi + ' ngày</span>'
          + '<button type="button" class="bst-kpi-btn vang" data-cuon="bstMucHuyHieu">🎖️ ' + kq.soHuyHieuDat + '/10 huy hiệu</button>';
      } else if (kq.cfg.nhom === 'ta-nghe') {
        kpiNho = btnDh
          + '<button type="button" class="bst-kpi-btn" data-cuon="bstMucSticker">🎧 ' + kq.tong.soBai + ' bài đã nghe</button>'
          + '<span class="bst-kpi-chip">🔥 Chuỗi ' + kq.tong.chuoi + ' ngày</span>'
          + '<button type="button" class="bst-kpi-btn vang" data-cuon="bstMucHuyHieu">🎖️ ' + kq.soHuyHieuDat + '/10 huy hiệu</button>';
      } else {
        kpiNho = btnDh
          + '<button type="button" class="bst-kpi-btn" data-cuon="bstMucSticker">💬 ' + kq.tong.soXong + ' câu hoàn thành</button>'
          + '<span class="bst-kpi-chip">🧠 ' + kq.tong.soThuoc + ' đã thuộc</span>'
          + '<button type="button" class="bst-kpi-btn vang" data-cuon="bstMucHuyHieu">🎖️ ' + kq.soHuyHieuDat + '/10 huy hiệu</button>';
      }

      // Bộ lọc chủ đề Sticker
      var cdTonTai = {};
      kq.stickers.forEach(function (st) { cdTonTai[st.chuDe] = true; });
      var locBtns = [{ ma: 'all', ten: 'Tất cả (' + kq.soStickerMo + '/' + kq.tongSticker + ')' }]
        .concat(kq.chuDeSticker.filter(function (c) { return cdTonTai[c.ma]; }));
      if (!locBtns.some(function (b) { return b.ma === trangThai.locChuDe; })) trangThai.locChuDe = 'all';

      var locHtml = '<div class="bst-loc-sticker">' + locBtns.map(function (b) {
        return '<button type="button" class="bst-loc-btn' + (trangThai.locChuDe === b.ma ? ' chon' : '') + '" data-cd="' + esc(b.ma) + '">' + esc(b.ten) + '</button>';
      }).join('') + '</div>';

      var stickerLoc = kq.stickers.filter(function (st) {
        return trangThai.locChuDe === 'all' || st.chuDe === trangThai.locChuDe;
      });
      var nhanHiem = { 1: 'Phổ thông', 2: 'Hiếm', 3: 'Huyền thoại' };

      var dhTomTat = dh.tiepTheo
        ? ('Danh hiệu hiện tại: <b>' + esc(dh.hienTai.ten) + '</b> (' + dh.hien + '/' + dh.tong + ' ' + esc(dh.donVi) + ') · Còn <b>' + dh.conLai + ' ' + esc(dh.donVi) + '</b> lên <b>' + esc(dh.tiepTheo.ten) + '</b> (' + dh.tiepTheo.moc + '%)')
        : ('🎉 Xuất sắc! Đã đạt danh hiệu cao nhất <b>' + esc(dh.hienTai.ten) + '</b> (' + dh.hien + '/' + dh.tong + ' ' + esc(dh.donVi) + ')');
      var danhHieuHtml = '<h3 class="bst-tieu-de-phu" id="bstMucDanhHieu">🏅 Lộ trình Danh hiệu <span class="bst-dem-hh">Cấp ' + dh.hienTai.lv + '/5 · ' + dh.pct + '%</span></h3>'
        + '<div class="bst-dh-tomtat">' + dhTomTat + '</div>'
        + '<div class="bst-luoi-dh">' + dh.ds.map(function (it, idx) {
          var cls = 'bst-the-dh cap-' + it.lv + (it.hienTai ? ' hien-tai' : (it.dat ? ' dat' : ' khoa'));
          var chip = it.hienTai ? '<span class="bst-dh-chip ht">★ Hiện tại</span>'
            : (it.dat ? '<span class="bst-dh-chip ok">✓ Đã đạt</span>' : '<span class="bst-dh-chip lock">🔒 ' + it.mocSo + ' ' + esc(dh.donVi) + '</span>');
          var mocChu = it.moc === 0 ? 'Bắt đầu (0%)' : ('Từ ' + it.mocSo + ' ' + esc(dh.donVi) + ' (' + it.moc + '%)');
          return '<div class="' + cls + '" data-dh-idx="' + idx + '" role="button" tabindex="0">'
            + '<span class="bst-dh-cap">Cấp ' + it.lv + '/5</span>'
            + '<div class="bst-dh-ic">' + it.svg + '</div>'
            + '<div class="bst-dh-nd"><div class="bst-dh-ten">' + esc(it.ten) + '</div>'
            + '<div class="bst-dh-moc">' + mocChu + '</div>'
            + chip + '</div></div>';
        }).join('') + '</div>';

      var luoiStickerHtml = '<h3 class="bst-tieu-de-phu" id="bstMucSticker">✨ Bộ Sticker <span class="bst-dem-hh">' + kq.soStickerMo + '/' + kq.tongSticker + '</span></h3>'
        + locHtml
        + '<div class="bst-luoi-sticker">' + stickerLoc.map(function (st) {
          var cls = 'bst-the-sticker ' + (st.daMo ? 'mo hiem-' + st.hiem : 'khoa');
          return '<div class="' + cls + '" data-st-idx="' + st.idx + '"' + (st.daMo ? ' role="button" tabindex="0"' : '') + '>'
            + '<div class="bst-stk-hinh">' + veSvgSticker(st, st.daMo) + '</div>'
            + '<div class="bst-stk-ten">' + esc(st.ten) + '</div>'
            + (!st.daMo
              ? '<span class="bst-stk-khoa-badge">🔒 ' + st.moc + ' ' + esc(kq.donVi) + '</span>'
              : '<span class="bst-stk-cap bst-cap-' + st.hiem + '">' + nhanHiem[st.hiem] + '</span>')
            + '</div>';
        }).join('') + '</div>';

      var th = kq.thongKeHang || tinhHangHuyHieu(kq.huyHieu);
      var thangHangHtml = '<div class="bst-thang-hang" aria-label="Điều kiện thăng hạng">'
        + '<span class="bst-thang-buoc dong mo">Đồng (' + th.soDong + '/3)</span>'
        + '<span class="bst-thang-ten">→</span>'
        + '<span class="bst-thang-buoc bac ' + (th.moBac ? 'mo' : 'khoa') + '">' + (th.moBac ? '✓ Bạc (' + th.soBac + '/3)' : '🔒 Bạc · Cần 2 Đồng') + '</span>'
        + '<span class="bst-thang-ten">→</span>'
        + '<span class="bst-thang-buoc vang ' + (th.moVang ? 'mo' : 'khoa') + '">' + (th.moVang ? '✓ Vàng (' + th.soVang + '/2)' : '🔒 Vàng · Cần 3 Đồng + 2 Bạc') + '</span>'
        + '<span class="bst-thang-ten">→</span>'
        + '<span class="bst-thang-buoc kimcuong ' + (th.moKC ? 'mo' : 'khoa') + '">' + (th.moKC ? '✓ Kim cương (' + th.soKC + '/2)' : '🔒 Kim cương · Cần 3 Bạc + 1 Vàng') + '</span>'
        + '</div>';

      var huyHieuHtml = '<h3 class="bst-tieu-de-phu" id="bstMucHuyHieu">🎖️ Huy hiệu danh dự <span class="bst-dem-hh">' + kq.soHuyHieuDat + '/10</span></h3>'
        + thangHangHtml
        + '<div class="bst-luoi-huy-hieu">' + kq.huyHieu.map(function (h, idx) {
          var pt = h.can > 0 ? Math.min(100, Math.round((h.hien / h.can) * 100)) : (h.dat ? 100 : 0);
          var chanHtml = h.dat
            ? '<span class="bst-hh-dat">✓ Đã đạt</span>'
            : ((h.datDieuKien && h.khoaHang)
              ? '<span class="bst-hh-cho">🔒 Chờ lên hạng</span>'
              : '<div class="bst-hh-td"><div class="bst-hh-bar"><i style="width:' + pt + '%"></i></div><span>' + h.hien + '/' + h.can + '</span></div>');
          return '<div class="bst-the-hh hang-' + esc(h.hang) + ' ' + (h.dat ? 'mo' : 'khoa') + '" data-hh-idx="' + idx + '" role="button" tabindex="0">'
            + '<span class="bst-hh-hang bst-hang-' + esc(h.hang) + '">' + esc(h.tenHang) + '</span>'
            + '<div class="bst-hh-ic">' + veSvgHuyHieu(h, h.dat) + '</div>'
            + '<div class="bst-hh-ten">' + esc(h.ten) + '</div>'
            + '<div class="bst-hh-dk">' + esc(h.dk) + '</div>'
            + '<div class="bst-hh-chan">' + chanHtml + '</div></div>';
        }).join('') + '</div>';

      var than = doc.getElementById('bstThanModal');
      than.innerHTML =
        '<h2 class="bst-tieu-de-chinh" id="bstTieuDeChinh">'
        + '<span class="bst-ic-huy-chuong">' + svgHuyChuongNut() + '</span>'
        + '<span>Bộ sưu tập của bạn · ' + esc(kq.cfg.ngan) + '</span>'
        + '</h2>'
        + tabHtml
        + '<div class="bst-the-tien-do">'
        + '  <p class="bst-tien-do-chu">' + cauTienDo + '</p>'
        + '  <div class="bst-thanh-ngoai"><div class="bst-thanh-trong" style="width:' + kq.phanTramTienDo + '%"></div></div>'
        + '  <div class="bst-kpi-nho">' + kpiNho + '</div>'
        + '</div>'
        + danhHieuHtml
        + luoiStickerHtml
        + huyHieuHtml;

      than.querySelectorAll('.bst-mon-btn').forEach(function (b) {
        b.onclick = function () {
          trangThai.maMonDangXem = b.dataset.mon;
          trangThai.locChuDe = 'all';
          veNoiDungModal();
        };
      });
      than.querySelectorAll('.bst-loc-btn').forEach(function (b) {
        b.onclick = function () {
          trangThai.locChuDe = b.dataset.cd;
          veNoiDungModal();
        };
      });
      than.querySelectorAll('.bst-kpi-btn').forEach(function (b) {
        b.onclick = function () {
          var target = doc.getElementById(b.dataset.cuon);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      });
      than.querySelectorAll('.bst-the-dh').forEach(function (card) {
        var xemDH = function () {
          var item = dh.ds[Number(card.dataset.dhIdx)];
          if (!item) return;
          var conThieu = Math.max(0, item.mocSo - dh.hien);
          var xt = doc.getElementById('bstXemTo');
          doc.getElementById('bstXemCard').innerHTML =
            '<div class="bst-le-svg dh" style="width:154px;height:154px;margin:0 auto 12px;animation:none">' + item.svg + '</div>'
            + '<span class="bst-dh-badge-le">Danh hiệu Cấp ' + item.lv + '/5</span>'
            + '<h3 class="bst-xem-ten">' + esc(item.ten) + '</h3>'
            + '<div class="bst-xem-phu">' + (item.moc === 0 ? 'Bắt đầu (0%)' : ('Mốc đạt: ' + item.mocSo + ' ' + esc(dh.donVi) + ' (' + item.moc + '%)')) + '</div>'
            + '<div class="bst-xem-tiendo">'
            + '  <div class="bst-xem-trangthai ' + (item.dat ? 'dat' : 'chua') + '">'
            + (item.dat ? ('✓ ' + (item.hienTai ? 'Danh hiệu hiện tại của bé!' : 'Bé đã vượt qua cột mốc này!')) : ('Còn thiếu ' + conThieu + ' ' + esc(dh.donVi) + ' nữa để thăng hạng!'))
            + '  </div>'
            + '</div>'
            + '<p class="bst-xem-loi">' + esc(item.loi || '') + '</p>'
            + '<div class="bst-xem-nut-hang">'
            + (item.dat ? '<button type="button" class="bst-xem-hieu-ung">🎉 Xem hiệu ứng</button>' : '')
            + '  <button type="button" class="bst-xem-dong">Đóng lại</button>'
            + '</div>';
          var btnHu = doc.querySelector('#bstXemCard .bst-xem-hieu-ung');
          if (btnHu) {
            btnHu.onclick = function () {
              xt.hidden = true;
              moLeMoKhoa([{ loai: 'danhhieu', key: 'danhhieu:' + item.lv, muc: item, donVi: dh.donVi, pct: dh.pct, tenMon: kq.cfg && kq.cfg.ten, xemThu: true }]);
            };
          }
          xt.hidden = false;
        };
        card.onclick = xemDH;
        card.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); xemDH(); } };
      });
      than.querySelectorAll('.bst-the-sticker.mo').forEach(function (card) {
        var xem = function () {
          var st = kq.stickers[Number(card.dataset.stIdx)];
          if (!st) return;
          var xt = doc.getElementById('bstXemTo');
          doc.getElementById('bstXemCard').innerHTML =
            '<div class="bst-xem-svg">' + veSvgSticker(st, true) + '</div>'
            + '<span class="bst-stk-cap bst-cap-' + st.hiem + '">' + nhanHiem[st.hiem] + '</span>'
            + '<h3 class="bst-xem-ten">' + esc(st.ten) + '</h3>'
            + '<div class="bst-xem-phu">' + esc(st.tenChuDe) + ' · Mở ở ' + st.moc + ' ' + esc(kq.donVi) + '</div>'
            + '<p class="bst-xem-loi">' + esc(st.loi) + '</p>'
            + '<div class="bst-xem-nut-hang">'
            + '  <button type="button" class="bst-xem-hieu-ung">🎉 Xem hiệu ứng</button>'
            + '  <button type="button" class="bst-xem-dong">Đóng lại</button>'
            + '</div>';
          doc.querySelector('#bstXemCard .bst-xem-hieu-ung').onclick = function () {
            xt.hidden = true;
            moLeMoKhoa([{ loai: 'sticker', key: 'sticker:' + st.ma, muc: st, donVi: kq.donVi, xemThu: true }]);
          };
          xt.hidden = false;
        };
        card.onclick = xem;
        card.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); xem(); } };
      });
      than.querySelectorAll('.bst-the-hh').forEach(function (card) {
        var xemHH = function () {
          var h = kq.huyHieu[Number(card.dataset.hhIdx)];
          if (!h) return;
          var pt = h.can > 0 ? Math.min(100, Math.round((h.hien / h.can) * 100)) : (h.dat ? 100 : 0);
          var conThieu = Math.max(0, h.can - h.hien);
          var xt = doc.getElementById('bstXemTo');
          doc.getElementById('bstXemCard').innerHTML =
            '<div class="bst-xem-svg hh ' + (h.dat ? 'mo' : 'khoa') + '">' + veSvgHuyHieu(h, h.dat) + '</div>'
            + '<span class="bst-hh-hang bst-hang-' + esc(h.hang) + '">Hạng ' + esc(h.tenHang) + '</span>'
            + '<h3 class="bst-xem-ten">' + esc(h.ten) + '</h3>'
            + '<div class="bst-xem-phu">' + esc(h.dk) + '</div>'
            + '<div class="bst-xem-tiendo">'
            + '  <div class="bst-hh-td"><div class="bst-hh-bar"><i style="width:' + pt + '%"></i></div><span>' + h.hien + '/' + h.can + '</span></div>'
            + '  <div class="bst-xem-trangthai ' + (h.dat ? 'dat' : 'chua') + '">'
            + (h.dat ? '✓ Bé đã chinh phục huy hiệu này!' : (h.khoaHang ? ((h.datDieuKien ? '✓ Đã đủ mốc riêng — ' : '') + h.lyDoKhoaHang) : ('Còn thiếu ' + conThieu + ' nữa để mở khóa!')))
            + '  </div>'
            + '</div>'
            + '<p class="bst-xem-loi">' + esc(h.loi) + '</p>'
            + '<div class="bst-xem-nut-hang">'
            + (h.dat ? '<button type="button" class="bst-xem-hieu-ung">🎉 Xem hiệu ứng</button>' : '')
            + '  <button type="button" class="bst-xem-dong">Đóng lại</button>'
            + '</div>';
          var btnHu = doc.querySelector('#bstXemCard .bst-xem-hieu-ung');
          if (btnHu) {
            btnHu.onclick = function () {
              xt.hidden = true;
              moLeMoKhoa([{ loai: 'huyhieu', key: 'huyhieu:' + h.id, muc: h, donVi: kq.donVi, xemThu: true }]);
            };
          }
          xt.hidden = false;
        };
        card.onclick = xemHH;
        card.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); xemHH(); } };
      });
    }

    function khoiTao(opt) {
      opt = opt || {};
      if (opt.mon) trangThai.maMonChinh = opt.mon;
      trangThai.maMonDangXem = trangThai.maMonChinh;
      if (opt.nutId) trangThai.nutId = opt.nutId;
      if (opt.nutPhuId !== undefined) trangThai.nutPhuId = opt.nutPhuId;
      if (opt.tk !== undefined) setTaiKhoan(opt.tk);
      baoDamDom();
      capNhat(opt.duLieu || {}, { imLang: true });
    }

    function setTaiKhoan(tk) {
      trangThai.tk = tk && tk.sdt && tk.pass ? tk : null;
      trangThai.khoaHS = chuanKhoaHS(trangThai.tk);
      if (trangThai.tk) {
        var hs = layHoSoHS();
        if (trangThai.tk.tenHs) hs.tenHs = trangThai.tk.tenHs;
        if (trangThai.tk.gioiTinh) hs.gioiTinh = trangThai.tk.gioiTinh;
        luuHoSoHS(hs);
      }
    }

    function capNhat(duLieu, opt) {
      opt = opt || {};
      if (duLieu && duLieu.tk !== undefined) setTaiKhoan(duLieu.tk);
      trangThai.duLieuChinh = duLieu || {};

      var hs = layHoSoHS();
      var khoMon = baoDamMon(hs, trangThai.maMonChinh);
      var tkServer = trangThai.duLieuChinh.thongKe || {};
      khoMon.ngayHoc = hopNhatMangChu(khoMon.ngayHoc, tkServer.ngayHoc);
      khoMon.chuDe = hopNhatMangChu(hopNhatMangChu(khoMon.chuDe, tkServer.chuDe), trangThai.duLieuChinh.chuDeDaNghe);
      khoMon.diemToiDa = Math.max(Number(khoMon.diemToiDa) || 0, Number(tkServer.soDiemToiDa) || 0);
      if (tkServer.maxTrongNgay) {
        var hom = ngayHomNay();
        khoMon.ngayDem = khoMon.ngayDem || {};
        if (!khoMon.ngayDem[hom] && Number(tkServer.maxTrongNgay) > 0 && Array.isArray(tkServer.ngayHoc) && tkServer.ngayHoc.indexOf(hom) >= 0) {
          khoMon.ngayDem[hom] = Math.max(Number(khoMon.ngayDem[hom]) || 0, 1);
        }
      }

      var kq = tinhTienDo(trangThai.maMonChinh, trangThai.duLieuChinh, khoMon);
      khoMon.tomTat = taoTomTatLuu(trangThai.duLieuChinh);
      luuHoSoHS(hs);

      var cu = trangThai.kqChinh;
      trangThai.kqChinh = kq;

      if (opt.imLang) {
        danhDauDaXem(trangThai.maMonChinh, kq);
      } else {
        var hangDoi = taoHangDoiChucMung(cu, kq, khoMon);

        if (hangDoi.length > 0) {
          capNhatNut();
          var nutChuc = doc && doc.getElementById(trangThai.nutId);
          if (nutChuc) {
            nutChuc.classList.remove('bst-nut-chuc');
            void nutChuc.offsetWidth;
            nutChuc.classList.add('bst-nut-chuc');
            setTimeout(function () { if (nutChuc) nutChuc.classList.remove('bst-nut-chuc'); }, 1500);
          }
          moLeMoKhoa(hangDoi);
        } else {
          danhDauDaXem(trangThai.maMonChinh, kq);
        }
      }
      capNhatNut();
      if (doc && doc.getElementById('bstLopModal') && doc.getElementById('bstLopModal').classList.contains('mo')) {
        veNoiDungModal();
      }
      return kq;
    }

    function ghiNhanLuotHoc(info) {
      info = info || {};
      var hs = layHoSoHS();
      var khoMon = baoDamMon(hs, trangThai.maMonChinh);
      var hom = ngayHomNay();
      khoMon.ngayHoc = hopNhatMangChu(khoMon.ngayHoc, [hom]);
      if (info.demNgay) {
        khoMon.ngayDem = khoMon.ngayDem || {};
        khoMon.ngayDem[hom] = (Number(khoMon.ngayDem[hom]) || 0) + 1;
      }
      if (info.diemToiDa) {
        khoMon.diemToiDa = (Number(khoMon.diemToiDa) || 0) + 1;
      }
      if (info.chuDe) {
        khoMon.chuDe = hopNhatMangChu(khoMon.chuDe, [info.chuDe]);
      }
      luuHoSoHS(hs);
    }

    function mo(maMon) {
      baoDamDom();
      trangThai.maMonDangXem = maMon || trangThai.maMonChinh;
      trangThai.locChuDe = 'all';
      veNoiDungModal();
      if (trangThai.kqChinh) danhDauDaXem(trangThai.maMonChinh, trangThai.kqChinh);
      doc.getElementById('bstLopModal').classList.add('mo');
    }

    function dong() {
      if (!doc) return;
      var xt = doc.getElementById('bstXemTo');
      if (xt) xt.hidden = true;
      var lop = doc.getElementById('bstLopModal');
      if (lop) lop.classList.remove('mo');
    }

    return {
      khoiTao: khoiTao,
      setTaiKhoan: setTaiKhoan,
      capNhat: capNhat,
      ghiNhanLuotHoc: ghiNhanLuotHoc,
      mo: mo,
      dong: dong,
      thuHieuUng: thuHieuUng,
      tinhTienDo: tinhTienDo,
      tinhDanhHieu: tinhDanhHieu,
      taoHangDoiChucMung: taoHangDoiChucMung,
      tinhChuoiNgay: tinhChuoiNgay,
      chuanKhoaHS: chuanKhoaHS,
      ngayTuMs: ngayTuMs,
      DANH_MUC_MON: DANH_MUC_MON
    };
  }

  var api = (root && root.document) ? taoController(root) : {
    soGon: soGon,
    chuanKhoaHS: chuanKhoaHS,
    tinhChuoiNgay: tinhChuoiNgay,
    tinhDanhHieu: tinhDanhHieu,
    taoHangDoiChucMung: taoHangDoiChucMung,
    tinhTienDo: tinhTienDo,
    taoBoNho: taoBoNho,
    ngayTuMs: ngayTuMs,
    DANH_MUC_MON: DANH_MUC_MON,
    STICKER_TOAN_RAW: STICKER_TOAN_RAW,
    STICKER_TA_RAW: STICKER_TA_RAW,
    STICKER_TV_RAW: STICKER_TV_RAW
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.BoSuuTap = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
