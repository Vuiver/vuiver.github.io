/* =====================================================================
   QUY TRÌNH VIẾT CHỮ – phần tính toán (26/12/2026), không đụng tới giao diện, chạy được trong Node để kiểm thử.
   Đơn vị: ô li; gốc ở đường kẻ 1 (chân chữ), y hướng lên; đường kẻ N ở y = N − 1. Dữ liệu nét: tien-ich-net-viet-dl.js.
   TINV(DL) → {
     ds, tim(ma), theoKyTu(kt), tach(chuoi)            tra cứu chữ
     net(d), bo(chu)                                   lấy mẫu một nét, cả bộ nét của một chữ
     hop(chu), khung(chu), nhanSo(chu, R), muiTen(n)   khung chữ, chỗ đặt số thứ tự, mũi tên chỉ hướng
     cham(chu, buoc)                                   các chấm rải dọc nét (kiểu tô chữ chấm)
     tap(chu, muc)                                     theo dõi nét người học viết: xuong(x, y), di(x, y), len() }
   ===================================================================== */
(function (g) {
  'use strict';
  var BUOC = .05;   /* khoảng cách lấy mẫu trên nét (ô li) */

  function cach(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }

  /* "M x y L x y C x1 y1 x2 y2 x y …" → các đoạn [loại, x0, y0, …] */
  function docDuong(d) {
    var kq = [], re = /([MLC])([^MLC]*)/g, m, x = 0, y = 0;
    while ((m = re.exec(d))) {
      var s = (m[2].match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), i;
      if (m[1] === 'M') { x = s[0]; y = s[1]; }
      else if (m[1] === 'L') for (i = 0; i < s.length; i += 2) { kq.push(['L', x, y, s[i], s[i + 1]]); x = s[i]; y = s[i + 1]; }
      else for (i = 0; i < s.length; i += 6) { kq.push(['C', x, y].concat(s.slice(i, i + 6))); x = s[i + 4]; y = s[i + 5]; }
    }
    return kq;
  }

  /* đường gấp khúc p qua các điểm cách đều `buoc`, s = quãng đường tính từ đầu nét, L = độ dài nét */
  function rai(tho, buoc) {
    var p = [tho[0].slice()], s = [0], L = 0, du = 0, i;
    for (i = 1; i < tho.length; i++) L += cach(tho[i - 1], tho[i]);
    var n = Math.max(1, Math.round(L / buoc)), b = L / n, di = 0, k = 1;
    for (i = 1; i < tho.length; i++) {
      var a = tho[i - 1], c = tho[i], d = cach(a, c);
      while (k < n && di + d >= k * b - 1e-9) { var t = d ? (k * b - di) / d : 0; p.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); s.push(k * b); k++; }
      di += d;
    }
    p.push(tho[tho.length - 1].slice()); s.push(L);
    return { p: p, s: s, L: L, du: du };
  }
  var NHO = {};
  function net(d) {
    if (NHO[d]) return NHO[d];
    var kq;
    if (d.indexOf('cham') === 0) {
      var c = d.slice(5).split(',').map(Number);
      kq = { cham: true, p: [c], s: [0], L: 0 };
    } else {
      var tho = [];
      docDuong(d).forEach(function (o) {
        var n, i, t, u;
        if (!tho.length) tho.push([o[1], o[2]]);
        if (o[0] === 'L') { tho.push([o[3], o[4]]); return; }
        n = Math.max(8, Math.ceil((Math.hypot(o[3] - o[1], o[4] - o[2]) + Math.hypot(o[5] - o[3], o[6] - o[4]) + Math.hypot(o[7] - o[5], o[8] - o[6])) / .01));
        for (i = 1; i <= n; i++) {
          t = i / n; u = 1 - t;
          tho.push([u * u * u * o[1] + 3 * u * u * t * o[3] + 3 * u * t * t * o[5] + t * t * t * o[7], u * u * u * o[2] + 3 * u * u * t * o[4] + 3 * u * t * t * o[6] + t * t * t * o[8]]);
        }
      });
      kq = rai(tho, BUOC); delete kq.du;
    }
    return (NHO[d] = kq);
  }
  /* hướng đi của bút (rad) quanh điểm thứ i */
  function huong(n, i) { var a = n.p[Math.max(0, i - 2)], b = n.p[Math.min(n.p.length - 1, i + 2)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }

  /* các chỗ nét tự cắt chính nó, chỉ lấy vòng nhỏ (chiều dài vòng ≤ 2 ô li): vòng xoắn của b, k, r, s, v, chữ hoa… */
  function vongXoan(p, s) {
    var kq = [], i, j, q = 2;
    for (i = 0; i + q < p.length; i += q) for (j = i + 2 * q; j + q < p.length; j += q) {
      if (s[j] - s[i] > 2) break;
      var a = p[i], b = p[i + q], c = p[j], d = p[j + q], u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], m = u[0] * v[1] - u[1] * v[0];
      if (Math.abs(m) < 1e-9) continue;
      var t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / m, r = ((c[0] - a[0]) * u[1] - (c[1] - a[1]) * u[0]) / m;
      if (t >= 0 && t < 1 && r >= 0 && r < 1 && s[j] - s[i] > .4) kq.push({ x: a[0] + u[0] * t, y: a[1] + u[1] * t, dai: s[j] - s[i], s0: s[i], s1: s[j] });
    }
    return kq;
  }

  /* mức luyện: dau = được đặt bút lệch tối đa, lech = nét lệch tối đa, cuoi = được thiếu tối đa ở cuối nét, sao = lệch trung bình để được 3, 2 sao (ô li) */
  var MUC = { 1: { dau: .55, lech: .55, cuoi: .45, sao: [.14, .26] }, 2: { dau: .6, lech: .6, cuoi: .5, sao: [.18, .32] }, 3: { dau: .8, lech: .8, cuoi: .6, sao: [.27, .46] } };
  function nguong(muc, n) {   /* nét nhỏ (dấu mũ, dấu thanh) thì ngưỡng hẹp lại theo cỡ của nét */
    var m = MUC[muc] || MUC[1];
    if (n.co === undefined) {
      var x = n.p.map(function (p) { return p[0]; }), y = n.p.map(function (p) { return p[1]; });
      n.co = Math.max(Math.max.apply(null, x) - Math.min.apply(null, x), Math.max.apply(null, y) - Math.min.apply(null, y));
    }
    return { dau: Math.min(m.dau, .3 + .25 * n.co), lech: Math.min(m.lech, .2 + .2 * n.co), cuoi: Math.min(m.cuoi, .3 * n.L), sao: m.sao };
  }

  function tao(DL) {
    var theoMa = {}, theoKt = {}, BO = {};
    DL.CHU.forEach(function (c) { theoMa[c.m] = c; if ((c.n === 'th' || c.n === 'so' || c.n === 'ho') && !theoKt[c.c]) theoKt[c.c] = c; });
    var THANH = { '\u0300': 'dt-huyen', '\u0301': 'dt-sac', '\u0309': 'dt-hoi', '\u0303': 'dt-nga', '\u0323': 'dt-nang' };

    function bo(c) { return BO[c.m] || (BO[c.m] = c.net.map(function (n) { return net(n[3]); })); }

    /* chuỗi bất kì → mã các chữ cái, chữ số có trong chuỗi, mỗi chữ một lần theo thứ tự gặp; dấu thanh xếp cuối */
    function tach(chuoi) {
      var kq = [], co = {}, thanh = [], la = {};
      Array.from(String(chuoi).normalize('NFD')).join('').replace(/([\s\S])([\u0300-\u036f]*)/g, function (_, goc, dau) {
        var rieng = '', t = '';
        Array.from(dau).forEach(function (d) { if (THANH[d]) t = THANH[d]; else rieng += d; });
        var kt = (goc + rieng).normalize('NFC'), c = theoKt[kt];
        if (c && !co[c.m]) { co[c.m] = 1; kq.push(c.m); }
        else if (!c && goc.trim() && /[A-Za-z\u00c0-\u1ef9]/.test(kt)) la[kt] = 1;
        if (c && t && thanh.indexOf(t) < 0) thanh.push(t);
        return '';
      });
      return { ma: kq.concat(thanh), la: Object.keys(la) };
    }

    function hop(c) {
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      bo(c).forEach(function (n) { n.p.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
      return { x0: x0, x1: x1, y0: y0, y1: y1 };
    }

    /* chỗ đặt số thứ tự của từng nét: quanh điểm đặt bút, tránh đè lên nét và lên số khác. R = bán kính vòng số (ô li) */
    var SO = {};
    function nhanSo(c, R) {
      var khoa = c.m + '|' + R; if (SO[khoa]) return SO[khoa];
      var b = bo(c), dat = [], nen = c.nen && theoMa[c.nen] ? bo(theoMa[c.nen]) : [], moi = b.concat(nen);
      b.forEach(function (n, k) {
        var d = n.p[0], tot = null, min = 1e9, r, a, i, h = n.cham ? Math.PI / 2 : huong(n, 0);
        for (r = R + .16; r <= R + .95; r += .1) for (a = 0; a < 24; a++) {
          var goc = a * Math.PI / 12, x = d[0] + r * Math.cos(goc), y = d[1] + r * Math.sin(goc), gia = (r - R) * .9 + .12 * (1 + Math.cos(goc - h)), q;
          for (q = 0; q < moi.length; q++) for (i = 0; i < moi[q].p.length; i += 2) {
            var e = R + .13 - Math.hypot(moi[q].p[i][0] - x, moi[q].p[i][1] - y); if (e > 0) gia += e * 1.6;
          }
          for (q = 0; q < dat.length; q++) { var f = 2 * R + .08 - Math.hypot(dat[q][0] - x, dat[q][1] - y); if (f > 0) gia += 40 * f + 4; }
          for (q = 0; q < b.length; q++) if (q !== k) { var t = R + .2 - Math.hypot(b[q].p[0][0] - x, b[q].p[0][1] - y); if (t > 0) gia += 3 * t; }
          if (gia < min) { min = gia; tot = [x, y]; }
        }
        dat.push(tot);
      });
      return (SO[khoa] = dat);
    }

    /* khung nhìn của một chữ (ô li): chứa đủ chữ, số thứ tự và ít nhất một ô li trống trên, dưới */
    function khung(c, R) {
      var h = hop(c), nen = c.nen && theoMa[c.nen] ? hop(theoMa[c.nen]) : null;
      if (nen) { h.x0 = Math.min(h.x0, nen.x0); h.x1 = Math.max(h.x1, nen.x1); h.y0 = Math.min(h.y0, nen.y0); h.y1 = Math.max(h.y1, nen.y1); }
      nhanSo(c, R || .3).forEach(function (p) { var r = (R || .3) + .08; h.x0 = Math.min(h.x0, p[0] - r); h.x1 = Math.max(h.x1, p[0] + r); h.y0 = Math.min(h.y0, p[1] - r); h.y1 = Math.max(h.y1, p[1] + r); });
      return { x0: h.x0 - .35, x1: h.x1 + .35, y0: Math.min(-1, Math.floor(h.y0 - .15)), y1: Math.max(3, Math.ceil(h.y1 + .15)) };
    }

    /* mũi tên chỉ hướng: cách đầu nét khoảng 0,75 ô li rồi cứ `cach` ô li một mũi tên; không đặt sát cuối nét */
    function muiTen(n, cach_) {
      if (n.cham) return [];
      var kq = [], s = Math.min(.75, .55 * n.L), b = cach_ || 2.4, i;
      for (; s <= Math.max(.55 * n.L, n.L - .8) + 1e-9; s += b) { i = Math.round(s / n.L * (n.p.length - 1)); kq.push([n.p[i][0], n.p[i][1], huong(n, i)]); }
      return kq;
    }

    /* chấm rải dọc các nét, chấm sau không đè lên chấm trước (chỗ nét trùng, nét cắt nhau) */
    function cham(c, buoc) {
      var kq = [];
      bo(c).forEach(function (n) {
        var k = Math.max(1, Math.round(n.L / buoc)), i, j;
        for (i = 0; i <= k; i++) {
          var p = n.p[Math.round(i / k * (n.p.length - 1))], dung = true;
          for (j = 0; j < kq.length; j++) if (Math.hypot(kq[j][0] - p[0], kq[j][1] - p[1]) < .62 * buoc) { dung = false; break; }
          if (dung) kq.push([p[0], p[1]]);
          if (n.cham) break;
        }
      });
      return kq;
    }

    /* ---------- Theo dõi nét người học viết ----------
       Bút đi tới đâu thì tìm điểm gần nhất trên nét mẫu, chỉ xét đoạn ngay phía trước chỗ đã tới (không nhảy cóc qua chỗ nét cắt nhau);
       lệch quá ngưỡng một quãng thì phải viết lại nét. Hai nét nối liền ("lien", "re") viết một hơi không nhấc bút cũng được. */
    function tap(c, muc) {
      var b = bo(c), T = { k: 0, xong: false, hong: 0, goiY: 0, thieuVong: 0, tong: 0, n: 0 }, R = null, cuoi = null, nhacLai = null;
      function theo(p, s, bo_) { return { p: p, s: s, L: s[s.length - 1], i: 0, bo: bo_ || 0, lac: 0, tong: 0, n: 0, max: 0, quy: .2 }; }
      function dao(n) { var L = n.L; return theo(n.p.slice().reverse(), n.s.map(function (x) { return L - x; }).reverse()); }
      function tien(t, x, y, buoc) {   /* tiến theo nét mẫu; quy = quãng còn được tiến, tăng theo quãng bút vừa đi */
        t.quy = Math.min(1, t.quy + 1.8 * buoc);
        var j, tot = t.i, min = 1e9, d, v, s0 = t.s[t.i], qua = false;
        for (j = t.i; j < t.p.length && t.s[j] - s0 <= t.quy + 1e-9; j++) { d = Math.hypot(t.p[j][0] - x, t.p[j][1] - y) + .1 * (t.s[j] - s0); if (d < min) { min = d; tot = j; } }
        /* đang ở quanh một vòng xoắn nhỏ: vòng viết méo hoặc viết sót vẫn được đi tiếp ở đoạn sau vòng (thiếu vòng thì trừ sao, xem vongMuc) */
        if (t.vong && t.vong.length && Math.hypot(t.p[tot][0] - x, t.p[tot][1] - y) > .85 * t.g.lech) for (v = 0; v < t.vong.length; v++) if (s0 >= t.vong[v][0] - .15 && s0 < t.vong[v][1])
          for (; j < t.p.length && t.s[j] <= t.vong[v][1] + .6; j++) if (t.s[j] >= t.vong[v][1]) { d = Math.hypot(t.p[j][0] - x, t.p[j][1] - y); if (d < min) { min = d; tot = j; qua = true; } }
        t.quy = qua ? .2 : t.quy - (t.s[tot] - s0); t.i = tot;
        return Math.hypot(t.p[tot][0] - x, t.p[tot][1] - y);
      }
      function batDau(k, cau) {   /* cau: điểm bút đang đứng, khi viết liền sang nét k không nhấc bút */
        var n = b[k], g_ = nguong(muc, n), p = n.p, s = n.s, boQua = 0;
        if (cau && cach(cau, p[0]) > .08) {
          var noi = rai([cau, p[0]], BUOC); boQua = noi.L;
          p = noi.p.slice(0, -1).concat(p); s = noi.s.slice(0, -1).concat(n.s.map(function (x) { return x + noi.L; }));
        }
        R = theo(p, s, boQua); R.g = g_; R.nguoc = cau ? null : dao(n); R.vong = vongXoan(n.p, n.s).map(function (v) { return [v.s0 + boQua, v.s1 + boQua]; }); R.muc = []; R.k = k; R.lien = !!cau;
      }
      /* bút bám theo nét mẫu theo chiều ngược lại sát hơn hẳn chiều đúng, và đã đi được ít nhất `toi` ô li (hoặc nửa nét) */
      function laNguoc(t, toi) { return !!t.nguoc && t.nguoc.s[t.nguoc.i] - t.nguoc.s[0] >= Math.min(toi, .5 * t.L) && t.nguoc.tong < .6 * t.tong && t.tong > .05 * t.n; }
      function hongNet(ma, them) { R = null; T.hong++; return Object.assign({ ma: ma, net: T.k }, them || {}); }
      function xongNet() {
        var t = R; T.tong += t.tong; T.n += t.n;
        var vong = vongXoan(b[t.k].p, b[t.k].s).length, daVe = vong ? vongMuc(t.muc) : 0;
        if (vong && daVe < vong) T.thieuVong++;
        T.k++; if (T.k >= b.length) T.xong = true;
        return { ma: T.xong ? 'xong-chu' : 'xong-net', net: t.k, thieuVong: vong > daVe, sao: T.xong ? sao() : 0 };
      }
      /* quãng bút đã đi ngắn hơn hẳn nét mẫu: em viết tắt, bỏ đường cong */
      function tat(t) { var q = 0, i, m = t.muc; for (i = 1; i < m.length; i++) q += cach(m[i - 1], m[i]); return q < .7 * (t.s[t.i] - t.bo); }
      function vongMuc(m) { if (m.length < 4) return 0; var r = rai(m, BUOC); return vongXoan(r.p, r.s).length; }
      function sao() {
        var tb = T.n ? T.tong / T.n : 0, m = MUC[muc].sao, k = tb <= m[0] ? 3 : tb <= m[1] ? 2 : 1;
        if (T.hong >= 2 || T.goiY || T.thieuVong) k = Math.min(k, 2);
        return k;
      }
      function moi(x, y, buoc) {   /* một điểm bút (đã nội suy) → null hoặc kết quả */
        var d = tien(R, x, y, buoc), dn = R.nguoc ? tien(R.nguoc, x, y, buoc) : 9;
        if (R.s[R.i] >= R.bo) { R.tong += d; R.n++; R.max = Math.max(R.max, d); R.muc.push([x, y]); }
        if (d > R.g.lech) R.lac += buoc; else R.lac = 0;
        if (R.nguoc) R.nguoc.tong += dn;
        if (R.nguoc && dn > R.g.lech) { R.nguoc.lac += buoc; if (R.nguoc.lac > .3) R.nguoc = null; }
        if (R.lac > .3) {
          return hongNet(laNguoc(R, .45) ? 'nguoc' : 'lac');
        }
        /* tới cuối nét mà vẫn chưa nhấc bút: nét sau viết liền được thì chuyển sang luôn */
        if (R.L - R.s[R.i] <= .04 && T.k + 1 < b.length && !b[T.k + 1].cham && (c.net[T.k + 1][1] === 'lien' || c.net[T.k + 1][1] === 're')) {
          if (tat(R)) return hongNet('tat');
          var kq = xongNet(), dau = R.p[R.p.length - 1]; batDau(T.k, dau); return kq;
        }
        return null;
      }
      T.muc = muc;
      T.xuong = function (x, y) {
        if (T.xong) return null;
        var n = b[T.k], g_ = nguong(muc, n), d = Math.hypot(n.p[0][0] - x, n.p[0][1] - y), i;
        cuoi = [x, y];
        if (n.cham) {
          if (d > g_.dau + .15) { T.hong++; return { ma: 'xa', net: T.k }; }
          R = { k: T.k, tong: Math.min(d, .3), n: 1, muc: [[x, y]] }; var kq = xongNet(); R = null; return kq;
        }
        if (d > g_.dau) {
          var z = n.p[n.p.length - 1];
          if (Math.hypot(z[0] - x, z[1] - y) <= g_.dau) return hongNet('nguoc');
          for (i = T.k + 1; i < b.length; i++) if (Math.hypot(b[i].p[0][0] - x, b[i].p[0][1] - y) <= .45) return hongNet('sai-net', { voi: i });
          return hongNet('xa');
        }
        batDau(T.k); moi(x, y, .001);
        return { ma: 'dang', net: T.k };
      };
      T.di = function (x, y) {   /* trả về null khi đang viết bình thường */
        if (!R || !R.p || !cuoi) return null;
        var d = Math.hypot(x - cuoi[0], y - cuoi[1]); if (d < .02) return null;
        var n = Math.ceil(d / .08), i, kq = null, a = cuoi;
        for (i = 1; i <= n && R; i++) { var r = moi(a[0] + (x - a[0]) * i / n, a[1] + (y - a[1]) * i / n, d / n); if (r) { kq = r; if (!R) break; } }
        cuoi = [x, y];
        return kq;
      };
      T.len = function () {
        if (!R || !R.p) return null;
        var t = R, thieu = t.L - t.s[t.i], daDi = t.s[t.i] - t.bo;
        if (t.lien && daDi < .3) { R = null; return null; }   /* vừa xong nét trước thì nhấc bút: coi như chưa viết nét sau */
        if (laNguoc(t, .6 * t.L)) return hongNet('nguoc');
        /* cuối nét: chưa tới hết nét mẫu nhưng bút đã dừng ngay cạnh điểm cuối thì vẫn tính là viết hết */
        if (thieu > t.g.cuoi && !(thieu <= 2.2 * t.g.cuoi && cuoi && cach(cuoi, t.p[t.p.length - 1]) <= .7 * t.g.lech)) return hongNet('thieu', { con: thieu });
        if (tat(t)) return hongNet('tat');
        var kq = xongNet(); R = null; return kq;
      };
      T.huy = function () { R = null; };
      T.dangViet = function () { return !!(R && R.p); };
      T.lechTb = function () { return T.n ? T.tong / T.n : 0; };
      T.sao = sao;
      return T;
    }

    return { ds: DL.CHU, NHOM: DL.NHOM, THUONG: DL.THUONG, tim: function (m) { return theoMa[m] || null; }, theoKyTu: function (k) { return theoKt[k] || null; }, tach: tach,
      net: net, bo: bo, hop: hop, khung: khung, nhanSo: nhanSo, muiTen: muiTen, cham: cham, tap: tap, huong: huong, docDuong: docDuong, vongXoan: vongXoan, nguong: nguong, MUC: MUC };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = tao; else g.TINV = tao;
})(typeof window !== 'undefined' ? window : this);
