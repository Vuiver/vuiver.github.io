/* Góc Học Tập – hộp "Video bài giảng" dùng chung (19/12/2026)
   Toán lớp 1–5: nút "Video bài giảng" ở mỗi dòng bài mở hộp này.

   VideoBaiGiang.mo({
     tieuDe: 'Bài 21. Số có hai chữ số',   // tên bài
     phu:    'Toán lớp 1',                  // dòng nhỏ phía trên tên bài
     ds:     [{ id: 'mã YouTube 11 ký tự', ten: 'Tiết 1' }, …],
     chiSo:  0,                             // video mở đầu tiên
     nutLam: { chu: 'Làm bài tập ngay', onClick: fn }   // nút cuối hộp, bỏ trống thì không hiện
   });
   VideoBaiGiang.dong();

   - Trình phát YouTube chỉ tải khi bé bấm ▶ trên ảnh bìa; đang phát mà đổi tiết thì phát luôn tiết mới.
   - Đóng bằng nút ✕, phím Esc hoặc chạm ra ngoài hộp; đóng là gỡ khung YouTube nên tiếng dừng ngay.
   - Phím Tab chỉ đi vòng trong hộp; đóng xong trả tiêu điểm về nút đã mở hộp.
   - Kèm CSS: video-bai-giang.css (cùng số phiên bản). */
(function (W, D) {
  'use strict';
  var HT = null;   // { phu, hop, ds, i, dangPhat, nutLam, truoc, cuonCu }

  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7L9.52 4.75A1 1 0 0 0 8 5.6z" fill="currentColor"/></svg>',
    phim: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
    but: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2.2"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function anhBia(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
  function linkNhung(id) {
    return 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
  }

  function dong() {
    if (!HT) return;
    var ht = HT;
    HT = null;
    D.removeEventListener('keydown', phim, true);
    ht.phu.remove();
    D.documentElement.classList.remove('vbg-dang-mo');
    if (ht.truoc && ht.truoc.focus) { try { ht.truoc.focus({ preventScroll: true }); } catch (e) { ht.truoc.focus(); } }
  }

  function veKhung() {
    var v = HT.ds[HT.i];
    var khung = HT.hop.querySelector('.vbg-khung');
    if (HT.dangPhat) {
      khung.innerHTML = '<iframe src="' + linkNhung(v.id) + '" title="' + esc(HT.tieuDe + ' – ' + v.ten) + '" '
        + 'allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    } else {
      khung.innerHTML = '<button type="button" class="vbg-bia" aria-label="Phát video: ' + esc(v.ten) + '">'
        + '<img src="' + anhBia(v.id) + '" alt="" decoding="async" onerror="this.style.display=\'none\'">'
        + '<span class="vbg-play">' + IC.play + '</span>'
        + '<span class="vbg-bia-ten">' + esc(v.ten) + '</span></button>';
      khung.querySelector('.vbg-bia').onclick = function () { HT.dangPhat = true; veKhung(); };
    }
    // hàng nút tiết, đếm, trước / sau
    HT.hop.querySelectorAll('.vbg-chip').forEach(function (c, k) {
      var on = k === HT.i;
      c.classList.toggle('on', on);
      c.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on && c.scrollIntoView && c.parentNode.scrollWidth > c.parentNode.clientWidth) {
        var cha = c.parentNode, x = c.offsetLeft - (cha.clientWidth - c.offsetWidth) / 2;
        try { cha.scrollTo({ left: x, behavior: 'smooth' }); } catch (e) { cha.scrollLeft = x; }
      }
    });
    var dem = HT.hop.querySelector('.vbg-dem');
    if (dem) dem.innerHTML = '<b>' + esc(v.ten) + '</b>' + (HT.ds.length > 1 ? '<span>Video ' + (HT.i + 1) + '/' + HT.ds.length + '</span>' : '');
    var tr = HT.hop.querySelector('.vbg-truoc'), sau = HT.hop.querySelector('.vbg-sau');
    if (tr) tr.disabled = HT.i === 0;
    if (sau) sau.disabled = HT.i === HT.ds.length - 1;
  }

  function chon(i) {
    if (!HT || i < 0 || i >= HT.ds.length || i === HT.i) return;
    HT.i = i;
    veKhung();
  }

  function phim(e) {
    if (!HT) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dong(); return; }
    if (e.key === 'Tab') {
      var ds = Array.prototype.filter.call(
        HT.hop.querySelectorAll('button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'),
        function (x) { return x.offsetParent !== null || x.tagName === 'IFRAME'; });
      if (!ds.length) return;
      var dau = ds[0], cuoi = ds[ds.length - 1];
      if (e.shiftKey && (D.activeElement === dau || !HT.hop.contains(D.activeElement))) { e.preventDefault(); cuoi.focus(); }
      else if (!e.shiftKey && (D.activeElement === cuoi || !HT.hop.contains(D.activeElement))) { e.preventDefault(); dau.focus(); }
    }
  }

  function mo(o) {
    o = o || {};
    var ds = (o.ds || []).filter(function (v) { return v && /^[A-Za-z0-9_-]{11}$/.test(String(v.id)); });
    if (!ds.length) return;
    dong();
    var nhieu = ds.length > 1;
    var phu = D.createElement('div');
    phu.className = 'vbg-phu';
    phu.innerHTML = '<div class="vbg-hop" role="dialog" aria-modal="true" aria-labelledby="vbgTieuDe">'
      + '<div class="vbg-dau">'
      + '<span class="vbg-dau-ic">' + IC.phim + '</span>'
      + '<div class="vbg-dau-chu"><small>' + esc(o.phu ? o.phu + ' · Video bài giảng' : 'Video bài giảng') + '</small>'
      + '<b id="vbgTieuDe">' + esc(o.tieuDe || '') + '</b></div>'
      + '<button type="button" class="vbg-dong" aria-label="Đóng video">✕</button>'
      + '</div>'
      + '<div class="vbg-khung"></div>'
      + (nhieu ? '<div class="vbg-chips" role="tablist" aria-label="Chọn video">' + ds.map(function (v, k) {
        return '<button type="button" role="tab" class="vbg-chip" data-i="' + k + '">' + esc(v.ten) + '</button>';
      }).join('') + '</div>' : '')
      + '<div class="vbg-chan">'
      + '<div class="vbg-dem"></div>'
      + '<div class="vbg-nut">'
      + (nhieu ? '<button type="button" class="vbg-btn vbg-truoc">← Video trước</button><button type="button" class="vbg-btn vbg-sau">Video tiếp →</button>' : '')
      + (o.nutLam ? '<button type="button" class="vbg-btn vbg-lam">' + IC.but + '<span>' + esc(o.nutLam.chu || 'Làm bài tập ngay') + '</span></button>' : '')
      + '</div></div></div>';
    D.body.appendChild(phu);
    D.documentElement.classList.add('vbg-dang-mo');
    var hop = phu.querySelector('.vbg-hop');
    HT = { phu: phu, hop: hop, ds: ds, tieuDe: o.tieuDe || '', i: Math.max(0, Math.min(ds.length - 1, Number(o.chiSo) || 0)),
      dangPhat: false, truoc: D.activeElement };

    phu.addEventListener('mousedown', function (e) { if (e.target === phu) HT && (HT.chamNen = true); });
    phu.addEventListener('click', function (e) { if (e.target === phu && HT && HT.chamNen) dong(); if (HT) HT.chamNen = false; });
    hop.querySelector('.vbg-dong').onclick = dong;
    hop.querySelectorAll('.vbg-chip').forEach(function (c) { c.onclick = function () { chon(Number(c.getAttribute('data-i'))); }; });
    var tr = hop.querySelector('.vbg-truoc'), sau = hop.querySelector('.vbg-sau'), lam = hop.querySelector('.vbg-lam');
    if (tr) tr.onclick = function () { chon(HT.i - 1); };
    if (sau) sau.onclick = function () { chon(HT.i + 1); };
    if (lam) lam.onclick = function () {
      var f = o.nutLam && o.nutLam.onClick;
      dong();
      if (typeof f === 'function') f();
    };
    D.addEventListener('keydown', phim, true);
    veKhung();
    var dau = hop.querySelector('.vbg-bia') || hop.querySelector('.vbg-dong');
    try { dau.focus({ preventScroll: true }); } catch (e) { dau.focus(); }
  }

  W.VideoBaiGiang = { mo: mo, dong: dong };
})(window, document);
