/* =====================================================================
   TIỆN ÍCH – BẢN ĐỒ 34 TỈNH, THÀNH: phần lõi (cc55), 27/12/2026
   Không đụng tới DOM, chạy được trong Node (kiem/kiem_ban_do.py). Dữ liệu: tien-ich-ban-do-dl.js (BDDL).
   var B = TIBD(BDDL);
     B.DS                 mã 34 đơn vị theo thứ tự Quyết định 19/2025/QĐ-TTg
     B.ten(m, đủ)         "Phú Thọ" | đủ: "tỉnh Phú Thọ", "Thành phố Hồ Chí Minh"
     B.tim(chữ)           [{ m, cu }] tìm không dấu theo tên mới, tên tỉnh cũ (cu = tên cũ khớp), xếp khớp đầu chữ lên trước
     B.gan(x, y, xa)      đơn vị chứa điểm (x, y) hoặc gần nhất trong khoảng xa (đơn vị bản đồ); null nếu không có
     B.huong(m, 'trai'…)  đơn vị kế tiếp theo hướng phím mũi tên
     B.CAP, B.taoCau(cap, thu, R)   4 cấp đố; R = TISO.ngau(hạt)
   Câu hỏi q = { cap, dang, hoi, kieu: 'bam' | 'chon', dap: mã (bam) , luaChon, dung, vung, sang: [mã tô sáng], giai, goiY: [], khoa }
   ===================================================================== */
(function (goc) {
  'use strict';
  goc.TIBD = function (DL) {
    var B = {}, T = DL.tinh, DS = B.DS = Object.keys(T).sort();
    var TEN_VUNG = {}; DL.vung.forEach(function (v) { TEN_VUNG[v[0]] = v[1]; });
    B.TEN_VUNG = TEN_VUNG;
    B.trongVung = function (v) { return DS.filter(function (m) { return T[m].v === v; }); };
    B.ten = function (m, du) {
      var t = T[m]; if (!du) return m === '79' ? 'TP. Hồ Chí Minh' : t.t;
      return m === '79' ? 'Thành phố Hồ Chí Minh' : (t.l === 'p' ? 'thành phố ' : 'tỉnh ') + t.t;
    };
    function hoa(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    B.hoa = hoa;
    B.noi = function (ds, va) { return ds.length < 2 ? ds.join('') : ds.slice(0, -1).join(', ') + ' ' + (va || 'và') + ' ' + ds[ds.length - 1]; };
    function boDau(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim(); }
    B.boDau = boDau;
    /* tên cũ không còn là tên đơn vị mới (dùng cho phần tra và cấp 4) */
    B.CU = []; DS.forEach(function (m) { T[m].c.forEach(function (c) { B.CU.push({ ten: c, m: m, con: c === T[m].t || (m === '79' && c === 'Thành phố Hồ Chí Minh') }); }); });
    var chiMuc = [];
    DS.forEach(function (m) {
      var ds = [T[m].t]; if (m === '79') ds.push('TP Hồ Chí Minh', 'TPHCM', 'Sài Gòn'); if (m === '46') ds.push('Thừa Thiên Huế');
      ds.forEach(function (x) { chiMuc.push({ k: boDau(x), m: m, cu: '' }); });
    });
    B.CU.forEach(function (c) { if (!c.con) chiMuc.push({ k: boDau(c.ten), m: c.m, cu: c.ten }); });
    B.tim = function (s) {
      var q = boDau(s), ra = [], co = {}; if (!q) return ra;
      q = q.replace(/^(tinh|thanh pho|tp) (?=.)/, '');
      [0, 1, 2].forEach(function (muc) {
        chiMuc.forEach(function (c) {
          var vt = c.k.indexOf(q), khop = vt === 0 ? 0 : (' ' + c.k).indexOf(' ' + q) >= 0 ? 1 : vt > 0 ? 2 : -1;
          if (khop === muc && !co[c.m + c.cu]) { co[c.m + c.cu] = 1; ra.push({ m: c.m, cu: c.cu }); }
        });
      });
      return ra;
    };

    /* ---------- hình học: đọc đường viền, tìm đơn vị tại một điểm ---------- */
    function docDuong(d) {
      var ds = [], so = d.match(/[Mlz]|-?\d*\.?\d+/g), i = 0, x = 0, y = 0, v = null;
      while (i < so.length) {
        if (so[i] === 'M') { x = +so[i + 1]; y = +so[i + 2]; v = [[x, y]]; ds.push(v); i += 3; }
        else if (so[i] === 'l') i++;
        else if (so[i] === 'z') i++;
        else { x += +so[i]; y += +so[i + 1]; v.push([x, y]); i += 2; }
      }
      return ds;
    }
    var VONG = null;
    function vong(m) { if (!VONG) VONG = {}; if (!VONG[m]) VONG[m] = docDuong(T[m].p); return VONG[m]; }
    B.vong = vong;
    function trong(v, x, y) { var c = false, i, j; for (i = 0, j = v.length - 1; i < v.length; j = i++) if ((v[i][1] > y) !== (v[j][1] > y) && x < (v[j][0] - v[i][0]) * (y - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0]) c = !c; return c; }
    function xaDoan(x, y, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = dx || dy ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))) : 0; dx = x - a[0] - t * dx; dy = y - a[1] - t * dy; return Math.sqrt(dx * dx + dy * dy); }
    B.gan = function (x, y, xa) {
      var tot = null, nho = xa || 0, i, j, k, m, v, h, d;
      for (i = 0; i < DS.length; i++) { m = DS[i]; v = vong(m); for (k = 0; k < v.length; k++) if (trong(v[k], x, y)) return m; }
      if (!xa) return null;
      for (i = 0; i < DS.length; i++) {
        m = DS[i]; h = T[m].x; if (x < h[0] - xa || x > h[2] + xa || y < h[1] - xa || y > h[3] + xa) continue;
        v = vong(m)[0]; for (j = 0; j < v.length; j++) { d = xaDoan(x, y, v[j], v[(j + 1) % v.length]); if (d < nho) { nho = d; tot = m; } }
      }
      function diem(px, py, ma) { d = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)); if (d < nho) { nho = d; tot = ma; } }   /* quần đảo, đảo lẻ: tính theo chấm */
      DL.hs.forEach(function (p) { diem(p[0], p[1], '48'); }); DL.ts.forEach(function (p) { diem(p[0], p[1], '56'); }); DL.dao.forEach(function (p) { diem(p[1], p[2], p[3]); });
      return tot;
    };
    /* phím mũi tên: đơn vị có tâm nằm về hướng đó, ưu tiên thẳng hướng và gần */
    B.huong = function (m, h, trongDs) {
      var o = T[m].o, dx = h === 'phai' ? 1 : h === 'trai' ? -1 : 0, dy = h === 'xuong' ? 1 : h === 'len' ? -1 : 0, tot = m, nho = Infinity;
      (trongDs || DS).forEach(function (k) {
        if (k === m) return; var a = T[k].o[0] - o[0], b = T[k].o[1] - o[1], doc = a * dx + b * dy, ngang = Math.abs(a * dy) + Math.abs(b * dx);
        if (doc <= 1 || ngang > doc * 1.8) return; var d = doc + ngang * 1.6; if (d < nho) { nho = d; tot = k; }
      });
      return tot;
    };
    B.hopVung = function (ds) { var h = [Infinity, Infinity, -Infinity, -Infinity]; ds.forEach(function (m) { var x = T[m].x; h[0] = Math.min(h[0], x[0]); h[1] = Math.min(h[1], x[1]); h[2] = Math.max(h[2], x[2]); h[3] = Math.max(h[3], x[3]); }); return h; };

    /* ---------- 4 cấp đố ---------- */
    B.CAP = [
      { id: '1', ten: 'Cấp 1', phu: 'Tìm tỉnh trong một vùng' }, { id: '2', ten: 'Cấp 2', phu: 'Tìm tỉnh trên cả nước' },
      { id: '3', ten: 'Cấp 3', phu: 'Giáp nhau, giáp biển, giáp nước nào' }, { id: '4', ten: 'Cấp 4', phu: 'Hợp nhất từ những tỉnh nào' }
    ];
    var DANG = { 1: ['bam', 'doc'], 2: ['bam', 'doc'], 3: ['giap', 'khonggiap', 'bien', 'khongbien', 'nuoc', 'bamgiap'], 4: ['cu', 'bamcu', 'hopnhat', 'trungtam', 'nguyen', 'loai'] };
    B.DANG = DANG;
    function viTri(m) {   /* gợi ý vị trí: vùng, giáp nước, giáp biển, số đơn vị giáp */
      var t = T[m]; return 'Thuộc vùng ' + TEN_VUNG[t.v] + (t.b ? ', giáp biển' : ', không giáp biển') + (t.n.length ? ', giáp ' + B.noi(t.n) : '') + '.';
    }
    B.viTri = viTri;
    function giapChu(m) { return B.noi(T[m].g.map(function (k) { return B.ten(k); })); }
    B.giapChu = giapChu;
    function giapDu(m) { return B.noi(T[m].g.map(function (k) { return B.ten(k); }).concat(T[m].n, T[m].b ? ['biển'] : [])); }
    B.giapDu = giapDu;
    /* Xếp tên lên bản đồ ở tỉ lệ k (điểm ảnh hoặc mm trên một đơn vị bản đồ): tên nào vừa hình thì đặt, tách hai dòng nếu cần, không đè nhau.
       doRong(chữ, cỡ) đo bề rộng; o = { cs: cỡ chữ, truoc: [mã ưu tiên], muc: [các mức thu cỡ chữ], noi: chữ được rộng gấp mấy lần vòng tròn nội tiếp, ngoai: true (tên không vừa thì đặt ra ngoài, có nét kéo `day`), chan: [[x1, y1, x2, y2]…], chi: [mã], khung: [x1, y1, x2, y2] }
       → [{ m, x, y, dong: [..], cs, hop }] với x, y là tâm chữ (đã nhân k) */
    B.xepNhan = function (k, doRong, o) {
      var ra = [], sot = [], da = (o.chan || []).slice(), truoc = o.truoc || [];
      function chia(s) { var t = s.split(' '), g = Math.ceil(t.length / 2); return t.length < 2 ? [s] : [t.slice(0, g).join(' '), t.slice(g).join(' ')]; }
      (o.chi || DS).slice().sort(function (a, b) { var x = truoc.indexOf(a) >= 0 ? 1 : 0, y = truoc.indexOf(b) >= 0 ? 1 : 0; return y - x || T[b].o[2] - T[a].o[2]; }).forEach(function (m) {
        var t = T[m], ten = B.ten(m), r = t.o[2] * k, uu = truoc.indexOf(m) >= 0, muc = o.muc || [1], noi = o.noi || 1.55, i, j, n, cs, dong, w, h, x, y, hop;
        var rong = (t.x[2] - t.x[0]) * k, cho = [[0, 0], [0, -.35], [0, .35], [-.35, 0], [.35, 0], [0, -.7], [0, .7], [-.7, 0], [.7, 0]];
        for (i = 0; i < muc.length; i++) for (n = 1; n <= 2; n++) for (j = 0; j < cho.length; j++) {
          cs = o.cs * muc[i]; dong = n === 1 ? [ten] : chia(ten); if (n === 2 && dong.length < 2) continue;
          w = Math.max.apply(null, dong.map(function (d) { return doRong(d, cs); })); h = dong.length * cs * 1.02;
          if (!uu && (w > 2 * r * noi || w > rong * (noi > 1.8 ? 1.3 : 1.02) || h > 2 * r * 1.35)) continue;
          x = t.o[0] * k + cho[j][0] * r; y = t.o[1] * k + cho[j][1] * r; hop = [x - w / 2 - cs * .1, y - h / 2, x + w / 2 + cs * .1, y + h / 2];
          if (o.khung && (hop[0] < o.khung[0] || hop[1] < o.khung[1] || hop[2] > o.khung[2] || hop[3] > o.khung[3])) continue;
          if (da.some(function (d) { return hop[0] < d[2] && hop[2] > d[0] && hop[1] < d[3] && hop[3] > d[1]; })) continue;
          da.push(hop); ra.push({ m: m, x: x, y: y, dong: dong, cs: cs, hop: hop }); return;
        }
        if (o.ngoai) sot.push(m);
      });
      /* bản in: tên không vừa hình thì đặt ra ngoài biển hoặc nền nước láng giềng, kéo một nét về tỉnh đó */
      sot.forEach(function (m) {
        var ten = B.ten(m), cs = o.cs * .9, w = doRong(ten, cs), h = cs * 1.02, X = T[m].o[0] * k, Y = T[m].o[1] * k, R, g, tot = null;
        for (R = 14 * k; R < 150 * k && !tot; R += 5 * k) for (g = 0; g < 360; g += 10) {
          var c = Math.cos(g * Math.PI / 180), sn = Math.sin(g * Math.PI / 180), x = X + R * c + (c > .3 ? w / 2 : c < -.3 ? -w / 2 : 0), y = Y + R * sn, hop = [x - w / 2 - cs * .3, y - h / 2, x + w / 2 + cs * .3, y + h / 2];
          if (da.some(function (d) { return hop[0] < d[2] && hop[2] > d[0] && hop[1] < d[3] && hop[3] > d[1]; })) continue;
          if ([[hop[0], hop[1]], [hop[2], hop[1]], [hop[0], hop[3]], [hop[2], hop[3]], [x, y], [hop[0], y], [hop[2], y], [x, hop[1]], [x, hop[3]]].some(function (q) { return B.gan(q[0] / k, q[1] / k, 1.5); })) continue;
          var ex = c > .3 ? hop[0] : c < -.3 ? hop[2] : x, ey = Math.abs(c) > .3 ? y : sn > 0 ? hop[1] : hop[3];
          /* nét kéo không được cắt qua tên khác */
          var cat = false; for (var t = .1; t < 1 && !cat; t += .06) { var px = X + (ex - X) * t, py = Y + (ey - Y) * t; cat = da.some(function (d) { return px > d[0] && px < d[2] && py > d[1] && py < d[3]; }); } if (cat) continue;
          tot = { m: m, x: x, y: y, dong: [ten], cs: cs, hop: hop, day: [X, Y, ex, ey] }; break;
        }
        if (tot) { da.push(tot.hop); ra.push(tot); }
      });
      return ra;
    };
    function chonKhac(R, ds, n) { return R.tron(ds).slice(0, n); }
    function dapChon(R, q, dungChu, saiChu) { q.kieu = 'chon'; q.luaChon = R.tron([dungChu].concat(saiChu)); q.dung = q.luaChon.indexOf(dungChu); return q; }
    /* các đơn vị khác, ưu tiên cùng vùng và giáp nhau để câu không quá dễ */
    function gan(R, m, loai) { var ds = T[m].g.concat(B.trongVung(T[m].v)).filter(function (k, i, a) { return k !== m && a.indexOf(k) === i && loai.indexOf(k) < 0; }), x = DS.filter(function (k) { return k !== m && ds.indexOf(k) < 0 && loai.indexOf(k) < 0; }); return R.tron(ds).concat(R.tron(x)); }

    B.taoCau = function (cap, thu, R) {
      var ds = DANG[cap], dang = ds[thu % ds.length], lan = 0, q, m, k, x, t, v;
      if (+cap <= 2) dang = thu % 3 === 2 ? 'doc' : 'bam';
      while (lan++ < 400) {
        q = { cap: String(cap), dang: dang, sang: [], goiY: [], vung: null };
        if (dang === 'bam' || dang === 'doc') {
          v = +cap === 1 ? DL.vung[Math.floor(thu / 2) % 6][0] : null;
          m = R.chon(v ? B.trongVung(v) : DS); q.vung = v; q.dap = m;
          if (dang === 'bam') {
            q.kieu = 'bam'; q.hoi = 'Bấm vào <b>' + B.ten(m, 1) + '</b> trên bản đồ';
            q.goiY = [viTri(m), hoa(B.ten(m, 1)) + ' giáp ' + giapChu(m) + '.'];
          } else {
            q.sang = [m]; q.hoi = 'Phần tô cam trên bản đồ là tỉnh, thành phố nào?';
            dapChon(R, q, B.ten(m), chonKhac(R, v ? B.trongVung(v).filter(function (y) { return y !== m; }) : gan(R, m, []).slice(0, 8), v === 'dnb' ? 2 : 3).map(function (y) { return B.ten(y); }));
            q.goiY = [viTri(m), 'Tên có ' + T[m].t.split(' ').length + ' tiếng, bắt đầu bằng chữ ' + T[m].t.charAt(0) + '.'];
          }
          q.giai = hoa(B.ten(m, 1)) + ' thuộc vùng ' + TEN_VUNG[T[m].v] + ', giáp ' + giapDu(m) + '.';
          q.khoa = 'vt' + m; return q;
        }
        if (dang === 'giap' || dang === 'khonggiap') {
          m = R.chon(DS); t = T[m]; q.sang = [m]; q.dap = m;
          var khongG = gan(R, m, t.g);
          if (dang === 'giap') { if (khongG.length < 3) continue; k = R.chon(t.g); q.hoi = 'Đơn vị nào dưới đây giáp với <b>' + B.ten(m, 1) + '</b>?'; dapChon(R, q, B.ten(k), khongG.slice(0, 3).map(function (y) { return B.ten(y); })); }
          else { if (t.g.length < 3) continue; k = khongG[0]; q.hoi = 'Đơn vị nào dưới đây <b>không</b> giáp với <b>' + B.ten(m, 1) + '</b>?'; dapChon(R, q, B.ten(k), chonKhac(R, t.g, 3).map(function (y) { return B.ten(y); })); }
          q.k = k; q.goiY = ['Phần tô cam trên bản đồ là ' + B.ten(m, 1) + '. Em nhìn các đơn vị nằm sát bên.', hoa(B.ten(m, 1)) + ' giáp ' + t.g.length + ' tỉnh, thành phố.'];
          q.giai = hoa(B.ten(m, 1)) + ' giáp ' + giapChu(m) + '.'; q.khoa = dang + m; return q;
        }
        if (dang === 'bamgiap') {
          m = R.chon(DS); t = T[m]; q.sang = [m]; q.dap = m; q.kieu = 'bam'; q.hopLe = t.g.slice();
          q.hoi = 'Bấm vào một tỉnh hoặc thành phố <b>giáp với ' + B.ten(m, 1) + '</b> (phần tô cam)';
          q.goiY = ['Hai đơn vị giáp nhau thì có chung một đoạn ranh giới.', hoa(B.ten(m, 1)) + ' giáp ' + t.g.length + ' tỉnh, thành phố.'];
          q.giai = hoa(B.ten(m, 1)) + ' giáp ' + giapChu(m) + '.'; q.khoa = dang + m; return q;
        }
        if (dang === 'bien' || dang === 'khongbien') {
          var co = DS.filter(function (y) { return T[y].b; }), khong = DS.filter(function (y) { return !T[y].b; }), A = dang === 'bien' ? co : khong, C = dang === 'bien' ? khong : co;
          m = R.chon(A); q.dap = m;
          /* ba lựa chọn sai lấy gần đó để phải nhìn bản đồ */
          var gB = gan(R, m, []).filter(function (y) { return C.indexOf(y) >= 0; }); if (gB.length < 3) continue;
          q.hoi = 'Đơn vị nào dưới đây <b>' + (dang === 'bien' ? 'giáp biển' : 'không giáp biển') + '</b>?'; dapChon(R, q, B.ten(m), gB.slice(0, 3).map(function (y) { return B.ten(y); }));
          q.goiY = ['Tìm từng tên trên bản đồ rồi xem có chạm phần màu xanh của biển không.', 'Cả nước có ' + co.length + ' tỉnh, thành phố giáp biển.'];
          q.giai = hoa(B.ten(m, 1)) + (dang === 'bien' ? ' giáp biển.' : ' không giáp biển.') + ' Ba lựa chọn kia ' + (dang === 'bien' ? 'không giáp biển.' : 'đều giáp biển.'); q.khoa = dang + m; return q;
        }
        if (dang === 'nuoc') {
          m = R.chon(DS.filter(function (y) { return T[y].n.length === 1; })); t = T[m]; q.dap = m; q.sang = [m];
          q.hoi = 'Phần tô cam là <b>' + B.ten(m, 1) + '</b>. Nơi này giáp nước nào?'; q.kieu = 'chon'; q.luaChon = ['Trung Quốc', 'Lào', 'Campuchia', 'Thái Lan']; q.dung = q.luaChon.indexOf(t.n[0]);
          q.goiY = ['Phía bắc nước ta là Trung Quốc; phía tây là Lào và Campuchia.', 'Nước ta không có chung đường biên giới trên đất liền với Thái Lan.'];
          q.giai = hoa(B.ten(m, 1)) + ' giáp ' + t.n[0] + (t.b ? ' và giáp biển.' : '.'); q.khoa = dang + m; return q;
        }
        if (dang === 'cu' || dang === 'bamcu') {
          x = R.chon(B.CU.filter(function (y) { return !y.con; })); m = x.m; t = T[m]; q.dap = m; q.cu = x.ten;
          if (dang === 'cu') { q.hoi = 'Tỉnh <b>' + x.ten + '</b> trước đây nay thuộc đơn vị nào?'; dapChon(R, q, B.ten(m), gan(R, m, []).slice(0, 3).map(function (y) { return B.ten(y); })); }
          else { q.kieu = 'bam'; q.hoi = 'Bấm vào nơi có <b>tỉnh ' + x.ten + '</b> trước đây'; }
          q.goiY = [viTri(m), hoa(B.ten(m, 1)) + ' hợp nhất từ ' + t.c.length + ' đơn vị.'];
          if (dang === 'cu') q.goiY[1] = 'Đơn vị mới hợp nhất từ ' + t.c.length + ' đơn vị cũ.';
          else q.goiY[1] = 'Nơi này nay mang tên ' + B.ten(m) + '.';
          q.giai = hoa(B.ten(m, 1)) + ' hợp nhất từ ' + B.noi(t.c) + '.'; q.khoa = 'cu' + x.ten; return q;
        }
        if (dang === 'hopnhat') {
          m = R.chon(DS.filter(function (y) { return T[y].c.length > 1; })); t = T[m]; q.dap = m; q.sang = [m];
          var sai = [], cs = gan(R, m, []).filter(function (y) { return T[y].c.length; }), j;
          for (j = 0; j < cs.length && sai.length < 3; j++) {   /* đổi một tỉnh cũ khác tên mới sang tỉnh của đơn vị bên cạnh, hoặc lấy đúng bộ của đơn vị khác nhưng giữ tên */
            var bo = t.c.slice(), doi = bo.map(function (c, i) { return i; }).filter(function (i) { return bo[i] !== t.t && bo[i] !== 'Thành phố Hồ Chí Minh'; }), kh = T[cs[j]].c.filter(function (c) { return c !== T[cs[j]].t && c !== 'Thành phố Hồ Chí Minh'; });
            if (!doi.length || !kh.length) continue; bo[R.chon(doi)] = R.chon(kh); bo.sort(function (a, b) { return boDau(a) < boDau(b) ? -1 : 1; });
            var s = B.noi(bo); if (sai.indexOf(s) < 0 && s !== B.noi(t.c)) sai.push(s);
          }
          if (sai.length < 3) continue;
          q.hoi = '<b>' + hoa(B.ten(m, 1)) + '</b> hợp nhất từ những đơn vị nào?'; dapChon(R, q, B.noi(t.c), sai); q.cot = 1;
          q.goiY = [viTri(m), 'Trong đó có ' + (t.c.filter(function (c) { return c !== t.t; })[0]) + '.'];
          q.giai = hoa(B.ten(m, 1)) + ' hợp nhất từ ' + B.noi(t.c) + ', theo Nghị quyết 202/2025/QH15.'; q.khoa = 'hn' + m; return q;
        }
        if (dang === 'trungtam') {
          m = R.chon(DS.filter(function (y) { return T[y].h; })); t = T[m]; q.dap = m; q.sang = [m];
          var kc = t.c.filter(function (c) { return c !== t.h; });
          q.hoi = 'Trung tâm hành chính của <b>' + B.ten(m, 1) + '</b> đặt ở đơn vị cũ nào?'; dapChon(R, q, t.h, kc.length > 1 ? kc : kc.concat(R.tron(T[gan(R, m, []).filter(function (y) { return T[y].c.length; })[0]].c).slice(0, 1)));
          q.goiY = [hoa(B.ten(m, 1)) + ' hợp nhất từ ' + B.noi(t.c) + '.', t.h === t.t || m === '79' ? 'Nơi đó trùng tên với đơn vị mới.' : 'Nơi đó khác tên với đơn vị mới.'];
          q.giai = 'Trung tâm hành chính của ' + B.ten(m, 1) + ' đặt ở ' + t.h + ' cũ.'; q.khoa = 'tt' + m; return q;
        }
        if (dang === 'nguyen') {
          m = R.chon(DS.filter(function (y) { return !T[y].c.length; })); q.dap = m; q.sang = [];
          q.hoi = 'Đơn vị nào dưới đây <b>giữ nguyên</b>, không hợp nhất với nơi khác?'; dapChon(R, q, B.ten(m), gan(R, m, []).filter(function (y) { return T[y].c.length; }).slice(0, 3).map(function (y) { return B.ten(y); }));
          q.goiY = ['Đợt sắp xếp năm 2025 có 11 đơn vị giữ nguyên, 23 đơn vị hợp nhất.', viTri(m)];
          q.giai = '11 đơn vị giữ nguyên: ' + B.noi(DS.filter(function (y) { return !T[y].c.length; }).map(function (y) { return B.ten(y); })) + '.'; q.khoa = 'ng' + m; return q;
        }
        if (dang === 'loai') {
          m = R.chon(DS.filter(function (y) { return T[y].l === 'p'; })); q.dap = m;
          var tinh = gan(R, m, []).filter(function (y) { return T[y].l === 't'; });
          q.hoi = 'Nơi nào dưới đây là <b>thành phố trực thuộc trung ương</b>?'; dapChon(R, q, T[m].t, tinh.slice(0, 3).map(function (y) { return T[y].t; }));
          q.goiY = ['Cả nước có 9 thành phố trực thuộc trung ương, 25 tỉnh.', viTri(m)];
          q.giai = '9 thành phố trực thuộc trung ương: ' + B.noi(DS.filter(function (y) { return T[y].l === 'p'; }).map(function (y) { return T[y].t; })) + '.'; q.khoa = 'tp' + m; return q;
        }
      }
      return B.taoCau(2, 0, R);
    };
    return B;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = goc.TIBD;
})(typeof window !== 'undefined' ? window : globalThis);
