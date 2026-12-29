/* =====================================================================
   TIỆN ÍCH – ĐẶT TÍNH RỒI TÍNH: phần tính toán và lời giải từng bước (25/12/2026)
   Cần tien-ich-so.js (TISO). Không đụng tới giao diện, chạy được trong Node để kiểm thử.
   TIDT.giai(a, phep, b, o) → lời giải
     a, b: chuỗi người gõ ("248", "45,8"); phep: '+', '-', '*', ':'
     o.tru: 'moi' (trừ số nhớ ở số bị trừ, như sách Kết nối tri thức) | 'cu' (thêm số nhớ vào số trừ)
     o.dayDu: true/false – phép chia có viết dòng nhân – trừ hay nhẩm trừ (mặc định: số chia một chữ số thì viết đủ)
     o.soLe: số chữ số thập phân lấy ở thương (0 = chia có dư; mặc định 0 với hai số tự nhiên, còn lại là 2)
   Kết quả: { loi } hoặc
     { phep, kq (chuỗi hiển thị), du, kieu: 'doc' | 'chia', cot, hang: [..], buoc: [{ loi, sang }], thu (lời thử lại), … }
     hang[i] = { loai: 'nho' | 'so' | 'gach', dau, o: { cột: { ch, b, m, ph } } }
       cột 0 là cột ngoài cùng bên phải; b là bước ô đó hiện ra (0: có sẵn); m: 'mo' (chữ số 0 không cần viết), 'them' (chữ số 0 viết thêm);
       ph: có dấu phẩy ngay bên phải ô (phB: bước dấu phẩy hiện ra)
   TIDT.taoCau(cap, thu, ngau) → { a, b, phep, o } đề luyện tập theo 5 cấp
   ===================================================================== */
(function (goc) {
  'use strict';
  var S = goc.TISO || (typeof require !== 'undefined' ? require('./tien-ich-so.js') : null);
  var T = {};
  var DAU = { '+': '+', '-': '−', '*': '×', ':': ':' };
  var THU = ['nhất', 'hai', 'ba', 'tư', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai'];
  T.DAU = DAU;

  function cs(s, i) { return +s.charAt(i); }                 /* chữ số thứ i tính từ trái */
  function csP(s, i) { return i < s.length ? +s.charAt(s.length - 1 - i) : null; }   /* chữ số thứ i tính từ phải, hết thì null */
  function V(x) { return S.viet(x); }
  function tach(x) { return x.ng + x.le; }                   /* bỏ dấu phẩy */
  function hienSo(x) { return S.nhom(x.ng) + (x.le ? ',' + x.le : ''); }
  function soTP(x) { return S.tp(x.ng + x.le, x.le.length, false); }

  /* xếp chữ số của một số thập phân vào các cột theo hàng: k = số chữ số thập phân nhiều nhất của phép tính */
  function xep(x, k, o) {
    var le = x.le, ng = x.ng, i;
    for (i = 0; i < le.length; i++) o[k - 1 - i] = { ch: le.charAt(i), b: 0 };
    for (i = 0; i < ng.length; i++) o[k + ng.length - 1 - i] = { ch: ng.charAt(i), b: 0 };
    if (le) o[k].ph = true;   /* số tự nhiên đứng trong phép tính có số thập phân thì không viết dấu phẩy */
    return o;
  }
  function rongCot(ds) { var m = 0; ds.forEach(function (o) { for (var c in o) if (+c > m) m = +c; }); return m + 1; }

  /* ================= CỘNG ================= */
  function cong(A, B) {
    var k = Math.max(A.le.length, B.le.length), hA = xep(A, k, {}), hB = xep(B, k, {}), hN = {}, hK = {}, buoc = [];
    var n = rongCot([hA, hB]), nho = 0, i;
    for (i = 0; i < n; i++) {
      var x = hA[i] ? +hA[i].ch : null, y = hB[i] ? +hB[i].ch : null, t = (x || 0) + (y || 0) + nho, cuoi = i === n - 1, loi, b = buoc.length + 1, sang = [];
      if (x !== null) sang.push([1, i]); if (y !== null) sang.push([2, i]);
      if (x !== null && y !== null) loi = x + ' cộng ' + y + ' bằng ' + (x + y) + (nho ? ', thêm ' + nho + ' bằng ' + t : '');
      else { var z = x !== null ? x : y; loi = nho ? z + ' thêm ' + nho + ' bằng ' + t : 'Hạ ' + z; }
      if (nho) sang.push([0, i]);
      if (!cuoi && t > 9) { loi += ', viết ' + (t % 10) + ' nhớ 1.'; hK[i] = { ch: String(t % 10), b: b }; hN[i + 1] = { ch: '1', b: b }; nho = 1; }
      else {
        loi += ', viết ' + t + '.'; hK[i] = { ch: String(t % 10), b: b };
        if (t > 9) hK[i + 1] = { ch: String(Math.floor(t / 10)), b: b };
        nho = 0;
      }
      sang.push([4, i]);
      buoc.push({ loi: loi, sang: sang });
    }
    if (k) { hK[k].ph = true; hK[k].phB = buoc.length + 1; buoc.push({ loi: 'Viết dấu phẩy ở tổng thẳng cột với dấu phẩy của các số hạng.', sang: [[4, k]] }); }
    var kq = S.tpCong(soTP(A), soTP(B));
    return { kieu: 'doc', hang: [{ loai: 'nho', o: hN }, { loai: 'so', o: hA }, { loai: 'so', dau: '+', o: hB }, { loai: 'gach' }, { loai: 'so', o: hK }], buoc: buoc, so: kq, kq: V(kq),
      thu: 'Thử lại: ' + V(kq) + ' − ' + hienSo(B) + ' = ' + V(S.tpTru(kq, soTP(B))) + '.' };
  }

  /* ================= TRỪ ================= */
  function truP(A, B, kieu) {
    var k = Math.max(A.le.length, B.le.length), them = k - A.le.length;
    var A2 = { ng: A.ng, le: A.le + S.lap('0', them) }, hA = xep(A2, k, {}), hB = xep(B, k, {}), hN = {}, hK = {}, buoc = [], i;
    for (i = 0; i < them; i++) hA[i].m = 'them';
    if (them) buoc.push({ loi: (A.le ? 'Số bị trừ có ít chữ số ở phần thập phân hơn số trừ: viết thêm ' + (them === 1 ? 'chữ số 0' : them + ' chữ số 0') + ' vào bên phải phần thập phân của số bị trừ'
      : 'Số bị trừ là số tự nhiên, số trừ là số thập phân: viết thêm dấu phẩy và ' + (them === 1 ? 'chữ số 0' : them + ' chữ số 0') + ' vào bên phải số bị trừ') + ', rồi trừ như trừ các số tự nhiên.', sang: [] });
    if (them) for (i = 0; i < them; i++) { hA[i].b = 1; buoc[0].sang.push([1, i]); }
    var n = rongCot([hA]), nho = 0, kq = [], cu = kieu === 'cu', iA = cu ? 0 : 1, iN = cu ? 1 : 0;   /* thứ tự hàng: kiểu mới [nhớ, A, B, gạch, hiệu]; kiểu cũ [A, nhớ, B, gạch, hiệu] */
    if (them) buoc[0].sang = buoc[0].sang.map(function (x) { return [iA, x[1]]; });
    for (i = 0; i < n; i++) {
      var x = +hA[i].ch, y = hB[i] ? +hB[i].ch : null, b = buoc.length + 1, loi = '', sang = [[iA, i]], c, nhoRa = 0;
      if (y !== null) sang.push([2, i]);
      if (nho) sang.push([iN, i]);
      if (kieu === 'cu') {
        var y2 = (y || 0) + nho;
        if (nho && y !== null) loi = y + ' thêm 1 bằng ' + y2 + '; ';
        if (y === null && !nho) { c = x; loi = 'Hạ ' + x + ', viết ' + x + '.'; }
        else if (x >= y2) { c = x - y2; loi += x + ' trừ ' + y2 + ' bằng ' + c + ', viết ' + c + '.'; }
        else { c = x + 10 - y2; nhoRa = 1; loi += x + ' không trừ được ' + y2 + ', lấy ' + (x + 10) + ' trừ ' + y2 + ' bằng ' + c + ', viết ' + c + ' nhớ 1.'; }
      } else {
        var x2 = x;
        if (nho) {
          if (x >= 1) { x2 = x - 1; loi = x + ' trừ 1 bằng ' + x2; }
          else { x2 = 9; nhoRa = 1; loi = '0 không trừ được 1, lấy 10 trừ 1 bằng 9'; }
        }
        if (y === null) {
          c = x2;
          loi = nho ? loi + ', viết ' + c + (nhoRa ? ' nhớ 1.' : '.') : 'Hạ ' + x + ', viết ' + x + '.';
        } else {
          if (nho) loi += '; ';
          if (x2 >= y) { c = x2 - y; loi += x2 + ' trừ ' + y + ' bằng ' + c + ', viết ' + c + (nhoRa ? ' nhớ 1.' : '.'); }
          else { c = x2 + 10 - y; nhoRa = 1; loi += x2 + ' không trừ được ' + y + ', lấy ' + (x2 + 10) + ' trừ ' + y + ' bằng ' + c + ', viết ' + c + ' nhớ 1.'; }
        }
      }
      kq[i] = c; hK[i] = { ch: String(c), b: b };
      if (nhoRa) hN[i + 1] = { ch: '1', b: b };
      nho = nhoRa; sang.push([4, i]);
      buoc.push({ loi: loi, sang: sang });
    }
    /* chữ số 0 ở bên trái cùng của hiệu không cần viết (trừ chữ số hàng đơn vị) */
    for (i = n - 1; i > k; i--) {
      if (kq[i] !== 0) break;
      hK[i].m = 'mo';
      buoc[hK[i].b - 1].loi = buoc[hK[i].b - 1].loi.replace(/, viết 0\.$/, ' (chữ số 0 ở bên trái cùng không cần viết).');
    }
    if (k) { hK[k].ph = true; hK[k].phB = buoc.length + 1; buoc.push({ loi: 'Viết dấu phẩy ở hiệu thẳng cột với dấu phẩy của số bị trừ và số trừ.', sang: [[4, k]] }); }
    var so = S.tpTru(soTP(A), soTP(B));
    var hNho = { loai: 'nho', o: hN }, hSoA = { loai: 'so', o: hA };
    return { kieu: 'doc', hang: (cu ? [hSoA, hNho] : [hNho, hSoA]).concat([{ loai: 'so', dau: '−', o: hB }, { loai: 'gach' }, { loai: 'so', o: hK }]), buoc: buoc, so: so, kq: V(so),
      thu: 'Thử lại: ' + V(so) + ' + ' + hienSo(B) + ' = ' + V(S.tpCong(so, soTP(B))) + '.' };
  }

  /* ================= NHÂN ================= */
  function nhanP(A, B) {
    var doi = false, t;
    if (S.bo0(tach(B)).length > S.bo0(tach(A)).length) { t = A; A = B; B = t; doi = true; }
    var a = S.bo0(tach(A)), b = S.bo0(tach(B)), kA = A.le.length, kB = B.le.length, k = kA + kB;
    var hA = {}, hB = {}, buoc = [], hang = [], i, j;
    /* thừa số viết thẳng cột bên phải, dấu phẩy đặt đúng chỗ của từng số */
    var sa = tach(A), sb = tach(B);
    if (kA === 0) sa = S.bo0(sa); if (kB === 0) sb = S.bo0(sb);
    for (i = 0; i < sa.length; i++) hA[i] = { ch: sa.charAt(sa.length - 1 - i), b: 0 };
    for (i = 0; i < sb.length; i++) hB[i] = { ch: sb.charAt(sb.length - 1 - i), b: 0 };
    if (kA) hA[kA].ph = true; if (kB) hB[kB].ph = true;
    if (doi) buoc.push({ loi: 'Đổi chỗ hai thừa số để số có nhiều chữ số hơn nằm ở trên (tích không đổi).', sang: [] });
    if (k) buoc.push({ loi: 'Nhân như nhân các số tự nhiên: ' + S.nhom(a) + ' × ' + S.nhom(b) + ', chưa để ý đến dấu phẩy.', sang: [] });
    var rieng = [], dong0 = 3;   /* hàng 0: nhớ, 1: A, 2: B, 3: gạch, 4…: các tích riêng */
    hang.push({ loai: 'nho', o: {} }, { loai: 'so', o: hA }, { loai: 'so', dau: '×', o: hB }, { loai: 'gach' });
    var motDong = b.length === 1;
    for (j = 0; j < b.length; j++) {
      var y = csP(b, j), o = {}, nho = 0, lui = j;
      if (y === 0 && !motDong) {
        buoc.push({ loi: 'Chữ số ' + (kB ? 'thứ ' + THU[j] + ' (tính từ phải sang)' : 'hàng ' + S.TEN_HANG[j]) + ' của thừa số thứ hai là 0 nên tích riêng này gồm toàn chữ số 0, không cần viết. Tích riêng sau viết lùi sang trái thêm một cột.', sang: [[2, j]] });
        rieng.push(null); continue;
      }
      var hangSo = hang.length;
      if (!motDong) buoc.push({ loi: (rieng.filter(function (r) { return r; }).length === 0 ? 'Tích riêng thứ nhất' : 'Tích riêng tiếp theo') + ': nhân ' + y + ' với ' + S.nhom(a) + (lui ? ', viết lùi sang trái ' + (lui === 1 ? 'một' : S.CHU[lui]) + ' cột so với tích riêng thứ nhất' : '') + '.', sang: [[2, j]] });
      var tich = S.nhan(a, String(y));
      for (i = 0; i < a.length; i++) {
        var x = csP(a, i), p = x * y, tt = p + nho, cuoi = i === a.length - 1, bb = buoc.length + 1, loi = y + ' nhân ' + x + ' bằng ' + p + (nho ? ', thêm ' + nho + ' bằng ' + tt : ''), sang = [[2, j], [1, i]];
        if (!cuoi && tt > 9) { loi += ', viết ' + (tt % 10) + ' nhớ ' + Math.floor(tt / 10) + '.'; o[i + lui] = { ch: String(tt % 10), b: bb }; nho = Math.floor(tt / 10); }
        else { loi += ', viết ' + tt + '.'; o[i + lui] = { ch: String(tt % 10), b: bb }; if (tt > 9) o[i + lui + 1] = { ch: String(Math.floor(tt / 10)), b: bb }; nho = 0; }
        sang.push([hangSo, i + lui]);
        buoc.push({ loi: loi, sang: sang, nho: nho || 0 });
      }
      hang.push({ loai: 'so', o: o, rieng: true }); rieng.push({ hang: hangSo, tich: tich });
    }
    var tong = S.nhan(a, b), hK;
    if (motDong) {
      hK = hang[hang.length - 1].o;
      for (i = rongCot([hK]) - 1; i > k; i--) { if (hK[i].ch !== '0') break; hK[i].m = 'mo'; }
    } else {
      /* cộng các tích riêng theo từng cột */
      var dsR = hang.slice(4), hGach = hang.length;
      hang.push({ loai: 'gach' });
      hK = {}; var n = rongCot(dsR.map(function (h) { return h.o; })), nh = 0, hKq = hang.length;
      buoc.push({ loi: 'Cộng các tích riêng theo từng cột, từ phải sang trái.', sang: [] });
      for (i = 0; i < n; i++) {
        var ds = [], sg = [];
        dsR.forEach(function (h, r) { if (h.o[i]) { ds.push(+h.o[i].ch); sg.push([4 + r, i]); } });
        var s0 = ds.reduce(function (u, v) { return u + v; }, 0), t2 = s0 + nh, cuoi2 = i === n - 1, b2 = buoc.length + 1, l2;
        if (ds.length === 0) l2 = nh ? 'Cột này chỉ có số nhớ ' + nh : 'Cột này không có chữ số nào';
        else if (ds.length === 1) l2 = nh ? ds[0] + ' thêm ' + nh + ' bằng ' + t2 : 'Hạ ' + ds[0];
        else l2 = ds.join(' cộng ') + ' bằng ' + s0 + (nh ? ', thêm ' + nh + ' bằng ' + t2 : '');
        if (!cuoi2 && t2 > 9) { l2 += ', viết ' + (t2 % 10) + ' nhớ ' + Math.floor(t2 / 10) + '.'; hK[i] = { ch: String(t2 % 10), b: b2 }; nh = Math.floor(t2 / 10); }
        else { l2 += ', viết ' + t2 + '.'; hK[i] = { ch: String(t2 % 10), b: b2 }; if (t2 > 9) hK[i + 1] = { ch: String(Math.floor(t2 / 10)), b: b2 }; nh = 0; }
        sg.push([hKq, i]);
        buoc.push({ loi: l2, sang: sg });
      }
      hang.push({ loai: 'so', o: hK });
    }
    var so = S.tp(tong, k, false);
    if (k) {
      /* đặt dấu phẩy: thiếu chữ số thì viết thêm 0 vào bên trái */
      var can = k + 1, coSan = rongCot([hK]), bP = buoc.length + 1, sangP = [];
      for (i = coSan; i < can; i++) { hK[i] = { ch: '0', b: bP, m: 'them' }; sangP.push([hang.length - 1, i]); }
      hK[k].ph = true; hK[k].phB = bP; sangP.push([hang.length - 1, k]);
      buoc.push({ loi: 'Hai thừa số có tất cả ' + k + ' chữ số ở phần thập phân: dùng dấu phẩy tách ở tích ra ' + k + ' chữ số kể từ phải sang trái' + (can > coSan ? ' (thiếu chữ số thì viết thêm chữ số 0 vào bên trái)' : '') + '.', sang: sangP });
    }
    var kqHien = k ? (function () { var s = S.lap('0', Math.max(0, k + 1 - tong.length)) + tong; return S.nhom(S.bo0(s.slice(0, s.length - k))) + ',' + s.slice(s.length - k); })() : S.nhom(tong);
    if (k && kqHien !== V(so)) buoc.push({ loi: 'Bỏ chữ số 0 ở tận cùng bên phải phần thập phân: ' + kqHien + ' = ' + V(so) + '.', sang: [] });
    var ra = { kieu: 'doc', hang: hang, buoc: buoc, so: so, kq: V(so), kqCot: kqHien, doi: doi, tich: tong, rieng: rieng };
    var khac0 = S.ss(b, '0') !== 0;
    ra.thu = khac0 ? 'Thử lại: ' + V(so) + ' : ' + hienSo(B) + ' = ' + hienSo(A) + '.' : '';
    return ra;
  }

  /* ================= CHIA ================= */
  function chiaP(A, B, o) {
    var kB = B.le.length, buoc = [], dB = S.bo0(tach(B));
    if (dB === '0') return { loi: 'Không có phép chia cho 0. Em hãy nhập số chia khác 0.' };
    /* số chia là số thập phân: chuyển dấu phẩy của cả hai số sang phải kB chữ số */
    var ng = A.ng, le = A.le;
    if (kB) {
      ng = S.bo0(ng + (le + S.lap('0', kB)).slice(0, kB)); le = le.slice(kB);
      buoc.push({ loi: 'Phần thập phân của số chia có ' + kB + ' chữ số: chuyển dấu phẩy của số bị chia sang bên phải ' + kB + ' chữ số' + (A.le.length < kB ? ' (thiếu thì viết thêm chữ số 0)' : '') + ' và bỏ dấu phẩy ở số chia, được phép chia ' + S.nhom(ng) + (le ? ',' + le : '') + ' : ' + S.nhom(dB) + '.', sang: [] });
    }
    var soLe = o.soLe;
    var D = ng + le, viTriPhay = ng.length, dayDu = o.dayDu == null ? dB.length === 1 : !!o.dayDu;
    /* chạy phép chia: cuối cùng lấy đủ soLe chữ số thập phân (thêm 0 khi hết chữ số), dừng sớm khi hết số và dư 0 */
    var trai = [], thuong = [], rows = [], r = '0', i = 0, coPhay = false, tongCs = Math.max(D.length, viTriPhay + soLe), soLeDaLay = 0;
    var hD = {}, wD = D.length;   /* cột của bảng bên trái tính từ TRÁI sang (0 là chữ số đầu của số bị chia) */
    for (var c0 = 0; c0 < D.length; c0++) hD[c0] = { ch: D.charAt(c0), b: 0 };
    if (le) hD[viTriPhay - 1].ph = true;
    rows.push({ loai: 'so', o: hD });
    var batDau = true, hangHT = 0, cotPhai = -1, daViet = false;
    function vietHang(s, cot, b, kieu) {   /* viết chuỗi s sao cho chữ số cuối nằm ở cột `cot` */
      var oo = {}; for (var q = 0; q < s.length; q++) oo[cot - (s.length - 1 - q)] = { ch: s.charAt(q), b: b };
      rows.push({ loai: 'so', o: oo, kieu: kieu }); return rows.length - 1;
    }
    var hangR = 0;   /* hàng đang chứa số đem chia */
    while (i < tongCs) {
      var them0 = i >= D.length, chu = them0 ? '0' : D.charAt(i), b = buoc.length + 1, loi = '', sang = [];
      if (batDau) {
        /* lượt đầu: lấy đủ chữ số (trong phần nguyên) để chia được */
        r = chu; var j = i;
        while (S.ss(r, dB) < 0 && j + 1 < viTriPhay) { j++; r += D.charAt(j); }
        r = S.bo0(r);
        if (j > i) loi = S.nhom(D.slice(i, j)) + ' bé hơn ' + S.nhom(dB) + ' nên lấy ' + S.nhom(r) + ' để chia; ';
        for (var q0 = 0; q0 <= j; q0++) sang.push([0, q0]);
        i = j; cotPhai = j; batDau = false;
      } else {
        /* hạ chữ số tiếp theo */
        var truoc = r;
        r = S.bo0(r + chu);
        if (i === viTriPhay && !coPhay) {
          coPhay = true;
          loi = them0 ? 'Để chia tiếp, viết dấu phẩy vào bên phải thương, rồi viết thêm chữ số 0 vào bên phải số dư ' + S.nhom(truoc) + ', được ' + S.nhom(r) + '; '
            : 'Viết dấu phẩy vào bên phải thương đã tìm được, rồi hạ ' + chu + ' (chữ số đầu tiên ở phần thập phân của số bị chia)' + (truoc === '0' ? '; ' : ', được ' + S.nhom(r) + '; ');
          thuong[thuong.length - 1].ph = true; thuong[thuong.length - 1].phB = b;
        } else loi = them0 ? 'Viết thêm chữ số 0 vào bên phải số dư ' + S.nhom(truoc) + ', được ' + S.nhom(r) + '; ' : 'Hạ ' + chu + (truoc === '0' ? '; ' : ', được ' + S.nhom(r) + '; ');
        /* chữ số hạ xuống ghi cạnh số dư ở hàng hiện tại */
        rows[hangR].o[i] = { ch: chu, b: b, m: them0 ? 'them' : '' };
        if (!them0) sang.push([0, i]);
        sang.push([hangR, i]); cotPhai = i;
      }
      var q = +S.chia(r, dB).t, p = S.nhan(dB, String(q)), d = S.tru(r, p);
      loi += S.nhom(r) + ' chia ' + S.nhom(dB) + ' được ' + q + ', viết ' + q + '.';
      thuong.push({ ch: String(q), b: b });
      if (i >= viTriPhay) soLeDaLay++;
      var hangCu = hangR, hangNhan = -1;
      if (dayDu) {
        loi += ' ' + q + ' nhân ' + S.nhom(dB) + ' bằng ' + S.nhom(p) + '; ' + S.nhom(r) + ' trừ ' + S.nhom(p) + ' bằng ' + S.nhom(d) + '.';
        hangNhan = vietHang(p, cotPhai, b, 'nhan');
      } else loi += ' ' + q + ' nhân ' + S.nhom(dB) + ' bằng ' + S.nhom(p) + '; ' + S.nhom(r) + ' trừ ' + S.nhom(p) + ' bằng ' + S.nhom(d) + ', viết ' + S.nhom(d) + '.';
      /* viết số dư thẳng cột với chữ số vừa hạ; chữ số hạ ở lượt sau ghi tiếp vào bên phải (0 rồi hạ 6 thành "06" như sách) */
      hangR = vietHang(d, cotPhai, b, 'du');
      /* làm sáng trọn số đang chia, tích và số dư của lượt này */
      var cc;
      if (hangCu > 0) for (cc in rows[hangCu].o) sang.push([hangCu, +cc]);
      if (hangNhan >= 0) for (cc in rows[hangNhan].o) sang.push([hangNhan, +cc]);
      for (cc in rows[hangR].o) sang.push([hangR, +cc]);
      sang.push(['t', thuong.length - 1]);
      buoc.push({ loi: loi, sang: sang, r: r, q: q, p: p, d: d });
      r = d; i++;
      if (i >= D.length && d === '0') break;   /* hết chữ số và dư 0 thì dừng */
    }
    /* thương và số dư thật */
    var qs = thuong.map(function (t) { return t.ch; }).join(''), soQ = S.tp(qs, soLeDaLay, false);
    var soA = soTP(A), soB = soTP(B), du = S.tpTru(soA, S.tpNhan(soQ, soB));
    var coDu = du.n !== '0';
    var cuoi = 'Vậy ' + hienSo(A) + ' : ' + hienSo(B) + ' = ' + V(soQ) + (coDu ? (soLeDaLay || kB || A.le ? ' (dư ' + V(du) + ' khi thương lấy đến ' + (soLeDaLay ? soLeDaLay + ' chữ số ở phần thập phân' : 'hàng đơn vị') + ')' : ' (dư ' + V(du) + ')') : '') + '.';
    buoc.push({ loi: cuoi, sang: [] });
    return { kieu: 'chia', hang: rows, cot: Math.max(wD, cotPhai + 1), chia: S.nhom(dB), thuong: thuong, buoc: buoc, so: soQ, kq: V(soQ), du: coDu ? V(du) : '', soDu: du, dayDu: dayDu, soLe: soLeDaLay,
      thu: 'Thử lại: ' + V(soQ) + ' × ' + hienSo(B) + (coDu ? ' + ' + V(du) : '') + ' = ' + V(S.tpCong(S.tpNhan(soQ, soB), du)) + '.' };
  }

  /* ================= Cửa vào chung ================= */
  T.giai = function (a, phep, b, o) {
    o = o || {};
    var A = typeof a === 'string' ? S.docNhap(a, { toiDaNg: 12, toiDaLe: 4 }) : a, B = typeof b === 'string' ? S.docNhap(b, { toiDaNg: 12, toiDaLe: 4 }) : b;
    if (!A || !B) return { loi: 'Em hãy nhập hai số (số tự nhiên hoặc số thập phân dùng dấu phẩy, ví dụ 45,8). Mỗi số tối đa 12 chữ số ở phần nguyên và 4 chữ số ở phần thập phân.' };
    if (A.am || B.am) return { loi: 'Ở tiểu học chưa học số âm. Em hãy nhập các số lớn hơn hoặc bằng 0.' };
    var ra;
    if (phep === '+') ra = cong(A, B);
    else if (phep === '-') {
      if (S.tpSS(A.so, B.so) < 0) return { loi: 'Số bị trừ (' + hienSo(A) + ') bé hơn số trừ (' + hienSo(B) + '). Ở tiểu học, số bị trừ phải lớn hơn hoặc bằng số trừ: em thử đổi chỗ hai số nhé.' };
      ra = truP(A, B, o.tru === 'cu' ? 'cu' : 'moi');
    } else if (phep === '*') {
      if (S.bo0(tach(A)).length + S.bo0(tach(B)).length > 16) return { loi: 'Hai thừa số dài quá. Em hãy nhập các số có ít chữ số hơn (tổng cộng không quá 16 chữ số).' };
      ra = nhanP(A, B);
    } else if (phep === ':') {
      var tn = !A.le && !B.le, soLe = o.soLe == null ? (tn ? 0 : 2) : o.soLe;
      if (S.bo0(tach(B)).length > 6) return { loi: 'Số chia dài quá. Em hãy nhập số chia có không quá 6 chữ số.' };
      ra = chiaP(A, B, { soLe: soLe, dayDu: o.dayDu });
    } else return { loi: 'Chưa chọn phép tính.' };
    if (ra.loi) return ra;
    ra.phep = phep; ra.A = A; ra.B = B;
    ra.de = hienSo(A) + ' ' + DAU[phep] + ' ' + hienSo(B);
    if (ra.kieu === 'doc') ra.cot = rongCot(ra.hang.filter(function (h) { return h.o; }).map(function (h) { return h.o; }));
    return ra;
  };

  /* ================= Đề luyện tập theo 5 cấp ================= */
  T.CAP = [
    { id: '1', ten: 'Cấp 1', phu: 'Cộng, trừ không nhớ đến 100' },
    { id: '2', ten: 'Cấp 2', phu: 'Cộng, trừ có nhớ đến 1 000' },
    { id: '3', ten: 'Cấp 3', phu: 'Đến 5 chữ số; nhân, chia với số một chữ số' },
    { id: '4', ten: 'Cấp 4', phu: 'Số lớn; nhân, chia với số hai chữ số' },
    { id: '5', ten: 'Cấp 5', phu: 'Số thập phân: cộng, trừ, nhân, chia' }
  ];
  function soNho(a, b, phep) {   /* đếm số lượt nhớ và có lượt nhớ liên tiếp không */
    var n = Math.max(a.length, b.length), nho = 0, dem = 0, lien = false, truoc = false;
    for (var i = 0; i < n; i++) {
      var x = csP(a, i) || 0, y = csP(b, i) || 0, co;
      if (phep === '+') { co = x + y + nho > 9; } else { co = x - y - nho < 0; }
      if (co) { dem++; if (truoc) lien = true; }
      truoc = co; nho = co ? 1 : 0;
    }
    return { dem: dem, lien: lien };
  }
  function soNhoNhan(a, y) {
    var nho = 0, dem = 0, lien = false, truoc = false;
    for (var i = 0; i < a.length; i++) { var t = csP(a, i) * y + nho, co = t > 9 && i < a.length - 1; if (co) { dem++; if (truoc) lien = true; } truoc = co; nho = Math.floor(t / 10); }
    return { dem: dem, lien: lien };
  }
  T.soNho = soNho; T.soNhoNhan = soNhoNhan;
  var DANG = {
    '1': ['+', '-', '+', '-'],
    '2': ['+', '-', '+', '-'],
    '3': ['+', '-', '*', ':h', ':d'],
    '4': ['+', '-', '*', ':h', ':d'],
    '5': ['+', '-', '*n', ':n', '*t', ':t', ':tn']
  };
  T.DANG = DANG;
  /* ng: bộ sinh số ngẫu nhiên (TISO.ngau) hoặc để trống dùng Math.random */
  T.taoCau = function (cap, thu, ng) {
    var R = ng || (function () { var f = function () { return Math.random(); }; f.nguyen = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }; f.chon = function (ds) { return ds[Math.floor(Math.random() * ds.length)]; }; return f; })();
    var ds = DANG[cap], dang = ds[thu % ds.length], a, b, lan = 0, n, x, y, q, d, o = {};
    function tn(c) { return R.nguyen(Math.pow(10, c - 1), Math.pow(10, c) - 1); }
    while (lan++ < 4000) {
      if (cap === '1') {
        if (dang === '+') { a = R.nguyen(10, 88); b = R.nguyen(thu % 3 === 2 ? 1 : 10, 99 - a); if (b < 1 || soNho(String(a), String(b), '+').dem || a + b > 99) continue; }
        else { a = R.nguyen(11, 99); b = R.nguyen(thu % 3 === 2 ? 1 : 10, a); if (soNho(String(a), String(b), '-').dem || a === b) continue; }
      } else if (cap === '2') {
        if (dang === '+') { a = R.nguyen(thu < 4 ? 15 : 105, thu < 4 ? 89 : 889); b = R.nguyen(thu < 4 ? 6 : 15, thu < 4 ? 89 : 899); if (a + b > 1000 || soNho(String(a), String(b), '+').dem !== 1) continue; }
        else { a = R.nguyen(thu < 4 ? 21 : 110, thu < 4 ? 99 : 999); b = R.nguyen(thu < 4 ? 6 : 15, a - 1); if (soNho(String(a), String(b), '-').dem !== 1) continue; }
      } else if (cap === '3') {
        if (dang === '+') { a = tn(R.chon([4, 5])); b = tn(R.chon([3, 4, 5])); n = soNho(String(a), String(b), '+'); if (a + b > 99999 || n.dem < 1 || n.dem > 2 || n.lien) continue; }
        else if (dang === '-') { a = tn(R.chon([4, 5])); b = R.nguyen(100, a - 1); n = soNho(String(a), String(b), '-'); if (n.dem < 1 || n.dem > 2 || n.lien) continue; }
        else if (dang === '*') { a = tn(R.chon([2, 3, 3, 4])); b = R.nguyen(2, 9); n = soNhoNhan(String(a), b); if (n.dem > 2 || n.lien || a * b > 99999) continue; }
        else { b = R.nguyen(2, 9); q = tn(R.chon([2, 3, 3, 4])); d = dang === ':h' ? 0 : R.nguyen(1, b - 1); a = q * b + d; if (a > 99999) continue; }
      } else if (cap === '4') {
        if (dang === '+') { a = tn(R.chon([5, 6, 7])); b = tn(R.chon([5, 6, 7])); n = soNho(String(a), String(b), '+'); if (n.dem < 1 || n.dem > 3 || n.lien) continue; }
        else if (dang === '-') { a = tn(R.chon([6, 7])); b = R.nguyen(10000, a - 1); n = soNho(String(a), String(b), '-'); if (n.dem < 1 || n.dem > 3 || n.lien) continue; }
        else if (dang === '*') { a = tn(R.chon([2, 3, 3, 4])); b = R.nguyen(11, 99); if (b % 10 === 0 && R() < .7) continue; }
        else { b = R.nguyen(11, 99); q = tn(R.chon([1, 2, 2, 3])); d = dang === ':h' ? 0 : R.nguyen(1, b - 1); a = q * b + d; if (a < 100 || a > 99999) continue; }
      } else {
        /* cấp 5: số thập phân; a, b giữ dạng chuỗi */
        var k1 = R.chon([1, 2]), k2 = R.chon([1, 2]);
        if (dang === '+') { x = R.nguyen(105, 9999); y = R.nguyen(105, 9999); a = tpChu(x, k1); b = tpChu(y, k2); if (/0$/.test(a) || /0$/.test(b)) continue; }
        else if (dang === '-') { x = R.nguyen(1005, 9999); y = R.nguyen(105, 999); a = tpChu(x, k1); b = tpChu(y, k2); if (/0$/.test(a) || /0$/.test(b) || S.tpSS(S.docNhap(a).so, S.docNhap(b).so) <= 0) continue; }
        else if (dang === '*n') { x = R.nguyen(12, 999); a = tpChu(x, k1); b = String(R.nguyen(2, R.chon([9, 9, 25]))); if (/0$/.test(a)) continue; }
        else if (dang === '*t') { x = R.nguyen(12, 999); a = tpChu(x, k1); y = R.nguyen(1, 9); b = R() < .5 ? R.nguyen(1, 9) + ',' + y : '0,' + (R() < .5 ? y : '0' + y); if (/0$/.test(a)) continue; }
        else if (dang === ':n') { b = R.nguyen(2, R.chon([9, 9, 12, 25])); q = R.nguyen(11, 999); a = tpChu(q * b, k1); b = String(b); if (/0$/.test(a)) continue; }
        else if (dang === ':tn') { b = R.chon([2, 4, 5, 8, 20, 25]); a = R.nguyen(3, 199); if (a % b === 0 || (a * 1000) % b !== 0) continue; a = String(a); b = String(b); o.soLe = 3; }
        else { y = R.nguyen(2, 9); var bb = R() < .5 ? R.nguyen(1, 9) * 10 + y : y, kb = bb > 9 ? 1 : R.chon([1, 2]); q = R.nguyen(12, 480); b = tpChu(bb, kb); var aa = q * bb, ka = kb + R.chon([0, 1]); a = tpChu(aa, ka); if (/0$/.test(a) && a.indexOf(',') >= 0) continue; }
        if (dang.charAt(0) === ':' && o.soLe == null) o.soLe = 3;
        return { a: a, b: b, phep: dang.charAt(0), dang: dang, o: o };
      }
      return { a: String(a), b: String(b), phep: dang.charAt(0), dang: dang, o: o };
    }
    return { a: '12', b: '7', phep: '+', dang: '+', o: {} };
  };
  function tpChu(n, k) {   /* số nguyên n → chuỗi có k chữ số thập phân: (1234, 2) → "12,34" */
    var s = String(n); s = S.lap('0', Math.max(0, k + 1 - s.length)) + s;
    return k ? s.slice(0, s.length - k) + ',' + s.slice(s.length - k) : s;
  }
  T.tpChu = tpChu;

  goc.TIDT = T;
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
