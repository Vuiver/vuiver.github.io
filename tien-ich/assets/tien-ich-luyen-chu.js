/* =====================================================================
   TIỆN ÍCH – LÕI XẾP ĐOẠN CHO PHIẾU LUYỆN CHỮ (28/12/2026), cc20. Không đụng trang, chạy được trong Node.
   Mỗi ô Nội dung là MỘT ĐOẠN LIỀN: in đủ cả đoạn chữ mẫu, rồi cả đoạn để tô, rồi cả đoạn để tự viết; không chen dòng tô vào giữa các câu.
   Muốn ngắt quãng thì thêm ô. Riêng dãy chữ cái, vần, số vẫn tập từng dòng (mẫu – tô – trống ngay dưới).
   Cách trình bày theo kiểu của đoạn:
     van      đoạn văn: chữ đầu đoạn lùi vào 1 ô, viết liền hết dòng mới xuống dòng, không ngắt theo câu; mỗi lần Enter là một đoạn văn mới
     tho      thơ, ca dao, tục ngữ: mỗi câu một dòng, các dòng thẳng hàng, cả bài lùi vào cho cân; dòng trống giữa hai khổ
     luc-bat  thơ lục bát: câu 6 lùi vào hơn câu 8 đúng 1 ô
     cau      một câu, một từ đứng riêng
     roi      dãy chữ cái, vần, số: tập từng dòng
   Câu thơ dài hơn bề ngang giấy thì ngắt ở dấu câu hoặc giữa hai nhịp chẵn, phần sau viết lùi vào để biết là còn cùng một câu.
   window.TILC = {
     TOI_DA                       { o: số ô nhiều nhất, chu: số chữ mỗi ô }
     TEN                          tên từng kiểu
     doc(chuoi, kieu)             → { kieu, kho: [[dòng]] }; kieu = 'tu-dong' thì tự nhận
     tach(chuoi)                  → { ten, ds: [chuỗi] } | null   tách một ô thành nhiều ô (theo khổ, không có khổ thì theo dòng)
     xep(chuoi, kieu, m)          → { kieu, muc: [[hàng]], gay, cau }   m = { r(tiếng) bề ngang, du phần thừa cuối dòng, rong, o cạnh ô vuông, xh cao chữ x, don }
                                    hàng = { p: [{ t, x }], w, thut, lan, buoc, dinh (không tách khỏi hàng sau), khe (dòng trống giữa hai khổ) }
                                    gay = số câu thơ phải xuống dòng
     phieu(ds xep, c)             → [mục]; c = { to: 'mo' | 'cham', mo: số lượt tô, trong: số lượt tự viết }; mục = { khoi: [{ kieu, hang }] }
     chiaTrang(mục, moi)          → [trang]; trang = [{ d: hàng | null, kieu, muc, dau, le }]   moi = số hàng mỗi trang
   }
   Kiểm: kiem/kiem_luyen_chu.py
   ===================================================================== */
(function (g) {
  'use strict';
  var C = {}, DAU_CAU = /[,;:.!?…]["'”’»)\]]*$/, HET_CAU = /[.!?…]["'”’»)\]]*$/;
  C.TOI_DA = { o: 12, chu: 3000 };
  C.TEN = { cau: 'câu, từ', van: 'đoạn văn', tho: 'thơ, mỗi câu một dòng', 'luc-bat': 'thơ lục bát', roi: 'tập từng dòng' };

  /* ---------- Đọc nội dung ---------- */
  function gon(s) { return s.replace(/[\s\u00a0\u200b]+/g, ' ').trim(); }
  function chuanHoa(s) { s = String(s == null ? '' : s).replace(/\r\n?/g, '\n'); return s.normalize ? s.normalize('NFC') : s; }
  function laTieng(t) { return /[\p{L}\p{N}]/u.test(t); }
  function demTieng(s) { return s.split(' ').filter(laTieng).length; }
  function tachKho(s) {   /* dòng trống ngăn hai khổ */
    var ra = [], cu = [];
    s.split('\n').forEach(function (l) { l = gon(l); if (l) cu.push(l); else if (cu.length) { ra.push(cu); cu = []; } });
    if (cu.length) ra.push(cu);
    return ra;
  }
  function phang(kho) { return [].concat.apply([], kho); }
  function tachGach(s) {   /* thơ chép trên một dòng, các câu ngăn bằng dấu / (khổ ngăn bằng //) */
    if (!/\s\/{1,2}\s/.test(s)) return null;
    var kho = tachKho(s.replace(/[ \t]+\/\/[ \t]+/g, '\n\n').replace(/[ \t]+\/[ \t]+/g, '\n'));
    return phang(kho).every(function (l) { return demTieng(l) >= 2; }) ? kho : null;
  }
  function chiaLucBat(l) {   /* chuỗi 6 + 8 + 6 + 8 … tiếng viết liền trên một dòng */
    var tu = l.split(' '), ra = [], cu = [], n = 0, can = 6;
    tu.forEach(function (t) {
      if (n === can && laTieng(t)) { ra.push(cu.join(' ')); cu = []; n = 0; can = 14 - can; }
      cu.push(t); if (laTieng(t)) n++;
    });
    return n === can && ra.length ? ra.concat([cu.join(' ')]) : null;
  }
  function hoaDau(l) { var m = /[\p{L}\p{N}]/u.exec(l); return !!m && m[0] !== m[0].toLowerCase(); }
  function coThanh(s) { return !!s.normalize && /[\u0300\u0301\u0303\u0309\u0323]/.test(s.normalize('NFD')); }
  function laDay(dong) {   /* dãy chữ cái, vần, số: mọi tiếng từ 1 đến 3 chữ, không dấu câu; có dấu thanh thì phải là chữ thường (ba bà bá) */
    return dong.every(function (l) {
      return !/[,;:.!?…]/.test(l) && l.split(' ').every(function (t) { return Array.from(t).length <= 3; }) && !(coThanh(l) && hoaDau(l));
    });
  }
  function laLucBat(kho) {
    var n = 0, sai = 0;
    kho.forEach(function (k) {
      k.forEach(function (l, i) { var can = i % 2 ? 8 : 6, c = demTieng(l); n++; if (c !== can) sai += Math.abs(c - can) > 3 ? 9 : 1; });
      if (k.length < 2) sai += 9;
    });
    return n >= 2 && sai <= Math.floor(n / 4);
  }
  function coCauTrong(l) { return /[.!?…]["'”’»)\]]*\s+["'“‘«(\[–—-]*\s*\p{Lu}/u.test(l); }
  function laGachDau(l) { return /^[-–—]\s*\S/.test(l) && !/^[-–—]\d/.test(l); }
  function laVan(dong) {
    var ds = dong.map(demTieng), tong = 0, dai = 0, thoai = 0;
    ds.forEach(function (c) { tong += c; dai = Math.max(dai, c); });
    dong.forEach(function (l) { if (laGachDau(l)) thoai++; });
    var tb = tong / dong.length;
    if (noiDong(dong).length < dong.length && dong.some(coCauTrong)) return true;   /* văn chép về bị ngắt giữa câu */
    return tb >= 12 || dai >= 18 || (tb >= 9 && dong.some(coCauTrong)) || (thoai > 0 && (dai >= 10 || thoai * 2 >= dong.length));
  }
  function noiDong(dong) {   /* văn chép từ nơi khác bị ngắt giữa câu: dòng trước chưa hết câu mà dòng sau mở đầu bằng chữ thường thì nối lại */
    var ra = [];
    dong.forEach(function (l) {
      var c = ra.length - 1, m = /[\p{L}\p{N}]/u.exec(l);
      if (c >= 0 && !HET_CAU.test(ra[c]) && !/[:;]$/.test(ra[c]) && !laGachDau(l) && m && m[0] !== m[0].toUpperCase()) ra[c] += ' ' + l; else ra.push(l);
    });
    return ra;
  }
  C.doc = function (s, kieu) {
    s = chuanHoa(s); var kho = tachKho(s), dong = phang(kho), gach, lb, k = kieu;
    if (!C.TEN[k]) k = '';
    if (!dong.length) return { kieu: k || 'cau', kho: [] };
    gach = tachGach(s);
    if (!k) {
      if (gach) { kho = gach; k = laLucBat(kho) ? 'luc-bat' : 'tho'; }
      else if (laDay(dong)) k = 'roi';
      else if (dong.length === 1) {
        lb = chiaLucBat(dong[0]);
        if (lb && lb.every(hoaDau)) { kho = [lb]; k = 'luc-bat'; } else k = coCauTrong(dong[0]) ? 'van' : 'cau';
      } else k = laLucBat(kho) ? 'luc-bat' : laVan(dong) ? 'van' : 'tho';
    } else if (k === 'tho' || k === 'luc-bat') {
      if (gach) kho = gach;
      if (k === 'luc-bat') kho = kho.map(function (x) { return [].concat.apply([], x.map(function (l) { return (demTieng(l) >= 14 && chiaLucBat(l)) || [l]; })); });
    }
    if (k === 'van') kho = [noiDong(phang(kho))];
    return { kieu: k, kho: kho };
  };
  C.tach = function (s) {
    var d = C.doc(s, 'tu-dong'), van = d.kieu === 'van', kho = tachKho(chuanHoa(s));
    if (van || kho.length < 2) { var l = van ? d.kho[0] : phang(d.kho); return l.length > 1 ? { ten: van ? 'Tách từng đoạn văn' : 'Tách từng dòng', ds: l } : null; }
    return { ten: 'Tách từng khổ', ds: kho.map(function (k) { return k.join('\n'); }) };
  };

  /* ---------- Xếp dòng ---------- */
  function tachTieng(s, m) {   /* → { t: [tiếng], r: [bề ngang], cam: [không được xuống dòng ngay trước tiếng này] } */
    var t = [], cam = [], mo = false;
    s.split(' ').forEach(function (x) {
      var dau = !laTieng(x), c = t.length > 0 && (dau ? !/^["'“‘«(\[]+$/.test(x) : false) || mo;   /* dấu câu, gạch ngang đứng riêng đi liền tiếng trước */
      mo = dau && (t.length === 0 || /^["'“‘«(\[]+$/.test(x));                                     /* gạch đầu dòng, dấu mở ngoặc đi liền tiếng sau */
      if (m.r(x) + m.du <= m.rong - m.o) { t.push(x); cam.push(c); return; }
      var d = '', dauTien = true;   /* tiếng dài hơn cả dòng (gõ liền không cách): cắt theo chữ cái */
      Array.from(x).forEach(function (ch) { if (d && m.r(d + ch) + m.du > m.rong - m.o) { t.push(d); cam.push(dauTien && c); dauTien = false; d = ch; } else d += ch; });
      if (d) { t.push(d); cam.push(dauTien && c); }
    });
    return { t: t, cam: cam, r: t.map(function (x) { return m.r(x); }) };
  }
  function boDo(T, cach) {   /* bề ngang các tiếng a … b−1 */
    var cong = [0]; T.r.forEach(function (r, i) { cong.push(cong[i] + r); });
    return function (a, b) { return cong[b] - cong[a] + (b - a - 1) * cach; };
  }
  function hangTu(T, a, b, cach, thut) {
    var p = [], x = 0;
    for (var q = a; q < b; q++) { var bd = p.length ? x + cach : 0; p.push({ t: T.t[q], x: bd }); x = bd + T.r[q]; }
    return { p: p, w: x, thut: thut || 0, lan: 1, buoc: 0 };
  }
  /* viết kín dòng các tiếng từ a: dòng đầu rộng r1, các dòng sau rộng r2; trả các khoảng [đầu, cuối) */
  function kin(T, w, a, r1, r2) {
    var ds = [], n = T.t.length;
    while (a < n) {
      var r = ds.length ? r2 : r1, b = a + 1;
      while (b < n && w(a, b + 1) <= r) b++;
      if (b < n) { var c = b; while (c > a + 1 && T.cam[c]) c--; if (!T.cam[c]) b = c; }
      ds.push([a, b]); a = b;
    }
    return ds;
  }
  function dongKin(T, w, r1, r2) {   /* viết kín dòng + sửa hai chỗ xấu mà không tăng số dòng */
    var ds = kin(T, w, 0, r1, r2), L = ds.length, k;
    if (L < 2) return ds;
    function le(r) { return r[1] - r[0] >= 3 && DAU_CAU.test(T.t[r[1] - 2]) && !DAU_CAU.test(T.t[r[1] - 1]) && !T.cam[r[1] - 1]; }   /* dòng kết bằng một tiếng lẻ của câu sau */
    for (k = 0; k < L - 1; k++) if (le(ds[k])) {
      var sau = kin(T, w, ds[k][1] - 1, r2, r2);
      if (k + 1 + sau.length === L) ds = ds.slice(0, k).concat([[ds[k][0], ds[k][1] - 1]], sau);
    }
    var c = ds[L - 1], t = ds[L - 2];
    if (c[1] - c[0] === 1 && t[1] - t[0] >= 3 && !T.cam[t[1] - 1] && w(t[1] - 1, c[1]) <= r2) {   /* dòng cuối chỉ một tiếng: đưa thêm một tiếng xuống */
      t[1]--; c[0]--;
      if (le(t) && w(t[1] - 1, c[1]) <= r2) { t[1]--; c[0]--; }
    }
    return ds;
  }
  /* một dòng đứng riêng (câu, từ, dãy chữ): dãy chữ, từ ngắn thì lặp lại cho kín dòng; câu phải xuống dòng thì ưu tiên trọn vế ở dấu câu, các dòng đều nhau */
  function xepCau(s, m) {
    var T = tachTieng(s, m), n = T.t.length, day = n > 1 && laDay([s]), cach = day ? m.xh : .8 * m.xh, w = boDo(T, cach);
    var rong = m.rong - m.du, ds = kin(T, w, 0, rong, rong), L = ds.length, i, j, k;
    if (L > 1) {
      var moc = [0], theo = null;
      for (i = 1; i < n; i++) if (DAU_CAU.test(T.t[i - 1]) && !T.cam[i]) moc.push(i);
      moc.push(n); var M = moc.length;
      if (M - 1 >= L) {   /* f[k][j]: các tiếng 0 … moc[j]−1 thành k dòng trọn vế, đều nhau nhất */
        var f = [], tr = [];
        for (k = 0; k <= L; k++) { f.push([]); tr.push([]); for (j = 0; j < M; j++) { f[k].push(Infinity); tr[k].push(-1); } }
        f[0][0] = 0;
        for (k = 1; k <= L; k++) for (j = k; j < M; j++) for (i = k - 1; i < j; i++) {
          var r = w(moc[i], moc[j]), v = f[k - 1][i] + r * r;
          if (r <= rong && v < f[k][j]) { f[k][j] = v; tr[k][j] = i; }
        }
        if (f[L][M - 1] < Infinity) {
          var cat = [], ngan = Infinity, dai = 0;
          for (k = L, j = M - 1; k > 0; k--) { i = tr[k][j]; r = w(moc[i], moc[j]); cat.unshift([moc[i], moc[j]]); ngan = Math.min(ngan, r); dai = Math.max(dai, r); j = i; }
          if (ngan >= .4 * dai) theo = cat;
        }
      }
      if (!theo && day) {   /* dãy chữ cái, chữ số, vần: chia đều các dòng */
        var lo = Math.max.apply(null, T.r), hi = rong;
        for (k = 0; k < 18; k++) { var gi = (lo + hi) / 2; if (kin(T, w, 0, gi, gi).length > L) lo = gi; else hi = gi; }
        theo = kin(T, w, 0, hi, hi);
      }
      ds = theo || dongKin(T, w, rong, rong);
    }
    return ds.map(function (c) {
      var h = hangTu(T, c[0], c[1], cach), rw = h.w + m.du, lap = L === 1 && (day || n <= 3) && rw + m.don <= m.rong / 2;
      h.buoc = Math.ceil((rw + m.don) / m.don) * m.don;
      if (lap) { h.lan = Math.max(1, Math.floor((m.rong + m.don - rw) / h.buoc) + 1); while (h.lan > 1 && (h.lan - 1) * h.buoc + rw > m.rong) h.lan--; }
      return h;
    });
  }
  /* đoạn văn: dòng đầu lùi 1 ô */
  function xepVan(s, m) {
    var T = tachTieng(s, m), cach = .8 * m.xh, w = boDo(T, cach), rong = m.rong - m.du, ds = dongKin(T, w, rong - m.o, rong), L = ds.length;
    return ds.map(function (c, i) { var h = hangTu(T, c[0], c[1], cach, i ? 0 : m.o); h.dinh = (i === 0 && L > 1) || (i === L - 2); return h; });   /* không để lẻ một dòng đầu hoặc cuối đoạn sang trang khác */
  }
  /* một câu thơ, lùi vào t */
  function xepTho(T, m, t) {
    var cach = .8 * m.xh, w = boDo(T, cach), n = T.t.length, r1 = m.rong - m.du - t, k, tot = null;
    if (w(0, n) <= r1) return [hangTu(T, 0, n, cach, t)];
    for (var buoc = 2; buoc >= 0 && !tot; buoc--) {   /* gãy làm hai: phần sau lùi thêm 2 ô, không đủ chỗ thì 1 ô, 0 ô */
      var t2 = t + buoc * m.o, r2 = m.rong - m.du - t2;
      for (k = n - 1; k >= 1; k--) {
        if (T.cam[k] || w(0, k) > r1 || w(k, n) > r2) continue;
        var dau = 0, sau = 0; T.t.forEach(function (x, i) { if (laTieng(x)) { if (i < k) dau++; else sau++; } });
        var gia = (sau < 2 ? 40 : 0) + (dau < 2 ? 40 : 0) + (DAU_CAU.test(T.t[k - 1]) ? 0 : 6) + (dau % 2 ? 4 : 0) + (sau > dau ? 3 * (sau - dau) : 0) + .5 * sau;
        if (!tot || gia < tot.gia) tot = { gia: gia, k: k, t2: t2 };
      }
    }
    if (tot) return [hangTu(T, 0, tot.k, cach, t), hangTu(T, tot.k, n, cach, tot.t2)];
    t2 = Math.min(t + m.o, m.o);
    return dongKin(T, w, r1, m.rong - m.du - t2).map(function (c, i) { return hangTu(T, c[0], c[1], cach, i ? t2 : t); });
  }
  function xepBai(kho, m, lb) {
    var cach = .8 * m.xh, rong = m.rong - m.du, dai = [0, 0], ra = [], gay = 0, soCau = 0, a, tk;
    tk = kho.map(function (k) { return k.map(function (l, i) { var T = tachTieng(l, m), w = boDo(T, cach)(0, T.t.length), v = lb && i % 2 === 0 ? 1 : 0; if (w <= rong) dai[v] = Math.max(dai[v], w); else dai[v] = Infinity; return T; }); });
    var can = Math.max(dai[0], lb ? dai[1] + m.o : 0);   /* bề ngang cả bài khi câu dài nhất viết sát lề */
    a = can <= rong ? Math.max(0, Math.min(lb ? 2 : 3, Math.floor((rong - can) / 2 / m.o + 1e-6))) : 0;
    tk.forEach(function (k, s) {
      if (s) ra.push({ p: [], w: 0, thut: 0, lan: 1, buoc: 0, khe: true });
      k.forEach(function (T, i) {
        var t = a * m.o; soCau++;
        if (lb && i % 2 === 0) { t += m.o; if (boDo(T, cach)(0, T.t.length) > rong - t && boDo(T, cach)(0, T.t.length) <= rong) t = Math.max(0, a - 1) * m.o; }
        var h = xepTho(T, m, t); if (h.length > 1) gay++;
        h.forEach(function (x, j) { x.dinh = j < h.length - 1 || (lb ? i % 2 === 0 && i < k.length - 1 : (i === 0 || i === k.length - 2) && i < k.length - 1); ra.push(x); });
      });
    });
    return { hang: ra, gay: gay, cau: soCau };
  }
  C.xep = function (s, kieu, m) {
    m = { r: m.r, du: m.du, rong: m.rong + 1e-6, o: m.o, xh: m.xh, don: m.don };   /* sai số cộng dồn không làm rớt câu vừa khít dòng */
    var d = C.doc(s, kieu), dong = phang(d.kho), x;
    if (!dong.length) return { kieu: d.kieu, muc: [], gay: 0, cau: 0 };
    if (d.kieu === 'tho' || d.kieu === 'luc-bat') { x = xepBai(d.kho, m, d.kieu === 'luc-bat'); return { kieu: d.kieu, muc: [x.hang], gay: x.gay, cau: x.cau }; }
    if (d.kieu === 'van') return { kieu: 'van', muc: [[].concat.apply([], dong.map(function (l) { return xepVan(l, m); }))], gay: 0, cau: 0 };
    return { kieu: d.kieu, muc: dong.map(function (l) { return xepCau(l, m); }), gay: 0, cau: 0 };
  };

  /* ---------- Xếp phiếu, chia trang ---------- */
  C.phieu = function (ds, c) {
    var ra = [];
    ds.forEach(function (x) {
      x.muc.forEach(function (hang) {
        var khoi = [{ kieu: 'mau', hang: hang }], i;
        for (i = 0; i < c.mo; i++) khoi.push({ kieu: c.to, hang: hang });
        for (i = 0; i < c.trong; i++) khoi.push({ kieu: 'trong', hang: hang });
        ra.push({ khoi: khoi });
      });
    });
    return ra;
  };
  /* Đoạn vừa một trang thì không bao giờ bị cắt sang trang: chữ mẫu đi liền lượt tô đầu khi cả hai vừa một trang; cả mục vừa một trang thì ở trọn một trang.
     Đoạn dài hơn một trang thì cắt giữa hai khổ, không có khổ thì giữa hai câu; không tách cặp 6–8, không để lẻ một dòng đầu hoặc cuối. */
  function catDuoc(hang, tu, cho) {   /* số hàng lấy được từ tu mà không quá cho; 0 = nên sang trang mới */
    var con = hang.length - tu, k, kho = 0, cau = 0;
    if (con <= cho) return con;
    for (k = cho; k >= 1; k--) {
      if (hang[tu + k].khe && !kho) kho = k;
      if (!cau && !hang[tu + k - 1].dinh && !hang[tu + k - 1].khe) cau = k;
    }
    return kho && kho >= cho / 2 ? kho : cau;
  }
  /* Còn chỗ thì để một dòng trống giữa hai lượt, giữa hai đoạn cho dễ nhìn; chỉ làm khi không tốn thêm trang nào. */
  C.chiaTrang = function (muc, moi) { var a = chia(muc, moi, false), b = chia(muc, moi, true); return b.length <= a.length ? b : a; };
  function chia(muc, moi, thoang) {
    var trang = [[]], con = moi, truoc = 1;
    function sang() { if (trang[trang.length - 1].length) trang.push([]); con = moi; }
    function dat(k, mi, tu, den) {
      for (var i = tu; i < den; i++) { trang[trang.length - 1].push({ d: k.hang[i], kieu: k.kieu, muc: mi, dau: i === 0, le: k.hang.length > 1 }); con--; }
    }
    function thua(k, mi) { trang[trang.length - 1].push({ d: { p: [], w: 0, thut: 0, lan: 1, buoc: 0, khe: true }, kieu: k.kieu, muc: mi, dau: false, le: true }); con--; }
    muc.forEach(function (n, mi) {
      var L = n.khoi[0].hang.length, S = n.khoi.length, tong = L * S;
      if (tong > con && tong <= moi) sang();
      n.khoi.forEach(function (k, j) {
        if (L <= moi) {
          var can = j === 0 && S > 1 && 2 * L <= moi ? 2 * L : L;
          if (can > con) sang();
          if (thoang && con < moi) {   /* thêm dòng thưa nếu số lượt xếp được trên trang này không vì thế mà ít đi */
            if (L > 1 ? Math.floor(con / (L + 1)) >= Math.min(Math.floor(con / L), S - j) : j === 0 && truoc > 1 && con > tong) thua(k, mi);
          }
          dat(k, mi, 0, L); return;
        }
        var i = 0;
        while (i < L) {   /* đoạn dài hơn một trang */
          if (k.hang[i].khe) { if (i && con < moi && con > 0) dat(k, mi, i, i + 1); i++; continue; }   /* dòng trống giữa hai khổ không đứng đầu trang */
          var lay = con > 0 ? catDuoc(k.hang, i, con) : 0;
          if (i === 0 && con < moi && lay < Math.min(4, L)) lay = 0;   /* chỗ còn lại quá ít để mở đầu đoạn */
          if (!lay && con < moi) { sang(); continue; }
          if (!lay) lay = Math.min(con, L - i);
          dat(k, mi, i, i + lay); i += lay; if (i < L) sang();
        }
      });
      truoc = L;
    });
    if (trang.length > 1 && !trang[trang.length - 1].length) trang.pop();
    return trang;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = C; else g.TILC = C;
})(typeof window !== 'undefined' ? window : this);
