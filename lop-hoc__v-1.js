/* Điều hướng mượt từ trang theo lớp (/lop-1 .. /lop-5) vào khung học/chơi có thanh kéo trở về */
'use strict';

(function () {
  var mLop = (location.pathname || '').match(/^\/(lop-[1-5])(?:\/|\.html)?$/i);
  var lopSlug = mLop ? mLop[1].toLowerCase() : '';

  var HOC_TAP_SLUGS = {
    'toan-lop-1': 1, 'toan-lop-2': 1, 'toan-lop-3': 1, 'toan-lop-4': 1, 'toan-lop-5': 1,
    'tieng-anh-lop-1': 1, 'tieng-anh-lop-2': 1, 'tieng-anh-lop-3': 1, 'tieng-anh-lop-4': 1, 'tieng-anh-lop-5': 1,
    'tieng-anh-nghe': 1, 'tieng-anh-pre-a1': 1, 'luyen-giao-tiep-tieng-anh': 1
  };

  var TU_DUY_SLUGS = {
    'quick-count': 1, 'shadow-matching': 1, 'lat-the': 1, 'me-cung': 1,
    'tangram': 1, 'tim-diem-khac': 1, 'odd-one-out': 1, 'math-balance': 1,
    'water-sort': 1, 'word-search': 1, 'noi-ong-nuoc': 1, 'thap-ha-noi': 1,
    'sudoku': 1, 'hexa-puzzle': 1, 'word-connect': 1, 'river-crossing': 1,
    'nonogram': 1, 'ghep-so-2048': 1, 'magic-square': 1, 'crossword': 1
  };

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin && a.origin !== location.origin) return;

    var slug = (a.pathname || '').replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '');
    if (!slug) return;

    var nhom = '';
    if (HOC_TAP_SLUGS[slug]) {
      nhom = '/hoc-tap';
    } else if (TU_DUY_SLUGS[slug] || (a.closest && a.closest('.lp-games'))) {
      nhom = '/tu-duy';
    }
    if (!nhom) return;

    e.preventDefault();
    var dich = nhom + '?mo=' + encodeURIComponent(slug) + (lopSlug ? '&ve=' + encodeURIComponent(lopSlug) : '');
    window.location.href = dich;
  });
})();
