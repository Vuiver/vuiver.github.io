/* Luyện thi Toán Kangaroo IKMC lớp 5–6 (cấp độ 3, Benjamin) – Góc Học Tập (gochoctap.vn)
 * BỘ SINH CÂU HỎI (bản 2, 23/12/2026). Nạp sau ikmc-engine.js và ikmc34-engine.js.
 * - 11 chủ đề và tỉ lệ câu trong đề dựng lại từ việc rà từng câu trong 168 câu của 6 đề Benjamin 2014, 2015, 2016, 2023, 2024, 2025,
 *   không dùng khung 8 chủ đề của lớp 3–4 (tools/ikmc/phan_loai_56.py – bảng NHOM56, báo cáo tools/ikmc/phan-tich-de-5-6.md).
 * - Đề thi thử 30 câu, 75 phút, 3 phần × 10 câu (3/4/5 điểm), có sẵn 30 điểm, tối đa 150 – theo đề 2025 (đề 2023, 2024 có 24 câu).
 * - 134 dạng: 36 dạng lấy từ lớp 3–4 (giữ hai mức Cơ bản/Nâng cao của lớp 3–4) + 98 dạng riêng lớp 5–6
 *   (bản 1: 24 dạng; bản 2: thêm 74 dạng sau khi rà từng câu đề chưa có dạng sát, thay 18 dạng gốc lớp 1–2 vốn chỉ có một mức).
 *   Mỗi câu trong 168 câu đề 2014–2016, 2023–2025 đều có dạng luyện cùng kiểu (bảng BAN2 trong tools/ikmc/do_phu_56.py).
 *   Mỗi dạng riêng có bộ giải độc lập trong tools/ikmc/kiem-ikmc56.js.
 * Cùng mã đề luôn ra cùng một đề. Chạy được trong trình duyệt (window.IKMC) và Node.
 */
(function (root) {
  'use strict';
  var B = root && root.IKMC12 ? root.IKMC12 : (typeof require === 'function' ? require('./ikmc-engine.js') : null);
  var T34 = root && root.IKMC34 ? root.IKMC34 : (root && root.IKMC && root.IKMC.LOP && root.IKMC.LOP.ma === '3-4' ? root.IKMC : (typeof require === 'function' ? require('./ikmc34-engine.js') : null));
  if (!B || !B.lamAPI || !T34) throw new Error('Cần nạp ikmc-engine.js và ikmc34-engine.js trước ikmc56-engine.js');
  if (root) root.IKMC34 = T34;
  var U = B._noi, cauSo = U.cauSo, cauChu = U.cauChu, cauHinh = U.cauHinh, nho = U.nho, day = U.day, svg = U.svg, net = U.net, chu = U.chu, NET = U.NET;
  var CHU = 'ABCDE';

  /* ---------- Kho dạng: dạng lớp 3–4 làm nền + dạng riêng lớp 5–6 ---------- */
  var KHO = {}, DEM = 0;
  T34.DANG.forEach(function (ds) { ds.forEach(function (d) { KHO[d.ten] = { ten: d.ten, ma: 'b' + d.ma, goc: d.goc, nen: true, lop12: !!d.lop12, f: d.f }; }); });
  function them(ten, f) { KHO[ten] = { ten: ten, f: f, ma: 'm' + (DEM++), goc: 'm-' + ten }; }
  function sx(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function hoanVi(a) { var kq = []; (function t(c, con) { if (!con.length) { kq.push(c); return; } con.forEach(function (v, i) { t(c.concat([v]), con.slice(0, i).concat(con.slice(i + 1))); }); })([], a); return kq; }
  function ucln(a, b) { return b ? ucln(b, a % b) : a; }
  function bcnn(a, b) { return a / ucln(a, b) * b; }
  function hai(n) { return (n < 10 ? '0' : '') + n; }

  /* =================== 1. Số và phép tính =================== */
  them('Tích các chữ số', function (R) {
    var bo = {}, n, a, b, c, d;
    var k = R.cao ? 4 : 3, lo = Math.pow(10, k - 1), hi = Math.pow(10, k) - 1;
    for (n = lo; n <= hi; n++) {
      var s = String(n); if (s.indexOf('0') >= 0) continue;
      var t = 1, sum = 0; for (a = 0; a < k; a++) { t *= +s[a]; sum += +s[a]; }
      (bo[t] = bo[t] || { so: 0, tong: {} }).so++; bo[t].tong[sum] = 1;
    }
    var hop = Object.keys(bo).map(Number).filter(function (p) { return p >= 20 && Object.keys(bo[p].tong).length === 1 && bo[p].so >= 3; });
    var P = R.chon(hop), S = +Object.keys(bo[P].tong)[0];
    if (!R.cao) {
      return cauSo(R, {
        vi: 'Một số có ba chữ số có tích các chữ số bằng ' + P + '. Tổng các chữ số của số đó bằng bao nhiêu?',
        en: 'A three-digit number has digit product ' + P + '. What is the sum of its digits?',
        gt: 'Phân tích ' + P + ' thành tích ba chữ số (từ 1 đến 9): chỉ có một bộ chữ số được, nên dù đổi thứ tự thì tổng các chữ số vẫn là ' + S + '.'
      }, S, [S + 1, S - 1, S + 2, P % 10 + S]);
    }
    c = bo[P].so;
    return cauSo(R, {
      vi: 'Có bao nhiêu số có bốn chữ số mà tích các chữ số bằng ' + P + '?',
      en: 'How many four-digit numbers have digit product ' + P + '?',
      gt: 'Viết ' + P + ' thành tích bốn chữ số từ 1 đến 9 theo mọi cách, rồi đếm số cách xếp thứ tự các chữ số của mỗi bộ (bộ có chữ số trùng nhau thì ít cách xếp hơn). Tổng cộng có ' + c + ' số.'
    }, c, [c - 4, c + 4, c * 2, Math.max(1, c - 6)]);
  });

  them('Chia có dư', function (R) {
    var vi, en, gt, kq, sai, d, r;
    if (!R.cao) {
      if (R.n(0, 1)) {
        d = R.n(5, 13); kq = d * (d - 1) + (d - 1);
        vi = 'Tìm số lớn nhất mà khi chia cho ' + d + ' thì thương bằng số dư.';
        en = 'What is the greatest number which, when divided by ' + d + ', has a remainder equal to the quotient?';
        gt = 'Số dư lớn nhất khi chia cho ' + d + ' là ' + (d - 1) + '. Thương cũng bằng ' + (d - 1) + ' nên số cần tìm là ' + d + ' × ' + (d - 1) + ' + ' + (d - 1) + ' = ' + kq + '.';
        sai = [d * d, d * (d - 1), d * d + d - 1, (d - 1) * (d - 1)];
      } else {
        var a = R.chon([3, 4, 5, 6]), b = R.chon([5, 7, 8, 9].filter(function (x) { return ucln(x, a) === 1 && x !== a; })), m = a * b;
        r = R.n(1, Math.min(a, b) - 1); var lo = R.n(3, 8) * m + R.n(1, m - 1); kq = lo; while (kq % m !== r) kq++;
        vi = 'Số kẹo trong hộp nhiều hơn ' + (lo - 1) + ' và ít hơn ' + (lo + m) + '. Chia đều cho ' + a + ' bạn thì dư ' + r + ' cái; chia đều cho ' + b + ' bạn cũng dư ' + r + ' cái. Hộp có bao nhiêu cái kẹo?';
        en = 'A box has more than ' + (lo - 1) + ' and fewer than ' + (lo + m) + ' sweets. Shared among ' + a + ' children there are ' + r + ' left; shared among ' + b + ' children there are also ' + r + ' left. How many sweets are there?';
        gt = 'Bớt ' + r + ' cái thì số kẹo chia hết cho cả ' + a + ' và ' + b + ', tức chia hết cho ' + m + '. Trong khoảng đã cho chỉ có ' + (kq - r) + ' chia hết cho ' + m + ', nên số kẹo là ' + (kq - r) + ' + ' + r + ' = ' + kq + '.';
        sai = [kq - r, kq + a, kq - b, kq + m - a];
      }
    } else {
      var ds = R.chon([[3, 4, 5], [3, 5, 7], [4, 5, 6], [2, 5, 7], [3, 4, 7], [4, 6, 9]]), L = ds.reduce(bcnn), N = R.n(Math.floor(L / 3), L - 1), du = ds.map(function (x) { return N % x; });
      while (du.every(function (v) { return v === 0; })) { N++; du = ds.map(function (x) { return N % x; }); }
      kq = N; for (var t = 1; t < N; t++) if (ds.every(function (x, i) { return t % x === du[i]; })) { kq = t; break; }
      vi = 'Tìm số tự nhiên nhỏ nhất chia cho ' + ds[0] + ' dư ' + du[0] + ', chia cho ' + ds[1] + ' dư ' + du[1] + ' và chia cho ' + ds[2] + ' dư ' + du[2] + '.';
      en = 'Find the smallest positive whole number that leaves remainder ' + du[0] + ' when divided by ' + ds[0] + ', remainder ' + du[1] + ' when divided by ' + ds[1] + ' and remainder ' + du[2] + ' when divided by ' + ds[2] + '.';
      gt = 'Liệt kê các số chia cho ' + ds[2] + ' dư ' + du[2] + ' (' + du[2] + ', ' + (du[2] + ds[2]) + ', ' + (du[2] + 2 * ds[2]) + ', …) và thử điều kiện chia cho ' + ds[0] + ', ' + ds[1] + '. Số đầu tiên thoả mãn cả ba là ' + kq + '.';
      sai = [kq + L, kq + ds[0], kq - ds[2], kq + ds[1] * ds[2]];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them('Phân số trong thực tế', function (R) {
    if (!R.cao) {
      var b1 = R.chon([3, 4, 5]), b2 = R.chon([2, 3, 4, 5]), N = b1 * b2 * R.n(2, 6), a1 = R.n(1, b1 - 1), con = N - N / b1 * a1, a2 = R.n(1, b2 - 1);
      if (con % b2 !== 0) return null;
      var xanh = con / b2 * a2, vang = con - xanh;
      return cauSo(R, {
        vi: 'Trong hộp có ' + N + ' viên bi. ' + a1 + '/' + b1 + ' số bi là bi đỏ. ' + a2 + '/' + b2 + ' số bi còn lại là bi xanh, còn lại là bi vàng. Có bao nhiêu viên bi vàng?',
        en: 'A box holds ' + N + ' marbles. ' + a1 + '/' + b1 + ' of them are red. ' + a2 + '/' + b2 + ' of the remaining marbles are blue and the rest are yellow. How many yellow marbles are there?',
        gt: 'Bi đỏ: ' + N + ' : ' + b1 + ' × ' + a1 + ' = ' + (N / b1 * a1) + ' viên, còn lại ' + con + ' viên. Bi xanh: ' + con + ' : ' + b2 + ' × ' + a2 + ' = ' + xanh + ' viên. Bi vàng: ' + con + ' − ' + xanh + ' = ' + vang + ' viên.'
      }, vang, [xanh, con, N - vang, N / b2 * (b2 - a2)]);
    }
    var lan = 0, mau, ts, dich, ds;
    while (lan++ < 200) {
      mau = R.n(5, 12); dich = R.chon([1, 2, 3]);
      ds = R.tron(day(dich * mau - 3, dich * mau + 6)).slice(0, 5).map(function (t, i) { var m = mau + i; return [t + dich * i, m]; });
      var nho_ = ds.filter(function (p) { return p[0] / p[1] < dich; });
      if (nho_.length === 1) { ts = nho_[0]; break; }
    }
    return cauChu(R, {
      vi: 'Phân số nào dưới đây nhỏ hơn ' + dich + '?', en: 'Which of these fractions is smaller than ' + dich + '?',
      gt: 'So sánh tử số với ' + dich + ' lần mẫu số: phân số nhỏ hơn ' + dich + ' khi tử số nhỏ hơn ' + dich + ' × mẫu số. Chỉ có ' + ts[0] + '/' + ts[1] + ' thoả mãn (' + ts[0] + ' < ' + dich * ts[1] + ').'
    }, ts[0] + '/' + ts[1], ds.filter(function (p) { return p !== ts; }).map(function (p) { return p[0] + '/' + p[1]; }));
  });

  them('Phép cộng chữ cái', function (R) {
    var MAU = R.cao ? [['ABC', 'ABC', 'DCAE'], ['ABC', 'CB', 'ADD'], ['AB', 'CB', 'DBA'], ['ABA', 'BAB', 'CDDC'], ['ABC', 'BC', 'DEA']] : [['AB', 'BA', 'CAC'], ['AB', 'AB', 'CAD'], ['AA', 'BB', 'CAB'], ['AB', 'CB', 'DCA'], ['AB', 'B', 'BCC']];
    var lan = 0;
    while (lan++ < 80) {
      var m = R.chon(MAU), chuCo = [], i;
      m.join('').split('').forEach(function (c) { if (chuCo.indexOf(c) < 0) chuCo.push(c); });
      var tenMoi = R.tron(['K', 'A', 'N', 'G', 'R', 'O', 'T', 'M', 'S']).slice(0, chuCo.length), doi = {};
      chuCo.forEach(function (c, j) { doi[c] = tenMoi[j]; });
      var t = m.map(function (w) { return w.split('').map(function (c) { return doi[c]; }).join(''); });
      var ng = [], gt_ = {};
      (function thu(j, da, dung) {
        if (j === tenMoi.length) {
          var v = t.map(function (w) { return +w.split('').map(function (c) { return da[c]; }).join(''); });
          if (t.every(function (w) { return da[w[0]] !== 0; }) && v[0] + v[1] === v[2]) ng.push(Object.assign({}, da));
          return;
        }
        for (var d = 0; d < 10; d++) if (!dung[d]) { dung[d] = 1; da[tenMoi[j]] = d; thu(j + 1, da, dung); dung[d] = 0; }
      })(0, {}, {});
      if (!ng.length || ng.length > 12) continue;
      var hoi = R.tron(tenMoi).find(function (c) { var vs = {}; ng.forEach(function (s) { vs[s[c]] = 1; }); return Object.keys(vs).length === 1; });
      if (!hoi) continue;
      var kq = ng[0][hoi], w0 = Math.max(t[0].length, t[1].length, t[2].length), than = '';
      [t[0], t[1], t[2]].forEach(function (w, r) { for (i = 0; i < w.length; i++) than += chu(40 + (w0 - w.length + i) * 30, 34 + r * 36 + (r === 2 ? 6 : 0), w[i], 24); });
      than += chu(14, 70, '+', 24) + '<path d="M8 84H' + (44 + w0 * 30) + '" stroke="' + NET + '" stroke-width="2.500"/>';
      var vd = ng[0], dsSo = [kq].concat(R.tron(day(0, 9).filter(function (v) { return v !== kq; })).slice(0, 4)).sort(function (x, y) { return x - y; });
      var q_ = cauSo(R, {
        vi: 'Trong phép cộng bên, mỗi chữ cái thay cho một chữ số; các chữ cái giống nhau là cùng một chữ số, các chữ cái khác nhau là các chữ số khác nhau, chữ số đầu của mỗi số khác 0. Chữ ' + hoi + ' là chữ số nào?',
        en: 'In the addition, each letter stands for a digit; equal letters are equal digits, different letters are different digits, and no number starts with 0. Which digit is ' + hoi + '?',
        hinh: svg(70 + w0 * 30, 124, than, 'Phép cộng ' + t[0] + ' + ' + t[1] + ' = ' + t[2]),
        gt: 'Xét từ hàng cao nhất của tổng: tổng có nhiều chữ số hơn thì chữ số đầu là số nhớ. Thử dần từng hàng đơn vị, chục… ta được ' + t.map(function (w) { return w + ' = ' + w.split('').map(function (c) { return vd[c]; }).join(''); }).join(', ') + (ng.length > 1 ? ' (có ' + ng.length + ' cách điền nhưng chữ ' + hoi + ' luôn là ' + kq + ')' : '') + '. Vậy ' + hoi + ' = ' + kq + '.'
      }, kq, []);
      q_.opts = dsSo.map(String); q_.dung = dsSo.indexOf(kq); return q_;
    }
    return null;
  });

  them('Đếm bội số', function (R) {
    var a = R.chon([2, 3, 4, 5]), b = R.chon([3, 5, 6, 7, 9].filter(function (x) { return x !== a && x % a !== 0; })), N = R.n(4, 12) * 10 + R.chon([0, 0, 5]), k = 0, x, L = bcnn(a, b);
    if (!R.cao) {
      for (x = 1; x <= N; x++) if (x % a === 0 || x % b === 0) k++;
      return cauSo(R, {
        vi: 'Từ 1 đến ' + N + ' có bao nhiêu số chia hết cho ' + a + ' hoặc chia hết cho ' + b + '?',
        en: 'How many numbers from 1 to ' + N + ' are divisible by ' + a + ' or by ' + b + '?',
        gt: 'Số chia hết cho ' + a + ': ' + Math.floor(N / a) + '; chia hết cho ' + b + ': ' + Math.floor(N / b) + '; chia hết cho cả hai (tức cho ' + L + '): ' + Math.floor(N / L) + ' (bị đếm hai lần). Có ' + Math.floor(N / a) + ' + ' + Math.floor(N / b) + ' − ' + Math.floor(N / L) + ' = ' + k + ' số.'
      }, k, [Math.floor(N / a) + Math.floor(N / b), Math.floor(N / a), k - Math.floor(N / L), N - k]);
    }
    for (x = 1; x <= N; x++) if (x % a !== 0 && x % b !== 0) k++;
    return cauSo(R, {
      vi: 'Trên một hàng có ' + N + ' cây đánh số 1 đến ' + N + '. Cây có số chia hết cho ' + a + ' là cây phượng, cây có số chia hết cho ' + b + ' (mà chưa là cây phượng) là cây bàng, các cây còn lại là cây sấu. Có bao nhiêu cây sấu?',
      en: 'There are ' + N + ' trees in a row, numbered 1 to ' + N + '. Trees whose number is divisible by ' + a + ' are flame trees, trees whose number is divisible by ' + b + ' (and are not flame trees) are almond trees, and the rest are dracontomelon trees. How many dracontomelon trees are there?',
      gt: 'Cây phượng: ' + Math.floor(N / a) + '. Cây có số chia hết cho ' + b + ': ' + Math.floor(N / b) + ', trong đó ' + Math.floor(N / L) + ' cây đã là cây phượng (số chia hết cho ' + L + '), nên có ' + (Math.floor(N / b) - Math.floor(N / L)) + ' cây bàng. Cây sấu: ' + N + ' − ' + Math.floor(N / a) + ' − ' + (Math.floor(N / b) - Math.floor(N / L)) + ' = ' + k + '.'
    }, k, [N - Math.floor(N / a) - Math.floor(N / b), N - Math.floor(N / a), k + Math.floor(N / L), Math.floor(N / L) + k - 1]);
  });

  /* =================== 2. Toán có lời văn =================== */
  them('Tỉ lệ và công việc', function (R) {
    if (!R.cao) {
      var lan = 0, m, d, k;
      do { m = R.n(3, 8); d = R.n(6, 30); k = R.n(1, 6); } while ((m * d) % (m + k) !== 0 && lan++ < 300);
      if ((m * d) % (m + k)) return null;
      var kq = m * d / (m + k);
      return cauSo(R, {
        vi: 'Lan mua thức ăn vừa đủ cho ' + m + ' con mèo ăn trong ' + d + ' ngày. Về nhà, Lan nhận nuôi thêm ' + k + ' con mèo. Mỗi con mèo ăn như nhau mỗi ngày. Số thức ăn đó đủ cho cả đàn ăn trong bao nhiêu ngày?',
        en: 'Lan buys enough food for ' + m + ' cats for ' + d + ' days. At home she adopts ' + k + ' more cats. Every cat eats the same amount each day. How many days will the food last for all the cats?',
        gt: 'Số thức ăn bằng ' + m + ' × ' + d + ' = ' + (m * d) + ' suất (mỗi suất là phần ăn một con mèo trong một ngày). Có ' + (m + k) + ' con mèo nên đủ ăn ' + (m * d) + ' : ' + (m + k) + ' = ' + kq + ' ngày.'
      }, kq, [d - k, d * (m + k) / m === Math.floor(d * (m + k) / m) ? d * (m + k) / m : d + k, kq + k, d]);
    }
    var lan2 = 0, n, D, t, them_;
    do { n = R.n(4, 12); D = R.n(8, 24); t = R.n(2, D - 3); them_ = R.n(1, 8); } while ((n * (D - t)) % (n + them_) !== 0 && lan2++ < 500);
    if ((n * (D - t)) % (n + them_)) return null;
    var con = n * (D - t) / (n + them_), kq2 = t + con;
    return cauSo(R, {
      vi: 'Một đội ' + n + ' công nhân dự định làm xong một con đường trong ' + D + ' ngày. Làm được ' + t + ' ngày thì đội có thêm ' + them_ + ' người (năng suất mọi người như nhau). Đội làm xong con đường sau tất cả bao nhiêu ngày kể từ lúc bắt đầu?',
      en: 'A team of ' + n + ' workers plans to finish a road in ' + D + ' days. After ' + t + ' days, ' + them_ + ' more workers join (everyone works at the same rate). After how many days in total, from the start, is the road finished?',
      gt: 'Công việc bằng ' + n + ' × ' + D + ' = ' + (n * D) + ' ngày công. Sau ' + t + ' ngày còn ' + n + ' × ' + (D - t) + ' = ' + (n * (D - t)) + ' ngày công, ' + (n + them_) + ' người làm trong ' + (n * (D - t)) + ' : ' + (n + them_) + ' = ' + con + ' ngày. Tổng cộng ' + t + ' + ' + con + ' = ' + kq2 + ' ngày.'
    }, kq2, [con, D - them_, kq2 + 1, D]);
  });

  them('Phần trăm và phân số của số lượng', function (R) {
    if (!R.cao) {
      var p = R.chon([75, 80, 90, 95]), q = 100 - p, r = R.n(1, 3), T = r * 100 / q, N = T + R.n(4, 40);
      if (T !== Math.floor(T)) return null;
      var kq = N - T;
      return cauSo(R, {
        vi: 'Nam có ' + (N - r) + ' viên bi xanh và ' + r + ' viên bi đỏ. Nam phải bỏ ra bao nhiêu viên bi xanh để số bi xanh chiếm đúng ' + p + '% số bi còn lại?',
        en: 'Nam has ' + (N - r) + ' blue marbles and ' + r + ' red marble' + (r > 1 ? 's' : '') + '. How many blue marbles must he remove so that exactly ' + p + '% of the remaining marbles are blue?',
        gt: 'Bi đỏ giữ nguyên ' + r + ' viên và phải chiếm ' + q + '% số bi còn lại, nên còn lại ' + r + ' : ' + q + ' × 100 = ' + T + ' viên. Phải bỏ ' + N + ' − ' + T + ' = ' + kq + ' viên bi xanh.'
      }, kq, [N - T - r, Math.round(N * q / 100), T, kq + r + 1]);
    }
    var lan = 0, s, k, qq, D;
    do { s = R.n(3, 20); k = R.n(2, 6); qq = R.chon([3, 4, 5]); D = k * s - 2 * k * s / qq - s; } while ((((2 * k) % qq) !== 0 || ((k * s) % qq) !== 0 || D <= 0) && lan++ < 300);
    if ((2 * k) % qq || (k * s) % qq || D <= 0) return null;
    var ten = R.ten(2), kq2 = (k - 1) * s;
    return cauSo(R, {
      vi: 'Lúc đầu ' + ten[0] + ' có số kẹo gấp ' + k + ' lần ' + ten[1] + '. ' + ten[0] + ' cho ' + ten[1] + ' 1/' + qq + ' số kẹo của mình. Bây giờ ' + ten[0] + ' có nhiều hơn ' + ten[1] + ' ' + D + ' cái kẹo. Lúc đầu ' + ten[0] + ' có nhiều hơn ' + ten[1] + ' bao nhiêu cái kẹo?',
      en: 'At first ' + ten[0] + ' had ' + k + ' times as many sweets as ' + ten[1] + '. ' + ten[0] + ' gave ' + ten[1] + ' 1/' + qq + ' of her sweets. Now ' + ten[0] + ' has ' + D + ' more sweets than ' + ten[1] + '. How many more sweets than ' + ten[1] + ' did ' + ten[0] + ' have at first?',
      gt: 'Gọi số kẹo của ' + ten[1] + ' là 1 phần thì ' + ten[0] + ' có ' + k + ' phần, hơn ' + (k - 1) + ' phần. ' + ten[0] + ' cho đi 1/' + qq + ' của ' + k + ' phần: ' + ten[0] + ' bớt và ' + ten[1] + ' thêm cùng một lượng nên hiệu giảm 2 × ' + k + ' : ' + qq + ' = ' + (2 * k / qq) + ' phần, còn ' + (k - 1) + ' − ' + (2 * k / qq) + ' = ' + (D / s) + ' phần. ' + (D / s) + ' phần ứng với ' + D + ' cái nên 1 phần = ' + s + ' cái. Lúc đầu ' + ten[0] + ' hơn ' + (k - 1) + ' phần = ' + kq2 + ' cái.'
    }, kq2, [D, k * s, kq2 + D, s]);
  });

  them('Bài toán thừa thiếu', function (R) {
    var T, a, b, y, z, P, lan = 0;
    do { T = R.n(5, 16); a = R.n(2, 5); b = a + R.n(1, 3); y = R.n(2, 12); P = a * T + y; z = b * T - P; } while ((z <= 0 || z > 20) && lan++ < 300);
    if (z <= 0) return null;
    var vi0 = 'Lớp xếp học sinh ngồi vào các bàn. Nếu mỗi bàn ngồi ' + a + ' bạn thì còn ' + y + ' bạn chưa có chỗ. Nếu mỗi bàn ngồi ' + b + ' bạn thì thừa ' + z + ' chỗ trống. ';
    var en0 = 'Pupils are seated at the tables. With ' + a + ' pupils at each table, ' + y + ' pupils have no seat. With ' + b + ' pupils at each table, there are ' + z + ' empty seats. ';
    var gt0 = 'Đổi từ ' + a + ' lên ' + b + ' bạn mỗi bàn thì mỗi bàn thêm ' + (b - a) + ' chỗ, cả lớp thêm ' + y + ' + ' + z + ' = ' + (y + z) + ' chỗ. Số bàn: ' + (y + z) + ' : ' + (b - a) + ' = ' + T + '.';
    if (!R.cao) return cauSo(R, { vi: vi0 + 'Có bao nhiêu cái bàn?', en: en0 + 'How many tables are there?', gt: gt0 }, T, [y + z, Math.abs(y - z), T + 1, (y + z) / (b - a) === T ? T + 2 : T - 1]);
    return cauSo(R, { vi: vi0 + 'Lớp có bao nhiêu học sinh?', en: en0 + 'How many pupils are there?', gt: gt0 + ' Số học sinh: ' + a + ' × ' + T + ' + ' + y + ' = ' + P + '.' }, P, [b * T, a * T, P + z, b * T + z]);
  });

  them('Giá trị lớn nhất, nhỏ nhất', function (R) {
    var n = R.n(4, 10), S = R.n(n * (n + 1) / 2 + 8, n * 25), tg = n * (n - 1) / 2, kq;
    if (!R.cao) {
      kq = Math.ceil((S + tg) / n);
      return cauSo(R, {
        vi: 'Bà có ' + n + ' người cháu, tuổi của các cháu đều khác nhau (tính theo năm tròn). Tổng số tuổi của các cháu là ' + S + '. Người cháu lớn nhất ít nhất bao nhiêu tuổi?',
        en: 'Granny has ' + n + ' grandchildren, all of different ages (in whole years). The sum of their ages is ' + S + '. At least how old is the eldest grandchild?',
        gt: 'Muốn cháu lớn nhất ít tuổi nhất thì tuổi các cháu phải liền nhau và gần nhau nhất. Nếu cháu lớn nhất ' + (kq - 1) + ' tuổi thì tổng nhiều nhất là ' + (kq - 1) + ' + ' + (kq - 2) + ' + … = ' + ((kq - 1) * n - tg) + ' < ' + S + ', không đủ. Với ' + kq + ' tuổi thì tổng có thể đạt ' + S + '. Vậy ít nhất ' + kq + ' tuổi.'
      }, kq, [Math.ceil(S / n), kq + 1, kq - 1, Math.floor(S / n) + n]);
    }
    kq = Math.floor((S - tg) / n);
    return cauSo(R, {
      vi: 'Có ' + n + ' túi bi, số bi trong các túi đều khác nhau và tổng cộng có ' + S + ' viên. Túi ít bi nhất có nhiều nhất bao nhiêu viên?',
      en: 'There are ' + n + ' bags of marbles, all with different numbers of marbles, ' + S + ' marbles in total. At most how many marbles are in the bag with the fewest?',
      gt: 'Nếu túi ít nhất có k viên thì các túi kia ít nhất là k + 1, k + 2, …, k + ' + (n - 1) + ', tổng ít nhất ' + n + 'k + ' + tg + '. Cần ' + n + 'k + ' + tg + ' ≤ ' + S + ' nên k ≤ ' + ((S - tg) / n).toFixed(2).replace('.', ',') + '. Vậy nhiều nhất ' + kq + ' viên.'
    }, kq, [Math.floor(S / n), kq + 1, kq - 1, Math.floor(S / n) - n]);
  });

  /* =================== 3. Suy luận lô-gic =================== */
  them('Trò chơi lấy thẻ', function (R) {
    var k = 5, N, kq, lan = 0;
    do { N = R.n(12, 40); kq = R.cao ? (N - 1) % (k + 1) : N % (k + 1); } while (kq === 0 && lan++ < 100);
    var ten = R.ten(2);
    var luat = R.cao ? 'Ai lấy tấm thẻ cuối cùng thì thua.' : 'Ai lấy tấm thẻ cuối cùng thì thắng.';
    return {
      vi: 'Trên bàn có ' + N + ' tấm thẻ. ' + ten[0] + ' và ' + ten[1] + ' lần lượt lấy, mỗi lượt lấy 1, 2, 3, 4 hoặc 5 tấm thẻ. ' + luat + ' ' + ten[0] + ' lấy trước. Ở lượt đầu, ' + ten[0] + ' phải lấy bao nhiêu tấm thẻ để chắc chắn thắng?',
      en: 'There are ' + N + ' cards on the table. ' + ten[0] + ' and ' + ten[1] + ' take turns taking 1, 2, 3, 4 or 5 cards. ' + (R.cao ? 'Whoever takes the last card loses.' : 'Whoever takes the last card wins.') + ' ' + ten[0] + ' goes first. How many cards must ' + ten[0] + ' take on the first turn to be sure to win?',
      gt: (R.cao
        ? 'Người thua là người buộc phải lấy tấm cuối. Muốn thắng, ' + ten[0] + ' luôn để lại cho bạn số thẻ chia 6 dư 1 (1, 7, 13, …): bạn lấy x tấm thì ' + ten[0] + ' lấy 6 − x tấm. ' + N + ' chia 6 dư ' + (N % 6) + ' nên lượt đầu lấy ' + kq + ' tấm, còn ' + (N - kq) + ' tấm.'
        : 'Muốn lấy được tấm cuối, ' + ten[0] + ' luôn để lại số thẻ chia hết cho 6: bạn lấy x tấm thì ' + ten[0] + ' lấy 6 − x tấm. ' + N + ' chia 6 dư ' + kq + ' nên lượt đầu lấy ' + kq + ' tấm, còn ' + (N - kq) + ' tấm.'),
      opts: ['1', '2', '3', '4', '5'], dung: kq - 1
    };
  });

  var LO_SHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  function bienO(o, k) { var m = o; for (var i = 0; i < k % 4; i++) m = [0, 1, 2].map(function (r) { return [0, 1, 2].map(function (c) { return m[2 - c][r]; }); }); if (k >= 4) m = m.map(function (h) { return h.slice().reverse(); }); return m; }
  them('Ô vuông kì diệu', function (R) {
    var a = R.cao ? R.n(2, 12) : 1, d = R.cao ? R.n(1, 4) : 1, k = R.n(0, 7);
    var M = bienO(LO_SHU, k).map(function (h) { return h.map(function (v) { return a + (v - 1) * d; }); });
    var cac = [0, 1, 2, 3, 4, 5, 6, 7].map(function (t) { return bienO(LO_SHU, t).map(function (h) { return h.map(function (v) { return a + (v - 1) * d; }); }); });
    var o = R.tron(day(0, 8).filter(function (i) { return i !== 4 || R.cao; })), cho = [], hoi = -1, i;
    for (i = 0; i < o.length; i++) {
      cho.push(o[i]);
      var hop_ = cac.filter(function (m) { return cho.every(function (c) { return m[Math.floor(c / 3)][c % 3] === M[Math.floor(c / 3)][c % 3]; }); });
      if (hop_.length === 1 && cho.length >= 2) break;
    }
    var khac = day(0, 8).filter(function (c) { return cho.indexOf(c) < 0 && c !== 4; });
    hoi = R.chon(khac.length ? khac : day(0, 8).filter(function (c) { return cho.indexOf(c) < 0; }));
    var kq = M[Math.floor(hoi / 3)][hoi % 3], than = '', so = day(0, 8).map(function (c) { return a + c * d; });
    for (i = 0; i < 9; i++) {
      var x = 10 + (i % 3) * 48, y = 10 + Math.floor(i / 3) * 48;
      than += '<rect x="' + x + '" y="' + y + '" width="48" height="48" ' + net(i === hoi ? '#fff3bf' : '#ffffff', 2) + '/>';
      if (cho.indexOf(i) >= 0) than += chu(x + 24, y + 32, String(M[Math.floor(i / 3)][i % 3]), 20);
      if (i === hoi) than += chu(x + 24, y + 32, '?', 22);
    }
    var Sh = 3 * a + 12 * d;
    return cauSo(R, {
      vi: 'Điền các số ' + so.join(', ') + ' vào bảng, mỗi ô một số, sao cho tổng ba số trên mỗi hàng, mỗi cột và hai đường chéo đều bằng nhau. Một số ô đã điền sẵn. Số nào phải điền vào ô có dấu “?”?',
      en: 'Write the numbers ' + so.join(', ') + ' in the grid, one in each cell, so that every row, column and both diagonals have the same sum. Some cells are already filled. Which number goes in the cell marked “?”?',
      hinh: svg(164, 164, than, 'Bảng 3 × 3, một vài ô đã có số, một ô có dấu hỏi'),
      gt: 'Tổng tất cả các số là ' + so.reduce(function (s, v) { return s + v; }, 0) + ', ba hàng có tổng bằng nhau nên mỗi hàng có tổng ' + Sh + ', ô giữa luôn là ' + (a + 4 * d) + '. Dùng các hàng, cột, đường chéo đi qua các ô đã biết để tìm dần các ô còn lại; ô có dấu hỏi là ' + kq + '.'
    }, kq, so.filter(function (v) { return v !== kq; }).slice(0, 8));
  });

  them('Tô màu ít màu nhất', function (R) {
    var n = R.cao ? R.n(6, 7) : R.n(5, 6), lan = 0, canh, chi;
    function sac(canh_) { for (var k = 1; k <= n; k++) { var mau = []; if ((function t(i) { if (i === n) return true; for (var c = 0; c < k; c++) { if (canh_.every(function (e) { return !((e[0] === i && mau[e[1]] === c && e[1] < i) || (e[1] === i && mau[e[0]] === c && e[0] < i)); })) { mau[i] = c; if (t(i + 1)) return true; } } return false; })(0)) return k; } return n; }
    while (lan++ < 200) {
      canh = [];
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (R.n(0, 99) < (R.cao ? 55 : 45)) canh.push([i, j]);
      var deg = day(0, n - 1).map(function (v) { return canh.filter(function (e) { return e[0] === v || e[1] === v; }).length; });
      if (deg.some(function (x) { return x === 0; })) continue;
      chi = sac(canh);
      if (chi >= 3 && chi <= (R.cao ? 5 : 4)) break;
    }
    var nhan = 'ABCDEFG', than = '', toa = day(0, n - 1).map(function (k) { var g = -Math.PI / 2 + 2 * Math.PI * k / n; return [100 + 72 * Math.cos(g), 96 + 72 * Math.sin(g)]; });
    canh.forEach(function (e) { than += '<path d="M' + toa[e[0]][0].toFixed(1) + ' ' + toa[e[0]][1].toFixed(1) + 'L' + toa[e[1]][0].toFixed(1) + ' ' + toa[e[1]][1].toFixed(1) + '" stroke="#495057" stroke-width="2.500"/>'; });
    toa.forEach(function (p, k) { than += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="15" ' + net('#e7f5ff', 2.200) + '/>' + chu(p[0], p[1] + 6, nhan[k], 15); });
    return {
      vi: 'Bản đồ bên có ' + n + ' trạm, hai trạm có đường nối là hai trạm kề nhau. Bạn Hà muốn tô màu các trạm sao cho hai trạm kề nhau luôn khác màu. Hà cần ít nhất bao nhiêu màu?',
      en: 'The map has ' + n + ' stations; two stations joined by a line are neighbours. Ha wants to colour the stations so that neighbouring stations always have different colours. What is the smallest number of colours she needs?',
      hinh: svg(200, 196, than, 'Sơ đồ ' + n + ' trạm A đến ' + nhan[n - 1] + ' với các đường nối'),
      gt: 'Tìm nhóm trạm đôi một kề nhau hoặc vòng kín có số trạm lẻ để biết cần ít nhất bao nhiêu màu, rồi tô thử: tô được bằng ' + chi + ' màu và không thể tô bằng ' + (chi - 1) + ' màu. Vậy cần ít nhất ' + chi + ' màu.',
      opts: ['2', '3', '4', '5', '6'], dung: chi - 2
    };
  });

  var NGAY = [['Thứ Hai', 'Monday'], ['Thứ Ba', 'Tuesday'], ['Thứ Tư', 'Wednesday'], ['Thứ Năm', 'Thursday'], ['Thứ Sáu', 'Friday'], ['Thứ Bảy', 'Saturday'], ['Chủ Nhật', 'Sunday']];
  them('Nói thật nói dối theo ngày', function (R) {
    // Ngày nói thật: mọi câu trả lời đều đúng; ngày nói dối: mọi câu trả lời đều sai. Nâng cao: thêm câu “Hôm qua” và 4 ngày nói dối.
    var lan = 0, doi, tl, dung_, ten = R.ten(1)[0], lech = R.cao ? [-1, 0, 1] : [0, 1];
    var HOI = { '-1': ['Hôm qua là thứ mấy?', 'What day was yesterday?'], 0: ['Hôm nay là thứ mấy?', 'What day is today?'], 1: ['Ngày mai là thứ mấy?', 'What day is tomorrow?'] };
    while (lan++ < 500) {
      doi = R.tron(day(0, 6)).slice(0, R.cao ? 4 : 3).sort();
      tl = lech.map(function () { return R.n(0, 6); });
      var hop_ = day(0, 6).filter(function (d) { var noiDoi = doi.indexOf(d) >= 0; return lech.every(function (l, i) { var dung = tl[i] === (d + l + 7) % 7; return noiDoi ? !dung : dung; }); });
      if (hop_.length === 1 && doi.indexOf(hop_[0]) >= 0) { dung_ = hop_[0]; break; }
    }
    var khac = R.tron(day(0, 6).filter(function (d) { return d !== dung_; })).slice(0, 4);
    return cauChu(R, {
      vi: ten + ' luôn nói dối vào các ngày ' + doi.map(function (d) { return NGAY[d][0]; }).join(', ') + ' và luôn nói thật vào các ngày còn lại trong tuần. Một hôm có người hỏi ' + ten + ' ' + lech.length + ' câu: ' + lech.map(function (l, i) { return '“' + HOI[l][0] + '” – ' + ten + ' đáp “' + NGAY[tl[i]][0] + '”'; }).join('; ') + '. Cuộc trò chuyện diễn ra vào ngày nào?',
      en: ten + ' always lies on ' + doi.map(function (d) { return NGAY[d][1]; }).join(', ') + ' and always tells the truth on the other days. One day ' + ten + ' is asked: ' + lech.map(function (l, i) { return '"' + HOI[l][1] + '" – "' + NGAY[tl[i]][1] + '"'; }).join('; ') + '. On which day did this conversation take place?',
      gt: 'Vào ngày nói thật, cả ' + lech.length + ' câu trả lời phải đúng; vào ngày nói dối, cả ' + lech.length + ' câu phải sai. Các câu trả lời không thể cùng đúng vào một ngày, nên hôm đó ' + ten + ' nói dối. Thử các ngày nói dối: chỉ ' + NGAY[dung_][0] + ' làm cho mọi câu trả lời đều sai.'
    }, NGAY[dung_][0], khac.map(function (d) { return NGAY[d][0]; }));
  });

  them('Đổi chỗ ít lần nhất', function (R) {
    var n = R.cao ? 6 : 5, lan = 0, a, kq;
    function chuTrinh(p) { var tham = [], c = 0; for (var i = 0; i < p.length; i++) if (!tham[i]) { c++; var j = i; while (!tham[j]) { tham[j] = 1; j = p[j] - 1; } } return c; }
    function nghich(p) { var k = 0; for (var i = 0; i < p.length; i++) for (var j = i + 1; j < p.length; j++) if (p[i] > p[j]) k++; return k; }
    do { a = R.tron(day(1, n)); kq = R.cao ? nghich(a) : n - chuTrinh(a); } while ((kq < 2 || kq > (R.cao ? 9 : 4)) && lan++ < 300);
    var than = a.map(function (v, i) { return '<rect x="' + (8 + i * 44) + '" y="8" width="38" height="50" rx="6" ' + net('#fff9db', 2) + '/>' + chu(27 + i * 44, 42, String(v), 22); }).join('');
    var luat = R.cao ? 'Mỗi lần, Minh được đổi chỗ hai thẻ đứng cạnh nhau.' : 'Mỗi lần, Minh được đổi chỗ hai thẻ bất kì.';
    return cauSo(R, {
      vi: 'Các thẻ số được xếp như hình. ' + luat + ' Minh cần đổi ít nhất bao nhiêu lần để các thẻ xếp theo thứ tự 1, 2, …, ' + n + ' từ trái sang phải?',
      en: 'The number cards are arranged as shown. ' + (R.cao ? 'Each move, Minh may swap two neighbouring cards.' : 'Each move, Minh may swap any two cards.') + ' What is the smallest number of moves needed to put the cards in the order 1, 2, …, ' + n + ' from left to right?',
      hinh: svg(n * 44 + 12, 66, than, 'Hàng thẻ số ' + a.join(', ')),
      gt: R.cao ? 'Mỗi lần đổi hai thẻ cạnh nhau chỉ sửa được đúng một cặp thẻ đang sai thứ tự (thẻ lớn đứng trước thẻ nhỏ). Đếm các cặp sai thứ tự: có ' + kq + ' cặp, nên cần ít nhất ' + kq + ' lần.'
        : 'Lần lượt đưa thẻ 1, 2, 3, … về đúng chỗ, mỗi lần đổi đưa ít nhất một thẻ về chỗ. Những nhóm thẻ “chiếm chỗ của nhau” theo vòng gồm k thẻ cần k − 1 lần đổi. Tổng cộng cần ' + kq + ' lần.'
    }, kq, [kq + 1, kq - 1, kq + 2, n]);
  });

  /* =================== 4. Hình phẳng và đo lường =================== */
  them('Hình chữ nhật ghép từ các hình chữ nhật giống nhau', function (R) {
    var cap = R.chon(R.cao ? [[3, 2], [4, 3], [5, 2], [5, 3]] : [[2, 1], [3, 1], [3, 2], [4, 1]]), m = cap[0], k = cap[1], t = R.n(2, R.cao ? 4 : 6);
    var Ld = m * t, Sn = k * t, W = m * Sn, H = Ld + Sn, kq = Ld * Sn, than = '', tl = 200 / W, i;
    // hàng trên: m hình đứng (rộng Sn, cao Ld); hàng dưới: k hình nằm (rộng Ld, cao Sn)
    for (i = 0; i < m; i++) than += '<rect x="' + (10 + i * Sn * tl).toFixed(1) + '" y="10" width="' + (Sn * tl).toFixed(1) + '" height="' + (Ld * tl).toFixed(1) + '" ' + net('#d0ebff', 2) + '/>';
    for (i = 0; i < k; i++) than += '<rect x="' + (10 + i * Ld * tl).toFixed(1) + '" y="' + (10 + Ld * tl).toFixed(1) + '" width="' + (Ld * tl).toFixed(1) + '" height="' + (Sn * tl).toFixed(1) + '" ' + net('#ffe8cc', 2) + '/>';
    than += chu(10 + W * tl / 2, 28 + H * tl, W + ' cm', 13) + chu(230, 14 + H * tl / 2, H + ' cm', 13);
    var hoiCV = R.cao && R.n(0, 1) === 1;
    return cauSo(R, {
      vi: 'Hình chữ nhật lớn rộng ' + W + ' cm, cao ' + H + ' cm được ghép từ ' + (m + k) + ' hình chữ nhật nhỏ giống hệt nhau như hình. ' + (hoiCV ? 'Chu vi một hình chữ nhật nhỏ là bao nhiêu xăng-ti-mét?' : 'Diện tích một hình chữ nhật nhỏ là bao nhiêu xăng-ti-mét vuông?'),
      en: 'The big rectangle, ' + W + ' cm wide and ' + H + ' cm high, is made of ' + (m + k) + ' identical small rectangles as shown. ' + (hoiCV ? 'What is the perimeter of one small rectangle in cm?' : 'What is the area of one small rectangle in cm²?'),
      hinh: svg(262, 40 + H * tl, than, 'Hình chữ nhật lớn ghép từ ' + m + ' hình đứng ở trên và ' + k + ' hình nằm ở dưới'),
      gt: 'Gọi cạnh ngắn, cạnh dài của hình nhỏ là a, b. Hàng trên có ' + m + ' cạnh ngắn bằng chiều rộng: ' + m + ' × a = ' + W + ' nên a = ' + Sn + ' cm. Chiều cao gồm một cạnh dài và một cạnh ngắn: b = ' + H + ' − ' + Sn + ' = ' + Ld + ' cm. ' + (hoiCV ? 'Chu vi: 2 × (' + Ld + ' + ' + Sn + ') = ' + 2 * (Ld + Sn) + ' cm.' : 'Diện tích: ' + Ld + ' × ' + Sn + ' = ' + kq + ' cm².')
    }, hoiCV ? 2 * (Ld + Sn) : kq, hoiCV ? [Ld + Sn, 2 * W, 2 * (Ld + Sn) + 2 * t, 4 * Sn] : [W * H / (m + k) === Math.floor(W * H / (m + k)) ? W * H / (m + k) + 1 : kq + t, kq + Sn, Ld * Ld, Sn * Sn]);
  });

  them('Chu vi khi cắt ghép hình chữ nhật', function (R) {
    if (!R.cao) {
      var s = R.n(3, 15) * 2, P = 4 * s, kq = 5 * s;
      var than = '<rect x="10" y="10" width="80" height="80" ' + net('#d3f9d8', 2) + '/><path d="M50 10V90" stroke="' + NET + '" stroke-width="2" stroke-dasharray="6 4"/>' +
        '<path d="M100 50H118" stroke="' + NET + '" stroke-width="2"/><path d="M112 44L120 50L112 56" fill="none" stroke="' + NET + '" stroke-width="2"/>' +
        '<rect x="128" y="30" width="80" height="40" ' + net('#d3f9d8', 2) + '/><rect x="208" y="30" width="80" height="40" ' + net('#d3f9d8', 2) + '/>';
      return cauSo(R, {
        vi: 'Một hình vuông có chu vi ' + P + ' cm được cắt thành hai hình chữ nhật bằng nhau, rồi ghép hai hình đó thành một hình chữ nhật dài như hình. Chu vi hình chữ nhật dài là bao nhiêu xăng-ti-mét?',
        en: 'A square with perimeter ' + P + ' cm is cut into two equal rectangles, which are put together to make a long rectangle as shown. What is the perimeter of the long rectangle in cm?',
        hinh: svg(298, 100, than, 'Hình vuông cắt đôi theo đường nét đứt, hai nửa ghép thành hình chữ nhật dài'),
        gt: 'Cạnh hình vuông: ' + P + ' : 4 = ' + s + ' cm. Hình chữ nhật dài có chiều dài ' + 2 * s + ' cm, chiều rộng ' + s / 2 + ' cm, chu vi 2 × (' + 2 * s + ' + ' + s / 2 + ') = ' + kq + ' cm.'
      }, kq, [P, 6 * s, 4 * s + s / 2, 3 * s]);
    }
    var a = R.n(5, 14), b = R.n(4, 12), x = R.n(2, a - 2), Pl = 2 * (a + b), p1 = 2 * (x + b), p2 = 2 * (a - x + b), kq2 = a * b;
    var tl = 180 / Math.max(a, b), than2 = '<rect x="10" y="10" width="' + (a * tl).toFixed(1) + '" height="' + (b * tl).toFixed(1) + '" ' + net('#fff3bf', 2) + '/><path d="M' + (10 + x * tl).toFixed(1) + ' 10V' + (10 + b * tl).toFixed(1) + '" stroke="' + NET + '" stroke-width="2.500"/>' +
      chu(10 + x * tl / 2, 16 + b * tl / 2, p1 + ' cm', 13) + chu(10 + (x + (a - x) / 2) * tl, 16 + b * tl / 2, p2 + ' cm', 13);
    return cauSo(R, {
      vi: 'Một hình chữ nhật có chu vi ' + Pl + ' cm được chia bởi một đoạn thẳng thành hai hình chữ nhật nhỏ có chu vi ' + p1 + ' cm và ' + p2 + ' cm (như hình). Diện tích hình chữ nhật lớn là bao nhiêu xăng-ti-mét vuông?',
      en: 'A rectangle with perimeter ' + Pl + ' cm is divided by a segment into two smaller rectangles with perimeters ' + p1 + ' cm and ' + p2 + ' cm (see picture). What is the area of the big rectangle in cm²?',
      hinh: svg(20 + a * tl, 20 + b * tl, than2, 'Hình chữ nhật chia thành hai hình chữ nhật nhỏ ghi chu vi'),
      gt: 'Tổng chu vi hai hình nhỏ hơn chu vi hình lớn đúng hai lần đường chia: ' + p1 + ' + ' + p2 + ' − ' + Pl + ' = ' + (p1 + p2 - Pl) + ' cm, nên đường chia (bằng một cạnh) dài ' + b + ' cm. Cạnh kia dài ' + Pl / 2 + ' − ' + b + ' = ' + a + ' cm. Diện tích: ' + a + ' × ' + b + ' = ' + kq2 + ' cm².'
    }, kq2, [(p1 + p2 - Pl) * a, a * b + b, (Pl / 4) * (Pl / 4), x * b + (a - x)]);
  });

  them('Diện tích phần tô trên lưới', function (R) {
    var n = 6, lan = 0, P, S2;
    function dt2(p) { var s = 0; for (var i = 0; i < p.length; i++) { var j = (i + 1) % p.length; s += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return Math.abs(s); }
    while (lan++ < 300) {
      var k = R.cao ? 4 : 3;
      P = []; for (var i = 0; i < k; i++) P.push([R.n(0, n), R.n(0, n)]);
      if (k === 4) { var cx = P.reduce(function (s, p) { return s + p[0]; }, 0) / 4, cy = P.reduce(function (s, p) { return s + p[1]; }, 0) / 4; P.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); }); }
      S2 = dt2(P);
      var ok = S2 >= 8 && (!R.cao || (function () { for (var j = 0; j < 4; j++) { var a = P[j], b = P[(j + 1) % 4], c = P[(j + 2) % 4]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) === 0) return false; } return true; })());
      var dau = {}; P.forEach(function (p) { dau[p.join()] = 1; }); if (Object.keys(dau).length < k) ok = false;
      if (ok) break;
    }
    var o = R.cao ? R.chon([1, 4]) : 1, kq = S2 * o / 2, s = 30, than = '';
    for (var a = 0; a <= n; a++) than += '<path d="M' + (10 + a * s) + ' 10V' + (10 + n * s) + 'M10 ' + (10 + a * s) + 'H' + (10 + n * s) + '" stroke="#adb5bd" stroke-width="1.200"/>';
    than += '<polygon points="' + P.map(function (p) { return (10 + p[0] * s) + ',' + (10 + p[1] * s); }).join(' ') + '" ' + net('#748ffc', 2.500) + ' fill-opacity=".85"/>';
    if (kq !== Math.floor(kq)) return null;
    return cauSo(R, {
      vi: 'Trên lưới ô vuông, mỗi ô vuông nhỏ có diện tích ' + o + ' cm². Phần tô màu có diện tích bao nhiêu xăng-ti-mét vuông?',
      en: 'On the grid, each small square has an area of ' + o + ' cm². What is the area of the shaded shape in cm²?',
      hinh: svg(20 + n * s, 20 + n * s, than, 'Lưới 6 × 6 ô, một ' + (P.length === 3 ? 'tam giác' : 'tứ giác') + ' tô màu có đỉnh ở các nút lưới'),
      gt: 'Vẽ hình chữ nhật nhỏ nhất theo đường lưới bao quanh phần tô, lấy diện tích hình chữ nhật trừ đi các tam giác vuông (và hình chữ nhật) ở góc nằm ngoài phần tô. Phần tô bằng ' + (S2 / 2) + ' ô' + (o > 1 ? ', tức ' + kq + ' cm²' : ' vuông, tức ' + kq + ' cm²') + '.'
    }, kq, [kq + o, kq - o, kq * 2, kq + 2 * o]);
  });

  them('Chu vi hình ghép từ ô vuông', function (R) {
    var k = R.cao ? R.n(8, 11) : R.n(5, 7), lan = 0, o;
    while (lan++ < 200) {
      o = [[0, 0]]; var co = { '0,0': 1 };
      while (o.length < k) { var p = R.chon(o), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]], key = q.join(); if (!co[key] && Math.abs(q[0]) < 4 && Math.abs(q[1]) < 4) { co[key] = 1; o.push(q); } }
      var r0 = Math.min.apply(null, o.map(function (x) { return x[0]; })), c0 = Math.min.apply(null, o.map(function (x) { return x[1]; }));
      o = o.map(function (x) { return [x[0] - r0, x[1] - c0]; });
      if (Math.max.apply(null, o.map(function (x) { return x[0]; })) < 5 && Math.max.apply(null, o.map(function (x) { return x[1]; })) < 6) break;
    }
    var canh = 0, s = R.cao ? R.chon([2, 3, 5]) : 1, ds = {}; o.forEach(function (x) { ds[x.join()] = 1; });
    o.forEach(function (x) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!ds[(x[0] + d[0]) + ',' + (x[1] + d[1])]) canh++; }); });
    var kq = canh * s, than = o.map(function (x) { return '<rect x="' + (10 + x[1] * 32) + '" y="' + (10 + x[0] * 32) + '" width="32" height="32" ' + net('#ffd8a8', 2) + '/>'; }).join('');
    return cauSo(R, {
      vi: 'Bạn Tú ghép ' + k + ' hình vuông cạnh ' + s + ' cm thành hình bên. Chu vi của hình là bao nhiêu xăng-ti-mét?',
      en: 'Tu puts together ' + k + ' squares with side ' + s + ' cm to make the shape. What is the perimeter of the shape in cm?',
      hinh: svg(20 + 6 * 32, 20 + 5 * 32, than, 'Hình ghép từ ' + k + ' ô vuông'),
      gt: 'Đi quanh mép ngoài của hình và đếm các cạnh ô vuông nằm trên mép: có ' + canh + ' cạnh, mỗi cạnh ' + s + ' cm. Chu vi: ' + canh + ' × ' + s + ' = ' + kq + ' cm.'
    }, kq, [4 * k * s, (2 * k + 2) * s, kq + 2 * s, kq - 2 * s]);
  });

  /* =================== 5. Biến đổi hình và quan sát =================== */
  var SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function veSo(ch, x, y) { // số 7 đoạn, ô rộng 22, cao 40
    if (ch === ':') return '<circle cx="' + (x + 6) + '" cy="' + (y + 13) + '" r="2.600" fill="#c92a2a"/><circle cx="' + (x + 6) + '" cy="' + (y + 27) + '" r="2.600" fill="#c92a2a"/>';
    var D = { a: [3, 0, 19, 0], b: [20, 2, 20, 18], c: [20, 22, 20, 38], d: [3, 40, 19, 40], e: [2, 22, 2, 38], f: [2, 2, 2, 18], g: [3, 20, 19, 20] };
    return SEG[ch].split('').map(function (s) { var p = D[s]; return '<path d="M' + (x + p[0]) + ' ' + (y + p[1]) + 'L' + (x + p[2]) + ' ' + (y + p[3]) + '" stroke="#c92a2a" stroke-width="4.500" stroke-linecap="round"/>'; }).join('');
  }
  function dongHo(gio, phut, guong) {
    var s = hai(gio) + ':' + hai(phut), x = 12, than = '<rect x="2" y="2" width="136" height="60" rx="10" ' + net('#212529', 2) + ' fill-opacity=".06"/>';
    for (var i = 0; i < s.length; i++) { than += veSo(s[i], x, 12); x += s[i] === ':' ? 14 : 28; }
    if (guong) than = '<g transform="translate(140 0) scale(-1 1)">' + than + '</g>';
    return '<g data-gio="' + s + '" data-guong="' + (guong ? 1 : 0) + '">' + than + '</g>';
  }
  them('Đồng hồ số trong gương', function (R) {
    var g = R.n(10, 21), p = R.n(0, 11) * 5, sau = R.cao ? R.chon([25, 35, 45, 50, 55]) : R.chon([10, 15, 20, 30]);
    function cong(h, m, k) { var t = (h * 60 + m + k + 1440) % 1440; return [Math.floor(t / 60), t % 60]; }
    var dung_ = cong(g, p, sau), lui = cong(g, p, -sau), ds = [[dung_[0], dung_[1], 1], [dung_[0], dung_[1], 0], [lui[0], lui[1], 1], [g, p, 0]];
    var x2 = cong(g, p, sau + 60); ds.push([x2[0], x2[1], 1]);
    // năm hình phải khác nhau khi nhìn (giờ đối xứng trong gương thì sinh lại)
    var kyHieu = ds.map(function (v) { var t = hai(v[0]) + hai(v[1]), seg = t.split('').map(function (c) { return SEG[c]; }); if (v[2]) seg = seg.reverse().map(function (x) { return x.split('').map(function (c) { return { b: 'f', f: 'b', c: 'e', e: 'c' }[c] || c; }).sort().join(''); }); else seg = seg.map(function (x) { return x.split('').sort().join(''); }); return seg.join('|'); });
    if (kyHieu.some(function (k, i) { return kyHieu.indexOf(k) !== i; })) return null;
    var oh = R.tron(ds.map(function (v) { return v; })), dI;
    oh.forEach(function (v, i) { if (v === ds[0]) dI = i; });
    return cauHinh({
      vi: 'Đồng hồ điện tử treo sau lưng Lan. Nhìn trong gương, Lan thấy đồng hồ như hình. ' + sau + ' phút sau, Lan nhìn trong gương sẽ thấy hình nào?',
      en: 'A digital clock hangs behind Lan. In the mirror she sees the clock as shown. What will she see in the mirror ' + sau + ' minutes later?',
      hinh: svg(140, 64, dongHo(g, p, 1), 'Đồng hồ điện tử nhìn trong gương'),
      gt: 'Đọc ngược hình trong gương: thứ tự chữ số và từng chữ số bị lật trái – phải, đồng hồ đang chỉ ' + hai(g) + ':' + hai(p) + '. Sau ' + sau + ' phút là ' + hai(dung_[0]) + ':' + hai(dung_[1]) + ', trong gương phải thấy hình lật trái – phải của giờ này, là hình (' + CHU[dI] + ').'
    }, oh.map(function (v) { return nho(146, 70, '<g transform="translate(3 3)">' + dongHo(v[0], v[1], v[2]) + '</g>', 'Đồng hồ điện tử' + (v[2] ? ' (hình trong gương)' : '')); }), dI);
  });

  /* =================== 6. Thời gian, lịch và đường đi =================== */
  them('Múi giờ và giờ bay', function (R) {
    var tp = R.chon([['Hà Nội', 'Paris', -6], ['Hà Nội', 'Tokyo', 2], ['Hà Nội', 'Luân Đôn', -7], ['Sydney', 'Hà Nội', -4], ['Hà Nội', 'Dubai', -3], ['Viên', 'Toronto', -6]]);
    var lech = tp[2], bay = R.n(3, 13), di = R.n(6, 20), phutDi = R.cao ? R.chon([0, 15, 30, 45]) : 0, phutBay = R.cao ? R.chon([0, 15, 30, 45]) : 0;
    var den = di * 60 + phutDi + bay * 60 + phutBay + lech * 60;
    function gio(t) { t = ((t % 1440) + 1440) % 1440; return hai(Math.floor(t / 60)) + ':' + hai(t % 60); }
    var hoi = R.n(5, 20) * 60 + (R.cao ? R.chon([0, 30]) : 0), kq = gio(hoi + lech * 60);
    var sai = [gio(hoi - lech * 60), gio(hoi + bay * 60), gio(hoi), gio(hoi + (lech + (lech > 0 ? -1 : 1)) * 60)];
    var ds = [kq]; sai.forEach(function (s) { if (ds.indexOf(s) < 0 && ds.length < 5) ds.push(s); });
    var k = 1; while (ds.length < 5) { var g2 = gio(hoi + (lech + k * 2) * 60); if (ds.indexOf(g2) < 0) ds.push(g2); k++; }
    return cauChu(R, {
      vi: 'Một máy bay cất cánh ở ' + tp[0] + ' lúc ' + gio(di * 60 + phutDi) + ' (giờ ' + tp[0] + ') và hạ cánh ở ' + tp[1] + ' lúc ' + gio(den) + ' (giờ ' + tp[1] + '). Chuyến bay kéo dài ' + bay + ' giờ' + (phutBay ? ' ' + phutBay + ' phút' : '') + '. Khi ở ' + tp[0] + ' là ' + gio(hoi) + ' thì ở ' + tp[1] + ' là mấy giờ?',
      en: 'A plane takes off from ' + tp[0] + ' at ' + gio(di * 60 + phutDi) + ' local time and lands in ' + tp[1] + ' at ' + gio(den) + ' local time. The flight takes ' + bay + ' h' + (phutBay ? ' ' + phutBay + ' min' : '') + '. What time is it in ' + tp[1] + ' when it is ' + gio(hoi) + ' in ' + tp[0] + '?',
      gt: 'Theo giờ ' + tp[0] + ', máy bay hạ cánh lúc ' + gio(di * 60 + phutDi) + ' + ' + bay + ' giờ' + (phutBay ? ' ' + phutBay + ' phút' : '') + ' = ' + gio(di * 60 + phutDi + bay * 60 + phutBay) + ', còn đồng hồ ở ' + tp[1] + ' chỉ ' + gio(den) + '. Vậy giờ ' + tp[1] + ' ' + (lech > 0 ? 'nhanh hơn' : 'chậm hơn') + ' giờ ' + tp[0] + ' ' + Math.abs(lech) + ' giờ. Khi ở ' + tp[0] + ' là ' + gio(hoi) + ' thì ở ' + tp[1] + ' là ' + kq + '.'
    }, kq, ds.slice(1));
  });

  /* =================== 7. Quy luật và đếm =================== */
  them('Đếm số theo tính chất chữ số', function (R) {
    var kq = 0, n, s, vi, en, gt;
    if (!R.cao) {
      var S = R.n(4, 12);
      for (n = 100; n < 1000; n++) { s = String(n); if (+s[0] + +s[1] + +s[2] === S) kq++; }
      vi = 'Có bao nhiêu số có ba chữ số mà tổng các chữ số bằng ' + S + '?'; en = 'How many three-digit numbers have digit sum ' + S + '?';
      gt = 'Xét chữ số hàng trăm từ 1 đến ' + Math.min(9, S) + '; với mỗi chữ số hàng trăm a, đếm số cách viết ' + S + ' − a thành tổng hai chữ số hàng chục và hàng đơn vị (mỗi chữ số từ 0 đến 9). Cộng lại được ' + kq + ' số.';
      return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq - S, kq + 1, S * (S + 1) / 2, kq + S - 1]);
    }
    var dau = R.n(1, 2), T = R.n(dau + 4, dau + 9), dem = [];
    (function t(c, con, last) { if (con === 0) { kq++; dem.push(c); return; } for (var d = last; d <= Math.min(9, con); d++) t(c + d, con - d, d); })(String(dau), T - dau, dau);
    vi = 'Hà viết tất cả các số có tính chất: chữ số đầu tiên là ' + dau + '; mỗi chữ số sau không nhỏ hơn chữ số đứng ngay trước nó; tổng các chữ số bằng ' + T + '. Hà viết được bao nhiêu số?';
    en = 'Ha writes all numbers such that: the first digit is ' + dau + '; each digit is at least as big as the one before it; the digit sum is ' + T + '. How many numbers does she write?';
    gt = 'Liệt kê theo số chữ số, các chữ số không giảm và tổng bằng ' + T + ': ' + dem.join(', ') + '. Có ' + kq + ' số.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq + 1, kq - 1, kq + 2, T - dau]);
  });

  them('Đếm cách tô màu', function (R) {
    var n = R.cao ? R.n(4, 6) : R.n(3, 5), vong = R.cao, kq = 0, than = '', i;
    var mau = [0]; (function t(i) { if (i === n) { if (!vong || mau[n - 1] !== mau[0]) kq++; return; } for (var c = 0; c < 3; c++) if (c !== mau[i - 1]) { mau[i] = c; t(i + 1); } })(1);
    if (!vong) { for (i = 0; i < n; i++) than += '<rect x="' + (10 + i * 50) + '" y="10" width="50" height="50" ' + net(i === 0 ? '#ff8787' : '#ffffff', 2) + '/>'; }
    else { var r = 62, cx = 90, cy = 86; for (i = 0; i < n; i++) { var g1 = 2 * Math.PI * i / n - Math.PI / 2, g2 = 2 * Math.PI * (i + 1) / n - Math.PI / 2; than += '<path d="M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(g1)).toFixed(1) + ' ' + (cy + r * Math.sin(g1)).toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * Math.cos(g2)).toFixed(1) + ' ' + (cy + r * Math.sin(g2)).toFixed(1) + 'Z" ' + net(i === 0 ? '#ff8787' : '#ffffff', 2) + '/>'; } than += '<circle cx="' + cx + '" cy="' + cy + '" r="14" ' + net('#ffffff', 2) + '/>'; }
    return cauSo(R, {
      vi: (vong ? 'Một chiếc bánh tròn được chia thành ' + n + ' phần như hình (không tô phần ở giữa). ' : 'Một băng giấy gồm ' + n + ' ô vuông xếp thành hàng như hình. ') + 'Bạn Mai tô mỗi ' + (vong ? 'phần' : 'ô') + ' bằng một trong ba màu đỏ, xanh, vàng sao cho hai ' + (vong ? 'phần' : 'ô') + ' chung cạnh luôn khác màu. ' + (vong ? 'Phần' : 'Ô') + ' tô đỏ trong hình đã được tô sẵn. Mai có bao nhiêu cách tô các ' + (vong ? 'phần' : 'ô') + ' còn lại?',
      en: (vong ? 'A round cake is divided into ' + n + ' parts as shown (the middle is not coloured). ' : 'A strip has ' + n + ' squares in a row as shown. ') + 'Mai colours each ' + (vong ? 'part' : 'square') + ' red, blue or yellow so that neighbouring ' + (vong ? 'parts' : 'squares') + ' have different colours. The red one is already coloured. In how many ways can she colour the rest?',
      hinh: svg(vong ? 180 : 20 + n * 50, vong ? 172 : 70, than, vong ? 'Hình tròn chia ' + n + ' phần, một phần tô đỏ' : 'Băng ' + n + ' ô vuông, ô đầu tô đỏ'),
      gt: vong ? 'Đi vòng từ phần đỏ: mỗi phần tiếp theo có 2 cách chọn (khác màu phần trước), nhưng phần cuối còn phải khác màu phần đỏ. Đếm các cách đi vòng ' + n + ' phần với 3 màu, phần đầu cố định là đỏ: có ' + kq + ' cách.'
        : 'Mỗi ô sau ô đỏ có 2 cách chọn màu (khác màu ô ngay trước). Có ' + (n - 1) + ' ô nên có 2 × … × 2 = ' + kq + ' cách.'
    }, kq, [Math.pow(3, n - 1), Math.pow(2, n), kq + 2, 2 * (n - 1)]);
  });

  /* =================== 8. Hình khối không gian =================== */
  var DINH = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  var MAT = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
  var GHEP = (function () { var kq = []; hoanVi([1, 2, 3, 4, 5, 6, 7, 8]).forEach(function (p) { if (MAT.every(function (f) { return f.reduce(function (s, v) { return s + p[v]; }, 0) === 18; })) kq.push(p); }); return kq; })();
  them('Số ở đỉnh hình lập phương', function (R) {
    var p = R.chon(GHEP), cho = [], hoi = -1, o = R.tron(day(0, 7)), i;
    for (i = 0; i < o.length; i++) {
      cho.push(o[i]);
      var conLai = GHEP.filter(function (q) { return cho.every(function (v) { return q[v] === p[v]; }); });
      if (conLai.length === 1 && cho.length >= (R.cao ? 2 : 3)) break;
    }
    hoi = R.chon(day(0, 7).filter(function (v) { return cho.indexOf(v) < 0; }));
    var kq = p[hoi];
    function chieu(v) { var d = DINH[v]; return [30 + d[0] * 90 + d[1] * 44, 150 - d[2] * 90 - d[1] * 40]; }
    var than = '', canh = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    canh.forEach(function (e) { var a = chieu(e[0]), b = chieu(e[1]), an = (e[0] === 3 || e[1] === 3); than += '<path d="M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1] + '" stroke="' + NET + '" stroke-width="2.200"' + (an ? ' stroke-dasharray="6 4"' : '') + '/>'; });
    day(0, 7).forEach(function (v) { var a = chieu(v); var co = cho.indexOf(v) >= 0, la = v === hoi; if (co || la) than += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="13" ' + net(la ? '#ffe066' : '#ffffff', 2) + '/>' + chu(a[0], a[1] + 5, la ? '?' : String(p[v]), 14); else than += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="4" fill="' + NET + '"/>'; });
    return cauSo(R, {
      vi: 'Bạn Mai muốn viết các số từ 1 đến 8 vào tám đỉnh của hình lập phương, mỗi đỉnh một số, sao cho tổng bốn số ở bốn đỉnh của mỗi mặt đều bằng nhau. Mai đã viết sẵn một số số như hình. Số nào phải viết vào đỉnh có dấu “?”?',
      en: 'Mai wants to write the numbers 1 to 8 at the eight corners of a cube, one at each corner, so that the four numbers on every face have the same sum. Some numbers are already written. Which number goes at the corner marked “?”?',
      hinh: svg(190, 176, than, 'Hình lập phương, một vài đỉnh đã ghi số, một đỉnh có dấu hỏi'),
      gt: 'Tổng các số từ 1 đến 8 là 36; mặt trên và mặt dưới chứa đủ 8 đỉnh nên mỗi mặt có tổng 18. Dùng các mặt đi qua những đỉnh đã biết (mỗi mặt tổng 18) để suy ra từng đỉnh còn lại; đỉnh có dấu hỏi là ' + kq + '.'
    }, kq, day(1, 8).filter(function (v) { return v !== kq && cho.every(function (c) { return p[c] !== v; }); }));
  });

  them('Hộp xếp từ khối lập phương', function (R) {
    if (!R.cao) {
      var a = R.n(2, 6), b = R.n(2, 6), c = R.n(2, 6), V = a * b * c, cap = [];
      for (var p = 2; p <= 12; p++) for (var q = p; q <= 12; q++) if (V % (p * q) === 0 && V / (p * q) >= 2 && !(p === Math.min(a, b) && q === Math.max(a, b))) cap.push([p, q]);
      if (!cap.length) return null;
      var pq = R.chon(cap), kq = V / (pq[0] * pq[1]);
      return cauSo(R, {
        vi: 'An xếp các khối lập phương nhỏ giống nhau thành một hình hộp chữ nhật dài ' + a + ', rộng ' + b + ', cao ' + c + ' khối. Bình dùng đúng ngần ấy khối xếp một hình hộp chữ nhật khác, mỗi tầng gồm ' + pq[0] + ' × ' + pq[1] + ' khối. Hình hộp của Bình có bao nhiêu tầng?',
        en: 'An builds a box ' + a + ' × ' + b + ' × ' + c + ' from identical small cubes. Binh uses exactly the same number of cubes to build another box with ' + pq[0] + ' × ' + pq[1] + ' cubes in each level. How many levels does Binh\'s box have?',
        gt: 'Số khối: ' + a + ' × ' + b + ' × ' + c + ' = ' + V + '. Mỗi tầng có ' + pq[0] * pq[1] + ' khối nên có ' + V + ' : ' + pq[0] * pq[1] + ' = ' + kq + ' tầng.'
      }, kq, [c, kq + 1, a + b + c - pq[0] - pq[1], Math.max(1, kq - 1)]);
    }
    var x = R.n(3, 6), y = R.n(3, 6), z = R.n(2, 5), mat = R.n(0, 3), dem = 0, i, j, k;
    for (i = 0; i < x; i++) for (j = 0; j < y; j++) for (k = 0; k < z; k++) { var s = (i === 0 || i === x - 1 ? 1 : 0) + (j === 0 || j === y - 1 ? 1 : 0) + (k === 0 || k === z - 1 ? 1 : 0); if (s === mat) dem++; }
    var ten = ['không có mặt nào', 'đúng một mặt', 'đúng hai mặt', 'đúng ba mặt'][mat];
    return cauSo(R, {
      vi: 'Một hình hộp chữ nhật dài ' + x + ', rộng ' + y + ', cao ' + z + ' được xếp từ các khối lập phương nhỏ cạnh 1 cm. Người ta sơn tất cả các mặt bên ngoài của hình hộp. Có bao nhiêu khối lập phương nhỏ được sơn ' + ten + '?',
      en: 'A ' + x + ' × ' + y + ' × ' + z + ' box is built from unit cubes. All outside faces of the box are painted. How many small cubes have ' + ['no painted face', 'exactly one painted face', 'exactly two painted faces', 'exactly three painted faces'][mat] + '?',
      gt: ['Khối không được sơn nằm hoàn toàn bên trong: (' + x + ' − 2) × (' + y + ' − 2) × (' + z + ' − 2) = ' + dem + '.',
        'Khối sơn một mặt nằm giữa các mặt (không ở cạnh): mỗi mặt bớt đi viền ngoài. Cộng sáu mặt: ' + dem + ' khối.',
        'Khối sơn hai mặt nằm trên 12 cạnh, trừ các đỉnh: mỗi cạnh dài n có n − 2 khối. Cộng 12 cạnh: ' + dem + ' khối.',
        'Khối sơn ba mặt là 8 khối ở 8 đỉnh: ' + dem + ' khối.'][mat]
    }, dem, [dem + 2, dem + 4, Math.max(0, dem - 2), x * y * z - dem]);
  });

  /* ---------- Bản 2: dạng thêm sau khi rà từng câu đề 2014–2025 (23/12/2026) ---------- */
  function chuSo(n) { return String(n).split('').map(Number); }
  function tongCS(n) { return chuSo(n).reduce(function (s, v) { return s + v; }, 0); }
  function khacNhau(a) { var t = {}; for (var i = 0; i < a.length; i++) { if (t[a[i]]) return false; t[a[i]] = 1; } return true; }
  function namKhac(R, dung, ung, sinh) { // lấy 4 phương án sai khác nhau, khác đáp án; sinh() tạo thêm khi thiếu
    var kq = [], i, lan = 0;
    ung.forEach(function (x) { if (x !== dung && kq.indexOf(x) < 0 && kq.length < 4) kq.push(x); });
    while (kq.length < 4 && lan++ < 300) { var x = sinh(); if (x !== dung && kq.indexOf(x) < 0) kq.push(x); }
    return kq.length === 4 ? kq : null;
  }
  function luoi(o, n, m, s, x0, y0, mau, them) { // o[r][c] = màu hoặc 0
    var t = '', r, c;
    for (r = 0; r < n; r++) for (c = 0; c < m; c++) t += '<rect x="' + (x0 + c * s) + '" y="' + (y0 + r * s) + '" width="' + s + '" height="' + s + '" fill="' + (o[r][c] ? (mau ? mau[o[r][c]] : '#4c6ef5') : '#ffffff') + '" stroke="' + NET + '" stroke-width="1.500"/>';
    return '<g' + (them || '') + ' data-luoi="' + o.map(function (h) { return h.join(''); }).join('/') + '">' + t + '</g>';
  }

  /* ===== Số và phép tính ===== */
  var QUE = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6];
  them('Que diêm xếp số', function (R) {
    var mau = '', x = 8, i;
    for (i = 0; i <= 9; i++) { mau += veSo(String(i), x, 8) + chu(x + 11, 66, QUE[i] + ' que', 11); x += 34; }
    var hinh = svg(350, 74, mau, 'Mười chữ số từ 0 đến 9 xếp bằng que diêm và số que của từng chữ số');
    function que(n) { return chuSo(n).reduce(function (s, d) { return s + QUE[d]; }, 0); }
    var k, kq, vi, en, gt, sai;
    if (!R.cao) {
      k = R.n(7, 13); kq = Number((k % 2 ? '7' : '1') + new Array(Math.floor((k - (k % 2 ? 3 : 2)) / 2) + 1).join('1'));
      vi = 'Các chữ số được xếp bằng que diêm như hình. Số 15 cần 7 que, số 8 cũng cần 7 que. Số lớn nhất xếp được bằng đúng ' + k + ' que diêm là số nào?';
      en = 'Digits are made of matchsticks as shown. The number 15 needs 7 matchsticks, and so does 8. What is the largest number that can be made with exactly ' + k + ' matchsticks?';
      gt = 'Số nào có nhiều chữ số hơn thì lớn hơn, nên phải dùng nhiều chữ số nhất: chữ số 1 tốn ít que nhất (2 que). ' + (k % 2 ? 'Vì ' + k + ' lẻ, đặt chữ số 7 (3 que) ở đầu, còn lại ' + (k - 3) + ' que xếp thành ' + (k - 3) / 2 + ' chữ số 1.' : k + ' que xếp thành ' + k / 2 + ' chữ số 1.') + ' Số lớn nhất là ' + kq + '.';
      sai = [Math.floor(kq / 10), Number('7' + String(kq).slice(2)), Number('8' + new Array(Math.max(0, Math.floor((k - 7) / 2)) + 1).join('1')) || 8, Number('9' + String(kq).slice(3)), Number('4' + String(kq).slice(1))];
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: hinh }, kq, sai);
    }
    if (R.n(0, 1)) {
      k = R.n(13, 23); for (kq = 1; que(kq) !== k; kq++);
      vi = 'Các chữ số được xếp bằng que diêm như hình. Số nhỏ nhất xếp được bằng đúng ' + k + ' que diêm là số nào?';
      en = 'Digits are made of matchsticks as shown. What is the smallest number that can be made with exactly ' + k + ' matchsticks?';
      gt = 'Muốn số nhỏ nhất thì dùng ít chữ số nhất: mỗi chữ số tốn nhiều nhất 7 que nên cần ít nhất ' + Math.ceil(k / 7) + ' chữ số. Chọn chữ số đầu nhỏ nhất có thể (khác 0), rồi lần lượt các chữ số sau nhỏ nhất sao cho các chữ số còn lại vẫn đủ dùng hết số que. Số nhỏ nhất là ' + kq + '.';
      sai = [kq + 1, Number(String(kq).split('').sort().join('')), kq + 10, kq - 10, Number(String(kq).split('').reverse().join(''))].filter(function (v) { return que(v) !== k || v > kq; });
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: hinh }, kq, sai);
    }
    k = R.n(8, 12); kq = 0; for (i = 10; i <= 99; i++) if (que(i) === k) kq++;
    vi = 'Các chữ số được xếp bằng que diêm như hình. Có bao nhiêu số có hai chữ số xếp được bằng đúng ' + k + ' que diêm?';
    en = 'Digits are made of matchsticks as shown. How many two-digit numbers can be made with exactly ' + k + ' matchsticks?';
    gt = 'Tách ' + k + ' que thành số que của chữ số hàng chục và chữ số hàng đơn vị, với mỗi cách tách đếm số chữ số dùng đúng số que đó (chữ số hàng chục khác 0) rồi nhân lại, cộng tất cả: ' + kq + ' số.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: hinh }, kq, [kq + 2, kq - 2, kq + 3, kq * 2]);
  });

  them('Chuỗi phép tính có lựa chọn', function (R) {
    var vi, en, gt, kq;
    if (!R.cao) {
      var N = R.chon([60, 80, 100, 120, 150]), nh = R.chon([[2, 3], [2, 5], [3, 4]]), cg = R.chon([[1, 2], [1, 3], [2, 3]]), ch = R.chon([[3, 4], [4, 5], [3, 5], [6, 7]]), kqs = {}, tat = [];
      nh.forEach(function (a) { cg.forEach(function (b) { ch.forEach(function (c) { var v = (N * a + b) / c; tat.push(v); if (v === Math.floor(v)) kqs[v] = 1; }); }); });
      var ds = Object.keys(kqs).map(Number); if (ds.length !== 1) return null; kq = ds[0];
      vi = 'Lấy số ' + N + ' nhân với ' + nh[0] + ' hoặc với ' + nh[1] + ', rồi cộng kết quả với ' + cg[0] + ' hoặc với ' + cg[1] + ', sau đó chia cho ' + ch[0] + ' hoặc cho ' + ch[1] + '. Biết kết quả cuối cùng là số tự nhiên. Đó là số nào?';
      en = 'The number ' + N + ' is multiplied by ' + nh[0] + ' or by ' + nh[1] + ', then increased by ' + cg[0] + ' or by ' + cg[1] + ', then divided by ' + ch[0] + ' or by ' + ch[1] + '. The final result is a whole number. What is it?';
      gt = 'Có 2 × 2 × 2 = 8 cách làm. Sau hai bước đầu ta được một trong các số ' + nh.map(function (a) { return cg.map(function (b) { return N * a + b; }).join(', '); }).join(', ') + '. Chỉ có cách chia hết là cho ra số tự nhiên ' + kq + '.';
      return cauSo(R, { vi: vi, en: en, gt: gt }, kq, tat.map(Math.floor).concat([kq + 1, kq - 1]));
    }
    var a0 = R.n(1, 3), b0 = R.n(0, 2), s = Math.pow(2, a0) * Math.pow(3, b0), n = R.chon([20, 25, 30, 40, 45, 50, 60]);
    if (s < 4) return null;
    var chan = (a0 + b0 + n) % 2, dung = [], sai = [], x, y;
    for (x = 0; x <= 5; x++) for (y = 0; y <= 3; y++) { var v = Math.pow(2, x) * Math.pow(3, y); if (v < 2 || v > 500) continue; ((x + y) % 2 === chan ? dung : sai).push(v); }
    var dap = R.chon(sai), khac = R.tron(dung).slice(0, 4);
    vi = 'Bắt đầu từ số ' + s + ', Tí làm ' + n + ' lần liên tiếp, mỗi lần nhân hoặc chia số đang có cho 2 hoặc cho 3 (chỉ chia khi được số tự nhiên). Số nào dưới đây KHÔNG thể là kết quả cuối cùng?';
    en = 'Starting with ' + s + ', Ti performs ' + n + ' steps; each step multiplies or divides the current number by 2 or by 3 (dividing only when the result is a whole number). Which number can NOT be the final result?';
    gt = 'Viết số dưới dạng tích các thừa số 2 và 3. Mỗi lần làm, tổng số thừa số tăng hoặc giảm 1, nên tính chẵn lẻ của tổng đó đổi sau mỗi lần. ' + s + ' có ' + (a0 + b0) + ' thừa số; sau ' + n + ' lần, số thừa số phải ' + (chan ? 'lẻ' : 'chẵn') + '. ' + dap + ' có số thừa số ' + (chan ? 'chẵn' : 'lẻ') + ' nên không thể nhận được; các số còn lại đều đạt được (đi lên rồi quay xuống cho đủ số lần).';
    return cauChu(R, { vi: vi, en: en, gt: gt }, String(dap), khac.map(String));
  });

  them('Cắt dây theo dấu', function (R) {
    var ds = R.cao ? R.tron([4, 5, 6, 8, 9, 10, 12, 15, 16]).slice(0, 3) : R.tron([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]).slice(0, 2), dau = {}, i, j;
    ds.forEach(function (a) { for (i = 1; i < a; i++) { var g = ucln(i, a); dau[(i / g) + '/' + (a / g)] = 1; } });
    var kq = Object.keys(dau).length + 1, ten = R.ten(ds.length), tong = ds.reduce(function (s, v) { return s + v; }, 0);
    var vi = ten.map(function (t, k) { return t + ' muốn cắt sợi dây thành ' + ds[k] + ' đoạn bằng nhau'; }).join('; ') + '. Mỗi bạn đánh dấu các chỗ cần cắt trên cùng một sợi dây. Sau đó người ta cắt sợi dây ở tất cả các chỗ đã đánh dấu. Được bao nhiêu đoạn dây?';
    var en = ten.map(function (t, k) { return t + ' wants to cut the rope into ' + ds[k] + ' equal pieces'; }).join('; ') + '. Each marks the cutting points on the same rope. Then the rope is cut at all the marks. How many pieces are there?';
    var trung = tong - ds.length - (kq - 1);
    var gt = 'Số dấu của từng bạn: ' + ds.map(function (a) { return a - 1; }).join(' + ') + ' = ' + (tong - ds.length) + '. Các dấu trùng nhau là những chỗ chia dây theo phân số bằng nhau (ví dụ 1/2 sợi dây); bớt ' + trung + ' dấu trùng còn ' + (kq - 1) + ' chỗ cắt khác nhau, nên được ' + (kq - 1) + ' + 1 = ' + kq + ' đoạn.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [tong, tong - ds.length + 1, kq - 1, kq + 1]);
  });

  them('Lập số theo điều kiện chữ số', function (R) {
    var vi, en, gt, kq, sai = [], a, b, c, d, p, best;
    var kieu = R.cao ? R.n(2, 4) : R.n(0, 1);
    if (kieu === 0) {
      var cap = R.chon([['BD', 'AC'], ['DC', 'AB'], ['CD', 'AB'], ['DB', 'CA'], ['DA', 'BC']]), lon = R.n(0, 1) === 1;
      var so2 = function (t, x) { return x[t.charCodeAt(0) - 65] * 10 + x[t.charCodeAt(1) - 65]; };
      best = null; var tat = [];
      for (a = 1; a <= 9; a++) for (b = a + 1; b <= 9; b++) for (c = b + 1; c <= 9; c++) for (d = c + 1; d <= 9; d++) { var v = so2(cap[0], [a, b, c, d]) + (lon ? -1 : 1) * so2(cap[1], [a, b, c, d]); tat.push(v); if (best === null || (lon ? v > best : v < best)) best = v; }
      kq = best;
      vi = 'Số có bốn chữ số ABCD có các chữ số tăng dần từ trái sang phải (A < B < C < D). ' + (lon ? 'Hiệu ' + cap[0] + ' − ' + cap[1] + ' lớn nhất' : 'Tổng ' + cap[0] + ' + ' + cap[1] + ' nhỏ nhất') + ' bằng bao nhiêu? (' + cap[0] + ', ' + cap[1] + ' là các số có hai chữ số.)';
      en = 'In the four-digit number ABCD the digits increase from left to right. What is the ' + (lon ? 'largest possible difference ' + cap[0] + ' − ' + cap[1] : 'smallest possible sum ' + cap[0] + ' + ' + cap[1]) + ' of the two-digit numbers?';
      gt = 'Chữ số ở hàng chục ảnh hưởng gấp 10 lần hàng đơn vị, nên ưu tiên chọn chữ số hàng chục trước, rồi mới đến hàng đơn vị, nhớ điều kiện A < B < C < D. Thử các khả năng tốt nhất được ' + kq + '.';
      sai = R.tron(tat.filter(function (v) { return v !== kq && Math.abs(v - kq) < 40; })).slice(0, 4);
    } else if (kieu === 1) {
      var L = R.n(8, 10), s = ''; for (a = 0; a < L; a++) s += R.n(1, 9);
      best = Infinity; var ds1 = [];
      for (a = 1; a < L - 1; a++) for (b = a + 1; b < L; b++) { var t = +s.slice(0, a) + +s.slice(a, b) + +s.slice(b); ds1.push(t); if (t < best) best = t; }
      kq = best;
      vi = 'Trên một băng giấy viết số ' + s + '. Nam cắt băng giấy hai lần để được ba số, rồi cộng ba số đó lại. Tổng nhỏ nhất Nam có thể nhận được là bao nhiêu?';
      en = 'The number ' + s + ' is written on a strip of paper. Nam cuts the strip twice to get three numbers and adds them. What is the smallest possible sum?';
      gt = 'Tổng nhỏ khi ba số có số chữ số gần bằng nhau (số dài nhất ngắn nhất có thể): ' + L + ' chữ số chia thành ' + [Math.floor(L / 3), Math.floor((L + 1) / 3), Math.floor((L + 2) / 3)].join(', ') + ' chữ số. So sánh các cách cắt như vậy, tổng nhỏ nhất là ' + kq + '.';
      sai = R.tron(ds1.filter(function (v) { return v !== kq; }).sort(function (x, y) { return x - y; }).slice(0, 8)).slice(0, 4);
    } else if (kieu === 2) {
      var k = R.chon([2, 3]), nho_ = R.n(0, 1) === 1; best = null;
      for (a = 100; a <= 999; a++) { if (!khacNhau(String(a))) continue; var u = a % 10 * k; if (u < 1 || u > 9) continue; for (b = u * 100; b < u * 100 + 100; b++) { if (!khacNhau(String(a) + String(b))) continue; var tg = a + b; if (best === null || (nho_ ? tg < best : tg > best)) best = tg; } }
      kq = best;
      vi = 'Hai số có ba chữ số có tất cả sáu chữ số khác nhau. Chữ số đầu tiên của số thứ hai gấp ' + k + ' lần chữ số cuối cùng của số thứ nhất. Tổng ' + (nho_ ? 'nhỏ nhất' : 'lớn nhất') + ' của hai số đó là bao nhiêu?';
      en = 'Two three-digit numbers have six different digits. The first digit of the second number is ' + k + ' times the last digit of the first number. What is the ' + (nho_ ? 'smallest' : 'largest') + ' possible sum of the two numbers?';
      gt = 'Chữ số hàng trăm của hai số quyết định nhiều nhất. Chữ số đầu của số thứ hai là ' + k + ' × (chữ số cuối của số thứ nhất). Chọn ' + (nho_ ? 'các chữ số hàng trăm nhỏ nhất' : 'các chữ số hàng trăm lớn nhất') + ' thoả điều kiện, rồi đến hàng chục, hàng đơn vị, không lặp chữ số: tổng ' + (nho_ ? 'nhỏ nhất' : 'lớn nhất') + ' là ' + kq + '.';
      sai = [kq + 1, kq + 9, kq - 9, kq + 10, kq - 1].filter(function (v) { return v !== kq; });
    } else if (kieu === 4) {
      var bo = R.n(0, 9), cs9 = day(0, 9).filter(function (x) { return x !== bo; }), p9 = cs9.slice(), c9 = [0, 0, 0, 0, 0, 0, 0, 0, 0], i9 = 0, lon9 = -1, nho9 = 1e9;
      var xet9 = function () { if (!p9[0] || !p9[3] || !p9[6]) return; var A = p9[0] * 100 + p9[1] * 10 + p9[2], B = p9[3] * 100 + p9[4] * 10 + p9[5], C = p9[6] * 100 + p9[7] * 10 + p9[8], g = A < B ? (B < C ? B : (A < C ? C : A)) : (A < C ? A : (B < C ? C : B)); if (g > lon9) lon9 = g; if (g < nho9) nho9 = g; };
      xet9(); while (i9 < 9) { if (c9[i9] < i9) { var j9 = i9 % 2 ? c9[i9] : 0, t9 = p9[j9]; p9[j9] = p9[i9]; p9[i9] = t9; xet9(); c9[i9]++; i9 = 0; } else { c9[i9] = 0; i9++; } }
      var hoi9 = R.n(0, 2); kq = [lon9, nho9, lon9 - nho9][hoi9];
      vi = 'Dùng mỗi chữ số ' + cs9.join(', ') + ' đúng một lần để viết ba số có ba chữ số, rồi xếp ba số theo thứ tự bé, giữa, lớn. ' + ['Số ở giữa lớn nhất có thể là bao nhiêu?', 'Số ở giữa nhỏ nhất có thể là bao nhiêu?', 'Mai viết số ở giữa lớn nhất có thể, Pao viết số ở giữa nhỏ nhất có thể. Hiệu hai số đó là bao nhiêu?'][hoi9];
      en = 'Using each of the digits ' + cs9.join(', ') + ' exactly once, three three-digit numbers are written and ordered as smallest, middle and largest. ' + ['What is the largest possible middle number?', 'What is the smallest possible middle number?', 'Mai writes the largest possible middle number and Pao the smallest. What is their difference?'][hoi9];
      gt = 'Muốn số ở giữa lớn, hai số lớn hơn nó (số lớn nhất) và nó cùng dùng các chữ số hàng trăm lớn; muốn số ở giữa nhỏ thì ngược lại, số bé nhất phải còn nhỏ hơn nó. Xét lần lượt hàng trăm, hàng chục, hàng đơn vị: số ở giữa lớn nhất là ' + lon9 + ', nhỏ nhất là ' + nho9 + (hoi9 === 2 ? ', hiệu là ' + kq : '') + '.';
      sai = [kq + 9, kq - 9, kq + 90, kq - 1, kq + 1].filter(function (v) { return v > 0; });
    } else {
      var cs = R.tron([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), hoiHieu = R.n(0, 1) === 1, tat2 = [];
      best = Infinity; hoanVi(cs).forEach(function (q) { if (!q[0] || !q[3]) return; var x = q[0] * 100 + q[1] * 10 + q[2], y = q[3] * 100 + q[4] * 10 + q[5]; if (hoiHieu) { if (x > y) { tat2.push(x - y); if (x - y < best) best = x - y; } } else { tat2.push(Math.abs(x + y)); if (x + y < best) best = x + y; } });
      kq = best;
      vi = 'Dùng mỗi chữ số ' + sx(cs).join(', ') + ' đúng một lần để viết hai số có ba chữ số. ' + (hoiHieu ? 'Hiệu nhỏ nhất của số lớn trừ số bé là bao nhiêu?' : 'Tổng nhỏ nhất của hai số là bao nhiêu?');
      en = 'Using each of the digits ' + sx(cs).join(', ') + ' exactly once, two three-digit numbers are written. ' + (hoiHieu ? 'What is the smallest possible difference between them?' : 'What is the smallest possible sum of the two numbers?');
      gt = hoiHieu ? 'Hai chữ số hàng trăm nên chênh nhau 1. Khi đó số lớn có phần sau (hai chữ số cuối) càng nhỏ càng tốt, số bé có phần sau càng lớn càng tốt. Xét các cặp hàng trăm chênh 1, hiệu nhỏ nhất là ' + kq + '.' : 'Hai chữ số nhỏ nhất làm hàng trăm, hai chữ số kế tiếp làm hàng chục, hai chữ số lớn nhất làm hàng đơn vị: tổng nhỏ nhất là ' + kq + '.';
      sai = R.tron(tat2.filter(function (v) { return v !== kq && v < kq + 120; })).slice(0, 6);
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  var KH = ['★', '●', '▲', '■', '◆', '♥', '✚', '☾', '✿', '◐'];
  them('Số viết bằng kí hiệu', function (R) {
    var vi, en, gt;
    if (!R.cao) {
      var n = R.chon([18, 19, 29, 39, 49, 59, 69, 79, 89, 38, 48, 58, 68, 78, 88, 28].filter(function (x) { return String(x + 3).split('').every(function (d) { return (String(x) + (x + 1) + (x + 2)).indexOf(d) >= 0; }); })), map = R.tron(KH).slice(0, 10);
      var viet = function (x, m) { return String(x).split('').map(function (d) { return m[+d]; }).join(''); };
      var mau = [n, n + 1, n + 2].map(function (x) { return viet(x, map); }), dap = viet(n + 3, map);
      if (String(n + 3).split('').some(function (d) { return String(n) + (n + 1) + (n + 2) === '' || (String(n) + (n + 1) + (n + 2)).indexOf(d) < 0; })) return null;
      // kiểm tra: mọi n' và mọi cách gán phù hợp với ba số viết bằng kí hiệu đều cho cùng số tiếp theo
      var dap2 = {};
      for (var m2 = 10; m2 <= 96; m2++) {
        var gan = {}, ok = true, chuoi = String(m2) + (m2 + 1) + (m2 + 2), kh = mau.join('');
        if (chuoi.length !== kh.length) continue;
        for (var t = 0; t < chuoi.length && ok; t++) { if (gan[kh[t]] === undefined) { if (Object.keys(gan).some(function (k2) { return gan[k2] === chuoi[t]; })) ok = false; gan[kh[t]] = chuoi[t]; } else if (gan[kh[t]] !== chuoi[t]) ok = false; }
        if (!ok) continue;
        var nguoc = {}; Object.keys(gan).forEach(function (k2) { nguoc[gan[k2]] = k2; });
        var tiep = String(m2 + 3).split('').map(function (d) { return nguoc[d] || '?'; }).join(''); dap2[tiep] = 1;
      }
      if (Object.keys(dap2).length !== 1 || Object.keys(dap2)[0] !== dap) return null;
      var dungKH = Object.keys(dap2)[0], khac = namKhac(R, dungKH, [viet(n + 13, map), dap.split('').reverse().join(''), viet(n + 2, map), viet(n + 4, map), viet(n + 30, map), viet(n - 7, map)].filter(function (s) { return s.indexOf('undefined') < 0 && s.length === dap.length && s.split('').every(function (c) { return mau.join('').indexOf(c) >= 0; }); }), function () { var th = mau.join('').split(''); return R.chon(th) + R.chon(th); });
      if (!khac) return null;
      vi = 'Lan viết ba số có hai chữ số liên tiếp, theo thứ tự tăng dần. Thay vì viết chữ số, Lan dùng kí hiệu (mỗi chữ số một kí hiệu riêng): ' + mau.join(' , ') + '. Số tiếp theo Lan sẽ viết như thế nào?';
      en = 'Lan writes three consecutive two-digit numbers in increasing order, using a symbol instead of each digit (different digits, different symbols): ' + mau.join(' , ') + '. How does she write the next number?';
      gt = 'Ba số liên tiếp: chữ số hàng đơn vị tăng dần, chỗ nào hàng chục đổi kí hiệu thì đó là lúc qua 9 sang 0. Từ đó tìm được ba số là ' + n + ', ' + (n + 1) + ', ' + (n + 2) + '. Số tiếp theo là ' + (n + 3) + ', viết là ' + dap + '.';
      return cauChu(R, { vi: vi, en: en, gt: gt }, dap, khac);
    }
    var MAU = [['XYX', 'YZ'], ['XXY', 'YZ'], ['XYY', 'ZY'], ['YXY', 'ZX'], ['XYZ', 'ZY']], DK = [['Y + Z = Y', function (x, y, z) { return y + z === y; }], ['tổng các chữ số của số ', null], ['Z = Y + 1', function (x, y, z) { return z === y + 1; }], ['X = Y + Z', function (x, y, z) { return x === y + z; }], ['X + Y = Z + 9', function (x, y, z) { return x + y === z + 9; }]];
    var mu = R.chon(MAU), dk = R.chon([0, 1, 2, 3, 4]), x, y, z, nghiem = [];
    function soMau(p, v) { return +p.split('').map(function (c) { return v[c]; }).join(''); }
    for (x = 0; x <= 9; x++) for (y = 0; y <= 9; y++) for (z = 0; z <= 9; z++) {
      if (x === y || y === z || x === z) continue; var v = { X: x, Y: y, Z: z };
      if (!v[mu[0][0]] || !v[mu[1][0]]) continue;
      if (tongCS(soMau(mu[0], v)) !== soMau(mu[1], v)) continue;
      if (dk === 1 ? tongCS(soMau(mu[1], v)) !== v[mu[1][0]] : !DK[dk][1](x, y, z)) continue;
      nghiem.push(v);
    }
    if (nghiem.length !== 1) return null;
    var v0 = nghiem[0], h = R.chon(['X', 'Y', 'Z']), kh3 = R.tron(['○', '□', '△']), doi = function (s) { return s.replace(/X/g, kh3[0]).replace(/Y/g, kh3[1]).replace(/Z/g, kh3[2]); };
    var dk2 = dk === 1 ? 'Tổng các chữ số của số ' + doi(mu[1]) + ' bằng ' + doi(mu[1][0]) : doi(DK[dk][0]);
    vi = 'Các kí hiệu ○, □, △ là ba chữ số khác nhau. Tổng các chữ số của số có ba chữ số ' + doi(mu[0]) + ' bằng số có hai chữ số ' + doi(mu[1]) + '. Ngoài ra ' + dk2 + '. Kí hiệu ' + doi(h) + ' là chữ số nào?';
    en = 'The symbols ○, □, △ are three different digits. The sum of the digits of the three-digit number ' + doi(mu[0]) + ' equals the two-digit number ' + doi(mu[1]) + '. Also, ' + (dk === 1 ? 'the digits of ' + doi(mu[1]) + ' add up to ' + doi(mu[1][0]) : doi(DK[dk][0])) + '. Which digit is ' + doi(h) + '?';
    gt = 'Tổng ba chữ số không quá 27 nên số hai chữ số ' + doi(mu[1]) + ' nhỏ hơn 28; điều đó giới hạn chữ số hàng chục. Kết hợp điều kiện thứ hai và thử các khả năng còn lại, chỉ có ' + doi('X') + ' = ' + v0.X + ', ' + doi('Y') + ' = ' + v0.Y + ', ' + doi('Z') + ' = ' + v0.Z + ' thoả mãn (' + soMau(mu[0], v0) + ': ' + String(soMau(mu[0], v0)).split('').join(' + ') + ' = ' + soMau(mu[1], v0) + ').';
    var kq = v0[h];
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [v0.X, v0.Y, v0.Z, (kq + 5) % 10, 9 - kq]);
  });

  them('Chữ số bị che', function (R) {
    function soChe(sao) { var d = chuSo(R.n(100, 999)).map(String), cho = R.tron([0, 1, 2]).slice(0, sao); cho.forEach(function (i) { d[i] = '★'; }); return d.join(''); }
    function khoang(s) { var lo = 0, hi = 0; s.split('').forEach(function (c, i) { if (c === '★') { lo += i === 0 ? 1 : 0; hi += 9; } else { lo += +c; hi += +c; } }); return [lo, hi]; }
    function coTong(s, S) { var cho = []; s.split('').forEach(function (c, i) { if (c === '★') cho.push(i); }); var ds = []; for (var t = 0; t < Math.pow(10, cho.length); t++) { var d = s.split(''), tt = t; cho.forEach(function (i) { d[i] = String(tt % 10); tt = Math.floor(tt / 10); }); if (d[0] !== '0') ds.push(+d.join('')); } return ds; }
    function taoThe(sinh, co) { var dung = null, sai = [], k = 0; while (k++ < 600 && (!dung || sai.length < 4)) { var t = sinh(); if (co(t)) { if (!dung) dung = t; } else if (sai.length < 4) sai.push(t); } return dung && sai.length === 4 ? [dung].concat(sai) : null; }
    var the = [], dungI = -1, vi, en, gt, S;
    if (!R.cao) {
      var gap = function (t) { var a = khoang(t[0]), b = khoang(t[1]); return a[0] <= b[1] && b[0] <= a[1]; };
      the = taoThe(function () { return [soChe(1), soChe(1)]; }, gap); if (!the) return null; dungI = 0;
      if (dungI < 0) return null;
      vi = 'Trên mỗi tấm thẻ có hai số có ba chữ số, một số chữ số bị mực che (★). Chỉ trên một tấm thẻ, tổng các chữ số của hai số có thể bằng nhau. Đó là tấm thẻ nào?';
      en = 'Each card shows two three-digit numbers; some digits are covered by ink (★). On only one card can the digit sums of the two numbers be equal. Which card is it?';
      var a1 = khoang(the[dungI][0]), b1 = khoang(the[dungI][1]);
      gt = 'Với mỗi số, chữ số bị che có thể từ 0 đến 9 (chữ số đầu từ 1 đến 9), nên tổng các chữ số nằm trong một khoảng. Hai số có thể có tổng chữ số bằng nhau khi hai khoảng giao nhau. Thẻ ' + the[dungI].join(' và ') + ': tổng chữ số từ ' + a1[0] + ' đến ' + a1[1] + ' và từ ' + b1[0] + ' đến ' + b1[1] + ', có phần chung. Các thẻ khác thì một số luôn có tổng chữ số lớn hơn số kia.';
    } else {
      S = R.chon([800, 900, 1000, 1100, 1200]);
      the = taoThe(function () { return [soChe(R.n(1, 2)), soChe(1)]; }, function (t) { var B = {}; coTong(t[1]).forEach(function (v) { B[v] = 1; }); return coTong(t[0]).some(function (v) { return B[S - v]; }); }); if (!the) return null; dungI = 0;
      if (dungI < 0) return null;
      vi = 'Trên mỗi tấm thẻ có hai số có ba chữ số, một số chữ số bị mực che (★). Chỉ trên một tấm thẻ, tổng của hai số có thể bằng ' + S + '. Đó là tấm thẻ nào?';
      en = 'Each card shows two three-digit numbers; some digits are covered by ink (★). On only one card can the sum of the two numbers be ' + S + '. Which card is it?';
      gt = 'Xét chữ số hàng đơn vị trước: tổng hai chữ số hàng đơn vị phải tận cùng bằng 0, rồi đến hàng chục (nhớ 1 nếu có), rồi hàng trăm. Chỉ thẻ ' + the[dungI].join(' và ') + ' điền được các chữ số bị che để tổng bằng ' + S + '; các thẻ khác luôn bị lệch ở một hàng nào đó.';
    }
    var nh = the.map(function (t) { return t.join(' và '); });
    if (nh.some(function (s, i) { return nh.indexOf(s) !== i; })) return null;
    return cauChu(R, { vi: vi, en: en, gt: gt }, nh[dungI], nh.filter(function (s, i) { return i !== dungI; }));
  });

  them('Vòng quay may mắn', function (R) {
    var lan = 0, ds, p;
    while (lan++ < 300) {
      ds = []; for (var i = 0; i < 5; i++) { var n = R.n(3, 12); ds.push([R.n(1, n - 1), n]); }
      p = ds.map(function (v) { return v[0] / v[1]; });
      var s = p.slice().sort(function (a, b) { return b - a; });
      if (s.every(function (v, j) { return j === 0 || Math.abs(v - s[j - 1]) > 1e-9; }) && ds.filter(function (v) { return v[1] === ds[0][1]; }).length < 3) break;
    }
    var thu = R.cao ? 1 : 0, sx_ = p.map(function (v, i) { return i; }).sort(function (a, b) { return p[b] - p[a]; }), kq = sx_[R.cao ? R.chon([1, 3]) : R.chon([0, 4])];
    var hoiLon = R.cao ? kq === sx_[1] : kq === sx_[0];
    var than = '';
    ds.forEach(function (v, i) {
      var cx = 40 + i * 76, cy = 44, r = 30, t = '';
      for (var k = 0; k < v[1]; k++) { var g1 = -Math.PI / 2 + 2 * Math.PI * k / v[1], g2 = g1 + 2 * Math.PI / v[1]; t += '<path d="M' + cx + ' ' + cy + 'L' + (cx + r * Math.cos(g1)).toFixed(2) + ' ' + (cy + r * Math.sin(g1)).toFixed(2) + 'A' + r + ' ' + r + ' 0 0 1 ' + (cx + r * Math.cos(g2)).toFixed(2) + ' ' + (cy + r * Math.sin(g2)).toFixed(2) + 'Z" fill="' + (k < v[0] ? '#f59f00' : '#ffffff') + '" stroke="' + NET + '" stroke-width="1.300"/>'; }
      than += '<g data-banh="' + (i + 1) + '">' + t + '</g>' + chu(cx, 92, String(i + 1), 14);
    });
    var vi = 'Năm vòng quay may mắn, mỗi vòng được chia thành các phần bằng nhau. Kim chỉ dừng ở phần tô màu thì trúng thưởng. ' + (R.cao ? (hoiLon ? 'Vòng nào có khả năng trúng thưởng lớn thứ hai?' : 'Vòng nào có khả năng trúng thưởng nhỏ thứ hai?') : (hoiLon ? 'Vòng nào có khả năng trúng thưởng cao nhất?' : 'Vòng nào có khả năng trúng thưởng thấp nhất?'));
    var en = 'Five wheels of fortune are each divided into equal parts. You win if the wheel stops on a shaded part. ' + (R.cao ? (hoiLon ? 'Which wheel has the second best chance of winning?' : 'Which wheel has the second worst chance of winning?') : (hoiLon ? 'Which wheel gives the best chance of winning?' : 'Which wheel gives the worst chance of winning?'));
    var gt = 'Khả năng trúng là phân số (số phần tô)/(số phần): ' + ds.map(function (v, i) { return 'vòng ' + (i + 1) + ': ' + v[0] + '/' + v[1]; }).join(', ') + '. So sánh các phân số (quy đồng hoặc đổi ra số thập phân), vòng cần tìm là vòng ' + (kq + 1) + '.';
    return { vi: vi, en: en, gt: gt, hinh: svg(380, 100, than, 'Năm vòng quay chia phần bằng nhau, có phần tô màu'), opts: ['Vòng 1', 'Vòng 2', 'Vòng 3', 'Vòng 4', 'Vòng 5'], dung: kq };
  });

  /* ===== Toán có lời văn ===== */
  them('Bài toán chuyển động', function (R) {
    var vi, en, gt, kq, sai;
    if (!R.cao) {
      var lan = 0, D, a, b, c, d;
      while (lan++ < 300) {
        D = R.chon([6, 8, 10, 12, 15, 20, 24, 30]); b = R.n(2, 6); a = R.n(1, b - 1); d = R.n(3, 8); c = R.n(1, d - 1);
        if (c / d >= a / b) continue; var con = D * (1 - (c * b) / (d * a)); if (Math.abs(con - Math.round(con)) < 1e-9 && con > 0) { kq = Math.round(con); break; }
      }
      if (kq === undefined) return null;
      vi = 'Ba chú rùa thi chạy ' + D + ' km, mỗi chú đi với vận tốc không đổi. Khi chú thứ nhất về đích, chú thứ hai đi được ' + a + '/' + b + ' quãng đường, chú thứ ba đi được ' + c + '/' + d + ' quãng đường. Khi chú thứ hai về đích, chú thứ ba còn cách đích bao nhiêu ki-lô-mét?';
      en = 'Three turtles run a ' + D + ' km race, each at a constant speed. When the first finishes, the second has covered ' + a + '/' + b + ' and the third ' + c + '/' + d + ' of the distance. How far from the finish is the third turtle when the second one finishes?';
      gt = 'Trong cùng thời gian, quãng đường tỉ lệ với vận tốc. Chú thứ ba đi được ' + c + '/' + d + ' : ' + a + '/' + b + ' = ' + (c * b) + '/' + (d * a) + ' quãng đường của chú thứ hai. Khi chú thứ hai đi hết ' + D + ' km, chú thứ ba đi được ' + D + ' × ' + (c * b) + '/' + (d * a) + ' = ' + (D - kq) + ' km, còn cách đích ' + kq + ' km.';
      sai = [Math.round(D * (1 - c / d)), Math.round(D * (a / b - c / d)), D - kq, Math.round(D * (1 - a / b))];
    } else {
      var v = R.chon([4, 5, 6]), w = v * R.chon([2, 3]), t = R.chon([1, 2]), di = R.n(0, 1);
      kq = di ? t * 60 * (w + v) / w : t * 60 * (w - v) / w;
      if (kq !== Math.floor(kq)) return null;
      vi = 'Nhà vua cùng đoàn tuỳ tùng đi từ lâu đài ' + (di ? 'tới cung điện mùa hè' : 'về phía một ngọn hải đăng ở rất xa') + ' với vận tốc ' + v + ' km/giờ. Trên đường đi, vua sai một người đưa tin ' + (di ? 'quay về lâu đài' : 'đi trước tới ngọn hải đăng') + '; ' + t + ' giờ sau, vua sai thêm người thứ hai cũng ' + (di ? 'quay về lâu đài' : 'đi tới ngọn hải đăng') + '. Người đưa tin đi với vận tốc ' + w + ' km/giờ. Hai người đưa tin tới nơi cách nhau bao nhiêu phút?';
      en = 'The king and his party travel from the castle ' + (di ? 'to the summer palace' : 'towards a distant lighthouse') + ' at ' + v + ' km/h. On the way he sends a messenger ' + (di ? 'back to the castle' : 'ahead to the lighthouse') + '; ' + t + ' hour(s) later he sends a second one. Messengers travel at ' + w + ' km/h. How many minutes apart do they arrive?';
      gt = di ? 'Trong ' + t + ' giờ đoàn vua đi thêm ' + v * t + ' km, nên người thứ hai xuất phát muộn hơn ' + t * 60 + ' phút và phải đi xa hơn ' + v * t + ' km, mất thêm ' + v * t + ' : ' + w + ' giờ = ' + (v * t * 60 / w) + ' phút. Hai người tới cách nhau ' + (t * 60) + ' + ' + (v * t * 60 / w) + ' = ' + kq + ' phút.'
        : 'Trong ' + t + ' giờ đoàn vua đi thêm ' + v * t + ' km về phía hải đăng, nên người thứ hai xuất phát muộn ' + t * 60 + ' phút nhưng đi ngắn hơn ' + v * t + ' km, đỡ được ' + (v * t * 60 / w) + ' phút. Hai người tới cách nhau ' + t * 60 + ' − ' + (v * t * 60 / w) + ' = ' + kq + ' phút.';
      sai = [t * 60, t * 120, di ? t * 60 * (w - v) / w : t * 60 * (w + v) / w, t * 60 * v / w];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them('Cân hai đĩa với quả cân', function (R) {
    var bo = R.chon([[1, 2, 5, 10, 20, 50, 100, 200], [1, 3, 9, 27, 81], [2, 5, 10, 20, 50, 100, 200, 500], [1, 2, 4, 8, 16, 32, 64], [5, 10, 25, 50, 100, 250]]), P, lan = 0, mot, hai;
    function toiThieu(P, haiBen) { var tot = Infinity, n = bo.length, tt = Math.pow(haiBen ? 3 : 2, n); for (var m = 0; m < tt; m++) { var x = m, s = 0, dem = 0; for (var i = 0; i < n; i++) { var c = x % (haiBen ? 3 : 2); x = Math.floor(x / (haiBen ? 3 : 2)); if (c === 1) { s += bo[i]; dem++; } else if (c === 2) { s -= bo[i]; dem++; } } if (s === P && dem < tot) tot = dem; } return tot; }
    while (lan++ < 200) { P = R.n(7, Math.min(bo.reduce(function (s, v) { return s + v; }, 0) - 1, 480)); mot = toiThieu(P, false); hai = toiThieu(P, true); if (R.cao ? (hai < mot && hai >= 2) : (mot < Infinity && mot >= 2)) break; }
    var kq = R.cao ? hai : mot; if (!(kq < Infinity)) return null;
    var vi = 'Bạn Phong có một gói hàng nặng ' + P + ' g và bộ quả cân ' + bo.map(function (v) { return v + ' g'; }).join(', ') + ' (mỗi loại một quả). Phong đặt gói hàng lên đĩa phải của chiếc cân hai đĩa. ' + (R.cao ? 'Phong được đặt quả cân lên cả hai đĩa.' : 'Phong chỉ đặt quả cân lên đĩa trái.') + ' Cần ít nhất bao nhiêu quả cân để cân thăng bằng?';
    var en = 'Phong has a ' + P + ' g parcel and weights of ' + bo.map(function (v) { return v + ' g'; }).join(', ') + ' (one of each). He puts the parcel on the right pan. ' + (R.cao ? 'He may put weights on both pans.' : 'He may put weights on the left pan only.') + ' What is the smallest number of weights needed to balance the scale?';
    var gt = R.cao ? 'Quả cân đặt cùng đĩa với gói hàng được tính là trừ đi. Thử các cách dùng ít quả cân trước: với ' + (kq - 1) + ' quả không có cách nào, với ' + kq + ' quả thì được (cộng các quả bên trái, trừ các quả bên phải, ra đúng ' + P + ' g).' : 'Muốn ít quả cân thì ưu tiên quả nặng nhất không vượt quá phần còn thiếu, rồi kiểm tra không có cách nào ít quả hơn. Cần ' + kq + ' quả.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [mot === Infinity ? kq + 1 : mot, kq + 1, kq + 2, Math.max(1, kq - 1)]);
  });

  them('Bài toán về tuổi', function (R) {
    var t = R.ten(2), vi, en, gt, kq, sai;
    if (!R.cao) {
      var con = R.n(4, 12), k = R.chon([2, 3, 4]), n = R.n(2, 10), bo = k * (con + n) - n;
      if (bo - con < 20 || bo > 60) return null;
      vi = 'Năm nay tổng số tuổi của bố và ' + t[0] + ' là ' + (bo + con) + ' tuổi. Sau ' + n + ' năm nữa, tuổi bố gấp ' + k + ' lần tuổi ' + t[0] + '. Năm nay ' + t[0] + ' bao nhiêu tuổi?';
      en = 'This year the ages of Dad and ' + t[0] + ' add up to ' + (bo + con) + '. In ' + n + ' years Dad will be ' + k + ' times as old as ' + t[0] + '. How old is ' + t[0] + ' now?';
      gt = 'Sau ' + n + ' năm, tổng tuổi hai bố con là ' + (bo + con) + ' + 2 × ' + n + ' = ' + (bo + con + 2 * n) + '. Lúc đó tuổi ' + t[0] + ' là ' + (bo + con + 2 * n) + ' : (' + k + ' + 1) = ' + (con + n) + ', nên năm nay ' + t[0] + ' ' + con + ' tuổi.';
      kq = con; sai = [con + n, Math.round((bo + con) / (k + 1)), bo - con, con + 1];
    } else {
      var d = R.n(4, 12), b = R.n(d + 3, 30), a = b + d, x = b - d, y = a + d;
      vi = 'Khi ' + t[0] + ' bằng tuổi ' + t[1] + ' hiện nay thì ' + t[1] + ' mới ' + x + ' tuổi. Khi ' + t[1] + ' bằng tuổi ' + t[0] + ' hiện nay thì ' + t[0] + ' sẽ ' + y + ' tuổi. Hiện nay ' + t[0] + ' bao nhiêu tuổi?';
      en = 'When ' + t[0] + ' was as old as ' + t[1] + ' is now, ' + t[1] + ' was ' + x + '. When ' + t[1] + ' is as old as ' + t[0] + ' is now, ' + t[0] + ' will be ' + y + '. How old is ' + t[0] + ' now?';
      gt = 'Gọi hiệu số tuổi là h (không đổi). Từ ' + x + ' tuổi của ' + t[1] + ' đến ' + y + ' tuổi của ' + t[0] + ' gồm ba bước, mỗi bước bằng h: ' + x + ' → tuổi ' + t[1] + ' hiện nay → tuổi ' + t[0] + ' hiện nay → ' + y + '. Vậy h = (' + y + ' − ' + x + ') : 3 = ' + d + ', tuổi ' + t[0] + ' hiện nay là ' + y + ' − ' + d + ' = ' + a + '.';
      kq = a; sai = [b, Math.round((x + y) / 2), y - 2 * d, a + d];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them('Chia đều với ít lần chuyển nhất', function (R) {
    var vi, en, gt, kq, sai, i;
    if (!R.cao) {
      var tb = R.n(8, 20), d1 = R.n(1, 7), d2 = R.n(1, 7), ds = R.tron([tb + d1 + d2, tb - d1, tb - d2]), ten = ['trên', 'giữa', 'dưới'];
      if (d1 === d2) return null;
      var lon = ds.indexOf(tb + d1 + d2), nhanI = R.chon([0, 1, 2].filter(function (k) { return k !== lon; }));
      kq = tb - ds[nhanI];
      vi = 'Giá sách có ba ngăn: ngăn trên có ' + ds[0] + ' quyển, ngăn giữa có ' + ds[1] + ' quyển, ngăn dưới có ' + ds[2] + ' quyển. Mai muốn các ngăn có số sách bằng nhau và chuyển ít sách nhất. Mai cần chuyển bao nhiêu quyển từ ngăn ' + ten[lon] + ' sang ngăn ' + ten[nhanI] + '?';
      en = 'A bookshelf has ' + ds[0] + ' books on the top shelf, ' + ds[1] + ' on the middle shelf and ' + ds[2] + ' on the bottom shelf. Mai wants the same number on each shelf, moving as few books as possible. How many books should she move from the ' + ['top', 'middle', 'bottom'][lon] + ' shelf to the ' + ['top', 'middle', 'bottom'][nhanI] + ' shelf?';
      gt = 'Tổng ' + (3 * tb) + ' quyển nên mỗi ngăn cần ' + tb + ' quyển. Chỉ ngăn ' + ten[lon] + ' thừa sách; mỗi ngăn thiếu nhận đúng phần mình thiếu từ ngăn đó (chuyển qua lại thêm thì phải chuyển nhiều hơn). Ngăn ' + ten[nhanI] + ' thiếu ' + tb + ' − ' + ds[nhanI] + ' = ' + kq + ' quyển.';
      sai = [d1 + d2, Math.abs(ds[0] - ds[2]), Math.abs(d1 - d2), kq + 1];
    } else {
      var n = 4, tb2 = R.n(6, 15), a = [], lan = 0;
      while (lan++ < 100) { a = []; var s = 0; for (i = 0; i < n - 1; i++) { var v = tb2 + R.n(-6, 6); a.push(v); s += v; } a.push(n * tb2 - s); if (a[3] >= 0 && a.some(function (v) { return v !== tb2; })) break; }
      if (a[3] < 0) return null;
      var tich = 0, luy = 0, buoc = []; for (i = 0; i < n - 1; i++) { luy += a[i] - tb2; buoc.push(luy); tich += Math.abs(luy); }
      kq = tich; if (kq < 3) return null;
      vi = 'Bốn hộp bút xếp thành một hàng, lần lượt có ' + a.join(', ') + ' cây bút. Mỗi lần chỉ được chuyển một cây bút sang hộp ngay bên cạnh. Cần ít nhất bao nhiêu lần chuyển để bốn hộp có số bút bằng nhau?';
      en = 'Four pencil boxes stand in a row, holding ' + a.join(', ') + ' pencils. In each move one pencil may be moved to the neighbouring box. What is the smallest number of moves needed so that all boxes hold the same number?';
      gt = 'Mỗi hộp cần ' + tb2 + ' bút. Xét từng chỗ nối giữa hai hộp kề nhau: số bút phải đi qua chỗ nối đó bằng số bút thừa (hoặc thiếu) của tất cả các hộp bên trái nó: ' + buoc.map(Math.abs).join(', ') + '. Cộng lại: ' + kq + ' lần chuyển.';
      var thua = a.reduce(function (s2, v) { return s2 + Math.max(0, v - tb2); }, 0);
      sai = [thua, kq + 2, Math.max(1, kq - 2), thua * 2];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them('Nhân chia trong tình huống', function (R) {
    var vi, en, gt, kq, sai, k = R.cao ? 3 : R.n(0, 2);
    if (k === 0) {
      var t = R.n(4, 9), v = R.n(3, 9), M = 3 * t + 4 * v;
      vi = 'Khang có ' + M + ' que diêm. Bạn xếp một hình tam giác đều và một hình vuông, dùng hết số que. Mỗi cạnh tam giác gồm ' + t + ' que. Mỗi cạnh hình vuông gồm bao nhiêu que?';
      en = 'Khang has ' + M + ' matchsticks. He makes an equilateral triangle and a square, using all of them. Each side of the triangle has ' + t + ' matchsticks. How many matchsticks are in each side of the square?';
      gt = 'Tam giác dùng 3 × ' + t + ' = ' + 3 * t + ' que, còn ' + (M - 3 * t) + ' que cho 4 cạnh hình vuông: ' + (M - 3 * t) + ' : 4 = ' + v + ' que.';
      kq = v; sai = [Math.floor((M - t) / 4), Math.floor(M / 4) - t, t, v + 1];
    } else if (k === 1) {
      var n1 = R.n(3, 8), n2 = R.n(2, 8), cach = R.chon([2, 3]), D = cach * R.n(3, 7);
      kq = n1 * D + n2 * D / cach;
      vi = 'Trang trại có ' + (n1 + n2) + ' con vịt. ' + n1 + ' con mỗi ngày đẻ một quả trứng, ' + n2 + ' con còn lại cứ ' + cach + ' ngày đẻ một quả. Trong ' + D + ' ngày, đàn vịt đẻ được bao nhiêu quả trứng?';
      en = 'A farm has ' + (n1 + n2) + ' ducks. ' + n1 + ' of them lay an egg every day, the other ' + n2 + ' lay an egg every ' + cach + ' days. How many eggs do they lay in ' + D + ' days?';
      gt = n1 + ' con đẻ ' + n1 + ' × ' + D + ' = ' + n1 * D + ' quả; ' + n2 + ' con còn lại mỗi con đẻ ' + D / cach + ' quả, được ' + n2 * D / cach + ' quả. Tổng: ' + kq + ' quả.';
      sai = [(n1 + n2) * D, n1 * D, n1 * D + n2 * D * cach, n1 * D + n2];
    } else if (k === 2) {
      var chan = R.chon([4, 6, 8, 10]), doi = R.n(10, 30), can = R.n(Math.ceil(doi * 2 / chan) + 2, 60);
      kq = can * chan - doi * 2;
      vi = 'Một con sâu có ' + can * chan + ' chân, mỗi chân cần một chiếc giày. Sâu đang có ' + doi + ' đôi giày. Sâu cần mua thêm bao nhiêu chiếc giày?';
      en = 'A caterpillar has ' + can * chan + ' feet and needs one shoe for each foot. It has ' + doi + ' pairs of shoes. How many more shoes does it need to buy?';
      gt = doi + ' đôi giày là ' + doi * 2 + ' chiếc. Cần thêm ' + can * chan + ' − ' + doi * 2 + ' = ' + kq + ' chiếc.';
      sai = [can * chan - doi, doi * 2, can * chan / 2 - doi, kq + 2];
    } else {
      var lan = 0, kk, c1, j1, c2, j2, ds;
      while (lan++ < 300) {
        kk = R.n(5, 16); c1 = R.n(2, 4); c2 = R.n(c1 + 3, 9); j1 = (c1 - 1) * kk + R.n(1, kk); j2 = (c2 - 1) * kk + R.n(1, kk);
        ds = []; for (var x = 1; x <= 60; x++) if (Math.ceil(j1 / x) === c1 && Math.ceil(j2 / x) === c2) ds.push(x);
        if (ds.length === 1) break;
      }
      if (ds.length !== 1) return null;
      kq = kk;
      vi = 'Một đoàn tàu có 12 toa, mỗi toa có số khoang như nhau, các khoang được đánh số liên tiếp từ đầu tàu. Minh ngồi ở toa thứ ' + c1 + ', khoang thứ ' + j1 + ' tính từ đầu tàu. Hà ngồi ở toa thứ ' + c2 + ', khoang thứ ' + j2 + ' tính từ đầu tàu. Mỗi toa có bao nhiêu khoang?';
      en = 'A train has 12 coaches, each with the same number of compartments, numbered consecutively from the engine. Minh sits in coach ' + c1 + ', in the ' + thuTuEn(j1) + ' compartment from the engine. Ha sits in coach ' + c2 + ', in the ' + thuTuEn(j2) + ' compartment. How many compartments does each coach have?';
      gt = 'Gọi số khoang mỗi toa là k. Khoang ' + j1 + ' ở toa ' + c1 + ' nên ' + (c1 - 1) + ' × k < ' + j1 + ' ≤ ' + c1 + ' × k; khoang ' + j2 + ' ở toa ' + c2 + ' nên ' + (c2 - 1) + ' × k < ' + j2 + ' ≤ ' + c2 + ' × k. Thử các giá trị của k, chỉ có k = ' + kq + ' thoả cả hai.';
      sai = [Math.floor(j2 / c2), Math.ceil(j1 / c1), Math.floor((j2 - j1) / (c2 - c1)), kq + 1, kq - 1];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });
  function thuTuEn(n) { return n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'); }

  them('Hai bạn với hai quy luật', function (R) {
    var t = R.ten(2), r = R.chon([2, 3]), d = R.chon([1, 2, 3]), ngay = R.cao ? 4 : 3, lan = 0, x, y;
    var hs = 0, p = 1; for (var i = 0; i < ngay; i++) { hs += p; p *= r; }
    var cong = d * ngay * (ngay - 1) / 2;
    while (lan++ < 200) { x = R.n(1, 8); var S = x * hs; if ((S - cong) % ngay === 0 && (S - cong) / ngay >= 1) { y = (S - cong) / ngay; break; } }
    if (y === undefined) return null;
    var T = 2 * x * hs, kq = x + y;
    var vi = 'Hai chú mèo ' + t[0] + ' và ' + t[1] + ' cùng bắt chuột trong ' + ngay + ' ngày, tổng cộng được ' + T + ' con. Mỗi ngày, ' + t[0] + ' bắt được gấp ' + r + ' lần ngày hôm trước, còn ' + t[1] + ' bắt nhiều hơn ngày hôm trước ' + d + ' con. Sau ' + ngay + ' ngày, hai chú bắt được số chuột bằng nhau. Ngày đầu tiên cả hai chú bắt được bao nhiêu con?';
    var en = 'Two cats, ' + t[0] + ' and ' + t[1] + ', caught ' + T + ' mice together in ' + ngay + ' days. Each day ' + t[0] + ' caught ' + r + ' times as many as the day before, and ' + t[1] + ' caught ' + d + ' more than the day before. Both caught the same number in total. How many did they catch together on the first day?';
    var gt = 'Mỗi chú bắt ' + T / 2 + ' con. Ngày đầu ' + t[0] + ' bắt a con thì tổng là a × (' + (function () { var s = [], q = 1; for (var j = 0; j < ngay; j++) { s.push(q); q *= r; } return s.join(' + '); })() + ') = ' + hs + ' × a = ' + T / 2 + ', nên a = ' + x + '. Ngày đầu ' + t[1] + ' bắt b con thì ' + ngay + ' × b + ' + cong + ' = ' + T / 2 + ', nên b = ' + y + '. Ngày đầu cả hai bắt ' + x + ' + ' + y + ' = ' + kq + ' con.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [x, y, Math.round(T / (2 * ngay)), kq + d]);
  });

  /* ===== Suy luận lô-gic ===== */
  them('Chồng khối và lật chồng', function (R) {
    var vi, en, gt;
    if (!R.cao) {
      var N = R.n(10, 30) * 2, moi = [], i;
      for (i = N; i >= 1; i -= 2) { moi.push(i - 1); moi.push(i); } // tháp mới từ dưới lên
      var ke = {}; for (i = 0; i + 1 < moi.length; i++) { ke[moi[i] + '-' + moi[i + 1]] = 1; ke[moi[i + 1] + '-' + moi[i]] = 1; }
      var j = R.n(2, moi.length - 3), dung = [moi[j], moi[j + 1]].sort(function (a, b) { return b - a; }).join(' và ');
      var khac = namKhac(R, dung, [], function () { var a = R.n(1, N), b = R.chon([a + 1, a - 1, a + 2, a - 2, a + 3, a - 3, a + 4]); if (b < 1 || b > N || ke[a + '-' + b]) return dung; return Math.max(a, b) + ' và ' + Math.min(a, b); });
      if (!khac) return null;
      vi = 'Một tháp gồm ' + N + ' viên gạch ghi số từ 1 đến ' + N + ' theo thứ tự từ dưới lên trên. Bảo xây tháp mới: mỗi lần lấy hai viên trên cùng của tháp cũ, giữ nguyên thứ tự của chúng, đặt lên trên cùng tháp mới. Cứ thế cho đến hết. Trong tháp mới, hai viên nào nằm chồng ngay lên nhau?';
      en = 'A tower of ' + N + ' bricks is numbered 1 to ' + N + ' from bottom to top. Bao builds a new tower: each time he takes the two top bricks of the old tower and, without changing their order, puts them on top of the new tower. Which two bricks lie directly on top of each other in the new tower?';
      gt = 'Lần đầu lấy ' + (N - 1) + ' và ' + N + ' (' + N + ' ở trên), đặt xuống: tháp mới từ dưới lên là ' + (N - 1) + ', ' + N + '. Lần sau đặt ' + (N - 3) + ', ' + (N - 2) + ' lên trên… Tháp mới từ dưới lên: ' + moi.slice(0, 8).join(', ') + ', … Hai viên ' + dung + ' nằm kề nhau.';
      return cauChu(R, { vi: vi, en: en, gt: gt }, dung, khac);
    }
    var k = R.n(4, 5), dau = R.tron(day(1, k)), tat = {}, hang = [dau.join('')], d = {}; d[dau.join('')] = 0;
    while (hang.length) { var s = hang.shift(); for (var t = 2; t <= k; t++) { var ns = s.slice(0, t).split('').reverse().join('') + s.slice(t); if (d[ns] === undefined) { d[ns] = d[s] + 1; hang.push(ns); } } }
    var dich = day(1, k).join(''), kq = d[dich];
    if (kq < 2) return null;
    vi = 'Một chồng ' + k + ' khối gỗ có kích cỡ khác nhau, ghi số theo kích cỡ (1 là nhỏ nhất). Từ trên xuống dưới, chồng khối là: ' + dau.join(', ') + '. Mỗi lượt, Gô được nhấc một số khối trên cùng (một hay nhiều khối), lật ngược cả phần đó rồi đặt lại đúng chỗ cũ. Cần ít nhất bao nhiêu lượt để các khối xếp theo cỡ, khối nhỏ nhất ở trên cùng, khối lớn nhất ở dưới cùng?';
    en = 'A stack of ' + k + ' blocks of different sizes is numbered by size (1 is the smallest). From top to bottom the stack is: ' + dau.join(', ') + '. In each move Go lifts some blocks from the top, turns that part upside down and puts it back. What is the smallest number of moves to order the blocks with the smallest on top and the largest at the bottom?';
    gt = 'Mỗi lượt lật phần trên cùng. Thường làm từ khối lớn nhất: đưa nó lên trên cùng rồi lật xuống đúng chỗ, nhưng có thể bớt lượt nếu khối đã nằm sẵn đúng chỗ hoặc lật một lần đặt được hai khối. Thử các cách ngắn nhất, cần ít nhất ' + kq + ' lượt.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq + 1, kq - 1, kq + 2, 2 * k - 3]);
  });

  them('Cuộc đua nhảy theo ô', function (R) {
    var N = R.n(13, 20), DV = [['Hải li', 'beaver', 1], ['Thỏ', 'rabbit', 2], ['Kangaroo', 'kangaroo', 3]], lan = 0, o, buoc;
    function chay(b) { var p = 0, n = 0, toi = {}; while (p < N) { p += b; n++; if (p < N && o[p]) p += o[p]; if (p < 0) p = 0; if (n > 40) return 99; } return n; }
    while (lan++ < 300) {
      o = {}; var so = R.cao ? R.n(4, 5) : R.n(2, 3);
      for (var i = 0; i < so; i++) { var c = R.n(2, N - 2); if (!o[c]) o[c] = R.cao ? R.chon([-3, -2, -1, 1, 2]) : R.chon([-2, -1, -3]); }
      buoc = DV.map(function (d) { return chay(d[2]); });
      if (buoc.some(function (b) { return b >= 99; })) continue;
      var mn = Math.min.apply(null, buoc), ai = [0, 1, 2].filter(function (j) { return buoc[j] === mn; });
      if (ai.length < 3 && (ai.join() !== '2' || R.n(0, 2) === 0)) break;
    }
    var mn2 = Math.min.apply(null, buoc), thang = [0, 1, 2].filter(function (j) { return buoc[j] === mn2; });
    var tenThang = function (ds) { return ds.map(function (j) { return DV[j][0]; }).join(' và '); };
    var dung = tenThang(thang), pa = ['Hải li', 'Thỏ', 'Kangaroo', 'Thỏ và Kangaroo', 'Hải li và Kangaroo', 'Hải li và Thỏ'].filter(function (x) { return x !== dung; });
    var khac = R.tron(pa).slice(0, 4);
    var ds = Object.keys(o).map(Number).sort(function (a, b) { return a - b; });
    var mo = ds.map(function (c) { return 'ô ' + c + ': ' + (o[c] < 0 ? 'lùi ' + (-o[c]) : 'tiến ' + o[c]) + ' ô'; }).join('; ');
    var than = '', w = 340 / (N + 1);
    for (var x = 0; x <= N; x++) than += '<rect x="' + (8 + x * w).toFixed(1) + '" y="10" width="' + w.toFixed(1) + '" height="30" fill="' + (x === N ? '#b2f2bb' : o[x] ? (o[x] < 0 ? '#ffc9c9' : '#d0ebff') : '#ffffff') + '" stroke="' + NET + '" stroke-width="1.200"/>' + chu(8 + x * w + w / 2, 30, x === 0 ? 'XP' : x === N ? 'Đích' : o[x] ? (o[x] < 0 ? '−' + (-o[x]) : '+' + o[x]) : String(x), x === 0 || x === N ? 8 : 10);
    var vi = 'Hải li, thỏ và kangaroo thi nhảy trên đường đua gồm các ô từ 0 (xuất phát) đến ô ' + N + ' (đích). Mỗi lần nhảy, hải li tiến 1 ô, thỏ tiến 2 ô, kangaroo tiến 3 ô. Nếu dừng ở ô đặc biệt thì phải làm theo ô đó (chỉ một lần, không tính là một lần nhảy): ' + mo + '. Tới hoặc vượt qua ô ' + N + ' là về đích. Ai về đích với ít lần nhảy nhất?';
    var en = 'A beaver, a rabbit and a kangaroo race on cells 0 (start) to ' + N + ' (finish). With each jump the beaver moves 1 cell, the rabbit 2, the kangaroo 3. Landing on a special cell, they must follow it once (not counted as a jump): ' + mo.replace(/ô (\d+)/g, 'cell $1').replace(/lùi (\d+) ô/g, 'back $1').replace(/tiến (\d+) ô/g, 'forward $1') + '. Reaching or passing cell ' + N + ' finishes. Who finishes with the fewest jumps?';
    var gt = 'Đi theo từng con: ' + DV.map(function (d, j) { return d[0].toLowerCase() + ' cần ' + buoc[j] + ' lần nhảy'; }).join(', ') + '. Ít nhất là ' + dung + '.';
    return cauChu(R, { vi: vi, en: en, gt: gt, hinh: svg(356, 50, than, 'Đường đua có các ô đặc biệt') }, dung, khac);
  });

  them('Bánh răng và ròng rọc', function (R) {
    var r = 22, lan = 0, tam, cha, i, j;
    var huong = [[1, 0], [0.5, 0.866], [0.5, -0.866], [0, 1], [0, -1], [-0.5, 0.866]];
    var k = R.cao ? R.n(6, 8) : R.n(4, 6);
    while (lan++ < 300) {
      tam = [[40, 95]]; cha = [-1]; var ok = true, nhanh = R.cao ? R.n(1, 3) : 0;
      for (i = 1; i < k && ok; i++) {
        var laNhanh = i >= k - nhanh, p = laNhanh ? R.n(0, k - nhanh - 1) : i - 1, h = laNhanh ? R.chon([[0, 1], [0, -1], [-0.5, 0.866], [-0.5, -0.866]]) : R.chon(huong.slice(0, 3)), c = [tam[p][0] + 2 * r * h[0], tam[p][1] + 2 * r * h[1]];
        if (c[1] < 28 || c[1] > 165 || c[0] > 360 || c[0] < 28) { ok = false; break; }
        for (j = 0; j < tam.length; j++) { var dd = Math.hypot(c[0] - tam[j][0], c[1] - tam[j][1]); if (j !== p && dd < 2 * r + 6) ok = false; }
        tam.push(c); cha.push(p);
      }
      if (ok) break;
    }
    if (tam.length < k) return null;
    var chieu = [1]; for (i = 1; i < k; i++) chieu.push(-chieu[cha[i]]); // 1: cùng chiều kim đồng hồ
    var than = '';
    for (i = 0; i < k; i++) {
      var t = '';
      for (j = 0; j < 10; j++) { var g = j * Math.PI / 5; t += '<path d="M' + (tam[i][0] + (r - 3) * Math.cos(g)).toFixed(1) + ' ' + (tam[i][1] + (r - 3) * Math.sin(g)).toFixed(1) + 'L' + (tam[i][0] + (r + 2) * Math.cos(g)).toFixed(1) + ' ' + (tam[i][1] + (r + 2) * Math.sin(g)).toFixed(1) + '" stroke="' + NET + '" stroke-width="3"/>'; }
      than += '<g data-bx="' + tam[i][0].toFixed(1) + '" data-by="' + tam[i][1].toFixed(1) + '">' + t + '<circle cx="' + tam[i][0].toFixed(1) + '" cy="' + tam[i][1].toFixed(1) + '" r="' + (r - 3) + '" ' + net(i === 0 ? '#ffd43b' : '#e9ecef', 1.500) + '/>' + chu(tam[i][0].toFixed(1), (tam[i][1] + 5).toFixed(1), String.fromCharCode(65 + i), 13) + '</g>';
    }
    than += '<path d="M' + (tam[0][0] - 12) + ' ' + (tam[0][1] - 30) + 'A30 30 0 0 1 ' + (tam[0][0] + 22) + ' ' + (tam[0][1] - 22) + '" fill="none" stroke="#e03131" stroke-width="2.500"/><path d="M' + (tam[0][0] + 22) + ' ' + (tam[0][1] - 22) + 'l-9 -1 5 -7z" fill="#e03131"/>';
    var vi, en, gt, kq, khac;
    if (!R.cao) {
      var hoi = k - 1;
      kq = chieu[hoi] === 1 ? 'Cùng chiều kim đồng hồ' : 'Ngược chiều kim đồng hồ';
      var dem = chieu.filter(function (v) { return v === 1; }).length;
      var cauHoi = R.n(0, 1);
      if (cauHoi) {
        vi = 'Các bánh răng ăn khớp với nhau như hình. Bánh răng A được quay theo chiều kim đồng hồ. Có bao nhiêu bánh răng (kể cả A) quay theo chiều kim đồng hồ?';
        en = 'The gearwheels mesh as shown. Wheel A is turned clockwise. How many wheels (including A) turn clockwise?';
        gt = 'Hai bánh răng ăn khớp nhau luôn quay ngược chiều nhau. Đi dọc theo dãy bánh răng từ A, chiều quay đổi liên tục: các bánh ' + day(0, k - 1).filter(function (x) { return chieu[x] === 1; }).map(function (x) { return String.fromCharCode(65 + x); }).join(', ') + ' quay theo chiều kim đồng hồ, tức ' + dem + ' bánh.';
        return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(380, 190, than, 'Các bánh răng ăn khớp, bánh A quay theo chiều kim đồng hồ') }, dem, [k - dem, k, dem + 1, Math.max(1, dem - 1)]);
      }
      vi = 'Các bánh răng ăn khớp với nhau như hình. Bánh răng A được quay theo chiều kim đồng hồ. Bánh răng ' + String.fromCharCode(65 + hoi) + ' quay theo chiều nào?';
      en = 'The gearwheels mesh as shown. Wheel A is turned clockwise. In which direction does wheel ' + String.fromCharCode(65 + hoi) + ' turn?';
      gt = 'Hai bánh răng ăn khớp luôn quay ngược chiều nhau. Từ A đến ' + String.fromCharCode(65 + hoi) + ' đi qua ' + hoi + ' lần ăn khớp, ' + (hoi % 2 ? 'số lẻ lần đổi chiều nên ngược chiều A' : 'số chẵn lần đổi chiều nên cùng chiều A') + '.';
      return { vi: vi, en: en, gt: gt, hinh: svg(380, 190, than, 'Các bánh răng ăn khớp, bánh A quay theo chiều kim đồng hồ'), opts: ['Cùng chiều kim đồng hồ', 'Ngược chiều kim đồng hồ', 'Đứng yên', 'Lúc theo chiều này, lúc theo chiều kia', 'Không xác định được'], dung: chieu[hoi] === 1 ? 0 : 1 };
    }
    // Nâng cao: 4 quả nặng treo bên trái hoặc bên phải bốn bánh răng, đúng 2 quả đi lên
    var ung = [], treo = null;
    for (i = 1; i < k; i++) [-1, 1].forEach(function (b) { var x = tam[i][0] + b * r; if (tam.every(function (c, ii) { return ii === i || Math.abs(c[0] - x) > r + 4 || c[1] <= tam[i][1] || c[1] - tam[i][1] > 80; }) && ung.every(function (u) { return Math.abs(tam[u[0]][0] + u[1] * r - x) > 20 || Math.abs(tam[u[0]][1] - tam[i][1]) > 60; })) ung.push([i, b, (b === 1 ? -chieu[i] : chieu[i]) === 1]); });
    var uLen = R.tron(ung.filter(function (w) { return w[2]; })), uXuong = R.tron(ung.filter(function (w) { return !w[2]; })), chon2 = [];
    uLen.forEach(function (w) { if (chon2.length < 2 && chon2.every(function (v) { return v[0] !== w[0]; })) chon2.push(w); });
    uXuong.forEach(function (w) { if (chon2.length < 4 && chon2.every(function (v) { return v[0] !== w[0]; })) chon2.push(w); });
    if (chon2.length === 4) treo = chon2.map(function (w) { return [w[0], w[1]]; }).sort(function (a, b) { return (tam[a[0]][0] + a[1] * r) - (tam[b[0]][0] + b[1] * r); });
    if (!treo) return null;
    treo.forEach(function (w, n) { var x = tam[w[0]][0] + w[1] * r, y = tam[w[0]][1]; than += '<g data-qua="' + (n + 1) + '" data-banh="' + w[0] + '" data-ben="' + w[1] + '"><path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'V' + (y + 40).toFixed(1) + '" stroke="' + NET + '" stroke-width="1.500"/><rect x="' + (x - 9).toFixed(1) + '" y="' + (y + 40).toFixed(1) + '" width="18" height="18" ' + net('#ced4da', 1.500) + '/>' + chu(x.toFixed(1), (y + 54).toFixed(1), String(n + 1), 11) + '</g>'; });
    var lenSo = treo.map(function (w, n) { return (w[1] === 1 ? -chieu[w[0]] : chieu[w[0]]) === 1 ? n + 1 : 0; }).filter(Boolean);
    kq = lenSo.join(' và ');
    var cap = []; for (i = 1; i <= 4; i++) for (j = i + 1; j <= 4; j++) cap.push(i + ' và ' + j);
    khac = R.tron(cap.filter(function (c) { return c !== kq; })).slice(0, 4);
    vi = 'Các bánh răng ăn khớp với nhau như hình. Bốn quả nặng treo bằng dây quấn vào mép trái hoặc mép phải của một số bánh răng. Bánh răng A được quay theo chiều kim đồng hồ. Những quả nặng nào được kéo lên?';
    en = 'The gearwheels mesh as shown. Four weights hang on ropes wound on the left or right edge of some wheels. Wheel A is turned clockwise. Which weights go up?';
    gt = 'Bánh ăn khớp quay ngược chiều nhau, nên các bánh quay theo chiều kim đồng hồ là ' + day(0, k - 1).filter(function (x) { return chieu[x] === 1; }).map(function (x) { return String.fromCharCode(65 + x); }).join(', ') + '. Bánh quay theo chiều kim đồng hồ thì mép phải đi xuống, mép trái đi lên; bánh quay ngược chiều thì ngược lại. Vậy quả ' + kq + ' được kéo lên.';
    return cauChu(R, { vi: vi, en: en, gt: gt, hinh: svg(380, 250, than, 'Các bánh răng ăn khớp, có bốn quả nặng treo') }, kq, khac);
  });

  them('Chia nước qua các bình', function (R) {
    var V, cau = [], kq, gt, lan = 0, tenB = ['B', 'C', 'D', 'E'];
    while (lan++ < 200) {
      var nA = R.n(3, 6), vao = {}, i;
      V = R.chon([6, 8, 10, 12, 15, 18, 20, 24, 30]);
      var dich = R.cao ? ['B', 'C', 'D'] : ['B', 'C'], soLo = {};
      for (i = 0; i < nA; i++) { var d = R.chon(dich); soLo[d] = (soLo[d] || 0) + 1; }
      if (!soLo.B) continue;
      cau = [['A', nA, soLo]]; var luong = { B: V * (soLo.B || 0) / nA };
      if (R.cao) {
        var x = R.chon(['C', 'D']); if (!soLo[x]) continue;
        var nX = R.n(2, 4), lo2 = {}; for (i = 0; i < nX; i++) { var d2 = R.chon(['B', 'E']); lo2[d2] = (lo2[d2] || 0) + 1; }
        if (!lo2.B) continue;
        cau.push([x, nX, lo2]); luong.B += V * soLo[x] / nA * lo2.B / nX;
      }
      kq = luong.B; if (kq === Math.floor(kq) && kq < V) break; kq = null;
    }
    if (kq === null || kq === undefined) return null;
    var mo = cau.map(function (c) { return 'Bình ' + c[0] + ' có ' + c[1] + ' lỗ ở đáy, nước chảy ra các lỗ như nhau: ' + Object.keys(c[2]).sort().map(function (b) { return c[2][b] + ' lỗ chảy vào bình ' + b; }).join(', ') + '.'; }).join(' ');
    var vi = 'Bình A chứa ' + V + ' lít nước. ' + mo + ' Rút hết các nút ở đáy cùng một lúc cho nước chảy hết. Bình B nhận được bao nhiêu lít nước?';
    var en = 'Container A holds ' + V + ' litres of water. ' + cau.map(function (c) { return 'Container ' + c[0] + ' has ' + c[1] + ' equal holes: ' + Object.keys(c[2]).sort().map(function (b) { return c[2][b] + ' lead to container ' + b; }).join(', ') + '.'; }).join(' ') + ' All plugs are removed and all the water flows out. How many litres end up in container B?';
    gt = 'Mỗi lỗ của bình A cho ' + V + ' : ' + cau[0][1] + ' lít. ' + (cau[1] ? 'Bình ' + cau[1][0] + ' nhận ' + (V * cau[0][2][cau[1][0]] / cau[0][1]) + ' lít rồi chia đều cho ' + cau[1][1] + ' lỗ. ' : '') + 'Cộng các phần chảy vào B: ' + kq + ' lít.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [V * (cau[0][2].B || 0) / cau[0][1], V / 2, Math.round(V / cau[0][1]), kq + 1].map(function (v) { return Math.round(v); }));
  });

  them('Sóc nhặt hạt', function (R) {
    var L = 24, lan = 0, soc, hat, ket;
    function moPhong(soc, hat) { // vị trí nhân 2 để đi từng nửa đơn vị
      var p = soc.map(function (x) { return x * 2; }), con = hat.map(function (x) { return x * 2; }), dem = soc.map(function () { return 0; }), cuoi = -1, buoc = 0;
      while (con.length && buoc++ < 200) {
        var dich = p.map(function (x) { var t = con.slice().sort(function (a, b) { return Math.abs(a - x) - Math.abs(b - x); }); if (t.length > 1 && Math.abs(t[0] - x) === Math.abs(t[1] - x)) return null; return t[0]; });
        if (dich.some(function (d) { return d === null; })) return null;
        p = p.map(function (x, i) { return x + Math.sign(dich[i] - x); });
        var toi = {}; p.forEach(function (x, i) { if (con.indexOf(x) >= 0) { if (toi[x] !== undefined) toi[x] = -2; else toi[x] = i; } });
        for (var h in toi) { if (toi[h] === -2) return null; dem[toi[h]]++; cuoi = toi[h]; con.splice(con.indexOf(+h), 1); }
      }
      return con.length ? null : { dem: dem, cuoi: cuoi };
    }
    while (lan++ < 400) {
      var vt = R.tron(day(1, L - 1)).slice(0, 11); soc = vt.slice(0, 5).sort(function (a, b) { return a - b; }); hat = vt.slice(5).sort(function (a, b) { return a - b; });
      ket = moPhong(soc, hat); if (!ket) continue;
      if (!R.cao && ket.dem.filter(function (v) { return v === 2; }).length === 1 && ket.dem.every(function (v) { return v === 1 || v === 2; })) break;
      if (R.cao && ket.dem.filter(function (v) { return v === 0; }).length === 1) break;
      ket = null;
    }
    if (!ket) return null;
    var CH = 'ABCDE', kq = R.cao ? ket.dem.indexOf(0) : ket.dem.indexOf(2), than = '<path d="M10 60H' + (10 + L * 15) + '" stroke="' + NET + '" stroke-width="2"/>', x;
    for (x = 0; x <= L; x++) than += '<path d="M' + (10 + x * 15) + ' 56V64" stroke="' + NET + '" stroke-width="1"/>';
    soc.forEach(function (s, i) { than += '<g data-soc="' + CH[i] + '" data-x="' + s + '"><circle cx="' + (10 + s * 15) + '" cy="40" r="9" ' + net('#ffa94d', 1.500) + '/>' + chu(10 + s * 15, 45, CH[i], 12) + '</g>'; });
    hat.forEach(function (h) { than += '<g data-hat="' + h + '"><path d="M' + (4 + h * 15) + ' 54L' + (16 + h * 15) + ' 66M' + (16 + h * 15) + ' 54L' + (4 + h * 15) + ' 66" stroke="#862e9c" stroke-width="3"/></g>'; });
    var vi = 'Năm chú sóc A, B, C, D, E và sáu hạt dẻ (dấu ×) nằm trên một đường thẳng như hình. Cùng lúc, các chú sóc chạy với cùng vận tốc tới hạt dẻ gần mình nhất. Nhặt được hạt thì chú sóc lại chạy tới hạt gần nhất còn lại; hạt đã bị nhặt thì chú sóc đổi sang hạt gần nhất khác. ' + (R.cao ? 'Chú sóc nào không nhặt được hạt nào?' : 'Chú sóc nào nhặt được hai hạt?');
    var en = 'Five squirrels A–E and six nuts (×) are on a line as shown. At the same time, all squirrels run at the same speed to the nearest nut. After picking a nut, a squirrel runs to the nearest remaining nut; if its nut is taken, it turns to the nearest other one. ' + (R.cao ? 'Which squirrel gets no nut?' : 'Which squirrel gets two nuts?');
    var gt = 'Lần theo từng chú sóc theo thời gian (mỗi chú chạy về hạt gần nhất còn lại): ' + soc.map(function (s, i) { return CH[i] + ' nhặt ' + ket.dem[i] + ' hạt'; }).join(', ') + '. Vậy đáp án là ' + CH[kq] + '.';
    return { vi: vi, en: en, gt: gt, hinh: svg(20 + L * 15, 76, than, 'Năm chú sóc và sáu hạt dẻ trên một đường thẳng'), opts: ['A', 'B', 'C', 'D', 'E'], dung: kq };
  });

  them('Tối ưu trên một dãy', function (R) {
    var vi, en, gt, kq, sai;
    if (!R.cao) {
      var lan = 0, s, k, n;
      while (lan++ < 200) {
        n = R.n(12, 16); s = []; for (var i = 0; i < n; i++) s.push(R.n(0, 9) < 4 ? 1 : 0);
        var den = s.filter(Boolean).length; if (den < 5) continue; k = R.n(3, Math.min(6, den - 1));
        var tot = Infinity, a, b;
        for (a = 0; a <= n; a++) for (b = 0; a + b <= n; b++) { var t = s.slice(0, a).concat(s.slice(n - b)), d = t.filter(Boolean).length; if (d >= k) tot = Math.min(tot, t.length - d); }
        if (tot >= 2 && tot < Infinity) { kq = tot; break; }
      }
      if (kq === undefined) return null;
      var than = s.map(function (v, i) { return '<circle cx="' + (18 + i * 22) + '" cy="20" r="9" ' + net(v ? '#212529' : '#ffffff', 1.500) + ' data-ngoc="' + v + '"/>'; }).join('');
      vi = 'Chuỗi hạt trong hình có hạt đen và hạt trắng. An muốn lấy ' + k + ' hạt đen. An chỉ được lấy hạt ở hai đầu chuỗi (lấy dần từ đầu này hoặc đầu kia), nên phải lấy cả một số hạt trắng. An phải lấy ít nhất bao nhiêu hạt trắng?';
      en = 'The necklace has black and white beads. An wants ' + k + ' black beads. She can only take beads from either end of the necklace, so she also has to take some white beads. What is the smallest number of white beads she must take?';
      gt = 'Thử các cách: lấy x hạt từ đầu trái và y hạt từ đầu phải sao cho được đủ ' + k + ' hạt đen, đếm số hạt trắng phải lấy. Cách tốt nhất chỉ phải lấy ' + kq + ' hạt trắng.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(36 + s.length * 22, 40, than, 'Chuỗi hạt đen trắng') }, kq, [kq + 1, kq + 2, Math.max(0, kq - 1), k]);
    }
    var nn = R.n(7, 12), m = R.n(4, 9), ba = R.n(0, 1) === 1;
    // quy hoạch động: dp theo hai số cuối
    var best = 0, cur = {}, x, y, z, key;
    for (x = 1; x <= m; x++) cur['0,' + x] = x;
    for (var i2 = 1; i2 < nn; i2++) { var nx = {}; for (key in cur) { var pq = key.split(',').map(Number); for (z = 1; z <= m; z++) { if (pq[1] + z > m) continue; if (ba && i2 >= 2 && pq[0] + pq[1] + z > m) continue; var k2 = pq[1] + ',' + z; if (!(k2 in nx) || nx[k2] < cur[key] + z) nx[k2] = cur[key] + z; } } cur = nx; }
    for (key in cur) best = Math.max(best, cur[key]);
    kq = best;
    vi = 'Trên một con phố có ' + nn + ' ngôi nhà xếp thành một hàng. Nhà nào cũng có ít nhất một người ở. ' + (ba ? 'Ba nhà liền nhau bất kì có tổng cộng không quá ' + m + ' người.' : 'Hai nhà cạnh nhau bất kì có tổng cộng không quá ' + m + ' người.') + ' Con phố có nhiều nhất bao nhiêu người?';
    en = 'There are ' + nn + ' houses in a row. At least one person lives in each house. ' + (ba ? 'Any three neighbouring houses together have at most ' + m + ' people.' : 'Any two neighbouring houses together have at most ' + m + ' people.') + ' What is the largest number of people that could live in the street?';
    gt = (ba ? 'Chia các nhà thành nhóm ba nhà liền nhau, mỗi nhóm nhiều nhất ' + m + ' người; các nhà lẻ ra ở đầu hoặc cuối cần xếp khéo (nhà ở mép ghép với hai nhà có 1 người). ' : 'Ghép các nhà thành từng cặp cạnh nhau, mỗi cặp nhiều nhất ' + m + ' người. ' + (nn % 2 ? 'Còn lẻ một nhà; tốt nhất xếp nhà nhiều người (' + (m - 1) + ') xen kẽ với nhà 1 người, bắt đầu và kết thúc bằng nhà nhiều người. ' : '')) + 'Kiểm tra cách xếp tốt nhất được ' + kq + ' người.';
    sai = [Math.floor(nn / 2) * m, nn * Math.floor(m / 2), kq + 1, kq - 1, Math.ceil(nn / 2) * m];
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them('Giữ lại ít nam châm nhất', function (R) {
    var lan = 0, the, nc, kq;
    while (lan++ < 300) {
      var soThe = R.cao ? R.n(5, 6) : R.n(3, 4); the = [];
      for (var i = 0; i < soThe; i++) { var w = R.n(2, 4), h = R.n(2, 3), x = R.n(0, 9 - w), y = R.n(0, 6 - h); the.push([x, y, x + w, y + h]); }
      if (the.some(function (t, j) { return the.some(function (u, k) { return k > j && t.join() === u.join(); }); })) continue;
      var diem = []; for (var px = 0; px <= 9; px++) for (var py = 0; py <= 6; py++) { var phu = the.map(function (t) { return px > t[0] && px < t[2] && py > t[1] && py < t[3] ? 1 : 0; }), mep = the.some(function (t) { return (px === t[0] || px === t[2]) && py >= t[1] && py <= t[3] || (py === t[1] || py === t[3]) && px >= t[0] && px <= t[2]; }); if (phu.some(Boolean) && !mep) diem.push([px, py, phu]); }
      nc = R.tron(diem).slice(0, R.cao ? R.n(8, 9) : R.n(6, 7));
      if (the.some(function (t, j) { return !nc.some(function (d) { return d[2][j]; }); })) continue;
      var n = nc.length, tot = n;
      for (var m = 0; m < (1 << n); m++) { var dem = 0, ok = true; for (var b = 0; b < n; b++) if (m >> b & 1) dem++; if (dem >= tot) continue; for (var j = 0; j < the.length && ok; j++) { var co = false; for (b = 0; b < n; b++) if ((m >> b & 1) && nc[b][2][j]) co = true; if (!co) ok = false; } if (ok) tot = dem; }
      kq = n - tot; if (kq >= 2 && tot >= 2) break; kq = null;
    }
    if (!kq) return null;
    var MAU = ['#ffc9c9', '#d0ebff', '#d3f9d8', '#fff3bf', '#e5dbff', '#ffe8cc'], s = 34, than = '';
    var VIEN = ['#e03131', '#1971c2', '#2f9e44', '#f08c00', '#7048e8', '#c2255c'];
    the.forEach(function (t, j) { than += '<rect x="' + (12 + t[0] * s) + '" y="' + (12 + t[1] * s) + '" width="' + (t[2] - t[0]) * s + '" height="' + (t[3] - t[1]) * s + '" fill="' + MAU[j] + '" fill-opacity=".45" data-the="' + t.join(',') + '"/>'; });
    the.forEach(function (t, j) { than += '<rect x="' + (12 + t[0] * s) + '" y="' + (12 + t[1] * s) + '" width="' + (t[2] - t[0]) * s + '" height="' + (t[3] - t[1]) * s + '" fill="none" stroke="' + VIEN[j] + '" stroke-width="3"' + (j % 2 ? ' stroke-dasharray="9 5"' : '') + '/>'; });
    nc.forEach(function (d) { than += '<circle cx="' + (12 + d[0] * s) + '" cy="' + (12 + d[1] * s) + '" r="7" fill="#212529" data-nc="' + d[0] + ',' + d[1] + '"/>'; });
    var vi = 'Trên cửa tủ lạnh, ' + nc.length + ' viên nam châm (chấm đen) đang giữ ' + the.length + ' tấm bưu thiếp như hình. Mỗi tấm bưu thiếp chỉ cần ít nhất một viên nam châm đè lên là không rơi. Có thể bỏ đi nhiều nhất bao nhiêu viên nam châm mà không tấm nào rơi?';
    var en = 'On a fridge door ' + nc.length + ' magnets (black dots) hold ' + the.length + ' postcards as shown. A postcard stays up if at least one magnet is on it. What is the greatest number of magnets that can be removed so that no postcard falls?';
    var gt = 'Tìm số nam châm ít nhất cần giữ lại sao cho tấm nào cũng còn ít nhất một viên: ưu tiên viên nằm trên nhiều tấm cùng lúc, và tấm chỉ có một viên thì bắt buộc giữ viên đó. Cần giữ ' + (nc.length - kq) + ' viên, nên bỏ được nhiều nhất ' + kq + ' viên.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(24 + 9 * s, 24 + 6 * s, than, 'Các tấm bưu thiếp chồng nhau và các viên nam châm') }, kq, [kq + 1, kq - 1, nc.length - the.length, the.length]);
  });

  them('Điền số theo tổng các ô kề', function (R) {
    var lan = 0, p, i, ke = function (a) { var r = Math.floor(a / 3), c = a % 3, k = []; if (r) k.push(a - 3); if (r < 2) k.push(a + 3); if (c) k.push(a - 1); if (c < 2) k.push(a + 1); return k; };
    if (!R.cao) {
      var biet, X, Y, kq;
      while (lan++ < 300) {
        p = R.tron(day(1, 9)); biet = R.tron(day(0, 8)).slice(0, 4);
        X = R.chon(day(1, 9).filter(function (v) { return biet.every(function (b) { return p[b] !== v; }); }));
        Y = R.chon(day(1, 9).filter(function (v) { return v !== X && biet.every(function (b) { return p[b] !== v; }); }));
        var Sx = ke(p.indexOf(X)).reduce(function (s, a) { return s + p[a]; }, 0), ds = {};
        var trong = day(0, 8).filter(function (a) { return biet.indexOf(a) < 0; }), con = day(1, 9).filter(function (v) { return biet.every(function (b) { return p[b] !== v; }); });
        hoanVi(con).forEach(function (h) { var q = p.slice(); trong.forEach(function (a, j) { q[a] = h[j]; }); if (ke(q.indexOf(X)).reduce(function (s, a) { return s + q[a]; }, 0) === Sx) ds[ke(q.indexOf(Y)).reduce(function (s, a) { return s + q[a]; }, 0)] = 1; });
        var k = Object.keys(ds); if (k.length === 1) { kq = +k[0]; break; }
      }
      if (kq === undefined) return null;
      var than = '';
      for (i = 0; i < 9; i++) than += '<rect x="' + (10 + i % 3 * 46) + '" y="' + (10 + Math.floor(i / 3) * 46) + '" width="46" height="46" ' + net('#ffffff', 2) + '/>' + (biet.indexOf(i) >= 0 ? chu(33 + i % 3 * 46, 41 + Math.floor(i / 3) * 46, String(p[i]), 20, ' data-o="' + i + '"') : '');
      var vi = 'Dũng điền các số từ 1 đến 9 vào bảng 3 × 3, mỗi ô một số. Bạn đã điền bốn số như hình. Tổng các số ở những ô có chung cạnh với ô chứa số ' + X + ' bằng ' + Sx + '. Tổng các số ở những ô có chung cạnh với ô chứa số ' + Y + ' bằng bao nhiêu?';
      var en = 'Dung writes the numbers 1 to 9 in a 3 × 3 table, one in each cell. He has already written four numbers as shown. The numbers in the cells sharing a side with the cell of ' + X + ' add up to ' + Sx + '. What is the sum of the numbers in the cells sharing a side with the cell of ' + Y + '?';
      var gt = 'Thử đặt số ' + X + ' vào từng ô trống: chỉ có một chỗ mà các ô kề với nó có thể có tổng ' + Sx + ' (ô góc có 2 ô kề, ô cạnh có 3, ô giữa có 4). Suy tiếp vị trí các số còn lại, tổng các số kề với ' + Y + ' luôn là ' + kq + '.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(158, 158, than, 'Bảng 3 × 3 đã điền bốn số') }, kq, [Sx, kq + Y, kq - 1, kq + 3]);
    }
    var canh, kq2, hang;
    while (lan++ < 300) {
      p = R.tron(day(1, 9)); var tat = [];
      for (i = 0; i < 9; i++) { if (i % 3 < 2) tat.push([i, i + 1]); if (i < 6) tat.push([i, i + 3]); }
      canh = R.tron(tat).slice(0, R.n(8, 10));
      var nghiem = [];
      (function dat(o, q, dung) { if (o === 9) { if (canh.every(function (e) { return q[e[0]] + q[e[1]] === p[e[0]] + p[e[1]]; })) nghiem.push(q.slice()); return; } for (var v = 1; v <= 9; v++) { if (dung[v]) continue; q[o] = v; var ok = canh.every(function (e) { return e[0] > o || e[1] > o || q[e[0]] + q[e[1]] === p[e[0]] + p[e[1]]; }); if (ok) { dung[v] = 1; dat(o + 1, q, dung); dung[v] = 0; } } })(0, [], {});
      hang = R.n(0, 2); var tg = {}; nghiem.forEach(function (q) { tg[q[hang * 3] + q[hang * 3 + 1] + q[hang * 3 + 2]] = 1; });
      if (Object.keys(tg).length === 1) { kq2 = +Object.keys(tg)[0]; break; }
    }
    if (kq2 === undefined) return null;
    var than2 = '', s = 52;
    for (i = 0; i < 9; i++) than2 += '<rect x="' + (14 + i % 3 * (s + 26)) + '" y="' + (14 + Math.floor(i / 3) * (s + 26)) + '" width="' + s + '" height="' + s + '" ' + net(Math.floor(i / 3) === hang ? '#ced4da' : '#ffffff', 2) + '/>';
    canh.forEach(function (e) { var a = e[0], b = e[1], x1 = 14 + a % 3 * (s + 26) + s / 2, y1 = 14 + Math.floor(a / 3) * (s + 26) + s / 2, x2 = 14 + b % 3 * (s + 26) + s / 2, y2 = 14 + Math.floor(b / 3) * (s + 26) + s / 2; than2 += '<path d="M' + (b - a === 1 ? (x1 + s / 2) + ' ' + y1 + 'H' + (x2 - s / 2) : x1 + ' ' + (y1 + s / 2) + 'V' + (y2 - s / 2)) + '" stroke="' + NET + '" stroke-width="2"/>' + chu((x1 + x2) / 2 + (b - a === 1 ? 0 : 11), (y1 + y2) / 2 + (b - a === 1 ? -5 : 5), String(p[a] + p[b]), 13, ' data-canh="' + a + '-' + b + '"'); });
    var vi2 = 'Pha muốn viết các số từ 1 đến 9 vào chín ô vuông, mỗi ô một số. Số ghi trên mỗi đoạn nối hai ô bằng tổng hai số trong hai ô đó. Tổng ba số ở hàng tô màu là bao nhiêu?';
    var en2 = 'Pha wants to write the numbers 1 to 9 in the nine squares, one in each. The number on each line joining two squares is the sum of the numbers in those squares. What is the sum of the three numbers in the shaded row?';
    var gt2 = 'Đoạn nối có tổng nhỏ (hoặc lớn) cho biết hai ô chứa số nhỏ (hoặc lớn). Bắt đầu từ một ô, đoán số rồi suy ra các ô nối với nó; chỉ một cách điền dùng đủ các số 1–9 không lặp. Hàng tô màu có tổng ' + kq2 + '.';
    return cauSo(R, { vi: vi2, en: en2, gt: gt2, hinh: svg(250, 250, than2, 'Chín ô vuông nối với nhau, trên đoạn nối ghi tổng') }, kq2, [kq2 + 1, kq2 - 1, kq2 + 2, 15]);
  });

  them('Đổi hai số cho hai nhóm bằng nhau', function (R) {
    var lan = 0, tr, xa, dung, khac;
    while (lan++ < 300) {
      var so = R.tron(day(1, 20)).slice(0, R.cao ? 9 : 8); tr = so.slice(0, so.length >> 1); xa = so.slice(so.length >> 1);
      var sT = tr.reduce(function (s, v) { return s + v; }, 0), sX = xa.reduce(function (s, v) { return s + v; }, 0), tot = [], xau = [];
      tr.forEach(function (a) { xa.forEach(function (b) { var t2 = sT - a + b, x2 = sX - b + a, ok = R.cao ? x2 === 2 * t2 : t2 === x2; (ok ? tot : xau).push(Math.min(a, b) + ' và ' + Math.max(a, b)); }); });
      if (tot.length === 1 && xau.length >= 4) { dung = tot[0]; khac = R.tron(xau).slice(0, 4); break; }
    }
    if (!dung) return null;
    var vi = 'Các ô trắng chứa các số ' + tr.join(', ') + '; các ô xám chứa các số ' + xa.join(', ') + '. ' + (R.cao ? 'Phải đổi chỗ hai số nào (một số ở ô trắng với một số ở ô xám) để tổng các ô xám gấp đôi tổng các ô trắng?' : 'Phải đổi chỗ hai số nào (một số ở ô trắng với một số ở ô xám) để tổng các ô trắng bằng tổng các ô xám?');
    var en = 'The white cells hold ' + tr.join(', ') + '; the grey cells hold ' + xa.join(', ') + '. ' + (R.cao ? 'Which two numbers (one white, one grey) must be swapped so that the grey sum is twice the white sum?' : 'Which two numbers (one white, one grey) must be swapped so that both sums are equal?');
    var sT2 = tr.reduce(function (s, v) { return s + v; }, 0), sX2 = xa.reduce(function (s, v) { return s + v; }, 0), tong = sT2 + sX2;
    var gt = 'Tổng tất cả là ' + tong + '. ' + (R.cao ? 'Sau khi đổi, ô trắng phải có tổng ' + tong / 3 + ' (một phần ba), hiện có ' + sT2 : 'Sau khi đổi, mỗi nhóm phải có tổng ' + tong / 2 + ', ô trắng hiện có ' + sT2) + ', nên số đưa vào ô trắng phải ' + (R.cao ? (tong / 3 > sT2 ? 'lớn hơn' : 'nhỏ hơn') : (tong / 2 > sT2 ? 'lớn hơn' : 'nhỏ hơn')) + ' số đưa ra ' + Math.abs((R.cao ? tong / 3 : tong / 2) - sT2) + '. Cặp số thoả mãn là ' + dung + '.';
    return cauChu(R, { vi: vi, en: en, gt: gt }, dung, khac);
  });

  them('Điền 0 và 1', function (R) {
    var n = R.cao ? 5 : 4, S = R.cao ? R.chon([2, 3]) : R.chon([2, 3]), mau = [], lan = 0, i, j;
    (function t(a, k) { if (a.length === n) { if (k === S) mau.push(a.slice()); return; } a.push(0); t(a, k); a.pop(); a.push(1); t(a, k + 1); a.pop(); })([], 0);
    var tat = [];
    (function t(rows) { if (rows.length === n) { for (var c = 0; c < n; c++) { var s = 0; for (var r = 0; r < n; r++) s += rows[r][c]; if (s !== S) return; } var d1 = 0, d2 = 0; for (r = 0; r < n; r++) { d1 += rows[r][r]; d2 += rows[r][n - 1 - r]; } if (d1 === S && d2 === S) tat.push(rows.map(function (x) { return x.slice(); })); return; } for (var m = 0; m < mau.length; m++) { rows.push(mau[m]); t(rows); rows.pop(); } })([]);
    if (tat.length < 2) return null;
    var dap = R.chon(tat), hoi, cho, kq;
    while (lan++ < 200) {
      hoi = R.tron(day(0, n * n - 1)).slice(0, R.n(3, 4));
      cho = []; var con = tat.slice(), o = R.tron(day(0, n * n - 1).filter(function (x) { return hoi.indexOf(x) < 0; }));
      for (i = 0; i < o.length; i++) {
        var ts = {}; con.forEach(function (g) { ts[hoi.reduce(function (s, x) { return s + g[Math.floor(x / n)][x % n]; }, 0)] = 1; });
        if (Object.keys(ts).length === 1) break;
        cho.push(o[i]); con = con.filter(function (g) { return g[Math.floor(o[i] / n)][o[i] % n] === dap[Math.floor(o[i] / n)][o[i] % n]; });
      }
      var ts2 = {}; con.forEach(function (g) { ts2[hoi.reduce(function (s, x) { return s + g[Math.floor(x / n)][x % n]; }, 0)] = 1; });
      if (Object.keys(ts2).length === 1 && cho.length >= 1 && cho.length <= n + 2) { kq = +Object.keys(ts2)[0]; break; }
    }
    if (kq === undefined) return null;
    var s = 40, than = '';
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) { var x = i * n + j; than += '<rect x="' + (10 + j * s) + '" y="' + (10 + i * s) + '" width="' + s + '" height="' + s + '" ' + net(hoi.indexOf(x) >= 0 ? '#fff3bf' : '#ffffff', 1.500) + '/>'; if (cho.indexOf(x) >= 0) than += chu(10 + j * s + s / 2, 10 + i * s + 27, String(dap[i][j]), 18, ' data-o="' + i + ',' + j + '"'); if (hoi.indexOf(x) >= 0) than += chu(10 + j * s + s / 2, 10 + i * s + 27, '?', 18, ' data-hoi="' + i + ',' + j + '"'); }
    var vi = 'Hải muốn viết số 0 hoặc số 1 vào mỗi ô của bảng ' + n + ' × ' + n + ' sao cho tổng các số trên mỗi hàng, mỗi cột và mỗi đường chéo đều bằng ' + S + '. Hải đã viết sẵn vài số như hình. Khi viết xong, tổng các số ở những ô có dấu ? bằng bao nhiêu?';
    var en = 'Hai wants to write 0 or 1 in each cell of the ' + n + ' × ' + n + ' table so that every row, column and diagonal adds up to ' + S + '. He has written some numbers already. When he finishes, what is the sum of the numbers in the cells marked ?';
    var gt = 'Mỗi hàng, cột, đường chéo có đúng ' + S + ' số 1. Bắt đầu từ hàng hay cột đã biết nhiều ô nhất để suy ra các ô còn lại, rồi dùng điều kiện đường chéo. Dù còn vài ô chưa chắc chắn, tổng các ô có dấu ? luôn bằng ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(20 + n * s, 20 + n * s, than, 'Bảng ' + n + ' × ' + n + ' có vài số 0, 1 và các ô dấu hỏi') }, kq, [0, 1, 2, 3, 4].filter(function (v) { return v !== kq; }));
  });

  them('Đếm ô theo số gợi ý', function (R) {
    var H = 4, W = 4, lan = 0, co, so, kq, i, j;
    function ke(r, c) { var k = []; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if ((a || b) && r + a >= 0 && r + a < H && c + b >= 0 && c + b < W) k.push((r + a) * W + c + b); return k; }
    while (lan++ < 300) {
      co = []; for (i = 0; i < H * W; i++) co.push(R.n(0, 9) < 4 ? 1 : 0);
      var trong = day(0, H * W - 1).filter(function (x) { return !co[x]; }), soO = R.cao ? R.n(5, 7) : R.n(6, 8);
      if (trong.length < soO + 1) continue;
      so = R.tron(trong).slice(0, soO);
      var tong = {}, m, tu = day(0, H * W - 1).filter(function (x) { return so.indexOf(x) < 0; });
      if (!tu.every(function (x) { return so.some(function (y) { return ke(Math.floor(y / W), y % W).indexOf(x) >= 0; }); })) continue;
      var can = so.map(function (y) { return ke(Math.floor(y / W), y % W).filter(function (x) { return co[x]; }).length; });
      for (m = 0; m < (1 << tu.length); m++) { var bo = {}, t = 0; tu.forEach(function (x, b) { if (m >> b & 1) { bo[x] = 1; t++; } }); var ok = so.every(function (y, k2) { return ke(Math.floor(y / W), y % W).filter(function (x) { return bo[x]; }).length === can[k2]; }); if (ok) tong[t] = 1; }
      if (Object.keys(tong).length === 1) { kq = +Object.keys(tong)[0]; break; }
    }
    if (kq === undefined) return null;
    var s = 44, than = '';
    for (i = 0; i < H; i++) for (j = 0; j < W; j++) { var x = i * W + j; than += '<rect x="' + (10 + j * s) + '" y="' + (10 + i * s) + '" width="' + s + '" height="' + s + '" ' + net('#fff9db', 1.500) + '/>'; if (so.indexOf(x) >= 0) than += chu(10 + j * s + s / 2, 10 + i * s + 29, String(ke(i, j).filter(function (y) { return co[y]; }).length), 18, ' data-o="' + i + ',' + j + '"'); }
    var vi = 'Một số ô của bảng có giấu kẹo (không phải tất cả). Mỗi số trong bảng cho biết có bao nhiêu ô có kẹo trong các ô xung quanh nó (chung cạnh hoặc chung đỉnh). Ô có ghi số thì không có kẹo. Có bao nhiêu ô có kẹo?';
    var en = 'Some cells of the table (but not all) hide a sweet. Each number tells how many of the cells around it (sharing a side or a corner) hide a sweet. Cells with a number hold no sweet. How many cells hide a sweet?';
    var gt = 'Bắt đầu từ số 0 (mọi ô quanh nó trống) hoặc số bằng đúng số ô trống quanh nó (mọi ô quanh nó có kẹo). Suy dần sang các số khác; số ô có kẹo là ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(20 + W * s, 20 + H * s, than, 'Bảng ô vuông có các số gợi ý') }, kq, [kq + 1, kq - 1, kq + 2, kq - 2]);
  });

  them('Tô màu cạnh tam giác', function (R) {
    var k = R.cao ? R.n(5, 6) : 4, dinh = [], canh = [], tg = [], i;
    for (i = 0; i <= Math.ceil(k / 2); i++) dinh.push([40 + i * 70, 120]);
    for (i = 0; i <= Math.floor(k / 2); i++) dinh.push([75 + i * 70, 60]);
    var duoi = Math.ceil(k / 2) + 1;
    function id(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
    for (i = 0; i < k; i++) { var a, b, c; if (i % 2 === 0) { a = i / 2; b = i / 2 + 1; c = duoi + i / 2; } else { a = (i + 1) / 2; b = duoi + (i - 1) / 2; c = duoi + (i + 1) / 2; } if (c >= dinh.length) return null; tg.push([id(a, b), id(b, c), id(a, c)]); }
    tg.forEach(function (t) { t.forEach(function (e) { if (canh.indexOf(e) < 0) canh.push(e); }); });
    var MAU = ['#1c7ed6', '#2f9e44', '#e03131'], TEN = ['xanh dương', 'xanh lá', 'đỏ'], lan = 0, cho, hoi, kq;
    function tatCa(cho) { var ra = {}, n = canh.length, gan = {}; (function t(i) { if (i === n) { ra[gan[canh[hoi]]] = 1; return; } var e = canh[i]; var ds = cho[e] !== undefined ? [cho[e]] : [0, 1, 2]; ds.forEach(function (m) { gan[e] = m; var ok = tg.every(function (t3) { if (t3.some(function (x) { return gan[x] === undefined; })) return true; return gan[t3[0]] !== gan[t3[1]] && gan[t3[1]] !== gan[t3[2]] && gan[t3[0]] !== gan[t3[2]]; }); if (ok) t(i + 1); delete gan[e]; }); })(0); return Object.keys(ra).map(Number); }
    while (lan++ < 300) {
      cho = {}; var ds = R.tron(canh.slice()); hoi = canh.indexOf(ds[0]);
      ds.slice(1, R.cao ? 4 : 4).forEach(function (e) { cho[e] = R.n(0, 2); });
      kq = tatCa(cho); if (kq.length === 1 || (R.cao && kq.length === 0 && R.n(0, 3) === 0)) break;
    }
    if (lan > 300) return null;
    var than = '';
    canh.forEach(function (e, j) { var p = e.split('-').map(Number), A = dinh[p[0]], B = dinh[p[1]]; than += '<path d="M' + A[0] + ' ' + A[1] + 'L' + B[0] + ' ' + B[1] + '" stroke="' + (cho[e] !== undefined ? MAU[cho[e]] : '#adb5bd') + '" stroke-width="' + (cho[e] !== undefined ? 6 : 3) + '" stroke-linecap="round" data-canh="' + e + '" data-mau="' + (cho[e] !== undefined ? cho[e] : '') + '"' + (j === hoi ? ' data-hoi="1"' : '') + '/>'; if (j === hoi) than += chu((A[0] + B[0]) / 2 + 9, (A[1] + B[1]) / 2 - 4, 'x', 15); });
    var opts = ['Chỉ màu xanh dương', 'Chỉ màu xanh lá', 'Chỉ màu đỏ', 'Màu nào cũng được', 'Không tô được như vậy'], dung = kq.length === 1 ? kq[0] : kq.length === 3 ? 3 : 4;
    if (kq.length === 2) return null;
    var vi = 'Mỗi đoạn thẳng trong hình được tô một trong ba màu xanh dương, xanh lá, đỏ sao cho ba cạnh của mỗi tam giác nhỏ có ba màu khác nhau. Ba đoạn đã được tô như hình. Đoạn x có thể tô màu gì?';
    var en = 'Each segment in the figure is coloured blue, green or red so that the three sides of each small triangle have three different colours. Three segments are already coloured. What colour can segment x have?';
    var gt = 'Bắt đầu từ tam giác đã có hai cạnh tô màu: cạnh thứ ba phải là màu còn lại. Lan dần sang tam giác bên cạnh (chung một cạnh). ' + (dung < 3 ? 'Suy ra đoạn x chỉ có thể tô màu ' + TEN[dung] + '.' : dung === 3 ? 'Các điều kiện không ràng buộc đoạn x, nó có thể tô màu nào cũng được.' : 'Đến một tam giác thì hai cạnh buộc phải cùng màu, nên không tô được.');
    return { vi: vi, en: en, gt: gt, hinh: svg(100 + Math.ceil(k / 2) * 70, 140, than, 'Dải tam giác, ba đoạn đã tô màu, đoạn x'), opts: opts, dung: dung };
  });

  them('Khẳng định chắc chắn đúng', function (R) {
    var n = R.cao ? 5 : 4, vat = R.chon([['chiếc chén', 'chiếc đĩa', 'đặt', 'đúng đĩa của nó'], ['lá thư', 'phong bì', 'cho', 'đúng phong bì của nó'], ['chiếc chìa khoá', 'ổ khoá', 'tra', 'đúng ổ khoá của nó']]);
    var co = {}; hoanVi(day(0, n - 1)).forEach(function (p) { co[p.filter(function (v, i) { return v === i; }).length] = 1; });
    function kd(k, kieu) { // trả về [câu, đúng/sai]
      if (kieu === 0) return ['Không thể có đúng ' + k + ' ' + vat[0] + ' ' + vat[3] + '.', !co[k]];
      if (kieu === 1) return ['Chắc chắn có đúng ' + k + ' ' + vat[0] + ' ' + vat[3] + '.', Object.keys(co).length === 1 && co[k]];
      if (kieu === 2) return ['Chắc chắn có ít nhất ' + k + ' ' + vat[0] + ' ' + vat[3] + '.', Object.keys(co).every(function (x) { return +x >= k; })];
      if (kieu === 3) return ['Chắc chắn không có ' + vat[0] + ' nào ' + vat[3] + '.', Object.keys(co).every(function (x) { return +x === 0; })];
      if (kieu === 4) return ['Nếu có ít nhất ' + k + ' ' + vat[0] + ' ' + vat[3] + ' thì cả ' + n + ' ' + vat[0] + ' đều ' + vat[3] + '.', Object.keys(co).every(function (x) { return +x < k || +x === n; })];
      return ['Không thể có đúng ' + k + ' ' + vat[0] + ' bị ' + vat[2] + ' sai chỗ.', !co[n - k]];
    }
    var dung = [], sai = [];
    for (var k = 1; k <= n; k++) for (var kieu = 0; kieu < 6; kieu++) if (kieu !== 3) { var c = kd(k, kieu); (c[1] ? dung : sai).push(c[0]); }
    sai.push(kd(0, 3)[0]);
    if (!dung.length) return null;
    var d = R.chon(dung), kh = R.tron(sai).slice(0, 4);
    var vi = 'Có ' + n + ' ' + vat[0] + ' và ' + n + ' ' + vat[1] + ' tương ứng. Bạn Sơn ' + vat[2] + ' ngẫu nhiên mỗi ' + vat[0] + ' vào một ' + vat[1] + ' (mỗi ' + vat[1] + ' nhận đúng một ' + vat[0] + '). Khẳng định nào dưới đây chắc chắn đúng?';
    var en = 'There are ' + n + ' items and ' + n + ' matching places. Son puts the items into the places at random, one in each. Which statement is definitely true?';
    var gt = 'Nếu ' + (n - 1) + ' ' + vat[0] + ' đã ' + vat[3] + ' thì ' + vat[0] + ' cuối cùng chỉ còn một chỗ, cũng là chỗ đúng của nó. Vì vậy không thể có đúng ' + (n - 1) + ' ' + vat[0] + ' ' + vat[3] + '. Các khẳng định khác đều có thể sai (thử vài cách xếp sẽ thấy).';
    return cauChu(R, { vi: vi, en: en, gt: gt }, d, kh);
  });

  them('Đổi chỗ với người bên cạnh', function (R) {
    var n = R.cao ? 7 : 5, CH = 'ABCDEFG'.slice(0, n).split(''), dung, cuoi;
    function doi(dung) { var q = CH.slice(), i = (dung + 1) % n; for (var t = 0; t < (n - 1) / 2; t++) { var a = (i + 2 * t) % n, b = (i + 2 * t + 1) % n, x = q[a]; q[a] = q[b]; q[b] = x; } return q; }
    function chuan(q) { var i = q.indexOf('A'); return q.slice(i).concat(q.slice(0, i)).join(', '); }
    dung = R.n(0, n - 1); cuoi = chuan(doi(dung));
    if (day(0, n - 1).some(function (x) { return x !== dung && chuan(doi(x)) === cuoi; })) return null;
    var vi = 'Các chú kangaroo ' + CH.join(', ') + ' ngồi quanh một bàn tròn theo thứ tự đó, theo chiều kim đồng hồ. Khi chuông reo, tất cả trừ một chú đổi chỗ với một chú ngồi cạnh mình (mỗi chú chỉ đổi một lần). Sau đó thứ tự theo chiều kim đồng hồ là ' + cuoi + '. Chú kangaroo nào không đổi chỗ?';
    var en = 'Kangaroos ' + CH.join(', ') + ' sit around a round table in this order, clockwise. When the bell rings, all but one swap places with a neighbour (each swaps once). Afterwards the clockwise order is ' + cuoi + '. Which kangaroo did not move?';
    var gt = 'Chú không đổi chỗ vẫn có hai hàng xóm đã đổi chỗ với người khác; các chú còn lại ghép thành từng cặp liền nhau đổi chỗ cho nhau. Thử lần lượt từng chú làm người đứng yên, chỉ khi ' + CH[dung] + ' đứng yên thì được đúng thứ tự ' + cuoi + '.';
    return cauChu(R, { vi: vi, en: en, gt: gt }, CH[dung], R.tron(CH.filter(function (c, i) { return i !== dung; })).slice(0, 4));
  });

  them('Thứ tự từ tổng bên phải', function (R) {
    var n = 5, t = R.ten(n), so, i, lan = 0, T, phai, an, hoi, ke;
    function coThe(an, hoi) { // mọi số bóng có thể của bạn hoi
      var kq = {};
      hoanVi(day(0, n - 1)).forEach(function (ord) {
        var q = ord.indexOf(an), S = ord.map(function (x) { return x === an ? null : phai[x]; });
        if (S[n - 1] !== null && S[n - 1] !== 0) return;
        var tu = q === n - 1 ? [0] : day(0, T);
        tu.forEach(function (sq) { var S2 = S.slice(); S2[q] = sq; var c = S2.map(function (v, p) { return (p ? S2[p - 1] : T) - v; }); if (S2[n - 1] !== 0 || c.some(function (v) { return v < 1; })) return; kq[c[ord.indexOf(hoi)]] = 1; });
      });
      return Object.keys(kq).map(Number);
    }
    while (lan++ < 200) {
      so = []; for (i = 0; i < n; i++) so.push(R.n(2, 15));
      T = so.reduce(function (s2, v) { return s2 + v; }, 0); phai = so.map(function (v, i2) { return so.slice(i2 + 1).reduce(function (s2, x) { return s2 + x; }, 0); });
      an = R.n(0, n - 1); hoi = R.cao ? an : R.chon(day(0, n - 1).filter(function (x) { return x !== an; }));
      var ds = coThe(an, hoi); if (ds.length === 1 && ds[0] === so[hoi]) break; hoi = null;
    }
    if (hoi === null) return null;
    ke = R.tron(day(0, n - 1).filter(function (x) { return x !== an; }));
    var vi = 'Năm bạn đứng thành một hàng ngang, cầm tổng cộng ' + T + ' quả bóng bay. ' + ke.map(function (x) { return 'Các bạn đứng bên phải ' + t[x] + ' cầm tổng cộng ' + phai[x] + ' quả'; }).join('; ') + '. Bạn ' + t[hoi] + ' cầm bao nhiêu quả bóng?';
    var en = 'Five children stand in a row holding ' + T + ' balloons in total. ' + ke.map(function (x) { return 'The children to the right of ' + t[x] + ' hold ' + phai[x] + ' balloons'; }).join('; ') + '. How many balloons does ' + t[hoi] + ' hold?';
    var gt = 'Bạn càng đứng bên trái thì số bóng bên phải càng lớn. Xếp các tổng đã biết từ lớn đến bé để biết vị trí: ' + ke.slice().sort(function (a, b) { return phai[b] - phai[a]; }).map(function (x) { return t[x] + ' (' + phai[x] + ')'; }).join(', ') + '. Hiệu hai tổng liên tiếp là số bóng của bạn đứng giữa; bạn còn lại có số bóng tính từ tổng ' + T + '. Bạn ' + t[hoi] + ' cầm ' + so[hoi] + ' quả.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, so[hoi], [phai[hoi], T - phai[hoi], so[hoi] + 2, Math.abs(phai[ke[0]] - phai[ke[1]])]);
  });

  them('Dỡ hàng và xếp tháp', function (R) {
    var CH = 'ABCDEFGH'.split(''), tren = {}, i, vi, en, mo;
    function phaiTruoc(x, y) { var di = {}, st = [y]; while (st.length) { var z = st.pop(); (tren[z] || []).forEach(function (u) { if (!di[u]) { di[u] = 1; st.push(u); } }); } return !!di[x]; } // x nằm (trực tiếp/gián tiếp) trên y
    if (!R.cao) {
      var cot = [[], [], []], ds = R.tron(CH.slice(0, R.n(7, 8)));
      ds.forEach(function (b, j) { cot[j % 3].push(b); });
      cot.forEach(function (c) { for (var j = 1; j < c.length; j++) tren[c[j - 1]] = (tren[c[j - 1]] || []).concat([c[j]]); });
      mo = cot.map(function (c, j) { return 'chồng ' + (j + 1) + ' (từ dưới lên): ' + c.join(', '); }).join('; ');
    } else {
      var tang = [R.tron(CH.slice(0, 3)), R.tron(CH.slice(3, 6)), R.tron(CH.slice(6, 8))];
      // tầng trên mỗi thùng đè lên một hoặc hai thùng tầng dưới
      for (i = 1; i < tang.length; i++) tang[i].forEach(function (b, j) { var duoi = tang[i - 1], a = Math.min(j, duoi.length - 1), ds2 = [duoi[a]]; if (R.n(0, 1) && a + 1 < duoi.length) ds2.push(duoi[a + 1]); ds2.forEach(function (u) { tren[u] = (tren[u] || []).concat([b]); }); });
      mo = Object.keys(tren).sort().filter(function (u) { return tren[u].length; }).map(function (u) { return 'thùng ' + u + ' bị ' + tren[u].join(', ') + ' đè lên'; }).join('; ');
    }
    function hopLe(t) { for (var a = 0; a < t.length; a++) for (var b = a + 1; b < t.length; b++) if (phaiTruoc(t[b], t[a])) return false; return true; }
    var tot = [], xau = [], lan = 0;
    while (lan++ < 400 && (tot.length < 4 || xau.length < 1)) { var t = R.tron(CH.slice(0, R.cao ? 8 : 8)).slice(0, R.n(3, 4)), s = t.join(' – '); if (hopLe(t)) { if (tot.indexOf(s) < 0) tot.push(s); } else if (xau.indexOf(s) < 0 && t.some(function (x, a) { return t.slice(a + 1).some(function (y) { return phaiTruoc(y, x); }); })) xau.push(s); }
    if (tot.length < 4 || !xau.length) return null;
    vi = 'Trên xe tải có các thùng hàng: ' + mo + '. Người bốc hàng không được nhấc thùng đang bị thùng khác đè lên. Mỗi thùng nhấc xuống đặt luôn lên đất hoặc lên trên một thùng khác, và mỗi thùng chỉ được chạm vào một lần. Tháp nào dưới đây (ghi từ dưới lên) người đó KHÔNG thể xếp được?';
    en = 'The lorry carries boxes: ' + mo + '. A worker may not lift a box that has another box on it. Each box he lifts goes straight onto the floor or onto another box, and each box is touched only once. Which tower (listed bottom to top) can he NOT build?';
    var dap = xau[0];
    var gt = 'Trong tháp, thùng ở dưới phải được nhấc trước thùng ở trên. Mà thùng đang bị đè thì phải nhấc sau thùng đè lên nó. Tháp ' + dap + ' có một thùng ở trên lại là thùng đang đè lên (trực tiếp hoặc gián tiếp) một thùng ở dưới nó, nên không xếp được.';
    return cauChu(R, { vi: vi, en: en, gt: gt }, dap, tot.slice(0, 4));
  });

  them('Dãy đã sắp xếp bị che', function (R) {
    var lan = 0, gia, mau, dap, khac;
    function khop(m, v) { var s = String(v); if (s.length !== m.length) return false; for (var i = 0; i < m.length; i++) if (m[i] !== '★' && m[i] !== s[i]) return false; return true; }
    function duoc(v) { // v có thể là một trong các giá không?
      for (var i = 0; i < mau.length; i++) { if (!khop(mau[i], v)) continue; var ok = true, tr = v; for (var j = i - 1; j >= 0 && ok; j--) { var c = null; for (var x = tr - 1; x >= 100; x--) if (khop(mau[j], x)) { c = x; break; } if (c === null) ok = false; else tr = c; } var sau = v; for (j = i + 1; j < mau.length && ok; j++) { var c2 = null; for (var y = sau + 1; y <= 999; y++) if (khop(mau[j], y)) { c2 = y; break; } if (c2 === null) ok = false; else sau = c2; } if (ok) return true; }
      return false;
    }
    while (lan++ < 300) {
      gia = sx(R.tron(day(10, 99)).slice(0, 6)).map(function (v) { return v * 10 + R.chon([0, 5]); });
      mau = gia.map(function (v) { var s = String(v).split(''); s[R.cao ? R.n(0, 1) : R.n(0, 2)] = '★'; return s.join(''); });
      var tat = R.tron(day(10, 99).map(function (v) { return v * 10 + R.chon([0, 5]); })), dg = [], xa = [];
      tat.forEach(function (v) { if (gia.indexOf(v) >= 0) return; (duoc(v) ? dg : xa).push(v); });
      var thatS = R.chon(gia); if (!duoc(thatS)) continue;
      var tot = dg.concat([thatS]).filter(function (v) { return mau.some(function (m) { return khop(m, v); }); });
      xa = xa.filter(function (v) { return mau.some(function (m) { return khop(m, v); }) || R.n(0, 1); });
      if (tot.length && xa.length >= 4) { dap = R.chon(tot); khac = R.tron(xa).slice(0, 4); break; }
    }
    if (!dap) return null;
    var vi = 'Thực đơn ghi giá ' + mau.length + ' món ăn (nghìn đồng), xếp từ rẻ nhất đến đắt nhất, các giá đều khác nhau. Mưa làm nhoè một số chữ số (★): ' + mau.join('; ') + '. Số nào dưới đây có thể là giá của một món?';
    var en = 'A menu lists ' + mau.length + ' prices (thousand dong) from cheapest to dearest, all different. Rain has washed away some digits (★): ' + mau.join('; ') + '. Which of these could be the price of one of the dishes?';
    var gt = 'Với mỗi phương án, tìm vị trí trong danh sách có cùng các chữ số còn đọc được, rồi kiểm tra thứ tự: giá phải lớn hơn giá trước và nhỏ hơn giá sau (với các chữ số bị nhoè chọn được hợp lí). Chỉ ' + dap + ' xếp được vào danh sách.';
    return cauChu(R, { vi: vi, en: en, gt: gt }, String(dap), khac.map(String));
  });

  /* ===== Hình phẳng và đo lường ===== */
  function dtDa(p) { var s = 0; for (var i = 0; i < p.length; i++) { var j = (i + 1) % p.length; s += p[i][0] * p[j][1] - p[j][0] * p[i][1]; } return Math.abs(s) / 2; }
  function veDa(p, s, x0, y0, mau, them) { return '<polygon points="' + p.map(function (v) { return (x0 + v[0] * s).toFixed(1) + ',' + (y0 + v[1] * s).toFixed(1); }).join(' ') + '" ' + net(mau, 2) + (them || '') + '/>'; }
  function khungLuoi(n, m, s, x0, y0) { var t = '<rect x="' + x0 + '" y="' + y0 + '" width="' + m * s + '" height="' + n * s + '" fill="#fff" stroke="' + NET + '" stroke-width="2"/>'; for (var i = 1; i < m; i++) t += '<path d="M' + (x0 + i * s) + ' ' + y0 + 'V' + (y0 + n * s) + '" stroke="#ced4da" stroke-width="1"/>'; for (i = 1; i < n; i++) t += '<path d="M' + x0 + ' ' + (y0 + i * s) + 'H' + (x0 + m * s) + '" stroke="#ced4da" stroke-width="1"/>'; return t; }

  them('So sánh diện tích phần tô', function (R) {
    if (!R.cao) {
      var hinh = [], dt = [], lan = 0;
      function taoDa(muon) { for (var k = 0; k < 400; k++) { var n = R.n(3, 4), p = []; for (var i = 0; i < n; i++) p.push([R.n(0, 4), R.n(0, 4)]); if (n === 4) { var cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4; p.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); }); } var d = dtDa(p); var bad = p.some(function (v, i) { return p.some(function (w, j) { return j > i && v[0] === w[0] && v[1] === w[1]; }); }); if (bad || d < 3) continue; if (muon === null ? d !== 8 : d === muon) return p; } return null; }
      var dung = taoDa(8); if (!dung) return null;
      var oh = [dung]; while (oh.length < 5 && lan++ < 50) { var x = taoDa(null); if (x && Math.abs(dtDa(x) - 8) <= 2.5 && oh.every(function (y) { return dtDa(y) !== dtDa(x); })) oh.push(x); }
      if (oh.length < 5) return null;
      var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
      return cauHinh({
        vi: 'Mỗi hình vuông dưới đây được chia thành 4 × 4 ô vuông nhỏ bằng nhau. Hình nào có đúng một nửa diện tích được tô màu?',
        en: 'Each square below is divided into 4 × 4 equal small squares. In which figure is exactly half of the area shaded?',
        gt: 'Hình vuông có 16 ô, một nửa là 8 ô. Tính diện tích phần tô của từng hình bằng cách bao phần tô trong hình chữ nhật theo lưới rồi trừ đi các tam giác vuông ở góc: ' + thu.map(function (t, i) { return CHU[i] + ': ' + dtDa(oh[t]) + ' ô'; }).join('; ') + '. Hình (' + CHU[dI] + ') có đúng 8 ô.'
      }, thu.map(function (t) { return nho(110, 110, khungLuoi(4, 4, 24, 7, 7) + veDa(oh[t], 24, 7, 7, '#748ffc', ' fill-opacity=".85" data-da="' + oh[t].map(function (v) { return v.join(','); }).join(' ') + '"'), 'Hình vuông 4 × 4 có phần tô màu'); }), dI);
    }
    // Nâng cao: hình bậc thang, đoạn thẳng từ S chia đôi diện tích
    var lan2 = 0, cot, P, S2, dsDiem, dap;
    while (lan2++ < 300) {
      var c = R.n(4, 6); cot = []; var h = R.n(4, 6); for (var i = 0; i < c; i++) { cot.push(h); if (R.n(0, 1)) h = Math.max(1, h - R.n(1, 2)); }
      if (cot[c - 1] === cot[0]) continue;
      // biên ngoài từ (0, cao) theo bậc thang xuống tới (c, 0); toạ độ: x sang phải, y lên trên
      P = [[0, 0], [c, 0], [c, cot[c - 1]]]; for (i = c - 1; i > 0; i--) { if (cot[i - 1] !== cot[i]) { P.push([i, cot[i]]); P.push([i, cot[i - 1]]); } } P.push([0, cot[0]]);
      S2 = dtDa(P);
      // các điểm trên biên ngoài (trừ hai cạnh qua S), tại toạ độ nửa nguyên
      var bien = []; for (i = 1; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length]; if (i === P.length - 1) break; var dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), L = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); for (var t = 0; t < 2 * L; t++) bien.push([a[0] + dx * t / 2, a[1] + dy * t / 2, i]); }
      function phan(Q) { var poly = [[0, 0]], k; for (k = 1; k <= Q[2]; k++) poly.push(P[k]); poly.push([Q[0], Q[1]]); return dtDa(poly); }
      var dung2 = bien.filter(function (Q) { return Math.abs(phan(Q) - S2 / 2) < 1e-9 && !(Q[0] === 0 || Q[1] === 0); });
      if (dung2.length !== 1) continue;
      var sai = R.tron(bien.filter(function (Q) { return Math.abs(phan(Q) - S2 / 2) > 0.4 && Q[0] > 0 && Q[1] > 0 && Math.abs(Q[0] - dung2[0][0]) + Math.abs(Q[1] - dung2[0][1]) >= 1; })).slice(0, 4);
      if (sai.length < 4) continue;
      dsDiem = R.tron([dung2[0]].concat(sai)); dsDiem.sort(function (a, b) { return a[2] - b[2] || (a[0] - b[0]) || (b[1] - a[1]); }); dap = dsDiem.indexOf(dung2[0]); break;
    }
    if (dap === undefined) return null;
    var s = 34, Hh = Math.max.apply(null, cot), than = '', toa = function (v) { return [(20 + v[0] * s).toFixed(1), (20 + (Hh - v[1]) * s).toFixed(1)]; };
    than += '<polygon points="' + P.map(function (v) { return toa(v).join(','); }).join(' ') + '" fill="#fff3bf" stroke="' + NET + '" stroke-width="2.500" data-hinh="' + P.map(function (v) { return v.join(','); }).join(' ') + '"/>';
    for (i = 0; i < cot.length; i++) for (var j = 0; j < cot[i]; j++) than += '<rect x="' + (20 + i * s) + '" y="' + (20 + (Hh - j - 1) * s) + '" width="' + s + '" height="' + s + '" fill="none" stroke="#e9d8a6" stroke-width="1"/>';
    than += '<circle cx="' + toa([0, 0])[0] + '" cy="' + toa([0, 0])[1] + '" r="4" fill="' + NET + '"/>' + chu(+toa([0, 0])[0] - 8, +toa([0, 0])[1] + 14, 'S', 13);
    dsDiem.forEach(function (Q, k) { var p = toa(Q); than += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#e03131" data-diem="' + CHU[k] + ':' + Q[0] + ',' + Q[1] + '"/>' + chu(+p[0] + 10, +p[1] - 6, CHU[k], 13); });
    return {
      vi: 'Hình bên được ghép từ các hình vuông bằng nhau. Mai muốn kẻ một đoạn thẳng từ điểm S tới một trong các điểm A, B, C, D, E để chia hình thành hai phần có diện tích bằng nhau. Mai phải nối S với điểm nào?',
      en: 'The shape is made of identical squares. Mai wants to draw a straight line from S to one of the points A, B, C, D, E dividing the shape into two parts of equal area. Which point should she join to S?',
      hinh: svg(50 + cot.length * s, 50 + Hh * s, than, 'Hình bậc thang ghép từ ô vuông, điểm S và năm điểm A đến E trên biên'),
      gt: 'Hình có ' + S2 + ' ô nên mỗi phần phải có ' + S2 / 2 + ' ô. Với mỗi điểm, phần nằm dưới đoạn thẳng gồm một số ô nguyên cộng với một tam giác (diện tích bằng nửa tích hai cạnh góc vuông). Chỉ khi nối S với ' + CHU[dap] + ' thì phần đó đúng ' + S2 / 2 + ' ô.',
      opts: ['A', 'B', 'C', 'D', 'E'], dung: dap
    };
  });

  them('Diện tích theo tỉ lệ hình vuông', function (R) {
    var vi, en, gt, kq, sai, hinh;
    if (!R.cao) {
      if (R.n(0, 1)) {
        var lan = R.n(1, 2), S = R.chon([36, 64, 100, 144, 196, 256, 400]) * (lan === 2 ? 1 : 1); kq = S / Math.pow(2, lan);
        var than = '<rect x="10" y="10" width="140" height="140" ' + net('#ffffff', 2) + '/><polygon points="80,10 150,80 80,150 10,80" ' + net(lan === 1 ? '#a5d8ff' : '#ffffff', 2) + '/>' + (lan === 2 ? '<rect x="45" y="45" width="70" height="70" ' + net('#a5d8ff', 2) + '/>' : '');
        vi = 'Cô vẽ một hình vuông có diện tích ' + S + ' cm². Nối trung điểm các cạnh được một hình vuông nhỏ hơn' + (lan === 2 ? ', rồi lại nối trung điểm các cạnh của hình vuông nhỏ đó được hình vuông tô màu' : ' (tô màu)') + '. Diện tích hình vuông tô màu là bao nhiêu xăng-ti-mét vuông?';
        en = 'A square has area ' + S + ' cm². Joining the midpoints of its sides gives a smaller square' + (lan === 2 ? '; joining the midpoints of that square gives the shaded square' : ' (shaded)') + '. What is the area of the shaded square in cm²?';
        gt = 'Nối trung điểm các cạnh chia hình vuông thành hình vuông ở giữa và 4 tam giác góc; gấp 4 tam giác vào trong thì phủ kín đúng hình vuông giữa, nên hình vuông mới có diện tích bằng một nửa. ' + (lan === 2 ? 'Làm hai lần: ' + S + ' : 2 : 2 = ' + kq : S + ' : 2 = ' + kq) + ' cm².';
        sai = [S / 4 === kq ? S / 2 : S / 4, S / 3, kq * 2 - 4, Math.round(S / 8)].map(Math.round);
        hinh = svg(160, 160, than, 'Hình vuông và hình vuông nối trung điểm các cạnh');
        return cauSo(R, { vi: vi, en: en, gt: gt, hinh: hinh }, kq, sai);
      }
      var k = R.n(2, 9);
      vi = 'Có hai loại tờ giấy hình vuông. Chu vi tờ lớn gấp ' + k + ' lần chu vi tờ nhỏ. Cần bao nhiêu tờ nhỏ để phủ kín một tờ lớn (không chồng lên nhau)?';
      en = 'There are two sizes of square sheets. The perimeter of a large sheet is ' + k + ' times that of a small one. How many small sheets are needed to cover one large sheet without overlapping?';
      gt = 'Chu vi gấp ' + k + ' lần thì cạnh gấp ' + k + ' lần. Tờ lớn chia được thành ' + k + ' hàng, mỗi hàng ' + k + ' tờ nhỏ: ' + k + ' × ' + k + ' = ' + k * k + ' tờ.';
      return cauSo(R, { vi: vi, en: en, gt: gt }, k * k, [k, 4 * k, 2 * k, k * k * 4, k * k / 2]);
    }
    var n = R.chon([2, 3]), a = n * R.chon([2, 3, 4, 5, 6]), lan2 = 0, P;
    var dinh = []; for (var t = 0; t <= n; t++) { dinh.push([t, 0]); dinh.push([t, n]); if (t > 0 && t < n) { dinh.push([0, t]); dinh.push([n, t]); } }
    while (lan2++ < 300) {
      var m = R.n(3, 4); P = R.tron(dinh).slice(0, m);
      var cx = n / 2, cy = n / 2; P.sort(function (u, v) { return Math.atan2(u[1] - cy, u[0] - cx) - Math.atan2(v[1] - cy, v[0] - cx); });
      var d = dtDa(P), thang = P.some(function (u, i) { var v = P[(i + 1) % m], w = P[(i + 2) % m]; return (v[0] - u[0]) * (w[1] - v[1]) - (v[1] - u[1]) * (w[0] - v[0]) === 0; });
      if (thang || d < 1 || d * 2 === n * n || d === n * n) continue;
      kq = d * a * a / (n * n); if (kq === Math.floor(kq)) break;
    }
    var s2 = 180 / n, than2 = '<rect x="12" y="12" width="180" height="180" ' + net('#ffffff', 2) + '/>' + veDa(P, s2, 12, 12, '#ffa8a8', ' data-da="' + P.map(function (v) { return v.join(','); }).join(' ') + '"');
    dinh.forEach(function (v) { than2 += '<circle cx="' + (12 + v[0] * s2) + '" cy="' + (12 + v[1] * s2) + '" r="3.500" fill="' + NET + '"/>'; });
    vi = 'Hình vuông cạnh ' + a + ' cm. Các chấm chia mỗi cạnh thành ' + n + ' phần bằng nhau. Phần tô màu có các đỉnh là các chấm hoặc đỉnh hình vuông. Diện tích phần tô màu là bao nhiêu xăng-ti-mét vuông?';
    en = 'The square has side ' + a + ' cm. The dots divide each side into ' + n + ' equal parts. The shaded shape has its corners at dots or corners of the square. What is its area in cm²?';
    gt = 'Mỗi phần nhỏ dài ' + a / n + ' cm. Bao phần tô trong hình vuông, lấy diện tích hình vuông (' + a * a + ' cm²) trừ đi các tam giác vuông (và hình thang) nằm ngoài phần tô, mỗi tam giác tính bằng nửa tích hai cạnh góc vuông. Phần tô có diện tích ' + kq + ' cm².';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(204, 204, than2, 'Hình vuông có các điểm chia cạnh và phần tô màu') }, kq, [a * a / 2, kq + a / n, kq * 2, a * a - kq, Math.round(kq * 3 / 2)]);
  });

  them('Diện tích các hình chữ nhật trong hình lớn', function (R) {
    var c = R.cao ? 3 : 2, w = [], h = [R.n(2, 7), R.n(2, 7)], i, j, lan = 0, biet, hoi, kq;
    for (i = 0; i < c; i++) w.push(R.n(2, 8));
    var o = []; for (j = 0; j < 2; j++) for (i = 0; i < c; i++) o.push([j, i]);
    function giai(biet, hoi) { // các ô đã biết nối liền mọi hàng, mọi cột thì ô còn lại xác định duy nhất
      var cha = {}; function goc(x) { while (cha[x] !== undefined) x = cha[x]; return x; }
      biet.forEach(function (k) { var a = goc('h' + k[0]), b = goc('c' + k[1]); if (a !== b) cha[a] = b; });
      var g = goc('h0'); var ok = ['h1'].concat(day(0, c - 1).map(function (x) { return 'c' + x; })).every(function (x) { return goc(x) === g; });
      return ok ? [String(w[hoi[1]] * h[hoi[0]])] : []; }
    while (lan++ < 100) {
      biet = R.tron(o).slice(0, c === 2 ? 3 : 4); hoi = o.filter(function (k) { return biet.indexOf(k) < 0; })[0];
      if (c === 3) { var cot = {}; biet.forEach(function (k) { cot[k[1]] = 1; }); if (Object.keys(cot).length < 3) continue; }
      var g = giai(biet, hoi); if (g.length === 1) { kq = +g[0]; break; }
    }
    if (kq === undefined) return null;
    var s = 20, than = '', x0 = 10, tx = [x0]; for (i = 0; i < c; i++) tx.push(tx[i] + w[i] * s);
    var ty = [10, 10 + h[0] * s, 10 + (h[0] + h[1]) * s];
    o.forEach(function (k) { var laHoi = k === hoi, laBiet = biet.indexOf(k) >= 0; than += '<rect x="' + tx[k[1]] + '" y="' + ty[k[0]] + '" width="' + w[k[1]] * s + '" height="' + h[k[0]] * s + '" ' + net(laHoi ? '#ffe066' : '#e7f5ff', 2) + '/>' + (laBiet || laHoi ? chu(tx[k[1]] + w[k[1]] * s / 2, ty[k[0]] + h[k[0]] * s / 2 + 6, laHoi ? '?' : (w[k[1]] * h[k[0]]) + ' cm²', 13, ' data-o="' + k.join(',') + '"') : ''); });
    var vi = 'Một hình chữ nhật lớn được chia thành ' + (2 * c) + ' hình chữ nhật nhỏ bởi các đường thẳng song song với các cạnh. Diện tích một số hình chữ nhật nhỏ được ghi trong hình. Hình chữ nhật có dấu ? có diện tích bao nhiêu xăng-ti-mét vuông?';
    var en = 'A large rectangle is divided into ' + (2 * c) + ' smaller rectangles by lines parallel to its sides. Some areas are shown. What is the area of the rectangle marked ? in cm²?';
    var gt = 'Hai hình cùng hàng có chung chiều cao nên tỉ số diện tích bằng tỉ số chiều rộng; hai hình cùng cột có chung chiều rộng. Từ các diện tích đã biết suy ra tỉ số các cạnh, diện tích ô có dấu ? là ' + kq + ' cm².';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(tx[c] + 12, ty[2] + 12, than, 'Hình chữ nhật lớn chia thành các hình chữ nhật nhỏ có ghi diện tích') }, kq, [kq + 2, kq - 2, kq + 4, Math.round(kq * 1.5)]);
  });

  them('Chu vi khi cắt bớt góc', function (R) {
    var vi, en, gt, kq, sai, than, a, c, i;
    if (!R.cao) {
      a = R.n(6, 12); c = R.n(Math.max(1, Math.floor(a / 5)), Math.floor(a / 3)); var cat = 4 * c * c, con = a * a - cat; kq = 4 * a;
      vi = 'Từ một tờ giấy hình vuông, Hằng cắt đi bốn hình vuông bằng nhau ở bốn góc, còn lại một hình chữ thập. Tổng diện tích phần cắt đi là ' + cat + ' cm², diện tích hình chữ thập là ' + con + ' cm². Chu vi hình chữ thập là bao nhiêu xăng-ti-mét?';
      en = 'Hang cuts four identical squares from the corners of a square sheet, leaving a cross. The cut-off area is ' + cat + ' cm² and the cross has area ' + con + ' cm². What is the perimeter of the cross in cm?';
      gt = 'Tờ giấy ban đầu có diện tích ' + cat + ' + ' + con + ' = ' + a * a + ' cm² nên cạnh dài ' + a + ' cm. Cắt một hình vuông ở góc thì bớt hai đoạn trên mép nhưng thêm hai đoạn bằng thế vào trong, chu vi không đổi. Chu vi hình chữ thập bằng chu vi hình vuông: 4 × ' + a + ' = ' + kq + ' cm.';
      sai = [4 * a - 8 * c, 4 * a + 8 * c, con, 4 * (a - 2 * c)];
      than = '<polygon points="' + [[c, 0], [a - c, 0], [a - c, c], [a, c], [a, a - c], [a - c, a - c], [a - c, a], [c, a], [c, a - c], [0, a - c], [0, c], [c, c]].map(function (v) { return (10 + v[0] * 150 / a).toFixed(1) + ',' + (10 + v[1] * 150 / a).toFixed(1); }).join(' ') + '" ' + net('#d3f9d8', 2) + '/>';
      [[0, 0], [a - c, 0], [0, a - c], [a - c, a - c]].forEach(function (v) { than += '<rect x="' + (10 + v[0] * 150 / a).toFixed(1) + '" y="' + (10 + v[1] * 150 / a).toFixed(1) + '" width="' + (c * 150 / a).toFixed(1) + '" height="' + (c * 150 / a).toFixed(1) + '" fill="#ced4da" stroke="' + NET + '" stroke-width="1.200" stroke-dasharray="4 3"/>'; });
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(170, 170, than, 'Hình vuông bị cắt bốn góc thành hình chữ thập') }, kq, sai);
    }
    if (R.n(0, 1)) {
      var W = R.n(6, 9) * 2, Hh = R.n(4, 7) * 2, k = R.n(3, 4), goc = R.tron([[0, 0], [W, 0], [W, Hh], [0, Hh]]).slice(0, k), nh = goc.map(function (g) { return [g[0], g[1], R.n(1, 3) * 2, R.n(1, 3) * 2]; });
      if (nh.some(function (a1, i) { return nh.some(function (b1, j) { return j > i && Math.abs(a1[0] - b1[0]) < (a1[2] + b1[2]) / 2 + 1 && Math.abs(a1[1] - b1[1]) < (a1[3] + b1[3]) / 2 + 1; }); })) return null;
      var P = 2 * (W + Hh), Sn = nh.reduce(function (t, x) { return t + 2 * (x[2] + x[3]); }, 0); kq = P + Sn / 2;
      var tl2 = 220 / (W + 6), ox = 3 * tl2 + 10, oy = 3 * tl2 + 10, hcn = [[0, 0, W, Hh]].concat(nh.map(function (x) { return [x[0] - x[2] / 2, x[1] - x[3] / 2, x[0] + x[2] / 2, x[1] + x[3] / 2]; }));
      var trong = function (x, y) { return hcn.some(function (q) { return x > q[0] && x < q[2] && y > q[1] && y < q[3]; }); }, vien = '';
      for (var gx = -3; gx <= W + 3; gx++) for (var gy = -3; gy <= Hh + 3; gy++) { if (trong(gx + 0.5, gy + 0.5) !== trong(gx + 0.5, gy - 0.5)) vien += 'M' + (ox + gx * tl2).toFixed(1) + ' ' + (oy + gy * tl2).toFixed(1) + 'h' + tl2.toFixed(1); if (trong(gx + 0.5, gy + 0.5) !== trong(gx - 0.5, gy + 0.5)) vien += 'M' + (ox + gx * tl2).toFixed(1) + ' ' + (oy + gy * tl2).toFixed(1) + 'v' + tl2.toFixed(1); }
      than = hcn.map(function (q, i) { return '<rect x="' + (ox + q[0] * tl2).toFixed(1) + '" y="' + (oy + q[1] * tl2).toFixed(1) + '" width="' + ((q[2] - q[0]) * tl2).toFixed(1) + '" height="' + ((q[3] - q[1]) * tl2).toFixed(1) + '" fill="' + (i ? '#ffe8cc' : '#e7f5ff') + '" fill-opacity=".7" stroke="#868e96" stroke-width="1"/>'; }).join('') + '<path d="' + vien + '" stroke="' + NET + '" stroke-width="3.500" stroke-linecap="square"/>';
      [['A', 0, 0], ['B', W, 0], ['C', W, Hh], ['D', 0, Hh]].forEach(function (v) { than += chu((ox + v[1] * tl2 + (v[1] ? 9 : -9)).toFixed(1), (oy + v[2] * tl2 + (v[2] ? 14 : -5)).toFixed(1), v[0], 11); });
      vi = 'Hình chữ nhật ABCD có chu vi ' + P + ' cm. Có ' + k + ' hình chữ nhật nhỏ được đặt sao cho tâm của mỗi hình nằm ở một đỉnh của ABCD và các cạnh song song với cạnh của ABCD (như hình). Tổng chu vi ' + k + ' hình chữ nhật nhỏ là ' + Sn + ' cm. Đường viền đậm bao quanh cả hình dài bao nhiêu xăng-ti-mét?';
      en = 'Rectangle ABCD has perimeter ' + P + ' cm. ' + k + ' small rectangles are placed with their centres at vertices of ABCD and sides parallel to ABCD (see picture). Their perimeters add up to ' + Sn + ' cm. How long is the thick outline of the whole figure in cm?';
      gt = 'Hình chữ nhật nhỏ có tâm ở đỉnh nên một phần tư của nó nằm trong ABCD. Đường viền đậm bỏ đi một phần tư chu vi mỗi hình nhỏ khỏi chu vi ABCD (phần cạnh ABCD bị che) và thêm ba phần tư chu vi mỗi hình nhỏ (phần nằm ngoài). Vậy dài: ' + P + ' + ' + Sn + ' : 2 = ' + kq + ' cm.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(Math.ceil(2 * ox + W * tl2), Math.ceil(2 * oy + Hh * tl2), '<g data-hcn="' + hcn.map(function (q) { return q.join(','); }).join(' ') + '">' + than + '</g>', 'Hình chữ nhật ABCD và các hình chữ nhật nhỏ ở đỉnh') }, kq, [P + Sn, P + Sn * 3 / 4, P, P + Sn / 4]);
    }
    var lan = 0, cs;
    a = R.n(9, 16); cs = [0, 0, 0, 0].map(function () { return R.n(1, Math.floor(a / 3)); });
    var sq = cs.reduce(function (s, v) { return s + v * v; }, 0), Wt = a * a - sq;
    kq = 4 * a + 2 * cs.reduce(function (s, v) { return s + v; }, 0);
    var tl = 170 / a, x0 = 10, y0 = 10, p = [], k = [];
    // mỗi cạnh có một hình vuông khuyết ở giữa
    var vt = cs.map(function (v) { return Math.floor((a - v) / 2); });
    p = [[0, 0], [vt[0], 0], [vt[0], cs[0]], [vt[0] + cs[0], cs[0]], [vt[0] + cs[0], 0], [a, 0], [a, vt[1]], [a - cs[1], vt[1]], [a - cs[1], vt[1] + cs[1]], [a, vt[1] + cs[1]], [a, a], [a - vt[2], a], [a - vt[2], a - cs[2]], [a - vt[2] - cs[2], a - cs[2]], [a - vt[2] - cs[2], a], [0, a], [0, a - vt[3]], [cs[3], a - vt[3]], [cs[3], a - vt[3] - cs[3]], [0, a - vt[3] - cs[3]]];
    than = '<polygon points="' + p.map(function (v) { return (x0 + v[0] * tl).toFixed(1) + ',' + (y0 + v[1] * tl).toFixed(1); }).join(' ') + '" ' + net('#ffffff', 2) + ' data-hinh="' + p.map(function (v) { return v.join(','); }).join(' ') + '"/>';
    [[vt[0], 0, cs[0]], [a - cs[1], vt[1], cs[1]], [a - vt[2] - cs[2], a - cs[2], cs[2]], [0, a - vt[3] - cs[3], cs[3]]].forEach(function (q) { than += '<rect x="' + (x0 + q[0] * tl).toFixed(1) + '" y="' + (y0 + q[1] * tl).toFixed(1) + '" width="' + (q[2] * tl).toFixed(1) + '" height="' + (q[2] * tl).toFixed(1) + '" fill="#adb5bd"/>' + chu((x0 + (q[0] + q[2] / 2) * tl).toFixed(1), (y0 + (q[1] + q[2] / 2) * tl + 5).toFixed(1), String(q[2]), 12); });
    vi = 'Từ một hình vuông lớn, Chính cắt đi bốn hình vuông nhỏ màu xám (số trong mỗi hình vuông xám là độ dài cạnh của nó, tính bằng cm). Phần màu trắng còn lại có diện tích ' + Wt + ' cm². Chu vi phần màu trắng là bao nhiêu xăng-ti-mét?';
    en = 'Chinh cuts four small grey squares out of a big square (the numbers are their side lengths in cm). The white shape left has an area of ' + Wt + ' cm². What is the perimeter of the white shape in cm?';
    gt = 'Bốn hình vuông xám có tổng diện tích ' + cs.map(function (v) { return v + ' × ' + v; }).join(' + ') + ' = ' + sq + ' cm², nên hình vuông lớn có diện tích ' + Wt + ' + ' + sq + ' = ' + a * a + ' cm², cạnh ' + a + ' cm. Mỗi chỗ khuyết bỏ đi một đoạn bằng cạnh hình vuông xám nhưng thêm ba đoạn như thế, tức thêm hai lần cạnh. Chu vi: 4 × ' + a + ' + 2 × (' + cs.join(' + ') + ') = ' + kq + ' cm.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(190, 190, than, 'Hình vuông lớn bị khuyết bốn hình vuông nhỏ ở các cạnh') }, kq, [4 * a, kq - cs.reduce(function (s, v) { return s + v; }, 0), kq + 4, 4 * a + 4 * cs.reduce(function (s, v) { return s + v; }, 0)]);
  });

  them('Bốn điểm trên một đường thẳng', function (R) {
    var vi, en, gt, kq;
    if (!R.cao) {
      var lan = 0, d, xa, cau;
      while (lan++ < 200) {
        var x = [0, R.n(-6, 6), 0, 0]; x[2] = x[1] + R.chon([-1, 1]) * R.n(1, 6); x[3] = x[2] + R.chon([-1, 1]) * R.n(1, 6);
        d = [Math.abs(x[1] - x[0]), Math.abs(x[2] - x[1]), Math.abs(x[3] - x[2]), Math.abs(x[3] - x[0])];
        if (d.some(function (v) { return v === 0; }) || new Set(x).size < 4) continue;
        // mọi cách đặt thoả bốn khoảng cách: cặp xa nhất
        var ds = {};
        [-1, 1].forEach(function (s1) { [-1, 1].forEach(function (s2) { [-1, 1].forEach(function (s3) { var y = [0, s1 * d[0]]; y.push(y[1] + s2 * d[1]); y.push(y[2] + s3 * d[2]); if (Math.abs(y[3]) !== d[3] || new Set(y).size < 4) return; var mn = y.indexOf(Math.min.apply(null, y)), mx = y.indexOf(Math.max.apply(null, y)); ds['ABCD'[Math.min(mn, mx)] + ' và ' + 'ABCD'[Math.max(mn, mx)]] = 1; }); }); });
        var k = Object.keys(ds); if (k.length === 1) { kq = k[0]; break; }
      }
      if (!kq) return null;
      vi = 'Bốn điểm A, B, C, D nằm trên một đường thẳng (không nhất thiết theo thứ tự đó) sao cho AB = ' + d[0] + ' cm, BC = ' + d[1] + ' cm, CD = ' + d[2] + ' cm, DA = ' + d[3] + ' cm. Hai điểm nào cách xa nhau nhất?';
      en = 'Four points A, B, C, D lie on a line (not necessarily in this order) with AB = ' + d[0] + ', BC = ' + d[1] + ', CD = ' + d[2] + ', DA = ' + d[3] + ' cm. Which two points are farthest apart?';
      gt = 'Đặt A ở vị trí 0, B cách A ' + d[0] + ' cm về một phía, rồi thử C ở hai phía của B, D ở hai phía của C, giữ các cách đặt có DA = ' + d[3] + ' cm. Mọi cách đặt hợp lệ đều cho hai điểm ngoài cùng là ' + kq + '.';
      var pa = ['A và B', 'A và C', 'A và D', 'B và C', 'B và D', 'C và D'].filter(function (v) { return v !== kq; });
      return cauChu(R, { vi: vi, en: en, gt: gt }, kq, R.tron(pa).slice(0, 4));
    }
    var lan2 = 0, kc, an;
    while (lan2++ < 300) {
      var b = R.n(1, 8), c = R.n(b + 1, 14), e = R.n(c + 1, 18), p = [0, b, c, e];
      kc = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) kc.push(p[j] - p[i]); kc.sort(function (u, v) { return u - v; });
      if (new Set(kc).size < 6) continue;
      an = R.n(1, 4);
      var nghiem = {};
      for (var B = 1; B < e; B++) for (var C = B + 1; C < e; C++) { var q = [0, B, C, kc[5]], k2 = []; for (i = 0; i < 4; i++) for (j = i + 1; j < 4; j++) k2.push(q[j] - q[i]); k2.sort(function (u, v) { return u - v; }); if (k2.every(function (v, t) { return t === an || v === kc[t]; }) && new Set(k2).size === 6) nghiem[k2[an]] = 1; }
      if (Object.keys(nghiem).length === 1) { kq = kc[an]; break; }
    }
    if (kq === undefined) return null;
    var hien = kc.map(function (v, t) { return t === an ? 'k' : v; }).join(', ');
    vi = 'Bốn điểm nằm trên một đường thẳng. Sáu khoảng cách giữa từng cặp điểm, xếp từ nhỏ đến lớn, là: ' + hien + ' (cm). Giá trị của k là bao nhiêu?';
    en = 'Four points lie on a line. The six distances between them, in increasing order, are ' + hien + '. What is k?';
    gt = 'Khoảng cách lớn nhất ' + kc[5] + ' là giữa hai điểm ngoài cùng. Hai điểm ở giữa cách hai đầu những khoảng có tổng bằng ' + kc[5] + ' (ví dụ ' + kc[0] + ' + ' + (kc[5] - kc[0]) + ' hoặc …). Thử đặt các điểm cho khớp các khoảng đã biết, được k = ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq + 1, kq - 1, kc[5] - kq, kq + 2]);
  });

  them('Vẽ hình không nhấc bút', function (R) {
    var lan = 0, cot = R.cao ? 3 : 2, hang = 2, w, h, V, E, kq, tong;
    while (lan++ < 300) {
      w = []; h = []; for (var i = 0; i < cot; i++) w.push(R.n(1, 4)); for (i = 0; i < hang; i++) h.push(R.n(1, 3));
      V = []; for (var r = 0; r <= hang; r++) for (var c = 0; c <= cot; c++) V.push([r, c]);
      var id = function (r, c) { return r * (cot + 1) + c; };
      var tat = []; for (r = 0; r <= hang; r++) for (c = 0; c < cot; c++) tat.push([id(r, c), id(r, c + 1), w[c]]); for (r = 0; r < hang; r++) for (c = 0; c <= cot; c++) tat.push([id(r, c), id(r + 1, c), h[r]]);
      E = tat.filter(function () { return R.n(0, 9) < 8; });
      var bac = V.map(function () { return 0; }); E.forEach(function (e) { bac[e[0]]++; bac[e[1]]++; });
      var dung = V.map(function (v, k) { return bac[k] > 0; }), goc = dung.indexOf(true), da = {}, st = [goc]; da[goc] = 1;
      while (st.length) { var u = st.pop(); E.forEach(function (e) { var v2 = e[0] === u ? e[1] : e[1] === u ? e[0] : -1; if (v2 >= 0 && !da[v2]) { da[v2] = 1; st.push(v2); } }); }
      if (dung.some(function (x, k) { return x && !da[k]; })) continue;
      var le = V.map(function (v, k) { return k; }).filter(function (k) { return bac[k] % 2; });
      if (le.length < (R.cao ? 6 : 4)) continue;
      // khoảng cách ngắn nhất giữa các đỉnh
      var n = V.length, D = [];
      for (i = 0; i < n; i++) { D.push([]); for (var j = 0; j < n; j++) D[i].push(i === j ? 0 : Infinity); }
      E.forEach(function (e) { D[e[0]][e[1]] = Math.min(D[e[0]][e[1]], e[2]); D[e[1]][e[0]] = Math.min(D[e[1]][e[0]], e[2]); });
      for (var k = 0; k < n; k++) for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
      var pm = function (ds) { if (!ds.length) return 0; var best = Infinity; for (var t = 1; t < ds.length; t++) { var x = D[ds[0]][ds[t]] + pm(ds.slice(1, t).concat(ds.slice(t + 1))); if (x < best) best = x; } return best; };
      var them_ = Infinity; for (var a1 = 0; a1 < le.length; a1++) for (var a2 = a1 + 1; a2 < le.length; a2++) { var x2 = pm(le.filter(function (x, t) { return t !== a1 && t !== a2; })); if (x2 < them_) them_ = x2; }
      tong = E.reduce(function (s, e) { return s + e[2]; }, 0); kq = tong + them_;
      if (them_ > 0) break;
    }
    if (!kq || kq === tong) return null;
    var tl = 34, X = [14], Y = [14]; for (i = 0; i < cot; i++) X.push(X[i] + w[i] * tl); for (i = 0; i < hang; i++) Y.push(Y[i] + h[i] * tl);
    var than = '';
    E.forEach(function (e) { var p = V[e[0]], q = V[e[1]]; than += '<path d="M' + X[p[1]] + ' ' + Y[p[0]] + 'L' + X[q[1]] + ' ' + Y[q[0]] + '" stroke="' + NET + '" stroke-width="3" stroke-linecap="round" data-canh="' + e[0] + '-' + e[1] + '-' + e[2] + '"/>' + chu((X[p[1]] + X[q[1]]) / 2 + (p[1] === q[1] ? 9 : 0), (Y[p[0]] + Y[q[0]]) / 2 + (p[0] === q[0] ? -5 : 5), String(e[2]), 12); });
    var vi = 'Mona muốn vẽ hình bên mà không nhấc bút khỏi giấy. Độ dài các đoạn thẳng (cm) được ghi trên hình. Mona có thể bắt đầu ở bất kì đâu và được đi lại trên đoạn đã vẽ. Ngòi bút phải di chuyển ít nhất bao nhiêu xăng-ti-mét?';
    var en = 'Mona wants to draw the figure without lifting her pen. The lengths (cm) are shown. She can start anywhere and may go over segments more than once. What is the minimum distance the pen has to travel?';
    var gt = 'Tổng độ dài các đoạn là ' + tong + ' cm. Một hình vẽ được một nét liền mà không đi lại khi có không quá 2 điểm là đầu của một số lẻ đoạn. Hình này có ' + V.filter(function (v, k) { var b = 0; E.forEach(function (e) { if (e[0] === k || e[1] === k) b++; }); return b % 2; }).length + ' điểm như vậy, nên phải đi lại một số đoạn để ghép các điểm đó thành cặp (trừ điểm đầu và điểm cuối), chọn cách đi lại ngắn nhất thêm ' + (kq - tong) + ' cm. Ít nhất: ' + kq + ' cm.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(X[cot] + 24, Y[hang] + 24, than, 'Hình gồm các đoạn thẳng có ghi độ dài') }, kq, [tong, kq + 1, kq + 2, tong + (kq - tong) * 2]);
  });

  them('Độ dài đường gấp khúc trên lưới', function (R) {
    var n = 5, m = 7, lan = 0, duong, i, vi, en, gt, kq, canh;
    while (lan++ < 300) {
      if (!R.cao) { duong = [[R.n(0, 1), R.n(0, n)]]; var p = duong[0], buoc = R.n(6, 10), cu = null; for (i = 0; i < buoc; i++) { var d = R.chon([[1, 0], [0, 1], [0, -1]].filter(function (v) { return !cu || v[1] !== -cu[1] || v[0] !== 0; })), L = R.n(1, 2), q = [p[0] + d[0] * L, p[1] + d[1] * L]; if (q[0] > m || q[1] < 0 || q[1] > n) continue; duong.push(q); p = q; cu = d; } if (duong.length >= 6) break; }
      else { var ds = [], co = {}; var k = R.n(7, 11); ds.push([R.n(1, 3), R.n(1, 2)]); co[ds[0].join()] = 1; while (ds.length < k) { var o = R.chon(ds), dd = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), o2 = [o[0] + dd[0], o[1] + dd[1]]; if (o2[0] < 0 || o2[0] >= m || o2[1] < 0 || o2[1] >= n || co[o2.join()]) continue; co[o2.join()] = 1; ds.push(o2); } duong = ds; break; }
    }
    var s = 30, than = khungLuoi(n, m, s, 12, 12), mau;
    if (!R.cao) {
      canh = 0; for (i = 1; i < duong.length; i++) canh += Math.abs(duong[i][0] - duong[i - 1][0]) + Math.abs(duong[i][1] - duong[i - 1][1]);
      var dt = R.chon([1, 4, 9, 16, 25]), c = Math.sqrt(dt); kq = canh * c;
      than += '<path d="M' + duong.map(function (v) { return (12 + v[0] * s) + ' ' + (12 + v[1] * s); }).join('L') + '" fill="none" stroke="#e03131" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" data-duong="' + duong.map(function (v) { return v.join(','); }).join(' ') + '"/>';
      vi = 'Mỗi ô vuông nhỏ của lưới có diện tích ' + dt + ' cm². Đường gấp khúc màu đỏ dài bao nhiêu xăng-ti-mét?';
      en = 'Each small square of the grid has an area of ' + dt + ' cm². How long is the thick red line in cm?';
      gt = 'Ô vuông có diện tích ' + dt + ' cm² thì cạnh dài ' + c + ' cm. Đường đỏ đi qua ' + canh + ' cạnh ô vuông, dài ' + canh + ' × ' + c + ' = ' + kq + ' cm.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(m * s + 24, n * s + 24, than, 'Lưới ô vuông và đường gấp khúc') }, kq, [canh * dt, canh, kq + c, kq + 2 * c, canh * 4]);
    }
    if (R.n(0, 1)) { // gạch vuông nhiều cỡ, con rắn bò dọc theo mép gạch
      var GW = 7, GH = 4, gach = [], o2 = {}, lan3 = 0, x, y, k2;
      while (lan3++ < 50) { gach = []; o2 = {}; for (y = 0; y < GH; y++) for (x = 0; x < GW; x++) { if (o2[x + ',' + y] !== undefined) continue; var lon = 1; while (lon < 3 && x + lon < GW && y + lon < GH && (function (L) { for (var a2 = 0; a2 <= L; a2++) for (var b2 = 0; b2 <= L; b2++) if (o2[(x + a2) + ',' + (y + b2)] !== undefined) return false; return true; })(lon)) lon++; k2 = R.n(1, lon); for (var a3 = 0; a3 < k2; a3++) for (var b3 = 0; b3 < k2; b3++) o2[(x + a3) + ',' + (y + b3)] = gach.length; gach.push([x, y, k2]); }
        if (gach.some(function (g) { return g[2] === 1; }) && gach.filter(function (g) { return g[2] >= 2; }).length >= 2) break; }
      var bien = function (a4, b4) { var k4 = a4.join() + '|' + b4.join(); if (a4[0] === b4[0]) { var yy = Math.min(a4[1], b4[1]), xx = a4[0]; return xx === 0 || xx === GW || o2[(xx - 1) + ',' + yy] !== o2[xx + ',' + yy]; } var xx2 = Math.min(a4[0], b4[0]), yy2 = a4[1]; return yy2 === 0 || yy2 === GH || o2[xx2 + ',' + (yy2 - 1)] !== o2[xx2 + ',' + yy2]; };
      var ran = null, lan4 = 0;
      while (lan4++ < 300 && !ran) { var p0 = [R.n(0, GW), R.n(0, GH)], dd = [p0], da = {}; da[p0.join()] = 1; var L4 = R.n(10, 16); while (dd.length <= L4) { var cu = dd[dd.length - 1], tiep = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function (d) { return [cu[0] + d[0], cu[1] + d[1]]; }).filter(function (q) { return q[0] >= 0 && q[0] <= GW && q[1] >= 0 && q[1] <= GH && !da[q.join()] && bien(cu, q); }); if (!tiep.length) break; var q5 = R.chon(tiep); da[q5.join()] = 1; dd.push(q5); } if (dd.length > L4) ran = dd; }
      if (!ran) return null;
      var Pn = R.chon([8, 12, 16, 20, 40, 80]), dv = Pn / 4; kq = (ran.length - 1) * dv;
      than = '<g data-gach="' + gach.map(function (g) { return g.join(','); }).join(' ') + '">' + gach.map(function (g) { return '<rect x="' + (12 + g[0] * s) + '" y="' + (12 + g[1] * s) + '" width="' + g[2] * s + '" height="' + g[2] * s + '" ' + net('#fff4e6', 1.500) + '/>'; }).join('') + '</g>';
      than += '<path d="M' + ran.map(function (v) { return (12 + v[0] * s) + ' ' + (12 + v[1] * s); }).join('L') + '" fill="none" stroke="#2f9e44" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" data-duong="' + ran.map(function (v) { return v.join(','); }).join(' ') + '"/>';
      vi = 'Sân được lát bằng các viên gạch hình vuông có kích cỡ khác nhau. Viên gạch nhỏ nhất có chu vi ' + Pn + ' cm. Một con rắn nằm dọc theo mép các viên gạch (đường màu xanh). Con rắn dài bao nhiêu xăng-ti-mét?';
      en = 'A terrace is covered with square tiles of different sizes. The smallest tile has a perimeter of ' + Pn + ' cm. A snake lies along the edges of the tiles (green line). How long is the snake in cm?';
      gt = 'Cạnh viên gạch nhỏ nhất dài ' + Pn + ' : 4 = ' + dv + ' cm; các viên lớn có cạnh gấp 2 hoặc 3 lần. Đếm theo cạnh viên nhỏ nhất, con rắn dài ' + (ran.length - 1) + ' đoạn, tức ' + (ran.length - 1) + ' × ' + dv + ' = ' + kq + ' cm.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(GW * s + 24, GH * s + 24, than, 'Sân lát gạch vuông nhiều cỡ và con rắn') }, kq, [(ran.length - 1) * Pn, kq + dv * 2, kq - dv * 2, (ran.length - 1) * dv * 2]);
    }
    var tap = {}; duong.forEach(function (v) { tap[v.join()] = 1; }); canh = 0;
    duong.forEach(function (v) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!tap[(v[0] + d[0]) + ',' + (v[1] + d[1])]) canh++; }); });
    var P = R.chon([4, 8, 12, 16, 20]), c2 = P / 4; kq = canh * c2;
    duong.forEach(function (v) { than += '<rect x="' + (12 + v[0] * s) + '" y="' + (12 + v[1] * s) + '" width="' + s + '" height="' + s + '" fill="#ffc9c9" data-o="' + v.join(',') + '"/>'; });
    than += khungLuoi(n, m, s, 12, 12).replace('fill="#fff"', 'fill="none"');
    vi = 'Mỗi ô vuông nhỏ của lưới có chu vi ' + P + ' cm. Chu vi của hình tô màu là bao nhiêu xăng-ti-mét?';
    en = 'Each small square of the grid has a perimeter of ' + P + ' cm. What is the perimeter of the shaded shape in cm?';
    gt = 'Cạnh ô vuông dài ' + P + ' : 4 = ' + c2 + ' cm. Đi quanh mép hình tô màu, đếm được ' + canh + ' cạnh ô vuông. Chu vi: ' + canh + ' × ' + c2 + ' = ' + kq + ' cm.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(m * s + 24, n * s + 24, than, 'Hình tô màu trên lưới ô vuông') }, kq, [duong.length * P, kq + c2 * 2, kq - c2 * 2, canh * P]);
  });

  /* ----- mảnh ghép ô vuông ----- */
  function chuanM(ds) { var rm = Math.min.apply(null, ds.map(function (p) { return p[0]; })), cm = Math.min.apply(null, ds.map(function (p) { return p[1]; })); return ds.map(function (p) { return [p[0] - rm, p[1] - cm]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); }
  function bienThe(ds) { var kq = [], da = {}, m = ds; for (var f = 0; f < 2; f++) { for (var r = 0; r < 4; r++) { var c = chuanM(m), k = JSON.stringify(c); if (!da[k]) { da[k] = 1; kq.push(c); } m = m.map(function (p) { return [p[1], -p[0]]; }); } m = m.map(function (p) { return [p[0], -p[1]]; }); } return kq; }
  function lat(o, n, m, manh, toiDa) { // o: tập ô cần lát; manh: danh sách mảnh (mỗi mảnh dùng 1 lần, hoặc nhiều lần nếu toiDa)
    var o2 = {}; o.forEach(function (p) { o2[p.join()] = 1; });
    var bt = manh.map(bienThe);
    function dau() { var k = Object.keys(o2).filter(function (x) { return o2[x]; }).map(function (x) { return x.split(',').map(Number); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); return k[0]; }
    var best = Infinity, dung = manh.map(function () { return 0; });
    (function t(con, dem) {
      if (dem >= best) return; if (!con) { best = dem; return; }
      var f = dau();
      for (var i = 0; i < manh.length; i++) { if (!toiDa && dung[i]) continue; for (var b = 0; b < bt[i].length; b++) { var hinh = bt[i][b], g = hinh[0], ok = true, ps = hinh.map(function (p) { return [p[0] - g[0] + f[0], p[1] - g[1] + f[1]]; }); for (var j = 0; j < ps.length; j++) if (!o2[ps[j].join()]) { ok = false; break; } if (!ok) continue; ps.forEach(function (p) { o2[p.join()] = 0; }); dung[i]++; t(con - ps.length, dem + 1); dung[i]--; ps.forEach(function (p) { o2[p.join()] = 1; }); if (!toiDa && best < Infinity) return; } }
    })(o.length, 0);
    return best;
  }
  function veManh(ds, s, x0, y0, mau) { return ds.map(function (p) { return '<rect x="' + (x0 + p[1] * s) + '" y="' + (y0 + p[0] * s) + '" width="' + s + '" height="' + s + '" ' + net(mau, 1.500) + '/>'; }).join(''); }

  them('Ghép hình từ các mảnh', function (R) {
    var i;
    if (!R.cao) {
      var lan = 0, manh, thua, n = 4;
      while (lan++ < 200) {
        var gan = [], hat = R.tron(day(0, 15)).slice(0, 4); for (i = 0; i < 16; i++) gan.push(-1); hat.forEach(function (h, k) { gan[h] = k; });
        var vong = 0; while (gan.indexOf(-1) >= 0 && vong++ < 400) { var o = R.n(0, 15); if (gan[o] >= 0) continue; var ke = [o - 4, o + 4, o % 4 ? o - 1 : -1, o % 4 < 3 ? o + 1 : -1].filter(function (x) { return x >= 0 && x < 16 && gan[x] >= 0; }); if (ke.length) gan[o] = gan[R.chon(ke)]; }
        if (gan.indexOf(-1) >= 0) continue;
        manh = [0, 1, 2, 3].map(function (k) { var ds = []; gan.forEach(function (g, x) { if (g === k) ds.push([Math.floor(x / 4), x % 4]); }); return chuanM(ds); });
        if (manh.some(function (m) { return m.length < 2 || m.length > 6; })) continue;
        var giong = R.n(0, 3), sz = manh[giong].length, k2 = 0; thua = null;
        while (k2++ < 100) { var ds2 = [[0, 0]], co = { '0,0': 1 }; while (ds2.length < sz) { var p = R.chon(ds2), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]]; if (!co[q.join()]) { co[q.join()] = 1; ds2.push(q); } } var c2 = chuanM(ds2); if (manh.every(function (m) { return bienThe(m).every(function (b) { return JSON.stringify(b) !== JSON.stringify(c2); }); }) && Math.max.apply(null, c2.map(function (v) { return v[0]; })) < 4 && Math.max.apply(null, c2.map(function (v) { return v[1]; })) < 4) { thua = c2; break; } }
        if (!thua) continue;
        var vuong = []; for (i = 0; i < 16; i++) vuong.push([Math.floor(i / 4), i % 4]);
        if (manh.some(function (m, k) { return m.length === sz && lat(vuong, 4, 4, manh.filter(function (x, j) { return j !== k; }).concat([thua]), false) < Infinity; })) continue;
        break;
      }
      if (lan > 200) return null;
      var tat = R.tron(manh.concat([thua])), dI = tat.indexOf(thua), MAU = ['#ffc9c9', '#d0ebff', '#d3f9d8', '#fff3bf', '#e5dbff'];
      return cauHinh({
        vi: 'Có thể ghép bốn trong năm mảnh dưới đây thành một hình vuông 4 × 4 (được xoay, lật các mảnh). Mảnh nào không được dùng?',
        en: 'Four of these five pieces can form a 4 × 4 square (pieces may be turned over or rotated). Which piece is not used?',
        gt: 'Hình vuông có 16 ô. Tổng số ô của năm mảnh là ' + (16 + thua.length) + ', nên mảnh bị bỏ có ' + thua.length + ' ô. Có hai mảnh ' + thua.length + ' ô; thử ghép thì chỉ bỏ mảnh (' + CHU[dI] + ') mới lát kín được hình vuông.'
      }, tat.map(function (m, k) { return nho(110, 110, '<g data-manh="' + m.map(function (v) { return v.join(','); }).join(' ') + '">' + veManh(m, 22, 10, 10, MAU[k]) + '</g>', 'Mảnh ghép ' + m.length + ' ô'); }), dI);
    }
    var LOAI = R.chon([[[[0, 0], [0, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]]], [[[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]]], [[[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [0, 1], [1, 1], [1, 2]]]]);
    var lan2 = 0, o2, kq;
    while (lan2++ < 200) {
      var k = R.n(10, 14); o2 = [[2, 2]]; var co2 = { '2,2': 1 };
      while (o2.length < k) { var p2 = R.chon(o2), d2 = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q2 = [p2[0] + d2[0], p2[1] + d2[1]]; if (q2[0] < 0 || q2[0] > 4 || q2[1] < 0 || q2[1] > 5 || co2[q2.join()]) continue; co2[q2.join()] = 1; o2.push(q2); }
      kq = lat(o2, 5, 6, LOAI, true); if (kq < Infinity && kq >= 4) break; kq = null;
    }
    if (!kq) return null;
    var than = veManh(o2, 26, 10, 10, '#fff3bf'), x = 190;
    LOAI.forEach(function (m) { than += veManh(m, 16, x, 20, '#a5d8ff'); x += 16 * (Math.max.apply(null, m.map(function (v) { return v[1]; })) + 1) + 14; });
    return cauSo(R, {
      vi: 'Julio muốn ghép hình màu vàng bên trái từ các mảnh màu xanh (mỗi loại có rất nhiều mảnh, được xoay và lật, các mảnh không chồng lên nhau). Julio cần ít nhất bao nhiêu mảnh?',
      en: 'Julio wants to build the yellow shape on the left using the blue pieces (many of each, which may be rotated or turned over, without overlapping). What is the smallest number of pieces he needs?',
      hinh: svg(x + 10, 150, '<g data-hinh="' + o2.map(function (v) { return v.join(','); }).join(' ') + '" data-loai="' + LOAI.map(function (m) { return m.map(function (v) { return v.join(','); }).join(' '); }).join('|') + '">' + than + '</g>', 'Hình cần ghép và ba loại mảnh'),
      gt: 'Hình có ' + o2.length + ' ô. Muốn ít mảnh thì dùng nhiều mảnh to, nhưng các ô ở chỗ hẹp, chỗ lồi buộc phải dùng mảnh nhỏ. Thử lát từ những ô "khó" nhất trước, ít nhất cần ' + kq + ' mảnh.'
    }, kq, [kq + 1, kq - 1, Math.ceil(o2.length / 4), kq + 2]);
  });

  them('Hoàn thành tam giác lớn', function (R) {
    var lan = 0, tg, kq, n0;
    function chua(t, P, Q, n, xuoi) { var p = t[0], q = t[1], up = t[2]; if (xuoi) return p >= P && q >= Q && p + q <= P + Q + n - (up ? 1 : 2); return p + 1 <= P + n && q + 1 <= Q + n && (up ? p + q >= P + Q + n : p + q + 1 >= P + Q + n); }
    function nhoNhat(tg) { for (var n = 1; n <= 12; n++) for (var P = -12; P <= 12; P++) for (var Q = -12; Q <= 12; Q++) for (var x = 0; x < 2; x++) if (tg.every(function (t) { return chua(t, P, Q, n, x === 0); })) return n; return 99; }
    while (lan++ < 200) {
      var k = R.cao ? R.n(9, 13) : R.n(5, 8); tg = [[3, 3, 1]]; var co = { '3,3,1': 1 };
      while (tg.length < k) { var t = R.chon(tg), ke = t[2] ? [[t[0], t[1], 0], [t[0] - 1, t[1], 0], [t[0], t[1] - 1, 0]] : [[t[0], t[1], 1], [t[0] + 1, t[1], 1], [t[0], t[1] + 1, 1]], u = R.chon(ke); if (u[0] < 0 || u[1] < 0 || u[0] > 7 || u[1] > 7 || co[u.join()]) continue; co[u.join()] = 1; tg.push(u); }
      n0 = nhoNhat(tg); kq = n0 * n0 - tg.length; if (kq >= 3) break;
    }
    var s = 34, h = s * Math.sqrt(3) / 2, toa = function (p, q) { return [(20 + (p + q / 2) * s), (260 - q * h)]; };
    var than = '';
    tg.forEach(function (t) { var v = t[2] ? [[t[0], t[1]], [t[0] + 1, t[1]], [t[0], t[1] + 1]] : [[t[0] + 1, t[1]], [t[0], t[1] + 1], [t[0] + 1, t[1] + 1]]; than += '<polygon points="' + v.map(function (x) { return toa(x[0], x[1]).map(function (z) { return z.toFixed(1); }).join(','); }).join(' ') + '" ' + net('#ffd8a8', 1.800) + ' data-tg="' + t.join(',') + '"/>'; });
    var xs = [], ys = []; tg.forEach(function (t) { [[t[0], t[1]], [t[0] + 1, t[1]], [t[0], t[1] + 1], [t[0] + 1, t[1] + 1]].forEach(function (x) { var c = toa(x[0], x[1]); xs.push(c[0]); ys.push(c[1]); }); });
    var x0 = Math.min.apply(null, xs) - 12, y0 = Math.min.apply(null, ys) - 12, W = Math.max.apply(null, xs) - x0 + 12, H = Math.max.apply(null, ys) - y0 + 12;
    return cauSo(R, {
      vi: 'Clara muốn ghép một hình tam giác đều lớn từ các viên gạch hình tam giác đều nhỏ giống nhau. Bạn đã ghép một số viên như hình. Cần thêm ít nhất bao nhiêu viên gạch nữa để được một hình tam giác lớn?',
      en: 'Clara wants to build a big equilateral triangle from identical small triangular tiles. She has already put some tiles together as shown. What is the smallest number of additional tiles needed to complete a big triangle?',
      hinh: '<svg class="tm-hinh" viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + W.toFixed(1) + ' ' + H.toFixed(1) + '" width="' + W.toFixed(0) + '" height="' + H.toFixed(0) + '" role="img" aria-label="Các viên gạch tam giác đã ghép" xmlns="http://www.w3.org/2000/svg">' + than + '</svg>',
      gt: 'Tam giác đều lớn có cạnh gấp n lần cạnh viên gạch gồm n × n viên. Hình đã ghép cần nằm trọn trong tam giác lớn (tam giác lớn có thể quay đỉnh lên hoặc xuống). Tam giác nhỏ nhất chứa được có cạnh ' + n0 + ', gồm ' + n0 * n0 + ' viên, nên cần thêm ' + n0 * n0 + ' − ' + tg.length + ' = ' + kq + ' viên.'
    }, kq, [(n0 + 1) * (n0 + 1) - tg.length, n0 * n0, kq - 2 * n0 + 1 > 0 ? kq - 2 * n0 + 1 : kq + 3, kq + 2]);
  });

  them('Cắt hình bằng một nhát thẳng', function (R) {
    function da(n, lom) { // đa giác n đỉnh ngẫu nhiên quanh tâm (lom: có góc lõm)
      for (var k = 0; k < 200; k++) { var g = R.tron(day(0, 35)).slice(0, n).sort(function (a, b) { return a - b; }), p = g.map(function (t, i) { var r = (lom && i === 0) ? R.n(12, 20) : R.n(34, 44); return [Math.round(50 + r * Math.cos(t * Math.PI / 18)), Math.round(50 + r * Math.sin(t * Math.PI / 18))]; });
        var ok = g.every(function (t, i) { var d = (g[(i + 1) % n] - t + 36) % 36; return d >= 4 && d <= 16; }); if (!ok) continue;
        var thang = p.some(function (u, i) { var v = p[(i + 1) % n], w = p[(i + 2) % n]; return Math.abs((v[0] - u[0]) * (w[1] - v[1]) - (v[1] - u[1]) * (w[0] - v[0])) < 60; }); if (!thang) return p; }
      return null;
    }
    var duoc, khong, vi, en, gt;
    if (!R.cao) {
      khong = [da(R.n(5, 6), R.n(0, 1) === 1)]; duoc = [da(3, false), da(4, false), da(4, true), da(R.chon([3, 4]), false)];
      vi = 'Hình nào dưới đây KHÔNG thể cắt thành hai hình tam giác chỉ bằng một nhát cắt thẳng?';
      en = 'Which of the shapes can NOT be split into two triangles with a single straight cut?';
      gt = 'Hai tam giác ghép theo cạnh cắt thì được hình có nhiều nhất 4 đỉnh. Tam giác cắt từ một đỉnh xuống cạnh đối diện; tứ giác (kể cả tứ giác lõm) cắt theo đường chéo nằm bên trong. Hình có từ 5 đỉnh trở lên thì không thể.';
      var tat = [khong[0]].concat(duoc);
    } else {
      duoc = [da(4, true)]; khong = [da(5, false), da(5, true), da(6, false), da(6, R.n(0, 1) === 1)];
      vi = 'Hình nào dưới đây có thể cắt thành hai hình tam giác chỉ bằng một nhát cắt thẳng?';
      en = 'Which of the shapes can be split into two triangles with a single straight cut?';
      gt = 'Hai tam giác ghép theo cạnh cắt thì được hình có nhiều nhất 4 đỉnh, nên chỉ tam giác hoặc tứ giác cắt được. Bốn hình kia có 5 hoặc 6 đỉnh; hình còn lại là tứ giác lõm, cắt theo đường chéo nằm bên trong.';
      tat = [duoc[0]].concat(khong);
    }
    if (tat.some(function (p) { return !p; })) return null;
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({ vi: vi, en: en, gt: gt }, thu.map(function (t) { return nho(100, 100, '<polygon points="' + tat[t].map(function (v) { return v.join(','); }).join(' ') + '" ' + net('#b2f2bb', 2) + ' data-da="' + tat[t].map(function (v) { return v.join(','); }).join(' ') + '"/>', 'Một đa giác'); }), dI);
  });

  /* ===== Biến đổi hình và quan sát ===== */
  function bienLuoi(o, k) { // k: 0..7 (4 phép quay × có/không lật trái–phải)
    var m = o;
    for (var i = 0; i < (k & 3); i++) m = m[0].map(function (x, c) { return m.map(function (h) { return h[c]; }).reverse(); });
    if (k & 4) m = m.map(function (h) { return h.slice().reverse(); });
    return m;
  }
  function khoaLuoi(o) { return o.map(function (h) { return h.join(''); }).join('/'); }
  function veLuoiNho(o, s, mau) { var n = o.length, m = o[0].length; return nho(m * s + 8, n * s + 8, luoi(o, n, m, s, 4, 4, mau), 'Lưới ô vuông có ô tô màu'); }
  var MAU_O = { 1: '#4c6ef5', 2: '#fab005', 3: '#e03131' };

  var FONT = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 9: ['111', '101', '111', '001', '111'] };
  them('Nhìn từ phía sau', function (R) {
    if (!R.cao) {
      var so = String(R.n(1000, 9999)).replace(/8/g, '9'), o = [0, 1, 2, 3, 4].map(function (r) { return so.split('').map(function (d) { return FONT[d][r] + '0'; }).join('').slice(0, -1).split('').map(Number); });
      var dung = bienLuoi(o, 4), sai = [o, o.slice().reverse(), so.split('').reverse().map(function () { return 0; }) && [0, 1, 2, 3, 4].map(function (r) { return so.split('').reverse().map(function (d) { return FONT[d][r] + '0'; }).join('').slice(0, -1).split('').map(Number); }), [0, 1, 2, 3, 4].map(function (r) { return so.split('').map(function (d) { return FONT[d][r].split('').reverse().join('') + '0'; }).join('').slice(0, -1).split('').map(Number); })];
      var tat = [dung].concat(sai), k = tat.map(khoaLuoi);
      if (k.some(function (x, i) { return k.indexOf(x) !== i; })) return null;
      var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
      return cauHinh({
        vi: 'Andi xếp các viên gạch thành bức tường hiện số ' + so + ' (nhìn từ phía Andi như hình). Bình đứng ở phía bên kia bức tường. Bình nhìn thấy hình nào?',
        en: 'Andi built a wall showing the number ' + so + ' (as he sees it). Binh stands on the other side of the wall. What does Binh see?',
        hinh: svg(o[0].length * 12 + 8, 68, luoi(o, 5, o[0].length, 12, 4, 4, MAU_O), 'Bức tường hiện số ' + so),
        gt: 'Đứng phía sau thì thấy hình lật trái – phải: chữ số đầu tiên ở bên phải nhất và mỗi chữ số đều bị lật ngược trái – phải (nhưng không lộn ngược trên – dưới). Chỉ hình (' + CHU[dI] + ') đúng như vậy.'
      }, thu.map(function (t) { return veLuoiNho(tat[t], 9, MAU_O); }), dI, true);
    }
    // nâng cao: hai hoặc ba vòng móc vào nhau, nhìn từ phía sau
    var n = 3, MAU = R.tron(['#868e96', '#ffffff', '#f59f00']), tren = []; for (var i = 0; i < n - 1; i++) tren.push(R.n(0, 1)); // tren[i]: vòng i đè vòng i+1 ở chỗ giao phía trên
    function ve(tr, mauSx, rong) { var t = '', r = 26, cx = function (i) { return 34 + i * 38; };
      var ds = mauSx.map(function (m, i) { return '<circle cx="' + cx(i) + '" cy="38" r="' + r + '" fill="none" stroke="' + NET + '" stroke-width="11"/><circle cx="' + cx(i) + '" cy="38" r="' + r + '" fill="none" stroke="' + m + '" stroke-width="7"/>'; });
      t = ds.join('');
      for (var i = 0; i < tr.length; i++) { // vẽ lại cung của vòng nằm trên ở hai chỗ giao: trên (tr) và dưới (ngược lại)
        var a = cx(i), b = cx(i + 1), x = (a + b) / 2, y = Math.sqrt(r * r - (x - a) * (x - a));
        [[38 - y, tr[i] ? i : i + 1], [38 + y, tr[i] ? i + 1 : i]].forEach(function (g) { var c = cx(g[1]), goc = Math.atan2(g[0] - 38, x - c), g1 = goc - 0.35, g2 = goc + 0.35; var p = 'M' + (c + r * Math.cos(g1)).toFixed(1) + ' ' + (38 + r * Math.sin(g1)).toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + (c + r * Math.cos(g2)).toFixed(1) + ' ' + (38 + r * Math.sin(g2)).toFixed(1); t += '<path d="' + p + '" fill="none" stroke="' + NET + '" stroke-width="11"/><path d="' + p + '" fill="none" stroke="' + mauSx[g[1]] + '" stroke-width="7"/>'; });
      }
      return '<g data-vong="' + mauSx.join(',') + '|' + tr.join(',') + '">' + t + '</g>';
    }
    var mau = MAU.slice(0, n), rong = 34 + (n - 1) * 38 + 34;
    var doi = function (tr) { return tr.map(function (v) { return 1 - v; }); }, nguoc = function (a) { return a.slice().reverse(); };
    // phía sau: thứ tự vòng đảo ngược, chỗ giao trên: vòng nào đè đổi lại
    var sau = [nguoc(mau), nguoc(tren)], ds = [sau, [nguoc(mau), nguoc(doi(tren))], [mau, tren], [mau, doi(tren)], [nguoc(mau), [tren[0], 1 - tren[1]]], [[mau[1], mau[0], mau[2]], nguoc(tren)], [nguoc(mau), tren.map(function () { return 1; })]];
    var khoa = {}, tat2 = []; ds.forEach(function (d) { var k = d[0].join() + '|' + d[1].join(); if (!khoa[k]) { khoa[k] = 1; tat2.push(d); } });
    if (tat2.length < 5) return null; tat2 = tat2.slice(0, 5);
    var thu2 = R.tron([0, 1, 2, 3, 4]), dI2 = thu2.indexOf(0);
    return cauHinh({
      vi: 'Có ' + n + ' chiếc vòng lớn móc vào nhau. Phong đứng phía trước nhìn thấy các vòng như hình. Mai đứng phía sau các vòng. Mai nhìn thấy hình nào?',
      en: n + ' big rings are linked together. Phong, in front of the rings, sees them as in the picture. Mai is behind the rings. What does she see?',
      hinh: svg(rong, 76, ve(tren, mau), 'Các vòng móc vào nhau nhìn từ phía trước'),
      gt: 'Nhìn từ phía sau thì hình bị lật trái – phải (vòng bên trái thành vòng bên phải) và ở mỗi chỗ hai vòng giao nhau, vòng đang nằm trên sẽ thành nằm dưới. Hình (' + CHU[dI2] + ') thoả cả hai điều đó.'
    }, thu2.map(function (t) { return nho(rong, 76, ve(tat2[t][1], tat2[t][0]), 'Các vòng móc vào nhau'); }), dI2, true);
  });

  them('Xoay hình trên lưới', function (R) {
    var n = 4, o, lan = 0;
    while (lan++ < 100) { o = []; for (var r = 0; r < n; r++) { o.push([]); for (var c = 0; c < n; c++) o[r].push(R.n(0, 9) < 4 ? R.n(1, 2) : 0); } var k = {}; for (var t = 0; t < 8; t++) k[khoaLuoi(bienLuoi(o, t))] = 1; if (Object.keys(k).length === 8) break; }
    var vi, en, gt, dungK;
    if (!R.cao) { dungK = R.chon([1, 2, 3]); var ten = { 1: ['một phần tư vòng theo chiều kim đồng hồ', 'a quarter turn clockwise'], 2: ['nửa vòng', 'half a turn'], 3: ['một phần tư vòng ngược chiều kim đồng hồ', 'a quarter turn anticlockwise'] }[dungK];
      vi = 'Tấm thẻ được xoay ' + ten[0] + '. Sau khi xoay, tấm thẻ trông như hình nào?'; en = 'The card is turned ' + ten[1] + '. What does it look like afterwards?';
      gt = 'Theo dõi một ô góc dễ nhận ra: khi xoay ' + ten[0] + ', ô ở góc trên bên trái chuyển tới góc ' + { 1: 'trên bên phải', 2: 'dưới bên phải', 3: 'dưới bên trái' }[dungK] + '. Kiểm tra thêm một ô nữa thì chỉ có một hình đúng.';
    } else { var q = R.chon([[1, 'xoay một phần tư vòng theo chiều kim đồng hồ', 'turned a quarter turn clockwise'], [2, 'xoay nửa vòng', 'turned half a turn'], [3, 'xoay một phần tư vòng ngược chiều kim đồng hồ', 'turned a quarter turn anticlockwise']]);
      dungK = q[0] | 4;
      vi = 'Tấm kính trong suốt có hình như bên. Người ta ' + q[1] + ' rồi lật mặt sau lên (lật theo trục thẳng đứng). Lúc đó tấm kính trông như hình nào?'; en = 'The transparent card is ' + q[2] + ' and then flipped over about a vertical axis. What does it look like now?';
      gt = 'Làm lần lượt từng bước với một ô góc dễ nhận ra: sau khi xoay, ô đó tới một góc; lật trái – phải thì nó sang góc đối diện theo hàng ngang. Chỉ một hình có các ô ở đúng vị trí đó.';
    }
    var khac = R.tron([0, 1, 2, 3, 4, 5, 6, 7].filter(function (t) { return t !== dungK && t !== 0; })).slice(0, 4), tat = [dungK].concat(khac), thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({ vi: vi, en: en, gt: gt, hinh: svg(4 * 24 + 8, 4 * 24 + 8, luoi(o, 4, 4, 24, 4, 4, MAU_O), 'Tấm thẻ lưới 4 × 4 có ô tô màu') }, thu.map(function (t) { return veLuoiNho(bienLuoi(o, tat[t]), 18, MAU_O); }), dI);
  });

  them('Gấp giấy và đục lỗ', function (R) {
    var n = 4, lan = 0, nua, mo;
    function veGiay(o, s, gap) { var t = ''; var n2 = o.length, m2 = o[0].length; t += '<rect x="4" y="4" width="' + m2 * s + '" height="' + n2 * s + '" fill="#fff9db" stroke="' + NET + '" stroke-width="2"/>'; for (var r = 0; r < n2; r++) for (var c = 0; c < m2; c++) if (o[r][c]) t += '<circle cx="' + (4 + c * s + s / 2) + '" cy="' + (4 + r * s + s / 2) + '" r="' + (s * 0.28) + '" fill="#343a40"/>'; return '<g data-luoi="' + khoaLuoi(o) + '">' + t + (gap || '') + '</g>'; }
    var tron = R.cao;
    while (lan++ < 100) {
      var h = tron ? 2 : 4, w = 2; nua = []; for (var r = 0; r < h; r++) { nua.push([]); for (var c = 0; c < w; c++) nua[r].push(R.n(0, 9) < 4 ? 1 : 0); }
      if (nua.flat().filter(Boolean).length < 2) continue;
      // giấy gấp đôi theo đường dọc giữa (nửa phải gập sang trái); nâng cao: gấp tiếp theo đường ngang giữa (nửa dưới gập lên)
      var trai = tron ? nua.concat(nua.slice().reverse()) : nua;
      mo = trai.map(function (hg) { return hg.concat(hg.slice().reverse()); });
      var k = {}; for (var t = 0; t < 8; t++) k[khoaLuoi(bienLuoi(mo, t))] = 1; if (Object.keys(k).length < (tron ? 2 : 3)) continue;
      break;
    }
    if (lan > 100) return null;
    var sai = [mo.map(function (hg) { return hg.slice(0, 2).concat(hg.slice(0, 2)); }), mo.map(function (hg) { return hg.slice(0, 2).concat([0, 0]); }), bienLuoi(mo, 1), tron ? (function () { var t2 = nua.concat(nua); return t2.map(function (hg) { return hg.concat(hg.slice().reverse()); }); })() : mo.map(function (hg, r) { return r % 2 ? hg.slice().reverse() : hg; }), mo.slice().reverse().map(function (hg) { return hg.map(function (v) { return 1 - v; }); })];
    var tat = [mo], kh = [khoaLuoi(mo)]; sai.forEach(function (x) { if (kh.indexOf(khoaLuoi(x)) < 0 && tat.length < 5) { tat.push(x); kh.push(khoaLuoi(x)); } });
    if (tat.length < 5) return null;
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0), s = 22, gap = '<path d="M' + (4 + 2 * s) + ' 2V' + (6 + nua.length * s) + '" stroke="#e03131" stroke-width="2.500" stroke-dasharray="5 3"/>' + (tron ? '<path d="M2 ' + (4 + nua.length * s) + 'H' + (6 + 2 * s) + '" stroke="#e03131" stroke-width="2.500" stroke-dasharray="5 3"/>' : '');
    var hinh = svg(2 * s + 60, nua.length * s + 10, veGiay(nua, s, gap) + chu(2 * s + 30, nua.length * s / 2 + 8, tron ? '2 lần gấp' : 'nếp gấp', 10), 'Tờ giấy đã gấp và đục lỗ');
    return cauHinh({
      vi: tron ? 'Một tờ giấy hình vuông 4 × 4 ô được gấp đôi theo đường dọc ở giữa (nửa phải gập sang trái), rồi gấp đôi tiếp theo đường ngang ở giữa (nửa dưới gập lên trên). Sau đó đục lỗ như hình (phần giấy đã gấp, nếp gấp dọc ở bên phải, nếp gấp ngang ở dưới). Mở tờ giấy ra, ta được hình nào?' : 'Một tờ giấy hình vuông 4 × 4 ô được gấp đôi theo đường dọc ở giữa (nửa phải gập sang trái), rồi đục lỗ như hình (nếp gấp là đường đỏ bên phải). Mở tờ giấy ra, ta được hình nào?',
      en: tron ? 'A 4 × 4 square sheet is folded in half along the vertical middle line (right half onto left), then in half again along the horizontal middle line (bottom half up). Holes are punched as shown. What does the sheet look like when unfolded?' : 'A 4 × 4 square sheet is folded in half along the vertical middle line (right half onto left) and holes are punched as shown (the fold is the red line). What does it look like when unfolded?',
      hinh: hinh,
      gt: 'Mỗi lỗ đục xuyên qua mọi lớp giấy, nên khi mở ra, mỗi lần gấp sinh thêm lỗ đối xứng qua nếp gấp đó. ' + (tron ? 'Mở nếp gấp ngang trước: lỗ đối xứng lên – xuống; rồi mở nếp gấp dọc: lỗ đối xứng trái – phải. ' : 'Mở ra, các lỗ ở nửa phải là ảnh đối xứng của các lỗ ở nửa trái qua đường gấp. ') + 'Hình (' + CHU[dI] + ') đúng.'
    }, thu.map(function (t) { return nho(4 * 16 + 8, 4 * 16 + 8, veGiay(tat[t], 16), 'Tờ giấy mở ra với các lỗ'); }), dI);
  });

  them('Chồng hai tấm trong suốt', function (R) {
    var n = R.cao ? 4 : 3, a, b, lan = 0;
    function ngau() { var o = []; for (var r = 0; r < n; r++) { o.push([]); for (var c = 0; c < n; c++) o[r].push(R.n(0, 9) < 3 ? 1 : 0); } return o; }
    function hop(x, y) { return x.map(function (h, r) { return h.map(function (v, c) { return v || y[r][c] ? 1 : 0; }); }); }
    var kq, tat;
    while (lan++ < 100) {
      a = ngau(); b = ngau(); var b2 = R.cao ? bienLuoi(b, 4) : b; kq = hop(a, b2);
      tat = [kq, hop(a, R.cao ? b : bienLuoi(b, 4)), hop(a, bienLuoi(b, 2)), hop(bienLuoi(a, 4), b2), a.map(function (h, r) { return h.map(function (v, c) { return v && b2[r][c] ? 1 : 0; }); })];
      var k = tat.map(khoaLuoi); if (k.every(function (x, i) { return k.indexOf(x) === i; }) && a.flat().some(Boolean) && b.flat().some(Boolean)) break; tat = null;
    }
    if (!tat) return null;
    var s = 20, thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0), MAU1 = { 1: '#212529' };
    var hinh = svg(2 * n * s + 60, n * s + 30, luoi(a, n, n, s, 4, 4, MAU1, ' data-tam="1"') + chu(4 + n * s / 2, n * s + 24, 'Tấm 1', 11) + luoi(b, n, n, s, n * s + 40, 4, MAU1, ' data-tam="2"') + chu(n * s + 40 + n * s / 2, n * s + 24, 'Tấm 2', 11), 'Hai tấm kính trong suốt có ô tô đen');
    return cauHinh({
      vi: 'Hai tấm kính trong suốt có các ô tô đen như hình. ' + (R.cao ? 'Lật tấm 2 lại (lật theo trục thẳng đứng) rồi đặt chồng khít lên tấm 1.' : 'Đặt tấm 2 chồng khít lên tấm 1 (không xoay, không lật).') + ' Nhìn từ trên xuống ta thấy hình nào?',
      en: 'Two transparent sheets have black cells as shown. ' + (R.cao ? 'Sheet 2 is flipped over (about a vertical axis) and placed exactly on sheet 1.' : 'Sheet 2 is placed exactly on top of sheet 1 (no turning or flipping).') + ' What do we see from above?',
      hinh: hinh,
      gt: 'Ô nào đen ở ít nhất một tấm thì nhìn thấy đen. ' + (R.cao ? 'Tấm 2 lật trái – phải trước: cột đầu thành cột cuối. ' : '') + 'Ghép các ô đen của hai tấm được hình (' + CHU[dI] + ').'
    }, thu.map(function (t) { return veLuoiNho(tat[t], 16, MAU1); }), dI);
  });

  them('Thứ tự đặt thẻ', function (R) {
    var k = R.cao ? R.n(5, 6) : R.n(4, 5), lan = 0, the, ve, nhan;
    var MAU = ['#ffc9c9', '#a5d8ff', '#b2f2bb', '#ffec99', '#d0bfff', '#ffd8a8'];
    function giao(a, b) { return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
    while (lan++ < 300) {
      the = []; for (var i = 0; i < k; i++) { var w = R.n(3, 5), h = R.n(2, 4), x = R.n(0, 9 - w), y = R.n(0, 6 - h); the.push([x, y, x + w, y + h]); }
      var ok = true; for (i = 0; i + 1 < k; i++) if (!giao(the[i], the[i + 1])) ok = false; if (!ok) continue;
      // mỗi thẻ phải còn lộ ra một phần (để ghi chữ)
      nhan = the.map(function (t, j) { for (var yy = t[1]; yy < t[3]; yy++) for (var xx = t[0]; xx < t[2]; xx++) { var bi = false; for (var l = j + 1; l < k; l++) if (xx >= the[l][0] && xx < the[l][2] && yy >= the[l][1] && yy < the[l][3]) bi = true; if (!bi) return [xx, yy]; } return null; });
      if (nhan.some(function (v) { return !v; })) continue;
      // chỗ hai thẻ liên tiếp chồng nhau phải còn lộ ra (không bị thẻ đặt sau che hết) để thấy thẻ nào nằm trên
      var lo = true; for (i = 0; i + 1 < k && lo; i++) { var a = the[i], b = the[i + 1], thay = false; for (var yy = Math.max(a[1], b[1]); yy < Math.min(a[3], b[3]) && !thay; yy++) for (var xx = Math.max(a[0], b[0]); xx < Math.min(a[2], b[2]) && !thay; xx++) { var che = false; for (var l = i + 2; l < k; l++) if (xx >= the[l][0] && xx < the[l][2] && yy >= the[l][1] && yy < the[l][3]) che = true; if (!che) thay = true; } if (!thay) lo = false; }
      if (!lo) continue;
      break;
    }
    if (lan > 300) return null;
    var ten = R.tron('ABCDEF'.split('')).slice(0, k), s = 32, than = '';
    the.forEach(function (t, j) { than += '<rect x="' + (10 + t[0] * s) + '" y="' + (10 + t[1] * s) + '" width="' + (t[2] - t[0]) * s + '" height="' + (t[3] - t[1]) * s + '" ' + net(MAU[j], 2) + ' data-the="' + ten[j] + ':' + t.join(',') + '"/>'; });
    the.forEach(function (t, j) { than += chu(10 + nhan[j][0] * s + s / 2, 10 + nhan[j][1] * s + s / 2 + 6, ten[j], 15); });
    var hoi = R.cao ? R.n(1, k - 2) : k - 1, vi, en;
    if (!R.cao) { vi = 'Hải lần lượt đặt ' + k + ' tấm thẻ lên bàn, tấm đặt sau có thể đè lên tấm đặt trước (như hình). Tấm thẻ nào được đặt cuối cùng?'; en = 'Hai puts ' + k + ' cards on the table one after another; later cards may cover earlier ones (see picture). Which card was put down last?'; }
    else { vi = 'Hải lần lượt đặt ' + k + ' tấm thẻ lên bàn, tấm đặt sau có thể đè lên tấm đặt trước (như hình). Tấm thẻ nào được đặt thứ ' + (hoi + 1) + '?'; en = 'Hai puts ' + k + ' cards on the table one after another; later cards may cover earlier ones. Which card was the ' + thuTuEn(hoi + 1) + ' one put down?'; }
    var gt = 'Tấm không bị tấm nào đè là tấm đặt cuối. Bỏ dần từng tấm từ trên xuống: lần lượt các tấm ' + ten.slice().reverse().join(', ') + ' (từ trên cùng xuống dưới cùng). Vậy thứ tự đặt là ' + ten.join(', ') + '; đáp án là ' + ten[hoi] + '.';
    return cauChu(R, { vi: vi, en: en, gt: gt, hinh: svg(20 + 9 * s, 20 + 6 * s, than, 'Các tấm thẻ chồng lên nhau') }, ten[hoi], R.tron(ten.filter(function (x, j) { return j !== hoi; })).slice(0, 4).concat('ABCDEF'.split('').filter(function (x) { return ten.indexOf(x) < 0; })).slice(0, 4));
  });

  them('Tô thêm cho đối xứng', function (R) {
    var n = 6, o = [], r, c, lan = 0, kq;
    var truc = R.cao ? 'hai' : R.chon(['doc', 'ngang']);
    while (lan++ < 100) {
      o = []; for (r = 0; r < n; r++) { o.push([]); for (c = 0; c < n; c++) o[r].push(R.n(0, 9) < 3 ? 1 : 0); }
      var dich = o.map(function (h) { return h.slice(); });
      for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (o[r][c]) { if (truc !== 'ngang') dich[r][n - 1 - c] = 1; if (truc !== 'doc') dich[n - 1 - r][c] = 1; if (truc === 'hai') dich[n - 1 - r][n - 1 - c] = 1; }
      kq = 0; for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (dich[r][c] && !o[r][c]) kq++;
      if (kq >= 3) break;
    }
    var s = 26, than = luoi(o, n, n, s, 10, 10, { 1: '#748ffc' });
    if (truc !== 'ngang') than += '<path d="M' + (10 + n * s / 2) + ' 2V' + (18 + n * s) + '" stroke="#e03131" stroke-width="3" stroke-dasharray="7 4"/>';
    if (truc !== 'doc') than += '<path d="M2 ' + (10 + n * s / 2) + 'H' + (18 + n * s) + '" stroke="#e03131" stroke-width="3" stroke-dasharray="7 4"/>';
    var vi = 'Cần tô thêm ít nhất bao nhiêu ô vuông để hình tô màu nhận ' + (truc === 'hai' ? 'cả hai đường màu đỏ' : 'đường màu đỏ') + ' làm trục đối xứng?';
    var en = 'What is the smallest number of extra squares that must be shaded so that the shaded figure is symmetric about ' + (truc === 'hai' ? 'both red lines' : 'the red line') + '?';
    var gt = 'Mỗi ô đã tô cần có ô đối xứng với nó qua ' + (truc === 'hai' ? 'từng trục (và cả ô đối xứng qua tâm)' : 'trục') + ' cũng được tô. Đếm các ô như vậy còn trắng: ' + kq + ' ô.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(28 + n * s, 28 + n * s, than, 'Lưới có ô tô màu và trục đối xứng màu đỏ') }, kq, [kq + 1, kq - 1, kq + 2, o.flat().filter(Boolean).length]);
  });

  them('Nối dây qua mảnh còn thiếu', function (R) {
    var k = R.cao ? 4 : 3, P1 = R.tron(day(0, k - 1)), P2 = R.cao ? R.tron(day(0, k - 1)) : day(0, k - 1);
    // trẻ i -> cổng P1[i]; cổng ra j -> diều P2[j]; mảnh giữa nối cổng vào a sang cổng ra M[a]; cần P2[M[P1[i]]] = i
    var M = []; for (var i = 0; i < k; i++) M[P1[i]] = P2.indexOf(i);
    var tat = [M], lan = 0; while (tat.length < 5 && lan++ < 200) { var x = R.tron(day(0, k - 1)); if (tat.every(function (y) { return y.join() !== x.join(); })) tat.push(x); }
    var MAU = ['#e03131', '#1971c2', '#2f9e44', '#f08c00'], g = 30, y0 = 20, H = 20 + k * g;
    function day_(tu, den, x1, x2, them) { return '<path d="M' + x1 + ' ' + (y0 + tu * g) + 'C' + (x1 + 25) + ' ' + (y0 + tu * g) + ' ' + (x2 - 25) + ' ' + (y0 + den * g) + ' ' + x2 + ' ' + (y0 + den * g) + '" fill="none" stroke="' + NET + '" stroke-width="2.500"' + (them || '') + '/>'; }
    var than = '';
    for (i = 0; i < k; i++) { than += '<circle cx="18" cy="' + (y0 + i * g) + '" r="9" fill="' + MAU[i] + '" stroke="' + NET + '" stroke-width="1.500"/>' + day_(i, P1[i], 27, 100, ' data-trai="' + i + '-' + P1[i] + '"'); }
    than += '<rect x="100" y="4" width="80" height="' + (H - 8) + '" fill="#e9ecef" stroke="' + NET + '" stroke-width="1.500" stroke-dasharray="5 3"/>' + chu(140, H / 2 + 5, '?', 22);
    for (var j = 0; j < k; j++) { than += day_(j, j, 180, 230, '') + '<path d="M230 ' + (y0 + j * g) + 'L' + 250 + ' ' + (y0 + P2[j] * g) + '" stroke="' + NET + '" stroke-width="2.500" data-phai="' + j + '-' + P2[j] + '"/>'; than += '<path d="M262 ' + (y0 + j * g - 11) + 'l11 11 -11 11 -11 -11z" fill="' + MAU[j] + '" stroke="' + NET + '" stroke-width="1.500"/>'; }
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({
      vi: 'Mỗi bạn nhỏ (hình tròn bên trái) cầm một sợi dây diều. Diều cùng màu với bạn là diều của bạn đó. Phần giữa bức tranh bị che. Mảnh nào đặt vào chỗ trống để mỗi bạn cầm đúng dây diều của mình?',
      en: 'Each child (circle on the left) holds a kite string; the kite of the same colour belongs to that child. The middle of the picture is missing. Which piece fits so that every child holds the string of their own kite?',
      hinh: svg(290, H, than, 'Các bạn nhỏ và diều, phần giữa bị che'),
      gt: 'Lần theo dây của từng bạn từ bên trái tới mép chỗ trống, và lần ngược từ từng chiếc diều về mép bên phải chỗ trống. Mảnh cần tìm phải nối đúng hai điểm đó cho mỗi bạn: chỉ hình (' + CHU[dI] + ') làm được.'
    }, thu.map(function (t) { var m = tat[t], v = '<rect x="2" y="4" width="80" height="' + (H - 8) + '" fill="#ffffff" stroke="' + NET + '" stroke-width="1.500"/>'; for (var a = 0; a < k; a++) v += '<path d="M2 ' + (y0 + a * g) + 'C40 ' + (y0 + a * g) + ' 44 ' + (y0 + m[a] * g) + ' 82 ' + (y0 + m[a] * g) + '" fill="none" stroke="' + NET + '" stroke-width="2.500" data-giua="' + a + '-' + m[a] + '"/>'; return nho(84, H, v, 'Mảnh nối dây'); }), dI);
  });

  them('Trái phải theo hướng nhìn', function (R) {
    var HU = [[0, -1], [1, 0], [0, 1], [-1, 0]], TEN = R.ten(R.cao ? 6 : 5), vi, en, gt, kq, than = '';
    if (!R.cao) {
      var ng = TEN.map(function (t, i) { return [t, R.n(0, 3)]; }), hoiH = R.n(0, 3), tenH = ['cửa sổ (phía trên bức tranh)', 'bảng (bên phải bức tranh)', 'cửa ra vào (phía dưới bức tranh)', 'tủ sách (bên trái bức tranh)'][hoiH];
      kq = ng.filter(function (p) { return (p[1] + 1) % 4 === hoiH; }).length;
      ng.forEach(function (p, i) { var cx = 40 + i * 62, cy = 60, d = HU[p[1]]; than += '<g data-nguoi="' + p[1] + '"><circle cx="' + cx + '" cy="' + cy + '" r="16" ' + net('#ffe8cc', 2) + '/><path d="M' + (cx + d[0] * 16) + ' ' + (cy + d[1] * 16) + 'L' + (cx + d[0] * 26) + ' ' + (cy + d[1] * 26) + '" stroke="#e03131" stroke-width="4" stroke-linecap="round"/>' + chu(cx, cy + 46, p[0], 11) + '</g>'; });
      vi = 'Hình vẽ nhìn từ trên xuống ' + TEN.length + ' bạn đứng trong lớp, vạch đỏ chỉ hướng mặt của mỗi bạn. Có bao nhiêu bạn có tay phải ở phía ' + tenH + '?';
      en = 'The picture shows ' + TEN.length + ' children seen from above; the red mark shows which way each one faces. How many children have their right hand towards the ' + ['window (top of the picture)', 'board (right of the picture)', 'door (bottom of the picture)', 'bookcase (left of the picture)'][hoiH] + '?';
      gt = 'Quay theo hướng mặt của từng bạn: tay phải luôn ở phía quay một phần tư vòng theo chiều kim đồng hồ so với hướng mặt (nhìn từ trên xuống). Bạn quay mặt về phía ' + ['bên trái', 'phía trên', 'bên phải', 'phía dưới'][hoiH] + ' bức tranh thì tay phải ở phía cần tìm. Có ' + kq + ' bạn như vậy.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(20 + TEN.length * 62, 120, than, 'Các bạn nhìn từ trên xuống và hướng mặt') }, kq, [0, 1, 2, 3, 4, 5].filter(function (v) { return v !== kq; }));
    }
    // nâng cao: các bạn nằm nghiêng trên giường, đầu gối lên gối; tính tai phải có áp xuống gối không
    var nam = TEN.map(function (t) { var dau = R.n(0, 3), mat = (dau + R.chon([1, 3])) % 4; return [t, dau, mat]; });
    kq = nam.filter(function (p) { var h = HU[p[1]], f = HU[p[2]]; return f[0] * h[1] - f[1] * h[0] > 0; }).length; // y hướng xuống trên hình
    nam.forEach(function (p, i) { var cx = 46 + (i % 3) * 110, cy = 60 + Math.floor(i / 3) * 104, h = HU[p[1]], f = HU[p[2]];
      than += '<g data-nam="' + p[1] + ',' + p[2] + '"><rect x="' + (cx - 40) + '" y="' + (cy - 40) + '" width="80" height="80" rx="8" fill="#e7f5ff" stroke="' + NET + '" stroke-width="1.500"/>' +
        '<rect x="' + (cx + h[0] * 28 - 14) + '" y="' + (cy + h[1] * 28 - 14) + '" width="28" height="28" rx="6" fill="#ffffff" stroke="' + NET + '" stroke-width="1.500"/>' +
        '<path d="M' + (cx + h[0] * 26) + ' ' + (cy + h[1] * 26) + 'L' + (cx - h[0] * 26) + ' ' + (cy - h[1] * 26) + '" stroke="#ffa94d" stroke-width="14" stroke-linecap="round"/>' +
        '<circle cx="' + (cx + h[0] * 26) + '" cy="' + (cy + h[1] * 26) + '" r="9" ' + net('#ffe8cc', 1.500) + '/><path d="M' + (cx + h[0] * 26 + f[0] * 9) + ' ' + (cy + h[1] * 26 + f[1] * 9) + 'l' + (f[0] * 6) + ' ' + (f[1] * 6) + '" stroke="#e03131" stroke-width="3.500" stroke-linecap="round"/>' + chu(cx, cy + 54, p[0], 11) + '</g>'; });
    vi = 'Hình vẽ nhìn từ trên xuống ' + TEN.length + ' bạn đang ngủ nghiêng, đầu gối lên gối (ô vuông trắng); vạch đỏ ở đầu chỉ hướng mặt của mỗi bạn. Có bao nhiêu bạn ngủ với tai phải áp xuống gối?';
    en = 'The picture shows ' + TEN.length + ' children sleeping on their sides, seen from above, heads on the pillows (white squares); the red mark shows which way each face points. How many children have their right ear on the pillow?';
    gt = 'Tưởng tượng mình nằm như từng bạn: đầu hướng về gối, mặt hướng theo vạch đỏ. Nếu mặt quay về phía bên phải của hướng đầu (nhìn từ trên, quay theo chiều kim đồng hồ một phần tư vòng từ hướng đầu) thì bạn đó nằm nghiêng bên trái, tai trái áp gối; ngược lại thì tai phải áp gối. Có ' + kq + ' bạn tai phải áp gối.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(20 + 3 * 110, 30 + Math.ceil(TEN.length / 3) * 104, than, 'Các bạn nằm ngủ nghiêng nhìn từ trên xuống') }, kq, [0, 1, 2, 3, 4, 5, 6].filter(function (v) { return v !== kq; }));
  });

  /* ===== Thời gian, lịch và đường đi ===== */
  function ms(t) { return Math.floor(t / 60) + ' phút ' + hai(t % 60) + ' giây'; }
  function dongHoGiay(t) { return Math.floor(t / 60) + ':' + hai(t % 60); }
  them('Thời gian theo vòng lặp', function (R) {
    var vi, en, gt, i;
    if (!R.cao) {
      var n = 5, vong = [], lan = 0;
      while (lan++ < 100) { vong = []; for (i = 0; i < n; i++) vong.push(R.n(100, 160)); var mn = Math.min.apply(null, vong), mx = Math.max.apply(null, vong); if (vong.filter(function (v) { return v === mn; }).length === 1 && vong.filter(function (v) { return v === mx; }).length === 1) break; }
      var cong = [], t = 0; vong.forEach(function (v) { t += v; cong.push(t); });
      var hoiNgan = R.n(0, 1) === 1, kq = vong.indexOf(hoiNgan ? Math.min.apply(null, vong) : Math.max.apply(null, vong));
      if (R.n(0, 1)) {
        var bd = R.n(8, 15) * 3600 + R.n(0, 59) * 60, gio = function (s) { return Math.floor(s / 3600) + ':' + hai(Math.floor(s % 3600 / 60)) + ':' + hai(s % 60); };
        vi = 'Hùng đua ' + n + ' vòng quanh hồ. Hùng xuất phát lúc ' + gio(bd) + ' và các lần đi qua vạch xuất phát sau mỗi vòng là: ' + cong.map(function (c) { return gio(bd + c); }).join('; ') + '. Vòng nào Hùng đi ' + (hoiNgan ? 'nhanh nhất' : 'chậm nhất') + '?';
        en = 'Hung races ' + n + ' laps around a lake. He starts at ' + gio(bd) + ' and passes the start line after each lap at: ' + cong.map(function (c) { return gio(bd + c); }).join('; ') + '. Which lap was the ' + (hoiNgan ? 'fastest' : 'slowest') + '?';
      } else {
        vi = n + ' bạn bơi tiếp sức, mỗi bạn bơi cùng một quãng, lần lượt từng bạn. Đồng hồ bấm giờ của thầy (chạy liên tục từ lúc xuất phát) chỉ lần lượt ' + cong.map(dongHoGiay).join('; ') + ' khi từng bạn bơi xong (phút:giây). Bạn thứ mấy bơi ' + (hoiNgan ? 'nhanh nhất' : 'chậm nhất') + '?';
        en = n + ' swimmers swim a relay, one after another. The coach’s stopwatch (running from the start) shows ' + cong.map(dongHoGiay).join('; ') + ' (min:sec) as each swimmer finishes. Which swimmer was the ' + (hoiNgan ? 'fastest' : 'slowest') + '?';
      }
      gt = 'Thời gian của mỗi lượt là hiệu hai mốc liên tiếp: ' + vong.map(function (v, j) { return 'lượt ' + (j + 1) + ': ' + ms(v); }).join('; ') + '. ' + (hoiNgan ? 'Ngắn nhất' : 'Dài nhất') + ' là lượt ' + (kq + 1) + '.';
      return { vi: vi, en: en, gt: gt, opts: ['Thứ nhất', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm'], dung: kq };
    }
    var bai = ['A', 'B', 'C', 'D', 'E'], dai = bai.map(function () { return R.n(3, 10) * 30; }), batDau = R.n(0, 4), T = R.n(25, 70), tong = dai.reduce(function (s, v) { return s + v; }, 0);
    var x = (dai.slice(0, batDau).reduce(function (s, v) { return s + v; }, 0) + T * 60) % tong, k = 0, cd = 0;
    while (cd + dai[k] <= x) { cd += dai[k]; k++; }
    if (x - cd === 0 || cd + dai[k] - x < 15) return null;
    vi = 'Anh Duy để nhạc phát lặp lại liên tục 5 bài theo thứ tự A, B, C, D, E rồi lại A, … Bài A dài ' + dai.map(function (v, j) { return (j ? 'bài ' + bai[j] + ' dài ' : '') + ms(v); }).join(', ') + '. Anh Duy ra khỏi nhà đúng lúc bài ' + bai[batDau] + ' bắt đầu và về nhà sau đó ' + T + ' phút. Khi anh về, đang phát bài nào?';
    en = 'Duy plays 5 songs A, B, C, D, E in a continuous loop. Their lengths are ' + dai.map(function (v, j) { return bai[j] + ': ' + dongHoGiay(v); }).join(', ') + ' (min:sec). He leaves home just as song ' + bai[batDau] + ' starts and returns ' + T + ' minutes later. Which song is playing when he returns?';
    gt = 'Một lượt 5 bài dài ' + ms(tong) + '. Tính từ đầu bài A, lúc anh về là ' + ms(dai.slice(0, batDau).reduce(function (s, v) { return s + v; }, 0) + T * 60) + '; bỏ đi các lượt trọn vẹn còn ' + ms(x) + '. Cộng dần độ dài các bài từ A: thời điểm đó rơi vào bài ' + bai[k] + '.';
    return { vi: vi, en: en, gt: gt, opts: bai.slice(), dung: k };
  });

  them('Đường đi qua các điểm', function (R) {
    var vi, en, gt, i;
    var H = { 'bắc': [0, 1], 'nam': [0, -1], 'đông': [1, 0], 'tây': [-1, 0] }, ten = Object.keys(H);
    if (!R.cao) {
      function di(ds) { return ds.reduce(function (p, b) { return [p[0] + H[b[1]][0] * b[0], p[1] + H[b[1]][1] * b[0]]; }, [0, 0]); }
      var a = [], b = [], lan = 0, d;
      while (lan++ < 200) {
        a = []; b = []; for (i = 0; i < R.n(3, 4); i++) a.push([R.n(1, 4), R.chon(ten)]); for (i = 0; i < 3; i++) b.push([R.n(1, 4), R.chon(ten)]);
        var pa = di(a), pb = di(b); d = [pa[0] - pb[0], pa[1] - pb[1]];
        if ((d[0] === 0) !== (d[1] === 0) && Math.abs(d[0] + d[1]) <= 4) break; d = null;
      }
      if (!d) return null;
      var huong = ten.filter(function (t) { return H[t][0] === Math.sign(d[0]) && H[t][1] === Math.sign(d[1]); })[0], L = Math.abs(d[0] + d[1]);
      var dung = L + ' km về phía ' + huong, nguoc = { 'bắc': 'nam', 'nam': 'bắc', 'đông': 'tây', 'tây': 'đông' };
      var khac = namKhac(R, dung, ['Đã tới cùng chỗ với Hưng', L + ' km về phía ' + nguoc[huong], (L + 1) + ' km về phía ' + huong, (L + 2) + ' km về phía ' + huong, Math.max(1, L - 1) + ' km về phía ' + huong], function () { return R.n(1, 5) + ' km về phía ' + R.chon(ten); });
      var kt = function (ds) { return ds.map(function (x) { return x[0] + ' km về phía ' + x[1]; }).join(', '); };
      vi = 'Hưng và Giang xuất phát từ cùng một chỗ. Hưng đi ' + kt(a) + '. Giang đi ' + kt(b) + '. Giang phải đi tiếp thế nào để tới đúng chỗ Hưng đứng?';
      en = 'Hung and Giang start from the same point. Hung walks ' + kt(a).replace(/km về phía ([^\s,.]+)/g, function (m, h) { return 'km ' + { 'bắc': 'north', 'nam': 'south', 'đông': 'east', 'tây': 'west' }[h]; }) + '. Giang walks ' + kt(b).replace(/km về phía ([^\s,.]+)/g, function (m, h) { return 'km ' + { 'bắc': 'north', 'nam': 'south', 'đông': 'east', 'tây': 'west' }[h]; }) + '. How must Giang continue to reach Hung?';
      gt = 'Cộng riêng phần đi theo hướng bắc – nam và phần đi theo hướng đông – tây. Hưng: ' + (pa[1] >= 0 ? pa[1] + ' km bắc' : -pa[1] + ' km nam') + ', ' + (pa[0] >= 0 ? pa[0] + ' km đông' : -pa[0] + ' km tây') + '. Giang: ' + (pb[1] >= 0 ? pb[1] + ' km bắc' : -pb[1] + ' km nam') + ', ' + (pb[0] >= 0 ? pb[0] + ' km đông' : -pb[0] + ' km tây') + '. Giang cần đi thêm ' + dung + '.';
      if (!khac) return null;
      return cauChu(R, { vi: vi, en: en, gt: gt }, dung, khac);
    }
    var lan2 = 0, dd, best, tour, nhan = ['K', 'L', 'M', 'N'];
    while (lan2++ < 300) {
      var cho = R.tron(day(0, 34)).slice(0, 5).map(function (v) { return [v % 7, Math.floor(v / 7)]; });
      var nha = cho[0], tp = cho.slice(1), kc = function (p, q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); };
      var dsT = hoanVi([0, 1, 2, 3]).map(function (p) { var s = kc(nha, tp[p[0]]) + kc(tp[p[3]], nha); for (var j = 0; j < 3; j++) s += kc(tp[p[j]], tp[p[j + 1]]); return [p, s]; });
      best = Math.min.apply(null, dsT.map(function (x) { return x[1]; }));
      var tot = dsT.filter(function (x) { return x[1] === best; });
      if (tot.length !== 2) continue; // một đường và đường ngược lại
      tour = tot[0][0];
      var sai = R.tron(dsT.filter(function (x) { return x[1] > best && x[1] <= best + 6; })), chon = [], da = {};
      da[tour.join()] = da[tour.slice().reverse().join()] = 1;
      sai.forEach(function (x) { if (chon.length < 4 && !da[x[0].join()]) { chon.push(x[0]); da[x[0].join()] = da[x[0].slice().reverse().join()] = 1; } });
      if (chon.length === 4) { dd = [nha, tp, chon]; break; }
    }
    if (!dd) return null;
    var s = 34, than = '';
    for (var x = 0; x < 7; x++) than += '<path d="M' + (14 + x * s) + ' 14V' + (14 + 4 * s) + '" stroke="#ced4da" stroke-width="2"/>';
    for (var y = 0; y < 5; y++) than += '<path d="M14 ' + (14 + y * s) + 'H' + (14 + 6 * s) + '" stroke="#ced4da" stroke-width="2"/>';
    than += '<rect x="' + (4 + dd[0][0] * s) + '" y="' + (4 + dd[0][1] * s) + '" width="20" height="20" fill="#e03131" data-nha="' + dd[0].join(',') + '"/>';
    dd[1].forEach(function (p, j) { than += '<circle cx="' + (14 + p[0] * s) + '" cy="' + (14 + p[1] * s) + '" r="9" ' + net('#4dabf7', 1.500) + ' data-tp="' + nhan[j] + ':' + p.join(',') + '"/>' + chu(14 + p[0] * s, 19 + p[1] * s, nhan[j], 11); });
    var vt = function (p) { return p.map(function (j) { return nhan[j]; }).join(', '); };
    vi = 'Bình đi thăm bốn thành phố K, L, M, N (chấm xanh) rồi quay về nhà (ô đỏ). Đường chỉ chạy theo các đường kẻ ô. Bình muốn quãng đường ngắn nhất. Bình nên đi theo thứ tự nào?';
    en = 'Binh visits the four cities K, L, M, N (blue dots) and returns home (red square). Roads run only along the grid lines. He wants the shortest trip. In which order should he visit them?';
    gt = 'Đường theo lưới giữa hai điểm dài bằng tổng số ô theo chiều ngang và chiều dọc. Tính tổng quãng đường của từng phương án (nhà → 4 thành phố → nhà): thứ tự ' + vt(tour) + ' (hoặc đi ngược lại) ngắn nhất, ' + best + ' cạnh ô.';
    return cauChu(R, { vi: vi, en: en, gt: gt, hinh: svg(28 + 6 * s, 28 + 4 * s, than, 'Bản đồ lưới có nhà và bốn thành phố') }, vt(tour), dd[2].map(vt));
  });

  them('Mê cung đi qua mọi ô trắng', function (R) {
    var n = 4, m = R.cao ? 6 : 5, lan = 0, duong, trang, hoiI, huong;
    function ke(c) { var r = Math.floor(c / m), k = c % m, ds = []; if (r) ds.push(c - m); if (r < n - 1) ds.push(c + m); if (k) ds.push(c - 1); if (k < m - 1) ds.push(c + 1); return ds; }
    while (lan++ < 400) {
      var L = R.cao ? R.n(15, 19) : R.n(11, 14), p = [R.n(0, n * m - 1)], co = {}; co[p[0]] = 1;
      while (p.length < L) { var tiep = ke(p[p.length - 1]).filter(function (c) { return !co[c]; }); if (!tiep.length) break; var c = R.chon(tiep); co[c] = 1; p.push(c); }
      if (p.length < L) continue;
      trang = {}; p.forEach(function (c) { trang[c] = 1; });
      var dem = 0, dsHuong = {}, hi = R.n(2, L - 3);
      (function t(dd, da) { if (dem > 30) return; var cuoi = dd[dd.length - 1]; if (dd.length === L) { if (cuoi === p[L - 1]) { dem++; var id = dd.indexOf(p[hi]); dsHuong[dd[id + 1] - dd[id]] = 1; } return; } ke(cuoi).forEach(function (c) { if (trang[c] && !da[c]) { da[c] = 1; dd.push(c); t(dd, da); dd.pop(); da[c] = 0; } }); })([p[0]], (function () { var o = {}; o[p[0]] = 1; return o; })());
      if (Object.keys(dsHuong).length === 1 && dem >= 1 && (dem === 1 || R.cao)) { duong = p; hoiI = hi; huong = +Object.keys(dsHuong)[0]; break; }
    }
    if (!duong) return null;
    var s = 40, than = '';
    for (var c2 = 0; c2 < n * m; c2++) { var x = 20 + (c2 % m) * s, y = 20 + Math.floor(c2 / m) * s; than += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (trang[c2] ? '#ffffff' : '#343a40') + '" stroke="' + NET + '" stroke-width="2" data-o="' + c2 + ':' + (trang[c2] ? 1 : 0) + '"/>'; if (c2 === duong[0]) than += chu(x, y + 4, 'Vào', 9); if (c2 === duong[duong.length - 1]) than += chu(x, y + 4, 'Ra', 9); if (c2 === duong[hoiI]) than += chu(x, y + 6, '★', 16); }
    var huongTen = huong === m ? '↓' : huong === -m ? '↑' : huong === 1 ? '→' : '←';
    var vi = 'Minh đi trong mê cung từ ô "Vào" tới ô "Ra", mỗi bước sang ô kề bên (ngang hoặc dọc). Minh phải đi qua mỗi ô trắng đúng một lần và không được vào ô đen. Khi tới ô có dấu ★, Minh phải đi tiếp theo hướng nào?';
    var en = 'Minh walks through the maze from "Vào" (in) to "Ra" (out), moving horizontally or vertically. She must visit every white circle exactly once and never enter a black one. In which direction must she move on from the circle marked ★?';
    var gt = 'Bắt đầu từ những ô trắng chỉ có hai ô trắng kề bên: đường đi buộc phải qua cả hai ô đó. Ô góc, ô ngõ cụt giúp xác định từng đoạn đường. Lần ra con đường duy nhất qua mọi ô trắng, từ ô ★ phải đi ' + huongTen + '.';
    return { vi: vi, en: en, gt: gt, hinh: svg(m * s, n * s, than, 'Mê cung các ô tròn trắng và đen'), opts: ['↓', '↑', '→', '←', 'Có nhiều cách đi'], dung: ['↓', '↑', '→', '←'].indexOf(huongTen) };
  });

  /* ===== Quy luật và đếm ===== */
  them('Mảnh cắt từ bảng số', function (R) {
    var w = R.n(5, 8), N = 10 * w, ran = R.cao, bang = [], r, c;
    for (r = 0; r < 10; r++) { bang.push([]); for (c = 0; c < w; c++) bang[r].push(r * w + (ran && r % 2 ? w - c : c + 1)); }
    var HINH = [[[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]]];
    var hd = R.chon(HINH), r0 = R.n(2, 6), c0 = R.n(0, w - 2);
    if (hd.some(function (p) { return c0 + p[1] >= w; })) return null;
    function lay(r1, c1) { return hd.map(function (p) { return bang[r1 + p[0]] && bang[r1 + p[0]][c1 + p[1]]; }); }
    function co(v) { for (var a = 0; a < 10; a++) for (var b = 0; b < w; b++) { var x = lay(a, b); if (x.every(function (y, k) { return y === v[k]; })) return true; } return false; }
    var dung = lay(r0, c0), sai = [], lan = 0;
    while (sai.length < 4 && lan++ < 300) {
      var v = dung.slice(), kieu = R.n(0, 3);
      if (kieu === 0) v = v.map(function (y, k) { return hd[k][0] ? y + (R.n(0, 1) ? 1 : -1) : y; });
      else if (kieu === 1) v = hd.map(function (p) { return dung[0] + p[0] * (w + R.chon([-1, 1])) + p[1]; });
      else if (kieu === 2) v = hd.map(function (p) { return dung[0] + p[0] * w - p[1]; });
      else v = hd.map(function (p, k) { return ran ? dung[0] + p[0] * w + p[1] : bang[r0 + p[0]][w - 1 - (c0 + p[1])] || dung[k] + 2; });
      if (v.some(function (y) { return !(y >= 1 && y <= N); }) || co(v) || sai.some(function (x) { return x.join() === v.join(); })) continue;
      sai.push(v);
    }
    if (sai.length < 4) return null;
    var tat = [dung].concat(sai), thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0), s = 26;
    var mau = ''; for (r = 0; r < 3; r++) for (c = 0; c < w; c++) mau += '<rect x="' + (6 + c * s) + '" y="' + (6 + r * s) + '" width="' + s + '" height="' + s + '" ' + net('#ffffff', 1.300) + '/>' + chu(6 + c * s + s / 2, 6 + r * s + s / 2 + 5, String(bang[r][c]), 11);
    mau += chu(6 + w * s / 2, 6 + 3 * s + 16, '⋮', 16);
    return cauHinh({
      vi: 'Hà viết các số từ 1 đến ' + N + ' vào một bảng có ' + w + ' cột theo cách như hình (hình chỉ vẽ ba hàng đầu). Mảnh nào dưới đây có thể cắt ra từ bảng đó?',
      en: 'Ha writes the numbers 1 to ' + N + ' in a table with ' + w + ' columns in the way shown (only the first three rows are drawn). Which piece can be cut out of the table?',
      hinh: svg(12 + w * s, 3 * s + 30, '<g data-bang="' + w + ':' + (ran ? 1 : 0) + '">' + mau + '</g>', 'Ba hàng đầu của bảng số'),
      gt: 'Trong bảng, ' + (ran ? 'các hàng đi xen kẽ trái sang phải rồi phải sang trái, ' : '') + 'số ngay bên dưới ' + (ran ? 'liên quan tới cách đi vòng ở cuối hàng' : 'lớn hơn số bên trên đúng ' + w) + ', số bên phải ' + (ran ? 'lớn hơn hoặc nhỏ hơn 1 tuỳ hàng' : 'lớn hơn 1') + '. Kiểm tra từng mảnh, chỉ mảnh (' + CHU[dI] + ') khớp.'
    }, thu.map(function (t) { var v = tat[t], g = ''; hd.forEach(function (p, k) { g += '<rect x="' + (4 + p[1] * 30) + '" y="' + (4 + p[0] * 30) + '" width="30" height="30" ' + net('#fff3bf', 1.500) + '/>' + chu(4 + p[1] * 30 + 15, 4 + p[0] * 30 + 20, String(v[k]), 12); }); return nho(68, 98, '<g data-manh="' + hd.map(function (p, k) { return p.join(',') + ':' + v[k]; }).join(' ') + '">' + g + '</g>', 'Mảnh cắt từ bảng số'); }), dI);
  });

  them('Đếm tổ hợp có tổng cho trước', function (R) {
    var vi, en, gt, kq, k = R.cao ? R.n(1, 2) : 0;
    if (k === 0) {
      var gia = R.tron([2, 3, 4, 5, 6, 7]).slice(0, 3).sort(function (a, b) { return a - b; }), S = R.n(14, 26), ds = [];
      for (var a = 0; a * gia[0] <= S; a++) for (var b = 0; a * gia[0] + b * gia[1] <= S; b++) { var con = S - a * gia[0] - b * gia[1]; if (con % gia[2] === 0) ds.push([a, b, con / gia[2]]); }
      kq = ds.length; if (kq < 3) return null;
      vi = 'Cửa hàng bán ba loại hoa với giá ' + gia.join(' nghìn, ') + ' nghìn đồng một bông. Vân muốn mua một bó hoa có tổng giá đúng ' + S + ' nghìn đồng. Vân có bao nhiêu cách chọn bó hoa (hai bó khác nhau khi số bông của một loại nào đó khác nhau)?';
      en = 'A shop sells three kinds of flowers costing ' + gia.join(', ') + ' (thousand dong) each. Van wants a bouquet costing exactly ' + S + '. How many different bouquets can she buy?';
      gt = 'Xét số bông loại đắt nhất (' + gia[2] + ' nghìn) từ 0 trở lên; với mỗi trường hợp, đếm cách chia số tiền còn lại cho hai loại kia. Liệt kê đủ: ' + ds.map(function (x) { return x.join('-'); }).join('; ') + ' (số bông loại ' + gia.join(', ') + ' nghìn). Có ' + kq + ' cách.';
    } else if (k === 1) {
      var cham = day(0, 9).map(function () { return R.n(1, 5); }), d = R.n(4, 8); kq = 0;
      for (var x = 10; x <= 99; x++) if (cham[Math.floor(x / 10)] + cham[x % 10] === d) kq++;
      if (kq < 3) return null;
      vi = 'Trong một loại mã nổi, mỗi chữ số được biểu diễn bằng một số chấm nổi: ' + cham.map(function (c, i) { return 'chữ số ' + i + ' có ' + c + ' chấm'; }).join(', ') + '. Số có hai chữ số được biểu diễn bằng hai chữ số của nó. Có bao nhiêu số có hai chữ số có đúng ' + d + ' chấm nổi?';
      en = 'In a dot code each digit is shown with raised dots: ' + cham.map(function (c, i) { return i + ' has ' + c; }).join(', ') + '. A two-digit number uses the code of its two digits. How many two-digit numbers have exactly ' + d + ' dots?';
      gt = 'Tách ' + d + ' thành số chấm của chữ số hàng chục (khác 0) và chữ số hàng đơn vị; với mỗi cách tách, nhân số chữ số có thể ở hai hàng rồi cộng lại: ' + kq + ' số.';
    } else {
      var duoi = R.n(1, 3), tren = duoi + R.n(10, 14), bk = R.n(2, 3); kq = 0;
      var dem = function (lo, con) { if (!con) return tren >= lo ? 1 : 0; var t = 0; for (var v = lo; v <= tren - 2; v++) t += dem(v + 2, con - 1); return t; };
      kq = dem(duoi + 2, bk); if (kq < 3) return null;
      vi = 'Vi xếp một chồng ' + (bk + 2) + ' khối gỗ ghi số. Khối dưới cùng ghi ' + duoi + ', khối trên cùng ghi ' + tren + '. Vi muốn ghi số tự nhiên lên ' + bk + ' khối ở giữa sao cho số trên mỗi khối lớn hơn số của khối ngay bên dưới ít nhất 2 đơn vị. Vi có bao nhiêu cách ghi?';
      en = 'Vi builds a tower of ' + (bk + 2) + ' numbered blocks. The bottom block shows ' + duoi + ' and the top one ' + tren + '. She wants to write whole numbers on the ' + bk + ' middle blocks so that each number is at least 2 more than the one directly below. In how many ways can she do this?';
      gt = 'Chọn lần lượt từ dưới lên: số của khối thứ hai ít nhất ' + (duoi + 2) + ', mỗi khối sau ít nhất hơn khối trước 2, và khối dưới khối trên cùng nhiều nhất ' + (tren - 2) + '. Đếm hết các khả năng được ' + kq + ' cách.';
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq + 1, kq - 1, kq + 2, kq * 2]);
  });

  them('Thẻ hai mặt', function (R) {
    var k = R.cao ? 4 : 3, lan = 0, the, kq;
    while (lan++ < 100) {
      the = []; for (var i = 0; i < k; i++) { var a = R.n(1, 9), b = R.n(1, 9); if (a === b) b = (b % 9) + 1; the.push([a, b]); }
      var tg = {}; for (var m = 0; m < (1 << k); m++) { var s = 0; for (i = 0; i < k; i++) s += the[i][m >> i & 1]; tg[s] = 1; }
      kq = Object.keys(tg).length; if (kq < (1 << k) && kq >= 3) break;
    }
    var vi = 'Mai có ' + k + ' tấm thẻ, mỗi tấm ghi một số ở mỗi mặt: ' + the.map(function (t) { return t[0] + ' và ' + t[1]; }).join('; ') + '. Mai đặt các tấm thẻ lên bàn, mỗi tấm để lộ một mặt bất kì, rồi cộng các số nhìn thấy. Mai có thể nhận được bao nhiêu tổng khác nhau?';
    var en = 'Mai has ' + k + ' cards, each with a number on both sides: ' + the.map(function (t) { return t[0] + ' and ' + t[1]; }).join('; ') + '. She puts them on the table, either side up, and adds the visible numbers. How many different sums can she get?';
    var gt = 'Có ' + (1 << k) + ' cách lật các thẻ nhưng một số cách cho tổng trùng nhau. Liệt kê các tổng và bỏ trùng: còn ' + kq + ' tổng khác nhau.';
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [1 << k, kq + 1, kq - 1, 2 * k]);
  });

  them('Đếm đường đi trên lưới', function (R) {
    var a = R.cao ? R.n(4, 5) : R.n(3, 4), b = R.cao ? R.n(3, 4) : 3, chan = {}, i, j, qua = null;
    if (R.cao) { var sl = R.n(1, 2); for (i = 0; i < sl; i++) chan[R.n(1, a - 1) + ',' + R.n(1, b - 1)] = 1; if (R.n(0, 1)) { qua = [R.n(1, a - 1), R.n(1, b - 1)]; if (chan[qua.join()]) return null; } }
    function dem(tu, den) { var f = {}; for (var x = tu[0]; x <= den[0]; x++) for (var y = tu[1]; y <= den[1]; y++) { if (chan[x + ',' + y]) { f[x + ',' + y] = 0; continue; } f[x + ',' + y] = x === tu[0] && y === tu[1] ? 1 : (f[(x - 1) + ',' + y] || 0) + (f[x + ',' + (y - 1)] || 0); } return f[den.join()] || 0; }
    var kq = qua ? dem([0, 0], qua) * dem(qua, [a, b]) : dem([0, 0], [a, b]);
    if (kq < 3) return null;
    var s = 40, than = '';
    for (i = 0; i <= a; i++) for (j = 0; j <= b; j++) { var x = 20 + i * s, y = 20 + (b - j) * s; if (i < a && !chan[i + ',' + j] && !chan[(i + 1) + ',' + j]) than += '<path d="M' + x + ' ' + y + 'H' + (x + s) + '" stroke="' + NET + '" stroke-width="2.500"/>'; if (j < b && !chan[i + ',' + j] && !chan[i + ',' + (j + 1)]) than += '<path d="M' + x + ' ' + y + 'V' + (y - s) + '" stroke="' + NET + '" stroke-width="2.500"/>'; }
    for (i = 0; i <= a; i++) for (j = 0; j <= b; j++) { var x2 = 20 + i * s, y2 = 20 + (b - j) * s; if (chan[i + ',' + j]) than += '<circle cx="' + x2 + '" cy="' + y2 + '" r="8" fill="#e03131" data-chan="' + i + ',' + j + '"/>'; }
    than += chu(12, 20 + b * s + 16, 'A', 13) + chu(28 + a * s, 14, 'B', 13);
    if (qua) than += '<circle cx="' + (20 + qua[0] * s) + '" cy="' + (20 + (b - qua[1]) * s) + '" r="7" fill="#2f9e44" data-qua="' + qua.join(',') + '"/>' + chu(20 + qua[0] * s + 12, 20 + (b - qua[1]) * s - 8, 'C', 12);
    var vi = 'Một chú kiến đi trên các đường kẻ từ A tới B, mỗi bước chỉ đi sang phải hoặc đi lên. ' + (Object.keys(chan).length ? 'Các điểm đỏ bị chặn, không được đi qua. ' : '') + (qua ? 'Kiến phải đi qua điểm C. ' : '') + 'Kiến có bao nhiêu đường đi khác nhau?';
    var en = 'An ant walks along the lines from A to B, only to the right or up. ' + (Object.keys(chan).length ? 'The red points are blocked. ' : '') + (qua ? 'It must pass through C. ' : '') + 'How many different routes are there?';
    var gt = 'Ghi tại mỗi điểm số đường đi từ A tới điểm đó: bằng tổng số ở điểm bên trái và điểm bên dưới (điểm bị chặn ghi 0). ' + (qua ? 'Đếm từ A tới C, rồi từ C tới B, nhân hai kết quả. ' : '') + 'Tại B được ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(40 + a * s, 40 + b * s, '<g data-luoi2="' + a + ',' + b + '">' + than + '</g>', 'Lưới đường đi từ A tới B') }, kq, [kq + 1, kq - 1, kq + 2, kq * 2, a + b]);
  });

  them('Chắc chắn lấy được', function (R) {
    var mau = R.tron(['đỏ', 'xanh', 'vàng', 'trắng', 'tím']).slice(0, R.cao ? 4 : 3), so = mau.map(function () { return R.n(3, 12); }), vi, en, gt, kq, k;
    var tui = mau.map(function (m, i) { return so[i] + ' viên bi ' + m; }).join(', ');
    if (!R.cao) {
      k = R.n(2, Math.min.apply(null, so)); kq = so.reduce(function (s, v) { return s + Math.min(v, k - 1); }, 0) + 1;
      vi = 'Trong túi có ' + tui + '. Bịt mắt lấy bi, phải lấy ít nhất bao nhiêu viên để chắc chắn có ' + k + ' viên cùng màu?';
      en = 'A bag holds ' + tui.replace(/viên bi (\S+)/g, '$1 marbles') + '. Blindfolded, what is the smallest number of marbles you must take to be sure of getting ' + k + ' of the same colour?';
      gt = 'Trường hợp xấu nhất: lấy ' + (k - 1) + ' viên mỗi màu (màu nào ít hơn thì lấy hết) mà vẫn chưa có ' + k + ' viên cùng màu, tổng ' + (kq - 1) + ' viên. Lấy thêm 1 viên nữa thì chắc chắn có. Cần ' + kq + ' viên.';
      return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq - 1, k * mau.length, (k - 1) * mau.length, kq + 1]);
    }
    var hai = R.tron(day(0, mau.length - 1)).slice(0, 2), kieu = R.n(0, 1);
    if (kieu) {
      var tong = so.reduce(function (s, v) { return s + v; }, 0); kq = tong - Math.min(so[hai[0]], so[hai[1]]) + 1;
      vi = 'Trong túi có ' + tui + '. Bịt mắt lấy bi, phải lấy ít nhất bao nhiêu viên để chắc chắn có cả bi ' + mau[hai[0]] + ' và bi ' + mau[hai[1]] + '?';
      en = 'A bag holds ' + tui.replace(/viên bi (\S+)/g, '$1 marbles') + '. Blindfolded, how many marbles must you take to be sure of having both a ' + mau[hai[0]] + ' and a ' + mau[hai[1]] + ' one?';
      gt = 'Xấu nhất là lấy hết bi của mọi màu trừ màu ít hơn trong hai màu cần có: ' + (kq - 1) + ' viên mà vẫn thiếu màu đó. Thêm 1 viên nữa: ' + kq + ' viên.';
    } else {
      kq = so.reduce(function (s, v, i) { return s + (i === hai[0] ? 1 : v); }, 0); var co = so.reduce(function (s, v, i) { return i === hai[0] ? s : s + v; }, 0);
      kq = co + 2; if (so[hai[0]] < 2) return null;
      vi = 'Trong túi có ' + tui + '. Bịt mắt lấy bi, phải lấy ít nhất bao nhiêu viên để chắc chắn có 2 viên bi ' + mau[hai[0]] + '?';
      en = 'A bag holds ' + tui.replace(/viên bi (\S+)/g, '$1 marbles') + '. Blindfolded, how many marbles must you take to be sure of getting 2 ' + mau[hai[0]] + ' ones?';
      gt = 'Xấu nhất là lấy hết ' + co + ' viên không phải màu ' + mau[hai[0]] + ', rồi mới tới bi ' + mau[hai[0]] + '. Cần thêm 2 viên: ' + co + ' + 2 = ' + kq + ' viên.';
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, [kq - 1, kq + 1, kq - 2, so.reduce(function (s, v) { return s + v; }, 0)]);
  });

  /* ===== Hình khối không gian ===== */
  function cuon(o) { // gấp thử một hình 6 ô thành hình lập phương: trả về true nếu mỗi ô ứng với một mặt khác nhau
    var co = {}; o.forEach(function (p) { co[p.join()] = 1; });
    if (o.some(function (p) { return co[(p[0] + 1) + ',' + p[1]] && co[p[0] + ',' + (p[1] + 1)] && co[(p[0] + 1) + ',' + (p[1] + 1)]; })) return false;
    var mat = {}, st = [[o[0], 0, 2, 4]], da = {}; da[o[0].join()] = 1; mat[0] = 1;
    var DOI = [1, 0, 3, 2, 5, 4];
    while (st.length) { var x = st.pop(), p = x[0], duoi = x[1], bac = x[2], dong = x[3];
      [[0, 1, 'D'], [0, -1, 'T'], [-1, 0, 'B'], [1, 0, 'N']].forEach(function (d) { var q = [p[0] + d[0], p[1] + d[1]], k = q.join(); if (!co[k] || da[k]) return; var nd, nb = bac, ne = dong;
        if (d[2] === 'D') { nd = dong; ne = DOI[duoi]; } else if (d[2] === 'T') { nd = DOI[dong]; ne = duoi; } else if (d[2] === 'B') { nd = bac; nb = DOI[duoi]; } else { nd = DOI[bac]; nb = duoi; }
        if (mat[nd]) { da.loi = 1; } mat[nd] = 1; da[k] = 1; st.push([q, nd, nb, ne]); }); }
    return !da.loi && Object.keys(mat).length === 6 && o.every(function (p) { return da[p.join()]; });
  }
  them('Bỏ ô thừa của hình khai triển', function (R) {
    var lan = 0, o, bo, nhan;
    while (lan++ < 500) {
      o = [[0, 0]]; var co = { '0,0': 1 };
      while (o.length < 7) { var p = R.chon(o), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]]; if (co[q.join()] || Math.abs(q[0]) > 3 || Math.abs(q[1]) > 2) continue; co[q.join()] = 1; o.push(q); }
      bo = []; o.forEach(function (x, i) { var con = o.filter(function (y, j) { return j !== i; }); if (cuon(con)) bo.push(i); });
      if (R.cao ? bo.length >= 2 : bo.length === 1) break;
    }
    if (lan > 500) return null;
    var r0 = Math.min.apply(null, o.map(function (x) { return x[0]; })), c0 = Math.min.apply(null, o.map(function (x) { return x[1]; }));
    var thu = R.tron(day(1, 7)), s = 36, than = '';
    o.forEach(function (x, i) { than += '<rect x="' + (10 + (x[0] - r0) * s) + '" y="' + (10 + (x[1] - c0) * s) + '" width="' + s + '" height="' + s + '" ' + net('#d0ebff', 2) + ' data-o="' + thu[i] + ':' + x.join(',') + '"/>' + chu(10 + (x[0] - r0) * s + s / 2, 10 + (x[1] - c0) * s + s / 2 + 6, String(thu[i]), 15); });
    var tap = bo.map(function (i) { return thu[i]; }).sort(), noi = function (t) { return t.length === 1 ? 'Chỉ ô ' + t[0] : 'Ô ' + t.slice(0, -1).join(', ') + ' hoặc ô ' + t[t.length - 1]; };
    var dung = noi(tap), khac = namKhac(R, dung, [], function () { var t = R.tron(day(1, 7)).slice(0, R.n(1, 3)).sort(); return noi(t); });
    if (!khac) return null;
    var W = (Math.max.apply(null, o.map(function (x) { return x[0]; })) - r0 + 1) * s + 20, H = (Math.max.apply(null, o.map(function (x) { return x[1]; })) - c0 + 1) * s + 20;
    return cauChu(R, {
      vi: 'Carla định gấp một hình lập phương từ hình khai triển bằng giấy, nhưng lỡ vẽ 7 ô vuông thay vì 6. Bỏ ô nào thì phần còn lại vẫn liền một mảnh và gấp được thành hình lập phương?',
      en: 'Carla wants to fold a cube from a paper net, but she drew 7 squares instead of 6. Which square(s) can she remove so that the rest is still connected and folds into a cube?',
      hinh: svg(W, H, than, 'Bảy ô vuông đánh số'),
      gt: 'Thử bỏ từng ô rồi tưởng tượng gấp: chọn một ô làm đáy, gập các ô kề lên làm mặt bên, xem có hai ô nào chồng lên cùng một mặt không (bốn ô thành hình vuông 2 × 2 hoặc năm ô thẳng hàng thì chắc chắn không gấp được). Chỉ ' + (tap.length === 1 ? 'bỏ ô ' + tap[0] : 'bỏ một trong các ô ' + tap.join(', ')) + ' là được.'
    }, dung, khac);
  });

  them('Số trên mặt và tổng ở đỉnh', function (R) {
    var mat = R.tron(day(1, 12)).slice(0, 6), D = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], ten = 'ABCDEFGH';
    // mặt: x=0 (mat0), x=1 (mat1), y=0 (mat2), y=1 (mat3), z=0 (mat4), z=1 (mat5)
    var tong = D.map(function (d) { return mat[d[0]] + mat[2 + d[1]] + mat[4 + d[2]]; });
    var toa = D.map(function (d) { return [30 + d[0] * 100 + d[1] * 46, 160 - d[2] * 100 - d[1] * 42]; });
    var than = '', CANH = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    CANH.forEach(function (e) { var an = e.indexOf(3) >= 0; than += '<path d="M' + toa[e[0]][0] + ' ' + toa[e[0]][1] + 'L' + toa[e[1]][0] + ' ' + toa[e[1]][1] + '" stroke="' + NET + '" stroke-width="2"' + (an ? ' stroke-dasharray="5 4"' : '') + '/>'; });
    var vi, en, gt, kq, hoi;
    if (!R.cao) {
      D.forEach(function (d, i) { than += chu(toa[i][0] + (d[0] ? 12 : -12), toa[i][1] + (d[2] ? -6 : 16), ten[i], 13); });
      var lon = R.n(0, 1) === 1; kq = lon ? Math.max.apply(null, tong) : Math.min.apply(null, tong);
      vi = 'Sáu mặt của một hình lập phương được ghi các số ' + mat.join(', ') + ', trong đó các cặp mặt đối diện ghi ' + mat[0] + ' và ' + mat[1] + ', ' + mat[2] + ' và ' + mat[3] + ', ' + mat[4] + ' và ' + mat[5] + '. Tại mỗi đỉnh, cộng ba số trên ba mặt chung đỉnh đó. Tổng ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + ' tại một đỉnh là bao nhiêu?';
      en = 'The six faces of a cube show ' + mat.join(', ') + '; opposite faces show ' + mat[0] + ' and ' + mat[1] + ', ' + mat[2] + ' and ' + mat[3] + ', ' + mat[4] + ' and ' + mat[5] + '. At each vertex the numbers of the three faces meeting there are added. What is the ' + (lon ? 'largest' : 'smallest') + ' vertex sum?';
      gt = 'Ba mặt chung một đỉnh không có hai mặt nào đối diện nhau, nên mỗi đỉnh lấy đúng một số từ mỗi cặp mặt đối diện. Tổng ' + (lon ? 'lớn nhất lấy số lớn' : 'nhỏ nhất lấy số nhỏ') + ' của mỗi cặp: ' + kq + '.';
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(190, 180, than, 'Hình lập phương') }, kq, [mat[0] + mat[1] + mat[2], lon ? Math.max.apply(null, mat) * 3 : Math.min.apply(null, mat) * 3, kq + 1, kq - 2]);
    }
    var f = R.chon([[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [1, 2, 6, 5], [0, 3, 7, 4]]); hoi = R.n(0, 3);
    D.forEach(function (d, i) { var o = f.indexOf(i); than += chu(toa[i][0] + (d[0] ? 14 : -14), toa[i][1] + (d[2] ? -6 : 16), o === hoi ? '?' : o >= 0 ? String(tong[i]) : '', 13, o >= 0 ? ' data-dinh="' + i + '"' : ''); });
    kq = tong[f[hoi]];
    vi = 'Mỗi mặt của hình lập phương được ghi một số. Tại mỗi đỉnh, Mai cộng ba số trên ba mặt chung đỉnh đó. Hình bên ghi tổng Mai tính được ở ba đỉnh của một mặt. Tổng ở đỉnh có dấu ? là bao nhiêu?';
    en = 'A number is written on each face of a cube. At each vertex Mai adds the numbers on the three faces meeting there. The picture shows her sums at three vertices of one face. What is the sum at the vertex marked ?';
    var o2 = [0, 1, 2, 3].map(function (t) { return tong[f[t]]; });
    gt = 'Bốn đỉnh của một mặt cùng chứa số của mặt đó. Hai đỉnh chéo nhau trên mặt đó dùng cùng các số của hai cặp mặt còn lại nhưng chia khác nhau, nên tổng hai đỉnh chéo này bằng tổng hai đỉnh chéo kia: ' + o2[0] + ' + ' + o2[2] + ' = ' + o2[1] + ' + ' + o2[3] + '. Suy ra số cần tìm là ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(200, 180, than, 'Hình lập phương có tổng ở ba đỉnh của một mặt') }, kq, [o2[(hoi + 1) % 4] + o2[(hoi + 3) % 4] + o2[(hoi + 2) % 4], o2[(hoi + 2) % 4], kq + 2, kq - 2, Math.round((o2[(hoi + 1) % 4] + o2[(hoi + 3) % 4]) / 2)]);
  });

  them('Lập phương có các mặt giống nhau', function (R) {
    var n = R.cao ? 4 : 3, lop = []; // lớp: 0 góc, 1 cạnh (khoảng cách tới mép), 2 giữa
    function loai(r, c) { var bien = (r === 0 || r === n - 1) + (c === 0 || c === n - 1); return bien === 2 ? 'g' : bien === 1 ? 'c' + Math.min(r, c, n - 1 - r, n - 1 - c, r === 0 || r === n - 1 ? Math.min(c, n - 1 - c) : Math.min(r, n - 1 - r)) : 'm'; }
    var ks = {}, i, j; for (i = 0; i < n; i++) for (j = 0; j < n; j++) ks[loai(i, j)] = 1;
    var gt_ = {}, lan = 0, mau;
    while (lan++ < 50) { Object.keys(ks).forEach(function (k) { gt_[k] = R.n(0, 1); }); mau = []; for (i = 0; i < n; i++) { mau.push([]); for (j = 0; j < n; j++) mau[i].push(gt_[loai(i, j)]); } var x = mau.flat().filter(Boolean).length; if (x >= 2 && x <= n * n - 2) break; }
    // đếm khối xám trên bề mặt khối n × n × n
    var kq = 0, x, y, z;
    for (x = 0; x < n; x++) for (y = 0; y < n; y++) for (z = 0; z < n; z++) { var mats = []; if (x === 0 || x === n - 1) mats.push([y, z]); if (y === 0 || y === n - 1) mats.push([x, z]); if (z === 0 || z === n - 1) mats.push([x, y]); if (mats.length && mau[mats[0][0]][mats[0][1]]) kq++; }
    var tren = 0; for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (mau[i][j]) tren++;
    var s = 30, than = luoi(mau, n, n, s, 6, 6, { 1: '#868e96' });
    return cauSo(R, {
      vi: 'Một khối lập phương lớn được ghép từ ' + n * n * n + ' khối lập phương nhỏ màu trắng hoặc màu xám. Cả sáu mặt của khối lớn đều trông giống hệt hình bên. Khối lớn có ít nhất bao nhiêu khối nhỏ màu xám?',
      en: 'A big cube is made of ' + n * n * n + ' small white or grey cubes. All six faces of the big cube look exactly like the picture. What is the smallest possible number of grey small cubes?',
      hinh: svg(12 + n * s, 12 + n * s, than, 'Một mặt của khối lập phương lớn'),
      gt: 'Khối bên trong không nhìn thấy nên có thể là màu trắng. Trên bề mặt: khối ở góc thuộc 3 mặt, khối ở cạnh thuộc 2 mặt, nên không thể lấy ' + tren + ' × 6 = ' + tren * 6 + '. Đếm riêng: 8 khối góc, các khối trên 12 cạnh và các khối giữa 6 mặt, chỉ tính các khối có màu xám: ' + kq + ' khối.'
    }, kq, [tren * 6, kq + 2, kq - 2, tren * 6 - kq > 0 ? Math.round((tren * 6 + kq) / 2) : kq + 4]);
  });

  them('Mặt còn lại của khối 2 × 2 × 2', function (R) {
    var c = [], i, lan = 0;
    var LOP = ['0', '1', 'ke', 'cheo', '3', '4'];
    function lop2(a) { var s = a[0] + a[1] + a[2] + a[3]; if (s === 2) return a[0] === a[3] ? 'cheo' : 'ke'; return String(s); } // a: [trên trái, trên phải, dưới trái, dưới phải]
    var mat, kq;
    while (lan++ < 100) {
      c = []; for (i = 0; i < 8; i++) c.push(R.n(0, 1)); // c[x + 2y + 4z]
      var g = function (x, y, z) { return c[x + 2 * y + 4 * z]; };
      mat = { 'Trước': [g(0, 0, 1), g(1, 0, 1), g(0, 0, 0), g(1, 0, 0)], 'Sau': [g(1, 1, 1), g(0, 1, 1), g(1, 1, 0), g(0, 1, 0)], 'Trái': [g(0, 1, 1), g(0, 0, 1), g(0, 1, 0), g(0, 0, 0)], 'Phải': [g(1, 0, 1), g(1, 1, 1), g(1, 0, 0), g(1, 1, 0)], 'Trên': [g(0, 1, 1), g(1, 1, 1), g(0, 0, 1), g(1, 0, 1)], 'Dưới': [g(0, 0, 0), g(1, 0, 0), g(0, 1, 0), g(1, 1, 0)] };
      kq = lop2(mat['Dưới']); var khac = {}; ['Trước', 'Sau', 'Trái', 'Phải', 'Trên'].forEach(function (k) { khac[lop2(mat[k])] = 1; });
      if (Object.keys(khac).length >= 2) break;
    }
    var MAU = { 1: '#212529' }, than = '', x0 = 8;
    ['Trước', 'Phải', 'Sau', 'Trái', 'Trên'].forEach(function (k) { var a = mat[k]; than += luoi([[a[0], a[1]], [a[2], a[3]]], 2, 2, 22, x0, 8, MAU, ' data-mat="' + k + '"') + chu(x0 + 22, 66, k, 11); x0 += 62; });
    var mauLop = { '0': [[0, 0], [0, 0]], '1': [[1, 0], [0, 0]], 'ke': [[1, 1], [0, 0]], 'cheo': [[1, 0], [0, 1]], '3': [[1, 1], [1, 0]], '4': [[1, 1], [1, 1]] };
    var ds = R.tron(LOP.filter(function (l) { return l !== kq; })).slice(0, 4).concat([kq]), thu = R.tron(ds), dI = thu.indexOf(kq);
    return cauHinh({
      vi: 'Một khối lập phương lớn ghép từ 8 khối lập phương nhỏ giống nhau, mỗi khối nhỏ màu đen hoặc màu trắng. Năm mặt của khối lớn (nhìn từ bên ngoài) trông như hình. Mặt dưới của khối lớn trông như hình nào (có thể đã xoay)?',
      en: 'A big cube is made of 8 identical small cubes, each black or white. Five faces of the big cube (seen from outside) look as shown. What does the bottom face look like (possibly rotated)?',
      hinh: svg(x0 + 4, 74, than, 'Năm mặt của khối lập phương 2 × 2 × 2'),
      gt: 'Mỗi khối nhỏ ở tầng dưới đều hiện ra ở hàng dưới của hai mặt bên (trước, sau, trái, phải). Đọc hàng dưới của bốn mặt bên để biết màu bốn khối tầng dưới, mặt dưới gồm đúng bốn khối đó: hình (' + CHU[dI] + ').'
    }, thu.map(function (l) { return nho(52, 52, luoi(mauLop[l], 2, 2, 22, 4, 4, MAU), 'Mặt 2 × 2'); }), dI);
  });

  them('Hình chiếu và số khối', function (R) {
    var n = 3, i, j, vi, en, gt, kq, than = '', s = 28;
    if (!R.cao) {
      var h = []; for (i = 0; i < n; i++) { h.push([]); for (j = 0; j < n; j++) h[i].push(R.n(0, 4)); }
      if (h.flat().filter(Boolean).length < 5) return null;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) than += '<rect x="' + (8 + j * s) + '" y="' + (8 + i * s) + '" width="' + s + '" height="' + s + '" ' + net(h[i][j] ? '#ffe8cc' : '#ffffff', 1.500) + '/>' + (h[i][j] ? chu(8 + j * s + s / 2, 8 + i * s + s / 2 + 5, String(h[i][j]), 13, ' data-h="' + i + ',' + j + '"') : '');
      than += chu(8 + n * s / 2, 8 + n * s + 18, 'phía trước', 10);
      var hoi = R.n(0, 2);
      if (hoi === 0) { kq = h.flat().reduce(function (a, b) { return a + b; }, 0); vi = 'Hình bên là sơ đồ nhìn từ trên xuống của một công trình xếp bằng các khối lập phương: số trong mỗi ô là số khối chồng lên nhau ở ô đó. Công trình có bao nhiêu khối lập phương?'; gt = 'Cộng các số trong sơ đồ: ' + kq + ' khối.'; }
      else if (hoi === 1) { kq = 0; for (j = 0; j < n; j++) kq += Math.max(h[0][j], h[1][j], h[2][j]); vi = 'Hình bên là sơ đồ nhìn từ trên xuống của một công trình xếp bằng các khối lập phương: số trong mỗi ô là số khối chồng lên nhau ở ô đó. Nhìn công trình từ phía trước, ta thấy bao nhiêu mặt hình vuông?'; gt = 'Nhìn từ phía trước, mỗi cột (từ trái sang phải) cao bằng chồng cao nhất trong cột đó: ' + [0, 1, 2].map(function (j2) { return Math.max(h[0][j2], h[1][j2], h[2][j2]); }).join(', ') + '. Cộng lại: ' + kq + ' ô vuông.'; }
      else { var mx = Math.max.apply(null, h.flat()); kq = 0; for (i = 0; i < n; i++) for (j = 0; j < n; j++) kq += mx - h[i][j]; vi = 'Hình bên là sơ đồ nhìn từ trên xuống của một công trình xếp bằng các khối lập phương: số trong mỗi ô là số khối chồng lên nhau ở ô đó. Cần thêm ít nhất bao nhiêu khối để được một hình hộp chữ nhật 3 × 3 × ' + mx + '?'; gt = 'Mỗi ô cần đủ ' + mx + ' khối; cộng phần còn thiếu ở từng ô: ' + kq + ' khối.'; }
      en = 'The plan shows a building made of cubes seen from above; each number is the number of cubes stacked on that square. ' + ['How many cubes are there?', 'How many squares do you see from the front?', 'How many cubes must be added to make a 3 × 3 × ' + Math.max.apply(null, h.flat()) + ' cuboid?'][hoi];
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(16 + n * s, 36 + n * s, than, 'Sơ đồ nhìn từ trên xuống, có số khối ở mỗi ô') }, kq, [kq + 1, kq - 1, kq + 3, kq + 2]);
    }
    var lan = 0, tr, ph, lon;
    while (lan++ < 100) { tr = [R.n(1, 3), R.n(1, 3), R.n(1, 3)]; ph = [R.n(1, 3), R.n(1, 3), R.n(1, 3)]; if (Math.max.apply(null, tr) === Math.max.apply(null, ph)) break; }
    lon = R.n(0, 1) === 1;
    if (lon) { kq = 0; for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) kq += Math.min(ph[i], tr[j]); }
    else { kq = 0; for (var v = 1; v <= 3; v++) kq += v * Math.max(tr.filter(function (x) { return x === v; }).length, ph.filter(function (x) { return x === v; }).length); }
    var ve = function (cot, x0, ten) { var t = ''; cot.forEach(function (hh, k) { for (var z = 0; z < hh; z++) t += '<rect x="' + (x0 + k * 24) + '" y="' + (84 - (z + 1) * 24) + '" width="24" height="24" ' + net('#a5d8ff', 1.500) + '/>'; }); return '<g data-' + ten + '="' + cot.join(',') + '">' + t + '</g>'; };
    than = ve(tr, 10, 'truoc') + chu(46, 104, 'Nhìn từ trước', 10) + ve(ph, 120, 'phai') + chu(156, 104, 'Nhìn từ bên phải', 10);
    vi = 'Một công trình được xếp từ các khối lập phương giống nhau trên một nền 3 × 3 ô. Nhìn từ phía trước và từ bên phải, ta thấy như hình. Công trình có ' + (lon ? 'nhiều nhất' : 'ít nhất') + ' bao nhiêu khối lập phương?';
    en = 'A building of identical cubes stands on a 3 × 3 base. Seen from the front and from the right it looks as shown. What is the ' + (lon ? 'largest' : 'smallest') + ' possible number of cubes?';
    gt = lon ? 'Chồng ở hàng i, cột j cao nhiều nhất bằng số nhỏ hơn trong hai số: chiều cao cột j nhìn từ trước và chiều cao hàng i nhìn từ bên phải. Cộng chín ô: ' + kq + ' khối.' : 'Mỗi cột nhìn từ trước và mỗi hàng nhìn từ bên phải phải có ít nhất một chồng đủ cao. Ghép một chồng chung cho một cột và một hàng có cùng chiều cao để tiết kiệm: với mỗi chiều cao h, cần số chồng cao h bằng số lớn hơn trong hai số (số cột cao h, số hàng cao h). Tổng: ' + kq + ' khối.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(210, 112, than, 'Hình nhìn từ trước và từ bên phải') }, kq, [kq + 1, kq - 1, kq + 2, tr.reduce(function (a, b) { return a + b; }, 0) + ph.reduce(function (a, b) { return a + b; }, 0)]);
  });

  /* ===== Bản 2, đợt cuối: các câu đề còn lại ===== */
  var TAM_GIAC = null; // mọi cách xếp 1..9 vào tam giác 3 cạnh × 4 ô có tổng mỗi cạnh bằng nhau, theo tổng
  function tamGiac() {
    if (TAM_GIAC) return TAM_GIAC; TAM_GIAC = {};
    // vị trí: 0,1,2 là ba đỉnh; cạnh 0–1 gồm 0,3,4,1; cạnh 1–2 gồm 1,5,6,2; cạnh 2–0 gồm 2,7,8,0
    var p = [1, 2, 3, 4, 5, 6, 7, 8, 9], c = [0, 0, 0, 0, 0, 0, 0, 0, 0], i = 0;
    function xet() { var s1 = p[0] + p[3] + p[4] + p[1], s2 = p[1] + p[5] + p[6] + p[2], s3 = p[2] + p[7] + p[8] + p[0]; if (s1 === s2 && s2 === s3) (TAM_GIAC[s1] = TAM_GIAC[s1] || []).push(p.slice()); }
    xet();
    while (i < 9) { if (c[i] < i) { var j = i % 2 ? c[i] : 0, t = p[j]; p[j] = p[i]; p[i] = t; xet(); c[i]++; i = 0; } else { c[i] = 0; i++; } }
    return TAM_GIAC;
  }
  them('Tổng trên các cạnh bằng nhau', function (R) {
    var bang = tamGiac(), S = R.chon(Object.keys(bang).map(Number)), dap = R.chon(bang[S]), hoi, hien, lan = 0;
    while (lan++ < 200) {
      hoi = R.n(0, 8); var con = R.tron(day(0, 8).filter(function (x) { return x !== hoi; })); hien = [];
      for (var k = 0; k < con.length; k++) {
        var ds = {}; bang[S].forEach(function (q) { if (hien.every(function (x) { return q[x] === dap[x]; })) ds[q[hoi]] = 1; });
        if (Object.keys(ds).length === 1) break; hien.push(con[k]);
      }
      if (hien.length <= (R.cao ? 4 : 6) && hien.length >= (R.cao ? 2 : 3)) break;
    }
    var TOA = [[40, 200], [240, 200], [140, 27], [90, 200], [140, 200], [215, 157], [165, 70], [115, 70], [65, 157]];
    TOA = [[40, 200], [240, 200], [140, 27], [107, 200], [173, 200], [207, 142], [173, 85], [107, 85], [73, 142]];
    var than = '<polygon points="40,200 240,200 140,27" fill="none" stroke="' + NET + '" stroke-width="2"/>';
    TOA.forEach(function (t, i) { than += '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="16" ' + net(i === hoi ? '#ffe066' : '#ffffff', 2) + '/>' + (i === hoi ? chu(t[0], t[1] + 6, '?', 16) : hien.indexOf(i) >= 0 ? chu(t[0], t[1] + 6, String(dap[i]), 15, ' data-o="' + i + '"') : ''); });
    return cauSo(R, {
      vi: 'An muốn điền các số từ 1 đến 9 vào chín hình tròn (mỗi hình một số khác nhau) sao cho tổng bốn số trên mỗi cạnh của tam giác đều bằng ' + S + '. An đã điền vài số như hình. Số nào phải điền vào hình tròn có dấu ?',
      en: 'An wants to write the numbers 1 to 9 in the nine circles (all different) so that the four numbers on each side of the triangle add up to ' + S + '. Some are already written. Which number goes in the circle marked ?',
      hinh: svg(280, 225, '<g data-tong="' + S + '">' + than + '</g>', 'Tam giác có chín hình tròn trên ba cạnh'),
      gt: 'Cộng ba cạnh: mỗi số ở đỉnh được tính hai lần, nên tổng ba số ở đỉnh = 3 × ' + S + ' − 45 = ' + (3 * S - 45) + '. Kết hợp các số đã biết, suy ra từng cạnh còn thiếu bao nhiêu, rồi chọn số chưa dùng thích hợp: số cần điền là ' + dap[hoi] + '.'
    }, dap[hoi], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (v) { return v >= 1 && v !== dap[hoi] && hien.every(function (x) { return dap[x] !== v; }); }).slice(0, 4));
  });

  them('Số kề nhau hơn kém 1', function (R) {
    var lan = 0, W, H, mat, A, B, a, b, D, dist, kq, hoi;
    function bfs(s) { var d = {}, q = [s]; d[s] = 0; while (q.length) { var u = q.shift(), r = Math.floor(u / W), c = u % W; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (x) { var r2 = r + x[0], c2 = c + x[1], v = r2 * W + c2; if (r2 < 0 || r2 >= H || c2 < 0 || c2 >= W || mat[v] || d[v] !== undefined) return; d[v] = d[u] + 1; q.push(v); }); } return d; }
    while (lan++ < 300) {
      W = R.n(4, 5); H = 4; mat = {}; var lo = R.cao ? R.n(1, 3) : 0; for (var i = 0; i < lo; i++) mat[R.n(0, W * H - 1)] = 1;
      var o = day(0, W * H - 1).filter(function (x) { return !mat[x]; }); A = R.chon(o); var dA = bfs(A);
      if (o.some(function (x) { return dA[x] === undefined; })) continue;
      var xa = o.filter(function (x) { return dA[x] >= 3; }); if (!xa.length) continue; B = R.chon(xa); D = dA[B]; var dB = bfs(B);
      a = R.n(1, 12); b = a + D;
      // miền giá trị từng ô: |v − a| ≤ dA, |v − b| ≤ dB, cùng tính chẵn lẻ với a + dA
      var mien = {}; o.forEach(function (x) { var lo2 = Math.max(a - dA[x], b - dB[x]), hi = Math.min(a + dA[x], b + dB[x]); var ds = []; for (var v = lo2; v <= hi; v++) if ((v - a - dA[x]) % 2 === 0) ds.push(v); mien[x] = ds; });
      if (!R.cao) { var tren = o.filter(function (x) { return x !== A && x !== B && mien[x].length === 1; }); if (!tren.length) continue; hoi = R.chon(tren); kq = mien[hoi][0]; break; }
      if (o.every(function (x) { return mien[x].length === 1; })) { var t = {}; o.forEach(function (x) { t[mien[x][0]] = 1; }); kq = Object.keys(t).length; break; }
    }
    if (kq === undefined) return null;
    var s = 46, than = '';
    for (var x = 0; x < W * H; x++) { var r = Math.floor(x / W), c = x % W, cx = 26 + c * s, cy = 26 + r * s; if (mat[x]) continue; if (c < W - 1 && !mat[x + 1]) than += '<path d="M' + (cx + 14) + ' ' + cy + 'H' + (cx + s - 14) + '" stroke="' + NET + '" stroke-width="2"/>'; if (r < H - 1 && !mat[x + W]) than += '<path d="M' + cx + ' ' + (cy + 14) + 'V' + (cy + s - 14) + '" stroke="' + NET + '" stroke-width="2"/>'; than += '<circle cx="' + cx + '" cy="' + cy + '" r="14" ' + net(x === hoi ? '#ffe066' : '#ffffff', 2) + ' data-o="' + x + '"/>' + (x === A ? chu(cx, cy + 5, String(a), 14, ' data-gt="' + x + ':' + a + '"') : x === B ? chu(cx, cy + 5, String(b), 14, ' data-gt="' + x + ':' + b + '"') : x === hoi ? chu(cx, cy + 6, '?', 16) : ''); }
    var vi = 'Pia viết một số vào mỗi hình tròn, sao cho hai hình tròn được nối với nhau thì có hai số hơn kém nhau đúng 1. Pia đã viết số ' + a + ' và số ' + b + ' như hình. ' + (R.cao ? 'Pia viết tất cả bao nhiêu số khác nhau?' : 'Số trong hình tròn có dấu ? là số nào?');
    var en = 'Pia writes a number in each circle so that numbers in joined circles differ by exactly 1. She has written ' + a + ' and ' + b + ' as shown. ' + (R.cao ? 'How many different numbers does she write?' : 'Which number is in the circle marked ?');
    var gt = 'Đi từ ' + a + ' tới ' + b + ' cần ít nhất ' + D + ' bước, mà mỗi bước số chỉ tăng hoặc giảm 1, trong khi ' + b + ' − ' + a + ' = ' + D + '. Vậy trên mọi đường ngắn nhất, số phải tăng đều 1 mỗi bước: hình tròn cách ô ' + a + ' k bước (trên đường ngắn nhất) ghi ' + a + ' + k. ' + (R.cao ? 'Mọi hình tròn đều nằm trên một đường như thế, nên các số viết ra là ' + a + ', ' + (a + 1) + ', …, ' + b + ': ' + kq + ' số.' : 'Ô có dấu ? ghi ' + kq + '.');
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(W * s + 6, H * s + 6, than, 'Các hình tròn nối với nhau') }, kq, [kq + 1, kq - 1, kq + 2, R.cao ? W * H : a + D - 1]);
  });

  var KHI = ['○', '△', '□', '☆'], THAP_TAT = {};
  them('Tháp gộp kí hiệu', function (R) {
    var n = 4, lan = 0, duoi, thap, hien, hoi, kq;
    function dung(d) { var t = [d]; for (var h = 1; h < n; h++) { var tr = t[h - 1], m = []; for (var i = 0; i + 1 < tr.length; i++) m.push(tr[i] | tr[i + 1]); t.push(m); } return t; }
    function chuoi(m) { return KHI.filter(function (k, i) { return m >> i & 1; }).join(' ') || '(trống)'; }
    var VT = []; for (var r_ = 0; r_ < n; r_++) for (var c_ = 0; c_ < n - r_; c_++) VT.push([r_, c_]); // 10 ô của tháp
    var oVT = function (r, c) { for (var z = 0; z < VT.length; z++) if (VT[z][0] === r && VT[z][1] === c) return z; };
    var K = R.cao ? 16 : 8, SO = Math.pow(K - 1, 4); // Cơ bản: 3 loại kí hiệu; Nâng cao: 4 loại
    if (!THAP_TAT[K]) { var T0 = new Uint8Array(SO * 10), z0 = 0; for (var a = 1; a < K; a++) for (var b = 1; b < K; b++) for (var c = 1; c < K; c++) for (var d = 1; d < K; d++) { var t0 = dung([a, b, c, d]); VT.forEach(function (v, z) { T0[z0 * 10 + z] = t0[v[0]][v[1]]; }); z0++; } THAP_TAT[K] = T0; }
    var TAT = THAP_TAT[K];
    while (lan++ < 100) {
      duoi = []; for (var i = 0; i < n; i++) duoi.push(R.n(1, K - 1)); thap = dung(duoi);
      hoi = R.n(0, n - 1); hien = {}; var o = R.tron(VT.filter(function (x) { return !(x[0] === 0 && x[1] === hoi); }));
      var con = []; for (var z = 0; z < SO; z++) con.push(z);
      for (var k = 0; k <= o.length; k++) {
        var tap = 0, dem = 0; for (var e = 0; e < con.length; e++) { var bit = 1 << TAT[con[e] * 10 + hoi]; if (!(tap & bit)) { tap |= bit; dem++; } }
        if (dem === 1) { for (var g = 1; g < K; g++) if (tap >> g & 1) kq = g; break; }
        if (k === o.length) break;
        var oz = oVT(o[k][0], o[k][1]), gt_ = thap[o[k][0]][o[k][1]]; hien[o[k].join()] = gt_; con = con.filter(function (x) { return TAT[x * 10 + oz] === gt_; });
      }
      if (kq !== undefined && Object.keys(hien).length <= (R.cao ? 6 : 8) && Object.keys(hien).length >= 3) break; kq = undefined;
    }
    if (kq === undefined) return null;
    var than = '', w = 62, h = 40;
    thap.forEach(function (hg, r) { hg.forEach(function (v, c) { var x = 10 + c * w + r * w / 2, y = 10 + (n - 1 - r) * h, k = r + ',' + c, la = r === 0 && c === hoi; than += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + net(la ? '#ffe066' : '#ffffff', 2) + '/>' + (la ? chu(x + w / 2, y + 26, '?', 16) : hien[k] !== undefined ? chu(x + w / 2, y + 25, chuoi(hien[k]), 13, ' data-o="' + k + ':' + hien[k] + '"') : ''); }); });
    var dungS = chuoi(kq), khac = namKhac(R, dungS, [chuoi(kq ^ 1), chuoi(kq ^ 2), chuoi(kq ^ 4), chuoi(K - 1), K > 8 ? chuoi(kq | 8) : chuoi(kq ^ 3)], function () { return chuoi(R.n(1, K - 1)); });
    if (!khac) return null;
    return cauChu(R, {
      vi: 'Tina vẽ kí hiệu (' + KHI.slice(0, R.cao ? 4 : 3).join(', ') + ') vào các ô của tháp. Mỗi ô ở hàng trên chứa đúng các kí hiệu có trong hai ô ngay bên dưới nó (mỗi loại vẽ một lần). Một số ô đã vẽ như hình. Tina phải vẽ những kí hiệu nào vào ô có dấu ?',
      en: 'Tina draws symbols in the cells of the pyramid. Each cell above contains exactly the symbols of the two cells directly below it (each kind once). Some cells are done. Which symbols must she draw in the cell marked ?',
      hinh: svg(20 + n * w, 20 + n * h, than, 'Tháp ô có các kí hiệu'),
      gt: 'Kí hiệu nào có ở một ô thì có ở mọi ô phía trên nó; kí hiệu nào không có ở một ô thì không có ở hai ô ngay bên dưới. Từ các ô đã biết, xét từng loại kí hiệu xem ô dấu ? bắt buộc có hay không: ô đó phải là ' + dungS + '.'
    }, dungS, khac);
  });

  them('Đặt mảnh vào ô trắng', function (R) {
    var n = 5, lan = 0, den, manh, kq;
    function ngau(k) { var ds = [[0, 0]], co = { '0,0': 1 }; while (ds.length < k) { var p = R.chon(ds), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]]; if (!co[q.join()]) { co[q.join()] = 1; ds.push(q); } } return chuanM(ds); }
    function datDuoc(bt) { for (var v = 0; v < bt.length; v++) { var b = bt[v]; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var ok = true; for (var k = 0; k < b.length && ok; k++) { var x = b[k][0] - b[0][0] + r, y = b[k][1] - b[0][1] + c; if (x < 0 || x >= n || y < 0 || y >= n || den[x * n + y]) ok = false; } if (ok) return true; } } return false; }
    while (lan++ < 60) {
      manh = []; var k2 = 0; while (manh.length < 5 && k2++ < 60) { var m = ngau(R.cao ? 5 : 4), kh = JSON.stringify(m); if (manh.some(function (x) { return bienThe(x).some(function (b) { return JSON.stringify(b) === kh; }); })) continue; manh.push(m); }
      if (manh.length < 5) continue;
      var bts = manh.map(bienThe); den = {};
      for (var buoc = 0; buoc < 40; buoc++) { // thêm/bớt ô xám cho tới khi đúng một mảnh không đặt được
        var khong = []; bts.forEach(function (bt, i2) { if (!datDuoc(bt)) khong.push(i2); });
        if (khong.length === 1) { kq = khong[0]; break; }
        var xam = Object.keys(den);
        if (!khong.length) den[R.n(0, n * n - 1)] = 1; else if (xam.length) delete den[R.chon(xam)]; else break;
      }
      if (kq !== undefined && Object.keys(den).length >= (R.cao ? 6 : 5)) break; kq = undefined;
    }
    if (kq === undefined) return null;
    var s = 30, than = ''; for (var x = 0; x < n * n; x++) than += '<rect x="' + (6 + (x % n) * s) + '" y="' + (6 + Math.floor(x / n) * s) + '" width="' + s + '" height="' + s + '" fill="' + (den[x] ? '#868e96' : '#ffffff') + '" stroke="' + NET + '" stroke-width="1.500"/>';
    var MAU = ['#ffc9c9', '#d0ebff', '#d3f9d8', '#fff3bf', '#e5dbff'];
    return cauHinh({
      vi: 'Hình nào dưới đây (được xoay hoặc lật) KHÔNG thể đặt khít vào các ô trắng của hình vuông lớn (không đè lên ô xám)?',
      en: 'Which shape, even when rotated or flipped, can NOT be placed onto the white squares of the big square (without covering grey squares)?',
      hinh: svg(12 + n * s, 12 + n * s, '<g data-den="' + Object.keys(den).join(',') + '">' + than + '</g>', 'Hình vuông 5 × 5 có các ô xám'),
      gt: 'Với từng mảnh, tìm một chỗ trên phần trắng đủ chỗ cho nó (thử xoay, lật). Các mảnh khác đều tìm được chỗ; mảnh (' + CHU[kq] + ') thì ở chỗ nào cũng đè lên ô xám hoặc ra ngoài.'
    }, manh.map(function (m, i) { return nho(100, 100, '<g data-manh="' + m.map(function (v) { return v.join(','); }).join(' ') + '">' + veManh(m, 18, 6, 6, MAU[i]) + '</g>', 'Mảnh ghép'); }), kq);
  });

  them('Mảnh còn thiếu của hoa văn', function (R) {
    var lan = 0, mau, n = 6, pr, pc, r0, c0, dung, tat;
    while (lan++ < 200) {
      pr = R.n(2, 3); pc = R.n(2, 3); var goc = []; for (var r = 0; r < pr; r++) { goc.push([]); for (var c = 0; c < pc; c++) goc[r].push(R.n(1, R.cao ? 3 : 2)); }
      if (R.cao) { var dich = R.n(1, pc - 1); mau = []; for (r = 0; r < n; r++) { mau.push([]); for (c = 0; c < n; c++) mau[r].push(goc[r % pr][(c + dich * Math.floor(r / pr)) % pc]); } }
      else { mau = []; for (r = 0; r < n; r++) { mau.push([]); for (c = 0; c < n; c++) mau[r].push(goc[r % pr][c % pc]); } }
      r0 = R.n(1, n - 3); c0 = R.n(1, n - 3);
      var cua = function (a, b) { return [[mau[a][b], mau[a][b + 1]], [mau[a + 1][b], mau[a + 1][b + 1]]]; };
      dung = cua(r0, c0);
      var ung = [bienLuoi(dung, 1), bienLuoi(dung, 2), bienLuoi(dung, 4), bienLuoi(dung, 6), cua(r0, c0 + 1), cua(r0 + 1, c0), [[dung[0][0], dung[1][1]], [dung[1][0], dung[0][1]]]];
      tat = [dung]; ung.forEach(function (u) { if (tat.length < 5 && tat.every(function (t) { return khoaLuoi(t) !== khoaLuoi(u); })) tat.push(u); });
      if (tat.length === 5) break;
    }
    if (tat.length < 5) return null;
    var MAU = { 1: '#ffffff', 2: '#4c6ef5', 3: '#fab005' }, s = 26, than = '';
    for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++) { var trong = r2 >= r0 && r2 < r0 + 2 && c2 >= c0 && c2 < c0 + 2; than += '<rect x="' + (6 + c2 * s) + '" y="' + (6 + r2 * s) + '" width="' + s + '" height="' + s + '" fill="' + (trong ? '#e9ecef' : MAU[mau[r2][c2]]) + '" stroke="' + NET + '" stroke-width="1.200"/>'; }
    than += chu(6 + (c0 + 1) * s, 6 + (r0 + 1) * s + 8, '?', 22);
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({
      vi: 'Hoa văn trên tấm thảm được lặp lại đều đặn, nhưng bị mất một mảnh 2 × 2 ô. Mảnh nào điền vào chỗ trống để hoàn chỉnh hoa văn (không xoay mảnh)?',
      en: 'The pattern on the carpet repeats regularly, but a 2 × 2 piece is missing. Which piece completes the pattern (without turning it)?',
      hinh: svg(12 + n * s, 12 + n * s, '<g data-luoi="' + mau.map(function (h, r) { return h.map(function (v, c) { return r >= r0 && r < r0 + 2 && c >= c0 && c < c0 + 2 ? 0 : v; }).join(''); }).join('/') + '">' + than + '</g>', 'Hoa văn lặp lại có một chỗ trống'),
      gt: 'Tìm khối hoa văn được lặp lại (cứ ' + pr + ' hàng và ' + pc + ' cột' + (R.cao ? ', mỗi lần xuống thì lệch sang một chút' : '') + '). Đọc màu các ô trống theo quy luật đó từ các ô cùng vị trí trong khối lặp: được mảnh (' + CHU[dI] + ').'
    }, thu.map(function (t) { return nho(60, 60, luoi(tat[t], 2, 2, 26, 4, 4, MAU), 'Mảnh 2 × 2'); }), dI);
  });

  them('Gạch hai màu cân bằng', function (R) {
    // mỗi viên gạch chia hai nửa tam giác theo đường chéo; mỗi nửa: 0 trắng, 1 đen, 2 xám
    var LOAI = R.cao ? [[1, 1, 2, 0], [2, 2, 1, 0], [1, 0, 1, 0], [2, 0, 2, 2], [1, 1, 1, 2], [0, 2, 0, 0], [1, 2, 1, 2], [2, 1, 0, 0], [1, 1, 1, 0]] : [[1, 1], [2, 2], [1, 2], [1, 0], [2, 0], [0, 0]], lan = 0, bang, thieu, kq, opts;
    function tong(ds) { var d = 0, x = 0; ds.forEach(function (t) { t.forEach(function (v) { if (v === 1) d++; if (v === 2) x++; }); }); return d - x; }
    while (lan++ < 300) {
      bang = []; for (var i = 0; i < 9; i++) bang.push(R.chon(LOAI)); thieu = R.n(0, 8);
      var con = bang.filter(function (t, j) { return j !== thieu; }), d0 = tong(con);
      opts = R.tron(LOAI).slice(0, 5); var tot = opts.filter(function (t) { return d0 + tong([t]) === 0; });
      if (tot.length === 1 && opts.map(function (t) { return d0 + tong([t]); }).filter(function (v, j, a) { return a.indexOf(v) === j; }).length >= 3) { kq = opts.indexOf(tot[0]); break; }
    }
    if (kq === undefined) return null;
    var MAU = ['#ffffff', '#212529', '#adb5bd'], s = 44;
    function gach(t, x, y, them) {
      var X = x + s / 2, Y = y + s / 2, tg = t.length === 2 ? [[x, y, x + s, y, x, y + s], [x + s, y, x + s, y + s, x, y + s]] : [[x, y, x + s, y, X, Y], [x + s, y, x + s, y + s, X, Y], [x + s, y + s, x, y + s, X, Y], [x, y + s, x, y, X, Y]];
      return '<g' + (them || '') + '>' + tg.map(function (p, k) { return '<polygon points="' + p[0] + ',' + p[1] + ' ' + p[2] + ',' + p[3] + ' ' + p[4] + ',' + p[5] + '" fill="' + MAU[t[k]] + '" stroke="' + NET + '" stroke-width="1.200"/>'; }).join('') + '</g>'; }
    var than = '';
    bang.forEach(function (t, j) { var x = 6 + (j % 3) * s, y = 6 + Math.floor(j / 3) * s; than += j === thieu ? '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="#fff9db" stroke="' + NET + '" stroke-width="1.200"/>' + chu(x + s / 2, y + s / 2 + 7, '?', 18) : gach(t, x, y, ' data-gach="' + t.join(',') + '"'); });
    return cauHinh({
      vi: 'Hình được lát bằng các viên gạch vuông, mỗi viên chia thành ' + (R.cao ? 'bốn' : 'hai') + ' tam giác bằng nhau (trắng, đen hoặc xám). Phải đặt viên gạch nào vào ô có dấu ? để tổng diện tích phần màu xám bằng tổng diện tích phần màu đen?',
      en: 'The floor is made of square tiles, each split into ' + (R.cao ? 'four' : 'two') + ' equal triangles (white, black or grey). Which tile must be put in the place marked ? so that the grey area equals the black area?',
      hinh: svg(12 + 3 * s, 12 + 3 * s, than, 'Bảng 3 × 3 viên gạch, một ô trống'),
      gt: 'Đếm theo ' + (R.cao ? 'phần tư' : 'nửa') + ' viên gạch: trên hình đã có ' + bang.filter(function (t, j) { return j !== thieu; }).reduce(function (a, t) { return a + t.filter(function (v) { return v === 1; }).length; }, 0) + ' phần đen và ' + bang.filter(function (t, j) { return j !== thieu; }).reduce(function (a, t) { return a + t.filter(function (v) { return v === 2; }).length; }, 0) + ' phần xám. Viên gạch thêm vào phải bù đúng phần chênh lệch: viên (' + CHU[kq] + ').'
    }, opts.map(function (t) { return nho(56, 56, gach(t, 6, 6, ' data-gach="' + t.join(',') + '"'), 'Viên gạch hai tam giác'); }), kq);
  });

  /* ===== Bản 2, đợt bổ sung: 7 câu tranh không gian còn lại ===== */
  them('Tờ gấp có cánh và lỗ', function (R) {
    var n = 3, cC = R.cao ? 3 : 2, cL = R.cao ? cC : 0, cR = cC, W = cL + cC + cR, lan = 0, truoc, sau, kq, i, j;
    // truoc[r][x], sau[r][x]: x theo cột khi nhìn mặt trước, từ trái sang phải; 'o' là lỗ thủng (xuyên hai mặt)
    while (lan++ < 100) {
      truoc = []; sau = [];
      for (i = 0; i < n; i++) { truoc.push([]); sau.push([]); for (j = 0; j < W; j++) { var la = j < cL || j >= cL + cC, lo = la && R.n(0, 9) < 4; truoc[i].push(lo ? 'o' : R.n(1, 9)); sau[i].push(lo ? 'o' : la ? R.n(1, 9) : 0); } }
      // gấp cánh phải (mặt sau cánh lật lên, cột sát nếp gấp đè lên cột phải cùng của phần giữa), rồi cánh trái
      var tren = []; for (i = 0; i < n; i++) { tren.push([]); for (j = 0; j < cC; j++) tren[i].push(truoc[i][cL + j]); }
      for (i = 0; i < n; i++) for (j = 0; j < cR; j++) { var o = cL + cC + j, dich = cC - 1 - j; if (dich >= 0 && sau[i][o] !== 'o') tren[i][dich] = sau[i][o]; }
      if (R.cao) for (i = 0; i < n; i++) for (j = 0; j < cL; j++) { var o2 = cL - 1 - j, dich2 = j; if (sau[i][o2] !== 'o') tren[i][dich2] = sau[i][o2]; }
      kq = 0; var quaLo = 0; for (i = 0; i < n; i++) for (j = 0; j < cC; j++) { kq += tren[i][j]; if (tren[i][j] === truoc[i][cL + j]) quaLo++; }
      if (quaLo >= 2 && quaLo <= 4) break;
    }
    var s = 30, ve = function (g, ten, x0, nguoc) { var t = '<g data-' + ten + '="' + g.map(function (h) { return h.join(','); }).join('/') + '">'; for (var r = 0; r < n; r++) for (var x = 0; x < W; x++) { var xx = nguoc ? W - 1 - x : x, v = g[r][x], X = x0 + xx * s, Y = 8 + r * s, giua = x >= cL && x < cL + cC; t += '<rect x="' + X + '" y="' + Y + '" width="' + s + '" height="' + s + '" fill="' + (giua ? '#fff9db' : '#e7f5ff') + '" stroke="#adb5bd" stroke-width="1"/>' + (v === 'o' ? '<circle cx="' + (X + s / 2) + '" cy="' + (Y + s / 2) + '" r="9" fill="#ffffff" stroke="' + NET + '" stroke-width="1.500"/>' : v ? chu(X + s / 2, Y + s / 2 + 5, String(v), 13) : ''); }
      [cL, cL + cC].forEach(function (k) { if (k > 0 && k < W) { var xx = nguoc ? W - k : k; t += '<path d="M' + (x0 + xx * s) + ' 4V' + (12 + n * s) + '" stroke="#e03131" stroke-width="2" stroke-dasharray="5 3"/>'; } });
      return t + '<rect x="' + x0 + '" y="8" width="' + W * s + '" height="' + n * s + '" fill="none" stroke="' + NET + '" stroke-width="2"/></g>'; };
    var than = ve(truoc, 'truoc', 8, false) + chu(8 + W * s / 2, n * s + 26, 'Mặt trước', 11) + ve(sau, 'sau', W * s + 40, true) + chu(W * s + 40 + W * s / 2, n * s + 26, 'Mặt sau (lật tờ giấy sang trái)', 11);
    var vi = 'Tờ gấp của Mike có ' + (R.cao ? 'hai cánh (trái, phải)' : 'một cánh bên phải') + ', trên cánh có các lỗ thủng; các số được in ở cả hai mặt như hình (phần giữa chỉ in số ở mặt trước). ' + (R.cao ? 'Mike gấp cánh phải theo đường kẻ đỏ đè lên phần giữa, rồi gấp tiếp cánh trái đè lên trên.' : 'Mike gấp cánh phải theo đường kẻ đỏ đè lên phần giữa.') + ' Tổng các số Mike nhìn thấy trên phần giữa lúc đó (kể cả số nhìn qua lỗ) là bao nhiêu?';
    var en = 'Mike’s leaflet has ' + (R.cao ? 'two flaps (left and right)' : 'a flap on the right') + ' with holes; numbers are printed on both sides as shown (the middle part only on the front). ' + (R.cao ? 'He folds the right flap over the middle along the red line, then the left flap on top.' : 'He folds the right flap over the middle along the red line.') + ' What is the sum of the numbers he sees on the middle part (including those seen through holes)?';
    var gt = 'Khi gấp, cánh lật úp nên ta nhìn thấy mặt sau của cánh, và cột sát nếp gấp nằm đè lên cột sát nếp gấp của phần giữa (hình bị lật trái – phải). Ở chỗ có lỗ thì nhìn xuyên xuống lớp bên dưới. Lần lượt xét từng ô của phần giữa, tổng các số nhìn thấy là ' + kq + '.';
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(2 * W * s + 56, n * s + 36, than, 'Mặt trước và mặt sau của tờ gấp có lỗ') }, kq, [kq + 2, kq - 2, kq + 4, kq + 1]);
  });

  them('Cầu thang xoắn quanh cột', function (R) {
    var k = R.cao ? R.chon([8, 10, 12]) : R.chon([6, 8]), lan = 0, N, thay, hien = [];
    var lech = R.n(0, k - 1);
    function goc(i) { return 2 * Math.PI * (i + lech + 0.5) / k; }
    while (lan++ < 100) { N = R.n(R.cao ? 2 * k : k + 2, R.cao ? 3 * k : 2 * k); thay = []; for (var i = 0; i < N; i++) if (Math.cos(goc(i)) > 0) thay.push(i); if (thay[0] === 0 && thay[thay.length - 1] === N - 1) break; }
    if (!(thay[0] === 0 && thay[thay.length - 1] === N - 1)) return null;
    var cx = 90, rC = 26, rB = 56, h = Math.min(14, 300 / N), day0 = 26 + N * h, than = '<rect x="' + (cx - rC) + '" y="10" width="' + 2 * rC + '" height="' + (day0 - 6) + '" fill="#dee2e6" stroke="' + NET + '" stroke-width="1.500"/>';
    thay.forEach(function (i) { var g = goc(i), x = cx + rB * Math.sin(g) * 0.8, y = day0 - i * h, w = 22 + 14 * Math.cos(g); than += '<rect x="' + (x - w / 2).toFixed(1) + '" y="' + (y - 6).toFixed(1) + '" width="' + w.toFixed(1) + '" height="6" fill="#d9480f" stroke="' + NET + '" stroke-width="1" data-bac="' + y.toFixed(1) + '"/>'; });
    var kq = N - thay.length;
    return cauSo(R, {
      vi: 'Một cầu thang xoắn quanh một cột tròn, đi từ chân cột lên tới đỉnh. Các bậc cao bằng nhau và cách đều nhau quanh cột. Từ chỗ đứng, ta nhìn thấy ' + thay.length + ' bậc (như hình), kể cả bậc dưới cùng và bậc trên cùng; các bậc ở phía sau bị cột che khuất. Có bao nhiêu bậc không nhìn thấy?',
      en: 'A spiral staircase winds around a round pillar from the bottom to the top. All steps are equally high and evenly spaced around the pillar. We can see ' + thay.length + ' steps (as shown), including the lowest and the highest; the steps behind are hidden by the pillar. How many steps cannot be seen?',
      hinh: svg(180, day0 + 14, than, 'Cầu thang xoắn quanh cột, chỉ thấy các bậc phía trước'),
      gt: 'Các bậc cao bằng nhau nên khoảng cách theo chiều cao giữa hai bậc liền nhau luôn như nhau. Đo theo khoảng đó, từ bậc dưới cùng tới bậc trên cùng có ' + N + ' bậc. Thấy ' + thay.length + ' bậc nên có ' + N + ' − ' + thay.length + ' = ' + kq + ' bậc bị che.'
    }, kq, [kq + 1, kq - 1, thay.length, kq + 2]);
  });

  them('Ghép hai mảnh thành hình', function (R) {
    var lan = 0, dich, A, B, manh, kq, a, b;
    function ngau(k) { var ds = [[0, 0]], co = { '0,0': 1 }; while (ds.length < k) { var p = R.chon(ds), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]]; if (!co[q.join()]) { co[q.join()] = 1; ds.push(q); } } return chuanM(ds); }
    function lien(ds) { var co = {}; ds.forEach(function (p) { co[p.join()] = 1; }); var da = {}, st = [ds[0]]; da[ds[0].join()] = 1; while (st.length) { var p = st.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var k = (p[0] + d[0]) + ',' + (p[1] + d[1]); if (co[k] && !da[k]) { da[k] = 1; st.push(k.split(',').map(Number)); } }); } return Object.keys(da).length === ds.length; }
    while (lan++ < 200) {
      if (R.cao) { dich = ngau(R.n(9, 11)); } else { a = R.n(2, 3); b = R.n(4, 5); dich = []; for (var r = 0; r < a; r++) for (var c = 0; c < b; c++) dich.push([r, c]); }
      var k = R.n(Math.floor(dich.length / 2) - 1, Math.ceil(dich.length / 2) + 1), x = [R.chon(dich)], co = {}; co[x[0].join()] = 1;
      while (x.length < k) { var p = R.chon(x), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]], kk = q.join(); if (co[kk] || !dich.some(function (t) { return t.join() === kk; })) continue; co[kk] = 1; x.push(q); }
      var y = dich.filter(function (t) { return !co[t.join()]; });
      if (!lien(y) || y.length < 3) continue;
      A = chuanM(x); B = chuanM(y);
      var D1 = ngau(A.length), D2 = ngau(B.length);
      manh = R.tron([A, B, D1, D2]);
      var tot = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (manh[i].length + manh[j].length === dich.length && lat(dich, 5, 6, [manh[i], manh[j]], false) < Infinity) tot.push((i + 1) + ' và ' + (j + 1));
      var giong = manh.some(function (m, i2) { return manh.some(function (m2, j2) { return j2 > i2 && bienThe(m).some(function (t) { return JSON.stringify(t) === JSON.stringify(chuanM(m2)); }); }); });
      if (tot.length === 1 && !giong) { kq = tot[0]; break; }
    }
    if (!kq) return null;
    var MAU = ['#ffc9c9', '#d0ebff', '#d3f9d8', '#fff3bf'], s = 20, than = '', x0 = 8;
    manh.forEach(function (m, i) { var w = Math.max.apply(null, m.map(function (v) { return v[1]; })) + 1; than += '<g data-manh="' + m.map(function (v) { return v.join(','); }).join(' ') + '">' + veManh(m, s, x0, 24, MAU[i]) + '</g>' + chu(x0 + w * s / 2, 16, String(i + 1), 13); x0 += w * s + 18; });
    var hd = ''; if (R.cao) { hd = '<g data-dich="' + dich.map(function (v) { return v.join(','); }).join(' ') + '">' + veManh(chuanM(dich), 14, x0 + 16, 24, '#e9ecef') + '</g>'; x0 += 120; }
    var cap = []; for (var i3 = 1; i3 <= 4; i3++) for (var j3 = i3 + 1; j3 <= 4; j3++) cap.push(i3 + ' và ' + j3);
    return cauChu(R, {
      vi: 'An có bốn mảnh ghép (được xoay hoặc lật). Hai mảnh nào ghép khít với nhau thành ' + (R.cao ? 'hình màu xám bên phải' : 'một hình chữ nhật ' + a + ' × ' + b) + '?',
      en: 'An has four pieces (they may be rotated or flipped). Which two fit together to form ' + (R.cao ? 'the grey shape on the right' : 'a ' + a + ' × ' + b + ' rectangle') + '?',
      hinh: svg(x0 + 8, 24 + 6 * s, than + hd, 'Bốn mảnh ghép đánh số'),
      gt: 'Hình cần ghép có ' + dich.length + ' ô nên hai mảnh phải có tổng ' + dich.length + ' ô; loại các cặp không đủ ô. Với các cặp còn lại, thử đặt mảnh lớn vào một góc rồi xem chỗ trống còn lại có đúng hình dạng mảnh kia không: chỉ cặp ' + kq + ' ghép được.'
    }, kq, R.tron(cap.filter(function (c) { return c !== kq; })).slice(0, 4));
  });

  them('Khối sau bức tường', function (R) {
    var SK = R.cao ? 4 : 3, W = 9, hw = 2, lan = 0, khoi, MAU = ['#e03131', '#1971c2', '#2f9e44', '#f08c00'], i;
    function anh(sau, tuong, mirror, daoThuTu) { // ảnh nhìn: mảng theo cột x, theo độ cao y → màu (0 trống, 9 tường)
      var g = []; for (var x = 0; x < W; x++) { g.push([]); for (var y = 0; y < 7; y++) g[x].push(0); }
      var ve = function (x1, x2, h, m) { for (var x = x1; x < x2; x++) for (var y = 0; y < h; y++) g[mirror ? W - 1 - x : x][y] = m; };
      var ds = khoi.slice().sort(function (a, b) { return daoThuTu ? a[3] - b[3] : b[3] - a[3]; });
      if (sau && tuong) ve(0, W, hw, 9);
      ds.forEach(function (k) { ve(k[0], k[1], k[2], k[4]); });
      if (!sau && tuong) ve(0, W, hw, 9);
      return g;
    }
    function khoa(g) { return g.map(function (c) { return c.join(''); }).join('/'); }
    var tat;
    while (lan++ < 200) {
      khoi = []; for (i = 0; i < SK; i++) { var w = R.n(2, 3), x = R.n(0, W - w); khoi.push([x, x + w, R.n(3, 6), i + 1, i + 1]); }
      var dung = anh(true, true, true, true), ung = [anh(false, true, true, false), anh(true, true, false, true), anh(true, true, true, false), anh(false, true, false, false), anh(true, false, true, true)];
      tat = [dung]; ung.forEach(function (u) { if (tat.length < 5 && tat.every(function (t) { return khoa(t) !== khoa(u); })) tat.push(u); });
      // mỗi khối phải che một phần khối khác khi nhìn từ trước hoặc sau, và đủ 5 phương án khác nhau
      var chong = khoi.some(function (a, ia) { return khoi.some(function (b, ib) { return ia !== ib && a[0] < b[1] && b[0] < a[1]; }); });
      if (tat.length === 5 && chong && khoa(anh(true, true, true, false)) !== khoa(anh(true, true, true, true))) break; tat = null;
    }
    if (!tat) return null;
    var s = 14, veAnh = function (g, x0, y0) { var t = ''; for (var x = 0; x < W; x++) for (var y = 0; y < 7; y++) if (g[x][y]) t += '<rect x="' + (x0 + x * s) + '" y="' + (y0 + (6 - y) * s) + '" width="' + s + '" height="' + s + '" fill="' + (g[x][y] === 9 ? '#ced4da' : MAU[g[x][y] - 1]) + '"/>'; return '<g data-anh="' + khoa(g) + '">' + t + '<path d="M' + x0 + ' ' + (y0 + 7 * s) + 'H' + (x0 + W * s) + '" stroke="' + NET + '" stroke-width="2"/></g>'; };
    // sơ đồ nhìn từ trên: hàng dưới cùng là bức tường, phía trên là ba hàng sâu dần
    var so = '<rect x="8" y="' + (8 + SK * 18) + '" width="' + W * 18 + '" height="10" fill="#ced4da" stroke="' + NET + '" stroke-width="1"/>' + chu(8 + W * 9, 8 + SK * 18 + 26, 'bức tường (phía trước)', 10);
    khoi.forEach(function (k) { so += '<rect x="' + (8 + k[0] * 18) + '" y="' + (8 + (SK - k[3]) * 18) + '" width="' + (k[1] - k[0]) * 18 + '" height="18" fill="' + MAU[k[4] - 1] + '" stroke="' + NET + '" stroke-width="1" data-khoi="' + k.join(',') + '"/>' + chu(8 + (k[0] + k[1]) * 9, 8 + (SK - k[3]) * 18 + 13, String(k[2]), 11, ' fill="#fff"'); });
    var than = so + veAnh(anh(false, true, false, false), W * 18 + 30, 4) + chu(W * 18 + 30 + W * s / 2, 120, 'Nhìn từ phía trước', 10);
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({
      vi: 'Dina đặt ' + (R.cao ? 'bốn' : 'ba') + ' khối gỗ phía sau một bức tường thấp (sơ đồ nhìn từ trên xuống bên trái; số trên khối là chiều cao, tính bằng ô; tường cao ' + hw + ' ô). Nhìn từ phía trước thấy như hình giữa. Nhìn từ phía sau thì thấy hình nào?',
      en: 'Dina places ' + (R.cao ? 'four' : 'three') + ' blocks behind a low wall (plan seen from above on the left; numbers are heights in squares; the wall is ' + hw + ' squares high). From the front it looks like the middle picture. What does it look like from behind?',
      hinh: svg(W * 18 + 40 + W * s, 146, than, 'Sơ đồ nhìn từ trên và hình nhìn từ phía trước'),
      gt: 'Nhìn từ phía sau: bên trái thành bên phải; khối ở xa bức tường nhất nay ở gần ta nhất nên che các khối khác; khối nhìn thấy đủ chiều cao vì không bị tường che, còn bức tường nằm phía sau các khối. Hình (' + CHU[dI] + ') đúng như vậy.'
    }, thu.map(function (t) { return nho(W * s + 8, 7 * s + 8, veAnh(tat[t], 4, 2), 'Hình nhìn từ phía sau'); }), dI);
  });

  /* gấp hình khai triển thành hình lập phương: mỗi ô biết vectơ pháp tuyến n, hướng u (sang phải trên lưới), v (xuống dưới trên lưới) */
  function gapLP(o) {
    var co = {}; o.forEach(function (p) { co[p.join()] = 1; });
    var kq = {}, k0 = o[0].join(); kq[k0] = { n: [0, 0, -1], u: [1, 0, 0], v: [0, 1, 0] };
    var st = [o[0]], am = function (a) { return a.map(function (x) { return -x; }); };
    while (st.length) { var p = st.pop(), f = kq[p.join()];
      [[0, 1, 'u'], [0, -1, '-u'], [1, 0, 'v'], [-1, 0, '-v']].forEach(function (d) { var q = [p[0] + d[0], p[1] + d[1]], k = q.join(); if (!co[k] || kq[k]) return; var g;
        if (d[2] === 'u') g = { n: f.u, u: am(f.n), v: f.v }; else if (d[2] === '-u') g = { n: am(f.u), u: f.n, v: f.v }; else if (d[2] === 'v') g = { n: f.v, u: f.u, v: am(f.n) }; else g = { n: am(f.v), u: f.u, v: f.n };
        kq[k] = g; st.push(q); }); }
    return kq;
  }
  function canhLP(f, ben) { var c = ben === 0 ? f.v.map(function (x) { return -x; }) : ben === 1 ? f.u : ben === 2 ? f.v : f.u.map(function (x) { return -x; }); return [f.n[0] + c[0], f.n[1] + c[1], f.n[2] + c[2]].join(','); } // ben: 0 trên, 1 phải, 2 dưới, 3 trái
  them('Tô tam giác trên hình khai triển', function (R) {
    var lan = 0, o, f, mauCanh, trong;
    while (lan++ < 500) { o = [[0, 0]]; var co = { '0,0': 1 }; while (o.length < 6) { var p = R.chon(o), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]]; if (co[q.join()] || Math.abs(q[0]) > 3 || Math.abs(q[1]) > 3) continue; co[q.join()] = 1; o.push(q); } if (cuon(o.map(function (v) { return [v[1], v[0]]; }))) break; }
    f = gapLP(o); mauCanh = {}; var soMau = R.cao ? 3 : 2;
    var MAU = ['#ffffff', '#212529', '#e03131'];
    o.forEach(function (p) { for (var b = 0; b < 4; b++) { var k = canhLP(f[p.join()], b); if (mauCanh[k] === undefined) mauCanh[k] = R.n(0, soMau - 1); } });
    trong = R.n(0, 5);
    var to = function (p) { var g = f[p.join()]; return [0, 1, 2, 3].map(function (b) { return mauCanh[canhLP(g, b)]; }); };
    var dung = to(o[trong]);
    var ung = [[dung[1], dung[2], dung[3], dung[0]], [dung[2], dung[3], dung[0], dung[1]], [dung[0], dung[3], dung[2], dung[1]], [dung[2], dung[1], dung[0], dung[3]]], lan2 = 0;
    var tat = [dung]; ung.forEach(function (u) { if (tat.every(function (t) { return t.join() !== u.join(); })) tat.push(u); });
    while (tat.length < 5 && lan2++ < 100) { var u2 = [0, 1, 2, 3].map(function () { return R.n(0, soMau - 1); }); if (tat.every(function (t) { return t.join() !== u2.join(); })) tat.push(u2); }
    var s = 40, r0 = Math.min.apply(null, o.map(function (v) { return v[0]; })), c0 = Math.min.apply(null, o.map(function (v) { return v[1]; }));
    var oVuong = function (t, x, y, them) { var X = x + s / 2, Y = y + s / 2, tg = [[x, y, x + s, y], [x + s, y, x + s, y + s], [x + s, y + s, x, y + s], [x, y + s, x, y]]; return '<g' + (them || '') + '>' + tg.map(function (e, b) { return '<polygon points="' + e[0] + ',' + e[1] + ' ' + e[2] + ',' + e[3] + ' ' + X + ',' + Y + '" fill="' + (t ? MAU[t[b]] : '#fff9db') + '" stroke="' + NET + '" stroke-width="1.200"/>'; }).join('') + (t ? '' : chu(X, Y + 7, '?', 18)) + '</g>'; };
    var than = ''; o.forEach(function (p, i) { than += oVuong(i === trong ? null : to(p), 8 + (p[1] - c0) * s, 8 + (p[0] - r0) * s, ' data-o="' + p.join(',') + ':' + (i === trong ? 'x' : to(p).join('')) + '"'); });
    var Wn = (Math.max.apply(null, o.map(function (v) { return v[1]; })) - c0 + 1) * s + 16, Hn = (Math.max.apply(null, o.map(function (v) { return v[0]; })) - r0 + 1) * s + 16;
    var thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    return cauHinh({
      vi: 'Dimitri muốn gấp hình khai triển thành hình lập phương. Mỗi mặt chia thành 4 tam giác. Hai mặt chung một cạnh thì hai tam giác nằm sát cạnh đó phải cùng màu. Phải tô các tam giác của ô có dấu ? như thế nào (giữ nguyên hướng như trên hình khai triển)?',
      en: 'Dimitri wants to fold the net into a cube. Each face is split into 4 triangles. Where two faces share an edge, the two triangles along that edge must have the same colour. How must he colour the triangles of the square marked ? (in the same orientation as on the net)?',
      hinh: svg(Wn, Hn, than, 'Hình khai triển có các mặt chia bốn tam giác tô màu'),
      gt: 'Tưởng tượng gấp hình: với mỗi cạnh của ô có dấu ?, tìm mặt sẽ chạm vào cạnh đó khi gấp (cạnh kề trực tiếp trên hình thì dễ; cạnh còn lại tìm bằng cách gấp dần các ô xung quanh). Tam giác sát cạnh đó lấy màu của tam giác bên mặt kia: được hình (' + CHU[dI] + ').'
    }, thu.map(function (t) { return nho(48, 48, oVuong(tat[t], 4, 4, ' data-to="' + tat[t].join('') + '"'), 'Ô vuông bốn tam giác'); }), dI);
  });

  /* khối ghép từ khối lập phương nhỏ */
  var XOAY3 = null;
  function xoay3() { if (XOAY3) return XOAY3; var kq = [], da = {}, st = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], nh = function (A, B) { return A.map(function (h) { return [0, 1, 2].map(function (j) { return h[0] * B[0][j] + h[1] * B[1][j] + h[2] * B[2][j]; }); }); }, G = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]]];
    while (st.length) { var M = st.pop(), k = JSON.stringify(M); if (da[k]) continue; da[k] = 1; kq.push(M); G.forEach(function (g) { st.push(nh(g, M)); }); } XOAY3 = kq; return kq; }
  function chuan3(ds) { var m = [0, 1, 2].map(function (j) { return Math.min.apply(null, ds.map(function (p) { return p[j]; })); }); return ds.map(function (p) { return [p[0] - m[0], p[1] - m[1], p[2] - m[2]]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; }); }
  var HUONG3 = {};
  function cacHuong3(ds) { var kk = JSON.stringify(chuan3(ds)); if (HUONG3[kk]) return HUONG3[kk]; var da = {}, kq = []; xoay3().forEach(function (M) { var c = chuan3(ds.map(function (p) { return [0, 1, 2].map(function (i) { return M[i][0] * p[0] + M[i][1] * p[1] + M[i][2] * p[2]; }); })), k = JSON.stringify(c); if (!da[k]) { da[k] = 1; kq.push(c); } }); HUONG3[kk] = kq; return kq; }
  function khoa3(ds) { return cacHuong3(ds).map(function (c) { return JSON.stringify(c); }).sort()[0]; }
  function lap3(hinh, manh) { // ghép đúng các mảnh (mỗi mảnh một lần) thành hình?
    var co = {}; hinh.forEach(function (p) { co[p.join()] = 1; }); var bt = manh.map(cacHuong3), dung = manh.map(function () { return 0; }), con = hinh.length;
    if (manh.reduce(function (s, m) { return s + m.length; }, 0) !== hinh.length) return false;
    return (function t() { if (!con) return true; var f = Object.keys(co).filter(function (k) { return co[k]; }).map(function (k) { return k.split(',').map(Number); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; })[0];
      for (var i = 0; i < manh.length; i++) { if (dung[i]) continue; for (var b = 0; b < bt[i].length; b++) { var h = bt[i][b], g = h[0], ps = h.map(function (p) { return [p[0] - g[0] + f[0], p[1] - g[1] + f[1], p[2] - g[2] + f[2]]; }); if (!ps.every(function (p) { return co[p.join()]; })) continue; ps.forEach(function (p) { co[p.join()] = 0; }); dung[i] = 1; con -= ps.length; if (t()) return true; con += ps.length; dung[i] = 0; ps.forEach(function (p) { co[p.join()] = 1; }); } } return false; })();
  }
  function veKhoi(ds, s, x0, y0, mau) { // hình chiếu trục đo: thấy mặt trên, mặt trước (y lớn), mặt phải (x lớn)
    var a = s * 0.87, b = s * 0.5, P = function (x, y, z) { return [(x0 + (x - y) * a).toFixed(1), (y0 + (x + y) * b - z * s).toFixed(1)]; };
    var co = {}; ds.forEach(function (p) { co[p.join()] = 1; });
    return ds.slice().sort(function (p, q) { return (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2]; }).map(function (p) { var x = p[0], y = p[1], z = p[2], m = typeof mau === 'function' ? mau(p) : mau, mat = function (vs, sang) { return '<polygon points="' + vs.map(function (v) { return P(v[0], v[1], v[2]).join(','); }).join(' ') + '" fill="' + m + '" fill-opacity="' + sang + '" stroke="' + NET + '" stroke-width="1.200"/>'; };
      return '<polygon points="' + [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]].map(function (v) { return P(v[0], v[1], v[2]).join(','); }).join(' ') + '" fill="#ffffff" stroke="none"/>' + mat([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '0.45') + '<polygon points="' + [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]].map(function (v) { return P(v[0], v[1], v[2]).join(','); }).join(' ') + '" fill="#ffffff"/>' + mat([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], '0.75') + '<polygon points="' + [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]].map(function (v) { return P(v[0], v[1], v[2]).join(','); }).join(' ') + '" fill="#ffffff"/>' + mat([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '1'); }).join('');
  }
  them('Ghép ba khối', function (R) {
    var lan = 0, manh, hinh, tat;
    function ngau3(k) { var ds = [[0, 0, 0]], co = { '0,0,0': 1 }; while (ds.length < k) { var p = R.chon(ds), d = R.chon([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]), q = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; if (!co[q.join()]) { co[q.join()] = 1; ds.push(q); } } return chuan3(ds); }
    function lien3(ds) { var co = {}; ds.forEach(function (p) { co[p.join()] = 1; }); var da = {}, st = [ds[0].join()]; da[st[0]] = 1; while (st.length) { var p = st.pop().split(',').map(Number); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (d) { var k = (p[0] + d[0]) + ',' + (p[1] + d[1]) + ',' + (p[2] + d[2]); if (co[k] && !da[k]) { da[k] = 1; st.push(k); } }); } return Object.keys(da).length === ds.length; }
    function thayHet(ds) { var co = {}; ds.forEach(function (p) { co[p.join()] = 1; }); return ds.every(function (p) { return !(co[(p[0] + 1) + ',' + p[1] + ',' + p[2]] && co[p[0] + ',' + (p[1] + 1) + ',' + p[2]] && co[p[0] + ',' + p[1] + ',' + (p[2] + 1)]); }) && ds.every(function (p) { return p[2] === 0 || co[p[0] + ',' + p[1] + ',' + (p[2] - 1)]; }); }
    while (lan++ < 200) {
      manh = [ngau3(R.cao ? 4 : 3), ngau3(R.cao ? 3 : 2), ngau3(3)];
      // xếp ba mảnh vào hộp 3 × 3 × 2, chạm nhau
      hinh = null; var thu = 0;
      while (thu++ < 200 && !hinh) { var co = {}, ok = true, ds = []; manh.forEach(function (m) { if (!ok) return; var h = R.chon(cacHuong3(m)), d = [R.n(0, 2), R.n(0, 2), R.n(0, 1)], ps = h.map(function (p) { return [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; }); if (ps.some(function (p) { return p[0] > 2 || p[1] > 2 || p[2] > 1 || co[p.join()]; })) { ok = false; return; } ps.forEach(function (p) { co[p.join()] = 1; ds.push(p); }); }); if (ok && lien3(ds) && thayHet(ds)) hinh = chuan3(ds); }
      if (!hinh) continue;
      tat = [hinh]; var khoaDa = [khoa3(hinh)], lan2 = 0;
      while (tat.length < 5 && lan2++ < 300) {
        var bo = R.n(0, hinh.length - 1), con = hinh.filter(function (p, i) { return i !== bo; }), cho = [];
        con.forEach(function (p) { [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]].forEach(function (d) { var q = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; if (q[2] >= 0 && q[2] <= 1 && !con.some(function (r) { return r.join() === q.join(); })) cho.push(q); }); });
        if (!cho.length) continue; var moi = chuan3(con.concat([R.chon(cho)]));
        if (!lien3(moi) || !thayHet(moi)) continue; var k = khoa3(moi); if (khoaDa.indexOf(k) >= 0 || lap3(moi, manh)) continue;
        khoaDa.push(k); tat.push(moi);
      }
      if (tat.length === 5) break; tat = null;
    }
    if (!tat) return null;
    var MAU = ['#ff8787', '#74c0fc', '#8ce99a'], than = '', x0 = 40;
    manh.forEach(function (m, i) { than += '<g data-khoi="' + m.map(function (p) { return p.join(','); }).join(' ') + '">' + veKhoi(m, 16, x0, 40, MAU[i]) + '</g>'; x0 += 95; });
    var thu2 = R.tron([0, 1, 2, 3, 4]), dI = thu2.indexOf(0);
    return cauHinh({
      vi: 'Tino ghép ba khối bên dưới lại với nhau (được xoay, lật từng khối). Tino có thể tạo ra hình khối nào?',
      en: 'Tino puts the three blocks shown together (each may be turned in any way). Which construction could he make?',
      hinh: svg(x0, 100, than, 'Ba khối ghép từ các khối lập phương nhỏ'),
      gt: 'Ba khối có tổng ' + hinh.length + ' khối lập phương nhỏ; mọi hình đều có ' + hinh.length + ' khối nên phải xem hình dạng. Tìm chỗ đặt khối lớn nhất (khối có hình dạng đặc biệt nhất) trong từng hình, phần còn lại phải tách đúng thành hai khối kia. Chỉ hình (' + CHU[dI] + ') làm được.'
    }, thu2.map(function (t) { return nho(130, 110, '<g data-hinh="' + tat[t].map(function (p) { return p.join(','); }).join(' ') + '">' + veKhoi(tat[t], 16, 60, 40, '#adb5bd') + '</g>', 'Hình khối ghép'); }), dI);
  });

  them('Dải băng trên hình lập phương trong suốt', function (R) {
    // điểm giữa cạnh hình lập phương [0,2]^3: đúng một toạ độ bằng 1, hai toạ độ còn lại là 0 hoặc 2
    var M = []; [0, 1, 2].forEach(function (i) { [0, 2].forEach(function (a) { [0, 2].forEach(function (b) { var p = [0, 0, 0], j = (i + 1) % 3, k = (i + 2) % 3; p[i] = 1; p[j] = a; p[k] = b; M.push(p); }); }); });
    function chungMat(p, q) { for (var i = 0; i < 3; i++) if ((p[i] === 0 || p[i] === 2) && p[i] === q[i]) return i * 3 + p[i]; return -1; }
    var lan = 0, vong;
    while (lan++ < 500) {
      var L = R.cao ? R.n(5, 6) : 4, v = [R.n(0, 11)], matTr = -1, ok = true;
      while (v.length < L && ok) { var cu = M[v[v.length - 1]], tiep = []; M.forEach(function (q, j) { var m = chungMat(cu, q); if (v.indexOf(j) < 0 && m >= 0 && m !== matTr) tiep.push([j, m]); }); if (!tiep.length) { ok = false; break; } var c = R.chon(tiep); v.push(c[0]); matTr = c[1]; }
      if (!ok) continue; var mDong = chungMat(M[v[L - 1]], M[v[0]]); if (mDong < 0 || mDong === matTr) continue;
      var mats = []; for (var i = 0; i < L; i++) mats.push(chungMat(M[v[i]], M[v[(i + 1) % L]])); if (mats[0] === mDong && false) continue;
      if (new Set(mats).size < L) continue; vong = v.map(function (j) { return M[j]; }); break;
    }
    if (!vong) return null;
    var doan = vong.map(function (p, i) { return [p, vong[(i + 1) % vong.length]]; });
    function chieu(ds, truc, dau) { var a = (truc + 1) % 3, b = (truc + 2) % 3; return ds.map(function (d) { return d.map(function (p) { var x = p[a], y = p[b]; if (dau < 0) x = 2 - x; return [x, y]; }); }); }
    function quay(ds, k) { return ds.map(function (d) { return d.map(function (p) { var x = p[0], y = p[1]; for (var t = 0; t < k; t++) { var nx = 2 - y; y = x; x = nx; } return [x, y]; }); }); }
    function khoa2(ds) { return ds.map(function (d) { return d.map(function (p) { return p.join(','); }).sort().join('-'); }).sort().join('|'); }
    var hop = {}, ds6 = [];
    [0, 1, 2].forEach(function (t) { [1, -1].forEach(function (d) { var c = chieu(doan, t, d); ds6.push(c); for (var k = 0; k < 4; k++) hop[khoa2(quay(c, k))] = 1; }); });
    var dung = [], khoaD = [];
    R.tron(ds6).forEach(function (c) { var q = quay(c, R.n(0, 3)), k = khoa2(q); if (dung.length < 4 && khoaD.indexOf(k) < 0) { dung.push(q); khoaD.push(k); } });
    if (dung.length < 4) return null;
    var sai = null, lan3 = 0;
    while (!sai && lan3++ < 200) { var c2 = R.chon(ds6).map(function (d) { return d.map(function (p) { return p.slice(); }); }), i2 = R.n(0, c2.length - 1), j2 = R.n(0, 1); c2[i2][j2] = R.chon([[0, 1], [1, 0], [2, 1], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]]); if (c2[i2][0].join() === c2[i2][1].join()) continue; var q2 = quay(c2, R.n(0, 3)); if (!hop[khoa2(q2)]) sai = q2; }
    if (!sai) return null;
    var tat = [sai].concat(dung), thu = R.tron([0, 1, 2, 3, 4]), dI = thu.indexOf(0);
    var P = function (p) { return [(30 + p[0] * 45 + p[1] * 20).toFixed(1), (130 - p[2] * 45 - p[1] * 16).toFixed(1)]; };
    var khung = '', C = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0], [0, 0, 2], [2, 0, 2], [2, 2, 2], [0, 2, 2]];
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) { khung += '<path d="M' + P(C[e[0]]).join(' ') + 'L' + P(C[e[1]]).join(' ') + '" stroke="#868e96" stroke-width="1.500"/>'; });
    var bang = doan.map(function (d) { return '<path d="M' + P(d[0]).join(' ') + 'L' + P(d[1]).join(' ') + '" stroke="#e03131" stroke-width="4" stroke-linecap="round"/>'; }).join('');
    var veO = function (ds) { return '<rect x="6" y="6" width="72" height="72" fill="#e7f5ff" stroke="' + NET + '" stroke-width="1.500"/>' + ds.map(function (d) { return '<path d="M' + (6 + d[0][0] * 36) + ' ' + (6 + d[0][1] * 36) + 'L' + (6 + d[1][0] * 36) + ' ' + (6 + d[1][1] * 36) + '" stroke="#e03131" stroke-width="4" stroke-linecap="round"/>'; }).join(''); };
    return cauHinh({
      vi: 'Một dải băng mảnh màu đỏ được dán trên hình lập phương bằng nhựa trong suốt (như hình). Nhìn thẳng vào một mặt của hình lập phương (từ bất kì phía nào, có thể xoay), ta thấy cả dải băng ở mặt trước lẫn mặt sau. Hình nào dưới đây KHÔNG thể là hình lập phương đó nhìn từ một phía?',
      en: 'A thin red ribbon is stuck on a transparent plastic cube (see picture). Looking straight at one face (from any side, possibly turned), we see the ribbon on the near and far faces. Which picture can NOT show the cube seen from some side?',
      hinh: svg(170, 150, '<g data-bang="' + doan.map(function (d) { return d.map(function (p) { return p.join(','); }).join('>'); }).join(' ') + '">' + khung + bang + '</g>', 'Hình lập phương trong suốt có dải băng'),
      gt: 'Nhìn thẳng vào một mặt, mỗi đoạn băng hiện lên như hình chiếu của nó trên mặt đó: đoạn nằm trên mặt trước hoặc mặt sau giữ nguyên hình dạng, đoạn nằm trên mặt bên trở thành một đoạn trên cạnh hình vuông. Xét lần lượt sáu phía nhìn, bốn hình đều xuất hiện (có thể xoay); hình (' + CHU[dI] + ') thì không.'
    }, thu.map(function (t) { return nho(84, 84, '<g data-chieu="' + tat[t].map(function (d) { return d.map(function (p) { return p.join(','); }).join('>'); }).join(' ') + '">' + veO(tat[t]) + '</g>', 'Hình lập phương nhìn thẳng một mặt'); }), dI);
  });

  /* ---------- 11 chủ đề lớp 5–6 dựng lại từ việc rà 168 câu đề 2014–2016, 2023–2025 (không dùng khung chủ đề lớp 3–4), 134 dạng ---------- */
  var CHIA = [
    [{ ma: 'cs', vi: 'Chữ số và cấu tạo số', en: 'Digits & Place Value', mau: '#1971c2', mau2: '#4dabf7' },
      ['Xếp chữ số để tổng lớn nhất', 'Lập số theo điều kiện chữ số', 'Đếm chữ số khi viết dãy số', 'Phép cộng bị che chữ số', 'Chữ số bị che', 'Phép cộng chữ cái', 'Số viết bằng kí hiệu', 'Que diêm xếp số', 'Tích các chữ số']],
    [{ ma: 'sh', vi: 'Chia hết, số dư và phân số', en: 'Divisibility, Remainders & Fractions', mau: '#1864ab', mau2: '#74c0fc' },
      ['Số thoả mãn điều kiện chia hết', 'Chia có dư', 'Đếm bội số', 'Cắt dây theo dấu', 'Chuỗi phép tính có lựa chọn', 'Phân số trong thực tế', 'Vòng quay may mắn']],
    [{ ma: 'lv', vi: 'Toán có lời văn', en: 'Word Problems', mau: '#e8590c', mau2: '#ffa94d' },
      ['Giả thiết tạm', 'Tổng và hiệu', 'Tổng và tỉ số', 'Hai bạn với hai quy luật', 'Bài toán thừa thiếu', 'Nhân chia trong tình huống', 'Tỉ lệ và công việc', 'Phần trăm và phân số của số lượng', 'Bài toán chuyển động', 'Gặp nhau và leo giếng', 'Tính ngược từ cuối', 'Cân hai đĩa với quả cân', 'Bài toán về tuổi', 'Xếp vào hộp ít nhất', 'Chia đều với ít lần chuyển nhất', 'Hai nhóm chồng nhau', 'Giá trị lớn nhất, nhỏ nhất']],
    [{ ma: 'lg', vi: 'Suy luận lô-gic', en: 'Logical Reasoning', mau: '#c2255c', mau2: '#f06595' },
      ['Ai nói dối', 'Nói thật nói dối theo ngày', 'Khẳng định chắc chắn đúng', 'Thứ tự trong cuộc đua', 'Thứ tự từ tổng bên phải', 'Dãy đã sắp xếp bị che', 'Xếp chỗ theo điều kiện', 'Ai nuôi con gì', 'Ghép theo sở thích', 'Chọn hình theo gợi ý', 'Trò chơi lấy thẻ', 'Đổi chỗ ít lần nhất', 'Đổi chỗ với người bên cạnh', 'Dỡ hàng và xếp tháp']],
    [{ ma: 'ds', vi: 'Điền số, điền bảng và tô màu', en: 'Number Placement, Grids & Colouring', mau: '#a61e4d', mau2: '#faa2c1' },
      ['Ô vuông kì diệu', 'Điền số cho tổng bằng nhau', 'Tổng trên các cạnh bằng nhau', 'Điền số theo tổng các ô kề', 'Đổi hai số cho hai nhóm bằng nhau', 'Điền số không kề nhau', 'Số kề nhau hơn kém 1', 'Tháp gộp kí hiệu', 'Điền 0 và 1', 'Đếm ô theo số gợi ý', 'Tô màu ít màu nhất', 'Tô màu cạnh tam giác']],
    [{ ma: 'mp', vi: 'Mô phỏng, tối ưu và đường đi', en: 'Processes, Optimisation & Routes', mau: '#5c940d', mau2: '#94d82d' },
      ['Chồng khối và lật chồng', 'Cuộc đua nhảy theo ô', 'Bánh răng và ròng rọc', 'Chia nước qua các bình', 'Sóc nhặt hạt', 'Tối ưu trên một dãy', 'Giữ lại ít nam châm nhất', 'Di chuyển trên lưới', 'Đường đi qua các điểm', 'Mê cung đi qua mọi ô trắng', 'Đi theo thang']],
    [{ ma: 'dl', vi: 'Độ dài, chu vi và diện tích', en: 'Length, Perimeter & Area', mau: '#2f9e44', mau2: '#69db7c' },
      ['Khoảng cách trên đường thẳng', 'Bốn điểm trên một đường thẳng', 'Thanh chồng lên nhau', 'Độ dài đường gấp khúc trên lưới', 'Vẽ hình không nhấc bút', 'Chu vi và diện tích', 'Chu vi hình ghép từ ô vuông', 'Chu vi khi cắt ghép hình chữ nhật', 'Chu vi khi cắt bớt góc', 'Đếm ô viền khung', 'Hình chữ nhật ghép từ các hình chữ nhật giống nhau', 'Diện tích các hình chữ nhật trong hình lớn', 'Diện tích phần tô trên lưới', 'So sánh diện tích phần tô', 'Gạch hai màu cân bằng', 'Diện tích theo tỉ lệ hình vuông']],
    [{ ma: 'gh', vi: 'Ghép và cắt hình', en: 'Fitting & Cutting Shapes', mau: '#087f5b', mau2: '#38d9a9' },
      ['Ghép hình từ các mảnh', 'Ghép hai mảnh thành hình', 'Đặt mảnh vào ô trắng', 'Hoàn thành tam giác lớn', 'Mảnh còn thiếu của hoa văn', 'Chia hình thành các mảnh giống nhau', 'Cắt hình bằng một nhát thẳng']],
    [{ ma: 'qs', vi: 'Quan sát và biến đổi hình', en: 'Observation & Transformations', mau: '#0c8599', mau2: '#3bc9db' },
      ['Xoay hình trên lưới', 'Đồng hồ số trong gương', 'Tô thêm cho đối xứng', 'Nhìn từ phía sau', 'Khối sau bức tường', 'Gấp giấy và đục lỗ', 'Tờ gấp có cánh và lỗ', 'Chồng hai tấm trong suốt', 'Thứ tự đặt thẻ', 'Trái phải theo hướng nhìn', 'Nối dây qua mảnh còn thiếu', 'Cầu thang xoắn quanh cột']],
    [{ ma: 'kg', vi: 'Hình khối không gian', en: 'Solids & Space', mau: '#5f3dc4', mau2: '#9775fa' },
      ['Hình khai triển của hình lập phương', 'Bỏ ô thừa của hình khai triển', 'Tô tam giác trên hình khai triển', 'Dải băng trên hình lập phương trong suốt', 'Xúc xắc: mặt đối diện', 'Số ở đỉnh hình lập phương', 'Số trên mặt và tổng ở đỉnh', 'Hộp xếp từ khối lập phương', 'Khối lập phương lớn', 'Lập phương có các mặt giống nhau', 'Mặt còn lại của khối 2 × 2 × 2', 'Hình chiếu và số khối', 'Ghép ba khối']],
    [{ ma: 'dq', vi: 'Đếm, quy luật và thời gian', en: 'Counting, Patterns & Time', mau: '#7c3aed', mau2: '#a78bfa' },
      ['Đếm cách chọn và sắp xếp', 'Đếm tổ hợp có tổng cho trước', 'Đếm số theo tính chất chữ số', 'Đếm cách tô màu', 'Đếm đường đi trên lưới', 'Thẻ hai mặt', 'Chắc chắn lấy được', 'Hàng rào, cọc và kẹp', 'Vị trí thứ n trong chu kỳ', 'Dãy số cách đều', 'Hình thứ n', 'Mảnh cắt từ bảng số', 'Tính khoảng thời gian', 'Thời gian theo vòng lặp', 'Múi giờ và giờ bay', 'Thứ của ngày sau n ngày']]
  ];
  var CD = CHIA.map(function (x) { var c = x[0]; c.mo = x[1].join(', '); return c; });
  var DANG = CHIA.map(function (x) { return x[1].map(function (t) {
    var d = KHO[t]; if (!d) throw new Error('Thiếu dạng ' + t);
    if (d.nen) return d;
    // dạng riêng lớp 5–6: sinh lại khi bộ sinh trả về null (rất hiếm)
    var f = d.f; return { ten: d.ten, ma: d.ma, goc: d.goc, f: function (R) { for (var k = 0; k < 40; k++) { var q = f(R); if (q) return q; } throw new Error('Không sinh được câu ' + d.ten); } };
  }); });
  /* Đề thi thử 30 câu: số câu từng chủ đề ở mỗi phần, tính từ 168 câu của 6 đề (cột theo thứ tự CHIA:
     chữ số, chia hết–phân số, lời văn, lô-gic, điền số, mô phỏng–đường đi, đo lường, ghép cắt, quan sát, hình khối, đếm–quy luật–thời gian). */
  var MA_TRAN = [
    [1, 0, 2, 1, 0, 1, 1, 0, 2, 0, 2],   // Phần A (câu 1–10)
    [2, 1, 1, 1, 1, 0, 2, 0, 1, 0, 1],   // Phần B (câu 11–20)
    [0, 1, 2, 0, 1, 1, 1, 1, 0, 2, 1]    // Phần C (câu 21–30)
  ];
  var DE_MAU = [260501, 260502, 260503, 260504, 260505, 260506, 260507, 260508, 260509, 260510];
  var LOP56 = { ma: '5-6', ten: '5–6', mon: 'ikmc-5', kho: 'ikmc5', tep: 'ikmc56', duong: '/ikmc-5-6', cap: 'Cấp độ 3 (Benjamin)', capNho: 'cấp độ 3', capTieuDe: 'Cấp độ 3 – Lớp 5 và Lớp 6', namAnh: false };
  var API = B.lamAPI({ CD: CD, DANG: DANG, SO_CAU: 30, PHUT: 75, DIEM_GOC: 30, DIEM_MAX: 150, MA_TRAN: MA_TRAN, DE_MAU: DE_MAU, LOP: LOP56 });
  API._noi = U; API.lamAPI = B.lamAPI;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) root.IKMC = API;
})(typeof window !== 'undefined' ? window : null);
