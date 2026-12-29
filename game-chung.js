/* =====================================================================
   MÔ-ĐUN GÓC ÔN TẬP DÙNG CHUNG

   Dùng ở hai nơi:
     - mục /game của trang gia phả (giadinh-5su.web.app/game)
     - trang Góc ôn tập (gocontap)

   Ba khối: Học tập, Trò chơi tư duy, Thư viện sách. Mỗi khối có nút
   "Xem thêm" mở trang con liệt kê đủ các mục của khối đó.
   Sửa một chỗ ở đây là cả hai nơi cùng đổi; chạy deploy_firebase.py
   sẽ đẩy lên cả hai trang.

   Thêm trò mới: thêm một mục vào DS_MUC (ghi đúng nhom), đặt tệp trò
   chơi vào Data/, rồi khai báo tệp đó trong GAME_CHUNG của deploy_firebase.py.
   Mục chưa làm xong thì ghi sap: true, thẻ hiện "Sắp ra mắt" và không bấm được.
   Mục tạm ẩn ở một trang thì ghi anTren: '<mã trang>' (trang đó truyền maTrang cho dung()); nhóm hết mục
   thì ẩn theo. Deploy/seo_gochoctap.py đọc cờ này: không dựng trang, không vào sitemap, ô tìm kiếm, llms.txt,
   địa chỉ cũ chuyển hướng tạm về trang chủ. Xoá cờ là mọi thứ có lại.
   ===================================================================== */
(function () {
  'use strict';

  /* Số phiên bản gắn sau đường dẫn trò chơi, để trình duyệt coi là địa
     chỉ mới và tải lại. Sửa bất kỳ trò chơi nào thì tăng số này lên một. */
  var BAN_GAME = 327;

  /* Danh sách phân môn cho Học tập */
  var PHAN_MON_HOCTAP = [
    { ma: 'toan', ten: 'Toán học (Lớp 1 – 5)', tenTab: 'Toán học', bieu: '📐' },
    { ma: 'tieng-viet', ten: 'Tiếng Việt (Lớp 1 – 5)', tenTab: 'Tiếng Việt', bieu: '📖' },
    { ma: 'tieng-anh', ten: 'Tiếng Anh (Lớp 1 – 5)', tenTab: 'Tiếng Anh', bieu: '🔤' },
    { ma: 'tieng-anh-nghe', ten: 'Tiếng Anh (Luyện nghe)', tenTab: 'Luyện nghe', bieu: '🎧' },
    { ma: 'tieng-anh-giao-tiep', ten: 'Tiếng Anh (Giao tiếp)', tenTab: 'Giao tiếp', bieu: '💬' }
  ];

  /* Danh sách 6 phân nhóm chuyên sâu cho Trò chơi tư duy */
  var PHAN_NHOM_TUDUY = [
    { ma: 'khong-gian', ten: 'Không gian & Hình học', tenTab: 'Không gian', bieu: '📐' },
    { ma: 'quan-sat', ten: 'Quan sát & Tập trung', tenTab: 'Quan sát', bieu: '👁️' },
    { ma: 'tri-nho', ten: 'Rèn luyện Trí nhớ', tenTab: 'Trí nhớ', bieu: '🧠' },
    { ma: 'logic', ten: 'Logic & Quy hoạch bước đi', tenTab: 'Logic', bieu: '♟️' },
    { ma: 'toan-hoc', ten: 'Toán học & Suy luận', tenTab: 'Toán học', bieu: '🔢' },
    { ma: 'ngon-ngu', ten: 'Ngôn ngữ & Từ vựng', tenTab: 'Từ vựng', bieu: '🔤' }
  ];

  var DS_NHOM = [
    {
      ma: 'hoc-tap', ten: 'Học tập', khau: 'Kiến thức hôm nay – Tương lai ngày mai',
      mau: 'xanh', bieu: '🎓', kieu: 'the'
    },
    {
      ma: 'tu-duy', ten: 'Trò chơi tư duy', khau: 'Rèn luyện trí não – Phát triển toàn diện',
      mau: 'cam', bieu: '🧠', kieu: 'the'
    },
    {
      ma: 'thu-vien', ten: 'Thư viện sách', khau: 'Đọc sách mỗi ngày – Nuôi dưỡng ước mơ',
      mau: 'la', bieu: '📖', kieu: 'sach'
    }
  ];

  /* Các mục. ma: tên ngắn dùng trên đường dẫn (#toan-lop-1), không dấu, không cách.
     duong: tệp trò chơi; mục sap: true thì chưa có tệp. */
  var DS_MUC = [
    {
      nhom: 'hoc-tap', mon: 'toan', ma: 'toan-lop-1', duong: '/toan-lop-1.html',
      ten: 'Học Toán lớp 1',
      moTa: 'Đếm, so sánh, cộng trừ, hình khối, đo độ dài và xem giờ. Theo sách giáo khoa mới.',
      nhan: 'Học mà chơi · 10 chủ đề', n1: '#43c46b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="48" text-anchor="middle" fill="#ffe15a" font-family="Playfair Display, serif" font-weight="700" font-size="20">1+2=3</text>'
        + '<g fill="#3d8bff"><rect x="24" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="50" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="76" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="24" y="80" width="20" height="16" rx="5"/>'
        + '<rect x="50" y="80" width="20" height="16" rx="5"/></g>'
        + '<rect x="76" y="80" width="20" height="16" rx="5" fill="#ffe15a"/></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'toan', ma: 'toan-lop-2', duong: '/toan-lop-2.html',
      ten: 'Học Toán lớp 2',
      moTa: 'Phép cộng trừ có nhớ, bảng nhân chia 2 và 5, khối trụ khối cầu, đo lường và thời gian. 14 chủ đề 75 bài theo SGK mới.',
      nhan: 'Học mà chơi · 14 chủ đề', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="48" text-anchor="middle" fill="#ffe15a" font-family="Playfair Display, serif" font-weight="700" font-size="20">8+5=13</text>'
        + '<g fill="#3d8bff"><rect x="24" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="50" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="76" y="60" width="20" height="16" rx="5"/>'
        + '<rect x="24" y="80" width="20" height="16" rx="5"/>'
        + '<rect x="50" y="80" width="20" height="16" rx="5"/></g>'
        + '<rect x="76" y="80" width="20" height="16" rx="5" fill="#ffe15a"/></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'toan', ma: 'toan-lop-3', duong: '/toan-lop-3.html',
      ten: 'Học Toán lớp 3',
      moTa: 'Bảng nhân chia 6 đến 9, số đến 100 000, chu vi diện tích, tiền Việt Nam, chữ số La Mã. 16 chủ đề 81 bài theo SGK mới.',
      nhan: 'Học mà chơi · 16 chủ đề', n1: '#ff5e73', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#ff8da1" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffe15a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16">TOÁN 3</text>'
        + '<circle cx="36" cy="74" r="11" fill="#43c46b"/>'
        + '<text x="36" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">×</text>'
        + '<circle cx="60" cy="74" r="11" fill="#ffb02e"/>'
        + '<text x="60" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">÷</text>'
        + '<circle cx="84" cy="74" r="11" fill="#00bbf9"/>'
        + '<text x="84" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">S</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'toan', ma: 'toan-lop-4', duong: '/toan-lop-4.html',
      ten: 'Học Toán lớp 4',
      moTa: 'Số có nhiều chữ số, phân số, hình bình hành, hình thoi, góc nhọn, góc tù, biểu đồ cột. 13 chủ đề 73 bài theo SGK mới.',
      nhan: 'Học mà chơi · 13 chủ đề', n1: '#ffb02e', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#ffd87a" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffe15a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16">TOÁN 4</text>'
        + '<circle cx="36" cy="74" r="11" fill="#4a9bff"/>'
        + '<text x="36" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle">½</text>'
        + '<circle cx="60" cy="74" r="11" fill="#43c46b"/>'
        + '<text x="60" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">∠</text>'
        + '<circle cx="84" cy="74" r="11" fill="#e71d36"/>'
        + '<text x="84" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle">m²</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'toan', ma: 'toan-lop-5', duong: '/toan-lop-5.html',
      ten: 'Học Toán lớp 5',
      moTa: 'Số thập phân, tỉ số phần trăm, hình hộp chữ nhật, hình lập phương, toán chuyển động đều v-s-t. 12 chủ đề 75 bài theo SGK mới.',
      nhan: 'Học mà chơi · 12 chủ đề', n1: '#9b5de5', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#c77dff" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffe15a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16">TOÁN 5</text>'
        + '<circle cx="36" cy="74" r="11" fill="#ff5e73"/>'
        + '<text x="36" y="79" fill="#fff" font-family="sans-serif" font-weight="800" font-size="11" text-anchor="middle">0.5</text>'
        + '<circle cx="60" cy="74" r="11" fill="#00f5d4"/>'
        + '<text x="60" y="79" fill="#102a5e" font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle">%</text>'
        + '<circle cx="84" cy="74" r="11" fill="#fee440"/>'
        + '<text x="84" y="79" fill="#102a5e" font-family="sans-serif" font-weight="800" font-size="12" text-anchor="middle">km</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-viet', ma: 'tieng-viet-lop-1', duong: '/tieng-viet-lop-1.html', moTrucTiep: '/tieng-viet-lop-1',
      ten: 'Học Tiếng Việt lớp 1',
      moTa: 'Âm vần, tập đọc, đọc hiểu, chính tả & luyện nói theo SGK Tiếng Việt 1 Kết nối tri thức.',
      nhan: 'Kết nối tri thức · Tập 1 & 2', n1: '#e11d48', n2: '#10326b',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="18" width="92" height="84" rx="14" fill="#fff1f2" stroke="#e11d48" stroke-width="3"/><text x="60" y="54" text-anchor="middle" fill="#e11d48" font-family="Baloo 2,sans-serif" font-weight="800" font-size="22">A a · B b</text><text x="60" y="82" text-anchor="middle" fill="#10326b" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="14">TIẾNG VIỆT 1</text></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-viet', ma: 'tieng-viet-lop-2', duong: '/tieng-viet-lop-2.html', moTrucTiep: '/tieng-viet-lop-2',
      ten: 'Học Tiếng Việt lớp 2',
      moTa: 'Bài đọc, nghe viết chính tả, luyện từ – câu và viết đoạn văn theo SGK Tiếng Việt 2 Kết nối tri thức.',
      nhan: 'Kết nối tri thức · Tập 1 & 2', n1: '#10b981', n2: '#10326b',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="18" width="92" height="84" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="3"/><text x="60" y="54" text-anchor="middle" fill="#059669" font-family="Baloo 2,sans-serif" font-weight="800" font-size="22">Đọc &amp; Viết</text><text x="60" y="82" text-anchor="middle" fill="#10326b" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="14">TIẾNG VIỆT 2</text></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-viet', ma: 'tieng-viet-lop-3', duong: '/tieng-viet-lop-3.html', moTrucTiep: '/tieng-viet-lop-3',
      ten: 'Học Tiếng Việt lớp 3',
      moTa: 'Đọc hiểu, biện pháp so sánh, các kiểu câu và viết đoạn văn theo SGK Tiếng Việt 3 Kết nối tri thức.',
      nhan: 'Kết nối tri thức · Tập 1 & 2', n1: '#f59e0b', n2: '#10326b',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="18" width="92" height="84" rx="14" fill="#fffbeb" stroke="#f59e0b" stroke-width="3"/><text x="60" y="54" text-anchor="middle" fill="#d97706" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20">Từ &amp; Câu</text><text x="60" y="82" text-anchor="middle" fill="#10326b" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="14">TIẾNG VIỆT 3</text></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-viet', ma: 'tieng-viet-lop-4', duong: '/tieng-viet-lop-4.html', moTrucTiep: '/tieng-viet-lop-4',
      ten: 'Học Tiếng Việt lớp 4',
      moTa: 'Danh từ, động từ, tính từ, nhân hoá, trạng ngữ và tập làm văn theo SGK Tiếng Việt 4 Kết nối tri thức.',
      nhan: 'Kết nối tri thức · Tập 1 & 2', n1: '#8b5cf6', n2: '#10326b',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="18" width="92" height="84" rx="14" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="3"/><text x="60" y="54" text-anchor="middle" fill="#7c3aed" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20">Tập làm văn</text><text x="60" y="82" text-anchor="middle" fill="#10326b" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="14">TIẾNG VIỆT 4</text></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-viet', ma: 'tieng-viet-lop-5', duong: '/tieng-viet-lop-5.html', moTrucTiep: '/tieng-viet-lop-5',
      ten: 'Học Tiếng Việt lớp 5',
      moTa: 'Câu ghép, liên kết câu, điệp từ điệp ngữ và bài văn tả người, phong cảnh SGK Kết nối tri thức.',
      nhan: 'Kết nối tri thức · Tập 1 & 2', n1: '#2563eb', n2: '#10326b',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="18" width="92" height="84" rx="14" fill="#eff6ff" stroke="#2563eb" stroke-width="3"/><text x="60" y="54" text-anchor="middle" fill="#1d4ed8" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20">Văn tiểu học</text><text x="60" y="82" text-anchor="middle" fill="#10326b" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="14">TIẾNG VIỆT 5</text></svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh', ma: 'tieng-anh-lop-1', duong: '/tieng-anh-lop-1.html',
      ten: 'Học Tiếng Anh lớp 1',
      moTa: '16 Unit theo sách Global Success: xem video từng bài, luyện nghe, làm bài tập SGK và chấm sao.',
      nhan: 'Global Success · 16 Unit', n1: '#1e6bff', n2: '#ffd84d',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#38bdf8" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">ENGLISH 1</text>'
        + '<circle cx="40" cy="74" r="14" fill="#1e6bff"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">⭐</text>'
        + '<circle cx="78" cy="74" r="14" fill="#ffd84d"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">GS</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh', ma: 'tieng-anh-lop-2', duong: '/tieng-anh-lop-2.html',
      ten: 'Học Tiếng Anh lớp 2',
      moTa: '16 Unit & 4 Review theo sách Global Success: xem video từng bài, luyện nghe, làm bài tập SGK và chấm sao.',
      nhan: 'Global Success · 16 Unit', n1: '#7c3aed', n2: '#ffd84d',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#a78bfa" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">ENGLISH 2</text>'
        + '<circle cx="40" cy="74" r="14" fill="#7c3aed"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">✌️</text>'
        + '<circle cx="78" cy="74" r="14" fill="#ffd84d"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">GS</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh', ma: 'tieng-anh-lop-3', duong: '/tieng-anh-lop-3.html',
      ten: 'Học Tiếng Anh lớp 3',
      moTa: 'Starter, 20 Unit & 4 Review theo sách Global Success: xem video từng bài, luyện từ vựng, mẫu câu, làm bài tập SGK và chấm sao.',
      nhan: 'Global Success · 20 Unit', n1: '#0ea5e9', n2: '#ffd84d',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#38bdf8" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">ENGLISH 3</text>'
        + '<circle cx="40" cy="74" r="14" fill="#0ea5e9"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">🦁</text>'
        + '<circle cx="78" cy="74" r="14" fill="#ffd84d"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">GS</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh', ma: 'tieng-anh-lop-4', duong: '/tieng-anh-lop-4.html',
      ten: 'Học Tiếng Anh lớp 4',
      moTa: 'Starter, 20 Unit & 4 Review theo sách Global Success: xem video từng bài, luyện từ vựng, mẫu câu, làm bài tập SGK và chấm sao.',
      nhan: 'Global Success · 20 Unit', n1: '#10b981', n2: '#ffd84d',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#34d399" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">ENGLISH 4</text>'
        + '<circle cx="40" cy="74" r="14" fill="#10b981"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">🌏</text>'
        + '<circle cx="78" cy="74" r="14" fill="#ffd84d"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">GS</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh', ma: 'tieng-anh-lop-5', duong: '/tieng-anh-lop-5.html',
      ten: 'Học Tiếng Anh lớp 5',
      moTa: 'Starter, 20 Unit & 4 Review theo sách Global Success: xem video từng bài, luyện từ vựng, mẫu câu, làm bài tập SGK và chấm sao.',
      nhan: 'Global Success · 20 Unit', n1: '#f97316', n2: '#ffd84d',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#fb923c" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">ENGLISH 5</text>'
        + '<circle cx="40" cy="74" r="14" fill="#f97316"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">🚀</text>'
        + '<circle cx="78" cy="74" r="14" fill="#ffd84d"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-weight="800" font-size="13" text-anchor="middle">GS</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh-nghe', ma: 'tieng-anh-nghe', duong: '/tieng-anh-nghe.html',
      ten: 'Luyện nghe Tiếng Anh',
      moTa: '21 bộ giáo trình, truyện đọc phân cấp & hội thoại tiếng Anh chuẩn quốc tế. Hơn 2.700 bài nghe chất lượng cao cho thiếu nhi.',
      nhan: 'Luyện nghe · 21 chủ đề', n1: '#ff007f', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#ff4d94" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#102a5e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffe15a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="15">ENGLISH</text>'
        + '<circle cx="40" cy="74" r="14" fill="#ff007f"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">🎧</text>'
        + '<circle cx="78" cy="74" r="14" fill="#00f5d4"/>'
        + '<text x="78" y="80" fill="#102a5e" font-family="sans-serif" font-size="14" text-anchor="middle">🎵</text>'
        + '</svg>'
    },
    {
      nhom: 'hoc-tap', mon: 'tieng-anh-nghe', ma: 'tieng-anh-pre-a1', duong: '/tieng-anh-pre-a1.html',
      ten: 'Tiếng Anh PRE A1',
      moTa: 'Chương trình luyện nghe Tiếng Anh PRE A1: 12 tháng (Tháng 1 – 12), gần 2.900 bài nghe, truyện đọc phân cấp & video trực quan sinh động.',
      nhan: 'PRE A1 · 12 tháng · 2.896 bài', n1: '#0284c7', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="14" y="20" width="92" height="80" rx="12" fill="#0f2e72" stroke="#38bdf8" stroke-width="3"/>'
        + '<rect x="22" y="28" width="76" height="26" rx="7" fill="#0c4a6e"/>'
        + '<text x="60" y="47" text-anchor="middle" fill="#ffd84d" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">PRE A1</text>'
        + '<circle cx="40" cy="74" r="14" fill="#38bdf8"/>'
        + '<text x="40" y="80" fill="#fff" font-family="sans-serif" font-size="14" text-anchor="middle">🌟</text>'
        + '<circle cx="78" cy="74" r="14" fill="#facc15"/>'
        + '<text x="78" y="80" fill="#041c66" font-family="sans-serif" font-size="14" text-anchor="middle">🎧</text>'
        + '</svg>'
    },
    {
      /* Luyện giao tiếp (14/11/2026): dữ liệu trong shared/giao-tiep-tieng-anh.json, sinh từ 4 file Excel
         bằng cong-cu/nhap_giao_tiep.py. nut: chữ trên nút thẻ (mặc định "Chơi ngay"). */
      nhom: 'hoc-tap', mon: 'tieng-anh-giao-tiep', ma: 'luyen-giao-tiep-tieng-anh', duong: '/luyen-giao-tiep-tieng-anh.html',
      ten: 'Luyện giao tiếp tiếng Anh',
      moTa: 'Luyện phản xạ tiếng Anh qua 1.000 bài tập và tình huống thực tế.',
      nhan: '4 lộ trình · 30 chủ đề · 1.000 bài tập', nut: 'Bắt đầu học', n1: '#f97316', n2: '#1a3f9e',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="10" y="22" width="66" height="46" rx="14" fill="#2563eb"/>'
        + '<path d="M24 66 20 82l18-14z" fill="#2563eb"/>'
        + '<text x="43" y="52" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="20">Hi!</text>'
        + '<rect x="46" y="52" width="64" height="42" rx="14" fill="#f97316"/>'
        + '<path d="M96 92l6 14-18-12z" fill="#f97316"/>'
        + '<text x="78" y="80" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="17">Hello</text>'
        + '</svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'tangram', duong: '/tangram.html',
      ten: 'Xếp hình Tangram',
      moTa: 'Kéo, xoay 45°, lật 7 mảnh Tangram chuẩn ghép kín 11 hình cổ điển: nhà, mèo, cá, thiên nga, thuyền, tên lửa, vũ công…',
      nhan: 'Ghép hình · 11 mẫu · hít chỗ', n1: '#ff4d61', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 18) scale(0.84)">'
        + '<polygon points="10,10 90,10 50,50" fill="#ff4d61"/>'
        + '<polygon points="10,10 50,50 10,90" fill="#ff8a34"/>'
        + '<polygon points="50,50 90,50 70,70" fill="#ffe15a"/>'
        + '<polygon points="70,70 90,50 90,90 70,90" fill="#a769ff"/>'
        + '<polygon points="50,50 70,70 50,90" fill="#14cba8"/>'
        + '<polygon points="10,90 50,90 30,70" fill="#2fb45a"/>'
        + '<polygon points="70,90 90,90 50,90" fill="#3d8bff"/>'
        + '</g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'xep-bi', duong: '/xep-bi.html',
      ten: 'Xếp bi trí tuệ',
      moTa: 'Kéo, xoay, lật 12 mảnh bi nhiều màu lấp kín bàn 5×11: 50 màn Dễ – Trung bình – Khó, có gợi ý và bấm giờ.',
      nhan: 'Xếp hình · 50 màn · gợi ý', n1: '#ff8a1f', n2: '#1d4ed8',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="8" y="26" width="104" height="68" rx="18" fill="#1d4ed8" stroke="#93c5fd" stroke-width="3"/>'
        + '<g stroke="rgba(0,0,0,.25)" stroke-width="7" stroke-linecap="round"><path d="M24 44h20M24 44v32" stroke="#b45309"/><path d="M60 44v16h16" stroke="#c2410c"/><path d="M76 76h20M96 44v32" stroke="#6d28d9"/></g>'
        + '<g><circle cx="24" cy="44" r="9" fill="#a0602e"/><circle cx="44" cy="44" r="9" fill="#a0602e"/><circle cx="24" cy="60" r="9" fill="#a0602e"/><circle cx="24" cy="76" r="9" fill="#a0602e"/>'
        + '<circle cx="60" cy="44" r="9" fill="#ff8a1f"/><circle cx="60" cy="60" r="9" fill="#ff8a1f"/><circle cx="76" cy="60" r="9" fill="#ff8a1f"/>'
        + '<circle cx="44" cy="76" r="9" fill="#ffd21f"/><circle cx="60" cy="76" r="9" fill="#ffd21f"/>'
        + '<circle cx="96" cy="44" r="9" fill="#8b3dff"/><circle cx="96" cy="60" r="9" fill="#8b3dff"/><circle cx="96" cy="76" r="9" fill="#8b3dff"/><circle cx="76" cy="76" r="9" fill="#8b3dff"/>'
        + '<circle cx="44" cy="60" r="9" fill="#0b1d55"/><circle cx="76" cy="44" r="9" fill="#0b1d55"/></g>'
        + '<g fill="#fff" opacity=".7"><circle cx="21" cy="41" r="2.5"/><circle cx="41" cy="41" r="2.5"/><circle cx="57" cy="41" r="2.5"/><circle cx="93" cy="41" r="2.5"/><circle cx="57" cy="57" r="2.5"/><circle cx="73" cy="57" r="2.5"/><circle cx="41" cy="73" r="2.5"/><circle cx="57" cy="73" r="2.5"/><circle cx="73" cy="73" r="2.5"/><circle cx="93" cy="57" r="2.5"/><circle cx="93" cy="73" r="2.5"/><circle cx="21" cy="57" r="2.5"/><circle cx="21" cy="73" r="2.5"/></g>'
        + '</svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 've-mot-net', duong: '/ve-mot-net.html',
      ten: 'Vẽ hình một nét',
      moTa: 'Nối tất cả các điểm để hoàn thiện hình mẫu chỉ bằng một nét vẽ duy nhất mà không nhấc tay hay đi lặp lại.',
      nhan: 'Hình học · 45 màn', n1: '#2fb45a', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(22, 22)">'
        + '<polygon points="38,8 68,68 8,68" fill="none" stroke="#ffd600" stroke-width="5" stroke-linejoin="round"/>'
        + '<line x1="38" y1="8" x2="38" y2="68" stroke="#00e5ff" stroke-width="4"/>'
        + '<circle cx="38" cy="8" r="6" fill="#00e5ff" stroke="#fff" stroke-width="2"/>'
        + '<circle cx="68" cy="68" r="6" fill="#ffd600" stroke="#fff" stroke-width="2"/>'
        + '<circle cx="8" cy="68" r="6" fill="#ffd600" stroke="#fff" stroke-width="2"/>'
        + '<circle cx="38" cy="68" r="5" fill="#ffd600"/>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'me-cung', duong: '/me-cung.html',
      ten: 'Mê cung kỳ thú',
      moTa: 'Tìm đường đi ngắn nhất từ điểm xuất phát đến đích trước khi hết giờ. Rèn khả năng định hướng và nhìn tổng quan.',
      nhan: 'Định hướng · 3 mức độ', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 18)" stroke="#3d8bff" stroke-width="6" stroke-linecap="round">'
        + '<path d="M12 12 H72 V72 H12 Z" fill="none" opacity=".3"/>'
        + '<path d="M26 12 V46 H46 V26 H60" fill="none"/>'
        + '<path d="M46 60 H26 V72" fill="none"/>'
        + '<path d="M60 46 V72" fill="none"/>'
        + '<circle cx="16" cy="16" r="6" fill="#00e5ff" stroke="none"/>'
        + '<circle cx="68" cy="68" r="6" fill="#ffd600" stroke="none"/>'
        + '</g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'tetris', duong: '/xep-gach.html',
      ten: 'Xếp gạch cổ điển',
      moTa: 'Xếp gạch chuẩn: xoay có đá tường, túi 7 khối, bóng mờ, giữ khối, thả tức thì. Ăn 4 hàng một lúc ghi điểm lớn!',
      nhan: 'Xếp gạch · lên cấp · kỷ lục', n1: '#6366f1', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="26" y="26" width="20" height="20" rx="4" fill="#ef4444"/><rect x="48" y="26" width="20" height="20" rx="4" fill="#ef4444"/><rect x="48" y="48" width="20" height="20" rx="4" fill="#ef4444"/><rect x="70" y="48" width="20" height="20" rx="4" fill="#ef4444"/><rect x="26" y="72" width="20" height="20" rx="4" fill="#3b82f6"/><rect x="48" y="72" width="20" height="20" rx="4" fill="#eab308"/><rect x="70" y="72" width="20" height="20" rx="4" fill="#10b981"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'hexa-puzzle', duong: '/ghep-luc-giac.html',
      ten: 'Lắp ghép mảnh lục giác',
      moTa: 'Kéo thả các mảnh lục giác nhiều màu sắc để khảm kín các ô trên bàn chơi.',
      nhan: 'Lục giác · 30 màn', n1: '#8b5cf6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><polygon points="60,26 80,38 80,62 60,74 40,62 40,38" fill="#8b5cf6" stroke="#c4b5fd" stroke-width="2"/><polygon points="82,64 102,76 102,100 82,112 62,100 62,76" fill="#06b6d4" stroke="#a5f3fc" stroke-width="2" transform="scale(0.7) translate(30,10)"/><polygon points="38,64 58,76 58,100 38,112 18,100 18,76" fill="#f59e0b" stroke="#fde68a" stroke-width="2" transform="scale(0.7) translate(-10,10)"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'pipe-plumber', duong: '/xoay-ong-nuoc.html',
      ten: 'Xoay ống dẫn nước',
      moTa: 'Xoay các đoạn ống để nước từ van nguồn chảy tới bể tua-bin, không để rò rỉ. 40 màn từ 5×5 đến 8×8.',
      nhan: 'Xoay ống · 40 màn', n1: '#06b6d4', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M 28 60 L 52 60 A 16 16 0 0 1 68 76 L 68 92" fill="none" stroke="#06b6d4" stroke-width="14" stroke-linecap="round"/><path d="M 68 28 L 68 44 A 16 16 0 0 1 84 60 L 92 60" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/><circle cx="68" cy="60" r="7" fill="#ffe15a"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'dem-hinh', duong: '/dem-hinh.html',
      ten: 'Đếm hình',
      moTa: 'Đếm đoạn thẳng, tam giác, hình vuông, hình chữ nhật và khối lập phương xếp chồng; xem lời giải tô từng hình.',
      nhan: 'Đếm hình · 3 cấp · 10 câu', n1: '#f472b6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M60 26 L48 92 H72 Z" fill="#f472b6" opacity=".9"/><path d="M60 26 L26 92 H94 Z M60 26 L48 92 M60 26 L72 92 M38.4 68 H81.6" fill="none" stroke="#fde68a" stroke-width="3.5" stroke-linejoin="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'xoay-hinh-doi-xung', duong: '/xoay-hinh-doi-xung.html',
      ten: 'Xoay hình & đối xứng',
      moTa: 'Tìm hình sau khi xoay, soi hình qua gương và tô ô vuông cho đối xứng qua trục; 4 dạng bài, 3 cấp độ.',
      nhan: 'Xoay · lật · 4 dạng', n1: '#22d3ee', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M60 22 V84" stroke="#f87171" stroke-width="2.5" stroke-dasharray="5 4"/><g fill="#22d3ee" stroke="#0e7490" stroke-width="1.5"><rect x="30" y="30" width="14" height="14" rx="2"/><rect x="30" y="44" width="14" height="14" rx="2"/><rect x="30" y="58" width="14" height="14" rx="2"/><rect x="44" y="58" width="14" height="14" rx="2"/></g><g fill="#fbbf24" stroke="#b45309" stroke-width="1.5"><rect x="76" y="30" width="14" height="14" rx="2"/><rect x="76" y="44" width="14" height="14" rx="2"/><rect x="76" y="58" width="14" height="14" rx="2"/><rect x="62" y="58" width="14" height="14" rx="2"/></g><path d="M36 86 a24 11 0 0 0 48 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="m77 79 7 7-9 3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'gap-giay-duc-lo', duong: '/gap-giay-duc-lo.html',
      ten: 'Gấp giấy đục lỗ',
      moTa: 'Xem tờ giấy được gấp rồi đục lỗ, đoán vị trí các lỗ khi mở ra; có hình mở từng nếp để đối chiếu, 3 cấp, 8 câu mỗi lượt.',
      nhan: 'Không gian · 3 cấp', n1: '#38bdf8', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="24" y="28" width="68" height="68" rx="3" fill="#f8fafc" stroke="#38bdf8" stroke-width="2"/><path d="M58 28v68" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="5 4"/><g fill="#0f2e72"><circle cx="42" cy="48" r="6"/><circle cx="74" cy="48" r="6"/><circle cx="42" cy="76" r="6"/><circle cx="74" cy="76" r="6"/></g><path d="M70 24q18-12 26 6" fill="none" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/><path d="M98 32l-9 0 6-7z" fill="#f59e0b"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'gap-hop-lap-phuong', duong: '/gap-hop-lap-phuong.html',
      ten: 'Gấp hộp lập phương',
      moTa: 'Nhìn hình trải phẳng, đoán xem có gấp được thành hộp lập phương không, mặt nào nằm đối diện mặt nào và khối nào đúng là hộp gấp ra.',
      nhan: 'Hình trải · 3 cấp · 8 câu/lượt', n1: '#f59e0b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g stroke="#fff" stroke-width="2" stroke-linejoin="round"><rect x="40" y="24" width="18" height="18" fill="#f59e0b"/><rect x="22" y="42" width="18" height="18" fill="#8b5cf6"/><rect x="40" y="42" width="18" height="18" fill="#22c55e"/><rect x="58" y="42" width="18" height="18" fill="#38bdf8"/><rect x="40" y="60" width="18" height="18" fill="#f472b6"/><rect x="40" y="78" width="18" height="18" fill="#facc15"/><path d="M88 64l15 8-15 8-15-8z" fill="#f59e0b"/><path d="M73 72l15 8v18l-15-8z" fill="#8b5cf6"/><path d="M103 72l-15 8v18l15-8z" fill="#22c55e"/></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'khong-gian', ma: 'xep-hinh-truot', duong: '/xep-hinh-truot.html',
      ten: 'Xếp hình trượt',
      moTa: 'Trượt các ô số hoặc mảnh tranh vào chỗ trống để xếp lại đúng thứ tự, từ bảng 3×3 đến 5×5; bí thì bấm gợi ý bước đi tiếp theo.',
      nhan: 'Ô số · Tranh · 3×3 đến 5×5', n1: '#38bdf8', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="75" y="75" width="22" height="22" rx="5" fill="none" stroke="#7aa6f0" stroke-width="2" stroke-dasharray="4 3"/><rect x="25" y="25" width="22" height="22" rx="5" fill="#38bdf8"/><text x="36.0" y="41" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">1</text><rect x="50" y="25" width="22" height="22" rx="5" fill="#38bdf8"/><text x="61.0" y="41" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">2</text><rect x="75" y="25" width="22" height="22" rx="5" fill="#38bdf8"/><text x="86.0" y="41" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">3</text><rect x="25" y="50" width="22" height="22" rx="5" fill="#38bdf8"/><text x="36.0" y="66" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">4</text><rect x="50" y="50" width="22" height="22" rx="5" fill="#38bdf8"/><text x="61.0" y="66" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">5</text><rect x="75" y="50" width="22" height="22" rx="5" fill="#38bdf8"/><text x="86.0" y="66" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">6</text><rect x="25" y="75" width="22" height="22" rx="5" fill="#38bdf8"/><text x="36.0" y="91" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">7</text><rect x="57" y="75" width="22" height="22" rx="5" fill="#f59e0b"/><text x="68.0" y="91" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="14" fill="#fff">8</text><path d="M70 104h14" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/><path d="M80 99l6 5-6 5" fill="none" stroke="#fde68a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'tim-diem-khac', duong: '/tim-diem-khac.html',
      ten: 'Tìm điểm khác biệt',
      moTa: 'So sánh hai bức tranh và tìm 5 điểm khác nhau. Rèn luyện sự tinh mắt và tập trung.',
      nhan: 'Quan sát · 4 cấp độ', n1: '#2fb45a', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(14, 14)">'
        + '<circle cx="36" cy="36" r="24" fill="none" stroke="#ffe15a" stroke-width="5"/>'
        + '<circle cx="36" cy="36" r="19" fill="#14408f" stroke="#7aa6f0" stroke-width="1.5"/>'
        + '<line x1="53" y1="53" x2="72" y2="72" stroke="#f6b512" stroke-width="6" stroke-linecap="round"/>'
        + '<circle cx="32" cy="32" r="7" fill="#3d8bff" opacity=".6"/>'
        + '<circle cx="40" cy="39" r="4.5" fill="#ff4d61"/>'
        + '</g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'hidden-objects', duong: '/tim-do-vat.html',
      ten: 'Tìm đồ vật ẩn giấu',
      moTa: 'Tìm đồ vật lẫn trong 12 cảnh 3D bày kín đồ, từ phòng ngủ tới trạm vũ trụ: theo hình, tên, bóng, câu đố, tiếng Anh và đèn pin. Mỗi lần chơi đồ vật bày khác đi.',
      nhan: 'Tìm đồ · 12 cảnh · 72 màn', n1: '#f59e0b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="52" cy="52" r="24" fill="none" stroke="#f59e0b" stroke-width="6"/><line x1="70" y1="70" x2="94" y2="94" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/><polygon points="52,38 56,48 66,48 58,54 61,64 52,58 43,64 46,54 38,48 48,48" fill="#ffe15a"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'odd-one-out', duong: '/tim-hinh-khac.html',
      ten: 'Tìm hình khác biệt',
      moTa: 'Tìm thật nhanh ô duy nhất khác biệt: lưới lớn dần 2×2 → 8×8, khác biệt tinh tế dần về màu, góc xoay, chi tiết, hình lật.',
      nhan: 'Tinh mắt · vô tận · kỷ lục', n1: '#ec4899', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="40" cy="40" r="14" fill="#38bdf8"/><circle cx="80" cy="40" r="14" fill="#38bdf8"/><circle cx="40" cy="80" r="14" fill="#38bdf8"/><polygon points="80,66 94,94 66,94" fill="#ec4899"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'shadow-matching', duong: '/ghep-bong.html',
      ten: 'Ghép bóng tương ứng',
      moTa: 'Quan sát đường nét đặc trưng để ghép đúng đồ vật với bóng đen tương ứng.',
      nhan: 'Ghép bóng · 30 màn', n1: '#10b981', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M 38 40 L 46 64 L 30 64 Z M 46 52 L 54 72 L 38 72 Z" fill="#10b981"/><path d="M 80 40 L 88 64 L 72 64 Z M 88 52 L 96 72 L 80 72 Z" fill="#0a192f" stroke="#475569" stroke-width="2"/><path d="M 48 84 C 60 76, 68 92, 80 84" fill="none" stroke="#ffe15a" stroke-width="3" stroke-dasharray="4 3"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'quick-count', duong: '/dem-nhanh.html',
      ten: 'Đếm nhanh số lượng',
      moTa: 'Đếm thật nhanh các hình trước khi hết giờ: có hình gây nhiễu, hình trôi và chớp tắt. 30 lượt, 3 trái tim, nhân điểm combo.',
      nhan: 'Phản xạ · 30 lượt · 3 tim', n1: '#3b82f6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="36" cy="40" r="10" fill="#f43f5e"/><circle cx="68" cy="34" r="10" fill="#3b82f6"/><circle cx="90" cy="56" r="10" fill="#10b981"/><circle cx="44" cy="74" r="10" fill="#eab308"/><circle cx="78" cy="82" r="10" fill="#8b5cf6"/><text x="60" y="66" text-anchor="middle" fill="#fff" font-family="JetBrains Mono, monospace" font-weight="900" font-size="22">5</text></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'lat-the', duong: '/lat-the.html',
      ten: 'Lật thẻ nhớ hình',
      moTa: 'Lật và ghép các cặp hình giống nhau, hoặc ghép kiến thức: phép tính – kết quả, chữ hoa – chữ thường, từ tiếng Anh – hình. 4 mức từ 12 đến 36 thẻ.',
      nhan: 'Trí nhớ · Ghép kiến thức', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(20, 20)">'
        + '<rect x="6" y="8" width="42" height="56" rx="8" fill="#1e4fae" stroke="#ffe15a" stroke-width="2"/>'
        + '<circle cx="27" cy="36" r="12" fill="none" stroke="#ffe15a" stroke-width="2"/>'
        + '<text x="27" y="42" text-anchor="middle" fill="#ffe15a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16">?</text>'
        + '<rect x="32" y="16" width="42" height="56" rx="8" fill="#ffffff" stroke="#ff4d61" stroke-width="2" transform="rotate(15 53 44)"/>'
        + '<text x="53" y="52" text-anchor="middle" fill="#ff4d61" font-size="20" transform="rotate(15 53 44)">⭐</text>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'den-nhac', duong: '/den-nhac.html',
      ten: 'Bậc thầy ghi nhớ',
      moTa: 'Lặp lại chuỗi đèn nhạc qua 40 màn, chế độ Vô tận, nhớ dãy số xuôi – ngược và sáng tác tự do. Rèn trí nhớ âm thanh, hình ảnh.',
      nhan: 'Âm thanh · Dãy số · 4 chế độ', n1: '#ffe15a', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 18)">'
        + '<circle cx="42" cy="42" r="38" fill="#0a1738" stroke="#3d8bff" stroke-width="3"/>'
        + '<path d="M42 8 A34 34 0 0 1 76 42 L56 42 A14 14 0 0 0 42 28 Z" fill="#ff4d61"/>'
        + '<path d="M76 42 A34 34 0 0 1 42 76 L42 56 A14 14 0 0 0 56 42 Z" fill="#ffe15a"/>'
        + '<path d="M42 76 A34 34 0 0 1 8 42 L28 42 A14 14 0 0 0 42 56 Z" fill="#3d8bff"/>'
        + '<path d="M8 42 A34 34 0 0 1 42 8 L42 28 A14 14 0 0 0 28 42 Z" fill="#2fb45a"/>'
        + '<circle cx="42" cy="42" r="10" fill="#060e26" stroke="#ffe15a" stroke-width="2"/>'
        + '</g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'grid-memory', duong: '/nho-o-mau.html',
      ten: 'Ghi nhớ vị trí ô màu',
      moTa: 'Nhớ các ô vừa sáng trên lưới rồi chạm lại đúng – đồng thời hoặc theo thứ tự. Mỗi cấp thêm 1 ô, lưới lớn dần từ 3×3 tới 8×8.',
      nhan: 'Trí nhớ · 2 chế độ · lên cấp', n1: '#14b8a6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="28" y="28" width="18" height="18" rx="4" fill="#14b8a6"/><rect x="51" y="28" width="18" height="18" rx="4" fill="#1e293b"/><rect x="74" y="28" width="18" height="18" rx="4" fill="#14b8a6"/><rect x="28" y="51" width="18" height="18" rx="4" fill="#1e293b"/><rect x="51" y="51" width="18" height="18" rx="4" fill="#14b8a6"/><rect x="74" y="51" width="18" height="18" rx="4" fill="#1e293b"/><rect x="28" y="74" width="18" height="18" rx="4" fill="#14b8a6"/><rect x="51" y="74" width="18" height="18" rx="4" fill="#1e293b"/><rect x="74" y="74" width="18" height="18" rx="4" fill="#14b8a6"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'whats-missing', duong: '/vat-bien-mat.html',
      ten: 'Tìm vật vừa biến mất',
      moTa: 'Ghi nhớ các vật trên bàn, màn che lật xuống rồi chỉ ra vật đã biến mất. Lên cấp: nhiều vật hơn, đổi chỗ, mất 2 vật, vật lạ chen vào.',
      nhan: 'Trí nhớ · 3 tim · lên cấp', n1: '#f97316', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="40" cy="45" r="12" fill="#f97316"/><rect x="68" y="33" width="24" height="24" rx="4" fill="#3b82f6"/><polygon points="40,70 54,94 26,94" fill="#10b981"/><circle cx="80" cy="82" r="14" fill="none" stroke="#f43f5e" stroke-width="3" stroke-dasharray="4 3"/><text x="80" y="88" text-anchor="middle" fill="#f43f5e" font-weight="900" font-size="18">?</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'path-memory', duong: '/nho-duong-di.html',
      ten: 'Nhớ lộ trình đường đi',
      moTa: 'Ghi nhớ chuỗi ô đường đi sáng lên và lặp lại chính xác theo đúng thứ tự.',
      nhan: 'Đường đi · 30 màn', n1: '#a855f7', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M 32 88 L 32 54 L 60 54 L 60 32 L 88 32" fill="none" stroke="#a855f7" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="88" r="7" fill="#34d399"/><circle cx="88" cy="32" r="7" fill="#fbbf24"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'nhin-tranh-nho-chi-tiet', duong: '/nhin-tranh-nho-chi-tiet.html',
      ten: 'Nhìn tranh nhớ chi tiết',
      moTa: 'Ngắm kệ đồ chơi vài giây rồi trả lời về số lượng, màu sắc và vị trí đồ vật khi tranh đã che; 3 cấp, 4 tranh mỗi lượt.',
      nhan: 'Trí nhớ hình ảnh · 3 cấp', n1: '#f472b6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="22" y="22" width="76" height="52" rx="6" fill="#a86532" stroke="#5c3115" stroke-width="2"/><g fill="#22120a"><rect x="27" y="27" width="20" height="19" rx="3"/><rect x="50" y="27" width="20" height="19" rx="3"/><rect x="73" y="27" width="20" height="19" rx="3"/><rect x="27" y="50" width="20" height="19" rx="3"/><rect x="50" y="50" width="20" height="19" rx="3"/><rect x="73" y="50" width="20" height="19" rx="3"/></g><circle cx="37" cy="36.5" r="6" fill="#dc2626"/><path d="M60 30l2.4 4.8 5.3.6-3.9 3.6 1 5.2-4.8-2.6-4.8 2.6 1-5.2-3.9-3.6 5.3-.6z" fill="#facc15"/><rect x="77" y="31" width="12" height="11" rx="2" fill="#a855f7"/><circle cx="37" cy="59.5" r="6" fill="#3b82f6"/><path d="M53 60l14-5v10z" fill="#22c55e"/><circle cx="83" cy="59.5" r="6" fill="#fb923c"/><path d="M40 91q20-16 40 0q-20 16-40 0z" fill="#fff"/><circle cx="60" cy="91" r="6" fill="#0f2e72"/><circle cx="62" cy="89" r="2" fill="#fff"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'me-dan-mua-gi', duong: '/me-dan-mua-gi.html',
      ten: 'Mẹ dặn mua gì',
      moTa: 'Nhớ các món mẹ dặn rồi chọn đúng ở quầy hàng, không mua nhầm, không quên; cấp Khó phải bỏ vào giỏ đúng thứ tự.',
      nhan: 'Trí nhớ · 3 cấp', n1: '#34d399', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="22" y="20" width="40" height="46" rx="4" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><path d="M28 31l3 3 5-6M28 42l3 3 5-6" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 31h16M40 42h16M30 54h22" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><circle cx="74" cy="66" r="9" fill="#ef4444"/><path d="M74 57q3-5 8-4" stroke="#15803d" stroke-width="2.5" fill="none"/><ellipse cx="90" cy="68" rx="10" ry="5.5" fill="#facc15" transform="rotate(-25 90 68)"/><path d="M58 72q20-24 42 0" fill="none" stroke="#78350f" stroke-width="3"/><path d="M54 72h50l-7 26H61z" fill="#b45309" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/><path d="M59 81h40M62 89h34" stroke="#78350f" stroke-width="1.5" opacity=".6"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'tri-nho', ma: 'vua-gap-chua', duong: '/vua-gap-chua.html',
      ten: 'Vừa gặp chưa?',
      moTa: 'Các con vật hiện lần lượt, bấm Giống khi con vật trùng với con cách 1, 2 hoặc 3 lượt trước; rèn trí nhớ làm việc và sự tập trung.',
      nhan: 'Trí nhớ làm việc · 3 cấp', n1: '#4ade80', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M31 36q29-18 59-2" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="4 3"/><g stroke="#cbd5e1" stroke-width="2"><rect x="18" y="40" width="26" height="30" rx="6" fill="#1e3a8a"/><rect x="47" y="40" width="26" height="30" rx="6" fill="#1e3a8a"/></g><rect x="76" y="38" width="28" height="34" rx="7" fill="#1e3a8a" stroke="#4ade80" stroke-width="3"/><g fill="#fbbf24"><path d="M24 52l3-8 5 5zM38 52l-3-8-5 5zM82 53l3-8 5 5zM98 53l-3-8-5 5z"/><circle cx="31" cy="57" r="8"/><circle cx="90" cy="58" r="8.5"/></g><g fill="#a16207"><circle cx="54" cy="49" r="3.5"/><circle cx="66" cy="49" r="3.5"/><circle cx="60" cy="57" r="8"/></g><g fill="#0f172a"><circle cx="28" cy="56" r="1.4"/><circle cx="34" cy="56" r="1.4"/><circle cx="57" cy="56" r="1.4"/><circle cx="63" cy="56" r="1.4"/><circle cx="87" cy="57" r="1.5"/><circle cx="93" cy="57" r="1.5"/></g><rect x="34" y="82" width="52" height="16" rx="8" fill="#22c55e"/><path d="M52 90l5 4 9-8" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'noi-ong-nuoc', duong: '/noi-ong-nuoc.html',
      ten: 'Nối ống nước',
      moTa: 'Nối các cặp điểm cùng màu sao cho lấp đầy bảng mà các đường kẻ không cắt nhau. Rèn tư duy quy hoạch không gian.',
      nhan: 'Nối hình · 60 màn', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 18)">'
        + '<path d="M12 12 H48 V48 H72" fill="none" stroke="#0091ff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M12 12 H48 V48 H72" fill="none" stroke="#70baff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M12 72 H36 V36" fill="none" stroke="#ffd600" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<circle cx="12" cy="12" r="10" fill="#0091ff" stroke="#fff" stroke-width="3"/>'
        + '<circle cx="72" cy="48" r="10" fill="#0091ff" stroke="#fff" stroke-width="3"/>'
        + '<circle cx="12" cy="72" r="10" fill="#ffd600" stroke="#fff" stroke-width="3"/>'
        + '<circle cx="36" cy="36" r="10" fill="#ffd600" stroke="#fff" stroke-width="3"/>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'thap-ha-noi', duong: '/thap-ha-noi.html',
      ten: 'Tháp Hà Nội',
      moTa: 'Di chuyển toàn bộ các đĩa sang cột đích theo quy tắc đĩa nhỏ luôn nằm trên đĩa lớn. Phát triển tư duy thuật toán.',
      nhan: 'Chiến thuật · 6 mức', n1: '#ffe15a', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 22)">'
        + '<rect x="4" y="68" width="76" height="8" rx="4" fill="#8d5b28"/>'
        + '<rect x="16" y="18" width="4" height="50" rx="2" fill="#cca066"/>'
        + '<rect x="40" y="18" width="4" height="50" rx="2" fill="#cca066"/>'
        + '<rect x="64" y="18" width="4" height="50" rx="2" fill="#cca066"/>'
        + '<rect x="26" y="58" width="32" height="9" rx="4.5" fill="#ff4081" stroke="#ff80ab" stroke-width="1.5"/>'
        + '<rect x="29" y="47" width="26" height="9" rx="4.5" fill="#ffd32a" stroke="#ffeaa7" stroke-width="1.5"/>'
        + '<rect x="32" y="36" width="20" height="9" rx="4.5" fill="#0be881" stroke="#6cf5b8" stroke-width="1.5"/>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'sokoban', duong: '/sokoban.html',
      ten: 'Đẩy thùng vào kho',
      moTa: 'Đẩy các thùng gỗ vào đúng vị trí đánh dấu. Chỉ đẩy được, không kéo được – tính trước từng bước! 40 màn từ 1 đến 4 thùng.',
      nhan: 'Tư duy bước · 40 màn · 4 mức', n1: '#ff8a34', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(18, 18)">'
        + '<rect x="6" y="6" width="72" height="72" rx="8" fill="#1b253b" stroke="#3c4f75" stroke-width="2"/>'
        + '<circle cx="56" cy="28" r="8" fill="#ffd600" opacity=".4"/>'
        + '<circle cx="56" cy="28" r="4" fill="#ffd600"/>'
        + '<rect x="20" y="20" width="22" height="22" rx="4" fill="#d48b3b" stroke="#fcae58" stroke-width="2"/>'
        + '<path d="M22 22 L40 40 M40 22 L22 40" stroke="#945314" stroke-width="1.5"/>'
        + '<text x="32" y="66" font-size="24" text-anchor="middle">👷</text>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'xe-canh-sat', duong: '/xe-canh-sat.html',
      ten: 'Giải cứu xe cảnh sát',
      moTa: 'Đẩy xe dọn đường cho xe cảnh sát ra khỏi bãi. 200 màn, 5 mức từ Dễ đến Huyền thoại.',
      nhan: 'Kéo thả · 200 màn', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="10" y="10" width="100" height="100" rx="14" fill="#2a2e35"/>'
        + '<g fill="#f7c623" opacity=".55">'
        + '<rect x="10" y="10" width="100" height="7" rx="3"/>'
        + '<rect x="10" y="103" width="100" height="7" rx="3"/></g>'
        + '<rect x="26" y="30" width="26" height="46" rx="7" fill="#3d8bff"/>'
        + '<rect x="31" y="37" width="16" height="13" rx="3" fill="#cfe2ff"/>'
        + '<rect x="68" y="26" width="26" height="62" rx="7" fill="#e8344e"/>'
        + '<rect x="73" y="34" width="16" height="13" rx="3" fill="#ffd9df"/>'
        + '<rect x="72" y="18" width="8" height="7" rx="2" fill="#ff4d61"/>'
        + '<rect x="82" y="18" width="8" height="7" rx="2" fill="#4da6ff"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'water-sort', duong: '/phan-loai-nuoc-mau.html',
      ten: 'Phân loại nước màu',
      moTa: 'Rót nước giữa các ống nghiệm để gom các tầng màu đồng nhất. 60 màn tăng dần độ khó.',
      nhan: 'Phân loại · 60 màn', n1: '#06b6d4', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="34" y="30" width="22" height="58" rx="11" fill="none" stroke="#38bdf8" stroke-width="3"/><path d="M 35 60 L 55 60 L 55 77 A 10 10 0 0 1 35 77 Z" fill="#3b82f6"/><rect x="35" y="44" width="20" height="16" fill="#f43f5e"/><rect x="64" y="30" width="22" height="58" rx="11" fill="none" stroke="#38bdf8" stroke-width="3"/><path d="M 65 52 L 85 52 L 85 77 A 10 10 0 0 1 65 77 Z" fill="#10b981"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'caro', duong: '/caro.html',
      ten: 'Cờ caro chiến thuật',
      moTa: 'Xếp 5 quân liên tiếp: đấu máy 3 mức hoặc 2 người, luật Tự do / Chặn 2 đầu, bàn 15×15 · 19×19 · 3×3, giao diện Neon hoặc Gỗ.',
      nhan: 'Chiến thuật · AI 3 mức', n1: '#3b82f6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><line x1="48" y1="26" x2="48" y2="94" stroke="#475569" stroke-width="3" stroke-linecap="round"/><line x1="72" y1="26" x2="72" y2="94" stroke="#475569" stroke-width="3" stroke-linecap="round"/><line x1="26" y1="48" x2="94" y2="48" stroke="#475569" stroke-width="3" stroke-linecap="round"/><line x1="26" y1="72" x2="94" y2="72" stroke="#475569" stroke-width="3" stroke-linecap="round"/><path d="M 32 32 L 42 42 M 42 32 L 32 42" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="7" fill="none" stroke="#f43f5e" stroke-width="4"/><path d="M 80 80 L 86 86 M 86 80 L 80 86" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'river-crossing', duong: '/qua-song.html',
      ten: 'Qua sông an toàn',
      moTa: '15 câu đố qua sông từ dễ đến siêu khó: Sói – Cừu – Bắp cải, Thỏ và Cáo, cân nặng trên thuyền, gia đình và kẻ trộm.',
      nhan: 'IQ · 15 câu đố', n1: '#10b981', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M 14 74 Q 60 66, 106 74 L 106 106 L 14 106 Z" fill="#0284c7"/><path d="M 44 68 L 76 68 L 70 82 L 50 82 Z" fill="#b45309"/><polygon points="60,42 60,66 74,66" fill="#f8fafc"/><line x1="60" y1="38" x2="60" y2="68" stroke="#78350f" stroke-width="3"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'lap-trinh-robot', duong: '/lap-trinh-robot.html',
      ten: 'Lập trình rô-bốt',
      moTa: 'Ghép lệnh Đi tới, Rẽ trái, Rẽ phải, Lặp lại để rô-bốt nhặt sao về đích. 30 màn làm quen tư duy lập trình.',
      nhan: 'Lập trình · 30 màn · vòng lặp', n1: '#38bdf8', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="38" y="22" width="44" height="36" rx="11" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><rect x="45" y="29" width="30" height="16" rx="7" fill="#0f172a"/><circle cx="54" cy="37" r="3.6" fill="#38bdf8"/><circle cx="66" cy="37" r="3.6" fill="#38bdf8"/><path d="M60 22v-6" stroke="#94a3b8" stroke-width="2.5"/><circle cx="60" cy="14.5" r="3.5" fill="#f97316"/><path d="M51 51h18" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/><rect x="22" y="68" width="24" height="24" rx="6" fill="#2563eb"/><path d="M34 87V74M28.5 79.5 34 74l5.5 5.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="48" y="68" width="24" height="24" rx="6" fill="#9333ea"/><path d="M64 87v-6a5 5 0 0 0-5-5h-6M56 72l-4 4 4 4" stroke="#fff" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="74" y="68" width="24" height="24" rx="6" fill="#d97706"/><path d="M80 78a6 6 0 0 1 10-4l2 2M92 71v5h-5M92 82a6 6 0 0 1-10 4l-2-2M80 89v-5h5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'tat-den', duong: '/tat-den.html',
      ten: 'Tắt đèn',
      moTa: 'Chạm một bóng thì nó và các bóng kề bên đổi trạng thái. Tắt hết đèn với ít lượt nhất qua 30 màn từ 3×3 đến 5×5.',
      nhan: 'Suy luận · 30 màn · gợi ý', n1: '#facc15', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="47" cy="47" r="22" fill="#facc15" opacity=".18"/><circle cx="35" cy="35" r="11.5" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="32" cy="31.5" r="3.2" fill="#fffbeb"/><circle cx="60" cy="35" r="11.5" fill="#1e293b" stroke="#475569" stroke-width="2.5"/><circle cx="85" cy="35" r="11.5" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="82" cy="31.5" r="3.2" fill="#fffbeb"/><circle cx="35" cy="60" r="11.5" fill="#1e293b" stroke="#475569" stroke-width="2.5"/><circle cx="60" cy="60" r="11.5" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="57" cy="56.5" r="3.2" fill="#fffbeb"/><circle cx="85" cy="60" r="11.5" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="82" cy="56.5" r="3.2" fill="#fffbeb"/><circle cx="35" cy="85" r="11.5" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="32" cy="81.5" r="3.2" fill="#fffbeb"/><circle cx="60" cy="85" r="11.5" fill="#1e293b" stroke="#475569" stroke-width="2.5"/><circle cx="85" cy="85" r="11.5" fill="#1e293b" stroke="#475569" stroke-width="2.5"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'doan-ma-mau', duong: '/doan-ma-mau.html',
      ten: 'Đoán mã màu',
      moTa: 'Phá mã màu bí mật nhờ chấm gợi ý: đúng màu đúng chỗ, đúng màu sai chỗ. 3 cấp độ rèn suy luận loại trừ.',
      nhan: 'Phá mã · 3 cấp · gợi ý', n1: '#a78bfa', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="22" y="22" width="76" height="20" rx="7" fill="#1e293b"/><circle cx="33" cy="32" r="6.5" fill="#334155"/><text x="33" y="36.5" text-anchor="middle" fill="#94a3b8" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11">?</text><circle cx="48" cy="32" r="6.5" fill="#334155"/><text x="48" y="36.5" text-anchor="middle" fill="#94a3b8" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11">?</text><circle cx="63" cy="32" r="6.5" fill="#334155"/><text x="63" y="36.5" text-anchor="middle" fill="#94a3b8" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11">?</text><circle cx="78" cy="32" r="6.5" fill="#334155"/><text x="78" y="36.5" text-anchor="middle" fill="#94a3b8" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11">?</text><circle cx="30" cy="58" r="6.5" fill="#ef4444"/><circle cx="45" cy="58" r="6.5" fill="#3b82f6"/><circle cx="60" cy="58" r="6.5" fill="#facc15"/><circle cx="75" cy="58" r="6.5" fill="#22c55e"/><circle cx="88" cy="54.5" r="2.6" fill="#22c55e"/><circle cx="95" cy="54.5" r="2.6" fill="#facc15"/><circle cx="88" cy="61.5" r="2.6" fill="#475569"/><circle cx="95" cy="61.5" r="2.6" fill="#475569"/><circle cx="30" cy="80" r="6.5" fill="#a855f7"/><circle cx="45" cy="80" r="6.5" fill="#ef4444"/><circle cx="60" cy="80" r="6.5" fill="#22c55e"/><circle cx="75" cy="80" r="6.5" fill="#3b82f6"/><circle cx="88" cy="76.5" r="2.6" fill="#22c55e"/><circle cx="95" cy="76.5" r="2.6" fill="#22c55e"/><circle cx="88" cy="83.5" r="2.6" fill="#facc15"/><circle cx="95" cy="83.5" r="2.6" fill="#475569"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'o-an-quan', duong: '/o-an-quan.html',
      ten: 'Ô ăn quan',
      moTa: 'Trò chơi dân gian rải quân, ăn dân, ăn quan: đấu với máy 3 cấp độ hoặc hai bạn chơi chung, có giải thích luật chơi dễ hiểu.',
      nhan: 'Dân gian · Đấu máy · 2 người', n1: '#f59e0b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M32 40h56a20 20 0 0 1 0 40H32a20 20 0 0 1 0-40z" fill="#d9ad7c" stroke="#7c4a1e" stroke-width="2.5"/><path d="M32 40v40M46 40v40M60 40v40M74 40v40M88 40v40M32 60h56" stroke="#7c4a1e" stroke-width="2"/><circle cx="21" cy="60" r="6.5" fill="#e0a526" stroke="#7a4a08" stroke-width="1.5"/><circle cx="99" cy="60" r="6.5" fill="#e0a526" stroke="#7a4a08" stroke-width="1.5"/><g fill="#f1f5f9" stroke="#57606c" stroke-width=".8"><circle cx="37" cy="47" r="2.3"/><circle cx="42" cy="51" r="2.3"/><circle cx="37" cy="53" r="2.3"/><circle cx="51" cy="49" r="2.3"/><circle cx="55" cy="53" r="2.3"/><circle cx="65" cy="47" r="2.3"/><circle cx="69" cy="52" r="2.3"/><circle cx="79" cy="50" r="2.3"/><circle cx="83" cy="69" r="2.3"/><circle cx="51" cy="68" r="2.3"/><circle cx="56" cy="72" r="2.3"/><circle cx="37" cy="70" r="2.3"/><circle cx="66" cy="70" r="2.3"/></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'tham-tu-nhi', duong: '/tham-tu-nhi.html',
      ten: 'Thám tử nhí',
      moTa: 'Đọc manh mối, đánh dấu ✓ ✗ vào bảng suy luận để tìm ra mỗi bạn nuôi con gì, thích màu gì hay quả gì; mỗi vụ chỉ có đúng một đáp án.',
      nhan: 'Bảng manh mối · 3 cấp · 4 vụ/lượt', n1: '#facc15', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="20" y="22" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M24 32l4 4 7-8" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="39" y="22" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><rect x="58" y="22" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M63 27l9 9M72 27l-9 9" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><rect x="20" y="41" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><rect x="39" y="41" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M44 46l9 9M53 46l-9 9" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><rect x="58" y="41" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M62 51l4 4 7-8" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="60" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M25 65l9 9M34 65l-9 9" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/><rect x="39" y="60" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M43 70l4 4 7-8" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="58" y="60" width="19" height="19" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><path d="M90 86l12 12" stroke="#facc15" stroke-width="7" stroke-linecap="round"/><circle cx="78" cy="74" r="16" fill="#bae6fd" fill-opacity=".35" stroke="#facc15" stroke-width="5"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'boc-soi', duong: '/boc-soi.html',
      ten: 'Bốc sỏi',
      moTa: 'Thay phiên bốc sỏi với máy, mỗi lượt vài viên, tìm ra con số an toàn để luôn thắng; cấp Khó đổi luật: ai phải bốc viên cuối cùng là thua.',
      nhan: 'Đấu máy · 3 cấp · 5 ván/lượt', n1: '#a3e635', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="30" cy="92" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="46" cy="92" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="62" cy="92" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="78" cy="92" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="38" cy="79" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="54" cy="79" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="70" cy="79" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="46" cy="66" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="62" cy="66" r="7.5" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/><circle cx="80" cy="32" r="7.5" fill="#a3e635" stroke="#3f6212" stroke-width="1.5"/><circle cx="94" cy="40" r="7.5" fill="#a3e635" stroke="#3f6212" stroke-width="1.5"/><circle cx="82" cy="48" r="7.5" fill="#a3e635" stroke="#3f6212" stroke-width="1.5"/><path d="M66 56c4-10 6-14 10-18" fill="none" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="3 4" stroke-linecap="round"/><text x="30" y="44" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="22" fill="#fde68a">1–3</text></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'ghep-so-2048', duong: '/ghep-so-2048.html',
      ten: 'Ghép số 2048',
      moTa: 'Trượt các ô vuông để cộng dồn các số giống nhau cho đến khi tạo ra ô 2048. Rèn tính toán nhanh và chiến thuật góc.',
      nhan: 'Tính toán · Cổ điển', n1: '#ffd600', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(20, 20)">'
        + '<rect x="4" y="4" width="34" height="34" rx="6" fill="#3d8bff"/>'
        + '<text x="21" y="27" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18" fill="#fff" text-anchor="middle">2</text>'
        + '<rect x="42" y="4" width="34" height="34" rx="6" fill="#00d2d3"/>'
        + '<text x="59" y="27" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18" fill="#fff" text-anchor="middle">4</text>'
        + '<rect x="4" y="42" width="34" height="34" rx="6" fill="#ff9f43"/>'
        + '<text x="21" y="65" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18" fill="#fff" text-anchor="middle">8</text>'
        + '<rect x="42" y="42" width="34" height="34" rx="6" fill="#ffd700"/>'
        + '<text x="59" y="64" font-family="Baloo 2, sans-serif" font-weight="800" font-size="13" fill="#0b2052" text-anchor="middle">2048</text>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'quy-luat-hinh', duong: '/quy-luat-hinh.html',
      ten: 'Tìm quy luật dãy hình',
      moTa: 'Quan sát sự biến đổi của các hình mẫu trong ma trận và chọn mảnh ghép còn thiếu. Phát triển tư duy logic trừu tượng.',
      nhan: 'Quy luật · 30 câu', n1: '#3d8bff', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(20, 20)">'
        + '<circle cx="20" cy="20" r="14" fill="#ff4d61"/>'
        + '<rect x="44" y="6" width="28" height="28" rx="4" fill="#ff4d61"/>'
        + '<circle cx="20" cy="58" r="14" fill="#3d8bff"/>'
        + '<rect x="44" y="44" width="28" height="28" rx="6" fill="none" stroke="#ffd600" stroke-width="3" stroke-dasharray="4,3"/>'
        + '<text x="58" y="65" font-family="Baloo 2, sans-serif" font-weight="800" font-size="20" fill="#ffd600" text-anchor="middle">?</text>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'nonogram', duong: '/nonogram.html',
      ten: 'Tô màu theo mẫu',
      moTa: 'Dựa vào các con số gợi ý ở đầu hàng và cột để tô màu các ô ẩn và khám phá bức tranh bí mật. 30 tranh từ 5×5 đến 15×15.',
      nhan: 'Suy luận · 30 tranh · 3 mức', n1: '#ffd600', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g transform="translate(20, 20)">'
        + '<rect x="4" y="4" width="72" height="72" rx="6" fill="#09132c" stroke="#3c4f75" stroke-width="2"/>'
        + '<rect x="16" y="16" width="16" height="16" rx="2" fill="#ff4081"/>'
        + '<rect x="48" y="16" width="16" height="16" rx="2" fill="#ff4081"/>'
        + '<rect x="16" y="32" width="48" height="16" rx="2" fill="#ff4081"/>'
        + '<rect x="32" y="48" width="16" height="16" rx="2" fill="#ff4081"/>'
        + '<text x="10" y="28" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11" fill="#9eb9e8">1 1</text>'
        + '<text x="10" y="44" font-family="Baloo 2, sans-serif" font-weight="800" font-size="11" fill="#9eb9e8">3</text>'
        + '</g></svg>'
    },
{
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'sudoku', duong: '/sudoku.html',
      ten: 'Giải đố Sudoku',
      moTa: 'Điền số 1 đến 9 vào lưới, không trùng theo hàng, cột và khối. Bốn mức khó.',
      nhan: 'Suy luận · 4 mức', n1: '#ffe15a', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/>'
        + '<g stroke="#4f7fd4" stroke-width="2">'
        + '<path d="M44 14v92M76 14v92M14 44h92M14 76h92"/></g>'
        + '<g fill="#ffe15a" font-family="Playfair Display, serif" font-weight="700" font-size="22" text-anchor="middle">'
        + '<text x="28" y="37">5</text><text x="92" y="37">3</text>'
        + '<text x="60" y="69">7</text>'
        + '<text x="28" y="101">1</text><text x="92" y="101">9</text></g>'
        + '<g fill="#9fc0f5" font-family="Playfair Display, serif" font-weight="700" font-size="18" text-anchor="middle">'
        + '<text x="60" y="37">8</text><text x="28" y="69">2</text>'
        + '<text x="92" y="69">6</text><text x="60" y="101">4</text></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'logic', ma: 'kiemtraiq', duong: '/kiem-tra-iq.html', moTrucTiep: '/kiem-tra-iq',
      ten: 'Đánh giá tư duy · IQ ước lượng',
      moTa: 'Bài đánh giá tư duy theo phong cách ma trận Raven: 35 câu / 25 phút, điểm IQ ước lượng để tham khảo, kèm Giấy ghi nhận A4 có mã QR.',
      nhan: 'Tư duy · 35 câu', n1: '#C5A059', n2: '#1B365D',
      nut: 'Thi IQ ngay',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true">'
        + '<rect x="12" y="12" width="96" height="96" rx="14" fill="#1B365D" stroke="#C5A059" stroke-width="3"/>'
        + '<rect x="20" y="20" width="80" height="80" rx="10" fill="none" stroke="#C5A059" stroke-width="1.2" stroke-dasharray="4 3"/>'
        + '<text x="60" y="62" font-family="Playfair Display, serif" font-weight="800" font-size="34" fill="#F5D78E" text-anchor="middle">IQ</text>'
        + '<text x="60" y="84" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="#E2E8F0" text-anchor="middle">35 CÂU · 25P</text>'
        + '</svg>'
    },
    /* trang: 'sgk' mở trang thư viện sách giáo khoa (dữ liệu từ Google Sheet) */,
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'math-balance', duong: '/can-bang-toan.html',
      ten: 'Cân bằng bàn cân toán học',
      moTa: 'Kéo quả cân số, phép tính và khối bí ẩn lên hai đĩa để cân thăng bằng. 30 màn từ cộng đơn giản tới hai ẩn số, thêm chế độ vô tận.',
      nhan: 'Toán học · 30 màn + vô tận', n1: '#eab308', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><line x1="30" y1="52" x2="90" y2="52" stroke="#eab308" stroke-width="4" stroke-linecap="round"/><polygon points="60,52 50,78 70,78" fill="#475569"/><rect x="44" y="78" width="32" height="6" rx="2" fill="#334155"/><circle cx="36" cy="44" r="8" fill="#ef4444"/><rect x="76" y="36" width="16" height="16" rx="3" fill="#3b82f6"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'minesweeper', duong: '/do-min.html',
      ten: 'Dò mìn cổ điển',
      moTa: 'Tính toán vị trí các quả mìn ẩn sau những con số gợi ý. 3 cấp độ chuẩn quốc tế.',
      nhan: 'Dò mìn · 3 mức', n1: '#ef4444', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="60" cy="62" r="18" fill="#ef4444"/><line x1="60" y1="36" x2="60" y2="88" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><line x1="34" y1="62" x2="86" y2="62" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><line x1="42" y1="44" x2="78" y2="80" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><line x1="42" y1="80" x2="78" y2="44" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><circle cx="54" cy="56" r="4" fill="#fff"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'magic-square', duong: '/o-so-ma-thuat.html',
      ten: 'Ô số ma thuật',
      moTa: 'Điền số 1 đến 9 không trùng vào bảng Lạc Thư 3×3 để mọi hàng, cột và đường chéo đều có tổng 15. 30 màn tăng dần độ khó.',
      nhan: 'Ma thuật · 30 màn', n1: '#8b5cf6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="28" y="28" width="28" height="28" rx="4" fill="#8b5cf6"/><text x="42" y="48" text-anchor="middle" fill="#fff" font-family="JetBrains Mono" font-weight="900" font-size="16">8</text><rect x="64" y="28" width="28" height="28" rx="4" fill="#1e293b"/><text x="78" y="48" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-weight="900" font-size="16">1</text><rect x="28" y="64" width="28" height="28" rx="4" fill="#1e293b"/><text x="42" y="84" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-weight="900" font-size="16">3</text><rect x="64" y="64" width="28" height="28" rx="4" fill="#8b5cf6"/><text x="78" y="84" text-anchor="middle" fill="#fff" font-family="JetBrains Mono" font-weight="900" font-size="16">5</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'tinh-ra-24', duong: '/tinh-ra-24.html',
      ten: 'Tính ra 24',
      moTa: 'Dùng đủ 4 số với cộng, trừ, nhân, chia để được 24; cấp Dễ ra 10 cho bé lớp 1–2. Có gợi ý từng bước.',
      nhan: 'Tính nhẩm · 3 cấp · 10 đề/lượt', n1: '#4ade80', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g transform="rotate(-12 40 58)"><rect x="24" y="32" width="30" height="40" rx="7" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="39" y="60" text-anchor="middle" fill="#78350f" font-family="Baloo 2, sans-serif" font-weight="800" font-size="22">8</text></g><g transform="rotate(10 82 58)"><rect x="66" y="32" width="30" height="40" rx="7" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text x="81" y="60" text-anchor="middle" fill="#78350f" font-family="Baloo 2, sans-serif" font-weight="800" font-size="22">3</text></g><text x="60" y="58" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="18">×</text><rect x="34" y="78" width="52" height="22" rx="11" fill="#22c55e"/><text x="60" y="95" text-anchor="middle" fill="#052e16" font-family="Baloo 2, sans-serif" font-weight="800" font-size="17">= 24</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'di-cho-tinh-tien', duong: '/di-cho-tinh-tien.html',
      ten: 'Đi chợ tính tiền',
      moTa: 'Trả đúng số tiền bằng các tờ tiền Việt Nam, tính tổng giá món hàng và tiền thối lại; từ 1.000 đến 500.000 đồng.',
      nhan: 'Tiền Việt · 3 cấp · 10 câu', n1: '#22c55e', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g transform="rotate(-10 56 48)"><rect x="24" y="30" width="62" height="32" rx="5" fill="#86efac" stroke="#166534" stroke-width="2"/><circle cx="38" cy="46" r="7" fill="none" stroke="#166534" stroke-width="2"/></g><rect x="34" y="52" width="62" height="32" rx="5" fill="#fde68a" stroke="#92400e" stroke-width="2"/><circle cx="47" cy="68" r="6.5" fill="none" stroke="#92400e" stroke-width="2"/><text x="74" y="74" text-anchor="middle" fill="#78350f" font-family="Baloo 2, sans-serif" font-weight="800" font-size="15">5.000</text><circle cx="30" cy="92" r="8" fill="#facc15" stroke="#a16207" stroke-width="2"/><path d="M44 94h46" stroke="#7aa6f0" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'thap-so', duong: '/thap-so.html',
      ten: 'Tháp số',
      moTa: 'Điền số còn thiếu vào tháp: mỗi viên gạch bằng tổng hai viên ngay bên dưới, luyện cộng trừ nhẩm; 3 cấp, 6 tháp mỗi lượt.',
      nhan: 'Cộng trừ · 3 cấp', n1: '#f59e0b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g font-family="Baloo 2, sans-serif" font-weight="800" font-size="14" text-anchor="middle" stroke-width="2"><rect x="46" y="26" width="28" height="22" rx="4" fill="#fbbf24" stroke="#92400e"/><text x="60" y="42" fill="#78350f" stroke="none">9</text><rect x="32" y="50" width="28" height="22" rx="4" fill="#fde68a" stroke="#92400e"/><text x="46" y="66" fill="#78350f" stroke="none">5</text><rect x="60" y="50" width="28" height="22" rx="4" fill="#fff" stroke="#92400e" stroke-dasharray="4 3"/><text x="74" y="66" fill="#ea580c" stroke="none">?</text><rect x="18" y="74" width="28" height="22" rx="4" fill="#fde68a" stroke="#92400e"/><text x="32" y="90" fill="#78350f" stroke="none">2</text><rect x="46" y="74" width="28" height="22" rx="4" fill="#fde68a" stroke="#92400e"/><text x="60" y="90" fill="#78350f" stroke="none">3</text><rect x="74" y="74" width="28" height="22" rx="4" fill="#fde68a" stroke="#92400e"/><text x="88" y="90" fill="#78350f" stroke="none">1</text></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'toan-hoc', ma: 'duong-di-co-tong', duong: '/duong-di-co-tong.html',
      ten: 'Đường đi có tổng',
      moTa: 'Tìm đường từ ô xuất phát đến ô về đích sao cho tổng các số đi qua đúng bằng số cho trước; luyện cộng nhẩm và tính trước bước đi.',
      nhan: 'Cộng nhẩm · 3 cấp · 6 bảng/lượt', n1: '#fbbf24', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M30.5 28.5v24h24v24h24l14 14" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><rect x="20" y="18" width="21" height="21" rx="5" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="30.5" y="33.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">2</text><rect x="44" y="18" width="21" height="21" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><text x="54.5" y="33.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">5</text><rect x="68" y="18" width="21" height="21" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><text x="78.5" y="33.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">1</text><rect x="20" y="42" width="21" height="21" rx="5" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="30.5" y="57.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">4</text><rect x="44" y="42" width="21" height="21" rx="5" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="54.5" y="57.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">3</text><rect x="68" y="42" width="21" height="21" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><text x="78.5" y="57.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">6</text><rect x="20" y="66" width="21" height="21" rx="5" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><text x="30.5" y="81.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">1</text><rect x="44" y="66" width="21" height="21" rx="5" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="54.5" y="81.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">2</text><rect x="68" y="66" width="21" height="21" rx="5" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><text x="78.5" y="81.5" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13.5" fill="#0f172a">3</text><circle cx="94" cy="94" r="11.5" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="94" y="99" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="13" fill="#fff">14</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'word-search', duong: '/tim-tu.html',
      ten: 'Tìm từ ẩn bảng chữ',
      moTa: 'Nối các chữ cái theo 8 hướng để tìm các từ vựng tiếng Việt ẩn giấu. 30 chủ đề phong phú.',
      nhan: 'Tìm từ · 30 chủ đề', n1: '#ec4899', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="28" y="28" width="64" height="20" rx="6" fill="#ec4899"/><text x="60" y="43" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="14">T Ừ &nbsp;K H Ó A</text><text x="38" y="70" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">V</text><text x="60" y="70" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">I</text><text x="82" y="70" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">Ệ</text><text x="38" y="92" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">T</text><text x="60" y="92" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">N</text><text x="82" y="92" text-anchor="middle" fill="#cbd5e1" font-family="Outfit" font-weight="800" font-size="14">A</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'to-mau', duong: '/to-mau/index.html',
      ten: 'Tô màu theo số',
      moTa: 'Chọn số màu rồi chạm đúng vùng có số đó để tô kín bức tranh: phóng to, gợi ý, lưu tiến độ, tua nhanh và tải ảnh khi xong.',
      nhan: 'Tô màu · 110 tranh', n1: '#fb923c', n2: '#2563eb',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="10" y="10" width="100" height="100" rx="18" fill="#fff7ed" stroke="#fdba74" stroke-width="3"/>'
        + '<path d="M60 22 C78 40 78 52 60 60 C42 52 42 40 60 22Z" fill="#f472b6" stroke="#1f2937" stroke-width="3"/>'
        + '<path d="M98 60 C80 78 68 78 60 60 C68 42 80 42 98 60Z" fill="#fff" stroke="#1f2937" stroke-width="3"/>'
        + '<path d="M60 98 C42 80 42 68 60 60 C78 68 78 80 60 98Z" fill="#a78bfa" stroke="#1f2937" stroke-width="3"/>'
        + '<path d="M22 60 C40 42 52 42 60 60 C52 78 40 78 22 60Z" fill="#fff" stroke="#1f2937" stroke-width="3"/>'
        + '<circle cx="60" cy="60" r="9" fill="#facc15" stroke="#1f2937" stroke-width="3"/>'
        + '<path d="M76.5 57.5a2.6 2.5 0 0 1 5 .6c0 1.8-2.6 3.2-5 5.4h5.2" fill="none" stroke="#6b7280" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="M38.5 57.5a2.6 2.5 0 0 1 5 .6c0 1.8-2.6 3.2-5 5.4h5.2" fill="none" stroke="#6b7280" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<circle cx="94" cy="94" r="12" fill="#fb923c" stroke="#fff" stroke-width="3"/><path d="M91.5 91.2a2.6 2.5 0 0 1 5 .6c0 1.8-2.6 3.2-5 5.4h5.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'bang-schulte', duong: '/bang-schulte.html',
      ten: 'Bảng Schulte',
      moTa: 'Chạm các số theo thứ tự thật nhanh trên bảng xáo trộn 3×3 đến 7×7, có chế độ đếm ngược và chữ cái. Rèn tập trung, tầm nhìn rộng.',
      nhan: 'Tập trung · 5 cỡ bảng · kỷ lục', n1: '#22d3ee', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="24" y="24" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="35" y="40.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">7</text><rect x="49" y="24" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="60" y="40.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">2</text><rect x="74" y="24" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="85" y="40.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">9</text><rect x="24" y="49" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="35" y="65.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">4</text><rect x="49" y="49" width="22" height="22" rx="5" fill="#facc15"/><text x="60" y="65.5" text-anchor="middle" fill="#0b1328" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">1</text><rect x="74" y="49" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="85" y="65.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">6</text><rect x="24" y="74" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="35" y="90.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">3</text><rect x="49" y="74" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="60" y="90.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">8</text><rect x="74" y="74" width="22" height="22" rx="5" fill="#1e4fb3"/><text x="85" y="90.5" text-anchor="middle" fill="#fff" font-family="Baloo 2, sans-serif" font-weight="800" font-size="14">5</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'mau-chu-danh-lua', duong: '/mau-chu-danh-lua.html',
      ten: 'Màu chữ đánh lừa',
      moTa: 'Chữ ĐỎ lại tô màu xanh: chọn đúng màu của chữ, đừng đọc theo chữ! 3 cấp độ, cấp Khó đổi luật liên tục.',
      nhan: 'Phản xạ · 3 cấp · bấm giờ', n1: '#f472b6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><text x="60" y="56" text-anchor="middle" fill="#4f8ff7" font-family="Baloo 2, sans-serif" font-weight="800" font-size="30">ĐỎ</text><text x="60" y="82" text-anchor="middle" fill="#22c55e" font-family="Baloo 2, sans-serif" font-weight="800" font-size="19">VÀNG</text><circle cx="36" cy="96" r="5" fill="#ef4444"/><circle cx="52" cy="96" r="5" fill="#3b82f6"/><circle cx="68" cy="96" r="5" fill="#facc15"/><circle cx="84" cy="96" r="5" fill="#22c55e"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'tim-cap-giong-het', duong: '/tim-cap-giong-het.html',
      ten: 'Tìm cặp giống hệt',
      moTa: 'Trong bầy rô-bốt chỉ có đúng hai con giống hệt nhau: so ăng-ten, đầu, mắt, miệng, ngực và màu để tìm ra; 3 cấp, 8 bàn mỗi lượt.',
      nhan: 'Quan sát chi tiết · 3 cấp', n1: '#22d3ee', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M44 50h32" stroke="#4ade80" stroke-width="3" stroke-dasharray="4 4"/><path d="M32 38v-8M88 38v-8M60 66v-7" stroke="#cbd5e1" stroke-width="2"/><circle cx="32" cy="28" r="3.5" fill="#fbbf24"/><circle cx="88" cy="28" r="3.5" fill="#fbbf24"/><circle cx="60" cy="57" r="3.5" fill="#f87171"/><g stroke="#0f172a" stroke-width="2"><rect x="20" y="38" width="24" height="24" rx="5" fill="#22d3ee"/><rect x="76" y="38" width="24" height="24" rx="5" fill="#22d3ee"/><circle cx="60" cy="80" r="13" fill="#f472b6"/></g><g fill="#0f172a"><circle cx="27" cy="48" r="2.6"/><circle cx="37" cy="48" r="2.6"/><circle cx="83" cy="48" r="2.6"/><circle cx="93" cy="48" r="2.6"/><rect x="52" y="74" width="5" height="5"/><rect x="63" y="74" width="5" height="5"/></g><path d="M27 55q5 4 10 0M83 55q5 4 10 0M54 86h12" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'quan-sat', ma: 'go-roi-day', duong: '/go-roi-day.html',
      ten: 'Gỡ rối dây',
      moTa: 'Dõi theo những sợi dây diều rối vào nhau để tìm xem bạn nhỏ nào cầm con diều nào; cấp cao có mây che dây và câu thử thách nối đủ các cặp.',
      nhan: 'Dò dây · 4 cấp · 8 câu/lượt', n1: '#f97316', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M34 38C34 66 86 58 86 88" fill="none" stroke="#f97316" stroke-width="3.2" stroke-linecap="round"/><path d="M60 38C60 66 34 58 34 88" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/><path d="M86 38C86 66 60 58 60 88" fill="none" stroke="#a3e635" stroke-width="3.2" stroke-linecap="round"/><path d="M34 20l9 10-9 10-9-10z" fill="#f97316" stroke="#fff" stroke-width="1.5"/><path d="M60 20l9 10-9 10-9-10z" fill="#38bdf8" stroke="#fff" stroke-width="1.5"/><path d="M86 20l9 10-9 10-9-10z" fill="#a3e635" stroke="#fff" stroke-width="1.5"/><circle cx="34" cy="94" r="7" fill="#fde68a" stroke="#fff" stroke-width="1.5"/><circle cx="60" cy="94" r="7" fill="#fde68a" stroke="#fff" stroke-width="1.5"/><circle cx="86" cy="94" r="7" fill="#fde68a" stroke="#fff" stroke-width="1.5"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'word-connect', duong: '/ghep-chu.html',
      ten: 'Ghép chữ cái thành từ',
      moTa: 'Vuốt nối các chữ cái trên vòng tròn để ghép thành từ tiếng Việt, tìm xong hiện từ có dấu; có xáo chữ và gợi ý.',
      nhan: 'Nối chữ · 30 màn', n1: '#f59e0b', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="60" cy="60" r="32" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/><circle cx="60" cy="36" r="10" fill="#f59e0b"/><text x="60" y="41" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="13">B</text><circle cx="82" cy="72" r="10" fill="#f59e0b"/><text x="82" y="77" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="13">A</text><circle cx="38" cy="72" r="10" fill="#f59e0b"/><text x="38" y="77" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="13">N</text><line x1="60" y1="36" x2="82" y2="72" stroke="#ffe15a" stroke-width="3"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'crossword', duong: '/o-chu.html',
      ten: 'Giải ô chữ theo gợi ý',
      moTa: 'Giải ô chữ hàng ngang, hàng dọc theo gợi ý: 6 bộ Công nghệ, Khoa học, Đời sống, Động vật, Thiên nhiên, Trường học.',
      nhan: 'Ô chữ · 6 bộ · 72 từ', n1: '#06b6d4', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="28" y="44" width="18" height="18" rx="3" fill="#06b6d4"/><rect x="50" y="44" width="18" height="18" rx="3" fill="#06b6d4"/><rect x="72" y="44" width="18" height="18" rx="3" fill="#06b6d4"/><rect x="50" y="22" width="18" height="18" rx="3" fill="#06b6d4"/><rect x="50" y="66" width="18" height="18" rx="3" fill="#06b6d4"/><text x="59" y="58" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="13">O</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'pictoword', duong: '/nhin-hinh-doan-chu.html',
      ten: 'Nhìn hình đoán chữ',
      moTa: 'Ghép nghĩa của 2 hình ảnh trực quan sinh động để đoán ra từ ghép tiếng Việt bí ẩn.',
      nhan: 'Đoán chữ · 50 hình', n1: '#10b981', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="14" y="14" width="92" height="92" rx="12" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><circle cx="42" cy="50" r="14" fill="#fbbf24"/><text x="60" y="55" text-anchor="middle" fill="#fff" font-weight="900" font-size="18">+</text><polygon points="78,38 88,62 68,62" fill="#3b82f6"/><rect x="30" y="74" width="60" height="18" rx="4" fill="#10b981"/><text x="60" y="87" text-anchor="middle" fill="#fff" font-family="Outfit" font-weight="900" font-size="11">ĐOÁN CHỮ</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'noi-tu', duong: '/noi-tu.html',
      ten: 'Nối từ',
      moTa: 'Chọn từ bắt đầu bằng tiếng cuối của từ trước: học sinh → sinh nhật → nhật ký… Rèn vốn từ và chính tả s/x, ch/tr, dấu thanh.',
      nhan: 'Vốn từ · chuỗi 10 bước · 3 cấp', n1: '#fbbf24', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="20" y="24" width="50" height="20" rx="10" fill="#fff7ed"/><rect x="24" y="28" width="19" height="12" rx="6" fill="#fbbf24"/><rect x="47" y="28" width="19" height="12" rx="6" fill="#f43f5e"/><path d="M61 44V52" stroke="#fde68a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="m56 49 5 6 5-6" stroke="#fde68a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="36" y="56" width="50" height="20" rx="10" fill="#fff7ed"/><rect x="40" y="60" width="19" height="12" rx="6" fill="#f43f5e"/><rect x="63" y="60" width="19" height="12" rx="6" fill="#22c55e"/><path d="M77 76V84" stroke="#fde68a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="m72 81 5 6 5-6" stroke="#fde68a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="52" y="88" width="50" height="20" rx="10" fill="#fff7ed"/><rect x="56" y="92" width="19" height="12" rx="6" fill="#22c55e"/><rect x="79" y="92" width="19" height="12" rx="6" fill="#38bdf8"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'tim-tu-khac-loai', duong: '/tim-tu-khac-loai.html',
      ten: 'Tìm từ khác loại',
      moTa: 'Trong 4 từ, tìm từ không cùng nhóm, có giải thích sau mỗi câu: từ sự vật quen thuộc đến từ loại, từ đồng nghĩa, từ láy.',
      nhan: 'Phân loại · 10 câu · giải thích', n1: '#38bdf8', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="22" y="24" width="34" height="24" rx="7" fill="#38bdf8"/><rect x="64" y="24" width="34" height="24" rx="7" fill="#38bdf8"/><rect x="22" y="56" width="34" height="24" rx="7" fill="#38bdf8"/><rect x="64" y="56" width="34" height="24" rx="7" fill="#f97316"/><path d="M29 36h20M71 36h20M29 68h20" stroke="#0c4a6e" stroke-width="3.5" stroke-linecap="round"/><path d="M71 68h20" stroke="#7c2d12" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="76" r="12" fill="none" stroke="#fff" stroke-width="4"/><path d="m89 85 9 9" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'ghep-tu-thanh-cau', duong: '/ghep-tu-thanh-cau.html',
      ten: 'Ghép từ thành câu',
      moTa: 'Sắp xếp các từ bị xáo trộn thành câu đúng: từ câu ngắn lớp 1 đến câu có cặp từ vì – nên, tuy – nhưng.',
      nhan: 'Sắp xếp câu · 3 cấp · 10 câu', n1: '#34d399', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="20" y="26" width="34" height="18" rx="6" fill="#fff"/><rect x="60" y="26" width="40" height="18" rx="6" fill="#fff"/><rect x="36" y="50" width="38" height="18" rx="6" fill="#fff"/><path d="M27 35h20M67 35h26M43 59h24" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/><path d="M60 72v8" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/><path d="m55 77 5 6 5-6" fill="none" stroke="#fde68a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="88" width="80" height="14" rx="7" fill="#34d399"/><path d="M28 95h14M48 95h22M76 95h16" stroke="#064e3b" stroke-width="3" stroke-linecap="round"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'doan-tu-tieng-anh', duong: '/doan-tu-tieng-anh.html',
      ten: 'Đoán từ tiếng Anh',
      moTa: 'Xem hình, đọc nghĩa, nghe phát âm rồi chọn chữ cái để cứu bóng bay; hơn 500 từ vựng tiếng Anh lớp 1–5 theo Unit.',
      nhan: 'Tiếng Anh · lớp 1–5 · theo Unit', n1: '#f472b6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><path d="M44 54 Q48 66 58 74 M76 50 Q72 64 62 74" fill="none" stroke="#cbd5e1" stroke-width="1.5"/><ellipse cx="44" cy="38" rx="12" ry="15" fill="#f472b6"/><ellipse cx="76" cy="34" rx="12" ry="15" fill="#60a5fa"/><ellipse cx="40" cy="33" rx="3" ry="5" fill="#fff" opacity=".45"/><ellipse cx="72" cy="29" rx="3" ry="5" fill="#fff" opacity=".45"/><rect x="52" y="72" width="16" height="12" rx="2" fill="#fbbf24"/><rect x="35" y="90" width="14" height="14" rx="3" fill="#fff"/><text x="42" y="101" text-anchor="middle" fill="#0f172a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="12">c</text><rect x="53" y="90" width="14" height="14" rx="3" fill="#fff" opacity=".8"/><rect x="71" y="90" width="14" height="14" rx="3" fill="#fff" opacity=".8"/></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'ghep-cau-tieng-anh', duong: '/ghep-cau-tieng-anh.html',
      ten: 'Ghép câu tiếng Anh',
      moTa: 'Sắp xếp các từ thành câu tiếng Anh theo mẫu câu lớp 1–5, có nghĩa tiếng Việt và phát âm; ôn cả năm, theo học kỳ hoặc từng Unit.',
      nhan: 'Tiếng Anh · lớp 1–5 · theo Unit', n1: '#38bdf8', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="18" y="28" width="84" height="28" rx="7" fill="#fffdf5" stroke="#fde68a" stroke-width="2"/><g font-family="Baloo 2, sans-serif" font-weight="800" font-size="12" text-anchor="middle"><rect x="23" y="34" width="14" height="16" rx="4" fill="#dbeafe"/><text x="30" y="46" fill="#1e3a8a">I</text><rect x="40" y="34" width="26" height="16" rx="4" fill="#dbeafe"/><text x="53" y="46" fill="#1e3a8a">like</text><rect x="69" y="34" width="26" height="16" rx="4" fill="#dbeafe"/><text x="82" y="46" fill="#1e3a8a">cats</text><text x="98" y="47" fill="#0f172a">.</text><g transform="rotate(-8 37 80)"><rect x="22" y="71" width="30" height="18" rx="5" fill="#fff"/><text x="37" y="84" fill="#0f172a">you</text></g><g transform="rotate(6 69 84)"><rect x="57" y="75" width="24" height="18" rx="5" fill="#fff"/><text x="69" y="88" fill="#0f172a">do</text></g><rect x="86" y="70" width="16" height="18" rx="5" fill="#e0e7ff"/><text x="94" y="83" fill="#4338ca">?</text></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'dong-nghia-trai-nghia', duong: '/dong-nghia-trai-nghia.html',
      ten: 'Đồng nghĩa – trái nghĩa',
      moTa: 'Nối các cặp từ có nghĩa giống nhau hoặc trái ngược nhau, có cả từ địa phương lợn – heo, ngô – bắp; hơn 150 cặp từ.',
      nhan: 'Nối cặp · 3 cấp · 20 cặp/lượt', n1: '#2dd4bf', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g fill="#fff"><rect x="20" y="28" width="30" height="16" rx="8"/><rect x="20" y="52" width="30" height="16" rx="8"/><rect x="20" y="76" width="30" height="16" rx="8"/><rect x="70" y="28" width="30" height="16" rx="8"/><rect x="70" y="52" width="30" height="16" rx="8"/><rect x="70" y="76" width="30" height="16" rx="8"/></g><path d="M50 36 L70 60" stroke="#2dd4bf" stroke-width="3.5" stroke-linecap="round"/><path d="M50 60 L70 84" stroke="#fb923c" stroke-width="3.5" stroke-linecap="round"/><path d="M50 84 L70 36" stroke="#f472b6" stroke-width="3.5" stroke-linecap="round"/><g fill="#0f2e72"><circle cx="50" cy="36" r="3.5"/><circle cx="70" cy="60" r="3.5"/><circle cx="50" cy="60" r="3.5"/><circle cx="70" cy="84" r="3.5"/><circle cx="50" cy="84" r="3.5"/><circle cx="70" cy="36" r="3.5"/></g></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'dat-dau-cau', duong: '/dat-dau-cau.html',
      ten: 'Đặt dấu câu',
      moTa: 'Chạm vào chỗ trống giữa các từ để đặt dấu chấm, dấu phẩy, dấu chấm hỏi, dấu chấm than; câu nào cũng có lời giải thích.',
      nhan: 'Tiếng Việt · 3 cấp · 65 câu', n1: '#f472b6', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><g fill="#fff"><rect x="22" y="30" width="26" height="12" rx="6"/><rect x="54" y="30" width="18" height="12" rx="6"/><rect x="22" y="56" width="18" height="12" rx="6"/><rect x="46" y="56" width="30" height="12" rx="6"/><rect x="22" y="82" width="30" height="12" rx="6"/></g><circle cx="84" cy="36" r="9" fill="#f472b6"/><text x="84" y="42" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="17" fill="#fff">,</text><circle cx="88" cy="62" r="9" fill="#38bdf8"/><text x="88" y="68" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="17" fill="#fff">?</text><circle cx="64" cy="88" r="9" fill="#facc15"/><text x="64" y="94" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="17" fill="#0f2e72">!</text><circle cx="88" cy="88" r="9" fill="#a3e635"/><text x="88" y="94" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="17" fill="#0f2e72">.</text></svg>'
    },
    {
      nhom: 'tu-duy', phanNhom: 'ngon-ngu', ma: 'cau-do-dan-gian', duong: '/cau-do-dan-gian.html',
      ten: 'Câu đố dân gian',
      moTa: 'Đọc câu đố dân gian quen thuộc về con vật, cây trái, đồ vật rồi chọn hình đáp án; có giải thích từng hình ảnh ví von và bộ sưu tập câu đố.',
      nhan: 'Đố vui · 3 cấp · 19 câu đố', n1: '#84cc16', n2: '#0f2e72',
      hinh: '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="12" y="12" width="96" height="96" rx="14" fill="#0f2e72" stroke="#7aa6f0" stroke-width="3"/><rect x="26" y="28" width="62" height="66" rx="4" fill="#fde7b0" stroke="#c99a4f" stroke-width="2"/><rect x="20" y="22" width="74" height="10" rx="5" fill="#e9c98b" stroke="#a87a35" stroke-width="2"/><rect x="20" y="90" width="74" height="10" rx="5" fill="#e9c98b" stroke="#a87a35" stroke-width="2"/><path d="M34 46h34M34 58h28M34 70h34M34 80h22" stroke="#a16207" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle cx="88" cy="68" r="15" fill="#84cc16" stroke="#fff" stroke-width="2.5"/><text x="88" y="76" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="22" fill="#fff">?</text></svg>'
    },
    {
      nhom: 'thu-vien', ma: 'sach-giao-khoa', trang: 'sgk', bieu: '📚', nen: '#fff0f1', mau: '#e5484d', nenBieu: '#ffdfe2',
      ten: 'Sách giáo khoa', moTa: 'Sách các môn theo chương trình mới',
      /* 25/12/2026: tạm ẩn Sách giáo khoa trên gochoctap.vn theo yêu cầu anh Hiền (AdSense), sẽ gắn ở nơi khác sau.
         Trang gia phả vẫn hiện. Bộ đọc sách, sheet SGK_Sach, tệp PDF trên Drive giữ nguyên. Hiện lại: xoá dòng dưới. */
      anTren: 'gochoctap'
    }
    /* 10/12/2026: 4 mục Truyện thiếu nhi, Kiến thức khoa học, Kỹ năng sống, Danh nhân tạm gỡ
       khỏi danh mục vì chưa có sách (AdSense coi là trang đang xây dựng). Mã trang 'tv' giữ nguyên,
       khi có sách thì thêm lại mục ở đây và trong CHUYEN_MUC_SEO của Deploy/seo_gochoctap.py. */
  ];

  /* Máy chủ Apps Script: danh mục môn và danh sách sách giáo khoa (lệnh dsSach) */
  var MAY_CHU = 'https://script.google.com/macros/s/'
    + 'AKfycbwzZKqLzO2A5pX-25h36nSwihcVWDOxYy-K5TiSvgEaXenEjsnXv2PoilWx6JDYnkdTMQ/exec';

  /* Chân trang: ảnh đồi cỏ, lâu đài, nền trong suốt; nút liên hệ đặt đè
     lên dải xanh (thêm trong dung(), khi trang có truyền lienHe) */
  var CHAN_SGK = '<div class="sgk-chan"><img src="/gc-sgk-footer.webp" alt="Học hôm nay – Vững tương lai"'
    + ' width="1643" height="277" loading="lazy">';

  /* ---------- Bộ đọc sách lật trang: thư viện và kho lưu trên máy ----------
     PDF.js (Mozilla) vẽ trang PDF, page-flip làm hiệu ứng lật sách. Chỉ tải
     khi mở sách lần đầu. Sách đã tải được cất trong IndexedDB của trình
     duyệt, lần sau mở ngay không phải tải lại. */
  var TV_DOC = {
    pdf: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.min.js',
    worker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.worker.min.js',
    lat: 'https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js'
  };
  var _napScript = {};
  function napScript(url) {
    if (!_napScript[url]) _napScript[url] = new Promise(function (ok, loi) {
      var s = document.createElement('script');
      s.src = url; s.async = true;
      s.onload = ok;
      s.onerror = function () { delete _napScript[url]; loi(new Error('Không tải được bộ đọc sách, kiểm tra mạng')); };
      document.head.appendChild(s);
    });
    return _napScript[url];
  }
  function napThuVienDoc() {
    return Promise.all([napScript(TV_DOC.pdf), napScript(TV_DOC.lat)]).then(function () {
      /* Worker ở tên miền khác: bọc qua blob để trình duyệt cho chạy */
      if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(
          new Blob(['importScripts("' + TV_DOC.worker + '");'], { type: 'application/javascript' }));
      }
    });
  }
  function moKho() {
    return new Promise(function (ok, loi) {
      if (!window.indexedDB) { loi(new Error('khong co kho')); return; }
      var r = indexedDB.open('gc-sgk', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('pdf'); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { loi(r.error); };
    });
  }
  function khoLay(k) {
    return moKho().then(function (db) {
      return new Promise(function (ok) {
        var t = db.transaction('pdf').objectStore('pdf').get(k);
        t.onsuccess = function () { ok(t.result || null); };
        t.onerror = function () { ok(null); };
      });
    }).catch(function () { return null; });
  }
  function khoCat(k, v) {
    return moKho().then(function (db) {
      return new Promise(function (ok) {
        var tx = db.transaction('pdf', 'readwrite');
        tx.objectStore('pdf').put(v, k);
        tx.oncomplete = ok; tx.onerror = ok; tx.onabort = ok;
      });
    }).catch(function () { });
  }
  /* Tiếng lật giấy: tiếng ồn ngắn qua bộ lọc, không cần tệp âm thanh */
  var _am = null;
  function tiengLat() {
    try {
      _am = _am || new (window.AudioContext || window.webkitAudioContext)();
      var n = Math.floor(_am.sampleRate * 0.32), b = _am.createBuffer(1, n, _am.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) { var t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2.2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 3))); }
      var src = _am.createBufferSource(), loc = _am.createBiquadFilter(), g = _am.createGain();
      src.buffer = b; loc.type = 'bandpass'; loc.frequency.value = 2200; loc.Q.value = 0.7; g.gain.value = 0.32;
      src.connect(loc); loc.connect(g); g.connect(_am.destination); src.start();
    } catch (e) { }
  }

  /* Biểu tượng theo tên môn (so khớp không dấu) */
  var BIEU_MON = [
    ['toan', '➗'], ['tieng viet', '📖'], ['ngu van', '✍️'], ['loi song', '🌱'], ['tu nhien', '🌏'],
    ['dao duc', '❤️'], ['am nhac', '🎵'], ['mi thuat', '🎨'], ['my thuat', '🎨'], ['the chat', '🏃'],
    ['tieng anh', '🔤'], ['tieng nga', '🇷🇺'], ['tieng trung', '🇨🇳'], ['tieng nhat', '🇯🇵'],
    ['tieng han', '🇰🇷'], ['tieng phap', '🇫🇷'], ['tieng duc', '🇩🇪'], ['khoa hoc', '🔬'],
    ['lich su', '🏛️'], ['dia li', '🗺️'], ['dia ly', '🗺️'], ['tin hoc', '💻'], ['cong nghe', '⚙️'],
    ['vat li', '⚛️'], ['vat ly', '⚛️'], ['hoa hoc', '🧪'], ['sinh hoc', '🧬'], ['trai nghiem', '🧭'],
    ['cong dan', '⚖️'], ['kinh te', '⚖️'], ['quoc phong', '🎖️']
  ];
  function bieuMon(m) {
    var k = String(m).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
    for (var i = 0; i < BIEU_MON.length; i++) if (k.indexOf(BIEU_MON[i][0]) >= 0) return BIEU_MON[i][1];
    return '📘';
  }

  /* Khoá API Google Drive, chỉ bật Drive API và chỉ chạy trên tên miền của
     trang (giới hạn trong Google Cloud). Có khoá thì bộ đọc lấy PDF thẳng từ
     Drive theo từng phần, thấy trang đầu sau vài giây. Để trống, hoặc Drive
     báo lỗi (file chưa chia sẻ công khai, khoá sai), thì tự lùi về cách tải
     trọn file qua Apps Script. */
  var KHOA_DRIVE = 'AIzaSyDnPAoX0PvFcDYfrADiOmWqP5ogRw-oUsA';

  /* Trang chủ mỗi khối hiện tối đa ngần này mục, còn lại xem trong "Xem thêm" */
  var TOI_DA_TRANG_CHU = 3;

  function trongNhom(ma) { return DS_MUC.filter(function (m) { return m.nhom === ma; }); }
  function timNhom(ma) { return DS_NHOM.filter(function (n) { return n.ma === ma; })[0]; }
  function timMuc(ma) { return DS_MUC.filter(function (m) { return m.ma === ma; })[0]; }

  /* ---------- Vẽ ---------- */
  var MUI_TEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"'
    + ' stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
  var MUI_LUI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"'
    + ' stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg>';
  var LH_DT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0'
    + ' 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17'
    + ' 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
  var LH_ZALO = '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 4.5C9.99 4.5 3.5 9.88 3.5 16.5c0 3.63 1.95 6.89 5.03 9.09-.24 2.13-1.08 4.18-2.06 5.45-.19.25-.02.61.29.59 2.75-.19 5.91-1.39 7.83-2.5 1.1.24 2.24.37 3.41.37 8.01 0 14.5-5.38 14.5-12S26.01 4.5 18 4.5z" fill="#fff"/>'
    + '<g fill="none" stroke="#0068ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.2 13h4.8l-4.8 6.5H14"/><circle cx="17.2" cy="17.5" r="2"/><path d="M19.2 15.5v4"/><path d="M21.4 12.8v6.7"/><circle cx="24.9" cy="17.5" r="2"/></g></svg>';
  var LH_MAIL = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h13A2.5 2.5 0 0 1 21 6.5v.37l-9 5.63-9-5.63V6.5zm0 2.66V17.5A2.5 2.5 0 0 0 5.5 20h13a2.5 2.5 0 0 0 2.5-2.5V9.16l-8.47 5.3a1 1 0 0 1-1.06 0L3 9.16z"/></svg>';

  function escLH(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (k) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k]; });
  }
  function khoiLienHe(lh) {
    if (!lh) return '';
    var so = String(lh.so || '').replace(/\s+/g, '');
    var soHien = so.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
    var zalo = lh.zalo === false ? '' : String(lh.zalo || so).replace(/\s+/g, '');
    var email = String(lh.email || '').trim();
    var nut = [];
    if (so) nut.push('<a class="gc-lh-nut dt" href="tel:' + escLH(so) + '" data-tip="Gọi ' + escLH(soHien) + '" title="Gọi ' + escLH(soHien) + '" aria-label="Gọi ' + escLH(soHien) + '"><i class="gc-lh-ic">' + LH_DT + '</i><em class="gc-lh-chu">Điện thoại</em></a>');
    if (zalo) nut.push('<a class="gc-lh-nut zalo" href="https://zalo.me/' + escLH(zalo) + '" target="_blank" rel="noopener noreferrer" data-tip="Zalo ' + escLH(soHien) + '" title="Zalo ' + escLH(soHien) + '" aria-label="Nhắn Zalo ' + escLH(soHien) + '"><i class="gc-lh-ic gc-lh-zalo">Zalo</i><em class="gc-lh-chu">Zalo</em></a>');
    if (email) nut.push('<a class="gc-lh-nut mail" href="mailto:' + escLH(email) + '" data-tip="' + escLH(email) + '" title="Email ' + escLH(email) + '" aria-label="Gửi email ' + escLH(email) + '"><i class="gc-lh-ic">' + LH_MAIL + '</i><em class="gc-lh-chu">Email</em></a>');
    if (!nut.length) return '';
    /* 30/11: viên thuốc gồm chữ "Hỗ trợ" + 3 nút (gọi, Zalo, email); bỏ chữ "Liên hệ / tên" */
    return '<div class="gc-lien chi-nut" role="group" aria-label="Hỗ trợ' + (lh.ten ? ' – ' + escLH(lh.ten) : '') + '">'
      + '<span class="gc-lh-nhan" aria-hidden="true">Hỗ trợ</span>'
      + '<div class="gc-lh-ds">' + nut.join('') + '</div></div>';
  }

  /* Thẻ trò chơi, dùng ở trang chủ (gọn) và trang con (rộng, có nút Chơi ngay) */
  function theMuc(m, rong) {
    return '<button class="gc-the' + (rong ? ' rong' : '') + (m.sap ? ' sap' : '') + '"'
      + (m.sap ? ' disabled aria-disabled="true"' : ' data-ma="' + m.ma + '"') + '>'
      + '<span class="gc-hinh" style="--n1:' + m.n1 + ';--n2:' + m.n2 + '">' + m.hinh + '</span>'
      + '<span class="gc-noi"><b>' + m.ten + '</b><small>' + m.moTa + '</small>'
      /* Trang con đã có nút ghi "Sắp ra mắt", không lặp nhãn */
      + (rong && m.sap ? '' : '<em>' + m.nhan + '</em>')
      + (rong ? '<i class="gc-choi">' + (m.sap ? 'Sắp ra mắt' : 'Chơi ngay ' + MUI_TEN) + '</i>' : '')
      + '</span></button>';
  }

  /* Ô chủ đề sách */
  function oSach(m) {
    return '<button class="gc-sach' + (m.sap ? ' sap' : '') + '" style="--nen:' + m.nen
      + ';--mau:' + m.mau + ';--nen-bieu:' + m.nenBieu + '"'
      + (m.sap ? ' disabled aria-disabled="true"' : ' data-ma="' + m.ma + '"') + '>'
      + '<span class="gc-sach-bieu">' + m.bieu + '</span>'
      + '<span class="gc-noi"><b>' + m.ten + '</b><small>' + m.moTa + '</small>'
      + '</span>'
      /* Chưa có nội dung thì gắn nhãn nhỏ ở mép trên ô */
      + (m.sap ? '<em class="gc-sap">Sắp ra mắt</em>' : '')
      + '<span class="gc-mui">' + MUI_TEN + '</span>'
      + '</button>';
  }

  function dauKhoi(n, coXemThem) {
    /* Tab đậm màu vát mép phải chứa biểu tượng và tên khối, khẩu hiệu nằm trên nền nhạt */
    return '<div class="gc-dau"><span class="gc-tab"><span class="gc-bieu" aria-hidden="true">' + n.bieu + '</span>'
      + '<h2>' + n.ten + '</h2></span><span class="gc-khau">' + n.khau + '</span>'
      + (coXemThem ? '<button class="gc-xem" data-xem="' + n.ma + '">Xem thêm ' + MUI_TEN + '</button>' : '')
      + '</div>';
  }

  function khoi(n) {
    var ds = trongNhom(n.ma);
    if (n.kieu === 'sach') {
      return '<section class="gc-khoi ' + n.mau + ' gc-khoi-sach">' + dauKhoi(n, true)
        + '<div class="gc-luoi-sach">' + ds.map(oSach).join('') + '</div></section>';
    }
    var dsHien = ds.slice(0, TOI_DA_TRANG_CHU);
    // Khối Học tập ngoài trang chủ mặc định hiển thị: Toán lớp 1, Toán lớp 2, Luyện nghe Tiếng Anh
    if (n.ma === 'hoc-tap') {
      var dsHocTapMacDinh = ['toan-lop-1', 'toan-lop-2', 'tieng-anh-nghe'];
      var dsLocHT = dsHocTapMacDinh.map(function (ma) { return timMuc(ma); }).filter(Boolean);
      if (dsLocHT.length === 3) dsHien = dsLocHT;
    }
    // Khối Trò chơi tư duy ngoài trang chủ mặc định hiển thị 3 trò: Giải cứu xe cảnh sát, Sudoku, Tô màu theo số (25/11: thay Tìm điểm khác biệt)
    if (n.ma === 'tu-duy') {
      var dsTroMacDinh = ['xe-canh-sat', 'sudoku', 'to-mau'];
      var dsLoc = dsTroMacDinh.map(function (ma) { return timMuc(ma); }).filter(Boolean);
      if (dsLoc.length === 3) dsHien = dsLoc;
    }
    return '<section class="gc-khoi ' + n.mau + '">' + dauKhoi(n, true)
      + '<div class="gc-luoi">' + dsHien.map(function (m) { return theMuc(m, false); }).join('')
      + '</div></section>';
  }

  /* ---------- Dựng trang ---------- */
  /**
   * tc (tuỳ chọn):
   *   tieuDe, moTa  chữ ở đầu trang
   *   tenTrang      ghép vào tiêu đề trình duyệt
   *   tieuDeGoc     tiêu đề trình duyệt ở trang chủ (chuỗi hoặc hàm)
   *   lienHe        { ten, so, zalo, email } hiện ở chân trang
   *   lichSu        true thì trang con và từng trò có đường dẫn riêng (#hoc-tap,
   *                 #toan-lop-1) và nút quay lại của điện thoại dùng được. Trang
   *                 gia phả tự lo đường dẫn cho các mục của nó nên để false.
   *   maTrang       mã trang ('gochoctap'). Mục nào trong DS_MUC ghi anTren trùng mã này thì không có ở trang đó.
   */
  function dung(vung, tc) {
    tc = tc || {};
    /* Mục tạm ẩn ở trang này: bỏ khỏi danh mục, nhóm nào hết mục thì bỏ cả nhóm (menu, khối trang chủ, đường dẫn
       /thu-vien, /sach-giao-khoa, #sgk-…, #tv-… đều không còn). Trang khác không đổi. */
    if (tc.maTrang) {
      for (var iAn = DS_MUC.length - 1; iAn >= 0; iAn--) if (DS_MUC[iAn] && DS_MUC[iAn].anTren === tc.maTrang) DS_MUC.splice(iAn, 1);   // DS_MUC có ô trống (dấu phẩy thừa) nên phải kiểm
      for (var iNh = DS_NHOM.length - 1; iNh >= 0; iNh--) if (!trongNhom(DS_NHOM[iNh].ma).length) DS_NHOM.splice(iNh, 1);
    }
    var coSGK = !!timMuc('sach-giao-khoa'), coThuVien = !!timNhom('thu-vien');
    var lh = tc.lienHe;
    /* Khối 3 nút liên hệ, dùng chung cho chân trang chính và trang Sách giáo khoa */
    var NUT_LH = khoiLienHe(lh);
    var CHAN = CHAN_SGK + NUT_LH + '</div>';

    vung.innerHTML =
      '<div class="gc-trang" id="gcChu">'
      /* Đầu trang là ảnh banner (đã có sẵn chữ). Tiêu đề và mô tả vẫn để dạng
         chữ ẩn cho máy tìm kiếm và trình đọc màn hình. */
      + '<header class="gc-hero">'
      + '<img class="gc-banner" src="/gc-banner.webp" alt="" width="1755" height="184">'
      + '<h1 class="gc-an">' + (tc.tieuDe || 'Góc ôn tập') + '</h1>'
      + '<p class="gc-an">' + (tc.moTa || 'Vừa chơi vừa học cho các con. Chọn một trò để bắt đầu.') + '</p>'
      + '</header>'
      + '<main class="gc-than">'
      + '<div class="gc-hai">' + DS_NHOM.filter(function (n) { return n.kieu === 'the'; }).map(khoi).join('') + '</div>'
      + DS_NHOM.filter(function (n) { return n.kieu === 'sach'; }).map(khoi).join('')
      + '</main>'
      /* Chân trang là ảnh footer (đã có sẵn khẩu hiệu), khối liên hệ đặt đè lên */
      + '<footer class="gc-chan">'
      + '<img class="gc-footer" src="/gc-footer.webp" alt="Học hôm nay – Vững tương lai" width="1755" height="154" loading="lazy">'
      + NUT_LH
      + '</footer>'
      + '</div>'
      + '<div class="gc-trang gc-trang-con" id="gcCon" hidden></div>'
      /* Thanh trên khung chơi: phải KÉO núm sang trái hết thanh mới thoát,
         chạm nhầm không thoát. Tránh bé bấm nhầm ra ngoài khi đang chơi. */
      + '<div class="khung-game" id="khungBoc" hidden>'
      + '<div class="ve-game">'
      + '<div class="vg-ray" id="vgRay">'
      + '<span class="vg-chu" id="vgChu">' + MUI_LUI + MUI_LUI + ' Kéo sang trái để về <b id="chuVeGame">Góc ôn tập</b></span>'
      + '<span class="vg-day" id="vgDay"></span>'
      + '<button class="vg-num" id="nutVeGame" aria-label="Kéo sang trái để thoát trò chơi">' + MUI_LUI + '</button>'
      + '</div>'
      + '</div>'
      + '</div>'
      /* Nút về đầu trang, hiện khi đã cuộn xuống sâu */
      + '<button class="gc-len-dau" id="gcLenDau" aria-label="Về đầu trang" title="Về đầu trang">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"'
      + ' stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>';

    var chu = vung.querySelector('#gcChu');
    var con = vung.querySelector('#gcCon');
    var boc = vung.querySelector('#khungBoc');
    var khung = null;
    var khungDangHuy = null, henHuyKhung = 0;
    var nhomDangXem = null;       // trang con đang mở, để chơi xong quay về đúng chỗ
    var veTrangNgoai = null;      // trang ngoài (/lop-1..5) để thanh kéo trả về đúng lớp
    var locNho = {};              // bộ lọc đang chọn của từng trang con (Logic, Trí nhớ…)

    /* Giao diện mới (giao-dien-2.js): trang truyền gd2: true thì trang chủ và ba
       trang con Học tập, Trò chơi tư duy, Thư viện sách do GiaoDien2 vẽ.
       Điều hướng, khung chơi, thư viện sách bên dưới vẫn dùng chung. */
    function duongClean(d) {
      if (!d) return '/';
      return String(d).replace(/\/index\.html$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
    }
    function urlCua(trangThai) {
      if (!tc.cleanUrl) return trangThai ? '#' + trangThai : location.pathname + location.search;
      if (!trangThai) return '/';
      var m = timMuc(trangThai);
      if (m && m.duong) return duongClean(m.duong);
      if (trangThai.indexOf('sgk-') === 0) return '/sach-giao-khoa#' + encodeURIComponent(trangThai);
      if (trangThai.indexOf('tv-') === 0) {
        var gocTv = (nhomDangXem && laTV(nhomDangXem) && nhomDangXem.indexOf('tv-') !== 0) ? nhomDangXem : 'thu-vien';
        return '/' + gocTv + '#' + encodeURIComponent(trangThai);
      }
      return '/' + encodeURIComponent(trangThai);
    }
    function docThamSoMo() {
      var mo = '', ve = '';
      try {
        var sp = new URLSearchParams(location.search || '');
        mo = (sp.get('mo') || '').trim();
        ve = (sp.get('ve') || '').trim();
      } catch (e) {
        var q = (location.search || '').replace(/^\?/, '').split('&');
        for (var i = 0; i < q.length; i++) {
          var kv = q[i].split('=');
          if (kv[0] === 'mo') try { mo = decodeURIComponent(kv[1] || '').trim(); } catch (e2) {}
          if (kv[0] === 've') try { ve = decodeURIComponent(kv[1] || '').trim(); } catch (e3) {}
        }
      }
      return { mo: mo, ve: ve };
    }
    function timMaTuSlug(seg) {
      if (!seg) return '';
      if (timMuc(seg) || timNhom(seg) || laSGK(seg) || laTV(seg)) return seg;
      for (var i = 0; i < DS_MUC.length; i++) {
        if (DS_MUC[i] && DS_MUC[i].duong && duongClean(DS_MUC[i].duong).slice(1) === seg) return DS_MUC[i].ma;
      }
      return '';
    }
    function docTrangThaiTuUrl() {
      var ts = docThamSoMo();
      if (ts.mo) {
        var maMo = timMaTuSlug(ts.mo.replace(/\/+$/, '').replace(/\.html$/i, '').replace(/^\/+/, ''));
        if (maMo) return maMo;
      }
      var h = '';
      try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { h = ''; }
      if (!tc.cleanUrl) return h;
      if (h) return h;
      var p = location.pathname.replace(/\/+$/, '').replace(/\.html$/i, '');
      var seg = p.slice(1);
      if (!seg || seg === 'index') return '';
      if (seg === 'tro-choi') return 'tu-duy';
      return timMaTuSlug(seg);
    }
    function capCanonical(trangThai) {
      if (!tc.cleanUrl) return;
      var link = document.querySelector('link[rel="canonical"]');
      if (!link) return;
      var u = urlCua(trangThai).split('#')[0] || '/';
      link.setAttribute('href', 'https://gochoctap.vn' + (u === '/' ? '/' : u));
    }

    var g2 = (tc.gd2 && window.GiaoDien2) ? window.GiaoDien2({
      vung: vung, chu: chu, con: con, tc: tc, di: di, veLai: veLai, ganMo: ganMo, locNho: locNho,
      urlCua: urlCua, trongNhom: trongNhom, timNhom: timNhom, timMuc: timMuc,
      PHAN_MON_HOCTAP: PHAN_MON_HOCTAP, PHAN_NHOM_TUDUY: PHAN_NHOM_TUDUY, MAY_CHU: MAY_CHU
    }) : null;
    if (g2) g2.veChu();

    function tieuDeGoc() {
      return typeof tc.tieuDeGoc === 'function' ? tc.tieuDeGoc() : (tc.tieuDeGoc || document.title);
    }
    function lenDau() { vung.scrollTop = 0; window.scrollTo(0, 0); }

    /* Nhớ vị trí cuộn của từng màn (trang chủ, trang con, danh sách sách).
       Vào một trò hay một cuốn sách rồi quay ra thì về đúng chỗ đang xem,
       không bị đưa lên đầu trang. Trang gia phả cuộn trong khung vùng, trang
       Góc học tập cuộn cả cửa sổ, nên đọc và đặt cả hai. */
    var viTri = {};
    var dangXem = '';            // màn danh sách đang hiện ('' trang chủ, null đang trong trò chơi)
    function viTriHienTai() {
      return Math.max(vung.scrollTop || 0, window.pageYOffset || document.documentElement.scrollTop || 0);
    }
    /* Đặt lại vị trí. Nội dung (ảnh, danh sách tải sau) có thể chưa đủ cao
       nên thử lại vài lần; người dùng tự cuộn giữa chừng thì thôi. */
    function denViTri(y) {
      var lan = 0, daDat = -1;
      (function thu() {
        if (daDat >= 0 && Math.abs(viTriHienTai() - daDat) > 3) return;
        vung.scrollTop = y; window.scrollTo(0, y);
        daDat = viTriHienTai();
        if (Math.abs(daDat - y) > 2 && lan++ < 10) setTimeout(thu, lan < 3 ? 50 : 180);
      })();
    }
    /* Nút tròn về đầu trang: hiện khi đã cuộn xuống, ẩn khi đang chơi trò; tránh đè khối liên hệ ở đáy */
    var nutLen = vung.querySelector('#gcLenDau');
    function capNutLen() {
      var hien = boc.hidden && viTriHienTai() > 480;
      nutLen.classList.toggle('hien', hien);
      var ganDay = false;
      if (hien) {
        var list = vung.querySelectorAll('.g2-lien, .gc-lien');
        for (var i = 0; i < list.length; i++) {
          var r = list[i].getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > window.innerHeight - 120) {
            ganDay = true;
            break;
          }
        }
      }
      nutLen.classList.toggle('gan-day', ganDay);
    }
    nutLen.onclick = function () {
      try { vung.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { vung.scrollTop = 0; }
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    };
    vung.addEventListener('scroll', capNutLen, { passive: true });
    window.addEventListener('scroll', capNutLen, { passive: true });

    /* Trang con: đủ các mục của một khối */
    function veNhom(n) {
      if (g2) { g2.veNhom(n); return; }
      var ds = trongNhom(n.ma);
      /* Quay lại trang con thì giữ đúng bộ lọc đã chọn, vị trí cuộn mới khớp */
      var locDangChon = locNho[n.ma] || 'tat-ca';

      function taoNoiDungThan(loc) {
        if (n.kieu === 'sach') {
          return '<div class="gc-luoi-sach rong">' + ds.map(oSach).join('') + '</div>';
        }
        if (n.ma === 'hoc-tap') {
          var htmlThan = '';
          if (loc === 'tat-ca') {
            PHAN_MON_HOCTAP.forEach(function (pm) {
              var dsCon = ds.filter(function (m) { return m.mon === pm.ma; });
              if (dsCon.length > 0) {
                htmlThan += '<div class="gc-cum-nhom">'
                  + '<div class="gc-tieu-cum">' + pm.bieu + ' ' + pm.ten + ' (' + dsCon.length + ' mục)</div>'
                  + '<div class="gc-luoi rong">' + dsCon.map(function (m) { return theMuc(m, true); }).join('') + '</div>'
                  + '</div>';
              }
            });
            return htmlThan;
          } else {
            var dsLoc = ds.filter(function (m) { return m.mon === loc; });
            return '<div class="gc-luoi rong">' + dsLoc.map(function (m) { return theMuc(m, true); }).join('') + '</div>';
          }
        }
        if (n.ma === 'tu-duy') {
          var htmlThan = '';
          if (loc === 'tat-ca') {
            PHAN_NHOM_TUDUY.forEach(function (pn) {
              var dsCon = ds.filter(function (m) { return m.phanNhom === pn.ma; });
              if (dsCon.length > 0) {
                htmlThan += '<div class="gc-cum-nhom">'
                  + '<div class="gc-tieu-cum">' + pn.bieu + ' ' + pn.ten + ' (' + dsCon.length + ' trò)</div>'
                  + '<div class="gc-luoi rong">' + dsCon.map(function (m) { return theMuc(m, true); }).join('') + '</div>'
                  + '</div>';
              }
            });
            return htmlThan;
          } else {
            var dsLoc = ds.filter(function (m) { return m.phanNhom === loc; });
            return '<div class="gc-luoi rong">' + dsLoc.map(function (m) { return theMuc(m, true); }).join('') + '</div>';
          }
        }
        return '<div class="gc-luoi rong">' + ds.map(function (m) { return theMuc(m, true); }).join('') + '</div>';
      }

      var coBoLoc = (n.ma === 'tu-duy' || n.ma === 'hoc-tap');
      var dsPhanNhomHienTai = (n.ma === 'hoc-tap') ? PHAN_MON_HOCTAP : PHAN_NHOM_TUDUY;
      var tieuDeDrawerT1 = (n.ma === 'hoc-tap') ? 'CỔNG HỌC TẬP KIẾN THỨC' : 'CỔNG TRÒ CHƠI TƯ DUY';
      var tieuDeDrawerT2 = (n.ma === 'hoc-tap') ? 'HỆ THỐNG GIÁO DỤC 5SU' : 'HỆ THỐNG TRÍ TUỆ 5SU';
      var bieuDrawer = (n.ma === 'hoc-tap') ? '🎓' : '🧠';
      var tenTatCa = (n.ma === 'hoc-tap') ? 'Tất cả môn học' : 'Tất cả';

      var htmlThanhLoc = '';
      var htmlDrawer = '';

      if (coBoLoc) {
        // Nơi chọn duy nhất trên Desktop: Thanh Tabs dạng Floating Capsule Dock siêu xịn trên 1 dòng duy nhất
        htmlThanhLoc = '<div class="gc-tabs-dock-wrapper">'
          + '<div class="gc-thanh-loc gc-tabs-desktop-only" role="tablist">'
          + '<button class="gc-btn-loc dang-chon" data-loc="tat-ca" role="tab" aria-selected="true">'
          + '<span class="gc-tab-icon">🌟</span><span class="gc-tab-name">' + tenTatCa + '</span>'
          + '<span class="gc-tab-badge">' + ds.length + '</span>'
          + '</button>'
          + dsPhanNhomHienTai.map(function (pn) {
              var count = (n.ma === 'hoc-tap')
                ? ds.filter(function (m) { return m.mon === pn.ma; }).length
                : ds.filter(function (m) { return m.phanNhom === pn.ma; }).length;
              var tenNhan = pn.tenTab || pn.ten;
              return '<button class="gc-btn-loc" data-loc="' + pn.ma + '" role="tab" aria-selected="false" title="' + pn.ten + '">'
                + '<span class="gc-tab-icon">' + pn.bieu + '</span><span class="gc-tab-name">' + tenNhan + '</span>'
                + '<span class="gc-tab-badge">' + count + '</span>'
                + '</button>';
            }).join('')
          + '</div>'
          + '</div>';

        // Nơi chọn duy nhất trên Mobile: Drawer Menu Modal xanh Navy
        htmlDrawer = '<div class="gc-drawer-overlay" id="gcDrawerOverlay" hidden>'
          + '<div class="gc-drawer-backdrop" id="gcDrawerBackdrop"></div>'
          + '<div class="gc-drawer-box">'
          + '<div class="gc-drawer-header">'
          + '<div class="gc-drawer-brand">'
          + '<span class="gc-drawer-badge-circle">' + bieuDrawer + '</span>'
          + '<div class="gc-drawer-titles">'
          + '<div class="gc-drawer-t1">' + tieuDeDrawerT1 + '</div>'
          + '<div class="gc-drawer-t2">' + tieuDeDrawerT2 + '</div>'
          + '</div>'
          + '</div>'
          + '<button class="gc-drawer-close-orange" id="gcDrawerClose" aria-label="Đóng menu">'
          + '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
          + '</button>'
          + '</div>'
          + '<div class="gc-drawer-nav-card">'
          + '<button class="gc-drawer-nav-item dang-chon" data-loc="tat-ca">'
          + '<span class="gc-dni-title">TRANG CHỦ / ' + tenTatCa.toUpperCase() + '</span>'
          + '<span class="gc-dni-count">' + ds.length + '</span>'
          + '</button>'
          + dsPhanNhomHienTai.map(function (pn) {
              var count = (n.ma === 'hoc-tap')
                ? ds.filter(function (m) { return m.mon === pn.ma; }).length
                : ds.filter(function (m) { return m.phanNhom === pn.ma; }).length;
              return '<button class="gc-drawer-nav-item" data-loc="' + pn.ma + '">'
                + '<span class="gc-dni-title">' + pn.ten.toUpperCase() + '</span>'
                + '<span class="gc-dni-count">' + count + '</span>'
                + '</button>';
            }).join('')
          + '</div>'
          + '</div>'
          + '</div>';
      }

      // Nút Hamburger chỉ hiện trên Mobile
      var nutHamburgerHtml = coBoLoc
        ? '<button class="gc-btn-hamburger-mobile-only" id="gcBtnHamburger" aria-label="Mở menu danh mục">'
          + '<span class="gc-ham-line"></span>'
          + '<span class="gc-ham-line"></span>'
          + '<span class="gc-ham-line"></span>'
          + '</button>'
        : '';

      con.innerHTML =
        '<div class="gc-con-dau ' + n.mau + '">'
        + '<div class="gc-con-dau-top">'
        + '<button class="gc-lui" id="gcLui">' + MUI_LUI + 'Góc ôn tập</button>'
        + nutHamburgerHtml
        + '</div>'
        + '<div class="gc-con-tieu"><span class="gc-bieu">' + n.bieu + '</span>'
        + '<div><h1>' + n.ten + '</h1><p>' + n.khau + '</p></div></div>'
        + '<span class="gc-dem">' + ds.length + ' mục</span>'
        + '</div>'
        + '<div class="gc-con-than">'
        + htmlThanhLoc
        + '<div id="gcThanNoiDung">' + taoNoiDungThan(locDangChon) + '</div>'
        + '</div>'
        + htmlDrawer;

      con.querySelector('#gcLui').onclick = veLai;

      if (coBoLoc) {
        var drawerEl = con.querySelector('#gcDrawerOverlay');
        var btnHam = con.querySelector('#gcBtnHamburger');
        var btnCloseDrawer = con.querySelector('#gcDrawerClose');
        var backdropDrawer = con.querySelector('#gcDrawerBackdrop');

        function moDrawer(mo) {
          if (!drawerEl) return;
          if (mo) {
            drawerEl.hidden = false;
            setTimeout(function () { drawerEl.classList.add('open'); }, 10);
            document.body.style.overflow = 'hidden';
          } else {
            drawerEl.classList.remove('open');
            setTimeout(function () { drawerEl.hidden = true; }, 260);
            document.body.style.overflow = '';
          }
        }

        if (btnHam) btnHam.onclick = function () { moDrawer(true); };
        if (btnCloseDrawer) btnCloseDrawer.onclick = function () { moDrawer(false); };
        if (backdropDrawer) backdropDrawer.onclick = function () { moDrawer(false); };

        function capNhatLoc(loc) {
          locDangChon = loc;
          locNho[n.ma] = loc;
          // Đồng bộ Desktop tabs
          con.querySelectorAll('.gc-btn-loc').forEach(function (b) {
            var chon = b.dataset.loc === loc;
            b.classList.toggle('dang-chon', chon);
            b.setAttribute('aria-selected', chon ? 'true' : 'false');
          });
          // Đồng bộ Drawer items
          con.querySelectorAll('.gc-drawer-nav-item').forEach(function (b) {
            b.classList.toggle('dang-chon', b.dataset.loc === loc);
          });

          var thanEl = con.querySelector('#gcThanNoiDung');
          if (thanEl) {
            thanEl.classList.remove('gc-tab-switching');
            void thanEl.offsetWidth; // ép trình duyệt tính lại để kích hoạt lại animation
            thanEl.innerHTML = taoNoiDungThan(locDangChon);
            thanEl.classList.add('gc-tab-switching');
            ganMo(thanEl);
          }
        }

        // Bắt sự kiện Desktop Buttons
        con.querySelectorAll('.gc-btn-loc').forEach(function (btn) {
          btn.onclick = function () { capNhatLoc(btn.dataset.loc); };
        });

        // Bắt sự kiện Mobile Drawer Items
        con.querySelectorAll('.gc-drawer-nav-item').forEach(function (btn) {
          btn.onclick = function () {
            capNhatLoc(btn.dataset.loc);
            moDrawer(false);
            window.scrollTo({ top: con.offsetTop || 0, behavior: 'smooth' });
          };
        });
        /* Trước đó đang ở một nhóm (Logic, Trí nhớ…) thì sáng lại đúng tab đó */
        if (locDangChon !== 'tat-ca') capNhatLoc(locDangChon);
      }

      ganMo(con);
    }

    /* Mở khung chơi. Mỗi lần tạo khung mới với sẵn địa chỉ rồi mới gắn vào
       trang; không đổi địa chỉ của khung có sẵn, vì như thế trình duyệt ghi
       thêm một bước lịch sử cho khung và nút quay lại phải bấm hai lần. */
    function moGame(m) {
      if (m && m.moTrucTiep) { window.location.href = m.moTrucTiep; return; }
      if (khungDangHuy) { clearTimeout(henHuyKhung); henHuyKhung = 0; try { khungDangHuy.src = 'about:blank'; } catch (e) {} if (khungDangHuy.parentNode) khungDangHuy.remove(); khungDangHuy = null; }
      if (khung) khung.remove();
      khung = document.createElement('iframe');
      khung.id = 'khungGame';
      khung.title = m.ten;
      khung.setAttribute('allowfullscreen', '');
      khung.src = m.duong + '?v=' + BAN_GAME;
      boc.appendChild(khung);
      vung.querySelector('#chuVeGame').textContent = veTrangNgoai ? veTrangNgoai.ten : (nhomDangXem ? timNhom(nhomDangXem).ten : 'Góc ôn tập');
      vung.querySelector('#nutVeGame').style.transform = '';
      chu.hidden = true; con.hidden = true; boc.hidden = false;
      document.title = m.ten + (tc.tenTrang ? ' – ' + tc.tenTrang : '');
      capCanonical(m.ma);
    }

    /* Gỡ khung trò chơi tách khỏi sự kiện chạm/click của chính iframe để mobile
       (đặc biệt iOS WebKit) không kẹt lớp bắt chạm sau khi iframe bị huỷ. */
    function huyKhung() {
      if (khungDangHuy) {
        clearTimeout(henHuyKhung); henHuyKhung = 0;
        try { khungDangHuy.src = 'about:blank'; } catch (e) {}
        if (khungDangHuy.parentNode) khungDangHuy.remove();
        khungDangHuy = null;
      }
      if (!khung) return;
      var cu = khung;
      khung = null;
      cu.removeAttribute('id');
      cu.style.pointerEvents = 'none';
      boc.hidden = true;
      khungDangHuy = cu;
      henHuyKhung = setTimeout(function () {
        henHuyKhung = 0;
        if (khungDangHuy === cu) khungDangHuy = null;
        try { cu.src = 'about:blank'; } catch (e) {}
        if (cu.parentNode) cu.remove();
      }, 60);
    }

    function danhThucVung() {
      try { window.focus(); } catch (e) {}
      var ov = vung.style.overflowY;
      vung.style.overflowY = 'hidden';
      void vung.offsetHeight;
      vung.style.overflowY = ov;
    }

    function hien(trangThai, cachDen) {
      /* trangThai: '' (trang chủ), mã khối, hoặc mã trò chơi.
         cachDen 've' (quay lại): về vị trí cuộn đã nhớ của màn đó; còn lại lên đầu. */
      if (dangXem !== null) viTri[dangXem] = viTriHienTai();
      var dangCoKhung = Boolean(khung && !(timMuc(trangThai) && timMuc(trangThai).duong));
      if (dangCoKhung) huyKhung();
      var m = timMuc(trangThai), n = timNhom(trangThai);
      if (m && m.duong && !m.sap) { dangXem = null; moGame(m); capNutLen(); return; }
      dangXem = trangThai || '';
      var cuon = function () {
        if (cachDen === 've' && viTri[dangXem]) denViTri(viTri[dangXem]); else lenDau();
        capNutLen();
        if (dangCoKhung) danhThucVung();
      };
      boc.hidden = true;
      if (g2) { con.className = 'gc-trang gc-trang-con'; g2.capTaiKhoan(); }   // bỏ lớp của trang con giao diện mới, cập nhật góc tài khoản
      con.classList.toggle('sgk-nen', laSGK(trangThai) || laTV(trangThai));
      if (boDoc) { boDoc.huy(); boDoc = null; }
      if (laSGK(trangThai) || laTV(trangThai)) {
        veSGK(trangThai);
        chu.hidden = true; con.hidden = false;
        capCanonical(trangThai);
        cuon();
        return;
      }
      if (n) {
        nhomDangXem = n.ma;
        veNhom(n);
        chu.hidden = true; con.hidden = false;
        document.title = n.ten + (tc.tenTrang ? ' – ' + tc.tenTrang : '');
        capCanonical(n.ma);
      } else {
        nhomDangXem = null;
        con.hidden = true; chu.hidden = false;
        document.title = tieuDeGoc();
        capCanonical('');
      }
      cuon();
    }

    /* Đi tới một trạng thái. Có lichSu thì ghi thành một bước lịch sử
       (day: do trang này thêm, lùi được mà không rời trang). */
    function di(trangThai) {
      veTrangNgoai = null;
      if (tc.lichSu) history.pushState({ gc: trangThai, day: true }, '', urlCua(trangThai));
      hien(trangThai);
    }

    /* Quay lại một bậc: trò chơi về trang con (nếu mở từ đó) hoặc trang chủ */
    function veLai() {
      if (!boc.hidden && veTrangNgoai) { window.location.href = veTrangNgoai.url; return; }
      var dich = boc.hidden ? '' : (nhomDangXem || '');
      /* Không dùng history.back(): Safari có thể ghi bước lịch sử cho khung trò
         chơi, khi đó lùi lại chỉ làm khung trò chơi lùi còn trang ngoài đứng
         yên, bấm hay kéo đều như không có tác dụng. Chuyển thẳng tới đích rồi
         sửa địa chỉ trên thanh trình duyệt cho khớp. */
      if (tc.lichSu) history.replaceState({ gc: dich, day: false }, '', urlCua(dich));
      hien(dich, 've');
    }

    function ganMo(goc) {
      goc.querySelectorAll('[data-ma]').forEach(function (b) {
        b.onclick = function (e) {
          if (b.tagName === 'A' && e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
          if (e) e.preventDefault();
          di(b.dataset.ma);
        };
      });
      goc.querySelectorAll('[data-xem]').forEach(function (b) {
        b.onclick = function (e) {
          if (b.tagName === 'A' && e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1)) return;
          if (e) e.preventDefault();
          di(b.dataset.xem);
        };
      });
    }
    ganMo(chu);
    ganThanhKeo();
    canTranhSach();

    /* Tranh thư viện rộng đúng bằng tab "Thư viện sách", đo lại khi đổi cỡ màn */
    function canTranhSach() {
      var khoi = chu.querySelector('.gc-khoi-sach');
      if (!khoi) return;
      var tab = khoi.querySelector('.gc-tab');
      function do_() { khoi.style.setProperty('--rong-tab', Math.round(tab.getBoundingClientRect().width) + 'px'); }
      do_();
      window.addEventListener('resize', do_);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(do_);
    }

    /* Thanh kéo để thoát. Núm nằm ở mép phải thanh; kéo về tới gần mép trái
       (90% quãng) rồi thả thì thoát, thả sớm thì núm trượt về chỗ cũ.
       Chạm mà không kéo thì núm rung nhẹ để nhắc. Bàn phím: Enter hoặc
       Space trên núm vẫn thoát được, cho người dùng máy tính. */
    function ganThanhKeo() {
      var ray = vung.querySelector('#vgRay');
      var num = vung.querySelector('#nutVeGame');
      var day = vung.querySelector('#vgDay');
      var batDau = null, dich = 0, xa = 0, rongNum = 32, rongRay = 0, henVe = 0;

      /* Đo kích thước một lần lúc bắt đầu kéo, không đo lại mỗi lần di ngón tay
         (đo sau khi vừa đổi transform buộc trình duyệt tính lại bố cục, gây giật) */
      function quang() {
        rongNum = num.offsetWidth || 32; rongRay = ray.clientWidth;
        return Math.max(1, rongRay - rongNum - 8);
      }
      function dat(px, muot) {
        num.style.transition = day.style.transition = muot ? 'transform .25s ease' : 'none';
        num.style.transform = 'translate3d(' + (-px) + 'px,0,0)';
        var w = px + rongNum / 2 + 4;
        day.style.transform = rongRay ? 'translate3d(' + Math.max(0, rongRay - w) + 'px,0,0)' : 'translateX(100%)';
        ray.style.setProperty('--tien', xa ? Math.min(1, px / xa) : 0);
      }
      function nhac() {
        num.classList.remove('rung'); void num.offsetWidth; num.classList.add('rung');
      }

      num.addEventListener('pointerdown', function (e) {
        batDau = e.clientX; dich = 0; xa = quang();
        num.setPointerCapture(e.pointerId);
        dat(0, false);
      });
      function thoat() {
        batDau = null;
        dat(xa, true);
        setTimeout(function () { dat(0, false); veLai(); }, 160);
      }
      num.addEventListener('pointermove', function (e) {
        if (batDau === null) return;
        dich = Math.max(0, Math.min(xa, batDau - e.clientX));
        /* Gom các lần di ngón tay trong một khung hình thành một lần vẽ */
        if (!henVe) henVe = requestAnimationFrame(function () { henVe = 0; if (batDau !== null) dat(dich, false); });
        /* Chạm tới mép trái thì thoát ngay, không chờ nhấc tay: có trình duyệt
           trên điện thoại bỏ sót sự kiện nhấc tay sau khi kéo */
        if (dich >= xa * 0.96) thoat();
      });
      function tha() {
        if (batDau === null) return;
        if (dich >= xa * 0.85) { thoat(); return; }
        var chiCham = dich < 6;
        batDau = null;
        dat(0, true);
        if (chiCham) nhac();
      }
      num.addEventListener('pointerup', tha);
      num.addEventListener('pointercancel', tha);
      /* Chặn cú bấm chuột thường (click) không qua kéo */
      num.addEventListener('click', function (e) { e.preventDefault(); });
      num.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); veLai(); }
      });
      dat(0, false);
    }

    if (tc.lichSu) {
      window.addEventListener('popstate', function () {
        var h = docTrangThaiTuUrl();
        if (khung && !(timMuc(h) && timMuc(h).duong)) {
          boc.hidden = true;
          setTimeout(function () { hien(h, 've'); }, 0);
          return;
        }
        hien(h, 've');
      });
      /* Mở thẳng từ đường dẫn gửi sẵn: /hoc-tap, /toan-lop-1 hoặc ?mo=...&ve=lop-N */
      var tsMo = docThamSoMo();
      var dau = docTrangThaiTuUrl();
      /* 11/12: /hoc-tap?mon=toan (menu các trang con) mở Học tập ở đúng tab môn */
      try {
        var monUrl = (new URLSearchParams(location.search || '').get('mon') || '').trim();
        if (dau === 'hoc-tap' && monUrl && PHAN_MON_HOCTAP.some(function (pm) { return pm.ma === monUrl; })) locNho['hoc-tap'] = monUrl;
      } catch (eMon) {}
      if (timMuc(dau) || timNhom(dau) || laSGK(dau) || laTV(dau)) {
        if (tsMo.mo && timMuc(dau)) {
          var segGoc = location.pathname.replace(/\/+$/, '').replace(/\.html$/i, '').slice(1);
          nhomDangXem = timNhom(segGoc) ? segGoc : (timMuc(dau).nhom || 'hoc-tap');
          if (/^lop-[1-5]$/i.test(tsMo.ve || '')) {
            veTrangNgoai = { url: '/' + tsMo.ve.toLowerCase(), ten: 'Lớp ' + tsMo.ve.slice(4) };
          }
        }
        history.replaceState({ gc: dau, day: false }, '', urlCua(dau));
        hien(dau);
      }
    }

    /* Tải trước ngầm danh sách sách trong lúc rảnh rỗi để khi bấm vào mở ngay lập tức */
    function taiTruocSGK() {
      if (coSGK) taiSGK().catch(function () {});
      if (coThuVien) taiTV().catch(function () {});
    }
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(taiTruocSGK, { timeout: 3000 });
    } else {
      setTimeout(taiTruocSGK, 1500);
    }

    /* =================== THƯ VIỆN SÁCH GIÁO KHOA ===================
       Hai màn trong vùng trang con:
         'sach-giao-khoa'  danh sách: lọc theo lớp (1–12) và môn (từ sheet)
         'sgk-<mã sách>'   đọc sách: thông tin cuốn sách ở trên, PDF ở dưới
       Ảnh bìa và PDF nằm trên Google Drive, phải chia sẻ "Bất kỳ ai có
       đường liên kết" thì mới hiện. */
    var SGK = null;          // { mon: [...], sach: [...] } sau khi tải
    var sgkTai = null;       // lời hứa đang tải, để không gọi máy chủ hai lần
    var sgkLop = 0;          // 0 là tất cả lớp
    var sgkMon = [];         // môn đang chọn, rỗng là tất cả
    var boDoc = null;        // bộ đọc đang mở (có hàm huy)
    /* Phân trang ở trình duyệt: danh sách tải một lần, mỗi trang chỉ vẽ 8
       thẻ (và tải 8 ảnh bìa). Đổi lớp, môn thì về trang 1. Trang đang xem
       được giữ lại, mở một cuốn rồi quay lại vẫn đúng trang. */
    var SO_MOI_TRANG = 8;
    var sgkTrang = 1;

    /* Lưu đệm danh sách sách ở trình duyệt (localStorage):
       - Lần đầu tải thì hiển thị ngay lập tức (0ms) từ đệm, không phải chờ máy chủ Apps Script 3–5 giây.
       - Tự động gọi ngầm máy chủ để làm mới dữ liệu sau mỗi 30 phút (Stale-While-Revalidate). */
    var CACHE_SGK = 'sgk_ds_v1';
    var CACHE_TV = 'tv_ds_v1';
    var DEM_HET_HAN = 30 * 60 * 1000; // 30 phút

    function docDem(khoa) {
      try {
        var raw = localStorage.getItem(khoa);
        if (!raw) return null;
        var b = JSON.parse(raw);
        if (b && b.duLieu && (Date.now() - (b.tg || 0) < 7 * 24 * 3600 * 1000)) return b;
      } catch (e) {}
      return null;
    }

    function ghiDem(khoa, duLieu) {
      try {
        localStorage.setItem(khoa, JSON.stringify({ tg: Date.now(), duLieu: duLieu }));
      } catch (e) {}
    }

    function laSGK(t) { return coSGK && (t === 'sach-giao-khoa' || String(t).indexOf('sgk-') === 0); }
    /* 4 mục thư viện còn lại: mã mục (truyen-thieu-nhi...) hoặc 'tv-<mã sách>' */
    function laTV(t) { var m = timMuc(t); return coThuVien && (!!(m && m.trang === 'tv') || String(t).indexOf('tv-') === 0); }
    function anhBia(id, rong) {
      if (!id) return '';
      /* Dùng trực tiếp CDN lh3.googleusercontent.com của Google Drive để bỏ qua
         bước chuyển hướng HTTP 302 từ drive.google.com/thumbnail.
         Cỡ mặc định w320 vừa vặn thẻ 150-190px (chuẩn Retina), giảm 50% dung lượng tải so với w500. */
      return 'https://lh3.googleusercontent.com/d/' + id + '=w' + (rong || 320);
    }
    function chu_(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function capLop(l) { return l <= 5 ? 'c1' : l <= 9 ? 'c2' : 'c3'; }

    function taiSGK(lamMoi) {
      if (SGK && !lamMoi) return Promise.resolve(SGK);
      if (!SGK) {
        var dem = docDem(CACHE_SGK);
        if (dem) {
          SGK = dem.duLieu;
          if (!lamMoi && (Date.now() - dem.tg < DEM_HET_HAN)) {
            return Promise.resolve(SGK);
          }
          taiNgamSGK();
          return Promise.resolve(SGK);
        }
      }
      if (sgkTai) return sgkTai;
      sgkTai = fetch(MAY_CHU, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ viec: 'dsSach' })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) throw new Error(d.loi || 'Máy chủ không trả lời');
        var moi = {
          mon: (d.mon || []).map(function (m) { return typeof m === 'string' ? { ten: m, lop: [] } : m; }),
          sach: d.sach || []
        };
        SGK = moi;
        ghiDem(CACHE_SGK, moi);
        return SGK;
      }).finally(function () { sgkTai = null; });
      return sgkTai;
    }

    function taiNgamSGK() {
      if (sgkTai) return;
      sgkTai = fetch(MAY_CHU, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ viec: 'dsSach' })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) return;
        var moi = {
          mon: (d.mon || []).map(function (m) { return typeof m === 'string' ? { ten: m, lop: [] } : m; }),
          sach: d.sach || []
        };
        var cuStr = JSON.stringify(SGK);
        var moiStr = JSON.stringify(moi);
        SGK = moi;
        ghiDem(CACHE_SGK, moi);
        if (cuStr !== moiStr && con && !con.hidden && con.querySelector('#sgkLuoi')) {
          veMonSGK();
          locSGK();
        }
      }).catch(function () {}).finally(function () { sgkTai = null; });
    }

    /* Chuyển trong thư viện: có lichSu thì ghi bước lịch sử như các màn khác */
    function sangSGK(t) { di(t); }
    function luiSGK(t) {
      if (tc.lichSu) history.replaceState({ gc: t, day: false }, '', urlCua(t));
      hien(t, 've');
    }

    /* Đầu trang: ảnh banner (đã in sẵn tiêu đề). Nút quay lại và nhãn số
       cuốn là phần tử thật đặt khít lên chỗ in sẵn trên ảnh. Tiêu đề chữ thật
       chỉ hiện trên điện thoại, khi banner quá dẹt không dùng được. */
    function dauSGK(tieuDe, phu, nutLui, dem) {
      return '<div class="sgk-dau">'
        + '<img class="sgk-banner" src="/gc-sgk-banner.webp" alt="" width="1757" height="170">'
        + '<button class="sgk-ve" id="sgkLui">' + MUI_LUI + nutLui + '</button>'
        + (dem ? '<span class="sgk-dem" id="sgkDem">' + dem + '</span>' : '')
        + '<div class="sgk-dau-chu"><span class="sgk-dau-bieu">📚</span>'
        + '<div><h1>' + tieuDe + '</h1><p>' + phu + '</p></div></div>'
        + '</div>';
    }

    function veSGK(t) {
      if (t === 'sach-giao-khoa') veDsSGK();
      else if (t.indexOf('sgk-') === 0) veDocSGK(t.slice(4));
      else if (t.indexOf('tv-') === 0) veDocSGK(t.slice(3), true);
      else veDsTV(t);
    }

    /* ---------- Danh sách ---------- */
    function veDsSGK() {
      document.title = 'Sách giáo khoa' + (tc.tenTrang ? ' – ' + tc.tenTrang : '');
      var lop = '<span class="sgk-nhan">Lớp</span>'
        + '<button class="sgk-lop tat" data-lop="0">Tất cả</button>';
      for (var i = 1; i <= 12; i++) lop += '<button class="sgk-lop ' + capLop(i) + '" data-lop="' + i + '">' + i + '</button>';

      if (!SGK) {
        var dem = docDem(CACHE_SGK);
        if (dem) SGK = dem.duLieu;
      }

      con.innerHTML = dauSGK('Sách giáo khoa', 'Đọc sách các môn theo lớp, ngay trên trang', 'Góc ôn tập', SGK ? (SGK.sach.length + ' cuốn') : '…')
        + '<div class="sgk-than">'
        + '<div class="sgk-hang-lop" role="toolbar" aria-label="Chọn lớp">' + lop + '</div>'
        + '<div class="sgk-bo">'
        + '<aside class="sgk-mon"><h3><span>📘</span><b id="sgkMonTieu">Môn học</b></h3><div id="sgkMon"><p class="sgk-cho">Đang tải…</p></div></aside>'
        + '<div class="sgk-cot-phai">'
        + '<div class="sgk-luoi" id="sgkLuoi">' + new Array(7).join('<div class="sgk-the sgk-xuong"><span class="sgk-bia"></span><b></b></div>') + '</div>'
        + '<nav class="sgk-pt" id="sgkPt" aria-label="Phân trang"></nav>'
        + '</div>'
        + '</div>'
        + '</div>' + CHAN;
      con.querySelector('#sgkLui').onclick = function () { luiSGK(''); };
      con.querySelectorAll('.sgk-lop').forEach(function (b) {
        b.onclick = function () { sgkLop = Number(b.dataset.lop); sgkTrang = 1; veMonSGK(); locSGK(); };
      });

      if (SGK) {
        veMonSGK();
        locSGK();
      }

      taiSGK().then(function () { veMonSGK(); locSGK(); }).catch(function (e) {
        if (!SGK) {
          con.querySelector('#sgkMon').innerHTML = '';
          con.querySelector('#sgkLuoi').innerHTML = '<div class="sgk-trong"><b>Chưa tải được danh sách sách</b>'
            + '<small>' + chu_(e.message === 'Failed to fetch' ? 'Không kết nối được, kiểm tra mạng' : e.message) + '</small>'
            + '<button class="sgk-nut" id="sgkThuLai">Thử lại</button></div>';
          con.querySelector('#sgkThuLai').onclick = function () {
            try { localStorage.removeItem(CACHE_SGK); } catch (err) {}
            SGK = null;
            veDsSGK();
          };
        }
      });
    }

    /* Môn của một lớp: các môn danh mục khai cho lớp đó (lop rỗng = mọi lớp),
       cộng thêm môn có sách ở lớp đó mà danh mục chưa khai, để không cuốn nào
       bị giấu vì danh mục thiếu. Lớp 0 (Tất cả) thì đủ danh mục. */
    function monCuaLop(l) {
      var ds = SGK.mon.filter(function (m) { return !l || !m.lop.length || m.lop.indexOf(l) >= 0; })
        .map(function (m) { return m.ten; });
      SGK.sach.forEach(function (s) {
        if (s.mon && (!l || s.lop === l) && ds.indexOf(s.mon) < 0) ds.push(s.mon);
      });
      return ds;
    }

    function veMonSGK() {
      var o = con.querySelector('#sgkMon');
      if (!o || !SGK) return;
      var dsMon = monCuaLop(sgkLop);
      /* Môn đang chọn mà lớp mới không có thì bỏ chọn */
      sgkMon = sgkMon.filter(function (m) { return dsMon.indexOf(m) >= 0; });
      var tieu = con.querySelector('#sgkMonTieu');
      if (tieu) tieu.textContent = sgkLop ? 'Môn học lớp ' + sgkLop : 'Môn học';
      o.innerHTML = dsMon.map(function (m) {
        return '<label class="sgk-chon"><input type="checkbox" value="' + chu_(m) + '"'
          + (sgkMon.indexOf(m) >= 0 ? ' checked' : '') + '><i aria-hidden="true">' + bieuMon(m) + '</i>'
          + '<span>' + chu_(m) + '</span><em></em></label>';
      }).join('') || '<p class="sgk-cho">' + (sgkLop ? 'Lớp ' + sgkLop + ' chưa có môn nào' : 'Chưa có môn nào') + '</p>';
      o.querySelectorAll('input').forEach(function (c) {
        c.onchange = function () {
          sgkMon = [].slice.call(o.querySelectorAll('input:checked')).map(function (x) { return x.value; });
          sgkTrang = 1;
          locSGK();
        };
      });
    }

    function locSGK() {
      if (!con.querySelector('#sgkLuoi')) return;
      con.querySelectorAll('.sgk-lop').forEach(function (b) {
        var chon = Number(b.dataset.lop) === sgkLop;
        b.classList.toggle('chon', chon);
        b.setAttribute('aria-pressed', chon ? 'true' : 'false');
      });
      if (!SGK) return;
      var theoLop = SGK.sach.filter(function (s) { return !sgkLop || s.lop === sgkLop; });
      /* Số sách mỗi môn trong lớp đang chọn */
      con.querySelectorAll('#sgkMon label').forEach(function (l) {
        var m = l.querySelector('input').value;
        var n = theoLop.filter(function (s) { return s.mon === m; }).length;
        l.querySelector('em').textContent = n || '';
        l.classList.toggle('rong', !n);
      });
      var ds = theoLop.filter(function (s) { return !sgkMon.length || sgkMon.indexOf(s.mon) >= 0; });
      con.querySelector('#sgkDem').textContent = ds.length + ' cuốn';
      var tongTrang = Math.max(1, Math.ceil(ds.length / SO_MOI_TRANG));
      sgkTrang = Math.min(Math.max(1, sgkTrang), tongTrang);
      var dau = (sgkTrang - 1) * SO_MOI_TRANG;
      var trangNay = ds.slice(dau, dau + SO_MOI_TRANG);
      veThanhTrang(ds.length, tongTrang, dau, trangNay.length, sgkTrang, function (n) { sgkTrang = n; locSGK(); });
      var luoi = con.querySelector('#sgkLuoi');
      luoi.innerHTML = trangNay.length ? trangNay.map(function (s) {
        return '<button class="sgk-the" data-sgk="' + chu_(s.id) + '">'
          + '<span class="sgk-bia ' + capLop(s.lop || 1) + '">'
          + (s.anh ? '<img src="' + anhBia(s.anh) + '" alt="" decoding="async" referrerpolicy="no-referrer"'
            + ' onerror="if(!this.dataset.retry){this.dataset.retry=\'1\';this.src=\'https://drive.google.com/thumbnail?id=' + s.anh + '&sz=w320\';}else{this.parentNode.classList.add(\'loi\');this.remove()}">' : '')
          + '<i>' + chu_(s.ten) + '</i>'
          + (s.lop ? '<span class="sgk-so">Lớp ' + s.lop + '</span>' : '')
          + '</span>'
          + '<b>' + chu_(s.ten) + '</b>'
          + (s.mon ? '<small>' + chu_(s.mon) + '</small>' : '')
          + '<span class="sgk-di" aria-hidden="true">' + MUI_TEN + '</span>'
          + '</button>';
      }).join('') : '<div class="sgk-trong"><b>Chưa có sách cho lựa chọn này</b>'
      + '<small>Thử chọn lớp hoặc môn khác</small></div>';
      luoi.querySelectorAll('[data-sgk]').forEach(function (b) {
        b.onclick = function () { sangSGK('sgk-' + b.dataset.sgk); };
      });
    }

    /* Thanh phân trang: ‹ 1 … 4 5 6 … 15 ›, kèm dòng "Hiện 25–48 trên 180 cuốn".
       Trang 1, trang cuối và 1 trang mỗi bên trang đang xem luôn hiện. */
    /* trang: trang đang xem; doiTrang(n): gọi khi bấm sang trang n */
    function veThanhTrang(tong, tongTrang, dau, soNay, trang, doiTrang) {
      var nav = con.querySelector('#sgkPt');
      if (!nav) return;
      if (tongTrang <= 1) { nav.innerHTML = ''; nav.hidden = true; return; }
      nav.hidden = false;
      var so = [], k;
      for (k = 1; k <= tongTrang; k++) {
        if (k === 1 || k === tongTrang || Math.abs(k - trang) <= 1) so.push(k);
        else if (so[so.length - 1] !== '…') so.push('…');
      }
      nav.innerHTML =
          '<span class="sgk-pt-chu">Hiện ' + (dau + 1) + '–' + (dau + soNay) + ' trên ' + tong + ' cuốn</span>'
        + '<span class="sgk-pt-so">'
        +   '<button class="sgk-pt-nut mui" data-trang="' + (trang - 1) + '"' + (trang === 1 ? ' disabled' : '')
        +     ' aria-label="Trang trước">' + MUI_LUI + '</button>'
        +   so.map(function (x) {
              return x === '…' ? '<span class="sgk-pt-cham">…</span>'
                : '<button class="sgk-pt-nut' + (x === trang ? ' chon' : '') + '" data-trang="' + x + '"'
                  + (x === trang ? ' aria-current="page"' : '') + '>' + x + '</button>';
            }).join('')
        +   '<button class="sgk-pt-nut mui" data-trang="' + (trang + 1) + '"' + (trang === tongTrang ? ' disabled' : '')
        +     ' aria-label="Trang sau">' + MUI_TEN + '</button>'
        + '</span>';
      nav.querySelectorAll('[data-trang]').forEach(function (b) {
        b.onclick = function () {
          doiTrang(Number(b.dataset.trang));
          /* Đưa đầu lưới sách lên tầm mắt sau khi đổi trang */
          var luoi = con.querySelector('.sgk-hang-lop') || con.querySelector('.sgk-bo');
          if (luoi) luoi.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
      });
    }

    /* =================== THƯ VIỆN SÁCH: 4 MỤC CÒN LẠI ===================
       Truyện thiếu nhi, Kiến thức khoa học, Kỹ năng sống, Danh nhân – Lịch sử.
       Chung sheet TV_Sach (lệnh dsThuVien), cột the_loai cho biết mục. Lọc theo
       chủ đề lấy từ chính sách của mục. Đầu trang chữ trên nền trời; lưới bìa,
       phân trang, bộ đọc dùng chung với Sách giáo khoa. */
    var TV = null, tvTai = null, tvLoai = '', tvChuDe = [], tvTrang = 1;
    function taiTV(lamMoi) {
      if (TV && !lamMoi) return Promise.resolve(TV);
      if (!TV) {
        var dem = docDem(CACHE_TV);
        if (dem) {
          TV = dem.duLieu;
          if (!lamMoi && (Date.now() - dem.tg < DEM_HET_HAN)) {
            return Promise.resolve(TV);
          }
          taiNgamTV();
          return Promise.resolve(TV);
        }
      }
      if (tvTai) return tvTai;
      tvTai = goiMayChu({ viec: 'dsThuVien' }).then(function (d) {
        var moi = { sach: d.sach || [] };
        TV = moi;
        ghiDem(CACHE_TV, moi);
        return TV;
      }).finally(function () { tvTai = null; });
      return tvTai;
    }

    function taiNgamTV() {
      if (tvTai) return;
      tvTai = goiMayChu({ viec: 'dsThuVien' }).then(function (d) {
        var moi = { sach: d.sach || [] };
        var cuStr = JSON.stringify(TV);
        var moiStr = JSON.stringify(moi);
        TV = moi;
        ghiDem(CACHE_TV, moi);
        if (cuStr !== moiStr && con && !con.hidden && con.querySelector('#tvChuDe')) {
          veChuDeTV();
          locTV();
        }
      }).catch(function () {}).finally(function () { tvTai = null; });
    }

    function dauTV(m, phu, nutLui, dem) {
      return '<div class="sgk-dau tv-dau">'
        + '<button class="sgk-ve" id="sgkLui">' + MUI_LUI + nutLui + '</button>'
        + (dem ? '<span class="sgk-dem" id="sgkDem">' + dem + '</span>' : '')
        + '<div class="sgk-dau-chu"><span class="sgk-dau-bieu">' + m.bieu + '</span>'
        +   '<div><h1>' + m.ten + '</h1><p>' + phu + '</p></div></div>'
        + '</div>';
    }
    function sachTV() { return TV ? TV.sach.filter(function (s) { return s.loai === tvLoai; }) : []; }

    function veDsTV(loai) {
      if (loai !== tvLoai) { tvLoai = loai; tvChuDe = []; tvTrang = 1; }
      var m = timMuc(loai);
      document.title = m.ten + (tc.tenTrang ? ' – ' + tc.tenTrang : '');

      if (!TV) {
        var dem = docDem(CACHE_TV);
        if (dem) TV = dem.duLieu;
      }

      con.innerHTML = dauTV(m, m.moTa, 'Góc ôn tập', TV ? (sachTV().length + ' cuốn') : '…')
        + '<div class="sgk-than">'
        +   '<div class="sgk-bo">'
        +     '<aside class="sgk-mon"><h3><span>' + m.bieu + '</span><b>Chủ đề</b></h3><div id="tvChuDe"><p class="sgk-cho">Đang tải…</p></div></aside>'
        +     '<div class="sgk-cot-phai">'
        +       '<div class="sgk-luoi" id="sgkLuoi">' + new Array(5).join('<div class="sgk-the sgk-xuong"><span class="sgk-bia"></span><b></b></div>') + '</div>'
        +       '<nav class="sgk-pt" id="sgkPt" aria-label="Phân trang"></nav>'
        +     '</div>'
        +   '</div>'
        + '</div>' + CHAN;
      con.querySelector('#sgkLui').onclick = function () { luiSGK(''); };

      if (TV) {
        veChuDeTV();
        locTV();
      }

      taiTV().then(function () { veChuDeTV(); locTV(); }).catch(function (e) {
        if (!TV) {
          con.querySelector('#tvChuDe').innerHTML = '';
          con.querySelector('#sgkLuoi').innerHTML = '<div class="sgk-trong"><b>Chưa tải được danh sách sách</b>'
            + '<small>' + chu_(e.message === 'Failed to fetch' ? 'Không kết nối được, kiểm tra mạng' : e.message) + '</small>'
            + '<button class="sgk-nut" id="sgkThuLai">Thử lại</button></div>';
          con.querySelector('#sgkThuLai').onclick = function () {
            try { localStorage.removeItem(CACHE_TV); } catch (err) {}
            TV = null;
            veDsTV(loai);
          };
        }
      });
    }

    function veChuDeTV() {
      var o = con.querySelector('#tvChuDe');
      if (!o) return;
      var ds = [];
      sachTV().forEach(function (s) { s.chuDe.forEach(function (c) { if (ds.indexOf(c) < 0) ds.push(c); }); });
      tvChuDe = tvChuDe.filter(function (c) { return ds.indexOf(c) >= 0; });
      o.innerHTML = ds.map(function (c) {
        var n = sachTV().filter(function (s) { return s.chuDe.indexOf(c) >= 0; }).length;
        return '<label class="sgk-chon"><input type="checkbox" value="' + chu_(c) + '"'
          + (tvChuDe.indexOf(c) >= 0 ? ' checked' : '') + '><span>' + chu_(c) + '</span><em>' + n + '</em></label>';
      }).join('') || '<p class="sgk-cho">Chưa có chủ đề</p>';
      o.querySelectorAll('input').forEach(function (c) {
        c.onchange = function () {
          tvChuDe = [].slice.call(o.querySelectorAll('input:checked')).map(function (x) { return x.value; });
          tvTrang = 1;
          locTV();
        };
      });
    }

    function locTV() {
      var luoi = con.querySelector('#sgkLuoi');
      if (!luoi || !TV) return;
      var m = timMuc(tvLoai);
      var ds = sachTV().filter(function (s) {
        return !tvChuDe.length || s.chuDe.some(function (c) { return tvChuDe.indexOf(c) >= 0; });
      });
      con.querySelector('#sgkDem').textContent = ds.length + ' cuốn';
      var tongTrang = Math.max(1, Math.ceil(ds.length / SO_MOI_TRANG));
      tvTrang = Math.min(Math.max(1, tvTrang), tongTrang);
      var dau = (tvTrang - 1) * SO_MOI_TRANG;
      var trangNay = ds.slice(dau, dau + SO_MOI_TRANG);
      veThanhTrang(ds.length, tongTrang, dau, trangNay.length, tvTrang, function (n) { tvTrang = n; locTV(); });
      luoi.innerHTML = trangNay.length ? trangNay.map(function (s) {
        return '<button class="sgk-the" data-tv="' + chu_(s.id) + '">'
          + '<span class="sgk-bia" style="--n1:' + m.nen + ';--n2:' + m.nenBieu + '">'
          +   (s.anh ? '<img src="' + anhBia(s.anh) + '" alt="" decoding="async" referrerpolicy="no-referrer"'
          +     ' onerror="if(!this.dataset.retry){this.dataset.retry=\'1\';this.src=\'https://drive.google.com/thumbnail?id=' + s.anh + '&sz=w320\';}else{this.parentNode.classList.add(\'loi\');this.remove()}">' : '')
          +   '<i>' + chu_(s.ten) + '</i>'
          + '</span>'
          + '<b>' + chu_(s.ten) + '</b>'
          + ((s.tacGia || s.chuDe[0]) ? '<small>' + chu_(s.tacGia || s.chuDe.join(', ')) + '</small>' : '')
          + '<span class="sgk-di" aria-hidden="true">' + MUI_TEN + '</span>'
          + '</button>';
      }).join('') : '<div class="sgk-trong"><b>' + (sachTV().length ? 'Chưa có sách cho chủ đề này' : 'Mục này đang được cập nhật')
        + '</b><small>' + (sachTV().length ? 'Thử chọn chủ đề khác' : 'Vui lòng quay lại sau') + '</small></div>';
      luoi.querySelectorAll('[data-tv]').forEach(function (b) {
        b.onclick = function () { sangSGK('tv-' + b.dataset.tv); };
      });
    }

    /* ---------- Đọc sách (Sách giáo khoa, hoặc 4 mục thư viện khi laTv) ---------- */
    function veDocSGK(id, laTv) {
      var mTv = laTv ? timMuc(tvLoai) : null;
      var veDau = laTv ? (tvLoai || '') : 'sach-giao-khoa';
      con.innerHTML = (laTv
          ? dauTV(mTv || { ten: 'Thư viện sách', bieu: '📖' }, 'Đang mở sách…', mTv ? mTv.ten : 'Góc ôn tập', 'Đang mở…')
          : dauSGK('Sách giáo khoa', 'Đang mở sách…', 'Sách giáo khoa', 'Đang mở…'))
        + '<div class="sgk-doc"><div class="sgk-tt sgk-xuong"></div></div>' + CHAN;
      con.querySelector('#sgkLui').onclick = function () { luiSGK(veDau); };
      (laTv ? taiTV() : taiSGK()).then(function () {
        var s = (laTv ? TV : SGK).sach.filter(function (x) { return x.id === id; })[0];
        if (!s) throw new Error('Không tìm thấy cuốn sách này, có thể đã bị ẩn');
        /* Mở thẳng bằng đường dẫn: lúc này mới biết sách thuộc mục nào */
        if (laTv && timMuc(s.loai)) {
          var m = timMuc(s.loai);
          tvLoai = veDau = s.loai;
          con.querySelector('.sgk-dau-chu h1').textContent = m.ten;
          con.querySelector('.sgk-dau-bieu').textContent = m.bieu;
          con.querySelector('#sgkLui').lastChild.textContent = m.ten;
        }
        document.title = s.ten + (tc.tenTrang ? ' – ' + tc.tenTrang : '');
        con.querySelector('.sgk-dau-chu p').textContent = 'Đang đọc: ' + s.ten;
        con.querySelector('#sgkDem').textContent = s.lop ? 'Lớp ' + s.lop : 'Đang đọc';
        con.querySelector('.sgk-doc').innerHTML =
          '<div class="sgk-tt">'
          + '<span class="sgk-bia nho ' + capLop(s.lop || 1) + '">'
          + (s.anh ? '<img src="' + anhBia(s.anh, 300) + '" alt="" referrerpolicy="no-referrer"'
            + ' onerror="if(!this.dataset.retry){this.dataset.retry=\'1\';this.src=\'https://drive.google.com/thumbnail?id=' + s.anh + '&sz=w300\';}else{this.parentNode.classList.add(\'loi\');this.remove()}">' : '')
          + '<i>' + chu_(s.ten) + '</i></span>'
          + '<div class="sgk-tt-noi">'
          + '<h2>' + chu_(s.ten) + '</h2>'
          + '<div class="sgk-the-nho">'
          + (s.lop ? '<span class="' + capLop(s.lop) + '">Lớp ' + s.lop + '</span>' : '')
          + (s.mon ? '<span class="mon">' + chu_(s.mon) + '</span>' : '')
          + (s.boSach ? '<span class="bo">' + chu_(s.boSach) + '</span>' : '')
          + (s.chuDe || []).map(function (c) { return '<span class="mon">' + chu_(c) + '</span>'; }).join('')
          + (s.tacGia ? '<span class="bo">' + chu_(s.tacGia) + '</span>' : '')
          + '</div>'
          + (s.moTa ? '<p>' + chu_(s.moTa) + '</p>' : '')
          + (s.nxb ? '<p class="nxb">' + chu_(s.nxb) + '</p>' : '')
          + '</div>'
          + '</div>'
          + (s.pdf
            ? '<div class="doc-khung" id="docKhung"></div>'
            : '<div class="sgk-trong"><b>Sách đang được cập nhật</b><small>Vui lòng quay lại sau</small></div>');
        if (s.pdf) boDoc = moBoDoc(s, con.querySelector('#docKhung'));
      }).catch(function (e) {
        con.querySelector('.sgk-doc').innerHTML = '<div class="sgk-trong"><b>Chưa mở được sách</b><small>'
          + chu_(e.message === 'Failed to fetch' ? 'Không kết nối được, kiểm tra mạng' : e.message) + '</small></div>';
      });
    }

    /* ---------- Bộ đọc sách lật trang ----------
       Tải PDF qua máy chủ (lệnh taiPdf, từng khúc 4 MB, 3 khúc cùng lúc),
       vẽ bằng PDF.js, lật bằng page-flip. Chỉ vẽ các trang gần trang đang
       xem, trang xa thì xoá ảnh để đỡ tốn bộ nhớ. */
    function goiMayChu(du) {
      return fetch(MAY_CHU, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(du)
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) throw new Error(d.loi || 'Máy chủ không trả lời');
        return d;
      });
    }
    function giaiMa(b64) {
      var s = atob(b64), a = new Uint8Array(s.length);
      for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return a;
    }
    function taiPdf(id, tienDo) {
      return khoLay('pdf:' + id).then(function (co) {
        if (co) { tienDo(1); return new Uint8Array(co); }
        function khuc(tu, lan) {
          return goiMayChu({ viec: 'taiPdf', id: id, tu: tu }).catch(function (e) {
            if ((lan || 0) < 2) return khuc(tu, (lan || 0) + 1);
            throw e;
          });
        }
        return khuc(0).then(function (d0) {
          var tong = d0.tong, du = new Uint8Array(tong), co = 0;
          function nhan(d) { var a = giaiMa(d.du); du.set(a, d.tu); co += a.length; tienDo(co / tong); return a.length; }
          /* Cỡ khúc lấy theo khúc đầu máy chủ trả, các khúc sau tải song song */
          var buoc = nhan(d0) || tong;
          var cho = [];
          for (var tu = buoc; tu < tong; tu += buoc) cho.push(tu);
          function tho() {
            var tu = cho.shift();
            if (tu === undefined) return Promise.resolve();
            return khuc(tu).then(function (d) { nhan(d); return tho(); });
          }
          return Promise.all([tho(), tho(), tho()]).then(function () {
            khoCat('pdf:' + id, du.buffer);
            return du;
          });
        });
      });
    }

    /* Mở PDF thẳng từ Drive, chỉ tải phần cần: hỏi cỡ file, lấy khúc đầu,
       rồi PDF.js xin khúc nào thì tải khúc đó (Range, mỗi khúc 512 KB).
       Cần file chia sẻ "Bất kỳ ai có đường liên kết" và KHOA_DRIVE.
       Nhanh thật sự khi PDF lưu kiểu mới (Deploy/toi_uu_pdf.py): PDF kiểu cũ
       buộc PDF.js đọc gần hết file mới hiện được trang đầu. */
    function moPdfDrive(id, tienDo) {
      var goc = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id);
      var KHUC = 512 * 1024;
      function phan(tu, den, lan) {
        return fetch(goc + '?alt=media&supportsAllDrives=true&key=' + KHOA_DRIVE, {
          headers: { Range: 'bytes=' + tu + '-' + (den - 1) }
        }).then(function (r) {
          if (r.status !== 206 && r.status !== 200) throw new Error('Drive báo mã ' + r.status);
          return r.arrayBuffer().then(function (b) {
            /* Máy chủ bỏ qua Range mà trả cả file thì tự cắt đúng đoạn */
            return r.status === 200 ? new Uint8Array(b.slice(tu, den)) : new Uint8Array(b);
          });
        }).catch(function (e) {
          if ((lan || 0) < 2) return phan(tu, den, (lan || 0) + 1);
          throw e;
        });
      }
      return fetch(goc + '?fields=size&supportsAllDrives=true&key=' + KHOA_DRIVE).then(function (r) {
        if (!r.ok) throw new Error('Drive báo mã ' + r.status);
        return r.json();
      }).then(function (tt) {
        var tong = Number(tt.size);
        if (!tong) throw new Error('Không đọc được cỡ file');
        tienDo(0.3);
        return phan(0, Math.min(tong, KHUC)).then(function (dau) {
          tienDo(0.6);
          var tp = new window.pdfjsLib.PDFDataRangeTransport(tong, dau);
          tp.requestDataRange = function (tu, den) {
            phan(tu, den).then(function (b) { tp.onDataRange(tu, b); }).catch(function (e) {
              if (window.console) console.warn('Không tải được đoạn PDF', tu, den, e);
            });
          };
          return window.pdfjsLib.getDocument({
            range: tp, length: tong, rangeChunkSize: KHUC, disableAutoFetch: true, disableStream: true
          }).promise;
        });
      });
    }

    var BIEU_DOC = {
      dau: '<path d="M6 5v14M18 6l-8 6 8 6z"/>',
      truoc: '<path d="M15 5 8 12l7 7"/>',
      sau: '<path d="m9 5 7 7-7 7"/>',
      cuoi: '<path d="M18 5v14M6 6l8 6-8 6z"/>',
      am: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
      tat: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
      toan: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
      thu: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
      tai: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'
    };
    function bieuDoc(k) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + BIEU_DOC[k] + '</svg>';
    }

    function moBoDoc(s, khung) {
      var conSong = true, pf = null, pdf = null, tong = 0, daVe = {}, dangVe = {};
      var amBat = true;
      try { amBat = localStorage.getItem('sgk_am') !== '0'; } catch (e) { }
      khung.innerHTML = '<div class="doc-tai"><div class="doc-tai-sach"><span></span><span></span><span></span></div>'
        + '<b>Đang mở sách…</b><div class="doc-tai-thanh"><i id="docTien"></i></div><small id="docTienChu">0%</small></div>';
      var tien = khung.querySelector('#docTien'), tienChu = khung.querySelector('#docTienChu');
      function tienDo(x) {
        if (!conSong) return;
        var p = Math.round(Math.min(1, x) * 100);
        tien.style.width = p + '%'; tienChu.textContent = p < 100 ? 'Đang tải sách ' + p + '%' : 'Đang chuẩn bị trang…';
      }

      /* Thứ tự: sách đã lưu trên máy -> đọc thẳng từ Drive theo từng phần
         (có KHOA_DRIVE) -> tải trọn file qua Apps Script */
      var tuDrive = false;
      napThuVienDoc().then(function () {
        return khoLay('pdf:' + s.pdf);
      }).then(function (co) {
        if (!conSong) return null;
        if (co) { tienDo(1); return window.pdfjsLib.getDocument({ data: new Uint8Array(co) }).promise; }
        if (!KHOA_DRIVE) return null;
        return moPdfDrive(s.pdf, tienDo).then(function (d) { tuDrive = true; return d; }).catch(function (e) {
          if (window.console) console.warn('Đọc PDF thẳng từ Drive lỗi, lùi về Apps Script:', e);
          return null;
        });
      }).then(function (d) {
        if (d || !conSong) return d;
        return taiPdf(s.pdf, tienDo).then(function (du) {
          return conSong ? window.pdfjsLib.getDocument({ data: du }).promise : null;
        });
      }).then(function (d) {
        if (!conSong || !d) return;
        pdf = d; tong = d.numPages;
        return d.getPage(1);
      }).then(function (p1) {
        if (!conSong || !p1) return;
        var vp = p1.getViewport({ scale: 1 });
        dungSach(vp.width, vp.height);
        /* Đọc từ Drive theo từng phần: thấy trang rồi thì lặng lẽ tải nốt cả
           quyển và lưu vào máy, lần sau mở là có ngay */
        if (tuDrive) setTimeout(function () {
          if (!conSong || !pdf) return;
          pdf.getData().then(function (du) { khoCat('pdf:' + s.pdf, du.slice().buffer); }).catch(function () { });
        }, 4000);
      }).catch(function (e) {
        if (!conSong) return;
        khung.innerHTML = '<div class="sgk-trong"><b>Chưa mở được sách</b><small>'
          + chu_(e && e.message === 'Failed to fetch' ? 'Không kết nối được, kiểm tra mạng' : (e && e.message) || 'Lỗi không rõ') + '</small>'
          + '<button class="sgk-nut" id="docThuLai">Thử lại</button></div>';
        khung.querySelector('#docThuLai').onclick = function () { huy(); boDoc = moBoDoc(s, khung); };
      });

      function dungSach(rong, cao) {
        var trang = '';
        for (var i = 1; i <= tong; i++) {
          trang += '<div class="doc-trang" data-density="' + (i === 1 || i === tong ? 'hard' : 'soft') + '">'
            + '<canvas></canvas><span class="doc-trang-so">' + i + '</span></div>';
        }
        khung.innerHTML =
          '<div class="doc-thanh">'
          + '<button class="doc-nut" data-d="dau" title="Trang đầu">' + bieuDoc('dau') + '</button>'
          + '<button class="doc-nut" data-d="truoc" title="Trang trước (←)">' + bieuDoc('truoc') + '</button>'
          + '<span class="doc-so"><input id="docSo" inputmode="numeric" aria-label="Đến trang" value="1"><em>/ ' + tong + '</em></span>'
          + '<button class="doc-nut" data-d="sau" title="Trang sau (→)">' + bieuDoc('sau') + '</button>'
          + '<button class="doc-nut" data-d="cuoi" title="Trang cuối">' + bieuDoc('cuoi') + '</button>'
          + '<span class="doc-cach"></span>'
          + '<button class="doc-nut" data-d="am" title="Tiếng lật trang">' + bieuDoc(amBat ? 'am' : 'tat') + '</button>'
          + '<button class="doc-nut" data-d="tai" title="Tải PDF về máy">' + bieuDoc('tai') + '</button>'
          + '<button class="doc-nut doc-nut-toan" data-d="toan" title="Toàn màn hình">' + bieuDoc('toan') + '<span>Toàn màn hình</span></button>'
          + '</div>'
          + '<div class="doc-san"><div class="doc-sach" id="docSach">' + trang + '</div></div>'
          + '<p class="doc-meo">Kéo góc trang, vuốt hoặc dùng phím ← → để lật trang</p>';
        var dsTrang = khung.querySelectorAll('.doc-trang');
        pf = new window.St.PageFlip(khung.querySelector('#docSach'), {
          width: 520, height: Math.round(520 * cao / rong), size: 'stretch',
          /* minWidth 260: khung hẹp hơn 520px (điện thoại) thì hiện 1 trang to, rộng hơn mới mở đôi */
          minWidth: 260, maxWidth: 1400, minHeight: Math.round(260 * cao / rong), maxHeight: Math.round(1400 * cao / rong),
          showCover: true, usePortrait: true, mobileScrollSupport: false, maxShadowOpacity: 0.45,
          flippingTime: 650, drawShadow: true, autoSize: true, startZIndex: 1
        });
        pf.loadFromHTML(dsTrang);
        pf.on('flip', function (e) { capNhat(e.data); if (amBat) tiengLat(); });
        pf.on('changeOrientation', function () { capNhat(pf.getCurrentPageIndex(), true); });
        capNhat(0);

        khung.querySelectorAll('.doc-nut').forEach(function (b) {
          b.onclick = function () {
            var d = b.dataset.d;
            if (d === 'truoc') pf.flipPrev(); else if (d === 'sau') pf.flipNext();
            else if (d === 'dau') pf.turnToPage(0), capNhat(0);
            else if (d === 'cuoi') pf.turnToPage(tong - 1), capNhat(tong - 1);
            else if (d === 'am') {
              amBat = !amBat; b.innerHTML = bieuDoc(amBat ? 'am' : 'tat');
              try { localStorage.setItem('sgk_am', amBat ? '1' : '0'); } catch (e) { }
              if (amBat) tiengLat();
            }
            else if (d === 'toan') doiToan();
            else if (d === 'tai') taiVe();
          };
        });
        var o = khung.querySelector('#docSo');
        o.onchange = function () {
          var n = Math.max(1, Math.min(tong, parseInt(o.value, 10) || 1));
          pf.turnToPage(n - 1); capNhat(n - 1);
        };
        o.onfocus = function () { o.select(); };
        document.addEventListener('keydown', phim);
        document.addEventListener('fullscreenchange', doiCo);
        document.addEventListener('webkitfullscreenchange', doiCo);
      }

      /* Vẽ trang gần trang đang xem, xoá ảnh trang xa */
      function capNhat(i, veLaiHet) {
        if (!conSong || !pf) return;
        var o = khung.querySelector('#docSo');
        if (o && document.activeElement !== o) o.value = i + 1;
        if (veLaiHet) { daVe = {}; }
        var ds = khung.querySelectorAll('.doc-trang');
        for (var k = 0; k < tong; k++) {
          if (k >= i - 2 && k <= i + 4) veTrang(k, ds[k]);
          else if (daVe[k] && Math.abs(k - i) > 8) {
            var cv = ds[k].querySelector('canvas'); cv.width = cv.height = 0; delete daVe[k];
          }
        }
      }
      function veTrang(k, el) {
        if (daVe[k] || dangVe[k] || !pdf) return;
        dangVe[k] = true;
        pdf.getPage(k + 1).then(function (p) {
          if (!conSong) return;
          var vp1 = p.getViewport({ scale: 1 });
          var rong = Math.max(el.clientWidth, 300) * Math.min(window.devicePixelRatio || 1, 2);
          var vp = p.getViewport({ scale: rong / vp1.width });
          var cv = el.querySelector('canvas');
          cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
          return p.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () {
            daVe[k] = true; el.classList.add('xong');
          });
        }).catch(function () { }).then(function () { delete dangVe[k]; });
      }

      function phim(e) {
        if (!pf || /INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
        if (e.key === 'ArrowRight') { pf.flipNext(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { pf.flipPrev(); e.preventDefault(); }
        else if (e.key === 'Escape' && khung.classList.contains('toan-ao')) doiToan();
      }

      /* Toàn màn hình: dùng chế độ của trình duyệt; iPhone không có thì phủ kín trang */
      function dangToan() { return document.fullscreenElement === khung || document.webkitFullscreenElement === khung; }
      function doiToan() {
        if (dangToan()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
        if (khung.classList.contains('toan-ao')) { khung.classList.remove('toan-ao'); doiCo(); return; }
        var f = khung.requestFullscreen || khung.webkitRequestFullscreen;
        if (f) {
          var kq = f.call(khung);
          if (kq && kq.catch) kq.catch(function () { khung.classList.add('toan-ao'); doiCo(); });
        } else { khung.classList.add('toan-ao'); doiCo(); }
      }
      function doiCo() {
        if (!conSong || !pf) return;
        var toan = dangToan() || khung.classList.contains('toan-ao');
        khung.classList.toggle('dang-toan', toan);
        var b = khung.querySelector('[data-d="toan"]');
        if (b) b.innerHTML = bieuDoc(toan ? 'thu' : 'toan') + '<span>' + (toan ? 'Thu nhỏ' : 'Toàn màn hình') + '</span>';
        setTimeout(function () {
          window.dispatchEvent(new Event('resize'));
          capNhat(pf.getCurrentPageIndex(), true);
        }, 120);
      }

      function taiVe() {
        if (!pdf) return;
        pdf.getData().then(function (du) {
          var url = URL.createObjectURL(new Blob([du], { type: 'application/pdf' }));
          var a = document.createElement('a');
          a.href = url; a.download = s.ten.replace(/[\\/:*?"<>|]/g, '') + '.pdf';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
        });
      }

      function huy() {
        conSong = false;
        document.removeEventListener('keydown', phim);
        document.removeEventListener('fullscreenchange', doiCo);
        document.removeEventListener('webkitfullscreenchange', doiCo);
        if (dangToan()) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } }
        try { if (pf) pf.destroy(); } catch (e) { }
        try { if (pdf) pdf.destroy(); } catch (e) { }
        pf = pdf = null;
      }
      return { huy: huy };
    }

    /* Bắt tin nhắn từ khung bài học gửi ra (ví dụ nút quay lại từ trang Luyện nghe, Tiếng Anh Lớp 1) */
    window.addEventListener('message', function (e) {
      if (e && e.data && (e.data.hanhDong === 'veHocTap' || e.data.hanhDong === 'veLai')) {
        setTimeout(function () {
          if (typeof veLai === 'function') veLai();
          else di('hoc-tap');
        }, 0);
      }
    });

    return {
      mo: function (ma) { if (timMuc(ma) || timNhom(ma) || laSGK(ma) || laTV(ma)) di(ma); },
      ve: function () { hien(''); }
    };
  }

  window.GameChung = { BAN: BAN_GAME, NHOM: DS_NHOM, DS: DS_MUC, dung: dung };
})();
