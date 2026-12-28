/* =====================================================================
   TẬP VIẾT CƠ BẢN – xếp phiếu in cho kín khổ A4 (27/12/2026), không đụng tới giao diện, chạy được trong Node để kiểm thử.
   Chiều cao tính bằng mm; dinh, sau (chữ cao trên, sâu dưới dòng kẻ đậm) và mọi số đo của lưới tính bằng ô li.
   TITAP = {
     soDo(dinh, sau, N)         lưới cho một chữ: dau = số ô li từ mép trên tới chân chữ dòng đầu, nac = khoảng cách hai dòng viết (chẵn ô vuông N),
                                day = số ô li dưới chân chữ dòng cuối
     chiaDong(n, cach, to)      n dòng tập của một chữ → ['mo' | 'cham' | 'diem' | 'viet', …]
     kin(o)                     một chữ một trang: số dòng, chiều cao phần hướng dẫn, số ô li kéo thêm ở đáy lưới để kín trang
     nhieu(khoi, o)             nhiều chữ một trang: chia chữ vào trang, chia đều dòng tập, kéo lưới kín trang
     bang(ds, o)                mỗi dòng một chữ: chia đều các chữ vào ít trang nhất, phần còn lại của trang thành dòng ôn, dòng tự viết }
   ===================================================================== */
(function (g) {
  'use strict';
  var E = 1e-6;

  function soDo(dinh, sau, N) {
    var len = Math.max(.5, dinh), s = Math.max(0, sau);
    return { dau: Math.ceil(len / N - E) * N, nac: Math.max(N, Math.ceil((len + s) / N - E) * N), day: s > .2 ? Math.ceil(s + .25) : 1 };
  }
  var HO = .4;   /* khoảng hở phía trên chữ (ô li), đã gồm trong dinh */
  function caoLuoi(d, dong, li) { return (d.dau + (dong - 1) * d.nac + d.day) * li; }

  /* cach: 'buoc' tô → viết theo chấm đặt bút → tự viết; 'to' tô cả trang; 'xen' một dòng tô, một dòng viết; 'viet' tô ít, tự viết nhiều
     to:   'ca' nửa đầu chữ mờ, nửa sau chữ chấm; 'mo'; 'cham' */
  function chiaDong(n, cach, to) {
    var kq = [], a, b, i;
    if (cach === 'xen') for (i = 0; i < n; i++) kq.push(i % 2 ? 'viet' : 'T');
    else {
      if (cach === 'to' || n === 1) { a = n; b = 0; }
      else if (cach === 'viet') { a = Math.max(1, Math.round(.15 * n)); b = n >= 5 ? Math.max(1, Math.round(.2 * n)) : 0; }
      else { a = Math.min(n - 1, Math.max(1, Math.round(.5 * n))); b = n >= 4 ? Math.max(1, Math.round(.2 * n)) : 0; }
      for (i = 0; i < n; i++) kq.push(i < a ? 'T' : i < a + b ? 'diem' : 'viet');
    }
    var soT = kq.filter(function (k) { return k === 'T'; }).length, k = 0;
    return kq.map(function (x) { if (x !== 'T') return x; k++; return to === 'mo' || to === 'cham' ? to : k <= Math.ceil(soT / 2) ? 'mo' : 'cham'; });
  }

  /* o = { cao, gMin, gMax, khe, d (soDo), li }: phần hướng dẫn cao gMin … gMax, cách lưới khe mm */
  function kin(o) {
    var con = o.cao - o.gMin - o.khe, dong = Math.max(1, Math.floor((con - (o.d.dau + o.d.day) * o.li) / (o.d.nac * o.li) + E) + 1);
    var du = Math.max(0, con - caoLuoi(o.d, dong, o.li)), them0 = Math.min(du, Math.max(0, o.gMax - o.gMin)), them = Math.floor((du - them0) / o.li + E);
    return { dong: dong, them: them, g: o.gMin + du - them * o.li, luoi: caoLuoi(o.d, dong, o.li) + them * o.li };
  }

  /* khoi[i] = { cDau (chiều cao phần hướng dẫn), d }; o = { cao, khe (giữa hai chữ), li, so (số chữ tối đa mỗi trang), it (số dòng tập ít nhất) } */
  function nhieu(khoi, o) {
    var trang = [], i = 0;
    function can(tu, n, it) { var t = (n - 1) * o.khe; for (var j = tu; j < tu + n; j++) t += khoi[j].cDau + caoLuoi(khoi[j].d, it, o.li); return t; }
    while (i < khoi.length) {
      var con = khoi.length - i, n = Math.ceil(con / Math.ceil(con / o.so)), it = o.it;
      while (n > 1 && can(i, n, it) > o.cao + E) n--;
      while (it > 1 && can(i, n, it) > o.cao + E) it--;
      var du = o.cao - can(i, n, it), ds = [], j, them, chon;
      for (j = 0; j < n; j++) ds.push({ i: i + j, dong: it, them: 0 });
      for (;;) {   /* thêm từng dòng cho chữ đang có phần lưới thấp nhất mà còn vừa */
        chon = null;
        ds.forEach(function (k) { var c = khoi[k.i].d.nac * o.li; if (c <= du + E && (!chon || k.dong * c < chon.dong * khoi[chon.i].d.nac * o.li - E)) chon = k; });
        if (!chon) break;
        chon.dong++; du -= khoi[chon.i].d.nac * o.li;
      }
      for (j = 0, them = Math.max(0, Math.floor(du / o.li + E)); j < them; j++) ds[n - 1 - j % n].them++;
      du = Math.max(0, du - them * o.li);
      var y = 0, ho = du / (2 * n - 1);   /* phần lẻ chưa tới một ô li rải vào các khe: giữa hướng dẫn và lưới, giữa hai chữ */
      ds.forEach(function (k) { k.y = y; k.ho = ho; k.luoi = caoLuoi(khoi[k.i].d, k.dong, o.li) + k.them * o.li; y += khoi[k.i].cDau + ho + k.luoi + o.khe + ho; });
      trang.push(ds); i += n;
    }
    return trang;
  }

  /* ds = [{ dinh, sau }]; o = { cao, N, li } → { nac, trang: [{ tu, den, hang: [{ y, i, lan } | { y, on: k } | { y, trong: 1 }], li }] }
     y = số ô li từ mép trên lưới tới chân chữ của dòng, on = thứ tự dòng ôn lại, li = số ô li của cả lưới (kín trang).
     Các dòng cách đều nac; riêng dòng có nét khuyết dưới mà dòng dưới là chữ cao thì cách thêm một ô vuông cho khỏi chạm nhau (g rồi tới h). */
  function bang(ds, o) {
    var N = o.N, n = ds.length, tong = Math.floor(o.cao / o.li + E), nac = N, trang = [], i;
    ds.forEach(function (d) { nac = Math.max(nac, Math.ceil(d.dinh / N - E) * N); });
    function xep(tu, m, L) {   /* các dòng của m chữ, mỗi chữ L dòng; null nếu không vừa */
      var hang = [], y = nac, cu = null, j, k;
      for (j = 0; j < m; j++) for (k = 0; k < L; k++) {
        var d = ds[tu + j]; if (cu) y += Math.max(nac, Math.ceil((cu.sau + d.dinh) / N - E) * N);
        hang.push({ y: y, i: tu + j, lan: k }); cu = d;
      }
      return y + (cu && cu.sau > .2 ? Math.ceil(cu.sau + .25) : 1) <= tong ? hang : null;
    }
    function chia(toiDa) {   /* xếp lần lượt, mỗi trang không quá toiDa chữ → số chữ từng trang */
      var kq = [], tu = 0, m;
      while (tu < n) { for (m = 1; m < toiDa && tu + m < n && xep(tu, m + 1, 1); m++); kq.push(m); tu += m; }
      return kq;
    }
    var it = chia(n || 1), deu = it, toiDa;
    for (toiDa = Math.ceil(n / Math.max(1, it.length)); toiDa <= n; toiDa++) { deu = chia(toiDa); if (deu.length === it.length) break; }   /* số trang ít nhất, các trang đều chữ nhau */
    i = 0; deu.forEach(function (m) {
      var L = 1, hang = xep(i, m, 1) || [{ y: nac, i: i, lan: 0 }], h, k = 0, y, sau = 0, dinh = 0, cu = ds[i + m - 1].sau, b, cuoi;
      while ((h = xep(i, m, L + 1))) { hang = h; L++; }
      ds.slice(i, i + m).forEach(function (d) { sau = Math.max(sau, d.sau); dinh = Math.max(dinh, d.dinh); });
      for (;; k++) {   /* phần còn lại của trang: xen kẽ dòng ôn các chữ của trang và dòng tự viết */
        b = k % 2 ? nac : Math.max(nac, Math.ceil(((k ? 0 : cu) + dinh) / N - E) * N); y = hang[hang.length - 1].y + b; cuoi = k % 2 || sau <= .2 ? 1 : Math.ceil(sau + .25);
        if (y + cuoi > tong) break;
        hang.push(k % 2 ? { y: y, trong: 1 } : { y: y, on: k / 2 });
      }
      trang.push({ tu: i, den: i + m, hang: hang, li: tong }); i += m;
    });
    return { nac: nac, trang: trang };
  }

  var kq = { HO: HO, soDo: soDo, caoLuoi: caoLuoi, chiaDong: chiaDong, kin: kin, nhieu: nhieu, bang: bang };
  if (typeof module !== 'undefined' && module.exports) module.exports = kq; else g.TITAP = kq;
})(this);
