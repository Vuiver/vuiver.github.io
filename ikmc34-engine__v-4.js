/* Luyện thi Toán Kangaroo IKMC cấp độ 2 (lớp 3–4, Ecolier) – Góc Học Tập (gochoctap.vn) · BỘ SINH CÂU HỎI (bản 3, 22/12/2026: thêm 9 dạng bù chỗ đề các năm chưa phủ, 83 dạng; bản 2: 8 chủ đề và tỉ lệ câu trong đề dựng từ phân tích 384 câu đề 2011–2026)
 * Dựng trên nền ikmc-engine.js (phải nạp trước). 8 chủ đề riêng của lớp 3–4 (xem CHIA), mỗi chủ đề gồm
 *   - các dạng của lớp 1–2 ở mức Nâng cao (làm phần nền),
 *   - 38 dạng riêng lớp 3–4 rút từ 16 đề IKMC Ecolier 2011–2026 (số lớn hơn, nhân chia, chu vi – diện tích, xúc xắc,
 *     đếm chữ số, giả thiết tạm, tổng – tỉ, nói thật – nói dối, chu kỳ, lịch…), mỗi dạng có 2 mức Cơ bản / Nâng cao.
 * Khung đề: 24 câu, 3 phần A/B/C (câu 1–8, 9–16, 17–24; 3 – 4 – 5 điểm, sai trừ 1/4), có sẵn 24 điểm, tối đa 120, 60 phút.
 * Cùng mã đề luôn ra cùng một đề. Chạy được trong trình duyệt (window.IKMC, giữ lớp 1–2 ở window.IKMC12) và Node.
 */
(function (root) {
  'use strict';
  var B = root && root.IKMC12 ? root.IKMC12 : (typeof require === 'function' ? require('./ikmc-engine.js') : null);
  if (!B || !B.lamAPI) throw new Error('Cần nạp ikmc-engine.js (bản 9 trở lên) trước ikmc34-engine.js');
  var U = B._noi, cauSo = U.cauSo, cauChu = U.cauChu, day = U.day, tong = U.tong, svg = U.svg, net = U.net, chu = U.chu, veLuoi = U.veLuoi, TEN = U.TEN, THU = U.THU, NET = U.NET;
  var CHU = 'ABCDE';

  /* ---------- Kho dạng: dạng lớp 1–2 chạy ở mức Nâng cao (làm phần nền) + dạng riêng lớp 3–4 ---------- */
  var KHO = {}, DEM = 0;
  B.DANG.forEach(function (ds) {
    ds.forEach(function (d) {
      KHO[d.ten] = { ten: d.ten, ma: d.ma, goc: d.goc, lop12: true, f: function (R) { var c = R.cao; R.cao = true; var q = d.f(R); R.cao = c; return q; } };
    });
  });
  function them(cd, ten, f) { KHO[ten] = { ten: ten, f: f, ma: 'k' + (DEM++), goc: 'k-' + ten }; }
  function soCach(n) { return n.toLocaleString ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(n); }
  function giaTien(n) { return soCach(n * 1000) + ' đồng'; }
  function hop(a) { var o = {}; return a.filter(function (x) { if (o[x]) return false; o[x] = 1; return true; }); }

  /* =================== 1. Số và phép tính =================== */
  them(0, 'Xếp chữ số để tổng lớn nhất', function (R) {
    var nho = R.cao && R.n(0, 1) === 1, ds = R.tron(day(nho ? 0 : 1, 9)).slice(0, 5), tot = null, gia = {}, p;
    if (nho && ds.indexOf(0) < 0) ds[0] = 0;
    function hoanVi(a, k) { if (!a.length) return [k]; var r = []; a.forEach(function (x, i) { r = r.concat(hoanVi(a.slice(0, i).concat(a.slice(i + 1)), k.concat([x]))); }); return r; }
    hoanVi(ds, []).forEach(function (h) {
      if (h[0] === 0 || h[3] === 0) return;
      var s = h[0] * 100 + h[1] * 10 + h[2] + h[3] * 10 + h[4];
      gia[s] = h;
      if (tot === null || (nho ? s < tot : s > tot)) tot = s;
    });
    var cacGia = Object.keys(gia).map(Number).sort(function (a, b) { return nho ? a - b : b - a; });
    p = gia[tot];
    var a3 = '' + p[0] + p[1] + p[2], a2 = '' + p[3] + p[4], sx = ds.slice().sort(function (a, b) { return b - a; });
    var ngay = sx[0] * 100 + sx[1] * 10 + sx[2] + sx[3] * 10 + sx[4];
    return cauSo(R, {
      vi: 'Có năm tấm thẻ ghi các chữ số ' + ds.join(', ') + '. Dùng mỗi thẻ đúng một lần để viết một số có ba chữ số và một số có hai chữ số. Tổng của hai số đó ' + (nho ? 'nhỏ nhất' : 'lớn nhất') + ' là bao nhiêu?',
      en: 'There are five cards with the digits ' + ds.join(', ') + '. Using each card exactly once, you write a three-digit number and a two-digit number. What is the ' + (nho ? 'smallest' : 'largest') + ' possible sum of the two numbers?',
      gt: (nho ? 'Muốn tổng nhỏ nhất: chữ số hàng trăm phải nhỏ nhất (khác 0), hai chữ số hàng chục nhỏ tiếp theo (số 0 không đứng đầu), hai chữ số lớn nhất để ở hàng đơn vị.' : 'Muốn tổng lớn nhất: chữ số lớn nhất đặt ở hàng trăm, hai chữ số lớn tiếp theo đặt ở hai hàng chục, hai chữ số nhỏ nhất ở hàng đơn vị.') + ' Ví dụ ' + a3 + ' + ' + a2 + ' = ' + tot + '.'
    }, tot, [cacGia[1], cacGia[2], ngay, tot + 9, tot - 9]);
  });
  them(0, 'Đếm chữ số khi viết dãy số', function (R) {
    var c = R.cao ? R.n(1, 9) : R.n(1, 8), n = R.cao ? R.n(101, 199) : R.n(Math.max(35, 11 * c + 1), 99), dem = 0, coSo = 0, i, dv = 0, ch = 0, tr = 0;
    for (i = 1; i <= n; i++) {
      var s = String(i), k = s.split('').filter(function (x) { return +x === c; }).length;
      dem += k; if (k) coSo++;
      if (i % 10 === c) dv++; if (Math.floor(i / 10) % 10 === c && i >= 10) ch++; if (Math.floor(i / 100) === c) tr++;
    }
    return cauSo(R, {
      vi: 'Bạn Minh viết lần lượt các số từ 1 đến ' + n + '. Minh đã viết chữ số ' + c + ' tất cả bao nhiêu lần?',
      en: 'Minh writes all the numbers from 1 to ' + n + '. How many times does he write the digit ' + c + '?',
      gt: 'Đếm theo từng hàng: chữ số ' + c + ' ở hàng đơn vị xuất hiện ' + dv + ' lần, ở hàng chục ' + ch + ' lần' + (tr ? ', ở hàng trăm ' + tr + ' lần' : '') + '. Tổng cộng ' + dem + ' lần (số có hai chữ số ' + c + ' như ' + (c * 11) + ' được đếm hai lần).'
    }, dem, [coSo, dem - 1, dem + 1, dv + ch]);
  });
  them(0, 'Phép cộng bị che chữ số', function (R) {
    var x = R.n(1, 9), a, b, c, s, vi, en, gt, sai;
    if (R.cao) {
      a = R.n(1, 4); b = R.n(0, 9); c = R.n(1, 4);
      var d = R.n(0, 9), e = R.n(1, 4), f = R.n(0, 9);
      s = (a * 100 + x * 10 + b) + (c * 100 + x * 10 + d) + (e * 100 + f * 10 + x);
      vi = 'Ba tấm thẻ cùng che một chữ số ■: ' + a + '■' + b + ' + ' + c + '■' + d + ' + ' + e + f + '■ = ' + s + '. Chữ số bị che là chữ số nào?';
      en = 'The three ■ cover the same digit: ' + a + '■' + b + ' + ' + c + '■' + d + ' + ' + e + f + '■ = ' + s + '. Which digit is covered?';
      var bo = (a * 100 + b) + (c * 100 + d) + (e * 100 + f * 10);
      gt = 'Bỏ các ô ■ đi thì tổng là ' + bo + '. Ba ô ■ đóng góp ' + s + ' − ' + bo + ' = ' + (s - bo) + ' = 21 × ■ (hai ô ở hàng chục, một ô ở hàng đơn vị). Vậy ■ = ' + (s - bo) + ' : 21 = ' + x + '.';
      sai = [(s - bo) % 10, Math.floor((s - bo) / 20), x + 1];
    } else {
      a = R.n(1, 8); b = R.n(0, 9);
      s = (a * 10 + x) + (x * 10 + b);
      vi = 'Hai ô ■ che cùng một chữ số: ' + a + '■ + ■' + b + ' = ' + s + '. Chữ số bị che là chữ số nào?';
      en = 'Both ■ hide the same digit: ' + a + '■ + ■' + b + ' = ' + s + '. Which digit is hidden?';
      gt = a + '■ + ■' + b + ' = ' + (a * 10 + b) + ' + 11 × ■. Vậy 11 × ■ = ' + s + ' − ' + (a * 10 + b) + ' = ' + (s - a * 10 - b) + ', nên ■ = ' + x + '.';
      sai = [(s - b) % 10, Math.floor(s / 10) - a, x - 1];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, x, sai);
  });
  them(0, 'Số thoả mãn điều kiện chia hết', function (R) {
    var lan = 0, a, b, c, k, lo, hi, kq, ds, x;
    while (lan++ < 200) {
      a = R.chon([2, 3, 4, 5, 6]); b = R.chon([3, 4, 5, 7, 9]); if (a === b) continue;
      c = R.cao ? R.chon([5, 7, 8, 9, 11]) : 0; k = R.cao ? R.n(1, 6) : 0;
      lo = R.n(10, 40); hi = lo + (R.cao ? R.n(40, 70) : R.n(20, 35));
      ds = []; for (x = lo + 1; x < hi; x++) if (x % a === 0 && x % b === 0 && (!R.cao || (x + k) % c === 0)) ds.push(x);
      if (ds.length === 1) { kq = ds[0]; break; }
    }
    var gan = []; for (x = lo + 1; x < hi; x++) if (x % a === 0 && x % b === 0) gan.push(x);
    return cauSo(R, {
      vi: 'Số bánh trong hộp nhiều hơn ' + lo + ' và ít hơn ' + hi + '. Chia đều số bánh cho ' + a + ' bạn hoặc cho ' + b + ' bạn thì đều vừa hết' + (R.cao ? '. Nếu có thêm ' + k + ' cái bánh thì chia đều cho ' + c + ' bạn cũng vừa hết' : '') + '. Hộp có bao nhiêu cái bánh?',
      en: 'A box has more than ' + lo + ' and fewer than ' + hi + ' cakes. They can be shared equally among ' + a + ' children or among ' + b + ' children with none left over' + (R.cao ? '. With ' + k + ' more cakes they could be shared equally among ' + c + ' children' : '') + '. How many cakes are in the box?',
      gt: 'Số bánh chia hết cho cả ' + a + ' và ' + b + ', trong khoảng từ ' + (lo + 1) + ' đến ' + (hi - 1) + ' có: ' + gan.join(', ') + '.' + (R.cao ? ' Chỉ ' + kq + ' + ' + k + ' = ' + (kq + k) + ' chia hết cho ' + c + '.' : '') + ' Vậy hộp có ' + kq + ' cái bánh.'
    }, kq, gan.filter(function (v) { return v !== kq; }).concat([a * b, kq + a, kq - b]));
  });

  /* =================== 2. Toán có lời văn =================== */
  them(1, 'Giả thiết tạm', function (R) {
    var loai = R.cao ? R.chon([['con gà', 'con chó', 2, 4, 'chân', 'chickens', 'dogs', 'legs'], ['con nhện', 'con bọ cánh cứng', 8, 6, 'chân', 'spiders', 'beetles', 'legs']]) :
      R.chon([['xe đạp', 'xe ba bánh', 2, 3, 'bánh xe', 'bicycles', 'tricycles', 'wheels'], ['xe chở 2 người', 'xe chở 3 người', 2, 3, 'chỗ ngồi', '2-seat cars', '3-seat cars', 'seats']]);
    var p = loai[2], q = loai[3], nho = Math.min(p, q), lon = Math.max(p, q), y = R.n(2, 9), x = R.n(2, 9), tong_ = x + y, tc = x * p + y * q;
    var hoiLoai = R.n(0, 1), kq = hoiLoai ? y : x;
    return cauSo(R, {
      vi: 'Có tất cả ' + tong_ + ' ' + loai[0].replace(/^con /, 'con ') + ' và ' + loai[1] + ', đếm được ' + tc + ' ' + loai[4] + '. Mỗi ' + loai[0] + ' có ' + p + ' ' + loai[4] + ', mỗi ' + loai[1] + ' có ' + q + ' ' + loai[4] + '. Có bao nhiêu ' + (hoiLoai ? loai[1] : loai[0]) + '?',
      en: 'There are ' + tong_ + ' ' + loai[5] + ' and ' + loai[6] + ' altogether, with ' + tc + ' ' + loai[7] + '. Each of the ' + loai[5] + ' has ' + p + ' ' + loai[7] + ' and each of the ' + loai[6] + ' has ' + q + '. How many ' + (hoiLoai ? loai[6] : loai[5]) + ' are there?',
      gt: 'Giả sử tất cả đều có ' + nho + ' ' + loai[4] + ': được ' + tong_ + ' × ' + nho + ' = ' + tong_ * nho + '. Còn dư ' + tc + ' − ' + tong_ * nho + ' = ' + (tc - tong_ * nho) + '; mỗi ' + (q > p ? loai[1] : loai[0]) + ' có thêm ' + (lon - nho) + ', nên có ' + (tc - tong_ * nho) / (lon - nho) + ' ' + (q > p ? loai[1] : loai[0]) + '. Vậy có ' + x + ' ' + loai[0] + ' và ' + y + ' ' + loai[1] + '.'
    }, kq, [hoiLoai ? x : y, tong_ - kq + 1, Math.floor(tc / lon), Math.floor(tc / nho) - tong_]);
  });
  them(1, 'Tìm giá qua hiệu số', function (R) {
    var gia = R.n(3, 12), von = R.n(2, 9) * 10, a = R.n(2, 6), b = a + R.n(3, 8), c = b + R.n(2, 6), P = von + a * gia, Q = von + b * gia, kq = R.cao ? von + c * gia : gia;
    return cauSo(R, {
      vi: 'Trong hộp tiền của quầy kem có sẵn một số tiền. Bán ' + a + ' cây kem thì trong hộp có ' + P + ' nghìn đồng; nếu bán ' + b + ' cây kem thì trong hộp có ' + Q + ' nghìn đồng. ' + (R.cao ? 'Nếu bán ' + c + ' cây kem thì trong hộp có bao nhiêu nghìn đồng?' : 'Mỗi cây kem giá bao nhiêu nghìn đồng?'),
      en: 'An ice-cream stand starts with some money in its cash box. After selling ' + a + ' ice creams there are ' + P + ' thousand dong in the box; after selling ' + b + ' there are ' + Q + ' thousand. ' + (R.cao ? 'How much money would be in the box after selling ' + c + ' ice creams?' : 'How much does one ice cream cost (in thousand dong)?'),
      gt: 'Bán thêm ' + b + ' − ' + a + ' = ' + (b - a) + ' cây thì tiền tăng ' + Q + ' − ' + P + ' = ' + (Q - P) + ' nghìn, nên mỗi cây giá ' + (Q - P) + ' : ' + (b - a) + ' = ' + gia + ' nghìn đồng.' + (R.cao ? ' Lúc đầu hộp có ' + P + ' − ' + a + ' × ' + gia + ' = ' + von + ' nghìn. Bán ' + c + ' cây thì có ' + von + ' + ' + c + ' × ' + gia + ' = ' + kq + ' nghìn đồng.' : '')
    }, kq, R.cao ? [c * gia, Q + (c - b) * (gia + 1), Q + c * gia - P, kq - gia] : [Math.round(P / a), Math.round(Q / b), Q - P, gia * 2]);
  });
  them(1, 'Tổng và tỉ số', function (R) {
    var a = R.n(3, 15), k, vi, en, gt, kq, sai;
    if (R.cao) {
      k = R.n(2, 3); var d = R.n(2, 9), b = a * k, c = a + d, S = a + b + c;
      vi = 'Ba giỏ có tất cả ' + S + ' quả. Giỏ cam có số quả gấp ' + k + ' lần giỏ táo; giỏ lê nhiều hơn giỏ táo ' + d + ' quả. Giỏ táo có bao nhiêu quả?';
      en = 'Three baskets hold ' + S + ' fruits in total. The orange basket has ' + k + ' times as many fruits as the apple basket, and the pear basket has ' + d + ' more than the apple basket. How many fruits are in the apple basket?';
      gt = 'Coi giỏ táo là 1 phần: giỏ cam ' + k + ' phần, giỏ lê 1 phần và thêm ' + d + ' quả. ' + (k + 2) + ' phần = ' + S + ' − ' + d + ' = ' + (S - d) + ', nên mỗi phần (giỏ táo) là ' + a + ' quả.';
      kq = a; sai = [Math.floor(S / (k + 2)), Math.floor(S / (k + 1)), b, c];
    } else {
      k = R.n(2, 4); var S2 = a * (k + 1), hoiLon = R.n(0, 1);
      vi = 'Hai bạn có tất cả ' + S2 + ' viên bi. Số bi của Nam gấp ' + k + ' lần số bi của Hà. ' + (hoiLon ? 'Nam' : 'Hà') + ' có bao nhiêu viên bi?';
      en = 'Two children have ' + S2 + ' marbles altogether. Nam has ' + k + ' times as many as Ha. How many marbles does ' + (hoiLon ? 'Nam' : 'Ha') + ' have?';
      gt = 'Coi số bi của Hà là 1 phần thì Nam có ' + k + ' phần, tổng ' + (k + 1) + ' phần = ' + S2 + ' viên. Mỗi phần ' + a + ' viên: Hà có ' + a + ', Nam có ' + a * k + ' viên.';
      kq = hoiLon ? a * k : a; sai = [hoiLon ? a : a * k, Math.floor(S2 / k), S2 - k, Math.floor(S2 / 2)];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });
  them(1, 'Đổi đồ vật', function (R) {
    var a = R.n(2, 4), b = R.n(2, 3), c = R.n(3, 6), kq, X, vi, en, gt, sai;
    var mx = (a * b);
    X = R.cao ? mx * R.n(2, 4) + R.n(1, mx - 1) : mx * R.n(2, 4);
    var do_ = Math.floor(X / a), duX = X % a, nhom = Math.floor(do_ / b), duDo = do_ % b;
    kq = nhom * c;
    vi = 'Ở hội chợ, cứ ' + a + ' viên bi xanh đổi được 1 viên bi đỏ, cứ ' + b + ' viên bi đỏ đổi được ' + c + ' viên bi vàng. Hà có ' + X + ' viên bi xanh. Hà đổi được nhiều nhất bao nhiêu viên bi vàng?';
    en = 'At a fair, ' + a + ' blue marbles can be swapped for 1 red marble, and ' + b + ' red marbles for ' + c + ' yellow marbles. Ha has ' + X + ' blue marbles. What is the greatest number of yellow marbles she can get?';
    gt = X + ' bi xanh đổi được ' + do_ + ' bi đỏ' + (duX ? ' (thừa ' + duX + ' bi xanh)' : '') + '. ' + do_ + ' bi đỏ đổi được ' + nhom + ' lần, mỗi lần ' + c + ' bi vàng' + (duDo ? ' (thừa ' + duDo + ' bi đỏ)' : '') + ': ' + nhom + ' × ' + c + ' = ' + kq + ' bi vàng.';
    sai = [Math.round(X / a / b * c), do_ * c, (nhom + 1) * c, nhom];
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  /* =================== 3. Quy luật =================== */
  them(2, 'Dãy số cách đều', function (R) {
    var a = R.n(1, 9), d = R.n(3, 9), vi, en, gt, kq;
    if (R.cao) {
      var n = R.n(15, 40); kq = a + (n - 1) * d;
      return cauSo(R, {
        vi: 'Chú ếch xuất phát ở vạch số ' + a + ' trên một chiếc thước dài, mỗi lần nhảy tiến thêm ' + d + ' vạch: ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + ', … Ở lần chạm thước thứ ' + n + ' (tính cả vạch xuất phát), chú ếch ở vạch số mấy?',
        en: 'A frog starts at mark ' + a + ' on a long ruler and jumps ' + d + ' marks forward each time: ' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + ', … At its ' + n + 'th landing (counting the start), which mark is it on?',
        gt: 'Từ vị trí thứ nhất đến vị trí thứ ' + n + ' có ' + (n - 1) + ' lần nhảy, mỗi lần ' + d + ' vạch: ' + a + ' + ' + (n - 1) + ' × ' + d + ' = ' + kq + '.'
      }, kq, [a + n * d, n * d, kq - a + 1, kq + 1]);
    }
    var cac = day(0, 7).map(function (i) { return a + i * d; }), khong = [], i;
    for (i = a + 1; i < a + 7 * d; i++) if ((i - a) % d) khong.push(i);
    var ngoai = R.chon(khong), chonCo = R.tron(cac).slice(0, 4), ds = chonCo.concat([ngoai]).sort(function (x, y) { return x - y; });
    return {
      vi: 'Chú ếch xuất phát ở vạch ' + a + ', mỗi lần nhảy tiến thêm ' + d + ' vạch. Chú ếch KHÔNG chạm vào vạch số nào dưới đây?',
      en: 'A frog starts at mark ' + a + ' and jumps ' + d + ' marks forward each time. Which of these marks does the frog NOT land on?',
      gt: 'Các vạch ếch chạm tới: ' + cac.join(', ') + ', … (các số chia ' + d + ' dư ' + (a % d) + '). Số ' + ngoai + ' không có trong dãy.',
      opts: ds.map(String), dung: ds.indexOf(ngoai)
    };
  });
  them(2, 'Vị trí thứ n trong chu kỳ', function (R) {
    var vi, en, gt, kq, khac, n;
    if (R.cao) {
      var k = R.n(4, 5), ben = 'ABCDE'.slice(0, k).split(''), chuKy = ben.concat(ben.slice(1, -1).reverse()), L = chuKy.length;
      n = R.n(20, 60); kq = chuKy[(n - 1) % L];
      vi = 'Xe buýt đồ chơi chạy trên đường thẳng qua các bến ' + ben.join(', ') + ': đi từ ' + ben[0] + ' đến ' + ben[k - 1] + ' rồi quay ngược về ' + ben[0] + ', cứ thế đi đi lại lại, dừng ở mọi bến. Lần dừng thứ nhất ở bến ' + ben[0] + '. Lần dừng thứ ' + n + ' ở bến nào?';
      en = 'A toy bus runs along a straight road through stops ' + ben.join(', ') + ': from ' + ben[0] + ' to ' + ben[k - 1] + ' and back to ' + ben[0] + ', again and again, stopping at every stop. Its first stop is ' + ben[0] + '. Where is its ' + n + 'th stop?';
      gt = 'Các bến lặp lại theo chu kỳ ' + chuKy.join(', ') + ' (' + L + ' lần dừng). ' + n + ' = ' + L + ' × ' + Math.floor((n - 1) / L) + ' + ' + ((n - 1) % L + 1) + ', nên lần dừng thứ ' + n + ' giống lần dừng thứ ' + ((n - 1) % L + 1) + ': bến ' + kq + '.';
      return { vi: vi, en: en, gt: gt, opts: ben.concat(k < 5 ? ['Không xác định'] : []), dung: ben.indexOf(kq) };
    }
    var MAU = [['đỏ', 'red'], ['xanh', 'blue'], ['vàng', 'yellow'], ['tím', 'purple'], ['trắng', 'white']], m = R.n(3, 4), chuoi = R.tron(MAU).slice(0, m);
    n = R.n(25, 90); var idx = (n - 1) % m; kq = chuoi[idx][0];
    vi = 'Bạn Lan xâu hạt theo thứ tự ' + chuoi.map(function (x) { return x[0]; }).join(', ') + ', rồi lặp lại đúng thứ tự đó. Hạt thứ ' + n + ' có màu gì?';
    en = 'Lan threads beads in the order ' + chuoi.map(function (x) { return x[1]; }).join(', ') + ', then repeats this order. What colour is the ' + n + 'th bead?';
    gt = 'Cứ ' + m + ' hạt lặp lại một lần. ' + n + ' chia ' + m + ' được ' + Math.floor(n / m) + ' dư ' + (n % m) + ', nên hạt thứ ' + n + ' cùng màu hạt thứ ' + (idx + 1) + ': màu ' + kq + '.';
    khac = MAU.map(function (x) { return x[0]; }).filter(function (x) { return x !== kq; });
    var o = cauChu(R, { vi: vi, en: en, gt: gt }, kq, R.tron(khac));
    return o;
  });
  them(2, 'Hàng rào, cọc và kẹp', function (R) {
    var n = R.n(6, 25), vi, en, gt, kq, sai;
    if (R.cao) {
      var tong_ = 2 * n + (n + 1);
      vi = 'Hàng rào thẳng của bác Ba có thanh ngang và cọc đứng: mỗi mét hàng rào có 2 thanh ngang, cứ cách 1 mét có một cọc, hai đầu hàng rào đều có cọc. Bác đã dùng tất cả ' + tong_ + ' thanh và cọc. Hàng rào dài bao nhiêu mét?';
      en = "Uncle Ba's straight fence has rails and posts: each metre has 2 rails, there is a post every metre and at both ends. He used " + tong_ + ' rails and posts altogether. How long is the fence in metres?';
      gt = 'Hàng rào dài n mét cần 2 × n thanh ngang và n + 1 cọc, tổng 3 × n + 1. Vậy 3 × n + 1 = ' + tong_ + ', n = ' + n + ' mét.';
      kq = n; sai = [Math.floor(tong_ / 3) + 1, Math.floor(tong_ / 2), n - 1, Math.floor(tong_ / 3) - 1];
    } else {
      var kieu = R.n(0, 1);
      if (kieu) {
        kq = n + 1;
        vi = 'Bạn Minh phơi ' + n + ' chiếc khăn trên một sợi dây thành một hàng, hai khăn cạnh nhau dùng chung một cái kẹp ở chỗ giáp nhau, hai đầu hàng mỗi đầu một kẹp. Minh cần bao nhiêu cái kẹp?';
        en = 'Minh hangs ' + n + ' towels in a row on a line. Two neighbouring towels share one peg where they meet, and there is one peg at each end. How many pegs does he need?';
        gt = 'Mỗi khăn cần một kẹp ở mép trái, thêm một kẹp ở mép phải của khăn cuối: ' + n + ' + 1 = ' + kq + ' cái kẹp.';
        sai = [2 * n, n, n - 1, 2 * n - 1];
      } else {
        var cach = R.chon([2, 3, 4, 5]), dai = n * cach; kq = n + 1;
        vi = 'Người ta trồng cây dọc một con đường thẳng dài ' + dai + ' m, cứ ' + cach + ' m trồng một cây, hai đầu đường đều có cây. Có tất cả bao nhiêu cây?';
        en = 'Trees are planted along a straight road ' + dai + ' m long, one every ' + cach + ' m, with a tree at both ends. How many trees are there?';
        gt = 'Con đường chia thành ' + dai + ' : ' + cach + ' = ' + n + ' khoảng. Số cây nhiều hơn số khoảng 1: ' + kq + ' cây.';
        sai = [n, n - 1, dai / 2, n + 2];
      }
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  /* =================== 4. Suy luận lô-gic =================== */
  them(3, 'Ai nói dối', function (R) {
    var ten = R.ten(4), lan = 0, loi, tt, thu, kq, nguoi;
    var soDoi = R.cao ? 2 : 1; // số bạn nói dối
    function dung(l, ai) { return l[0] === 'la' ? ai === l[1] : ai !== l[1]; }
    while (lan++ < 500) {
      loi = ten.map(function (t, i) { var k = R.n(0, 3); return R.n(0, 1) ? ['la', k] : ['khong', k]; });
      var hop_ = [];
      for (nguoi = 0; nguoi < 4; nguoi++) { var doi = loi.filter(function (l) { return !dung(l, nguoi); }).length; if (doi === soDoi) hop_.push(nguoi); }
      if (hop_.length === 1) { kq = hop_[0]; break; }
    }
    function cau(i) { var l = loi[i], ai = l[1] === i ? 'Mình' : ten[l[1]]; return ten[i] + ': “' + ai + (l[0] === 'la' ? ' đã ăn chiếc bánh.”' : ' không ăn chiếc bánh.”'); }
    function cauEn(i) { var l = loi[i], ai = l[1] === i ? 'I' : ten[l[1]]; return ten[i] + ': "' + ai + (l[0] === 'la' ? ' ate the cake."' : (l[1] === i ? ' did not eat the cake."' : " didn't eat the cake.\"")); }
    var dsCau = ten.map(function (t, i) { return cau(i); });
    return {
      vi: 'Một trong bốn bạn đã ăn chiếc bánh. ' + dsCau.join(' ') + ' Biết rằng có đúng ' + soDoi + ' bạn nói dối. Ai đã ăn chiếc bánh?',
      en: 'One of four children ate the cake. ' + ten.map(function (t, i) { return cauEn(i); }).join(' ') + ' Exactly ' + soDoi + ' of them ' + (soDoi > 1 ? 'are lying' : 'is lying') + '. Who ate the cake?',
      gt: 'Thử từng bạn là người ăn bánh rồi đếm số câu sai. Chỉ khi ' + ten[kq] + ' ăn bánh thì có đúng ' + soDoi + ' câu sai (' + ten.filter(function (t, i) { return !dung(loi[i], kq); }).join(', ') + ' nói dối). Vậy ' + ten[kq] + ' đã ăn chiếc bánh.',
      opts: ten.concat(['Không biết được']), dung: kq
    };
  });
  them(3, 'Thứ tự trong cuộc đua', function (R) {
    var n = R.cao ? 6 : 5, hang = day(1, n), buoc = [], k, lan = 0, sk = R.cao ? 3 : 2, i, so, vt, v;
    for (k = 0; k < sk; k++) {
      so = R.chon(hang.slice(1)); vt = hang.indexOf(so); v = R.n(1, Math.min(2, vt));
      hang.splice(vt, 1); hang.splice(vt - v, 0, so); buoc.push([so, v]);
    }
    var hoi = R.n(1, n), kq = hang[hoi - 1];
    var khac = day(1, n).filter(function (x) { return x !== kq; });
    var ds = R.tron(khac).slice(0, 4).concat([kq]).sort(function (a, b) { return a - b; });
    return {
      vi: n + ' xe số ' + day(1, n).join(', ') + ' xuất phát theo đúng thứ tự đó (xe 1 dẫn đầu). Trong cuộc đua: ' + buoc.map(function (b) { return 'xe ' + b[0] + ' vượt lên ' + b[1] + ' xe'; }).join(', rồi ') + '. Không còn ai vượt nữa. Về đích, xe đứng thứ ' + hoi + ' là xe số mấy?',
      en: n + ' cars numbered ' + day(1, n).join(', ') + ' start in that order (car 1 in front). During the race ' + buoc.map(function (b) { return 'car ' + b[0] + ' overtakes ' + b[1] + ' car' + (b[1] > 1 ? 's' : ''); }).join(', then ') + '. There is no other overtaking. Which car finishes in position ' + hoi + '?',
      gt: 'Ghi lại thứ tự sau mỗi lần vượt. Cuối cùng thứ tự là ' + hang.join(', ') + ', nên xe đứng thứ ' + hoi + ' là xe số ' + kq + '.',
      opts: ds.map(String), dung: ds.indexOf(kq)
    };
  });
  them(3, 'Ghép theo sở thích', function (R) {
    var ten = R.ten(4), QUA = [['táo', 'apples'], ['nho', 'grapes'], ['chuối', 'bananas'], ['cam', 'oranges']], lan = 0, thich, gan, i;
    function hoanVi(a) { if (a.length < 2) return [a]; var r = []; a.forEach(function (x, i) { hoanVi(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (h) { r.push([x].concat(h)); }); }); return r; }
    while (lan++ < 300) {
      thich = ten.map(function (t, i) { var s = R.tron(day(0, 3)).slice(0, R.cao ? R.n(1, 3) : R.n(1, 2)); return s.sort(); });
      var ok = hoanVi(day(0, 3)).filter(function (p) { return p.every(function (q, i) { return thich[i].indexOf(q) >= 0; }); });
      if (ok.length === 1 && thich.filter(function (s) { return s.length > 1; }).length >= 2) { gan = ok[0]; break; }
    }
    var qua = R.n(0, 3), ai = gan.indexOf(qua);
    return {
      vi: 'Bốn bạn mỗi bạn lấy một loại quả khác nhau: táo, nho, chuối, cam. ' + ten.map(function (t, i) { return t + ' chỉ thích ' + thich[i].map(function (q) { return QUA[q][0]; }).join(' hoặc '); }).join('; ') + '. Mỗi bạn đều lấy loại quả mình thích. Ai lấy ' + QUA[qua][0] + '?',
      en: 'Four children each take a different fruit: apples, grapes, bananas, oranges. ' + ten.map(function (t, i) { return t + ' only likes ' + thich[i].map(function (q) { return QUA[q][1]; }).join(' or '); }).join('; ') + '. Everyone takes a fruit they like. Who takes the ' + QUA[qua][1] + '?',
      gt: 'Bắt đầu từ bạn chỉ thích một loại, gán loại đó cho bạn ấy rồi loại khỏi danh sách của các bạn khác, cứ thế tiếp tục. Kết quả: ' + ten.map(function (t, i) { return t + ' – ' + QUA[gan[i]][0]; }).join(', ') + '. Vậy ' + ten[ai] + ' lấy ' + QUA[qua][0] + '.',
      opts: ten.concat(['Không ai']), dung: ai
    };
  });

  /* =================== 5. Hình phẳng =================== */
  them(4, 'Chu vi và diện tích', function (R) {
    var kq, vi, en, gt, hinh = '', sai;
    if (R.cao) {
      var W = R.n(4, 6), H = R.n(3, 5), o = [], r, c, cao_ = [], dt = 0, cv = 0;
      for (c = 0; c < W; c++) cao_.push(R.n(1, H));
      cao_[0] = H;
      for (r = 0; r < H; r++) { o.push([]); for (c = 0; c < W; c++) o[r].push(H - r <= cao_[c] ? 2 : 0); }
      for (r = 0; r < H; r++) for (c = 0; c < W; c++) if (o[r][c]) {
        dt++;
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) { if (p[0] < 0 || p[0] >= H || p[1] < 0 || p[1] >= W || !o[p[0]][p[1]]) cv++; });
      }
      var hoiCv = R.n(0, 1); kq = hoiCv ? cv : dt;
      var s = 30, luoi = [];
      for (r = 0; r < H; r++) { luoi.push([]); for (c = 0; c < W; c++) luoi[r].push(o[r][c] ? 2 : 1); }
      hinh = svg(W * s + 20, H * s + 20, veLuoi(luoi, 10, 10, s, '#ffc078', '#ffffff'), 'Hình tô màu trên lưới ô vuông');
      vi = 'Mỗi ô vuông nhỏ có cạnh 1 cm. ' + (hoiCv ? 'Chu vi' : 'Diện tích') + ' của hình tô màu là bao nhiêu ' + (hoiCv ? 'xăng-ti-mét' : 'xăng-ti-mét vuông') + '?';
      en = 'Each small square has side 1 cm. What is the ' + (hoiCv ? 'perimeter (in cm)' : 'area (in square cm)') + ' of the shaded shape?';
      gt = hoiCv ? 'Đếm các cạnh ô vuông nằm trên đường viền của hình tô màu: ' + cv + ' cạnh, mỗi cạnh 1 cm, nên chu vi là ' + cv + ' cm.' : 'Đếm số ô tô màu theo từng cột: ' + cao_.join(' + ') + ' = ' + dt + ' ô, nên diện tích là ' + dt + ' cm².';
      sai = hoiCv ? [2 * (W + H) - 2, dt, cv - 2, cv + 2] : [cv, dt - 1, W * H, dt + 2];
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: hinh }, kq, sai);
    }
    var a = R.n(3, 12), b = R.n(2, a - 1), loai = R.n(0, 2);
    if (loai === 0) {
      kq = 2 * (a + b); vi = 'Một mảnh vườn hình chữ nhật dài ' + a + ' m, rộng ' + b + ' m. Bạn Hà đi một vòng quanh mảnh vườn. Hà đi được bao nhiêu mét?';
      en = 'A rectangular garden is ' + a + ' m long and ' + b + ' m wide. Ha walks once around it. How many metres does she walk?';
      gt = 'Một vòng quanh vườn là chu vi: 2 × (' + a + ' + ' + b + ') = ' + kq + ' m.'; sai = [a * b, a + b, 2 * a + b, kq + 2];
    } else if (loai === 1) {
      kq = a * b; vi = 'Một tấm thảm hình chữ nhật dài ' + a + ' ô, rộng ' + b + ' ô vuông. Tấm thảm gồm bao nhiêu ô vuông?';
      en = 'A rectangular rug is ' + a + ' squares long and ' + b + ' squares wide. How many squares make up the rug?';
      gt = 'Có ' + b + ' hàng, mỗi hàng ' + a + ' ô: ' + b + ' × ' + a + ' = ' + kq + ' ô.'; sai = [2 * (a + b), a + b, kq - a, kq + b];
    } else {
      var p = 2 * (a + b); while (p % 4) { a++; p = 2 * (a + b); }
      kq = p / 4; vi = 'Một hình vuông có chu vi bằng chu vi hình chữ nhật dài ' + a + ' cm, rộng ' + b + ' cm. Cạnh hình vuông dài bao nhiêu xăng-ti-mét?';
      en = 'A square has the same perimeter as a rectangle ' + a + ' cm long and ' + b + ' cm wide. How long is a side of the square in cm?';
      gt = 'Chu vi hình chữ nhật: 2 × (' + a + ' + ' + b + ') = ' + p + ' cm. Cạnh hình vuông: ' + p + ' : 4 = ' + kq + ' cm.'; sai = [p, (a + b), p / 2, Math.round(Math.sqrt(a * b))];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });
  them(4, 'Đếm ô viền khung', function (R) {
    var m = R.n(4, 9), n = R.cao ? R.n(3, 8) : m, w = R.cao ? 2 : 1, kq = (m + 2 * w) * (n + 2 * w) - m * n;
    var s = 14, luoi = [], r, c, M_ = Math.min(m, 6), N_ = Math.min(n, 6);
    for (r = 0; r < N_ + 2 * w; r++) { luoi.push([]); for (c = 0; c < M_ + 2 * w; c++) luoi[r].push(r < w || c < w || r >= N_ + w || c >= M_ + w ? 2 : 1); }
    return cauSo(R, {
      vi: 'Một bức tranh ' + (R.cao ? 'hình chữ nhật gồm ' + n + ' hàng, mỗi hàng ' + m + ' ô vuông' : 'hình vuông gồm ' + m + ' × ' + m + ' ô vuông') + ' được viền xung quanh bằng một khung rộng ' + w + ' ô (như hình mẫu, kích thước tranh có thể khác). Khung gồm bao nhiêu ô vuông?',
      en: 'A ' + (R.cao ? 'rectangular picture of ' + n + ' rows with ' + m + ' squares in each row' : 'square picture of ' + m + ' × ' + m + ' squares') + ' is surrounded by a frame ' + w + ' square' + (w > 1 ? 's' : '') + ' wide (as in the example; the picture size may differ). How many squares are in the frame?',
      gt: 'Cả tranh lẫn khung là hình ' + (n + 2 * w) + ' × ' + (m + 2 * w) + ' = ' + (m + 2 * w) * (n + 2 * w) + ' ô; bỏ đi phần tranh ' + n + ' × ' + m + ' = ' + m * n + ' ô, khung còn ' + kq + ' ô.',
      hinh: svg((M_ + 2 * w) * s + 10, (N_ + 2 * w) * s + 10, veLuoi(luoi, 5, 5, s, '#adb5bd', '#ffffff'), 'Hình mẫu bức tranh có khung')
    }, kq, [2 * (m + n) * w, 2 * (m + n) * w + 4 * w, kq - 4, kq + 4 * w]);
  });

  /* =================== 7. Khối không gian =================== */
  them(6, 'Xúc xắc: mặt đối diện', function (R) {
    var kq, vi, en, gt, sai;
    if (R.cao) {
      var k = R.n(2, 4), tren = R.n(1, 6); kq = 7 * k - tren;
      vi = 'Trên mỗi con xúc xắc, tổng số chấm của hai mặt đối diện luôn bằng 7. Bạn An chồng ' + k + ' con xúc xắc thành một cột thẳng đứng trên mặt bàn; mặt trên cùng có ' + tren + ' chấm. Tổng số chấm trên các mặt nằm ngang bị che (mặt chạm nhau và mặt chạm bàn) là bao nhiêu?';
      en = 'On a die, opposite faces always add up to 7. An stacks ' + k + ' dice in a column on a table; the top face shows ' + tren + '. What is the total number of dots on the hidden horizontal faces (faces touching each other and the table)?';
      gt = 'Mỗi con xúc xắc có mặt trên và mặt dưới đối diện nhau, tổng 7. ' + k + ' con có tổng mặt trên và mặt dưới là ' + k + ' × 7 = ' + 7 * k + '. Chỉ mặt trên cùng (' + tren + ' chấm) nhìn thấy, nên các mặt bị che có ' + 7 * k + ' − ' + tren + ' = ' + kq + ' chấm.';
      sai = [7 * (k - 1), 7 * k, kq - 7 + tren, 21 * k - tren];
    } else {
      var ba = R.tron(day(1, 6)), mat = [], i;
      for (i = 0; i < 6 && mat.length < 3; i++) if (mat.every(function (x) { return x + ba[i] !== 7; })) mat.push(ba[i]);
      kq = 21 - tong(mat);
      vi = 'Trên con xúc xắc, tổng số chấm hai mặt đối diện bằng 7. Nhìn con xúc xắc thấy ba mặt có ' + mat.join(', ') + ' chấm. Tổng số chấm của ba mặt không nhìn thấy là bao nhiêu?';
      en = 'On a die, opposite faces add up to 7. You can see three faces showing ' + mat.join(', ') + ' dots. What is the total of the three faces you cannot see?';
      gt = 'Ba mặt không nhìn thấy đối diện với ba mặt nhìn thấy: ' + mat.map(function (x) { return (7 - x); }).join(' + ') + ' = ' + kq + ' (hoặc 21 − ' + tong(mat) + ').';
      sai = [tong(mat), 21, 7, kq + 1];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });
  them(6, 'Khối lập phương lớn', function (R) {
    var kq, vi, en, gt, sai, n;
    if (R.cao) {
      n = R.n(3, 5); var loai = R.n(0, 1);
      if (loai) {
        kq = n * n * n - 8;
        vi = 'Một khối lập phương lớn ' + n + ' × ' + n + ' × ' + n + ' được ghép từ các khối lập phương nhỏ. Bỏ đi các khối nhỏ ở tất cả các góc. Còn lại bao nhiêu khối nhỏ?';
        en = 'A large ' + n + ' × ' + n + ' × ' + n + ' cube is made of small cubes. The small cubes at all the corners are removed. How many small cubes are left?';
        gt = 'Khối lớn có ' + n + ' × ' + n + ' × ' + n + ' = ' + n * n * n + ' khối nhỏ; khối lập phương có 8 góc, bỏ 8 khối còn ' + kq + '.';
        sai = [n * n * n - 4, n * n * n - 6, n * n * n, (n - 2) * (n - 2) * (n - 2)];
      } else {
        kq = (n - 2) * (n - 2) * (n - 2);
        vi = 'Sơn kín mặt ngoài một khối lập phương lớn ' + n + ' × ' + n + ' × ' + n + ' ghép từ các khối nhỏ, rồi tách rời. Có bao nhiêu khối nhỏ không có mặt nào được sơn?';
        en = 'The outside of a large ' + n + ' × ' + n + ' × ' + n + ' cube made of small cubes is painted, then the small cubes are separated. How many small cubes have no painted face?';
        gt = 'Khối nhỏ không được sơn nằm hoàn toàn bên trong, tạo thành khối ' + (n - 2) + ' × ' + (n - 2) + ' × ' + (n - 2) + ' = ' + kq + ' khối.';
        sai = [(n - 1) * (n - 1) * (n - 1), n * n, (n - 2) * (n - 2), kq + 6];
      }
    } else {
      var x = R.n(6, 60); n = 2; while (n * n * n < x) n++;
      kq = n * n * n - x;
      if (kq === 0) { x--; kq = 1; }
      vi = 'Bạn Nam có ' + x + ' khối lập phương nhỏ giống nhau. Nam muốn xếp một khối lập phương lớn đặc (không rỗng ruột). Nam cần thêm ít nhất bao nhiêu khối nhỏ?';
      en = 'Nam has ' + x + ' identical small cubes. He wants to build a solid large cube. What is the smallest number of extra small cubes he needs?';
      gt = 'Khối lập phương đặc có số khối là 8, 27, 64, … (' + n + ' × ' + n + ' × ' + n + ' = ' + n * n * n + '). Số nhỏ nhất không ít hơn ' + x + ' là ' + n * n * n + ', cần thêm ' + n * n * n + ' − ' + x + ' = ' + kq + ' khối.';
      sai = [x - (n - 1) * (n - 1) * (n - 1), (n + 1) * (n + 1) * (n + 1) - x, n * n - x % (n * n), kq + n];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  /* =================== 8. Thời gian và đếm =================== */
  them(7, 'Thứ của ngày sau n ngày', function (R) {
    var bd = R.n(0, 6), n, kq, vi, en, gt;
    if (R.cao) {
      var thang = R.chon([[3, 31, 'tháng Ba', 'March', 4, 'tháng Tư', 'April'], [5, 31, 'tháng Năm', 'May', 6, 'tháng Sáu', 'June'], [4, 30, 'tháng Tư', 'April', 5, 'tháng Năm', 'May']]);
      var ngay = R.n(1, 28);
      n = thang[1] - 1 + ngay; kq = (bd + n) % 7;
      vi = 'Ngày 1 ' + thang[2] + ' năm nay là ' + THU[bd][0] + '. ' + thang[2].charAt(0).toUpperCase() + thang[2].slice(1) + ' có ' + thang[1] + ' ngày. Ngày ' + ngay + ' ' + thang[5] + ' năm nay là thứ mấy?';
      en = '1 ' + thang[3] + ' this year is a ' + THU[bd][1] + '. ' + thang[3] + ' has ' + thang[1] + ' days. What day of the week is ' + ngay + ' ' + thang[6] + ' this year?';
      gt = 'Từ ngày 1 ' + thang[2] + ' đến ngày ' + ngay + ' ' + thang[5] + ' cách nhau ' + (thang[1] - 1) + ' + ' + ngay + ' = ' + n + ' ngày. ' + n + ' = 7 × ' + Math.floor(n / 7) + ' + ' + (n % 7) + ', nên thứ lùi sang sau ' + (n % 7) + ' ngày: ' + THU[kq][0] + '.';
    } else {
      n = R.n(15, 80); kq = (bd + n) % 7;
      vi = 'Hôm nay là ' + THU[bd][0] + '. Sau ' + n + ' ngày nữa là thứ mấy?';
      en = 'Today is ' + THU[bd][1] + '. What day of the week will it be in ' + n + ' days?';
      gt = 'Cứ 7 ngày thì lặp lại thứ cũ. ' + n + ' = 7 × ' + Math.floor(n / 7) + ' + ' + (n % 7) + ', nên chỉ cần đếm thêm ' + (n % 7) + ' ngày từ ' + THU[bd][0] + ': ' + THU[kq][0] + '.';
    }
    var khac = R.tron(day(0, 6).filter(function (x) { return x !== kq; })).slice(0, 4), ds = khac.concat([kq]).sort(function (a, b) { return a - b; });
    return { vi: vi, en: en, gt: gt, opts: ds.map(function (x) { return THU[x][0]; }), dung: ds.indexOf(kq) };
  });
  them(7, 'Tính khoảng thời gian', function (R) {
    function gio(p) { return Math.floor(p / 60) + ' giờ' + (p % 60 ? ' ' + (p % 60) + ' phút' : ''); }
    function gioEn(p) { return Math.floor(p / 60) + ':' + ('0' + p % 60).slice(-2); }
    function dai(p) { return (Math.floor(p / 60) ? Math.floor(p / 60) + ' giờ ' : '') + (p % 60 ? (p % 60) + ' phút' : '').trim(); }
    var bd = R.n(6, 9) * 60 + R.chon([0, 15, 20, 30, 40, 45, 50]), kq, vi, en, gt, sai;
    if (R.cao) {
      var a = R.chon([35, 40, 45, 50, 55, 70, 75, 80]), b = R.chon([20, 25, 30, 35, 40]), c = R.chon([45, 50, 55, 65, 85, 95]), kt = bd + a + b + c;
      kq = c;
      vi = 'Buổi tham quan bắt đầu lúc ' + gio(bd) + ' và kết thúc lúc ' + gio(kt) + '. Cả lớp đi xe ' + dai(a) + ', thăm vườn thú ' + dai(b) + ', thời gian còn lại dùng cho bữa trưa. Bữa trưa kéo dài bao lâu?';
      en = 'A school trip starts at ' + gioEn(bd) + ' and ends at ' + gioEn(kt) + '. The class spends ' + a + ' minutes on the bus and ' + b + ' minutes at the zoo; the rest of the time is lunch. How long is lunch?';
      gt = 'Cả buổi kéo dài từ ' + gio(bd) + ' đến ' + gio(kt) + ': ' + dai(kt - bd) + ' = ' + (kt - bd) + ' phút. Bữa trưa: ' + (kt - bd) + ' − ' + a + ' − ' + b + ' = ' + c + ' phút = ' + dai(c) + '.';
      sai = [c + 10, c - 10, c + 60, kt - bd - a];
    } else {
      var d = R.n(1, 3) * 60 + R.chon([5, 15, 25, 35, 40, 50, 55]), kt2 = bd + d;
      kq = d;
      vi = 'Tàu khởi hành lúc ' + gio(bd) + ' và đến nơi lúc ' + gio(kt2) + ' cùng ngày. Tàu đi hết bao lâu?';
      en = 'A train leaves at ' + gioEn(bd) + ' and arrives at ' + gioEn(kt2) + ' on the same day. How long is the journey?';
      gt = 'Từ ' + gio(bd) + ' đến ' + gio(kt2) + ': đếm thêm ' + dai(d) + '.';
      sai = [d + 60, d - 60 > 0 ? d - 60 : d + 120, d + 20, d - 20, d + 40];
    }
    var ds = hop([kq].concat(sai.filter(function (x) { return x > 0 && x !== kq; }))).slice(0, 5).sort(function (a, b) { return a - b; });
    while (ds.length < 5) { var t = ds[ds.length - 1] + 5; if (ds.indexOf(t) < 0) ds.push(t); }
    return { vi: vi, en: en, gt: gt, opts: ds.map(dai), dung: ds.indexOf(kq) };
  });
  them(7, 'Đếm cách chọn và sắp xếp', function (R) {
    var kq, vi, en, gt, sai, n;
    if (R.cao) {
      n = R.n(4, 7); var loai = R.n(0, 1);
      if (loai) {
        kq = n * (n - 1) / 2;
        vi = 'Có ' + n + ' bạn gặp nhau, mỗi hai bạn bắt tay nhau đúng một lần. Có tất cả bao nhiêu cái bắt tay?';
        en = n + ' friends meet and each pair shakes hands exactly once. How many handshakes are there?';
        gt = 'Mỗi bạn bắt tay ' + (n - 1) + ' bạn còn lại: ' + n + ' × ' + (n - 1) + ' = ' + n * (n - 1) + ', nhưng mỗi cái bắt tay được đếm hai lần, nên có ' + kq + ' cái.';
        sai = [n * (n - 1), n * n, kq + n, n * (n - 1) / 2 - 1];
      } else {
        kq = n * (n - 1) * (n - 2) / 6;
        vi = 'Bạn Hà có ' + n + ' chiếc đĩa to nhỏ khác nhau. Hà chọn 3 chiếc và xếp thành một tháp, đĩa to ở dưới, đĩa nhỏ ở trên. Hà xếp được bao nhiêu tháp khác nhau?';
        en = 'Ha has ' + n + ' discs of different sizes. She chooses 3 and stacks them into a tower, bigger below smaller. How many different towers can she make?';
        gt = 'Chọn được 3 đĩa thì chỉ có một cách xếp (to dưới, nhỏ trên), nên số tháp bằng số cách chọn 3 đĩa trong ' + n + ': ' + n + ' × ' + (n - 1) + ' × ' + (n - 2) + ' : 6 = ' + kq + '.';
        sai = [n * (n - 1) * (n - 2), n * (n - 1) / 2, kq * 2, n * 3];
      }
    } else {
      n = R.n(3, 5); var p = R.n(2, 3);
      kq = 1; for (var i = 0; i < p; i++) kq *= (n - i);
      vi = 'Lá cờ có ' + p + ' sọc. Bạn Nam tô mỗi sọc một màu, các sọc có màu khác nhau, chọn trong ' + n + ' màu. Nam tô được bao nhiêu lá cờ khác nhau?';
      en = 'A flag has ' + p + ' stripes. Nam colours each stripe, all in different colours, choosing from ' + n + ' colours. How many different flags can he make?';
      gt = 'Sọc thứ nhất có ' + n + ' cách chọn màu, sọc thứ hai ' + (n - 1) + ' cách' + (p > 2 ? ', sọc thứ ba ' + (n - 2) + ' cách' : '') + ': ' + day(0, p - 1).map(function (i) { return n - i; }).join(' × ') + ' = ' + kq + '.';
      sai = [Math.pow(n, p), n * p, n + p, kq / 2];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });


  /* =================== Dạng bổ sung theo phân tích 384 câu đề 2011–2026 (bản 2) =================== */
  them(0, 'Điền số cho tổng bằng nhau', function (R) {
    // Hình chữ thập 5 ô: hàng ngang (trái, giữa, phải) và cột dọc (trên, giữa, dưới) chung ô giữa; tổng hàng bằng tổng cột.
    var O = [[150, 22], [90, 72], [150, 72], [210, 72], [150, 122]], ten = ['trên', 'trái', 'giữa', 'phải', 'dưới'];
    function ve(so) { return O.map(function (o, i) { return '<circle cx="' + o[0] + '" cy="' + o[1] + '" r="20" ' + net(so[i] === '?' ? '#fff3bf' : '#e7f1ff', 2.2) + '/>' + (so[i] !== '' ? chu(o[0], o[1] + 6, String(so[i]), 17) : ''); }).join('') + '<path d="M110 72h20M170 72h20M150 42v10M150 92v10" stroke="' + NET + '" stroke-width="2"/>'; }
    if (R.cao) {
      var lan = 0, bo, tam, i, j;
      while (lan++ < 500) {
        bo = R.tron(day(1, 15)).slice(0, 5).sort(function (a, b) { return a - b; });
        tam = bo.filter(function (m) { var c = bo.filter(function (x) { return x !== m; }); return c[0] + c[3] === c[1] + c[2] || c[0] + c[2] === c[1] + c[3] || c[0] + c[1] === c[2] + c[3]; });
        if (tam.length === 1) break;
      }
      var m = tam[0], con = bo.filter(function (x) { return x !== m; }), cap = con[0] + con[3] === con[1] + con[2] ? [[con[0], con[3]], [con[1], con[2]]] : con[0] + con[2] === con[1] + con[3] ? [[con[0], con[2]], [con[1], con[3]]] : [[con[0], con[1]], [con[2], con[3]]];
      return {
        vi: 'Đặt năm số ' + bo.join(', ') + ' vào năm hình tròn (mỗi số một lần) sao cho tổng ba số ở hàng ngang bằng tổng ba số ở cột dọc. Số nào phải đặt ở hình tròn chính giữa?',
        en: 'Put the five numbers ' + bo.join(', ') + ' into the five circles (each once) so that the three numbers across add up to the same as the three numbers down. Which number must go in the middle circle?',
        hinh: svg(300, 146, ve(['', '', '', '', '']), 'Năm hình tròn xếp hình chữ thập, hàng ngang và cột dọc chung hình tròn giữa'),
        gt: 'Hai hàng chung ô giữa, nên bốn số còn lại phải chia thành hai cặp có tổng bằng nhau. Chỉ khi bỏ số ' + m + ' ra thì làm được: ' + cap[0].join(' + ') + ' = ' + cap[1].join(' + ') + ' = ' + (cap[0][0] + cap[0][1]) + '. Vậy ' + m + ' ở chính giữa.',
        opts: bo.map(String), dung: bo.indexOf(m)
      };
    }
    var c = R.n(2, 12), a = R.n(3, 15), b = R.n(3, 15), d = R.n(2, Math.min(15, a + b - 1)), x = a + b - d;
    if (x === a || x === b || x === c || x === d) x = x; // có thể trùng giá trị, không ảnh hưởng đáp án
    return cauSo(R, {
      vi: 'Trong hình, tổng ba số ở hàng ngang bằng tổng ba số ở cột dọc. Số ở hình tròn có dấu ? là số nào?',
      en: 'In the picture, the three numbers across add up to the same as the three numbers down. Which number is in the circle marked "?"',
      hinh: svg(300, 146, ve([d, a, c, b, '?']), 'Chữ thập: trên ' + d + ', trái ' + a + ', giữa ' + c + ', phải ' + b + ', dưới là dấu hỏi'),
      gt: 'Hai hàng chung số ' + c + ' ở giữa, nên ' + a + ' + ' + b + ' = ' + d + ' + ?. Vậy ? = ' + (a + b) + ' − ' + d + ' = ' + x + '.'
    }, x, [a + b + c - d, a + b, x + c, Math.abs(d - a)]);
  });
  them(3, 'Điền số không kề nhau', function (R) {
    var H = 2, W = R.cao ? 4 : 3, N = H * W, ke = [], i, r, c;
    for (i = 0; i < N; i++) { r = Math.floor(i / W); c = i % W; ke.push([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(function (p) { return p[0] >= 0 && p[0] < H && p[1] >= 0 && p[1] < W; }).map(function (p) { return p[0] * W + p[1]; })); }
    var hop_ = [];
    (function tao(a, dung_) { if (a.length === N) { hop_.push(a.slice()); return; } for (var v = 1; v <= N; v++) if (!dung_[v]) { var k = a.length, ok = ke[k].every(function (j) { return j > k || Math.abs(a[j] - v) !== 1; }); if (ok) { dung_[v] = 1; a.push(v); tao(a, dung_); a.pop(); dung_[v] = 0; } } })([], {});
    var goc = R.chon(hop_), hoi = R.n(0, N - 1), cho = [], thu = R.tron(day(0, N - 1).filter(function (x) { return x !== hoi; }));
    function cungHoi(ds) { var v = {}; hop_.forEach(function (h) { if (ds.every(function (j) { return h[j] === goc[j]; })) v[h[hoi]] = 1; }); return Object.keys(v).length; }
    for (i = 0; i < thu.length && cungHoi(cho) > 1; i++) cho.push(thu[i]);
    // bỏ bớt ô thừa để đề gọn
    for (i = cho.length - 1; i >= 0; i--) { var bot = cho.slice(0, i).concat(cho.slice(i + 1)); if (cungHoi(bot) === 1) cho = bot; }
    var s = 48, than = '';
    for (i = 0; i < N; i++) { r = Math.floor(i / W); c = i % W; than += '<rect x="' + (20 + c * s) + '" y="' + (10 + r * s) + '" width="' + s + '" height="' + s + '" ' + net(i === hoi ? '#fff3bf' : '#ffffff', 2.2) + '/>' + (i === hoi ? chu(44 + c * s, 42 + r * s, '?', 20) : cho.indexOf(i) >= 0 ? chu(44 + c * s, 42 + r * s, String(goc[i]), 20) : ''); }
    var kq = goc[hoi];
    return cauSo(R, {
      vi: 'Điền các số từ 1 đến ' + N + ' vào bảng, mỗi ô một số khác nhau, sao cho hai số liên tiếp (hơn kém nhau 1) không nằm ở hai ô có chung cạnh. Một số ô đã điền sẵn. Ô có dấu ? là số mấy?',
      en: 'Write the numbers 1 to ' + N + ' in the grid, one in each cell, so that no two consecutive numbers are in cells sharing a side. Some cells are already filled. Which number goes in the cell marked "?"',
      hinh: svg(W * s + 40, H * s + 20, than, 'Bảng ' + H + ' hàng ' + W + ' cột, một số ô đã có số, một ô có dấu hỏi'),
      gt: 'Thử các số còn thiếu vào ô có dấu ?: số nào đặt vào cũng phải không liền nhau với các số kề cạnh nó, và các ô trống còn lại vẫn điền được. Chỉ số ' + kq + ' thoả mãn. Một cách điền đầy đủ: ' + day(0, H - 1).map(function (rr) { return goc.slice(rr * W, rr * W + W).join(' '); }).join(' / ') + '.'
    }, kq, day(1, N).filter(function (v) { return v !== kq && cho.every(function (j) { return goc[j] !== v; }); }));
  });
  them(1, 'Tổng và hiệu', function (R) {
    var kq, vi, en, gt, sai;
    if (R.cao) {
      var c = R.n(5, 20), d2 = R.n(2, 9), d1 = R.n(2, 9), b = c + d2, a = b + d1, S = a + b + c;
      vi = 'Ba giá sách có tất cả ' + S + ' quyển. Giá thứ nhất nhiều hơn giá thứ hai ' + d1 + ' quyển, giá thứ hai nhiều hơn giá thứ ba ' + d2 + ' quyển. Giá thứ ba có bao nhiêu quyển?';
      en = 'Three shelves hold ' + S + ' books altogether. The first shelf has ' + d1 + ' more books than the second, and the second has ' + d2 + ' more than the third. How many books are on the third shelf?';
      gt = 'Bớt ở giá thứ nhất ' + (d1 + d2) + ' quyển và ở giá thứ hai ' + d2 + ' quyển thì ba giá bằng nhau: ' + S + ' − ' + (d1 + d2) + ' − ' + d2 + ' = ' + 3 * c + '. Giá thứ ba có ' + 3 * c + ' : 3 = ' + c + ' quyển.';
      kq = c; sai = [Math.floor(S / 3), b, (S - d1 - d2) / 3 | 0, c + d2];
    } else {
      var lon = R.n(12, 60), d = R.n(2, 18), nho = lon - d, S2 = lon + nho, hoiLon = R.n(0, 1);
      if (nho < 2) { nho = 2; lon = nho + d; S2 = lon + nho; }
      vi = 'Hai thùng có tất cả ' + S2 + ' quả cam. Thùng thứ nhất nhiều hơn thùng thứ hai ' + d + ' quả. Thùng ' + (hoiLon ? 'thứ nhất' : 'thứ hai') + ' có bao nhiêu quả cam?';
      en = 'Two crates hold ' + S2 + ' oranges altogether. The first crate has ' + d + ' more oranges than the second. How many oranges are in the ' + (hoiLon ? 'first' : 'second') + ' crate?';
      gt = 'Hai lần thùng thứ hai là ' + S2 + ' − ' + d + ' = ' + 2 * nho + ', nên thùng thứ hai có ' + nho + ' quả, thùng thứ nhất có ' + nho + ' + ' + d + ' = ' + lon + ' quả.';
      kq = hoiLon ? lon : nho; sai = [hoiLon ? nho : lon, S2 / 2 | 0, S2 - d, (S2 + d) / 2 + d];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });
  them(1, 'Xếp vào hộp ít nhất', function (R) {
    var lan = 0, loai, n, tot, cach;
    while (lan++ < 300) {
      loai = R.cao ? R.tron([3, 4, 5, 6, 7, 8, 10, 12]).slice(0, 3).sort(function (a, b) { return b - a; }) : R.tron([4, 5, 6, 8, 10, 12]).slice(0, 2).sort(function (a, b) { return b - a; });
      n = R.n(30, R.cao ? 90 : 70); tot = null; cach = null;
      for (var x = 0; x * loai[0] <= n; x++) for (var y = 0; x * loai[0] + y * loai[1] <= n; y++) {
        var con = n - x * loai[0] - y * loai[1], z = loai[2] ? con / loai[2] : (con ? -1 : 0);
        if (z < 0 || z !== Math.floor(z)) continue;
        var k = x + y + z; if (tot === null || k < tot) { tot = k; cach = [x, y, z]; }
      }
      if (tot !== null && Math.floor(n / loai[0]) !== tot && cach[0] * loai[0] !== n) break;
    }
    var mo = loai.map(function (v, i) { return cach[i] + ' hộp ' + v + ' quả'; }).filter(function (t, i) { return cach[i]; });
    return cauSo(R, {
      vi: 'Có ' + n + ' quả trứng cần xếp vào các hộp. Có các loại hộp đựng được đúng ' + loai.join(', ').replace(/, (\d+)$/, ' hoặc $1') + ' quả; hộp nào dùng cũng phải đầy. Cần ít nhất bao nhiêu hộp?',
      en: 'There are ' + n + ' eggs to pack. Boxes hold exactly ' + loai.join(', ') + ' eggs, and every box used must be full. What is the smallest number of boxes needed?',
      gt: 'Muốn ít hộp thì dùng nhiều hộp to nhất có thể, nhưng phần còn lại phải xếp vừa đúng các hộp nhỏ hơn. Thử bớt dần số hộp to: cách ít hộp nhất là ' + mo.join(' và ') + ', tổng ' + tot + ' hộp.',
    }, tot, [Math.ceil(n / loai[0]), Math.floor(n / loai[0]), tot + 1, tot + 2]);
  });
  them(1, 'Hai nhóm chồng nhau', function (R) {
    var N = R.n(20, 36), ca = R.n(2, 9), khong = R.cao ? R.n(1, 5) : 0, a = R.n(ca + 2, N - khong - 2), b = N - khong - a + ca;
    if (b <= ca + 1 || b > N) { b = ca + 4; a = N - khong - b + ca; }
    var kq = ca;
    return cauSo(R, {
      vi: 'Lớp có ' + N + ' bạn. Có ' + a + ' bạn thích bơi, ' + b + ' bạn thích cờ vua' + (khong ? ' và ' + khong + ' bạn không thích môn nào trong hai môn này' : '; bạn nào cũng thích ít nhất một trong hai môn') + '. Có bao nhiêu bạn thích cả hai môn?',
      en: 'A class has ' + N + ' children. ' + a + ' like swimming and ' + b + ' like chess' + (khong ? ', and ' + khong + ' like neither' : '; everyone likes at least one of the two') + '. How many like both?',
      gt: 'Số bạn thích ít nhất một môn: ' + (khong ? N + ' − ' + khong + ' = ' : '') + (N - khong) + '. Cộng ' + a + ' + ' + b + ' = ' + (a + b) + ' thì các bạn thích cả hai môn bị đếm hai lần, nên có ' + (a + b) + ' − ' + (N - khong) + ' = ' + kq + ' bạn thích cả hai môn.'
    }, kq, [a + b - N, N - a, N - b, kq + khong].concat(khong ? [] : [kq + 2]));
  });
  them(4, 'Khoảng cách trên đường thẳng', function (R) {
    var T = ['A', 'B', 'C', 'D'], ab = R.n(5, 30), bc = R.n(5, 30), cd = R.n(5, 30), kq, vi, en, gt, sai, x = [20], i;
    var tong_ = ab + bc + cd, k = [ab, bc, cd];
    for (i = 0; i < 3; i++) x.push(x[i] + 260 * k[i] / tong_);
    var than = '<path d="M10 40H290" stroke="' + NET + '" stroke-width="3"/>' + x.map(function (v, j) { return '<circle cx="' + v.toFixed(1) + '" cy="40" r="6" fill="#1668e3"/>' + chu(v, 26, T[j], 15); }).join('');
    if (R.cao) {
      kq = bc;
      vi = 'Bốn làng A, B, C, D nằm theo thứ tự trên một con đường thẳng. Từ A đến C dài ' + (ab + bc) + ' km, từ B đến D dài ' + (bc + cd) + ' km, từ A đến D dài ' + tong_ + ' km. Từ B đến C dài bao nhiêu ki-lô-mét?';
      en = 'Four villages A, B, C, D lie in that order on a straight road. A to C is ' + (ab + bc) + ' km, B to D is ' + (bc + cd) + ' km and A to D is ' + tong_ + ' km. How far is it from B to C?';
      gt = 'Cộng AC + BD = ' + (ab + bc) + ' + ' + (bc + cd) + ' = ' + (ab + 2 * bc + cd) + ': đoạn BC được tính hai lần. Bớt đi AD = ' + tong_ + ' còn đúng một đoạn BC = ' + kq + ' km.';
      sai = [ab + 2 * bc + cd - tong_ + 1, tong_ - ab, cd, (ab + bc + bc + cd) / 2 | 0];
    } else {
      kq = bc;
      vi = 'Bốn làng A, B, C, D nằm theo thứ tự trên một con đường thẳng. Từ A đến D dài ' + tong_ + ' km, từ A đến B dài ' + ab + ' km, từ C đến D dài ' + cd + ' km. Từ B đến C dài bao nhiêu ki-lô-mét?';
      en = 'Four villages A, B, C, D lie in that order on a straight road. A to D is ' + tong_ + ' km, A to B is ' + ab + ' km and C to D is ' + cd + ' km. How far is it from B to C?';
      gt = 'BC = AD − AB − CD = ' + tong_ + ' − ' + ab + ' − ' + cd + ' = ' + kq + ' km.';
      sai = [tong_ - ab, tong_ - cd, ab + cd, kq + 2];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(300, 54, than, 'Bốn điểm A, B, C, D trên một đường thẳng') }, kq, sai);
  });
  them(7, 'Di chuyển trên lưới', function (R) {
    var W = 6, H = 5, lan = 0, x, y, b, buoc, ok, M = [[0, -1, '↑', 'lên', 'up'], [0, 1, '↓', 'xuống', 'down'], [-1, 0, '←', 'sang trái', 'left'], [1, 0, '→', 'sang phải', 'right']];
    while (lan++ < 300) {
      x = R.n(0, W - 1); y = R.n(0, H - 1); var x0 = x, y0 = y; buoc = []; ok = true;
      var so = R.cao ? R.n(4, 5) : R.n(4, 6);
      for (b = 0; b < so; b++) { var m = R.chon(M), k = R.cao ? R.n(1, 3) : 1; x += m[0] * k; y += m[1] * k; buoc.push([m, k]); if (x < 0 || y < 0 || x >= W || y >= H) { ok = false; break; } }
      if (ok && (x !== x0 || y !== y0)) break;
    }
    var dich = [x, y], o = [dich], s = 40, than = '', i, j;
    while (o.length < 5) { var p = [R.n(0, W - 1), R.n(0, H - 1)]; if (!o.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }) && !(p[0] === x0 && p[1] === y0)) o.push(p); }
    o = R.tron(o);
    for (i = 0; i < H; i++) for (j = 0; j < W; j++) than += '<rect x="' + (10 + j * s) + '" y="' + (10 + i * s) + '" width="' + s + '" height="' + s + '" fill="#fff" stroke="#9db7e3" stroke-width="1.500"/>';
    than += veHinhNho(x0, y0);
    function veHinhNho(a, b_) { return '<circle cx="' + (30 + a * s) + '" cy="' + (30 + b_ * s) + '" r="13" ' + net('#69db7c', 2) + '/>' + chu(30 + a * s, 35 + b_ * s, '★', 14); }
    o.forEach(function (q, k) { than += chu(30 + q[0] * s, 37 + q[1] * s, CHU[k], 19); });
    var lenh = buoc.map(function (b_) { return b_[1] > 1 ? b_[1] + ' ô ' + b_[0][3] : '1 ô ' + b_[0][3]; }), lenhEn = buoc.map(function (b_) { return b_[1] + ' ' + b_[0][4]; });
    var kqI = o.findIndex(function (q) { return q[0] === x && q[1] === y; });
    return {
      vi: 'Chú ếch đang ở ô có ngôi sao. Chú lần lượt nhảy ' + lenh.join(', ') + '. Chú dừng ở ô có chữ cái nào?',
      en: 'The frog is on the star square. It moves ' + lenhEn.join(', ') + ', in this order. On which lettered square does it stop?',
      hinh: svg(W * s + 20, H * s + 20, than, 'Lưới ' + H + ' hàng ' + W + ' cột, ngôi sao là chỗ xuất phát, năm ô ghi chữ A đến E'),
      gt: 'Đi từng bước từ ngôi sao (cột ' + (x0 + 1) + ', hàng ' + (y0 + 1) + '): ' + lenh.join(' → ') + '. Chú ếch dừng ở cột ' + (x + 1) + ', hàng ' + (y + 1) + ' – ô ' + CHU[kqI] + '.',
      opts: ['A', 'B', 'C', 'D', 'E'], dung: kqI
    };
  });
  them(2, 'Hình thứ n', function (R) {
    var s = 22, than = '', i, j, kq, vi, en, gt, sai, n;
    function que(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#e8590c" stroke-width="4" stroke-linecap="round"/>'; }
    if (R.cao) {
      // hình tam giác bậc thang: hình k có 1 + 2 + … + k ô vuông
      n = R.n(6, 12); kq = n * (n + 1) / 2;
      var x0 = 8;
      for (var k = 1; k <= 3; k++) { for (i = 0; i < k; i++) for (j = 0; j <= i; j++) than += '<rect x="' + (x0 + j * 14) + '" y="' + (10 + (3 - k + i) * 14) + '" width="14" height="14" ' + net('#ffc078', 1.500) + '/>'; than += chu(x0 + k * 7, 70, 'Hình ' + k, 11); x0 += k * 14 + 40; }
      vi = 'Hình 1 có 1 ô vuông, hình 2 có 1 + 2 ô, hình 3 có 1 + 2 + 3 ô, cứ thế tiếp tục (mỗi hình thêm một hàng dài hơn hàng trước một ô). Hình thứ ' + n + ' có bao nhiêu ô vuông?';
      en = 'Figure 1 has 1 square, figure 2 has 1 + 2 squares, figure 3 has 1 + 2 + 3 squares, and so on (each figure adds a row one square longer). How many squares does figure ' + n + ' have?';
      gt = 'Hình thứ ' + n + ' có 1 + 2 + … + ' + n + ' = ' + kq + ' ô vuông (ghép cặp: (1 + ' + n + ') × ' + n + ' : 2).';
      sai = [kq - n, kq + n + 1, n * n, 2 * n + 1];
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(x0, 78, than, 'Ba hình đầu: 1, 3, 6 ô vuông xếp bậc thang') }, kq, sai);
    }
    n = R.n(5, 15); kq = 3 * n + 1;
    var x = 8;
    for (var h = 1; h <= 3; h++) { for (i = 0; i <= h; i++) than += que(x + i * s, 12, x + i * s, 12 + s); for (i = 0; i < h; i++) { than += que(x + i * s, 12, x + i * s + s, 12) + que(x + i * s, 12 + s, x + i * s + s, 12 + s); } than += chu(x + h * s / 2, 56, 'Hình ' + h, 11); x += h * s + 30; }
    vi = 'Bạn Minh xếp que diêm thành một hàng ô vuông: hình 1 có 1 ô (4 que), hình 2 có 2 ô (7 que), hình 3 có 3 ô (10 que). Hình thứ ' + n + ' cần bao nhiêu que diêm?';
    en = 'Minh lays matchsticks in a row of squares: figure 1 has 1 square (4 sticks), figure 2 has 2 squares (7 sticks), figure 3 has 3 squares (10 sticks). How many sticks does figure ' + n + ' need?';
    gt = 'Ô đầu cần 4 que, mỗi ô thêm cần 3 que (dùng chung một cạnh). Hình thứ ' + n + ' cần 4 + 3 × ' + (n - 1) + ' = ' + kq + ' que.';
    sai = [4 * n, 3 * n, kq + 3, kq - 3];
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(x, 64, than, 'Ba hình que diêm: 1, 2, 3 ô vuông') }, kq, sai);
  });

  /* =================== Bản 3 (22/12/2026): 9 dạng bù chỗ còn thiếu so với đề 2011–2026 ===================
     (đối chiếu tools/ikmc/phan-tich-de-3-4.md, mục độ phủ): suy luận nhiều điều kiện, xếp chỗ, chọn hình theo gợi ý,
     chia hình thành mảnh giống nhau, thanh chồng lên nhau, đi theo thang, gặp nhau – ốc sên leo giếng, tính ngược từ cuối,
     hình khai triển của hình lập phương. Mỗi dạng có kiểm độc lập trong tools/ikmc/kiem-ikmc34.js. */
  var nho = U.nho, cauHinh = U.cauHinh, veHinh = U.veHinh;
  function hoanViDs(n) { var kq = []; (function t(a, d) { if (a.length === n) { kq.push(a.slice()); return; } for (var v = 0; v < n; v++) if (!d[v]) { d[v] = 1; a.push(v); t(a, d); a.pop(); d[v] = 0; } })([], {}); return kq; }

  var VAT_NUOI = [['mèo', 'a cat'], ['chó', 'a dog'], ['thỏ', 'a rabbit'], ['cá vàng', 'a goldfish'], ['vẹt', 'a parrot']];
  them(3, 'Ai nuôi con gì', function (R) {
    var n = R.cao ? 5 : 4, ten = R.ten(n), vat = R.tron(VAT_NUOI).slice(0, n), HV = hoanViDs(n), lan = 0, that, goi, i;
    // that[i] = con vật của bạn i. Gợi ý: ['k', bạn, vật] (không nuôi), ['h', bạn, v1, v2] (nuôi v1 hoặc v2), ['n', vật, b1, b2] (người nuôi vật không phải b1, b2)
    function dung(h, g) { return g[0] === 'k' ? h[g[1]] !== g[2] : g[0] === 'h' ? (h[g[1]] === g[2] || h[g[1]] === g[3]) : (h[g[2]] !== g[1] && h[g[3]] !== g[1]); }
    function con(ds) { return HV.filter(function (h) { return ds.every(function (g) { return dung(h, g); }); }); }
    while (lan++ < 200) {
      that = R.chon(HV); var kho = [], a, b;
      for (a = 0; a < n; a++) for (b = 0; b < n; b++) if (that[a] !== b) kho.push(['k', a, b]);
      if (R.cao) {
        for (a = 0; a < n; a++) { b = R.chon(day(0, n - 1).filter(function (v) { return v !== that[a]; })); kho.push(R.n(0, 1) ? ['h', a, that[a], b] : ['h', a, b, that[a]]); }
        for (b = 0; b < n; b++) { var ng = R.tron(day(0, n - 1).filter(function (v) { return that[v] !== b; })).slice(0, 2); kho.push(['n', b, ng[0], ng[1]]); }
        kho = kho.filter(function (g) { return g[0] !== 'k' || R.n(0, 2) === 0; });
      }
      kho = R.tron(kho); goi = [];
      for (i = 0; i < kho.length && con(goi).length > 1; i++) goi.push(kho[i]);
      for (i = goi.length - 1; i >= 0; i--) { var bot = goi.slice(0, i).concat(goi.slice(i + 1)); if (con(bot).length === 1) goi = bot; }
      if (con(goi).length === 1 && goi.length >= (R.cao ? 4 : 3) && goi.length <= (R.cao ? 7 : 7)) break;
    }
    function cau(g) {
      if (g[0] === 'k') return [ten[g[1]] + ' không nuôi ' + vat[g[2]][0] + '.', ten[g[1]] + ' does not have ' + vat[g[2]][1] + '.'];
      if (g[0] === 'h') return [ten[g[1]] + ' nuôi ' + vat[g[2]][0] + ' hoặc ' + vat[g[3]][0] + '.', ten[g[1]] + ' has ' + vat[g[2]][1] + ' or ' + vat[g[3]][1] + '.'];
      return ['Người nuôi ' + vat[g[1]][0] + ' không phải ' + ten[g[2]] + ', cũng không phải ' + ten[g[3]] + '.', 'The owner of ' + vat[g[1]][1] + ' is neither ' + ten[g[2]] + ' nor ' + ten[g[3]] + '.'];
    }
    var ai = R.n(0, n - 1), dungC = ten[ai] + ' nuôi ' + vat[that[ai]][0], sai = [], thuSai = [];
    for (var x = 0; x < n; x++) for (var y = 0; y < n; y++) if (that[x] !== y) thuSai.push(ten[x] + ' nuôi ' + vat[y][0]);
    sai = R.tron(thuSai).slice(0, 4);
    var giai = ten.map(function (t, k) { return t + ' – ' + vat[that[k]][0]; }).join('; ');
    return cauChu(R, {
      vi: ten.join(', ') + ' mỗi bạn nuôi một con vật khác nhau: ' + vat.map(function (v) { return v[0]; }).join(', ') + '. Biết rằng: ' + goi.map(function (g) { return cau(g)[0]; }).join(' ') + ' Khẳng định nào dưới đây đúng?',
      en: ten.join(', ') + ' each have a different pet: ' + vat.map(function (v) { return v[1]; }).join(', ') + '. We know: ' + goi.map(function (g) { return cau(g)[1]; }).join(' ') + ' Which statement is true?',
      gt: 'Lập bảng bạn × con vật, gạch các ô bị loại theo từng gợi ý; hàng hoặc cột nào chỉ còn một ô thì ô đó đúng, rồi gạch tiếp. Kết quả: ' + giai + '. Vậy “' + dungC + '” đúng.'
    }, dungC, sai);
  });

  them(3, 'Xếp chỗ theo điều kiện', function (R) {
    var n = 5, ten = R.ten(n), HV = hoanViDs(n), lan = 0, vt, goi, i;
    // vt[b] = ghế (0..4, từ trái sang) của bạn b. Gợi ý: ['d', b, 0|4] đầu hàng, ['c', a, b] cạnh nhau, ['p', a, b] a ngồi ngay bên phải b,
    // ['t', a, b] a ngồi bên trái b (không nhất thiết sát), ['x', a, b] không cạnh nhau, ['g', a, b, k] giữa a và b có đúng k bạn
    function dung(v, g) {
      var a = v[g[1]], b = v[g[2]];
      if (g[0] === 'd') return a === g[2];
      if (g[0] === 'c') return Math.abs(a - b) === 1;
      if (g[0] === 'p') return a === b + 1;
      if (g[0] === 't') return a < b;
      if (g[0] === 'x') return Math.abs(a - b) > 1;
      return Math.abs(a - b) === g[3] + 1;
    }
    function con(ds) { return HV.filter(function (v) { return ds.every(function (g) { return dung(v, g); }); }); }
    while (lan++ < 300) {
      vt = R.chon(HV); var kho = [], a, b;
      for (a = 0; a < n; a++) {
        if (vt[a] === 0 || vt[a] === n - 1) kho.push(['d', a, vt[a]]);
        for (b = 0; b < n; b++) if (a !== b) {
          if (vt[a] === vt[b] + 1) kho.push(['p', a, b]);
          if (a < b && Math.abs(vt[a] - vt[b]) === 1) kho.push(['c', a, b]);
          if (R.cao && vt[a] < vt[b] && vt[b] - vt[a] > 1) kho.push(['t', a, b]);
          if (R.cao && a < b && Math.abs(vt[a] - vt[b]) > 1) { kho.push(['x', a, b]); kho.push(['g', a, b, Math.abs(vt[a] - vt[b]) - 1]); }
        }
      }
      kho = R.tron(kho); goi = [];
      for (i = 0; i < kho.length && con(goi).length > 1; i++) goi.push(kho[i]);
      for (i = goi.length - 1; i >= 0; i--) { var bot = goi.slice(0, i).concat(goi.slice(i + 1)); if (con(bot).length === 1) goi = bot; }
      if (con(goi).length === 1 && goi.length <= 6 && (!R.cao || goi.some(function (g) { return 'txg'.indexOf(g[0]) >= 0; }))) break;
    }
    function cau(g) {
      var a = ten[g[1]], b = ten[g[2]];
      if (g[0] === 'd') return [a + ' ngồi ở ghế ' + (g[2] === 0 ? 'đầu bên trái' : 'cuối bên phải') + '.', a + ' sits in the ' + (g[2] === 0 ? 'leftmost' : 'rightmost') + ' seat.'];
      if (g[0] === 'c') return [a + ' ngồi cạnh ' + b + '.', a + ' sits next to ' + b + '.'];
      if (g[0] === 'p') return [a + ' ngồi ngay bên phải ' + b + '.', a + ' sits directly to the right of ' + b + '.'];
      if (g[0] === 't') return [a + ' ngồi ở phía bên trái ' + b + ' (không nhất thiết sát nhau).', a + ' sits somewhere to the left of ' + b + '.'];
      if (g[0] === 'x') return [a + ' không ngồi cạnh ' + b + '.', a + ' does not sit next to ' + b + '.'];
      return ['Giữa ' + a + ' và ' + b + ' có đúng ' + g[3] + ' bạn.', 'There ' + (g[3] === 1 ? 'is exactly 1 child' : 'are exactly ' + g[3] + ' children') + ' between ' + a + ' and ' + b + '.'];
    }
    var ai = R.n(0, n - 1), thuTuGhe = day(0, n - 1).map(function (gh) { return ten[vt.indexOf(gh)]; });
    return {
      vi: 'Năm bạn ' + ten.join(', ') + ' ngồi trên một hàng 5 ghế, ghế được đánh số 1 đến 5 từ trái sang phải. Biết rằng: ' + goi.map(function (g) { return cau(g)[0]; }).join(' ') + ' ' + ten[ai] + ' ngồi ở ghế số mấy?',
      en: 'Five children ' + ten.join(', ') + ' sit on a row of 5 seats numbered 1 to 5 from left to right. ' + goi.map(function (g) { return cau(g)[1]; }).join(' ') + ' In which seat does ' + ten[ai] + ' sit?',
      gt: 'Bắt đầu từ gợi ý chắc chắn nhất (ghế đầu, ngồi ngay cạnh), thử các vị trí và loại những cách trái gợi ý. Chỉ còn một cách xếp từ trái sang phải: ' + thuTuGhe.join(', ') + '. Vậy ' + ten[ai] + ' ngồi ở ghế số ' + (vt[ai] + 1) + '.',
      opts: ['1', '2', '3', '4', '5'], dung: vt[ai]
    };
  });

  var HINH_GOI = [['tron', 'hình tròn', 'a circle'], ['vuong', 'hình vuông', 'a square'], ['tamgiac', 'hình tam giác', 'a triangle'], ['sao', 'ngôi sao', 'a star']];
  them(3, 'Chọn hình theo gợi ý', function (R) {
    var lan = 0, ds, dich, goi, i;
    // mỗi hình: [loại 0..3, tô màu 0/1, to 0/1, có chấm 0/1]
    function the(g, h) { return g[0] === 'l' ? (h[0] === g[1]) === g[2] : (h[g[0]] === 1) === g[1]; }
    while (lan++ < 300) {
      var tat = []; for (var a = 0; a < 4; a++) for (var b = 0; b < 2; b++) for (var c = 0; c < 2; c++) for (var d = 0; d < 2; d++) tat.push([a, b, c, d]);
      ds = R.tron(tat).slice(0, 5); dich = R.n(0, 4);
      var h0 = ds[dich], kho = [['l', h0[0], true], [1, h0[1] === 1], [2, h0[2] === 1], [3, h0[3] === 1]];
      ds.forEach(function (h) { if (h[0] !== h0[0]) kho.push(['l', h[0], false]); });
      kho = R.tron(kho); if (!R.cao) kho = kho.filter(function (g) { return g[0] !== 'l' || g[2]; }).concat(kho.filter(function (g) { return g[0] === 'l' && !g[2]; }));
      goi = [];
      function con(gs) { return ds.filter(function (h) { return gs.every(function (g) { return the(g, h); }); }).length; }
      for (i = 0; i < kho.length && con(goi) > 1; i++) goi.push(kho[i]);
      for (i = goi.length - 1; i >= 0; i--) { var bot = goi.slice(0, i).concat(goi.slice(i + 1)); if (con(bot) === 1) goi = bot; }
      if (con(goi) === 1 && goi.length >= (R.cao ? 3 : 2) && goi.length <= (R.cao ? 4 : 3) && (!R.cao || goi.some(function (g) { return g[0] === 'l' ? !g[2] : !g[1]; }))) break;
    }
    function cau(g) {
      if (g[0] === 'l') return g[2] ? ['Hình đó là ' + HINH_GOI[g[1]][1] + '.', 'It is ' + HINH_GOI[g[1]][2] + '.'] : ['Hình đó không phải ' + HINH_GOI[g[1]][1] + '.', 'It is not ' + HINH_GOI[g[1]][2] + '.'];
      if (g[0] === 1) return g[1] ? ['Hình đó được tô màu.', 'It is coloured.'] : ['Hình đó không tô màu.', 'It is not coloured.'];
      if (g[0] === 2) return g[1] ? ['Hình đó là hình to.', 'It is big.'] : ['Hình đó là hình nhỏ.', 'It is small.'];
      return g[1] ? ['Bên trong hình có một dấu chấm.', 'It has a dot inside.'] : ['Bên trong hình không có dấu chấm.', 'It has no dot inside.'];
    }
    var oh = ds.map(function (h) {
      var r = h[2] ? 22 : 13, than = veHinh(HINH_GOI[h[0]][0], 34, 32, r, h[1] ? '#748ffc' : '#ffffff') + (h[3] ? '<circle cx="34" cy="' + (h[0] === 2 ? 36 : 32) + '" r="3.500" fill="' + NET + '"/>' : '');
      return nho(68, 64, '<g data-hinh="' + HINH_GOI[h[0]][0] + '" data-to="' + h[1] + '" data-lon="' + h[2] + '" data-cham="' + h[3] + '">' + than + '</g>', HINH_GOI[h[0]][1] + (h[1] ? ' tô màu' : ' trắng') + (h[2] ? ', to' : ', nhỏ') + (h[3] ? ', có chấm' : ''));
    });
    return cauHinh({
      vi: 'Bạn Lan chọn một trong năm hình dưới đây. ' + goi.map(function (g) { return cau(g)[0]; }).join(' ') + ' Lan chọn hình nào?',
      en: 'Lan picks one of the five shapes below. ' + goi.map(function (g) { return cau(g)[1]; }).join(' ') + ' Which shape does Lan pick?',
      gt: 'Xét lần lượt từng gợi ý và loại các hình không thoả mãn: ' + goi.map(function (g) { return cau(g)[0].replace(/\.$/, ''); }).join('; ') + '. Chỉ còn hình (' + CHU[dich] + ').'
    }, oh, dich);
  });

  /* ---------- Hình phẳng: chia hình thành các mảnh giống nhau ---------- */
  var MANH = { L: [[0, 0], [1, 0], [2, 0], [2, 1]], T: [[0, 0], [0, 1], [0, 2], [1, 1]], S: [[0, 1], [0, 2], [1, 0], [1, 1]], P: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]], L5: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]], N5: [[0, 1], [1, 1], [2, 1], [2, 0], [3, 0]] };
  function chuan(o) { var r0 = Math.min.apply(null, o.map(function (p) { return p[0]; })), c0 = Math.min.apply(null, o.map(function (p) { return p[1]; })); return o.map(function (p) { return [p[0] - r0, p[1] - c0]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); }
  function khoa(o) { return chuan(o).map(function (p) { return p.join(','); }).join(';'); }
  function huong(m) { var kq = {}, o = m, k; for (var f = 0; f < 2; f++) { for (k = 0; k < 4; k++) { o = o.map(function (p) { return [p[1], -p[0]]; }); kq[khoa(o)] = chuan(o); } o = o.map(function (p) { return [p[0], -p[1]]; }); } return Object.keys(kq).map(function (x) { return kq[x]; }); }
  function lienThong(o) { var s = {}, q = [o[0]], d = {}; o.forEach(function (p) { s[p.join(',')] = 1; }); d[o[0].join(',')] = 1; while (q.length) { var p = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { var k = (p[0] + v[0]) + ',' + (p[1] + v[1]); if (s[k] && !d[k]) { d[k] = 1; q.push([p[0] + v[0], p[1] + v[1]]); } }); } return Object.keys(d).length === o.length; }
  function lat(vung, m) { // vùng có lát kín được bằng các mảnh m (xoay, lật) không
    var H = huong(m), con = {}; vung.forEach(function (p) { con[p.join(',')] = 1; });
    return (function thu() {
      var ks = Object.keys(con); if (!ks.length) return true;
      var dau = ks.map(function (k) { return k.split(',').map(Number); }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; })[0];
      return H.some(function (h) { var dr = dau[0] - h[0][0], dc = dau[1] - h[0][1], o = h.map(function (p) { return (p[0] + dr) + ',' + (p[1] + dc); }); if (!o.every(function (k) { return con[k]; })) return false; o.forEach(function (k) { delete con[k]; }); var ok = thu(); o.forEach(function (k) { con[k] = 1; }); return ok; });
    })();
  }
  function veO(o, s, mau, x0, y0) { return o.map(function (p) { return '<rect x="' + (x0 + p[1] * s) + '" y="' + (y0 + p[0] * s) + '" width="' + s + '" height="' + s + '" ' + net(mau, 1.600) + '/>'; }).join(''); }
  them(4, 'Chia hình thành các mảnh giống nhau', function (R) {
    var ten = R.cao ? R.chon(['L', 'T', 'S', 'P', 'L5', 'N5']) : R.chon(['L', 'T', 'S']), m = MANH[ten], k = R.cao && m.length === 4 ? 3 : 2, N = m.length * k, H = huong(m), lan = 0, dung_, i;
    while (lan++ < 500) {
      var o = R.chon(H).slice(), dat = o.map(function (p) { return p.join(','); });
      for (i = 1; i < k; i++) {
        var thu = 0, xong = false;
        while (!xong && thu++ < 60) {
          var h = R.chon(H), goc = R.chon(o), ke = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), neo = R.chon(h);
          var dr = goc[0] + ke[0] - neo[0], dc = goc[1] + ke[1] - neo[1], moi = h.map(function (p) { return [p[0] + dr, p[1] + dc]; });
          if (moi.every(function (p) { return dat.indexOf(p.join(',')) < 0; })) { o = o.concat(moi); dat = o.map(function (p) { return p.join(','); }); xong = true; }
        }
      }
      o = chuan(o);
      var cao_ = Math.max.apply(null, o.map(function (p) { return p[0]; })), rong = Math.max.apply(null, o.map(function (p) { return p[1]; }));
      if (o.length === N && cao_ < 5 && rong < 5 && cao_ + rong >= 3) { dung_ = o; break; }
    }
    var dsK = huong(dung_).map(khoa), opts = [dung_], dem = 0;
    while (opts.length < 5 && dem++ < 3000) {
      var v = [[0, 0]], ds_ = { '0,0': 1 };
      while (v.length < N) { var p = R.chon(v), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]], kq_ = q.join(','); if (!ds_[kq_]) { ds_[kq_] = 1; v.push(q); } }
      v = chuan(v);
      var cc = Math.max.apply(null, v.map(function (x) { return x[0]; })), rr = Math.max.apply(null, v.map(function (x) { return x[1]; }));
      if (cc > 4 || rr > 4 || cc + rr < 3) continue;
      var kv = huong(v).map(khoa);
      if (opts.some(function (x) { var kx = khoa(x); return kv.indexOf(kx) >= 0; })) continue;
      if (lat(v, m)) continue;
      opts.push(v);
    }
    opts = R.tron(opts); var dIdx = opts.indexOf(dung_);
    var oh = opts.map(function (x) { return nho(84, 84, veO(x, 15, '#ffd8a8', 5, 5), 'Hình gồm ' + N + ' ô vuông'); });
    var tenSo = k === 2 ? 'hai' : 'ba';
    return cauHinh({
      vi: 'Hình nào dưới đây có thể cắt theo các đường kẻ ô thành ' + tenSo + ' mảnh giống hệt mảnh mẫu ở trên (các mảnh được xoay hoặc lật)?',
      en: 'Which shape can be cut along the grid lines into ' + (k === 2 ? 'two' : 'three') + ' pieces exactly like the piece shown above (pieces may be turned over)?',
      hinh: svg(90, 90, veO(m, 18, '#74c0fc', 10, 10), 'Mảnh mẫu gồm ' + m.length + ' ô vuông'),
      gt: 'Mỗi mảnh có ' + m.length + ' ô nên hình cần có ' + N + ' ô – cả năm hình đều có ' + N + ' ô, phải thử cắt. Bắt đầu từ ô ở góc trên bên trái (ô này chỉ nằm được trong ít cách đặt mảnh), đặt mảnh rồi xem phần còn lại có đúng là ' + (k === 2 ? 'một mảnh nữa' : 'hai mảnh nữa') + ' không. Chỉ hình (' + CHU[dIdx] + ') cắt được; các hình khác luôn thừa ra những ô không ghép thành mảnh.'
    }, oh, dIdx);
  });

  them(4, 'Thanh chồng lên nhau', function (R) {
    var vi, en, gt, kq, sai, than = '', i, x;
    if (R.cao) {
      var n = R.n(3, 5), a = R.n(12, 30), c = R.n(2, Math.floor(a / 3)), L = n * a - (n - 1) * c, hoiA = R.n(0, 1);
      var tl = 280 / L; x = 10;
      for (i = 0; i < n; i++) { than += '<rect x="' + (10 + i * (a - c) * tl).toFixed(1) + '" y="' + (14 + (i % 2) * 14) + '" width="' + (a * tl).toFixed(1) + '" height="12" rx="3" ' + net(i % 2 ? '#ffc078' : '#74c0fc', 1.600) + '/>'; }
      than += '<path d="M10 52H290" stroke="' + NET + '" stroke-width="1.500"/><path d="M10 47V57M290 47V57" stroke="' + NET + '" stroke-width="1.500"/>' + chu(150, 70, hoiA ? L + ' cm' : '? cm', 13);
      if (hoiA) {
        kq = a;
        vi = 'Bạn Nam nối ' + n + ' thanh gỗ dài bằng nhau thành một thanh dài ' + L + ' cm; ở mỗi chỗ nối, hai thanh chồng lên nhau ' + c + ' cm. Mỗi thanh gỗ dài bao nhiêu xăng-ti-mét?';
        en = 'Nam joins ' + n + ' equal wooden sticks into one long stick ' + L + ' cm long; at each joint two sticks overlap by ' + c + ' cm. How long is each stick?';
        gt = 'Có ' + (n - 1) + ' chỗ nối, mỗi chỗ mất ' + c + ' cm. Tổng độ dài các thanh: ' + L + ' + ' + (n - 1) + ' × ' + c + ' = ' + n * a + ' cm, mỗi thanh dài ' + n * a + ' : ' + n + ' = ' + a + ' cm.';
        sai = [Math.round((L + n * c) / n), Math.floor(L / n), a + c, a - c];
      } else {
        kq = L;
        vi = 'Bạn Nam nối ' + n + ' thanh gỗ, mỗi thanh dài ' + a + ' cm, thành một thanh dài; ở mỗi chỗ nối, hai thanh chồng lên nhau ' + c + ' cm. Thanh dài nhận được dài bao nhiêu xăng-ti-mét?';
        en = 'Nam joins ' + n + ' wooden sticks, each ' + a + ' cm long, into one long stick; at each joint two sticks overlap by ' + c + ' cm. How long is the long stick?';
        gt = 'Có ' + n + ' thanh nhưng chỉ có ' + (n - 1) + ' chỗ nối. Độ dài: ' + n + ' × ' + a + ' − ' + (n - 1) + ' × ' + c + ' = ' + L + ' cm.';
        sai = [n * a - n * c, n * a, n * a - (n - 2) * c, L - c];
      }
    } else {
      var a2 = R.n(15, 60), b2 = R.n(15, 60), c2 = R.n(3, Math.min(a2, b2) - 5), L2 = a2 + b2 - c2, tl2 = 280 / L2;
      than = '<rect x="10" y="14" width="' + (a2 * tl2).toFixed(1) + '" height="12" rx="3" ' + net('#74c0fc', 1.600) + '/>' + chu(10 + a2 * tl2 / 2, 10, a2 + ' cm', 12) +
        '<rect x="' + (10 + (a2 - c2) * tl2).toFixed(1) + '" y="30" width="' + (b2 * tl2).toFixed(1) + '" height="12" rx="3" ' + net('#ffc078', 1.600) + '/>' + chu(10 + (a2 - c2 + b2 / 2) * tl2, 58, b2 + ' cm', 12) +
        '<path d="M10 66H290" stroke="' + NET + '" stroke-width="1.500"/><path d="M10 61V71M290 61V71" stroke="' + NET + '" stroke-width="1.500"/>' + chu(150, 84, L2 + ' cm', 13);
      kq = c2;
      vi = 'Hai thanh gỗ dài ' + a2 + ' cm và ' + b2 + ' cm được đặt nối nhau thành một hàng, phần đầu thanh này chồng lên phần đầu thanh kia. Cả hàng dài ' + L2 + ' cm. Phần hai thanh chồng lên nhau dài bao nhiêu xăng-ti-mét?';
      en = 'Two sticks, ' + a2 + ' cm and ' + b2 + ' cm long, are laid in a line with their ends overlapping. The whole line is ' + L2 + ' cm long. How long is the overlap?';
      gt = 'Nếu không chồng thì dài ' + a2 + ' + ' + b2 + ' = ' + (a2 + b2) + ' cm. Thực tế chỉ dài ' + L2 + ' cm, nên phần chồng dài ' + (a2 + b2) + ' − ' + L2 + ' = ' + c2 + ' cm.';
      sai = [L2 - a2, L2 - b2, Math.abs(a2 - b2), a2 + b2 - L2 + 2];
      return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(300, 90, than, 'Hai thanh gỗ chồng lên nhau một đoạn') }, kq, sai);
    }
    return cauSo(R, { vi: vi, en: en, gt: gt, hinh: svg(300, 76, than, 'Các thanh gỗ nối nhau, chồng lên nhau ở chỗ nối') }, kq, sai);
  });

  /* ---------- Đường đi: đi theo thang ---------- */
  them(7, 'Đi theo thang', function (R) {
    var n = 5, so = R.cao ? R.n(9, 12) : R.n(5, 7), muc = R.cao ? 12 : 8, bac = [], dung_ = {}, i, lan = 0;
    while (bac.length < so && lan++ < 500) {
      var c = R.n(0, n - 2), y = R.n(1, muc);
      if (dung_[c + ',' + y] || dung_[(c - 1) + ',' + y] || dung_[(c + 1) + ',' + y]) continue;
      dung_[c + ',' + y] = 1; bac.push([c, y]);
    }
    function di(k) { var cot = k; for (var yy = 1; yy <= muc; yy++) { if (dung_[cot + ',' + yy]) cot++; else if (dung_[(cot - 1) + ',' + yy]) cot--; } return cot; }
    var tu = R.n(0, n - 1), den = di(tu), ten = R.ten(n), s = 50, h = (muc + 1) * 16, than = '';
    for (i = 0; i < n; i++) than += '<path d="M' + (30 + i * s) + ' 34V' + (34 + h) + '" stroke="#1668e3" stroke-width="3"/>' + chu(30 + i * s, 24, ten[i], 13) + '<rect x="' + (18 + i * s) + '" y="' + (40 + h) + '" width="24" height="22" rx="4" ' + net('#fff3bf', 1.600) + '/>' + chu(30 + i * s, 57 + h, CHU[i], 14);
    bac.forEach(function (b) { than += '<path d="M' + (30 + b[0] * s) + ' ' + (34 + b[1] * 16) + 'H' + (30 + (b[0] + 1) * s) + '" stroke="#e8590c" stroke-width="3"/>'; });
    return {
      vi: 'Mỗi bạn đi từ tên mình theo đường thẳng đứng xuống dưới. Hễ gặp một thanh ngang thì phải rẽ theo thanh ngang sang đường bên cạnh rồi lại đi tiếp xuống dưới. Bạn ' + ten[tu] + ' đến hộp quà nào?',
      en: 'Each child walks down the line from their name. Whenever they meet a horizontal bar, they must follow it to the next line and then keep walking down. Which box does ' + ten[tu] + ' reach?',
      hinh: svg(n * s + 10, h + 70, than, 'Năm đường thẳng đứng có tên năm bạn ở trên, hộp quà A đến E ở dưới, các thanh ngang nối hai đường cạnh nhau'),
      gt: 'Lần theo đường của ' + ten[tu] + ' từ trên xuống, gặp thanh ngang nào thì sang đường bên cạnh. ' + ten[tu] + ' xuống tới đường thứ ' + (den + 1) + ', là hộp ' + CHU[den] + '.',
      opts: ['A', 'B', 'C', 'D', 'E'], dung: den
    };
  });

  /* ---------- Toán có lời văn: chuyển động, tính ngược ---------- */
  them(1, 'Gặp nhau và leo giếng', function (R) {
    var vi, en, gt, kq, sai;
    if (R.cao) {
      var a = R.n(3, 7), b = R.n(1, a - 1), d = R.n(3, 9), h = a + (d - 1) * (a - b) - R.n(0, a - b - 1);
      if (h <= a) h = a + (a - b);
      kq = Math.ceil((h - a) / (a - b)) + 1;
      vi = 'Một chú ốc sên ở đáy giếng sâu ' + h + ' m. Ban ngày ốc leo lên được ' + a + ' m, ban đêm lại tụt xuống ' + b + ' m. Đến ngày thứ mấy thì ốc sên leo tới miệng giếng?';
      en = 'A snail is at the bottom of a well ' + h + ' m deep. Each day it climbs up ' + a + ' m, and each night it slips back ' + b + ' m. On which day does it reach the top?';
      gt = 'Mỗi ngày đêm ốc lên được ' + a + ' − ' + b + ' = ' + (a - b) + ' m, nhưng ngày cuối ốc leo ' + a + ' m là tới miệng giếng, không tụt nữa. Trước ngày cuối ốc cần lên được ít nhất ' + h + ' − ' + a + ' = ' + (h - a) + ' m, mất ' + (kq - 1) + ' ngày đêm. Vậy ốc tới miệng giếng vào ngày thứ ' + kq + '.';
      sai = [Math.ceil(h / (a - b)), Math.floor(h / (a - b)), kq + 1, kq - 1];
    } else {
      var v1 = R.n(3, 9) * 10, v2 = R.n(3, 9) * 10, t = R.n(3, 12), D = (v1 + v2) * t, ten = R.ten(2);
      kq = t;
      vi = 'Nhà ' + ten[0] + ' và nhà ' + ten[1] + ' cách nhau ' + D + ' m. Hai bạn cùng lúc rời nhà đi về phía nhau: ' + ten[0] + ' mỗi phút đi ' + v1 + ' m, ' + ten[1] + ' mỗi phút đi ' + v2 + ' m. Sau bao nhiêu phút thì hai bạn gặp nhau?';
      en = ten[0] + "'s house and " + ten[1] + "'s house are " + D + ' m apart. They leave home at the same time and walk towards each other: ' + ten[0] + ' walks ' + v1 + ' m each minute and ' + ten[1] + ' walks ' + v2 + ' m each minute. After how many minutes do they meet?';
      gt = 'Mỗi phút hai bạn lại gần nhau thêm ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' m. Hai bạn gặp nhau sau ' + D + ' : ' + (v1 + v2) + ' = ' + t + ' phút.';
      sai = [D / v1 === Math.floor(D / v1) ? D / v1 : t * 2, v1 !== v2 ? Math.round(D / Math.abs(v1 - v2)) : t + 3, t * 2, Math.round(D / Math.max(v1, v2))];
    }
    return cauSo(R, { vi: vi, en: en, gt: gt }, kq, sai);
  });

  them(1, 'Tính ngược từ cuối', function (R) {
    var buoc = R.cao ? R.n(3, 4) : 2, lan = 0, dau, ds, x, i;
    // phép: ['nua'] cho đi một nửa, ['bot', k], ['them', k], ['doi'] gấp đôi
    while (lan++ < 300) {
      dau = R.n(6, 40); x = dau; ds = []; var ok = true;
      for (i = 0; i < buoc; i++) {
        var p = R.chon((R.cao ? ['nua', 'bot', 'them', 'doi'] : ['nua', 'bot', 'them']).filter(function (t) { return !ds.length || ds[ds.length - 1][0] !== t; }));
        if (p === 'nua') { if (x % 2) { ok = false; break; } x = x / 2; ds.push(['nua']); }
        else if (p === 'bot') { var k = R.n(2, 9); if (x - k < 2) { ok = false; break; } x -= k; ds.push(['bot', k]); }
        else if (p === 'them') { var k2 = R.n(2, 9); x += k2; ds.push(['them', k2]); }
        else { x *= 2; ds.push(['doi']); }
      }
      if (ok && ds.some(function (d) { return d[0] === 'nua' || d[0] === 'doi'; }) && ds.some(function (d) { return d[0] === 'bot' || d[0] === 'them'; }) && x >= 2) break;
    }
    var ten = R.ten(1)[0];
    var lv = ds.map(function (d) { return d[0] === 'nua' ? 'cho em một nửa số kẹo đang có' : d[0] === 'bot' ? 'ăn ' + d[1] + ' cái' : d[0] === 'them' ? 'được mẹ cho thêm ' + d[1] + ' cái' : 'được bà cho thêm đúng bằng số kẹo đang có'; });
    var le = ds.map(function (d) { return d[0] === 'nua' ? 'gives half of the sweets to a sister' : d[0] === 'bot' ? 'eats ' + d[1] : d[0] === 'them' ? 'gets ' + d[1] + ' more from Mum' : 'gets from Grandma as many sweets as already there'; });
    var nguoc = [], y = x;
    for (i = ds.length - 1; i >= 0; i--) {
      var d = ds[i], truoc = d[0] === 'nua' ? y * 2 : d[0] === 'bot' ? y + d[1] : d[0] === 'them' ? y - d[1] : y / 2;
      nguoc.push(d[0] === 'nua' ? y + ' × 2 = ' + truoc : d[0] === 'bot' ? y + ' + ' + d[1] + ' = ' + truoc : d[0] === 'them' ? y + ' − ' + d[1] + ' = ' + truoc : y + ' : 2 = ' + truoc);
      y = truoc;
    }
    var xuoi = x; ds.forEach(function () { }); // x là số còn lại
    var sai = [], z = x; for (i = 0; i < ds.length; i++) { var dd = ds[i]; z = dd[0] === 'nua' ? z * 2 : dd[0] === 'bot' ? z + dd[1] : dd[0] === 'them' ? z - dd[1] : z / 2; } // tính ngược sai thứ tự
    sai.push(z === Math.floor(z) ? z : dau + 2);
    z = x; for (i = ds.length - 1; i >= 0; i--) { var e = ds[i]; z = e[0] === 'nua' ? z / 2 : e[0] === 'bot' ? z - e[1] : e[0] === 'them' ? z + e[1] : z * 2; } // làm xuôi thay vì ngược
    sai.push(z === Math.floor(z) && z > 0 ? z : dau - 2);
    sai.push(dau + 1, dau - 1);
    return cauSo(R, {
      vi: ten + ' có một số cái kẹo. ' + ten + ' lần lượt ' + lv.join(', rồi ') + '. Cuối cùng ' + ten + ' còn ' + xuoi + ' cái kẹo. Lúc đầu ' + ten + ' có bao nhiêu cái kẹo?',
      en: ten + ' has some sweets. In turn, ' + ten + ' ' + le.join(', then ') + '. In the end ' + ten + ' has ' + xuoi + ' sweets. How many sweets did ' + ten + ' have at the start?',
      gt: 'Tính ngược từ cuối, làm phép ngược lại theo thứ tự ngược: ' + nguoc.join('; ') + '. Lúc đầu có ' + dau + ' cái kẹo.'
    }, dau, sai);
  });

  /* ---------- Hình khối: hình khai triển của hình lập phương ---------- */
  function gapLP(o) { // o: các ô [hàng, cột]; trả về pháp tuyến từng ô hoặc null nếu không gấp được thành hình lập phương
    var vt = {}, ket = {}, q = [0];
    o.forEach(function (p, i) { vt[p.join(',')] = i; });
    ket[0] = { n: [0, 0, 1], u: [0, 1, 0], r: [1, 0, 0] };
    function am(v) { return [-v[0], -v[1], -v[2]]; }
    while (q.length) {
      var i = q.shift(), p = o[i], f = ket[i];
      [[0, 1, 'r'], [0, -1, 'l'], [-1, 0, 'u'], [1, 0, 'd']].forEach(function (d) {
        var j = vt[(p[0] + d[0]) + ',' + (p[1] + d[1])]; if (j === undefined || ket[j]) return;
        var g = d[2] === 'r' ? { n: f.r, u: f.u, r: am(f.n) } : d[2] === 'l' ? { n: am(f.r), u: f.u, r: f.n } : d[2] === 'u' ? { n: f.u, u: am(f.n), r: f.r } : { n: am(f.u), u: f.n, r: f.r };
        ket[j] = g; q.push(j);
      });
    }
    var ns = o.map(function (x, i) { return ket[i] ? ket[i].n.join(',') : 'x'; });
    var kh = {}; ns.forEach(function (x) { kh[x] = 1; });
    return Object.keys(kh).length === 6 && !kh.x ? ns : null;
  }
  function luc(R) { var v = [[0, 0]], ds = { '0,0': 1 }; while (v.length < 6) { var p = R.chon(v), d = R.chon([[1, 0], [-1, 0], [0, 1], [0, -1]]), q = [p[0] + d[0], p[1] + d[1]], k = q.join(','); if (!ds[k]) { ds[k] = 1; v.push(q); } } return chuan(v); }
  them(6, 'Hình khai triển của hình lập phương', function (R) {
    var s = 14, lan = 0, i;
    function nhoHinh(o, s_, nhan, chuO) { return nho(4 * s_ + 10, 4 * s_ + 10, o.map(function (p, k) { return '<rect x="' + (5 + p[1] * s_) + '" y="' + (5 + p[0] * s_) + '" width="' + s_ + '" height="' + s_ + '" ' + net('#b2f2bb', 1.600) + '/>' + (chuO ? chu(5 + p[1] * s_ + s_ / 2, 5 + p[0] * s_ + s_ / 2 + 5, chuO[k], 13) : ''); }).join(''), nhan); }
    function vua(o) { return Math.max.apply(null, o.map(function (p) { return p[0]; })) < 4 && Math.max.apply(null, o.map(function (p) { return p[1]; })) < 4; }
    if (!R.cao) {
      var tot = null; while (lan++ < 2000) { var v = luc(R); if (vua(v) && gapLP(v)) { tot = v; break; } }
      var opts = [tot], kh = [huong(tot).map(khoa)];
      lan = 0;
      while (opts.length < 5 && lan++ < 5000) {
        var w = luc(R); if (!vua(w) || gapLP(w)) continue;
        var kw = khoa(w); if (kh.some(function (a) { return a.indexOf(kw) >= 0; })) continue;
        opts.push(w); kh.push(huong(w).map(khoa));
      }
      opts = R.tron(opts); var dI = opts.indexOf(tot);
      return cauHinh({
        vi: 'Hình nào dưới đây gấp theo các cạnh ô vuông được thành một hình lập phương?',
        en: 'Which of these shapes can be folded along the lines into a cube?',
        gt: 'Một hình gấp được thành hình lập phương phải có đủ 6 mặt không chồng lên nhau: không có 4 ô xếp thành hình vuông 2 × 2, không có quá 4 ô trên một hàng, và khi gấp thử, mỗi ô thành một mặt khác nhau. Gấp thử từng hình: các hình khác đều có hai ô chồng lên cùng một mặt (để hở một mặt). Chỉ hình (' + CHU[dI] + ') gấp được.'
      }, opts.map(function (o) { return nhoHinh(o, s, 'Hình gồm 6 ô vuông'); }), dI);
    }
    var net_ = null; while (lan++ < 2000) { var v2 = luc(R); if (vua(v2) && gapLP(v2)) { net_ = v2; break; } }
    var ns = gapLP(net_), sao = R.n(0, 5), nguoc = ns.map(function (x) { return x.split(',').map(function (t) { return -t; }).join(','); }), doi = ns.indexOf(nguoc[sao]);
    var nhan = [], c = 0, chuTron = R.tron(CHU.split('')); for (i = 0; i < 6; i++) nhan.push(i === sao ? '★' : chuTron[c++]);
    var than = net_.map(function (p, k) { return '<rect x="' + (10 + p[1] * 34) + '" y="' + (10 + p[0] * 34) + '" width="34" height="34" ' + net(k === sao ? '#ffe066' : '#d3f9d8', 2) + '/>' + chu(27 + p[1] * 34, 33 + p[0] * 34, nhan[k], 17); }).join('');
    var dap = nhan[doi];
    return {
      vi: 'Gấp hình bên thành một hình lập phương. Mặt nào nằm đối diện với mặt có ngôi sao?',
      en: 'The net is folded into a cube. Which face is opposite the face with the star?',
      hinh: svg(4 * 34 + 20, 4 * 34 + 20, than, 'Hình khai triển 6 ô của hình lập phương, một ô có ngôi sao, năm ô ghi A đến E'),
      gt: 'Hai mặt đối diện không bao giờ có chung cạnh. Gấp thử: các mặt kề ô ngôi sao dựng lên thành bốn mặt bên, mặt còn lại úp xuống đối diện. Mặt đối diện với ngôi sao là mặt ' + dap + '.',
      opts: ['A', 'B', 'C', 'D', 'E'], dung: CHU.indexOf(dap)
    };
  });

  /* ---------- 8 chủ đề lớp 3–4, dựng từ phân tích 384 câu đề Ecolier 2011–2026 (tools/ikmc/phan-tich-de-3-4.md) ----------
     Tỉ lệ câu trong 16 đề: Số và phép tính 18,2% · Toán có lời văn 17,7% · Suy luận lô-gic 16,7% · Hình phẳng và đo lường 13,5% ·
     Biến đổi hình và quan sát 12,8% · Đường đi, thời gian và lịch 8,1% · Quy luật và đếm 6,8% · Hình khối không gian 6,2%.
     Bỏ 2 dạng lớp 1–2 không còn gặp ở cấp độ 2: Chiếc tất lẻ đôi; Hai loại con vật (thay bằng Giả thiết tạm). */
  var CHIA = [
    [{ ma: 'so', vi: 'Số và phép tính', en: 'Numbers & Operations', mau: '#1668e3', mau2: '#60a5fa' },
      ['So sánh kết quả phép tính', 'Tìm số bị che', 'Mê cung phép tính', 'Quả thay cho số', 'Tháp số', 'Bia phi tiêu', 'Quân đô-mi-nô', 'Cỗ máy số',
        'Xếp chữ số để tổng lớn nhất', 'Đếm chữ số khi viết dãy số', 'Phép cộng bị che chữ số', 'Số thoả mãn điều kiện chia hết', 'Điền số cho tổng bằng nhau']],
    [{ ma: 'lv', vi: 'Toán có lời văn', en: 'Word Problems', mau: '#0d9488', mau2: '#2dd4bf' },
      ['Mua hàng và tiền thối', 'Cân đồng hồ', 'Cân thăng bằng', 'Bài toán về tuổi', 'Giả thiết tạm', 'Tìm giá qua hiệu số', 'Tổng và hiệu', 'Tổng và tỉ số',
        'Xếp vào hộp ít nhất', 'Hai nhóm chồng nhau', 'Gặp nhau và leo giếng', 'Tính ngược từ cuối', 'Đổi đồ vật']],
    [{ ma: 'lg', vi: 'Suy luận lô-gic', en: 'Logical Reasoning', mau: '#c2255c', mau2: '#f06595' },
      ['Ai cao hơn ai', 'Vị trí trong hàng', 'Thứ tự trong cuộc đua', 'Đổi chỗ đồ chơi', 'Bảng mã', 'Chọn kệ theo điều kiện', 'Ghép theo sở thích', 'Ai nói dối',
        'Bảng không lặp con vật', 'Điền số không kề nhau', 'Số trong các hình', 'Chọn hình theo gợi ý', 'Ai nuôi con gì', 'Xếp chỗ theo điều kiện']],
    [{ ma: 'hp', vi: 'Hình phẳng và đo lường', en: 'Plane Shapes & Measurement', mau: '#e67700', mau2: '#ffc078' },
      ['Đếm hình vuông', 'Đường viền của hình', 'Chu vi và diện tích', 'So sánh diện tích', 'Đếm ô viền khung', 'Đo độ dài', 'Khoảng cách trên đường thẳng',
        'Thanh chồng lên nhau', 'Que diêm xếp hình', 'Mảnh ghép còn thiếu', 'Ghép hai mảnh', 'Chia hình thành các mảnh giống nhau']],
    [{ ma: 'bd', vi: 'Biến đổi hình và quan sát', en: 'Transformations & Observation', mau: '#d9480f', mau2: '#ff8787' },
      ['Xoay và lật hình', 'Tô màu cho đối xứng', 'Gấp giấy đục lỗ', 'Chồng hai tấm kính', 'Thẻ xếp chồng']],
    [{ ma: 'td', vi: 'Đường đi, thời gian và lịch', en: 'Paths, Time & Calendar', mau: '#2b8a3e', mau2: '#69db7c' },
      ['Di chuyển trên lưới', 'Đi theo thang', 'Con đường ngắn nhất', 'Xem đồng hồ', 'Tính khoảng thời gian', 'Hành trình theo giờ', 'Xem lịch', 'Thứ của ngày sau n ngày']],
    [{ ma: 'qd', vi: 'Quy luật và đếm', en: 'Patterns & Counting', mau: '#7c3aed', mau2: '#a78bfa' },
      ['Chuỗi quả lặp lại', 'Đoàn tàu số', 'Dãy số cách đều', 'Vị trí thứ n trong chu kỳ', 'Hình thứ n', 'Hàng rào, cọc và kẹp',
        'Lập số từ các thẻ', 'Chọn bộ trang phục', 'Đếm cách chọn và sắp xếp', 'Đếm đường đi', 'Đếm theo điều kiện', 'Chắc chắn lấy được']],
    [{ ma: 'kg', vi: 'Hình khối không gian', en: 'Solids & Space', mau: '#5f3dc4', mau2: '#9775fa' },
      ['Đếm khối lập phương', 'Nhìn từ trên xuống', 'Sơn mặt khối', 'Xúc xắc: mặt đối diện', 'Hình khai triển của hình lập phương', 'Khối lập phương lớn']]
  ];
  var CD = CHIA.map(function (x) { var c = x[0]; c.mo = x[1].join(', '); return c; });
  var DANG = CHIA.map(function (x) { return x[1].map(function (t) { if (!KHO[t]) throw new Error('Thiếu dạng ' + t); return KHO[t]; }); });
  /* Đề thi thử 24 câu: số câu từng chủ đề ở mỗi phần, làm tròn từ tỉ lệ trong 16 đề (cột: thứ tự chủ đề như CHIA). */
  var MA_TRAN = [
    [1, 1, 1, 1, 2, 1, 1, 0],   // Phần A (câu 1–8)
    [1, 2, 1, 1, 1, 1, 0, 1],   // Phần B (câu 9–16)
    [2, 1, 2, 1, 0, 0, 1, 1]    // Phần C (câu 17–24)
  ];

  var DE_MAU = [260301, 260302, 260303, 260304, 260305, 260306, 260307, 260308, 260309, 260310];
  var LOP34 = { ma: '3-4', ten: '3–4', mon: 'ikmc-3', kho: 'ikmc3', tep: 'ikmc34', duong: '/ikmc-3-4', cap: 'Cấp độ 2 (Ecolier)', capNho: 'cấp độ 2', capTieuDe: 'Cấp độ 2 – Lớp 3 và Lớp 4' };
  var API = B.lamAPI({ CD: CD, DANG: DANG, SO_CAU: 24, PHUT: 60, DIEM_GOC: 24, DIEM_MAX: 120, MA_TRAN: MA_TRAN, DE_MAU: DE_MAU, LOP: LOP34 });
  API._noi = U; API.lamAPI = B.lamAPI;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) root.IKMC = API;
})(typeof window !== 'undefined' ? window : null);
