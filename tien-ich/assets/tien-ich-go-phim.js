/* =====================================================================
   TIỆN ÍCH – LUYỆN GÕ 10 NGÓN KIỂU TELEX: phần lõi (cc51), 27/12/2026
   Không đụng tới DOM, chạy được trong Node (kiem/kiem_go_phim.py). window.TIGP:
     HANG              5 hàng phím [{ m: mã phím (KeyboardEvent.code), c: chữ thường, s: chữ khi giữ Shift, n: ngón 0–9, r: bề rộng }]
     NGON              tên 10 ngón: 0 út trái … 3 trỏ trái, 4 cái trái, 5 cái phải, 6 trỏ phải … 9 út phải
     phim(kí tự)       { m, shift, n } phím và ngón để gõ một kí tự bàn phím
     telex(tiếng)      { chuan: chuỗi phím nên gõ, ds: [mọi chuỗi phím được chấp nhận] }, ds[i] = [{ k: phím, d: 'chữ' | 'dấu' }…]
     donVi(văn bản)    [{ chu, ds, chuan }] tách thành tiếng, dấu câu, khoảng trắng
     phien(văn bản, telex)   một lượt gõ: { go(mã, shift, caps) → {…}, can(), … }
     CHANG             9 chặng [{ ten, phu, telex, bai: [{ ten, phim }], dat: [phím/phút cho 1, 2, 3 sao] }]
     taoBai(chặng, bài, R)   sinh nội dung một bài; R = TISO.ngau(hạt)
     sao(chặng, đúng %, phím/phút), tocDo(số phím, mili giây)
   Cách chấm: gõ sai phím thì đứng yên chờ phím đúng (không cần phím xoá), nên máy có đang bật bộ gõ tiếng Việt cũng không ảnh hưởng.
   ===================================================================== */
(function (goc) {
  'use strict';
  var G = {};
  G.NGON = ['Ngón út trái', 'Ngón áp út trái', 'Ngón giữa trái', 'Ngón trỏ trái', 'Ngón cái', 'Ngón cái', 'Ngón trỏ phải', 'Ngón giữa phải', 'Ngón áp út phải', 'Ngón út phải'];
  function h(ds) { return ds.map(function (x) { return { m: x[0], c: x[1], s: x[2], n: x[3], r: x[4] || 1, ten: x[5] || '' }; }); }
  G.HANG = [
    h([['Backquote', '`', '~', 0], ['Digit1', '1', '!', 0], ['Digit2', '2', '@', 1], ['Digit3', '3', '#', 2], ['Digit4', '4', '$', 3], ['Digit5', '5', '%', 3], ['Digit6', '6', '^', 6], ['Digit7', '7', '&', 6], ['Digit8', '8', '*', 7], ['Digit9', '9', '(', 8], ['Digit0', '0', ')', 9], ['Minus', '-', '_', 9], ['Equal', '=', '+', 9], ['Backspace', '', '', 9, 2, '⌫']]),
    h([['Tab', '', '', 0, 1.5, 'Tab'], ['KeyQ', 'q', 'Q', 0], ['KeyW', 'w', 'W', 1], ['KeyE', 'e', 'E', 2], ['KeyR', 'r', 'R', 3], ['KeyT', 't', 'T', 3], ['KeyY', 'y', 'Y', 6], ['KeyU', 'u', 'U', 6], ['KeyI', 'i', 'I', 7], ['KeyO', 'o', 'O', 8], ['KeyP', 'p', 'P', 9], ['BracketLeft', '[', '{', 9], ['BracketRight', ']', '}', 9], ['Backslash', '\\', '|', 9, 1.5]]),
    h([['CapsLock', '', '', 0, 1.75, 'Caps'], ['KeyA', 'a', 'A', 0], ['KeyS', 's', 'S', 1], ['KeyD', 'd', 'D', 2], ['KeyF', 'f', 'F', 3], ['KeyG', 'g', 'G', 3], ['KeyH', 'h', 'H', 6], ['KeyJ', 'j', 'J', 6], ['KeyK', 'k', 'K', 7], ['KeyL', 'l', 'L', 8], ['Semicolon', ';', ':', 9], ['Quote', "'", '"', 9], ['Enter', '', '', 9, 2.25, 'Enter']]),
    h([['ShiftLeft', '', '', 0, 2.25, 'Shift'], ['KeyZ', 'z', 'Z', 0], ['KeyX', 'x', 'X', 1], ['KeyC', 'c', 'C', 2], ['KeyV', 'v', 'V', 3], ['KeyB', 'b', 'B', 3], ['KeyN', 'n', 'N', 6], ['KeyM', 'm', 'M', 6], ['Comma', ',', '<', 7], ['Period', '.', '>', 8], ['Slash', '/', '?', 9], ['ShiftRight', '', '', 9, 2.75, 'Shift']]),
    h([['Space', ' ', ' ', 4, 7, 'Phím cách']])
  ];
  var THEO_CHU = {}, THEO_MA = {};
  G.HANG.forEach(function (hg) { hg.forEach(function (p) { THEO_MA[p.m] = p; if (p.c) THEO_CHU[p.c] = { m: p.m, shift: false, n: p.n }; }); });
  G.HANG.forEach(function (hg) { hg.forEach(function (p) { if (p.s && p.s !== p.c) THEO_CHU[p.s] = { m: p.m, shift: true, n: p.n }; }); });
  G.THEO_MA = THEO_MA;
  /* Bộ gõ tiếng Việt kiểu Unikey giữ lại phím đánh dấu rồi gửi vào chữ đã ghép (á, đ, ơ…) không kèm mã phím.
     tuGoi: những phím có thể đã tạo ra chữ đó; theoGoi: nếu một phím đang được chờ nằm trong số ấy thì trả về mã phím để tính như bấm thật */
  G.tuGoi = function (ch) { if (/^[\x20-\x7e]$/.test(ch)) return [ch]; if (ch === 'đ' || ch === 'Đ') return ['d']; var p = ch.normalize ? ch.normalize('NFD') : ch, a = p.charAt(0).toLowerCase(), ra = []; for (var i = 1; i < p.length; i++) { var m = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j', '\u0302': a, '\u0306': 'w', '\u031b': 'w' }[p.charAt(i)]; if (m) ra.push(m); } return ra; };
  G.theoGoi = function (P, ch) { var ds = G.tuGoi(ch), ra = null; P.duoc().some(function (e) { var k = e.k, t = THEO_CHU[k]; if (t && (ds.indexOf(k) >= 0 || (ch > '~' && ds.indexOf(k.toLowerCase()) >= 0))) ra = { m: t.m, shift: !!t.shift }; return ra; }); return ra; };
  G.phim = function (c) { return THEO_CHU[c] || null; };
  function laChu(c) { return /^[a-z]$/i.test(c); }

  /* ---------- Telex: tiếng → các chuỗi phím ---------- */
  var DAU = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j' }, MU = { '\u0302': '^', '\u0306': 'u', '\u031B': 'w' };
  G.DAU = DAU;
  function tach(tieng) {   /* → [{ c: chữ gốc, mu: '' | '^' | 'u' | 'w' | 'd', nguyen }], thanh, vị trí thanh */
    var ds = [], thanh = '', vt = -1;
    String(tieng).normalize('NFD').split('').forEach(function (k) {
      if (DAU[k]) { thanh = DAU[k]; vt = ds.length - 1; } else if (MU[k]) ds[ds.length - 1].mu = MU[k];
      else if (k === 'đ') ds.push({ c: 'd', mu: 'd' }); else if (k === 'Đ') ds.push({ c: 'D', mu: 'd' }); else ds.push({ c: k, mu: '' });
    });
    return { ds: ds, thanh: thanh, vt: vt };
  }
  function nguyenAm(c) { return /[aeiouy]/i.test(c); }
  var NHO = {};
  G.telex = function (tieng) {
    if (NHO[tieng]) return NHO[tieng];
    var t = tach(tieng), L = t.ds, n = L.length, ra = [], co = {}, i, dauNA = -1;
    for (i = 0; i < n; i++) if (nguyenAm(L[i].c) && dauNA < 0 && !(i === 1 && /^(qu|gi)$/i.test(L[0].c + L[1].c) && n > 2 && nguyenAm(L[2].c))) dauNA = i;
    function cuoi(vi) { return vi === n - 1; }
    /* các cách đặt phím dấu của chữ: mỗi cách = [{ sau: đặt ngay sau chữ thứ mấy, k, cho: [chữ được đổi] }] */
    var muDs = [[]];
    function nhan(cach) { var moi = []; muDs.forEach(function (a) { cach.forEach(function (b) { moi.push(a.concat(b)); }); }); muDs = moi; }
    for (i = 0; i < n; i++) {
      var x = L[i], k, c;
      if (!x.mu) { if (i && !L[i - 1].mu && /[aeo]/i.test(x.c) && x.c.toLowerCase() === L[i - 1].c.toLowerCase()) nhan([[{ sau: i, k: x.c.toLowerCase(), cho: [], lap: true }]]); continue; }   /* "xoong": gõ ba chữ o */
      if (x.mu === 'w' && x.c.toLowerCase() === 'u' && i + 1 < n && L[i + 1].mu === 'w' && L[i + 1].c.toLowerCase() === 'o') {   /* ươ */
        c = [[{ sau: i, k: 'w', cho: [i] }, { sau: i + 1, k: 'w', cho: [i + 1] }], [{ sau: i, k: 'w', cho: [i], thay: true }, { sau: i + 1, k: 'w', cho: [i + 1] }], [{ sau: i + 1, k: 'w', cho: [i, i + 1] }]];
        if (!cuoi(i + 1)) c.push([{ sau: n - 1, k: 'w', cho: [i, i + 1] }]);
        nhan(c); i++; continue;
      }
      k = x.mu === '^' ? x.c.toLowerCase() : x.mu === 'd' ? 'd' : 'w'; c = [[{ sau: i, k: k, cho: [i] }]]; if (!cuoi(i)) c.push([{ sau: n - 1, k: k, cho: [i] }]);
      if (x.mu === 'w' && x.c.toLowerCase() === 'u') c.push([{ sau: i, k: 'w', cho: [i], thay: true }]);   /* phím w một mình ra ư */
      nhan(c);
    }
    muDs.forEach(function (mu) {
      var thanhCho = t.thanh ? [] : [null], p;
      if (t.thanh) for (p = n - 1; p >= Math.max(0, dauNA); p--) thanhCho.push(p);
      thanhCho.forEach(function (sau) {
        [0, 1].forEach(function (truoc) {   /* phím dấu thanh đứng sau hay trước phím dấu của chữ khi cùng một chỗ */
          if (sau == null && truoc) return;
          var ev = [], j;
          for (j = 0; j < n; j++) {
            var o = mu.filter(function (q) { return q.sau === j; }), thay = o.some(function (q) { return q.thay; });
            if (!thay) ev.push({ k: L[j].c, d: 'chữ', i: j });
            if (sau === j && truoc) { if (thay && j === dauNA) { ev = null; break; } ev.push({ k: t.thanh, d: 'dấu', t: 1 }); }   /* chưa gõ nguyên âm nào thì phím dấu thanh ra chữ cái */
            o.forEach(function (q) { ev.push(q.thay ? { k: L[j].c === 'U' ? 'W' : 'w', d: 'chữ', i: j, cho: q.cho } : { k: q.k, d: 'dấu', cho: q.cho, lap: q.lap }); });
            if (sau === j && !truoc) ev.push({ k: t.thanh, d: 'dấu', t: 1 });
          }
          if (!ev) return; var khoa = ev.map(function (e) { return e.k + (e.d === 'dấu' ? '*' : ''); }).join(''); if (co[khoa]) return; co[khoa] = 1; ra.push(ev);
        });
      });
    });
    var kq = { ds: ra, chuan: ra[0].map(function (e) { return e.k; }).join(''), tach: t };
    return (NHO[tieng] = kq);
  };
  /* chữ hiện ra khi đã gõ `so` phím đầu của một cách gõ */
  G.ghep = function (tx, ev, so) {
    var co = [], mu = [], thanh = false, i, L = tx.tach.ds;
    for (i = 0; i < so; i++) { var e = ev[i]; if (e.i != null) co[e.i] = true; (e.cho || []).forEach(function (j) { mu[j] = true; }); if (e.t) thanh = true; }
    var cuoiNA = -1; L.forEach(function (x, j) { if (co[j] && nguyenAm(x.c)) cuoiNA = j; }); var vt = co[tx.tach.vt] ? tx.tach.vt : cuoiNA;
    return L.map(function (x, j) {
      if (!co[j]) return ''; if (x.mu === 'd') return mu[j] ? (x.c === 'D' ? 'Đ' : 'đ') : x.c;
      var s = x.c + (mu[j] ? { '^': '\u0302', u: '\u0306', w: '\u031B' }[x.mu] || '' : ''); if (thanh && j === vt) for (var d in DAU) if (DAU[d] === tx.tach.thanh) s += d; return s;
    }).join('').normalize('NFC');
  };

  /* ---------- tách văn bản thành đơn vị gõ ---------- */
  G.donVi = function (vb, telex) {
    var ra = []; vb = String(vb).normalize('NFC').replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\s+/g, ' ').trim();
    (vb.match(/[A-Za-zÀ-ỹĐđ]+|[^A-Za-zÀ-ỹĐđ]/g) || []).forEach(function (s) {
      if (/^[A-Za-zÀ-ỹĐđ]/.test(s)) {
        if (!telex) { s.split('').forEach(function (c) { ra.push({ chu: c, ds: [[{ k: c, d: 'chữ', i: 0 }]], chuan: c }); }); return; }
        var t = G.telex(s); ra.push({ chu: s, ds: t.ds, chuan: t.chuan, tx: t });
      } else if (THEO_CHU[s]) ra.push({ chu: s, ds: [[{ k: s, d: 'chữ', i: 0 }]], chuan: s });
    });
    return ra;
  };
  G.soPhim = function (dv) { return dv.reduce(function (a, d) { return a + d.chuan.length; }, 0); };

  /* ---------- một lượt gõ ---------- */
  G.phien = function (vb, telex) {
    var P = { dv: G.donVi(vb, telex), o: 0, p: 0, dung: 0, sai: 0, nham: {}, het: false }, con = null, daSai = false;
    function vao() { con = P.o < P.dv.length ? P.dv[P.o].ds.slice() : []; P.p = 0; P.het = P.o >= P.dv.length; }
    vao(); P.tongPhim = G.soPhim(P.dv);
    P.cach = function () { return con[0]; };                                   /* cách gõ đang theo: hợp với các phím đã bấm, gần cách chuẩn nhất */
    P.can = function () { return P.het ? null : con[0][P.p]; };                 /* phím nên bấm tiếp */
    P.duoc = function () { return P.het ? [] : con.map(function (ev) { return ev[P.p]; }).filter(Boolean); };   /* mọi phím bấm lúc này đều tính là đúng */
    P.daGo = function () { if (P.het) return ''; var d = P.dv[P.o]; return d.tx ? G.ghep(d.tx, con[0], P.p) : ''; };
    /* ma: mã phím vật lí; trả về { ok, bo: phím không tính, xong: gõ xong đơn vị, het } */
    P.go = function (ma, shift, caps) {
      if (P.het) return { bo: true };
      var f = THEO_MA[ma]; if (!f || (!f.c && !f.s)) return { bo: true };
      var hoa = laChu(f.c) ? !!shift !== !!caps : !!shift, kt = hoa ? f.s : f.c;
      var hop = con.filter(function (ev) { var e = ev[P.p]; return e && (e.k === kt || (e.d === 'dấu' && e.k === kt.toLowerCase())); });
      if (!hop.length) {
        var can = P.can(), nham = can.k; P.sai++; if (!daSai) { P.nham[nham] = (P.nham[nham] || 0) + 1; daSai = true; }
        return { ok: false, kt: kt, can: can.k, vuong: laChu(can.k) && kt.toLowerCase() === can.k.toLowerCase() ? (caps ? 'caps' : 'shift') : '' };
      }
      daSai = false; con = hop; P.p++; P.dung++;
      var du = con.filter(function (ev) { return ev.length === P.p; }), xong = du.length > 0; if (xong) { P.o++; vao(); }
      return { ok: true, xong: xong, het: P.het };
    };
    P.tienDo = function () { var s = 0, i; for (i = 0; i < P.o; i++) s += P.dv[i].chuan.length; return P.tongPhim ? Math.min(1, (s + (P.het ? 0 : Math.min(P.p, P.dv[P.o].chuan.length))) / P.tongPhim) : 1; };
    P.dungPt = function () { return P.dung + P.sai ? Math.round(1000 * P.dung / (P.dung + P.sai)) / 10 : 100; };
    return P;
  };
  G.tocDo = function (soPhim, ms) { return ms > 0 ? Math.round(soPhim * 60000 / ms) : 0; };          /* phím một phút */
  G.tuPhut = function (phimPhut) { return Math.round(phimPhut / 5); };                              /* 5 phím tính là một từ */
  G.sao = function (chang, dungPt, phimPhut) { var d = G.CHANG[chang].dat; return dungPt >= 97 && phimPhut >= d[2] ? 3 : dungPt >= 92 && phimPhut >= d[1] ? 2 : dungPt >= 85 && phimPhut >= d[0] ? 1 : 0; };

  /* ---------- 9 chặng ---------- */
  G.CHANG = [
    { ten: 'Hàng phím cơ sở', phu: 'a s d f · j k l ;', dat: [0, 40, 70], bai: [{ ten: 'F và J', moi: 'fj' }, { ten: 'D và K', moi: 'dk', cu: 'fj' }, { ten: 'S và L', moi: 'sl', cu: 'fjdk' }, { ten: 'A và ;', moi: 'a;', cu: 'fjdksl' }, { ten: 'G và H', moi: 'gh', cu: 'fjdksla' }, { ten: 'Cả hàng', moi: 'asdfghjkl;', cu: '' }] },
    { ten: 'Hàng phím trên', phu: 'q w e r t · y u i o p', dat: [0, 40, 70], bai: [{ ten: 'R và U', moi: 'ru', cu: 'fjdk' }, { ten: 'E và I', moi: 'ei', cu: 'dkfjru' }, { ten: 'W và O', moi: 'wo', cu: 'slei' }, { ten: 'Q và P', moi: 'qp', cu: 'a;wo' }, { ten: 'T và Y', moi: 'ty', cu: 'fjru' }, { ten: 'Cả hàng', moi: 'qwertyuiop', cu: 'asdfjkl' }] },
    { ten: 'Hàng phím dưới', phu: 'z x c v b · n m , .', dat: [0, 40, 70], bai: [{ ten: 'V và M', moi: 'vm', cu: 'fj' }, { ten: 'C và ,', moi: 'c,', cu: 'dkvm' }, { ten: 'X và .', moi: 'x.', cu: 'slc,' }, { ten: 'Z và /', moi: 'z/', cu: 'a;x.' }, { ten: 'B và N', moi: 'bn', cu: 'fjvm' }, { ten: 'Cả hàng', moi: 'zxcvbnm,.', cu: 'asdfjkl' }, { ten: 'Tiếng không dấu', tu: 'KHONG_DAU' }] },
    { ten: 'Hàng phím số', phu: '1 2 3 4 5 6 7 8 9 0', dat: [0, 35, 60], bai: [{ ten: '4 5 và 6 7', moi: '4567', cu: 'fj' }, { ten: '3 và 8', moi: '38', cu: 'dk47' }, { ten: '2 và 9', moi: '29', cu: 'sl38' }, { ten: '1 và 0', moi: '10', cu: 'a;29' }, { ten: 'Cả hàng', moi: '1234567890', cu: '' }, { ten: 'Phép tính', tu: 'TINH' }] },
    { ten: 'Chữ hoa, dấu câu', phu: 'Giữ phím Shift · , . ? ! :', dat: [0, 35, 60], bai: [{ ten: 'Shift phải', moi: 'ASDFGQWERTZXCVB', cu: 'jkl', hoa: 1 }, { ten: 'Shift trái', moi: 'HJKLYUIOPNM', cu: 'asdf', hoa: 1 }, { ten: 'Chữ đầu viết hoa', tu: 'HOA' }, { ten: 'Dấu câu', tu: 'DAU_CAU' }] },
    { ten: 'Gõ dấu Telex', phu: 'â ê ô đ ă ơ ư · 5 dấu thanh', telex: true, dat: [0, 45, 75], bai: [{ ten: 'â ê ô đ', tu: 'TX1' }, { ten: 'ă ơ ư', tu: 'TX2' }, { ten: 'Sắc, huyền', tu: 'TX3' }, { ten: 'Hỏi, ngã, nặng', tu: 'TX4' }, { ten: 'Hai loại dấu', tu: 'TX5' }] },
    { ten: 'Gõ từ', phu: 'Từ hai tiếng theo chủ đề', telex: true, dat: [0, 55, 90], bai: [{ ten: 'Trường lớp', tu: 'TU1' }, { ten: 'Gia đình', tu: 'TU2' }, { ten: 'Con vật, cây cối', tu: 'TU3' }, { ten: 'Quê hương', tu: 'TU4' }, { ten: 'Trộn', tu: 'TU*' }] },
    { ten: 'Gõ câu', phu: 'Câu ngắn có dấu câu', telex: true, dat: [0, 60, 100], bai: [{ ten: 'Câu ngắn', tu: 'CAU1' }, { ten: 'Câu có dấu phẩy', tu: 'CAU2' }, { ten: 'Câu hỏi, câu cảm', tu: 'CAU3' }] },
    { ten: 'Gõ đoạn văn', phu: 'Đoạn 40 đến 60 tiếng', telex: true, dat: [0, 70, 115], bai: [{ ten: 'Đoạn 1' }, { ten: 'Đoạn 2' }, { ten: 'Đoạn 3' }, { ten: 'Đoạn 4' }, { ten: 'Đoạn 5' }, { ten: 'Đoạn 6' }] }
  ];
  /* ngữ liệu tự soạn */
  var KHO = G.KHO = {
    KHONG_DAU: 'hoa lan|hoa mai|con nai|chim non|cam xanh|tre xanh|ban mai|hai con cua|nam quen lan|trong ao|con voi con|thanh long|quay ngang|mua sen|bay cao|xanh um|trong veo|hoa ban|bong bay|chung vui|vui chung|theo cha|ong vang|cua con|con kia|sao mai|trang non|cho em|em ngoan|khoai lang|cao tay|loay hoay|xanh xanh|bao la|mong manh|nhanh tay',
    HOA: 'Lan|Mai|Hoa|Nam|Anh|Minh|Thanh|Trang|Linh|Quang|Khang|Chi|Vinh|Giang|Phong|Trung|Bin|Kim|Loan|Yen|Oanh|Huy|Long|Khoa|Duy|Son|Xuan|Cao|Uyen',
    DAU_CAU: 'Hoa ngoan.|Lan ca hay.|Nam, Mai, Linh.|Em vui.|Ai kia?|Cam, chanh, xoan.|Nam theo ai?|Mai cho em?|Minh: con ngoan.|Hai con cua.|Hoa lan!|Trong veo!|Sen thanh cao.|Con chim non?',
    TX1: 'cây|đi|đêm|tôi|bê|cô|đôi|xây|đâu|tên|sông|bông|đông|thôn|nâng|mây|đây|chân|sân|đê|kêu|êm|hôm|công|tâm|lên|trên|đo|đan|đen',
    TX2: 'trăng|năm|ăn|chăm|măng|khăn|mơ|thơ|chơi|cơm|sơn|bơi|mưa|chưa|xưa|sư|thư|tươi|hươu|mương|thương|trưa|cưa|lưng|rưng|hương|sương|vương|căn|tăm',
    TX3: 'má|bé|cá|sách|khế|chó|áo|bút|mát|hát|bà|nhà|cò|gà|làng|hòa|bàn|chào|vàng|thuyền|cát|cánh|lá|tháng|sáng|hè|mèo|vườn|trường|đường',
    TX4: 'thỏ|hỏi|vở|cỏ|tổ|bảng|ngủ|khỏe|chữ|vẽ|gỗ|ngã|đũa|sữa|mỗi|võng|lạ|học|bạn|một|đẹp|nặng|lạnh|chị|mẹ|cộng|chợ|vịt|hộp|ngọt',
    TX5: 'đất|nước|biển|trời|lúa|đồng|đỏ|thắm|ngọn|gió|điểm|mười|chuối|bưởi|ruộng|bướm|lượn|kiến|nhện|giếng|xuống|cuốn|truyện|những|chuyện|quyển|diều|chuồn|cưỡi|khuya',
    TU1: 'sân trường|lớp học|bảng đen|phấn trắng|thước kẻ|bút chì|cặp sách|quyển vở|cô giáo|thầy giáo|bạn bè|tiếng trống|giờ ra chơi|thư viện|bài tập|chăm chỉ|học hỏi|điểm mười|góc sân|hàng ghế|mái trường|đèn học|giá sách|phát biểu|đọc sách|tập viết|làm toán|hát múa|cờ đỏ|khăn quàng',
    TU2: 'ông bà|cha mẹ|anh chị|em bé|bữa cơm|căn bếp|phòng khách|chăn ấm|gối êm|đỡ đần|chăm sóc|quây quần|yêu thương|kính trọng|giúp đỡ|quét nhà|rửa bát|tưới cây|gấp quần áo|nấu cơm|kể chuyện|ru ngủ|cây lược|chiếc quạt|đồng hồ|cửa sổ|mâm cơm|tiếng cười|sum họp|hiếu thảo',
    TU3: 'con trâu|đàn gà|chú mèo|con ong|bươm bướm|chuồn chuồn|chim sẻ|cá vàng|con rùa|sóc nâu|hươu sao|cây bàng|cây phượng|hoa sen|hoa cúc|hoa hồng|lá chuối|rễ đa|quả bưởi|quả dừa|bụi tre|cành đào|rau cải|hạt thóc|nụ hoa|chồi non|tổ chim|đàn vịt|ve sầu|đom đóm',
    TU4: 'cánh đồng|dòng sông|bờ đê|con đường|mái đình|giếng nước|cầu tre|lũy tre|làng xóm|phố phường|bến đò|thuyền buồm|biển xanh|bãi cát|ngọn núi|thác nước|ruộng lúa|vườn cây|chợ quê|phiên chợ|hải đảo|đất nước|Tổ quốc|lá cờ|cánh diều|đêm trăng|mùa gặt|khói bếp|gió nồm|bờ biển',
    CAU1: 'Em đi học.|Mẹ nấu cơm chiều.|Bà kể chuyện cho bé nghe.|Trời hôm nay rất đẹp.|Bạn Lan hát rất hay.|Chú mèo nằm sưởi nắng.|Lớp em trồng một cây bàng.|Bố dạy em đi xe đạp.|Đàn vịt bơi trên ao.|Gió thổi mát rượi.|Em thích đọc truyện tranh.|Cô giáo khen cả lớp.|Mặt trời lên sau rặng tre.|Bé Na đang tập viết.|Chúng em xếp hàng vào lớp.|Quyển vở này còn mới.|Nước suối trong veo.|Cánh diều bay cao trên bờ đê.',
    CAU2: 'Sáng nay, em dậy sớm tập thể dục.|Em có bút chì, thước kẻ, cục tẩy.|Mùa hè, tiếng ve kêu râm ran.|Trong vườn, hoa hồng, hoa cúc cùng nở.|Tan học, em về nhà ngay.|Ngoài sân, các bạn đang nhảy dây.|Buổi tối, cả nhà quây quần bên mâm cơm.|Trên cành cây, đôi chim sẻ ríu rít.|Khi trời mưa, em nhớ mặc áo mưa.|Bà em trồng rau cải, rau muống, mồng tơi.|Vì chăm luyện tập, Minh gõ phím rất nhanh.|Dưới ao, đàn cá vàng tung tăng bơi lội.',
    CAU3: 'Bạn tên là gì?|Hôm nay là thứ mấy?|Cảnh đẹp quá!|Bạn có thích đọc sách không?|Ôi, chú cún dễ thương quá!|Mẹ ơi, con làm xong bài rồi!|Ai trực nhật hôm nay?|Vì sao lá cây có màu xanh?|Cả lớp cố lên!|Bao giờ chúng mình đi tham quan?|Quyển sách này của bạn à?|Trăng đêm nay sáng quá!',
    DOAN: [
      'Sáng chủ nhật, em cùng bố ra vườn tưới cây. Luống rau cải xanh mướt, còn đẫm sương đêm. Bố xới đất, em cầm bình nước nhỏ tưới từng gốc. Một chú bướm vàng bay quanh giàn mướp. Em mong mùa này vườn nhà có thật nhiều quả.',
      'Lớp em có một góc thư viện nhỏ. Trên giá có truyện tranh, truyện cổ tích và sách khoa học. Giờ ra chơi, chúng em ngồi đọc rất say sưa. Đọc xong, ai cũng xếp sách ngay ngắn về chỗ cũ. Bạn Minh ghi tên những cuốn đã đọc vào sổ.',
      'Chiều hè, gió từ sông thổi vào mát rượi. Lũ trẻ trong xóm rủ nhau ra bờ đê thả diều. Cánh diều của Nam hình con cá, đuôi dài và mềm. Diều lên cao dần, chỉ còn nhỏ như chiếc lá. Tiếng cười vang khắp triền đê.',
      'Nhà bà ngoại có một cái giếng cũ. Thành giếng phủ rêu xanh, nước trong và mát. Mỗi lần về quê, em thích soi mình xuống mặt nước. Bà bảo giếng này đã có từ thời cụ em. Bây giờ nhà có nước máy, giếng vẫn được giữ gìn cẩn thận.',
      'Trời vừa tạnh mưa, đàn kiến lại nối đuôi nhau đi kiếm mồi. Một chú kiến tha hạt gạo to hơn cả mình. Đi được một đoạn, chú dừng lại nghỉ. Hai chú khác chạy tới, mỗi chú đỡ một bên. Chẳng mấy chốc, hạt gạo đã nằm gọn trong tổ.',
      'Bàn phím máy tính có nhiều phím, mỗi ngón tay phụ trách vài phím. Lúc đầu, em gõ chậm và hay nhìn xuống tay. Mỗi ngày em luyện mười phút, hết hàng này đến hàng khác. Bây giờ, em gõ được cả đoạn văn mà mắt vẫn nhìn màn hình.'
    ]
  };
  function ds(k) { return KHO[k].split('|'); }
  G.taoBai = function (c, b, R) {
    var B = G.CHANG[c].bai[b], i, ra = [], k, dai;
    if (c === 8) return KHO.DOAN[b];
    if (B.moi) {   /* chuỗi phím: nhóm 3–5 chữ, phím mới chiếm phần lớn; mọi phím mới đều xuất hiện nhiều lần */
      var moi = B.moi.split(''), cu = (B.cu || '').split('').filter(Boolean), hang = [], nhom;
      if (moi.length === 2) ra.push(moi[0] + moi[0] + moi[0], moi[1] + moi[1] + moi[1], moi[0] + moi[1] + moi[0] + moi[1]);
      while (ra.length < (B.hoa ? 13 : 16)) {
        dai = B.hoa ? 3 : R.nguyen(3, 5); nhom = '';
        for (i = 0; i < dai; i++) {
          var tuMoi = B.hoa ? i === 0 : !cu.length || R.nguyen(0, 9) < 7; if (tuMoi && !hang.length) hang = R.tron(moi);
          k = tuMoi ? hang.pop() : R.chon(cu); if (nhom.length > 1 && nhom.slice(-2) === k + k) { k = R.chon(moi.concat(cu).filter(function (x) { return x !== k; })); } nhom += k;
        }
        ra.push(nhom);
      }
      return ra.join(' ');
    }
    if (B.tu === 'TINH') { for (i = 0; i < 9; i++) { var x = R.nguyen(10, 60), y = R.nguyen(2, 39), cong = R.nguyen(0, 1); if (!cong && y > x) { k = x; x = y; y = k; } ra.push(x + (cong ? ' + ' : ' - ') + y + ' = ' + (cong ? x + y : x - y)); } return ra.join(' '); }
    if (B.tu === 'TU*') return R.tron(ds('TU1').concat(ds('TU2'), ds('TU3'), ds('TU4'))).slice(0, 14).join(' ');
    var kho = R.tron(ds(B.tu)), gioi = { KHONG_DAU: 11, HOA: 18, DAU_CAU: 8, CAU1: 5, CAU2: 3, CAU3: 5 }[B.tu] || (B.tu.indexOf('TX') === 0 ? 22 : 13);
    return kho.slice(0, gioi).join(' ');
  };
  /* bài riêng cho các phím hay gõ nhầm */
  G.baiRieng = function (phim, R) { var ra = [], cu = 'asdfjkl'.split(''), i, j, s; for (i = 0; i < 16; i++) { s = ''; for (j = 0; j < 4; j++) s += j % 2 === i % 2 || !cu.length ? phim[(i + (j >> 1)) % phim.length] : R.chon(cu); ra.push(s); } return ra.join(' '); };
  goc.TIGP = G;
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
