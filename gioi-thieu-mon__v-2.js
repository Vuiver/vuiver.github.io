/* Góc Học Tập – nút ⓘ "Giới thiệu …" cho trang học tập (14/12/2026)
   Gom phần mô tả cuối trang học thành một nút nhỏ đặt đúng chỗ khối cũ; bấm mới mở hộp (điện thoại: bảng trượt
   từ dưới lên, máy tính: hộp giữa màn hình). Cùng kiểu nút ⓘ "Giới thiệu trò chơi" (game-seo-guide.js).
   Khối được gom: section.seo-mon (Toán, Tiếng Anh 1–5, Đề kiểm tra, deploy chèn lúc triển khai), section.tv-seo-box
   (Tiếng Việt 1–5 và trang chung /tieng-viet), section.gt-gioi-thieu (Luyện giao tiếp, IKMC, TIMO), section.ti-seo
   (Tiện ích, 19/12/2026), section.pbt-seo (Phiếu bài tập, 19/12/2026). Trang có nhiều khối (vài trang tiện ích có bảng tra
   + bài hướng dẫn) thì gom chung một hộp theo thứ tự trên trang; chữ nút lấy data-gtm-nhan của khối đầu tiên có. Nội dung giữ nguyên trong HTML cho
   máy tìm kiếm; trình duyệt tắt JavaScript thì khối hiện như cũ.
   Chữ trên nút và tiêu đề hộp: data-gtm-nhan của khối, không có thì aria-label, không có nữa thì "Giới thiệu".
   Chỗ đặt nút: đúng chỗ khối cũ; khối có data-gtm-dat="<bộ chọn>" thì nút nằm cuối phần tử đó (Toán: cuối cột bài học). */
(function () {
  'use strict';
  var D = document, W = window;
  var CHON = 'section.seo-mon, section.tv-seo-box, section.gt-gioi-thieu, section.ti-seo, section.pbt-seo';
  function chay() {
    var ds = [].slice.call(D.querySelectorAll(CHON));
    ds = ds.filter(function (x) { return !ds.some(function (y) { return y !== x && y.contains(x); }); });
    var sec = ds[0];
    if (!sec || D.querySelector('.gtm-nut')) return;
    var nhan = '';
    ds.forEach(function (x) { nhan = nhan || x.getAttribute('data-gtm-nhan') || ''; });
    nhan = nhan || sec.getAttribute('aria-label') || 'Giới thiệu';
    var nut = D.createElement('button');
    nut.type = 'button'; nut.className = 'gtm-nut';
    nut.setAttribute('aria-haspopup', 'dialog'); nut.setAttribute('aria-expanded', 'false');
    nut.innerHTML = '<span class="gtm-nut__i" aria-hidden="true">i</span><span></span>';
    nut.lastChild.textContent = nhan;
    var phu = D.createElement('div');
    phu.className = 'gtm-phu'; phu.hidden = true;
    phu.innerHTML = '<div class="gtm-hop" role="dialog" aria-modal="true" aria-labelledby="gtmTieuDe" tabindex="-1">'
      + '<div class="gtm-dau"><span class="gtm-dau__i" aria-hidden="true">i</span><b id="gtmTieuDe"></b>'
      + '<button type="button" class="gtm-dong" aria-label="Đóng">✕</button></div><div class="gtm-than"></div></div>';
    phu.querySelector('#gtmTieuDe').textContent = nhan;
    var dat = sec.getAttribute('data-gtm-dat'), cho = null;
    try { cho = dat ? D.querySelector(dat) : null; } catch (e) { cho = null; }
    if (cho) cho.appendChild(nut); else sec.parentNode.insertBefore(nut, sec);
    /* Nền sáng hay tối: xem màu chữ của vùng chứa nút (trang nền tối như Tiếng Anh dùng chữ sáng) */
    try {
      var m = getComputedStyle(nut.parentNode).color.match(/\d+(\.\d+)?/g).map(Number);
      if ((0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.45) nut.classList.add('gtm-nut--sang');
    } catch (e) { }
    ds.forEach(function (x) { phu.querySelector('.gtm-than').appendChild(x); });
    D.body.appendChild(phu);
    D.documentElement.classList.add('gtm-gon');
    var hop = phu.querySelector('.gtm-hop'), than = phu.querySelector('.gtm-than'), cuCuon = '', hen = 0;
    than.tabIndex = -1;   /* vùng bài nhận tiêu điểm để phím mũi tên, Space, PgUp/PgDn cuộn bài */
    function mo() {
      if (!phu.hidden && phu.classList.contains('gtm-hien')) return;
      clearTimeout(hen);
      phu.hidden = false; nut.setAttribute('aria-expanded', 'true');
      cuCuon = D.documentElement.style.overflow; D.documentElement.style.overflow = 'hidden';
      than.scrollTop = 0;
      requestAnimationFrame(function () { phu.classList.add('gtm-hien'); than.focus({ preventScroll: true }); });
    }
    function dong() {
      if (phu.hidden || !phu.classList.contains('gtm-hien')) return;
      phu.classList.remove('gtm-hien'); nut.setAttribute('aria-expanded', 'false');
      D.documentElement.style.overflow = cuCuon;
      hen = setTimeout(function () { phu.hidden = true; }, 180);
      nut.focus({ preventScroll: true });
    }
    nut.addEventListener('click', mo);
    phu.querySelector('.gtm-dong').addEventListener('click', dong);
    phu.addEventListener('click', function (e) { if (e.target === phu) dong(); });
    /* Thao tác trong hộp không lọt xuống trang (trang học nghe chạm, phím trên cả cửa sổ) */
    ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup', 'mousemove', 'click', 'dblclick',
      'contextmenu', 'touchstart', 'touchmove', 'touchend', 'wheel'].forEach(function (t) {
      phu.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    /* Khi hộp đang mở: chặn phím đi tới trang, Esc để đóng, Tab quanh trong hộp */
    W.addEventListener('keydown', function (e) {
      if (phu.hidden) return;
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); dong(); return; }
      if (e.key === 'Tab') {
        var ds = [].slice.call(hop.querySelectorAll('a[href], button')), dau = ds[0], cuoi = ds[ds.length - 1];
        if (e.shiftKey && (D.activeElement === dau || D.activeElement === hop || D.activeElement === than)) { e.preventDefault(); cuoi.focus(); }
        else if (!e.shiftKey && D.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
      }
    }, true);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', chay); else chay();
})();
