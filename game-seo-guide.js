/* Góc Học Tập – nút ⓘ "Giới thiệu trò chơi" (13/12/2026)
   Gom bài giới thiệu dưới khung chơi (section.game-seo-guide) thành một nút nhỏ; bấm mới mở thành hộp
   (điện thoại: bảng trượt từ dưới lên, máy tính: hộp giữa màn hình). Nội dung bài giữ nguyên trong HTML
   cho máy tìm kiếm; trình duyệt tắt JavaScript thì bài vẫn hiện như cũ.
   Đổi chữ trên nút: thêm data-gsg-nhan="..." vào thẻ section. */
(function () {
  'use strict';
  var D = document, W = window;
  function chay() {
    var sec = D.querySelector('section.game-seo-guide');
    if (!sec || D.querySelector('.gsg-nut')) return;
    var nhan = sec.getAttribute('data-gsg-nhan') || 'Giới thiệu trò chơi';
    var nut = D.createElement('button');
    nut.type = 'button'; nut.className = 'gsg-nut';
    nut.setAttribute('aria-haspopup', 'dialog'); nut.setAttribute('aria-expanded', 'false');
    nut.innerHTML = '<span class="gsg-nut__i" aria-hidden="true">i</span><span></span>';
    nut.lastChild.textContent = nhan;
    var phu = D.createElement('div');
    phu.className = 'gsg-phu'; phu.hidden = true;
    phu.innerHTML = '<div class="gsg-hop" role="dialog" aria-modal="true" aria-labelledby="gsgTieuDe" tabindex="-1">'
      + '<div class="gsg-dau"><span class="gsg-dau__i" aria-hidden="true">i</span><b id="gsgTieuDe"></b>'
      + '<button type="button" class="gsg-dong" aria-label="Đóng">✕</button></div><div class="gsg-than"></div></div>';
    phu.querySelector('#gsgTieuDe').textContent = nhan;
    sec.parentNode.insertBefore(nut, sec);
    /* Nền sáng hay tối: xem màu chữ của vùng chứa nút (trang nền tối dùng chữ sáng) */
    try {
      var m = getComputedStyle(nut.parentNode).color.match(/\d+(\.\d+)?/g).map(Number);
      if ((0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.45) nut.classList.add('gsg-nut--sang');
    } catch (e) { }
    phu.querySelector('.gsg-than').appendChild(sec);
    D.body.appendChild(phu);
    D.documentElement.classList.add('gsg-gon');
    var hop = phu.querySelector('.gsg-hop'), than = phu.querySelector('.gsg-than'), cuCuon = '', hen = 0;
    than.tabIndex = -1;   /* vùng bài nhận tiêu điểm để phím mũi tên, Space, PgUp/PgDn cuộn bài */
    function mo() {
      if (!phu.hidden && phu.classList.contains('gsg-hien')) return;
      clearTimeout(hen);
      phu.hidden = false; nut.setAttribute('aria-expanded', 'true');
      cuCuon = D.documentElement.style.overflow; D.documentElement.style.overflow = 'hidden';
      than.scrollTop = 0;
      requestAnimationFrame(function () { phu.classList.add('gsg-hien'); than.focus({ preventScroll: true }); });
    }
    function dong() {
      if (phu.hidden || !phu.classList.contains('gsg-hien')) return;
      phu.classList.remove('gsg-hien'); nut.setAttribute('aria-expanded', 'false');
      D.documentElement.style.overflow = cuCuon;
      hen = setTimeout(function () { phu.hidden = true; }, 180);
      nut.focus({ preventScroll: true });
    }
    nut.addEventListener('click', mo);
    phu.querySelector('.gsg-dong').addEventListener('click', dong);
    phu.addEventListener('click', function (e) { if (e.target === phu) dong(); });
    /* Thao tác trong hộp không lọt xuống trò chơi (nhiều trò nghe chuột, chạm trên cả cửa sổ) */
    ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'mousedown', 'mouseup', 'mousemove', 'click', 'dblclick',
      'contextmenu', 'touchstart', 'touchmove', 'touchend', 'wheel'].forEach(function (t) {
      phu.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    /* Khi hộp đang mở: chặn phím đi tới trò chơi (mũi tên, số, Enter…), Esc để đóng, Tab quanh trong hộp */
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
