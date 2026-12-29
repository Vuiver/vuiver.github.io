/* =====================================================================
   GIAO DIỆN MỚI CỦA GÓC HỌC TẬP (11/2026)
   Trang chủ, #hoc-tap, #tu-duy, #thu-vien dựng theo bộ ảnh mẫu trong
   DL_inpuut/Giaodien. Ảnh banner, footer, icon là PNG gốc đặt ở
   Data/assets/giaodien (đưa lên web tại /assets/giaodien/).
   Tệp này chỉ lo phần VẼ. Điều hướng, mở trò chơi, thư viện sách vẫn do
   game-chung.js lo: dung() gọi GiaoDien2(api) khi trang truyền gd2: true.
   Đăng nhập học sinh dùng chung khoá 'toan_dn' với mọi trang Toán,
   Tiếng Anh, Luyện nghe nên đăng nhập ở đâu thì nơi khác tự nhận.
   ===================================================================== */
(function () {
  'use strict';
  var GD = '/assets/giaodien/';
  var BAN_GD = 11;                       // đổi ảnh thì tăng số này
  var KHOA_NHO_DN = 'toan_dn';          // trùng với các trang học
  var KHOA_TEN = 'gc_hoc_sinh';         // nhớ tên bé để hiện ngay, không chờ máy chủ

  /* Trò / mục nào có icon PNG trong bộ mẫu. Mục không có thì giữ hình vẽ cũ. */
  var ICON = {
    'toan-lop-1': 'toan-1', 'toan-lop-2': 'toan-2', 'toan-lop-3': 'toan-3', 'toan-lop-4': 'toan-4', 'toan-lop-5': 'toan-5',
    'tieng-anh-lop-1': 'tieng-anh-1', 'tieng-anh-lop-2': 'tieng-anh-2', 'tieng-anh-lop-3': 'tieng-anh-3',
    'tieng-anh-lop-4': 'tieng-anh-4', 'tieng-anh-lop-5': 'tieng-anh-5',
    'tieng-viet-lop-1': 'tieng-viet-1', 'tieng-viet-lop-2': 'tieng-viet-2', 'tieng-viet-lop-3': 'tieng-viet-3',
    'tieng-viet-lop-4': 'tieng-viet-4', 'tieng-viet-lop-5': 'tieng-viet-5',
    'tieng-anh-nghe': 'luyen-nghe', 'tieng-anh-pre-a1': 'pre-a1', 'luyen-giao-tiep-tieng-anh': 'giao-tiep',
    'tangram': 'tangram', 've-mot-net': 've-mot-net', 'me-cung': 'me-cung', 'tetris': 'xep-gach',
    'hexa-puzzle': 'luc-giac', 'pipe-plumber': 'ong-dan-nuoc',
    'tim-diem-khac': 'tim-diem-khac-biet', 'hidden-objects': 'tim-do-an-giau', 'odd-one-out': 'tim-hinh-khac-biet',
    'shadow-matching': 'ghep-bong', 'quick-count': 'dem-so',
    'xe-canh-sat': 'xe-canh-sat', 'sudoku': 'sudoku', 'lat-the': 'tri-nho',
    'sach-giao-khoa': 'sach-giao-khoa', 'truyen-thieu-nhi': 'truyen-thieu-nhi', 'khoa-hoc': 'khoa-hoc',
    'ky-nang-song': 'ky-nang-song', 'danh-nhan': 'danh-nhan-lich-su'
  };
  var ICON_NHOM = {
    'hoc-tap': 'hoc-tap', 'tu-duy': 'tro-choi-tu-duy', 'thu-vien': 'thu-vien',
    'toan': 'toan-tu-duy', 'tieng-viet': 'tieng-viet-1', 'tieng-anh': 'tieng-anh-1', 'tieng-anh-nghe': 'luyen-nghe', 'tieng-anh-giao-tiep': 'giao-tiep',
    'khong-gian': 'tangram', 'quan-sat': 'tim-diem-khac-biet', 'tri-nho': 'tri-nho',
    'logic': 'logic', 'toan-hoc': 'dem-so', 'ngon-ngu': 'tu-vung'
  };
  var MO_TA_NHOM = {
    'khong-gian': 'Rèn luyện tư duy không gian, hình khối và khả năng quan sát hình học.',
    'quan-sat': 'Rèn luyện khả năng quan sát, phát hiện chi tiết và duy trì sự tập trung.',
    'tri-nho': 'Rèn luyện khả năng ghi nhớ hình ảnh, vị trí, thứ tự và lộ trình đường đi.',
    'logic': 'Rèn luyện tư duy logic, suy luận và lập kế hoạch cho từng bước đi.',
    'toan-hoc': 'Làm quen con số, phép tính và suy luận toán học qua trò chơi.',
    'ngon-ngu': 'Mở rộng vốn từ tiếng Việt và tiếng Anh qua nối từ, ghép câu, từ đồng nghĩa – trái nghĩa, ô chữ và đoán chữ.'
  };
  var MAU = ['hong', 'xanh', 'vang', 'tim', 'la'];
  var MAU_SACH = ['hong', 'xanh', 'tim', 'la', 'vang'];   // đúng thứ tự màu ảnh mẫu Thư viện sách

  var MUI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var MUI_NHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
  var MUI_LUI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var SAO = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
  var KINH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';
  var NHA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 2.5 11.2h2.7V20a1 1 0 0 0 1 1h4.3v-6h3v6h4.3a1 1 0 0 0 1-1v-8.8h2.7z"/></svg>';
  var LH_DT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
  var LH_ZALO = '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 4.5C9.99 4.5 3.5 9.88 3.5 16.5c0 3.63 1.95 6.89 5.03 9.09-.24 2.13-1.08 4.18-2.06 5.45-.19.25-.02.61.29.59 2.75-.19 5.91-1.39 7.83-2.5 1.1.24 2.24.37 3.41.37 8.01 0 14.5-5.38 14.5-12S26.01 4.5 18 4.5z" fill="#fff"/><g fill="none" stroke="#0068ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 13h4.8l-4.8 6.5H14"/><circle cx="17.2" cy="17.5" r="2"/><path d="M19.2 15.5v4"/><path d="M21.4 12.8v6.7"/><circle cx="24.9" cy="17.5" r="2"/></g></svg>';
  var LH_MAIL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v.37l-9 5.63-9-5.63V6.5zm0 2.66V17.5A2.5 2.5 0 0 0 5.5 20h13a2.5 2.5 0 0 0 2.5-2.5V9.16l-8.47 5.3a1 1 0 0 1-1.06 0L3 9.16z"/></svg>';
  var LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="11" fill="#12b886"/><rect x="5.5" y="5.5" width="37" height="37" rx="8" fill="#1a3f9e"/>'
    + '<path d="M24 16c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4z" fill="#fff"/><path d="M24 16v17" stroke="#1a3f9e" stroke-width="1.6"/>'
    + '<path d="M16 19.5h5M16 23h5M16 26.5h5M27 19.5h5M27 23h5M27 26.5h5" stroke="#6aa8ff" stroke-width="1.4" stroke-linecap="round"/></svg>';

  /* Biểu tượng nút điều hướng, vẽ theo ảnh mẫu (nhà, sách mở, tay cầm trò chơi, chồng sách) */
  var NAV_IC = {
    'ikmc': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="8" fill="#0f766e"/><path d="M7.500 23.500h5.500v-4.500h5.500v-4.500h5.500V10" fill="none" stroke="#fde047" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 6.500l1.300 2.600 2.900.400-2.100 2 .500 2.900L11 13l-2.600 1.400.500-2.900-2.100-2 2.900-.400z" fill="#fff"/></svg>',
    'timo': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="8" fill="#3b2a8c"/><path d="M16 6.500c4.300 3.200 5.900 8 4.900 13.500h-9.800c-1-5.500.600-10.300 4.900-13.500z" fill="#f8fafc"/><path d="M16 6.500c1.800 1.300 3.100 3 3.900 5h-7.800c.800-2 2.100-3.700 3.900-5z" fill="#ef4444"/><circle cx="16" cy="14.500" r="2.300" fill="#38bdf8" stroke="#0369a1" stroke-width="1"/><path d="M11.200 17.500l-3.200 4.300 3.800-.800zM20.800 17.500l3.200 4.300-3.800-.800z" fill="#ef4444"/><path d="M14.300 21.500c0 2.200 1.700 2.800 1.700 5 0-2.200 1.700-2.800 1.700-5z" fill="#fb923c"/></svg>',
    'tien-ich': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11.5 11V8.2A2.2 2.2 0 0 1 13.7 6h4.6a2.2 2.2 0 0 1 2.2 2.2V11" fill="none" stroke="#b45309" stroke-width="2.6"/><rect x="3" y="10.5" width="26" height="17" rx="4.5" fill="#f59e0b"/><path d="M3 16.5h26" stroke="#d97706" stroke-width="2.4"/><rect x="12.8" y="13.8" width="6.4" height="6" rx="1.6" fill="#fff" stroke="#b45309" stroke-width="1.6"/></svg>',
    '': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 4l12 11" fill="none" stroke="#f97316" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 13.5V27h17V13.5L16 6z" fill="#ffc83d"/><rect x="13" y="18" width="6" height="9" rx="1.5" fill="#f97316"/><rect x="21" y="5" width="3.4" height="6" rx="1" fill="#f97316"/></svg>',
    'hoc-tap': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9c-3.5-2.6-8-3.2-12.5-2.4v18c4.5-.8 9-.2 12.5 2.4 3.5-2.6 8-3.2 12.5-2.4v-18C24 5.8 19.5 6.4 16 9z" fill="#2f7cf6"/><path d="M16 9c-3-2-6.6-2.5-10-2v15.6c3.4-.5 7 0 10 2zM16 9c3-2 6.6-2.5 10-2v15.6c-3.4-.5-7 0-10 2z" fill="#fff"/><path d="M16 9v15.6" stroke="#2f7cf6" stroke-width="1.6"/><path d="M8.5 12h4.5M8.5 15.5h4.5M8.5 19h4.5M19 12h4.5M19 15.5h4.5M19 19h4.5" stroke="#9cc3ff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    'tu-duy': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.5 9h13c3.6 0 6 2.4 6.6 6.2l1 6.6c.5 3.2-2.5 5.2-5 3.2L21.8 22h-11.6l-3.3 3C4.4 27 1.4 25 1.9 21.8l1-6.6C3.5 11.4 5.9 9 9.5 9z" fill="#8b5cf6"/><path d="M9.5 13v6M6.5 16h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="21.5" cy="14.5" r="1.8" fill="#ffd43b"/><circle cx="25" cy="17.8" r="1.8" fill="#4ade80"/><circle cx="18.2" cy="17.8" r="1.8" fill="#38bdf8"/><circle cx="21.5" cy="21" r="1.8" fill="#fb7185"/></svg>',
    'thu-vien': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="21" width="24" height="6" rx="1.6" fill="#22c55e"/><rect x="6" y="14.5" width="21" height="6" rx="1.6" fill="#f97316"/><rect x="5" y="8" width="22" height="6" rx="1.6" fill="#3b82f6"/><path d="M8 24h17M9 17.5h15M8 11h16" stroke="#fff" stroke-width="1.3" opacity=".8"/><path d="M22 4v5l1.6-1.2L25.2 9V4z" fill="#ef4444"/></svg>',
    'kiemtraiq': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="4" width="26" height="24" rx="6" fill="#1B365D" stroke="#C5A059" stroke-width="2"/><g fill="none" stroke="#F5D78E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 11.5v9M8.8 11.5h3.4M8.8 20.5h3.4"/><circle cx="19" cy="16" r="4.3"/><path d="M20.2 17.8l3.1 3.1"/></g></svg>',
    'tieng-viet': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="24" rx="5" fill="#e11d48"/><rect x="8.5" y="8" width="15" height="16" rx="2.5" fill="#fff"/><text x="16" y="20" text-anchor="middle" fill="#e11d48" font-family="Baloo 2,sans-serif" font-weight="800" font-size="11">TV</text></svg>',
    'de-cuong': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="3" width="22" height="26" rx="4.5" fill="#f97316"/><rect x="8.5" y="7" width="15" height="18" rx="2" fill="#fff"/><path d="M11 11.5h10M11 15h10M11 18.5h6" stroke="#ea580c" stroke-width="1.8" stroke-linecap="round"/><path d="M19.5 18.5h4.5v8l-2.25-1.7-2.25 1.7z" fill="#1668e3"/></svg>',
    'phieu-bai-tap': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="4" width="18" height="8" rx="2" fill="#64748b"/><rect x="4" y="10" width="24" height="13" rx="4" fill="#2563eb"/><rect x="8" y="16" width="16" height="12" rx="2" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><path d="M11 20h10M11 23.5h7" stroke="#1d4ed8" stroke-width="1.8" stroke-linecap="round"/></svg>',
    'de-thi': '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="4" width="22" height="24" rx="4" fill="#10b981"/><rect x="8.5" y="8" width="15" height="16" rx="2" fill="#fff"/><path d="M11 12.5h10M11 16.5h7" stroke="#059669" stroke-width="2" stroke-linecap="round"/><path d="M11.5 20.5l2 2 4.5-4.5" fill="none" stroke="#1668e3" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  /* Mô tả ngắn của các ô Thư viện ở trang chủ (theo ảnh mẫu) */
  var MO_TA_GON = { 'sach-giao-khoa': 'SGK lớp 1–12, đọc ngay trên trang', 'truyen-thieu-nhi': 'Nuôi dưỡng trí tưởng tượng',
    'khoa-hoc': 'Khai dậy tò mò', 'ky-nang-song': 'Lớn lên mỗi ngày', 'danh-nhan': 'Hiểu hơn về lịch sử' };

  /* Trang Học tập: tranh minh hoạ = icon môn học (vẽ lại kiểu bóng 3D như ảnh mẫu)
     ghép với bé hoạt hình (DL_inpuut/Giaodien/Icon), lưu sẵn ở assets/giaodien/ht-<mã>.png */
  var HT_TRANH = { 'toan-lop-1': 1, 'toan-lop-2': 1, 'toan-lop-3': 1, 'toan-lop-4': 1, 'toan-lop-5': 1,
    'tieng-anh-lop-1': 1, 'tieng-anh-lop-2': 1, 'tieng-anh-lop-3': 1, 'tieng-anh-lop-4': 1, 'tieng-anh-lop-5': 1,
    'tieng-viet-lop-1': 1, 'tieng-viet-lop-2': 1, 'tieng-viet-lop-3': 1, 'tieng-viet-lop-4': 1, 'tieng-viet-lop-5': 1,
    'tieng-anh-nghe': 1, 'tieng-anh-pre-a1': 1, 'luyen-giao-tiep-tieng-anh': 1 };
  var HT_MAU = { 'toan-lop-1': 'xanh', 'toan-lop-2': 'tim', 'toan-lop-3': 'hong', 'toan-lop-4': 'la', 'toan-lop-5': 'cam',
    'tieng-anh-lop-1': 'vang', 'tieng-anh-lop-2': 'xanh', 'tieng-anh-lop-3': 'tim', 'tieng-anh-lop-4': 'la', 'tieng-anh-lop-5': 'cam',
    'tieng-viet-lop-1': 'hong', 'tieng-viet-lop-2': 'vang', 'tieng-viet-lop-3': 'xanh', 'tieng-viet-lop-4': 'tim', 'tieng-viet-lop-5': 'cam',
    'tieng-anh-nghe': 'la', 'tieng-anh-pre-a1': 'hong', 'luyen-giao-tiep-tieng-anh': 'cam' };
  var HT_MO_TA = {
    'toan-lop-1': 'Đếm, so sánh, cộng trừ, hình khối, đo độ dài và xem giờ.',
    'toan-lop-2': 'Phép cộng trừ có nhớ, bảng nhân chia 2 và 5, khối trụ khối cầu, đo lường và thời gian.',
    'toan-lop-3': 'Bảng nhân chia 6 đến 9, số đến 100 000, chu vi diện tích, tiền Việt Nam.',
    'toan-lop-4': 'Số có nhiều chữ số, phân số, hình bình hành, hình thoi, góc nhọn, góc tù.',
    'toan-lop-5': 'Số thập phân, tỉ số phần trăm, hình hộp chữ nhật, hình lập phương.',
    'tieng-viet-lop-1': 'Âm vần, tập đọc, đọc hiểu, chính tả và luyện nói theo SGK.',
    'tieng-viet-lop-2': 'Bài đọc, nghe viết chính tả, luyện từ – câu và viết đoạn văn.',
    'tieng-viet-lop-3': 'Đọc hiểu, biện pháp so sánh, các kiểu câu và viết đoạn văn.',
    'tieng-viet-lop-4': 'Danh từ, động từ, tính từ, nhân hoá, trạng ngữ và tập làm văn.',
    'tieng-viet-lop-5': 'Câu ghép, liên kết câu, điệp từ điệp ngữ, văn tả người và cảnh.',
    'tieng-anh-lop-1': '16 Unit sách Global Success: xem video, luyện nghe, làm bài và chấm sao.',
    'tieng-anh-lop-2': '16 Unit sách Global Success: xem video, luyện nghe, làm bài và chấm sao.',
    'tieng-anh-lop-3': 'Starter, 20 Unit, 4 Review sách Global Success: video, bài tập, chấm sao.',
    'tieng-anh-lop-4': 'Starter, 20 Unit, 4 Review sách Global Success: video, bài tập, chấm sao.',
    'tieng-anh-lop-5': 'Starter, 20 Unit, 4 Review sách Global Success: video, bài tập, chấm sao.',
    'tieng-anh-nghe': '21 bộ giáo trình, truyện đọc phân cấp & hội thoại tiếng Anh chuẩn quốc tế. Hơn 2.700 bài nghe chất lượng cao.'
  };
  /* Biểu tượng tab môn học (thước kẻ, sách mở, tai nghe) theo ảnh mẫu */
  var TAB_IC = {
    'toan': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 28V5l23 23z" fill="#ffc531" stroke="#f08a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 23v-6l6 6z" fill="#fff"/><path d="M4 10h3M4 15h4M4 20h3" stroke="#f08a00" stroke-width="1.6"/></svg>',
    'tieng-viet': NAV_IC['tieng-viet'],
    'tieng-anh': NAV_IC['hoc-tap'],
    'tieng-anh-nghe': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 19v-3a10 10 0 0 1 20 0v3" fill="none" stroke="#7c4ddb" stroke-width="3" stroke-linecap="round"/><rect x="3.5" y="17" width="7" height="11" rx="3" fill="#ff7a8a"/><rect x="21.5" y="17" width="7" height="11" rx="3" fill="#ff7a8a"/></svg>',
    'tieng-anh-giao-tiep': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-8l-5 4v-4a4 4 0 0 1-3-4z" fill="#2f7cf6"/><path d="M13 17a4 4 0 0 0 4 4h6l5 4v-4a3 3 0 0 0 2-3v-5a4 4 0 0 0-4-4h-2v4a4 4 0 0 1-4 4z" fill="#f97316"/><circle cx="9" cy="10" r="1.4" fill="#fff"/><circle cx="13" cy="10" r="1.4" fill="#fff"/><circle cx="17" cy="10" r="1.4" fill="#fff"/></svg>'
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (k) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k]; }); }
  function anh(ten) { return GD + ten + (/\.(jpg|png|webp)$/.test(ten) ? '' : '.png') + '?v=' + BAN_GD; }
  var DAU_KH = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function boDau(t) { return String(t || '').normalize('NFD').replace(DAU_KH, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }

  window.GiaoDien2 = function (api) {
    var vung = api.vung, chu = api.chu, con = api.con, tc = api.tc || {};
    var lh = tc.lienHe;
    vung.classList.add('gd2');

    /* ---------- Mảnh ghép dùng chung ---------- */
    function ic(m, lop) {
      var t = ICON[m.ma];
      if (t) return '<span class="g2-ic ' + (lop || '') + '"><img src="' + anh('icon-' + t) + '" alt="" loading="lazy" decoding="async"></span>';
      return '<span class="g2-ic g2-ic-ve ' + (lop || '') + '" style="--n1:' + (m.n1 || '#3d8bff') + ';--n2:' + (m.n2 || '#0f2e72') + '">' + (m.hinh || '') + '</span>';
    }
    function icNhom(ma, lop) { return '<span class="g2-ic ' + (lop || '') + '"><img src="' + anh('icon-' + (ICON_NHOM[ma] || 'kham-pha')) + '" alt=""></span>'; }
    function url(ma) { return api.urlCua ? api.urlCua(ma) : (ma ? '#' + ma : './'); }
    function thuocTinh(m) { return m.sap ? ' disabled aria-disabled="true"' : ' href="' + esc(url(m.ma)) + '" data-ma="' + m.ma + '"'; }

    /* Banner là ảnh đã có sẵn chữ. Trên màn hẹp ảnh giữ chiều cao tối thiểu và
       cắt hai bên (neo: 'trai' giữ mép trái, 'giua' giữ phần giữa). Các nút vẽ
       sẵn trong ảnh được phủ một vùng bấm trong suốt đúng vị trí. */
    function banner(tep, w, h, neo, caoMin, tieuDe, vungBam) {
      return '<div class="g2-bn g2-bn-' + neo + '" style="--w:' + w + ';--h:' + h + ';--min:' + caoMin + 'px">'
        + '<div class="g2-bn-in"><img src="' + anh(tep) + '" alt="' + esc(tieuDe) + '" width="' + w + '" height="' + h + '" decoding="async">'
        + (vungBam || '') + '</div></div>';
    }
    function bam(x1, y1, x2, y2, thuoc, nhan) {
      return '<button class="g2-bam" style="left:' + x1 + '%;top:' + y1 + '%;width:' + (x2 - x1) + '%;height:' + (y2 - y1) + '%" ' + thuoc + ' aria-label="' + esc(nhan) + '" title="' + esc(nhan) + '"></button>';
    }
    function khoiLienHe(lh) {
      if (!lh) return '';
      var so = String(lh.so || '').replace(/\s+/g, '');
      var soHien = so.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
      var zalo = lh.zalo === false ? '' : String(lh.zalo || so).replace(/\s+/g, '');
      var email = String(lh.email || '').trim();
      var nut = [];
      if (so) nut.push('<a class="g2-lh-nut dt" href="tel:' + esc(so) + '" data-tip="Gọi ' + esc(soHien) + '" title="Gọi ' + esc(soHien) + '" aria-label="Gọi ' + esc(soHien) + '"><i class="g2-lh-ic">' + LH_DT + '</i><em class="g2-lh-chu">Điện thoại</em></a>');
      if (zalo) nut.push('<a class="g2-lh-nut zalo" href="https://zalo.me/' + esc(zalo) + '" target="_blank" rel="noopener noreferrer" data-tip="Zalo ' + esc(soHien) + '" title="Zalo ' + esc(soHien) + '" aria-label="Nhắn Zalo ' + esc(soHien) + '"><i class="g2-lh-ic g2-lh-zalo">Zalo</i><em class="g2-lh-chu">Zalo</em></a>');
      if (email) nut.push('<a class="g2-lh-nut mail" href="mailto:' + esc(email) + '" data-tip="' + esc(email) + '" title="Email ' + esc(email) + '" aria-label="Gửi email ' + esc(email) + '"><i class="g2-lh-ic">' + LH_MAIL + '</i><em class="g2-lh-chu">Email</em></a>');
      if (!nut.length) return '';
      /* 30/11: viên thuốc gồm chữ "Hỗ trợ" + 3 nút (gọi, Zalo, email); bỏ chữ "Liên hệ / tên" */
      return '<div class="g2-lien chi-nut" role="group" aria-label="Hỗ trợ' + (lh.ten ? ' – ' + esc(lh.ten) : '') + '">'
        + '<span class="g2-lh-nhan" aria-hidden="true">Hỗ trợ</span>'
        + '<div class="g2-lh-ds">' + nut.join('') + '</div></div>';
    }
    function chan(tep, w, h) {
      return '<footer class="g2-chan">'
        + '<div class="g2-chan-anh"><img src="' + anh(tep) + '" alt="Học hôm nay – Vững tương lai" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">'
        + khoiLienHe(lh) + '</div>'
        + '<nav class="g2-chan-phaply" aria-label="Thông tin và chính sách">'
        + '<a href="/huong-dan">Hướng dẫn ôn tập</a>'
        + '<a href="/tien-ich">Tiện ích học tập</a>'
        + '<a href="/gioi-thieu">Giới thiệu</a>'
        + '<a href="/chinh-sach-bao-mat">Chính sách bảo mật</a>'
        + '<a href="/dieu-khoan">Điều khoản sử dụng</a>'
        + '<a href="/lien-he">Liên hệ</a>'
        + '<span class="g2-chan-banquyen">© Góc Học Tập</span>'
        + '</nav>'
        + '</footer>';
    }
    function thanhNav(dangO, chiDienThoai) {
      function nut(ma, bieu, ten) {
        return '<a class="g2-nav-nut' + (dangO === ma ? ' chon' : '') + '" href="' + esc(url(ma)) + '" data-xem="' + ma + '">'
          + '<i class="g2-nav-ic">' + NAV_IC[ma] + '</i><span>' + ten + '</span></a>';
      }
      /* Nhóm có bảng thả: bấm nút để mở/đóng; máy có chuột thì rê vào cũng mở */
      var MUI_XUONG = '<svg class="g2-nav-mui" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      function nhom(ma, bieu, ten, canh, than) {
        return '<div class="g2-nav-nhom' + (canh ? ' ' + canh : '') + '" data-nhom="' + ma + '">'
          + '<button type="button" class="g2-nav-nut g2-nav-mo" aria-haspopup="true" aria-expanded="false"><span class="g2-nav-ic">' + NAV_IC[bieu] + '</span><span>' + ten + '</span>' + MUI_XUONG + '</button>'
          + '<div class="g2-nav-bang" role="group" aria-label="' + ten + '">' + than + '</div></div>';
      }
      function muc(href, bieu, ten, moTa, moi) {
        return '<a class="g2-nav-muc" href="' + href + '"><i class="g2-nav-muc-ic">' + bieu + '</i><span><b>' + ten + (moi ? '<em class="g2-moi">Mới</em>' : '') + '</b><small>' + moTa + '</small></span></a>';
      }
      function mucGon(href, bieu, ten) {
        return '<a class="g2-nav-muc gon" href="' + href + '"><i class="g2-nav-muc-ic">' + bieu + '</i><span><b>' + ten + '</b></span></a>';
      }
      /* Môn không có trang riêng: mở Học tập đúng tab môn đó */
      function mucMon(mon, ten) {
        return '<a class="g2-nav-muc gon" href="' + esc(url('hoc-tap')) + '" data-mon="' + mon + '"><i class="g2-nav-muc-ic">' + TAB_IC[mon] + '</i><span><b>' + ten + '</b></span></a>';
      }
      return '<header class="g2-nav' + (chiDienThoai ? ' g2-nav-chi-dt' : '') + '"><a class="g2-logo" href="' + esc(url('')) + '" data-xem="" aria-label="Góc học tập – về trang chủ">' + LOGO
        + '<span><b>Góc học tập<i>.</i></b><small>VỪA CHƠI VỪA HỌC</small></span></a><i class="g2-vach"></i>'
        + '<nav class="g2-nav-ds" aria-label="Chuyên mục">'
        + '<span class="g2-tk g2-tk-menu" data-tk></span>'
        + nut('', '', 'Trang chủ')
        + nhom('hoc-tap', 'hoc-tap', 'Học tập', 'trai rong',
            '<a class="g2-nav-muc g2-nav-muc-dau" href="' + esc(url('hoc-tap')) + '" data-xem="hoc-tap"><i class="g2-nav-muc-ic">' + NAV_IC['hoc-tap'] + '</i><span><b>Tất cả môn học</b><small>Toán, Tiếng Việt, Tiếng Anh lớp 1–5</small></span>' + MUI_NHO + '</a>'
            + '<div class="g2-nav-td">Theo lớp</div><div class="g2-nav-lop">'
            + [1, 2, 3, 4, 5].map(function (lop) { return '<a class="l' + lop + '" href="/lop-' + lop + '"><i>' + lop + '</i>Lớp ' + lop + '</a>'; }).join('')
            + '</div><div class="g2-nav-td">Theo môn</div><div class="g2-nav-mon">'
            + mucMon('toan', 'Toán') + mucGon('/tieng-viet', TAB_IC['tieng-viet'], 'Tiếng Việt') + mucMon('tieng-anh', 'Tiếng Anh')
            /* 23/12/2026: Luyện nghe, Luyện giao tiếp mở trang Học tập ở đúng tab môn, như Toán và Tiếng Anh. Trước đó hai mục
               này trỏ thẳng vào trang học (/tieng-anh-nghe, /luyen-giao-tiep-tieng-anh): vào ngay một chương trình, không qua
               màn chọn của môn (môn Luyện nghe còn có Tiếng Anh PRE A1) và không có lối về Học tập. */
            + mucMon('tieng-anh-nghe', 'Luyện nghe') + mucMon('tieng-anh-giao-tiep', 'Luyện giao tiếp')
            + '</div>')
        /* 20/12/2026: Luyện thi gồm cả Đề cương ôn tập (Mới) và Phiếu bài tập; nhóm Công cụ bỏ, Tiện ích thành nút thường */
        + nhom('luyen-thi', 'de-thi', 'Luyện thi', '',
            '<div class="g2-nav-td" style="padding-top:4px">Đề thi &amp; kiểm tra</div>'
            + muc('/de-thi', NAV_IC['de-thi'], 'Đề kiểm tra', 'Giữa kì, cuối kì lớp 1–5, có đáp án')
            + muc('/timo', NAV_IC['timo'], 'Thi TIMO lớp 1', 'Luyện từng dạng, thi thử 25 câu')
            + muc('/ikmc', NAV_IC['ikmc'], 'Thi Kangaroo IKMC', 'Lớp 1–2, 3–4 và 5–6, đề các năm')
            + muc('/kiem-tra-iq', NAV_IC['kiemtraiq'], 'Kiểm tra IQ', 'Đánh giá tư duy theo lứa tuổi')
            + '<div class="g2-nav-td">Ôn tập &amp; in bài</div>'
            + muc('/de-cuong-on-tap', NAV_IC['de-cuong'], 'Đề cương ôn tập', 'Tóm tắt SGK, trộn đề &amp; in&nbsp;A4', true)
            + muc('/phieu-bai-tap', NAV_IC['phieu-bai-tap'], 'Phiếu bài tập', 'Kho phiếu luyện tập theo lớp, môn, học&nbsp;kỳ'))
        + nut('tu-duy', 'tro-choi', 'Trò chơi tư duy') + (api.timNhom('thu-vien') ? nut('thu-vien', 'thu-vien', 'Thư viện sách') : '')
        + '<a class="g2-nav-nut" href="/tien-ich"><i class="g2-nav-ic">' + NAV_IC['tien-ich'] + '</i><span>Tiện ích</span></a>'
        + '</nav><i class="g2-vach"></i>'
        /* Ô tìm kiếm (19/12/2026): bấm mở hộp tìm của tim-kiem.js; điện thoại dùng thanh tìm đầu trang chủ */
        + '<button type="button" class="g2-tim-nut" data-tim-kiem aria-label="Tìm kiếm" title="Tìm kiếm">' + KINH + '</button>'
        + '<span class="g2-tk" data-tk></span>'
        /* Điện thoại: menu thu gọn, bấm nút ☰ để mở bảng chuyên mục */
        + '<button class="g2-menu-nut" aria-expanded="false" aria-label="Mở menu"><i></i><i></i><i></i></button>'
        + '<i class="g2-menu-nen" aria-hidden="true"></i></header>';
    }

    /* ---------- Thẻ ---------- */
    /* Thẻ dọc: icon ở trên, dùng ở trang chủ (gọn) và trang Trò chơi tư duy (có nút) */
    function theDoc(m, i, coNut, mau) {
      var tag = m.sap ? 'button' : 'a';
      return '<' + tag + ' class="g2-the g2-doc ' + (mau || MAU)[i % (mau || MAU).length] + (m.sap ? ' sap' : '') + '"' + thuocTinh(m) + '>'
        + (coNut ? '' : '<i class="g2-may"></i>') + '<i class="g2-sao s1">' + SAO + '</i><i class="g2-sao s2">' + SAO + '</i>'
        + ic(m) + '<b>' + esc(m.ten) + '</b><small>' + esc(m.moTa) + '</small><em>' + esc(m.nhan || '') + '</em>'
        + (coNut ? '<span class="g2-choi">' + (m.sap ? 'Sắp ra mắt' : 'Chơi ngay ' + MUI_NHO) + '</span>' : '')
        + '</' + tag + '>';
    }
    /* Thẻ ngang trang Học tập: bên trái là tranh (icon + em bé), bên phải chữ và nút */
    function theNgang(m, i) {
      var tag = m.sap ? 'button' : 'a';
      var tranh = HT_TRANH[m.ma]
        ? '<span class="g2-ht-tranh"><img class="g2-ht-ic" src="' + anh('ht-ic-' + ICON[m.ma]) + '" alt="" loading="lazy" decoding="async">'
          + '<img class="g2-ht-be" src="' + anh('ht-be-' + m.ma) + '" alt="" loading="lazy" decoding="async"></span>'
        : '<span class="g2-ht-tranh g2-ht-chi-ic">' + ic(m) + '</span>';
      return '<' + tag + ' class="g2-the g2-ngang ' + (HT_MAU[m.ma] || MAU[i % MAU.length]) + (m.sap ? ' sap' : '') + '"' + thuocTinh(m) + '>'
        + tranh + '<span class="g2-noi"><b' + (String(m.ten || '').length > 15 ? ' class="dai"' : '') + '>' + esc(m.ten) + '</b><small>' + esc(HT_MO_TA[m.ma] || m.moTa) + '</small><em>' + esc(m.nhan || '') + '</em>'
        + '<span class="g2-choi">' + (m.sap ? 'Sắp ra mắt' : esc(m.nut || 'Chơi ngay') + ' ' + MUI_NHO) + '</span></span></' + tag + '>';
    }
    /* Ô chủ đề sách một dòng (trang chủ) */
    function oSachGon(m, i) {
      var tag = m.sap ? 'button' : 'a';
      return '<' + tag + ' class="g2-sach-gon ' + MAU_SACH[i % MAU_SACH.length] + (m.sap ? ' sap' : '') + '"' + thuocTinh(m) + '>' + ic(m)
        + '<span class="g2-sg-chu"><b>' + esc(m.ten) + '</b><small>' + esc(MO_TA_GON[m.ma] || m.moTa) + '</small></span><i>' + MUI_NHO + '</i></' + tag + '>';
    }
    /* Thẻ chủ đề sách lớn (trang Thư viện) */
    function oSachLon(m, i) {
      var tag = m.sap ? 'button' : 'a';
      return '<' + tag + ' class="g2-sach-lon ' + MAU_SACH[i % MAU_SACH.length] + (m.sap ? ' sap' : '') + '"' + thuocTinh(m) + '>'
        + '<span class="g2-sach-tranh"><i class="g2-sao s1">' + SAO + '</i><i class="g2-sao s2">' + SAO + '</i>' + ic(m) + '</span>'
        + '<span class="g2-sach-chu"><b>' + esc(m.ten) + '</b><small>' + esc(m.moTa) + '</small>'
        + (m.sap ? '<em>Sắp ra mắt</em>' : '') + '<i>' + MUI_NHO + '</i></span></' + tag + '>';
    }

    /* ---------- Trang chủ ---------- */
    function khoiChu(n, dsMa, mau) {
      var ds = dsMa.map(api.timMuc).filter(Boolean);
      if (ds.length < 3) ds = api.trongNhom(n.ma).slice(0, 3);
      return '<section class="g2-khoi ' + n.mau + '"><div class="g2-khoi-dau"><span class="g2-khoi-tab">' + icNhom(n.ma)
        + '<h2>' + esc(n.ten) + '</h2></span><span class="g2-khau">' + esc(n.khau) + '</span>'
        + '<a class="g2-xem" href="' + esc(url(n.ma)) + '" data-xem="' + n.ma + '">Xem thêm ' + MUI + '</a></div>'
        + '<div class="g2-luoi3">' + ds.map(function (m, i) { return theDoc(m, i, false, mau); }).join('') + '</div></section>';
    }
    /* Trang chủ – khối Học tập: 3 thẻ môn (Toán / Tiếng Anh / Luyện nghe). Bấm thẻ mở trang
       Học tập và chọn sẵn tab môn tương ứng; nút "Xem thêm" vẫn mở trang Học tập (tất cả). */
    var MON_CHU = {
      'toan': { ten: 'Học Toán', moTa: 'Toán lớp 1 đến lớp 5 theo sách giáo khoa mới: số và phép tính, hình học, đo lường, giải toán.', don: 'lớp' },
      'tieng-viet': { ten: 'Học Tiếng Việt', moTa: 'Tiếng Việt lớp 1 đến lớp 5 sách Kết nối tri thức: bài đọc, chính tả, luyện từ – câu và tập làm văn.', don: 'lớp', href: '/tieng-viet' },
      'tieng-anh': { ten: 'Học Tiếng Anh', moTa: 'Tiếng Anh lớp 1 đến lớp 5 Global Success, luyện nghe Pre A1 & giao tiếp theo SGK.', don: 'lớp' }
    };
    function khoiHocTapChu(n) {
      var ds = api.trongNhom(n.ma), mau = ['xanh', 'hong', 'tim'];
      /* Chỉ 3 môn chính trên lưới 3 cột trang chủ */
      var the = api.PHAN_MON_HOCTAP.filter(function (p) { return MON_CHU[p.ma]; }).map(function (p, i) {
        var t = MON_CHU[p.ma] || { ten: p.ten, moTa: '', don: 'mục' };
        var so = ds.filter(function (m) { return m.mon === p.ma; }).length;
        var attr = t.href ? ' href="' + esc(t.href) + '"' : ' href="' + esc(url('hoc-tap')) + '" data-mon="' + p.ma + '"';
        return '<a class="g2-the g2-doc ' + mau[i % mau.length] + '"' + attr + '>'
          + '<i class="g2-may"></i><i class="g2-sao s1">' + SAO + '</i><i class="g2-sao s2">' + SAO + '</i>'
          + icNhom(p.ma) + '<b>' + esc(t.ten) + '</b><small>' + esc(t.moTa) + '</small>'
          + '<em>' + esc((p.tenTab || p.ten) + ' · ' + so + ' ' + t.don) + '</em></a>';
      }).join('');
      return '<section class="g2-khoi ' + n.mau + '"><div class="g2-khoi-dau"><span class="g2-khoi-tab">' + icNhom(n.ma)
        + '<h2>' + esc(n.ten) + '</h2></span><span class="g2-khau">' + esc(n.khau) + '</span>'
        + '<a class="g2-xem" href="' + esc(url(n.ma)) + '" data-xem="' + n.ma + '">Xem thêm ' + MUI + '</a></div>'
        + '<div class="g2-luoi3">' + the + '</div></section>';
    }
    /* Trang chủ – hàng khối thứ hai (26/12/2026): Luyện thi và Tiện ích, cùng kiểu khối Học tập / Trò chơi tư duy.
       Mỗi khối 3 thẻ cố định trỏ thẳng tới trang riêng (không qua DS_MUC). hinh: tranh vẽ 120×120 trên nền xanh đậm của .g2-ic-ve. */
    var KHOI_THEM = [
      { ma: 'luyen-thi', mau: 'la', bieu: 'de-thi', ten: 'Luyện thi', khau: 'Ôn đúng trọng tâm – Tự tin làm bài', xem: '/de-thi', mauThe: ['la', 'vang', 'xanh'], the: [
        { href: '/de-thi', ten: 'Đề kiểm tra', n1: '#10b981',
          moTa: 'Đề giữa kì, cuối kì Toán, Tiếng Việt, Tiếng Anh lớp 1–5: thi thử bấm giờ, có lời giải.',
          nhan: 'Lớp 1–5 · 3 môn',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="30" y="16" width="60" height="84" rx="9" fill="#fff"/><rect x="30" y="16" width="60" height="18" rx="9" fill="#34d399"/><rect x="30" y="26" width="60" height="8" fill="#34d399"/><path d="M41 48h38M41 60h38M41 72h22" stroke="#93c5fd" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="88" r="19" fill="#10b981" stroke="#11265c" stroke-width="4"/><path d="M75 88l6.500 6.500L94 82" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
        { href: '/de-cuong-on-tap', ten: 'Đề cương ôn tập', n1: '#f97316',
          moTa: 'Kiến thức trọng tâm và đề tự luyện giữa kì, cuối kì; trộn đề theo mã, in A4 kèm đáp án.',
          nhan: 'Trộn đề · In A4',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="26" y="22" width="68" height="82" rx="10" fill="#fb923c"/><rect x="34" y="32" width="52" height="64" rx="6" fill="#fff"/><rect x="44" y="14" width="32" height="18" rx="7" fill="#fed7aa" stroke="#11265c" stroke-width="3"/><circle cx="45" cy="50" r="4.500" fill="#f97316"/><circle cx="45" cy="65" r="4.500" fill="#f97316"/><circle cx="45" cy="80" r="4.500" fill="#f97316"/><path d="M55 50h23M55 65h23M55 80h15" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/></svg>' },
        { href: '/phieu-bai-tap', ten: 'Phiếu bài tập', n1: '#3b82f6',
          moTa: 'Hơn 500 phiếu lớp 1–5 in A4 miễn phí: ôn giữa kì, cuối kì, tính nhẩm, từ vựng.',
          nhan: 'Hơn 500 phiếu · In A4',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="36" y="14" width="48" height="34" rx="5" fill="#fff"/><path d="M45 26h30M45 36h18" stroke="#93c5fd" stroke-width="4.500" stroke-linecap="round"/><rect x="16" y="42" width="88" height="40" rx="11" fill="#60a5fa"/><circle cx="90" cy="55" r="4.500" fill="#fde047"/><rect x="34" y="66" width="52" height="40" rx="5" fill="#fff" stroke="#11265c" stroke-width="3"/><path d="M44 80h32M44 92h20" stroke="#3b82f6" stroke-width="4.500" stroke-linecap="round"/></svg>' }
      ] },
      { ma: 'tien-ich', mau: 'hong', bieu: 'tien-ich', ten: 'Tiện ích', khau: 'Công cụ nhỏ – Việc học nhẹ nhàng', xem: '/tien-ich', mauThe: ['hong', 'tim', 'xanh'], the: [
        { href: '/tien-ich/nhan-vo-mon-hoc', ten: 'Tạo nhãn vở môn học', n1: '#ec4899',
          moTa: '130 mẫu nhãn vở đẹp: gõ tên, trường, lớp, chọn môn, đổi phông chữ, màu rồi in A4.',
          nhan: '130 mẫu · In A4',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="30" width="92" height="60" rx="12" fill="#fff"/><rect x="14" y="30" width="92" height="60" rx="12" fill="none" stroke="#f472b6" stroke-width="5"/><path d="M60 40l3.700 7.500 8.300 1.200-6 5.800 1.400 8.200L60 58.800l-7.400 3.900 1.400-8.200-6-5.800 8.300-1.200z" fill="#fbbf24"/><path d="M30 70h60M38 80h44" stroke="#f9a8d4" stroke-width="4.500" stroke-linecap="round"/><circle cx="24" cy="40" r="4" fill="#f472b6"/><circle cx="96" cy="40" r="4" fill="#f472b6"/></svg>' },
        { href: '/tien-ich/phieu-luyen-viet-chu', ten: 'Luyện chữ đẹp', n1: '#8b5cf6',
          moTa: 'Gõ chữ, từ hoặc câu rồi in giấy ô li có chữ mẫu, chữ mờ, chữ chấm để tô.',
          nhan: '48 mẫu chữ · Ô li',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="16" y="22" width="78" height="76" rx="9" fill="#fff"/><path d="M16 41h78M16 60h78M16 79h78M35.500 22v76M55 22v76M74.500 22v76" stroke="#c4b5fd" stroke-width="2"/><path d="M27 72c6-18 12-26 16-26 5 0 2 24 8 24 5 0 6-14 13-14 6 0 4 14 10 14" fill="none" stroke="#7c3aed" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 78l22-38 9 5.200-22 38-10.500 5.500z" fill="#fbbf24" stroke="#11265c" stroke-width="3" stroke-linejoin="round"/><path d="M80 78l-1.500 10.700L89 83.200z" fill="#fde68a" stroke="#11265c" stroke-width="3" stroke-linejoin="round"/></svg>' },
        { href: '/tien-ich/tinh-gia-tri-bieu-thuc', ten: 'Tính giá trị biểu thức', n1: '#0ea5e9',
          moTa: 'Gõ biểu thức có ngoặc, phân số, số thập phân: tính từng bước, tìm x có thử lại.',
          nhan: 'Từng bước · 5 cấp',
          hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="20" width="92" height="36" rx="10" fill="#fff"/><text x="60" y="46" font-family="Be Vietnam Pro, Arial, sans-serif" font-weight="800" font-size="22" fill="#0369a1" text-anchor="middle">(8+4)×5</text><circle cx="30" cy="84" r="15" fill="#f97316"/><path d="M22.500 84h15M30 76.500v15" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="84" r="15" fill="#22c55e"/><path d="M54 78l12 12M66 78L54 90" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="84" r="15" fill="#38bdf8"/><path d="M82.500 80h15M82.500 88h15" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>' }
      ] }
    ];
    function khoiThem(k) {
      var the = k.the.map(function (t, i) {
        return '<a class="g2-the g2-doc ' + k.mauThe[i % k.mauThe.length] + '" href="' + t.href + '">'
          + '<i class="g2-may"></i><i class="g2-sao s1">' + SAO + '</i><i class="g2-sao s2">' + SAO + '</i>'
          + '<span class="g2-ic g2-ic-ve" style="--n1:' + t.n1 + ';--n2:#0f2e72">' + t.hinh + '</span>'
          + '<b>' + esc(t.ten) + '</b><small>' + esc(t.moTa) + '</small><em>' + esc(t.nhan) + '</em></a>';
      }).join('');
      return '<section class="g2-khoi ' + k.mau + '" aria-label="' + esc(k.ten) + '"><div class="g2-khoi-dau"><span class="g2-khoi-tab">'
        + '<span class="g2-ic g2-ic-nav">' + NAV_IC[k.bieu] + '</span>'
        + '<h2>' + esc(k.ten) + '</h2></span><span class="g2-khau">' + esc(k.khau) + '</span>'
        + '<a class="g2-xem" href="' + k.xem + '">Xem thêm ' + MUI + '</a></div>'
        + '<div class="g2-luoi3">' + the + '</div></section>';
    }
    function veChu() {
      var hocTap = api.timNhom('hoc-tap'), tuDuy = api.timNhom('tu-duy'), thuVien = api.timNhom('thu-vien');
      chu.className = 'gc-trang g2-trang g2-chu';
      chu.innerHTML = thanhNav('')
        + '<div class="g2-rong">'
        + '<button type="button" class="g2-tim-thanh" data-tim-kiem>' + KINH + '<span>Tìm bài học, trò chơi, đề kiểm tra…</span></button>'
        + '<div class="g2-hero-wrap"><div class="g2-hero">' + banner('banner-trang-chu', 2139, 349, 'trai', 170, 'Mỗi ngày một khám phá mới!', '') + '</div>'
        + '<div class="g2-hero-nut"><a class="g2-hn g2-hn-chinh" href="' + esc(url('hoc-tap')) + '" data-xem="hoc-tap">Bắt đầu học tập ' + MUI + '</a>'
        + '<a class="g2-hn g2-hn-phu" href="' + esc(url('tu-duy')) + '" data-xem="tu-duy">Khám phá trò chơi ' + MUI + '</a></div></div>'
        + '<nav class="g2-chon-lop" aria-label="Chọn nhanh theo lớp, luyện thi và in bài">'
        + '<div class="g2-cl-nhom">'
        + '<div class="g2-chon-lop-dau">'
        + '<i class="g2-lop-bieu" aria-hidden="true"><svg viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" rx="8" fill="#1668e3"/><path d="M16 8 6.5 12.5 16 17l9.5-4.5L16 8z" fill="#ffd43b"/><path d="M10 15.2v4.6c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2v-4.6l-6 2.8-6-2.8z" fill="#fff"/><path d="M25.5 13v6.5" stroke="#ffd43b" stroke-width="2" stroke-linecap="round"/></svg></i>'
        + '<div><span class="g2-chon-lop-nhan">Chọn nhanh theo lớp</span><small class="g2-chon-lop-mo">Toán · Tiếng Việt · Tiếng Anh của từng lớp</small></div>'
        + '</div>'
        + '<div class="g2-chon-lop-ds">'
        + [1, 2, 3, 4, 5].map(function (lop) { return '<a class="g2-lop-nut l' + lop + '" href="/lop-' + lop + '"><i>' + lop + '</i><span>Lớp ' + lop + '</span></a>'; }).join('')
        + '</div></div>'
        + '<div class="g2-cl-nhom">'
        + '<div class="g2-chon-lop-dau">'
        + '<i class="g2-lop-bieu" aria-hidden="true"><svg viewBox="0 0 32 32"><rect x="3" y="4" width="26" height="24" rx="8" fill="#059669"/><rect x="9" y="8.5" width="14" height="16" rx="2.5" fill="#fff"/><path d="M12 13h8M12 16.500h5" stroke="#059669" stroke-width="1.800" stroke-linecap="round"/><path d="M12.300 20.300l1.800 1.800 4-4" fill="none" stroke="#f59e0b" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></i>'
        + '<div><span class="g2-chon-lop-nhan">Luyện thi và in bài</span><small class="g2-chon-lop-mo">Đề có đáp án, đề cương ôn tập, phiếu bài tập</small></div>'
        + '</div>'
        + '<div class="g2-cl-nut">'
        + '<a class="g2-lop-dethi" href="/de-thi"><i class="g2-lop-ic">' + NAV_IC['de-thi'] + '</i><span>Đề kiểm tra</span></a>'
        + '<a class="g2-lop-dethi cam" href="/de-cuong-on-tap"><i class="g2-lop-ic">' + NAV_IC['de-cuong'] + '</i><span>Đề cương ôn tập</span><em class="g2-moi">Mới</em></a>'
        + '<a class="g2-lop-dethi tim" href="/timo"><i class="g2-lop-ic">' + NAV_IC['timo'] + '</i><span>Thi TIMO lớp 1</span></a>'
        + '<a class="g2-lop-dethi xanh" href="/phieu-bai-tap"><i class="g2-lop-ic">' + NAV_IC['phieu-bai-tap'] + '</i><span>Phiếu bài tập</span></a>'
        + '</div></div>'
        + '</nav>'
        + '<h1 class="gc-an">' + esc(tc.tieuDe || 'Góc học tập') + '</h1>'
        + '<div class="g2-tieu"><div><h2>Học một điều mới, vui cả ngày</h2><p>Nội dung dành riêng cho hành trình khám phá của bé</p></div>'
        + '<a class="g2-lien-ket" href="' + esc(url('hoc-tap')) + '" data-xem="hoc-tap">Khám phá tất cả ' + MUI + '</a></div>'
        + '<div class="g2-hai">' + khoiHocTapChu(hocTap)
        + khoiChu(tuDuy, ['xe-canh-sat', 'sudoku', 'to-mau'], ['vang', 'tim', 'la']) + '</div>'
        + '<div class="g2-hai g2-hai-2">' + KHOI_THEM.map(khoiThem).join('') + '</div>'
        /* Nhóm Thư viện sách không còn mục nào ở trang này (mục ghi anTren trong DS_MUC) thì không vẽ khối */
        + (!thuVien ? '' : '<section class="g2-khoi la g2-khoi-sach"><div class="g2-khoi-dau"><span class="g2-khoi-tab">' + icNhom('thu-vien')
        + '<h2>' + esc(thuVien.ten) + '</h2></span><span class="g2-khau">' + esc(thuVien.khau) + '</span>'
        + '<a class="g2-xem" href="' + esc(url('thu-vien')) + '" data-xem="thu-vien">Xem tất cả ' + MUI + '</a></div>'
        + '<div class="g2-luoi-sach-gon">' + api.trongNhom('thu-vien').map(oSachGon).join('') + '</div></section>')
        + '<section class="g2-khoi tim g2-khoi-hd" aria-label="Góc phụ huynh và hướng dẫn ôn tập">'
        + '<div class="g2-khoi-dau"><span class="g2-khoi-tab"><span class="g2-ic g2-ic-hd" aria-hidden="true"><svg viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="g2HdBg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#6d4aff"/><stop offset="100%" stop-color="#a78bfa"/></linearGradient></defs><rect x="0" y="0" width="512" height="512" rx="140" fill="url(#g2HdBg)"/><rect x="52" y="52" width="408" height="408" rx="96" fill="#123173" stroke="rgba(255,255,255,0.42)" stroke-width="10"/><path d="M256 122c-64 0-112 46-112 106 0 40 20 71 48 94 12 10 20 24 22 40h84c2-16 10-30 22-40 28-23 48-54 48-94 0-60-48-106-112-106z" fill="#ffd666"/><path d="M204 194c6-26 24-44 50-48" fill="none" stroke="#fff7d6" stroke-width="16" stroke-linecap="round"/><rect x="210" y="370" width="92" height="24" rx="12" fill="#8be3ff"/><rect x="224" y="402" width="64" height="22" rx="11" fill="#ffffff"/><circle cx="154" cy="142" r="14" fill="#8be3ff"/><circle cx="364" cy="150" r="11" fill="#ffd666"/></svg></span>'
        + '<h2>Góc phụ huynh &amp; Hướng dẫn ôn tập</h2></span>'
        + '<span class="g2-khau">Bí quyết kèm con học Toán, Tiếng Anh, rèn tư duy mỗi ngày</span>'
        + '<a class="g2-xem" href="/huong-dan">Xem tất cả ' + MUI + '</a></div>'
        + '<div class="g2-hd-luoi">'
        + '<a class="g2-hd-the" href="/huong-dan/on-toan-lop-1-hieu-qua"><small>Toán tiểu học</small><b>Cách giúp bé lớp 1 học Toán cộng trừ phạm vi 100</b><span>Tách gộp 10 trực quan và nhịp luyện 10–15 phút không áp lực.</span></a>'
        + '<a class="g2-hd-the" href="/huong-dan/luyen-nghe-tieng-anh-cho-be-tieu-hoc"><small>Tiếng Anh</small><b>Luyện nghe Tiếng Anh 15 phút mỗi ngày cho bé</b><span>Lịch nghe chuẩn bản xứ dễ duy trì kể cả khi cha mẹ không rành tiếng Anh.</span></a>'
        + '<a class="g2-hd-the" href="/huong-dan/tro-choi-tu-duy-phat-trien-tri-nao"><small>Tư duy &amp; Kỹ năng</small><b>Top trò chơi tư duy an toàn phát triển trí não</b><span>Sudoku, Tangram, Phân loại nước màu giúp rèn logic thay video ngắn.</span></a>'
        + '<a class="g2-hd-the" href="/huong-dan/xay-dung-thoi-quen-tu-hoc-tai-nha"><small>Tư duy &amp; Kỹ năng</small><b>Xây dựng thói quen tự học 20 phút mỗi tối</b><span>Đặt mục tiêu nhỏ, gắn khung giờ cố định và khích lệ bằng chuỗi ngày học.</span></a>'
        + '</div></section>'
        + '</div>'
        + chan('footer-trang-chu.jpg', 2172, 238);
      api.ganMo(chu);
      chu.querySelectorAll('[data-mon]').forEach(function (b) {
        b.onclick = function (e) {
          if (b.tagName === 'A' && e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
          if (e) e.preventDefault();
          api.locNho['hoc-tap'] = b.dataset.mon; api.di('hoc-tap');
        };
      });
      /* Nút "Xem thêm", "Bắt đầu học tập", menu… trên trang chủ: mở Học tập ở tab Tất cả */
      chu.querySelectorAll('[data-xem="hoc-tap"]').forEach(function (b) {
        b.addEventListener('click', function () { api.locNho['hoc-tap'] = 'tat-ca'; }, true);
      });
      capTaiKhoan();
    }

    /* ---------- Trang con ---------- */
    function dauCum(ma, ten, soMuc, donVi, moTa, mau, xemThem) {
      return '<div class="g2-cum-dau ' + mau + '"><span class="g2-cum-tab">' + icNhom(ma) + '<h2>' + esc(ten)
        + ' <i>(' + soMuc + ' ' + donVi + ')</i></h2></span>'
        + (moTa ? '<span class="g2-cum-mo-ta">' + esc(moTa) + '</span>' : '<span class="g2-cum-ke"><i>' + SAO + '</i><i>' + SAO + '</i></span>')
        + (xemThem ? '<button class="g2-xem" data-loc-den="' + ma + '">' + xemThem + ' ' + MUI + '</button>' : '') + '</div>';
    }

    function veHocTap(n) {
      var ds = api.trongNhom(n.ma), pm = api.PHAN_MON_HOCTAP;
      var mauCum = { 'toan': 'xanh', 'tieng-viet': 'hong', 'tieng-anh': 'tim', 'tieng-anh-nghe': 'la', 'tieng-anh-giao-tiep': 'cam' };
      function than(loc) {
        return pm.filter(function (p) { return loc === 'tat-ca' || p.ma === loc; }).map(function (p) {
          var dsCon = ds.filter(function (m) { return m.mon === p.ma; });
          if (!dsCon.length) return '';
          return '<section class="g2-cum">' + dauCum(p.ma, p.ten, dsCon.length, 'mục', '', mauCum[p.ma] || 'xanh', loc === 'tat-ca' ? 'Xem thêm' : '')
            + '<div class="g2-luoi-ngang" style="--cot:' + Math.max(2, Math.min(dsCon.length, 5)) + '">' + dsCon.map(theNgang).join('') + '</div></section>';
        }).join('');
      }
      con.className = 'gc-trang gc-trang-con g2-trang g2-con g2-hoc-tap';
      /* Banner mới không vẽ sẵn nút trở về nên nút "Góc học tập" là nút HTML thật đặt ở góc trái banner.
         Trên điện thoại thanh tab lọc môn thu gọn thành nút chọn thả xuống (xem thanhLoc). */
      con.innerHTML = '<div class="g2-dau-con">'
        + banner('banner-hoc-tap.jpg', 3964, 397, 'giua', 120, 'Học tập – Kiến thức hôm nay, tương lai ngày mai', '')
        + '<a class="g2-lui-bn" href="' + esc(url('')) + '" data-lui aria-label="Về Góc học tập" title="Về Góc học tập">' + MUI_LUI + '<span>Góc học tập</span></a>'
        /* Góc phải banner: tên bé khi đã đăng nhập, nút Đăng nhập khi chưa */
        + '<span class="g2-tk g2-tk-bn" data-tk></span></div>'
        + '<h1 class="gc-an">' + esc(n.ten) + '</h1>'
        + thanhLoc(n, 'Tất cả môn học', ds.length, pm.map(function (p) {
            return { ma: p.ma, ten: p.tenTab || p.ten, so: ds.filter(function (m) { return m.mon === p.ma; }).length };
          }), false)
        + '<div class="g2-rong g2-than" id="g2Than"></div>'
        + chan('footer-hoc-tap', 1672, 107);
      ganLoc(n, than);
    }

    function veTuDuy(n) {
      var ds = api.trongNhom(n.ma), pn = api.PHAN_NHOM_TUDUY;
      var mauCum = ['xanh', 'la', 'hong', 'tim', 'xanh', 'cam'];
      function luoi(dsCon) { return '<div class="g2-luoi-doc">' + dsCon.map(function (m, i) { return theDoc(m, i, true); }).join('') + '</div>'; }
      function than(loc, tuKhoa) {
        if (tuKhoa) {
          var kq = ds.filter(function (m) { return boDau(m.ten + ' ' + m.moTa + ' ' + (m.nhan || '')).indexOf(tuKhoa) >= 0; });
          return '<section class="g2-cum"><div class="g2-cum-dau xanh"><span class="g2-cum-tab">' + icNhom('kham-pha-x')
            + '<h2>Kết quả tìm kiếm <i>(' + kq.length + ' trò)</i></h2></span></div>'
            + (kq.length ? luoi(kq) : '<p class="g2-rong-kq">Không thấy trò nào khớp. Bé thử từ khác nhé!</p>') + '</section>';
        }
        if (loc !== 'tat-ca') {
          return pn.filter(function (p) { return p.ma === loc; }).map(function (p, i) {
            var dsCon = ds.filter(function (m) { return m.phanNhom === p.ma; });
            return '<section class="g2-cum g2-cum-hop ' + mauCum[pn.indexOf(p) % mauCum.length] + '">'
              + dauCum(p.ma, p.ten, dsCon.length, 'trò', MO_TA_NHOM[p.ma], mauCum[pn.indexOf(p) % mauCum.length], '') + luoi(dsCon) + '</section>';
          }).join('');
        }
        /* Tất cả: mở đủ mọi nhóm, mỗi nhóm một khung có tiêu đề, mô tả và lưới trò chơi (giống trang Học tập).
           12/12/2026: trước chỉ mở 2 nhóm đầu, 4 nhóm sau thu thành một hàng ô bấm. */
        return pn.map(function (p, i) {
          var dsCon = ds.filter(function (m) { return m.phanNhom === p.ma; });
          if (!dsCon.length) return '';
          var mau = mauCum[i % mauCum.length];
          return '<section class="g2-cum g2-cum-hop ' + mau + '">' + dauCum(p.ma, p.ten, dsCon.length, 'trò', MO_TA_NHOM[p.ma], mau, 'Xem tất cả') + luoi(dsCon) + '</section>';
        }).join('');
      }
      con.className = 'gc-trang gc-trang-con g2-trang g2-con g2-tu-duy';
      /* Giống trang Học tập: banner mới (banner-tu-duy.jpg), nút trở về HTML ở góc trái banner,
         không có thanh menu trang chủ; điện thoại: thanh tab thu thành nút chọn thả xuống */
      con.innerHTML = '<div class="g2-dau-con">'
        + banner('banner-tu-duy.jpg', 2172, 294, 'trai', 120, 'Trò chơi tư duy – Phát triển trí tuệ toàn diện', '')
        + '<a class="g2-lui-bn" href="' + esc(url('')) + '" data-lui aria-label="Về Góc học tập" title="Về Góc học tập">' + MUI_LUI + '<span>Góc học tập</span></a>'
        + '</div><h1 class="gc-an">' + esc(n.ten) + '</h1>'
        + thanhLoc(n, 'Tất cả', ds.length, pn.map(function (p) {
            return { ma: p.ma, ten: p.tenTab || p.ten, so: ds.filter(function (m) { return m.phanNhom === p.ma; }).length };
          }), true)
        + '<div class="g2-rong g2-than" id="g2Than"></div>'
        + chan('footer-tu-duy', 1672, 129);
      ganLoc(n, than);
    }

    function veThuVien(n) {
      var ds = api.trongNhom(n.ma);
      con.className = 'gc-trang gc-trang-con g2-trang g2-con g2-thu-vien';
      con.innerHTML = '<div class="g2-dau-con">' + banner('banner-thu-vien', 1672, 241, 'giua', 150, 'Thư viện sách – Đọc sách mỗi ngày, nuôi dưỡng ước mơ', '')
        + '<a class="g2-lui-bn" href="' + esc(url('')) + '" data-lui aria-label="Về Góc học tập" title="Về Góc học tập">' + MUI_LUI + '<span>Góc học tập</span></a></div>'
        + '<h1 class="gc-an">' + esc(n.ten) + '</h1>'
        + '<div class="g2-tam"><div class="g2-rong">'
        + '<div class="g2-duong-dan"><a class="g2-dd-goc" href="' + esc(url('')) + '" data-lui><i>' + NHA + '</i>Góc ôn tập</a>'
        + '<span class="g2-dd-nay">' + icNhom('thu-vien') + '<b>' + esc(n.ten) + '</b></span><span class="g2-dd-khau">' + esc(n.khau) + '</span></div>'
        + '<div class="g2-luoi-sach-lon">' + ds.map(oSachLon).join('') + '</div>'
        + '</div></div>'
        + chan('footer-thu-vien', 1672, 173);
      ganChung();
    }

    /* Thanh tab lọc (viên thuốc), kèm ô tìm ở trang Trò chơi tư duy */
    function thanhLoc(n, tenTatCa, tong, ds, coTim) {
      function nut(ma, ten, so, bieu) {
        return '<button class="g2-tab" data-loc="' + ma + '" role="tab">' + (TAB_IC[ma] ? '<i class="g2-tab-ic">' + TAB_IC[ma] + '</i>' : bieu) + '<span>' + esc(ten) + '</span><b>' + so + '</b></button>';
      }
      /* g2-loc-nut: nút chọn gọn dùng trên điện thoại (trang Học tập), bấm để thả danh sách tab */
      return '<div class="g2-rong g2-thanh-loc"><button class="g2-loc-nut" type="button" aria-haspopup="true" aria-expanded="false">'
        + '<span class="g2-loc-chon"></span><i class="g2-loc-mui" aria-hidden="true"></i></button><div class="g2-tabs" role="tablist">'
        + nut('tat-ca', tenTatCa, tong, '<i class="g2-tab-sao">' + SAO + '</i>')
        + ds.map(function (p) { return nut(p.ma, p.ten, p.so, '<img src="' + anh('icon-' + (ICON_NHOM[p.ma] || 'kham-pha')) + '" alt="">'); }).join('')
        + '</div>'
        + (coTim ? '<label class="g2-tim">' + KINH + '<input type="search" id="g2Tim" placeholder="Tìm nội dung cụ thể…" autocomplete="off" aria-label="Tìm trò chơi"></label>' : '')
        + '</div>';
    }
    function ganChung() {
      api.ganMo(con);
      con.querySelectorAll('[data-lui]').forEach(function (b) {
        b.onclick = function (e) {
          if (b.tagName === 'A' && e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
          if (e) e.preventDefault();
          api.veLai();
        };
      });
      capTaiKhoan();
    }
    function ganLoc(n, than) {
      var o = con.querySelector('#g2Than'), tim = con.querySelector('#g2Tim');
      var loc = api.locNho[n.ma] || 'tat-ca';
      function ve(cuon) {
        var k = tim ? boDau(tim.value.trim()) : '';
        o.innerHTML = than(loc, k);
        con.querySelectorAll('.g2-tab').forEach(function (b) {
          var chon = !k && b.dataset.loc === loc;
          b.classList.toggle('chon', chon); b.setAttribute('aria-selected', chon ? 'true' : 'false');
        });
        var tabChon = con.querySelector('.g2-tab[data-loc="' + loc + '"]') || con.querySelector('.g2-tab'), nhan = con.querySelector('.g2-loc-chon');
        if (tabChon && nhan) nhan.innerHTML = tabChon.innerHTML;
        api.ganMo(o);
        o.querySelectorAll('[data-loc-den]').forEach(function (b) { b.onclick = function () { chon(b.dataset.locDen, true); }; });
        if (cuon) { var t = con.querySelector('.g2-thanh-loc'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }
      function chon(l, cuon) { loc = l; api.locNho[n.ma] = l; if (tim) tim.value = ''; dongLoc(); ve(cuon); }
      var nutLoc = con.querySelector('.g2-loc-nut');
      if (nutLoc) nutLoc.onclick = function () {
        var t = nutLoc.parentNode, mo = !t.classList.contains('mo');
        t.classList.toggle('mo', mo); nutLoc.setAttribute('aria-expanded', mo ? 'true' : 'false');
      };
      con.querySelectorAll('.g2-tab').forEach(function (b) { b.onclick = function () { chon(b.dataset.loc, false); }; });
      if (tim) tim.addEventListener('input', function () { ve(false); });
      ganChung();
      ve(false);
    }

    function veNhom(n) {
      if (n.ma === 'hoc-tap') veHocTap(n);
      else if (n.ma === 'tu-duy') veTuDuy(n);
      else veThuVien(n);
    }

    /* ---------- Tài khoản học sinh ---------- */
    function docNho() {
      try { var v = JSON.parse(localStorage.getItem(KHOA_NHO_DN) || sessionStorage.getItem(KHOA_NHO_DN) || 'null'); return v && v.sdt && v.pass ? v : null; }
      catch (e) { return null; }
    }
    function ghiNho(sdt, pass, lauDai) {
      var v = JSON.stringify({ sdt: sdt, pass: pass });
      try { sessionStorage.setItem(KHOA_NHO_DN, v); } catch (e) { }
      try { if (lauDai === false) localStorage.removeItem(KHOA_NHO_DN); else localStorage.setItem(KHOA_NHO_DN, v); } catch (e) { }
    }
    function xoaNho() {
      try { localStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
      try { sessionStorage.removeItem(KHOA_NHO_DN); } catch (e) { }
      try { localStorage.removeItem(KHOA_TEN); } catch (e) { }
    }
    function docTen() { try { return JSON.parse(localStorage.getItem(KHOA_TEN) || 'null'); } catch (e) { return null; } }
    function ghiTen(sdt, d) {
      try { localStorage.setItem(KHOA_TEN, JSON.stringify({ sdt: sdt, ten: d.tenHs || '', gt: d.gioiTinh || '', ph: d.tenPh || '', email: d.email || '', han: d.hanDen || '', con: d.conNgay })); } catch (e) { }
    }
    /* Gọi máy chủ, chờ tối đa 25 giây; lỗi mạng báo bằng câu dễ hiểu */
    function goiMay(viec, d) {
      var du = { viec: viec, action: viec }; for (var k in (d || {})) du[k] = d[k];
      var hc = window.AbortController ? new AbortController() : null;
      var hen = hc ? setTimeout(function () { hc.abort(); }, 25000) : 0;
      return fetch(api.MAY_CHU, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(du), signal: hc ? hc.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('Máy chủ đang bận (mã ' + r.status + '), thử lại sau ít phút nhé'); return r.json(); })
        .catch(function (e) {
          if (e && e.name === 'AbortError') throw new Error('Máy chủ phản hồi chậm, bấm thử lại nhé');
          if (e && /fetch|network|load failed/i.test(e.message || '')) throw new Error('Chưa kết nối được mạng, kiểm tra Wi-Fi rồi thử lại nhé');
          throw e;
        })
        .then(function (v) { clearTimeout(hen); return v; }, function (e) { clearTimeout(hen); throw e; });
    }
    /* Số điện thoại: bỏ dấu cách, chấm, gạch; +84 / 84 đầu số đổi về 0 */
    function chuanSdtNhap(v) {
      var s = String(v || '').replace(/[^0-9]/g, '');
      if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2);
      else if (/^840\d{9}$/.test(s)) s = s.slice(2);
      if (/^\d{9}$/.test(s) && s.charAt(0) !== '0') s = '0' + s;
      return s;
    }
    function sdtHopLe(s) { return /^0\d{9}$/.test(s); }
    var hocSinh = null;      // { sdt, ten, gt, ... } khi đã đăng nhập
    var daKiem = '';         // số điện thoại đã hỏi máy chủ trong phiên này

    /* Đọc trạng thái đăng nhập từ bộ nhớ dùng chung rồi vẽ góc tài khoản.
       Gọi lại mỗi khi quay về trang (bé có thể vừa đăng nhập / đăng xuất trong một môn). */
    function capTaiKhoan() {
      var nho = docNho(), ten = docTen();
      if (!nho) hocSinh = null;
      else {
        hocSinh = (ten && ten.sdt === nho.sdt) ? ten : { sdt: nho.sdt, ten: '', gt: '' };
        if (daKiem !== nho.sdt || !hocSinh.ten || hocSinh.email === undefined) {
          daKiem = nho.sdt;
          goiMay('dangNhapHoc', { sdt: nho.sdt, pass: nho.pass, lop: 1, nhe: true }).then(function (d) {
            var n2 = docNho(); if (!n2 || n2.sdt !== nho.sdt) return;
            if (d && d.ok && d.tenHs) {
              ghiTen(nho.sdt, d); hocSinh = docTen();
              /* Hết hạn: nút tài khoản chuyển đỏ, hộp gia hạn một lần mỗi phiên */
              if (d.hetHan) { hocSinh.hetHan = true; if (window.TaiKhoanHS) window.TaiKhoanHS.baoHetHanMotLan(d, nho.sdt); }
              else if (window.TaiKhoanHS) window.TaiKhoanHS.chaoBe(d.tenHs);
              veTaiKhoan();
            }
            /* Passcode không còn đúng (đã đổi, bị khoá): quên thông tin đã nhớ, mở hộp đăng nhập kèm lời báo */
            else if (d && !d.ok && !d.tenHs) {
              xoaNho(); hocSinh = null; veTaiKhoan();
              moDangNhap(false, false, nho.sdt, d.loi || 'Cần đăng nhập lại (passcode đã thay đổi)');
            }
          }).catch(function () { });
        }
      }
      veTaiKhoan();
    }
    function veTaiKhoan() {
      vung.querySelectorAll('[data-tk]').forEach(function (o) {
        /* Đầu trang và góc banner: nút tài khoản chung (TaiKhoanHS.htmlNutTK); menu thu gọn giữ dòng chữ */
        if (!o.classList.contains('g2-tk-menu') && window.TaiKhoanHS && window.TaiKhoanHS.htmlNutTK) {
          var h = hocSinh;
          o.innerHTML = window.TaiKhoanHS.htmlNutTK('', h ? { tenHs: h.ten, gioiTinh: h.gt, hanDen: h.han, conNgay: h.con, hetHan: !!h.hetHan } : null);
          var bn = o.classList.contains('g2-tk-bn');
          o.querySelector('.tkn').onclick = h ? moTaiKhoan : function () { moDangNhap(false, !bn); };
          return;
        }
        if (hocSinh) {
          o.innerHTML = '<button class="g2-be" aria-haspopup="true" title="Tài khoản của bé"><i>' + (hocSinh.gt === 'nu' ? '👧' : '👦') + '</i>'
            + '<span><small>Xin chào</small><b>' + esc(hocSinh.ten ? 'Bé ' + hocSinh.ten : 'Học sinh') + '</b></span></button>';
          o.querySelector('.g2-be').onclick = moTaiKhoan;
        } else {
          if (o.classList.contains('g2-tk-bn')) {
            o.innerHTML = '<button class="g2-dn-bn" aria-label="Đăng nhập học sinh" title="Đăng nhập học sinh"><span aria-hidden="true">🔑</span>Đăng nhập</button>';
            o.querySelector('.g2-dn-bn').onclick = function () { moDangNhap(false, false); };
            return;
          }
          o.innerHTML = o.classList.contains('g2-tk-menu')
            ? '<button class="g2-kham-pha"><i>' + SAO + '</i>Đăng nhập học sinh</button>'
            : '<button class="g2-kham-pha"><i>' + SAO + '</i><span>Đăng nhập</span>' + MUI + '</button>';
          o.querySelector('.g2-kham-pha').onclick = function () { moDangNhap(false, true); };
        }
      });
      henVuaNav();      // nút tài khoản vừa vẽ lại (bề rộng có thể đổi), hoặc trang chủ vừa hiện lại: đo lại thanh menu
    }

    /* Nút chọn tab gọn (điện thoại): đóng khi bấm ra ngoài / Esc */
    function dongLoc() {
      vung.querySelectorAll('.g2-thanh-loc.mo').forEach(function (t) {
        t.classList.remove('mo'); var b = t.querySelector('.g2-loc-nut'); if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
    vung.addEventListener('click', function (e) { if (!e.target.closest('.g2-thanh-loc')) dongLoc(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dongLoc(); });

    /* Menu thu gọn trên điện thoại */
    function dongNhom(tru) {
      vung.querySelectorAll('.g2-nav-nhom.mo').forEach(function (nh) {
        if (nh === tru) return;
        nh.classList.remove('mo');
        var b = nh.querySelector('.g2-nav-mo'); if (b) b.setAttribute('aria-expanded', 'false');
      });
    }
    function dongMenu() {
      dongNhom();
      vung.querySelectorAll('.g2-nav.mo').forEach(function (nav) {
        nav.classList.remove('mo');
        var b = nav.querySelector('.g2-menu-nut'); if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Mở menu'); }
      });
    }
    vung.addEventListener('click', function (e) {
      var nutNhom = e.target.closest('.g2-nav-mo');
      if (nutNhom) {
        var nh = nutNhom.parentNode, moNhom = !nh.classList.contains('mo');
        dongNhom(nh);
        nh.classList.toggle('mo', moNhom); nutNhom.setAttribute('aria-expanded', moNhom ? 'true' : 'false');
        return;
      }
      if (e.target.closest('.g2-nav-bang a')) { dongMenu(); return; }
      if (!e.target.closest('.g2-nav-bang')) dongNhom();
      var b = e.target.closest('.g2-menu-nut');
      if (b) {
        var nav = b.closest('.g2-nav'), mo = !nav.classList.contains('mo');
        nav.classList.toggle('mo', mo);
        b.setAttribute('aria-expanded', mo ? 'true' : 'false'); b.setAttribute('aria-label', mo ? 'Đóng menu' : 'Mở menu');
        return;
      }
      if (e.target.closest('.g2-menu-nen') || e.target.closest('.g2-tk-menu') || e.target.closest('.g2-nav [data-xem]')) dongMenu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dongMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 760) dongMenu(); });

    /* Nút Trang chủ trên thanh menu (23/12/2026): bình thường có hình ngôi nhà + chữ “Trang chủ”. Màn nhỏ quá thì chỉ còn hình
       ngôi nhà (lớp g2-nav-gon, kiểu ở giao-dien-2.css): khi menu nằm một hàng mà hai bên dãy nút còn dư dưới KHE_NAV px
       (dãy nút sát logo và nút kính lúp – thường do bé đã đăng nhập, nút tài khoản rộng), hoặc khi menu nằm hàng riêng mà
       dãy nút tràn. Mỗi lần đều gỡ lớp, đo với chữ đang hiện rồi mới quyết, nên kết quả không phụ thuộc lần đo trước. */
    var KHE_NAV = 32, henNav = 0;
    function vuaNav() {
      henNav = 0;
      var hd = chu.querySelector('header.g2-nav'), ds = hd && hd.querySelector('.g2-nav-ds');
      if (!ds) return;
      hd.classList.remove('g2-nav-gon');
      if (window.innerWidth <= 760) return;                           // điện thoại: bảng menu, luôn đủ chữ
      var nut = [].filter.call(ds.children, function (e) { return e.offsetWidth > 0; });
      if (!nut.length) return;                                        // trang chủ đang ẩn (đang xem Học tập, trò chơi…): lúc hiện lại sẽ đo
      var dau = nut[0].getBoundingClientRect(), cuoi = nut[nut.length - 1].getBoundingClientRect();
      var motHang = dau.top < hd.querySelector('.g2-logo').getBoundingClientRect().bottom - 2;
      if (ds.getBoundingClientRect().width - (cuoi.right - dau.left) < (motHang ? KHE_NAV : -0.5)) hd.classList.add('g2-nav-gon');
    }
    function henVuaNav() { if (!henNav) henNav = requestAnimationFrame(vuaNav); }
    var henYenNav = 0;      // đổi cỡ màn: đo ở khung hình kế tiếp, rồi đo lại một lần khi đã yên
    window.addEventListener('resize', function () { henVuaNav(); clearTimeout(henYenNav); henYenNav = setTimeout(henVuaNav, 180); });
    window.addEventListener('load', henVuaNav);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(henVuaNav);

    /* Hộp thoại dùng chung */
    var hop = document.createElement('div');
    hop.className = 'g2-hop'; hop.hidden = true;
    vung.appendChild(hop);
    /* Biểu mẫu (đăng nhập, đăng ký) KHÔNG đóng khi bấm ra ngoài – tránh mất chữ đã gõ, nhất là khi
       bôi chọn chữ trong ô rồi thả chuột ra ngoài. Chỉ đóng bằng nút ✕ (hoặc Esc khi ô còn trống). */
    var nhanNen = false;
    hop.addEventListener('mousedown', function (e) { nhanNen = e.target === hop; });
    hop.addEventListener('click', function (e) {
      if (e.target.closest('[data-dong]')) { dongHop(); return; }
      if (e.target !== hop || !nhanNen) return;
      if (hop.dataset.giu) {
        var k = hop.querySelector('.g2-hop-khung'); if (!k) return;
        k.classList.remove('rung'); void k.offsetWidth; k.classList.add('rung');
        return;
      }
      dongHop();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || hop.hidden) return;
      if (hop.dataset.giu && [].some.call(hop.querySelectorAll('input[type=tel],input[type=text],input[type=email]'), function (o) { return o.value.trim(); })) return;
      dongHop();
    });
    function dongHop() { hop.hidden = true; hop.innerHTML = ''; }
    function moHop(html, giu) {
      if (giu) hop.dataset.giu = '1'; else delete hop.dataset.giu;
      hop.innerHTML = '<div class="g2-hop-khung" role="dialog" aria-modal="true"><button class="g2-hop-dong" data-dong aria-label="Đóng">✕</button>' + html + '</div>';
      hop.hidden = false;
      var o = hop.querySelector('input'); if (o) setTimeout(function () { o.focus(); }, 60);
    }
    var bao = document.createElement('div'); bao.className = 'g2-bao'; vung.appendChild(bao);
    function baoNhanh(t) { bao.textContent = t; bao.classList.add('hien'); clearTimeout(baoNhanh.h); baoNhanh.h = setTimeout(function () { bao.classList.remove('hien'); }, 2600); }

    /* Hộp đăng nhập / đăng ký dùng chung mọi môn (TaiKhoanHS.moDangNhapHS trong tai-khoan-hs.js, theo mẫu trang chủ).
       roiDiHoc: đăng nhập xong (hoặc bấm "Để sau, vào học thử") thì chuyển sang mục Học tập. */
    function moDangNhap(dangKy, roiDiHoc, sdtSan, loiNhan) {
      if (!window.TaiKhoanHS || !window.TaiKhoanHS.moDangNhapHS) return;
      dongHop();
      window.TaiKhoanHS.moDangNhapHS({
        mayChu: api.MAY_CHU, lop: 1, nhe: true, dangKy: !!dangKy,
        sdtSan: sdtSan, loiNhan: loiNhan,
        hocThu: roiDiHoc ? { chu: 'Để sau, vào học thử', ham: function () { api.di('hoc-tap'); } } : null,
        onThanhCong: function (sdt) { daKiem = sdt; hocSinh = docTen(); veTaiKhoan(); },
        sauChao: function () { if (roiDiHoc) api.di('hoc-tap'); }
      });
    }
    function ngayVN(s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
      return m ? (m[3] + '/' + m[2] + '/' + m[1]) : String(s || '');
    }
    /* Bảng tài khoản chung (TaiKhoanHS.moBangTK), thêm nút "Vào học ngay" */
    function moTaiKhoan() {
      if (!window.TaiKhoanHS || !window.TaiKhoanHS.moBangTK) return;
      var h = hocSinh || {};
      var nho = docNho();
      window.TaiKhoanHS.moBangTK({
        tk: { sdt: h.sdt || (nho && nho.sdt) || '', tenHs: h.ten || '', tenPh: h.ph || '', email: h.email || '', gioiTinh: h.gt || '',
              hanDen: h.han || '', conNgay: h.con, hetHan: !!h.hetHan },
        nutThem: { chu: 'Vào học ngay', ham: function () { api.di('hoc-tap'); } },
        onCapNhat: function () {
          var n = docNho();
          if (!n) return;
          window.TaiKhoanHS.moCapNhatThongTin({
            mayChu: api.MAY_CHU, sdt: n.sdt, pass: n.pass,
            tenPh: h.ph || '', tenHs: h.ten || '', email: h.email,
            onThanhCong: function () { hocSinh = docTen(); veTaiKhoan(); moTaiKhoan(); }
          });
        },
        onDoiPass: function () {
          var n = docNho();
          if (!n) return;
          window.TaiKhoanHS.moDoiPasscode({
            mayChu: api.MAY_CHU, sdt: n.sdt, pass: n.pass, tenHs: h.ten || '',
            onThanhCong: function () { hocSinh = docTen(); daKiem = n.sdt; }
          });
        },
        onDangXuat: function () {
          xoaNho(); hocSinh = null; daKiem = ''; veTaiKhoan(); baoNhanh('Đã đăng xuất. Hẹn gặp lại bé!');
        }
      });
    }
    /* Tab khác vừa đăng nhập / đăng xuất, hoặc bé quay lại tab này */
    window.addEventListener('storage', function (e) { if (!e.key || e.key === KHOA_NHO_DN) capTaiKhoan(); });
    window.addEventListener('pageshow', capTaiKhoan);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) capTaiKhoan(); });

    return { veChu: veChu, veNhom: veNhom, capTaiKhoan: capTaiKhoan };
  };
})();
