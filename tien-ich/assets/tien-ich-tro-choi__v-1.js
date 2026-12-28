/* =====================================================================
   TIỆN ÍCH – TRÒ CHƠI ÔN BÀI TRÊN MÀN CHIẾU (gochoctap.vn/tien-ich/tro-choi-on-bai), 27/12/2026
   Phần tính, không đụng trang: đọc câu hỏi từ Excel hoặc văn bản, soát lỗi từng câu, và luật của 4 kiểu chơi viết thành máy trạng thái:
   S = van({ kieu, cau, doi, … }, R) ; S' = buoc(S, { a: 'lệnh', … }) (trả null khi lệnh không hợp lệ, S giữ nguyên nên hoàn tác được).
   Câu hỏi: { loai: 'tn' | 'ds' | 'dien', hoi, lc: [..], dung: chỉ số | true/false | [đáp án chấp nhận], muc: 1 dễ | 2 vừa | 3 khó, giai }
   Kiểm bằng kiem/kiem_tro_choi.py.
   ===================================================================== */
(function () {
  'use strict';
  var G = {};
  G.TOI_DA = 60; G.DIEM = { 1: 10, 2: 20, 3: 30 }; G.HINH = 40; G.MUC = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' }; G.LOAI = { tn: 'Trắc nghiệm', ds: 'Đúng – sai', dien: 'Điền ngắn' };
  G.KIEU = { cua: 'Ô cửa bí mật', chuong: 'Rung chuông vàng', dua: 'Đua đội', qua: 'Hộp quà' };
  function gon(s) { s = String(s == null ? '' : s); return (s.normalize ? s.normalize('NFC') : s).replace(/[\s\u00a0]+/g, ' ').trim(); }
  function boDau(s) { return gon(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  G.gon = gon; G.boDau = boDau;

  /* ---------- Soát và đọc câu hỏi ---------- */
  G.loiCau = function (c) {   /* '' khi câu dùng được */
    if (!c || !gon(c.hoi)) return 'chưa có câu hỏi'; if (gon(c.hoi).length > 300) return 'câu hỏi dài quá 300 chữ';
    if (c.loai === 'tn') { var l = (c.lc || []).map(gon); if (l.length < 2) return 'cần ít nhất 2 lựa chọn'; if (l.length > 6) return 'có quá 6 lựa chọn'; if (l.some(function (x) { return !x; })) return 'có lựa chọn để trống'; if (l.some(function (x, i) { return l.indexOf(x) !== i; })) return 'có hai lựa chọn giống nhau'; if (typeof c.dung !== 'number' || !(c.dung >= 0 && c.dung < l.length && c.dung % 1 === 0)) return 'chưa chọn đáp án đúng'; }
    else if (c.loai === 'ds') { if (c.dung !== true && c.dung !== false) return 'chưa chọn Đúng hay Sai'; } else if (c.loai === 'dien') { if (!Array.isArray(c.dung) || !c.dung.length || c.dung.some(function (x) { return !gon(x); })) return 'chưa có đáp án'; } else return 'loại câu không đọc được';
    return '';
  };
  function docMuc(s) { s = boDau(s); if (/^(1|de|nhan biet|nb|muc 1)\b/.test(s)) return 1; if (/^(2|vua|trung binh|thong hieu|th|tb|ket noi|muc 2)\b/.test(s)) return 2; if (/^(3|4|kho|van dung|vd|nang cao|muc 3|muc 4)\b/.test(s)) return 3; return 0; }
  function docDs(s) { s = boDau(s); return /^(dung|d|true|x|co)$/.test(s) ? true : /^(sai|s|false|khong)$/.test(s) ? false : null; }
  G.docMuc = docMuc; G.docDs = docDs;
  function oSo(s) { s = gon(s); if (/^-?\d+\.\d+$/.test(s) && !/^\d{1,3}(\.\d{3})+$/.test(s)) s = String(+(+s).toFixed(8)).replace('.', ','); return s; }   /* số lẻ lấy từ Excel viết theo kiểu Việt Nam */
  /* ghép một câu từ các phần rời; tự nhận loại câu khi không ghi */
  G.ghepCau = function (p) {
    var lc = (p.lc || []).map(oSo), da = oSo(p.dap), loai = boDau(p.loai || ''), c = { loai: '', hoi: gon(p.hoi), lc: [], dung: null, muc: docMuc(p.muc || '') || 1, giai: gon(p.giai) }, i; while (lc.length && !lc[lc.length - 1]) lc.pop(); var co = lc.filter(function (x) { return x; });
    if (/^(trac nghiem|tn|chon)/.test(loai)) c.loai = 'tn'; else if (/^(dung|ds|d.?s)/.test(loai)) c.loai = 'ds'; else if (/^(dien|dn|tra loi ngan|tu luan)/.test(loai)) c.loai = 'dien'; else c.loai = co.length === 2 && docDs(co[0]) === true && docDs(co[1]) === false ? 'ds' : co.length ? 'tn' : docDs(da) !== null ? 'ds' : 'dien';
    if (c.loai === 'tn') { c.lc = lc; i = -1; var m = da.match(/^([A-Fa-f])[.):]?$/); if (p.sao != null) i = p.sao; else { i = lc.indexOf(da); if (i < 0 && m) i = m[1].toUpperCase().charCodeAt(0) - 65; if (i < 0 && /^[A-Fa-f][.):]\s*\S/.test(da)) i = da.toUpperCase().charCodeAt(0) - 65; if (i < 0 && da) lc.forEach(function (x, k) { if (boDau(x) === boDau(da)) i = k; }); } c.dung = i >= 0 && i < lc.length ? i : null; }
    else if (c.loai === 'ds') { if (p.sao != null) c.dung = p.sao === 0; else { c.dung = docDs(da); if (c.dung === null && co.length === 2 && /^[ab]$/i.test(da)) c.dung = /a/i.test(da); } } else c.dung = da.split(/\s*[|]\s*/).map(gon).filter(function (x) { return x; });
    return c;
  };
  function lyDo(c, p) { var l = G.loiCau(c); if (l === 'chưa chọn đáp án đúng') return gon(p.dap) ? 'đáp án “' + gon(p.dap) + '” không có trong các lựa chọn' : 'chưa có đáp án'; if (l === 'chưa chọn Đúng hay Sai') return gon(p.dap) ? 'đáp án phải là Đúng hoặc Sai' : 'chưa có đáp án'; return l; }
  /* Bảng (Excel, CSV): hàng tiêu đề nhận theo tên cột; không có tiêu đề thì theo thứ tự Câu hỏi, A, B, C, D, Đáp án, Mức, Giải thích */
  G.docBang = function (hang) {
    var cot = null, tu = 0, ds = [], loi = [], thua = 0, i, j; hang = (hang || []).map(function (h) { return (h || []).map(gon); });
    for (i = 0; i < Math.min(hang.length, 12) && !cot; i++) { var t = {}, h = hang[i].map(boDau); h.forEach(function (x, k) { if (/^(noi dung )?cau hoi|^noi dung|^de bai|^question/.test(x) && t.hoi == null) t.hoi = k; else if (/^(loai|dang|kieu)/.test(x) && t.loai == null) t.loai = k; else if (/^(phuong an |lua chon |dap an )?[a-f]$/.test(x)) { t.lc = t.lc || []; t.lc[x.charCodeAt(x.length - 1) - 97] = k; } else if (/^(dap an|tra loi|answer|dung)/.test(x) && t.dap == null) t.dap = k; else if (/^(muc|do kho)/.test(x) && t.muc == null) t.muc = k; else if (/^(giai|loi giai|ghi chu)/.test(x) && t.giai == null) t.giai = k; }); if (t.hoi != null && (t.dap != null || t.lc)) { cot = t; tu = i + 1; } }
    if (!cot) { var rong = Math.max.apply(null, hang.map(function (h) { return h.length; }).concat([0])), dau = 0; if (hang.length && hang.filter(function (h) { return h.length; }).every(function (h) { return /^\d{0,3}\.?$/.test(h[0] || ''); })) dau = 1; cot = rong - dau >= 6 ? { hoi: dau, lc: [dau + 1, dau + 2, dau + 3, dau + 4], dap: dau + 5, muc: dau + 6, giai: dau + 7 } : { hoi: dau, dap: dau + 1, muc: dau + 2, giai: dau + 3 }; }
    for (i = tu; i < hang.length; i++) { var o = hang[i], g = function (k) { return k == null ? '' : o[k] || ''; }; if (!o.some(function (x) { return x; })) continue; var p = { hoi: g(cot.hoi), loai: g(cot.loai), lc: (cot.lc || []).map(g), dap: g(cot.dap), muc: g(cot.muc), giai: g(cot.giai) }; for (j = 0; j < p.lc.length; j++) if (p.lc[j] == null) p.lc[j] = ''; if (!p.hoi && !p.dap && !p.lc.some(function (x) { return x; })) continue; var c = G.ghepCau(p), l = lyDo(c, p); if (l) loi.push({ dong: i + 1, ly: l, hoi: p.hoi }); else if (ds.length >= G.TOI_DA) thua++; else ds.push(c); }
    return { cau: ds, loi: loi, thua: thua };
  };
  /* Văn bản: "Câu 1: …", các dòng "A. …", dấu * trước hoặc sau lựa chọn đúng, hoặc dòng "Đáp án: B"; có thể thêm "Mức: vừa", "Giải thích: …". Không đánh số thì mỗi câu cách nhau một dòng trống */
  G.docVan = function (t) {
    var dong = String(t).replace(/\r/g, '').split('\n'), so = dong.some(function (d) { return /^\s*(câu|bài)\s*(hỏi\s*)?\d+\s*[.:)\-–]?/i.test(d.normalize ? d.normalize('NFC') : d); }), so2 = !so && dong.some(function (d) { return /^\s*\d{1,2}\s*[.)]\s+\S/.test(d); }), ds = [], p = null, ra = { cau: [], loi: [], thua: 0 };
    function moi(hoi, i) { p = { hoi: hoi || '', lc: [], dap: '', muc: '', giai: '', dong: i + 1 }; ds.push(p); }
    dong.forEach(function (d0, i) {
      var d = gon(d0), m; if (!d) { if (!so && !so2) p = null; return; }
      if (so && (m = d.match(/^(?:câu|bài)\s*(?:hỏi\s*)?\d+\s*[.:)\-–]?\s*(.*)$/i))) { moi(m[1], i); return; } if (so2 && (m = d.match(/^\d{1,2}\s*[.)]\s+(.*)$/))) { moi(m[1], i); return; }
      if (!p) { if (so || so2) return; moi('', i); }
      if ((m = d.match(/^(?:đáp án|đ\/a|đa|trả lời)\s*(?:đúng)?\s*[:=\-]\s*(.*)$/i))) { p.dap = m[1]; return; } if ((m = d.match(/^(?:mức|mức độ|độ khó)\s*[:=\-]\s*(.*)$/i))) { p.muc = m[1]; return; } if ((m = d.match(/^(?:giải thích|lời giải|giải)\s*[:=\-]\s*(.*)$/i))) { p.giai = m[1]; return; }
      if (/^\*?\s*[A-Fa-f]\s*[.)]\s*\S/.test(d) && (p.hoi || p.lc.length)) { d.split(/\s+(?=\*?\s?[B-F]\s?[.)]\s)/).forEach(function (x) { var q = x.match(/^(\*?)\s*([A-Fa-f])\s*[.)]\s*(.*?)\s*(\*?)$/); if (!q) return; if (q[1] || q[4]) p.sao = p.lc.length; p.lc.push(q[3]); }); return; }
      if (p.lc.length) p.lc[p.lc.length - 1] += ' ' + d; else p.hoi = p.hoi ? p.hoi + ' ' + d : d;
    });
    ds.forEach(function (p) { var c = G.ghepCau(p), l = lyDo(c, p); if (l) ra.loi.push({ dong: p.dong, ly: l, hoi: p.hoi }); else if (ra.cau.length >= G.TOI_DA) ra.thua++; else ra.cau.push(c); }); return ra;
  };
  G.dapChu = function (c) { return c.loai === 'tn' ? String.fromCharCode(65 + c.dung) + '. ' + c.lc[c.dung] : c.loai === 'ds' ? (c.dung ? 'Đúng' : 'Sai') : c.dung[0]; };
  G.COT = ['Câu hỏi', 'Loại', 'A', 'B', 'C', 'D', 'E', 'F', 'Đáp án', 'Mức', 'Giải thích'];
  G.raBang = function (ds) { return [G.COT].concat(ds.map(function (c) { var l = [0, 1, 2, 3, 4, 5].map(function (i) { return c.loai === 'tn' ? c.lc[i] || '' : ''; }); return [c.hoi, G.LOAI[c.loai]].concat(l, [c.loai === 'tn' ? String.fromCharCode(65 + c.dung) : c.loai === 'ds' ? (c.dung ? 'Đúng' : 'Sai') : c.dung.join(' | '), G.MUC[c.muc], c.giai || '']); })); };
  G.raVan = function (ds) { return ds.map(function (c, i) { return 'Câu ' + (i + 1) + ': ' + c.hoi + (c.loai === 'tn' ? '\n' + c.lc.map(function (x, k) { return String.fromCharCode(65 + k) + '. ' + x; }).join('\n') : '') + '\nĐáp án: ' + (c.loai === 'tn' ? String.fromCharCode(65 + c.dung) : c.loai === 'ds' ? (c.dung ? 'Đúng' : 'Sai') : c.dung.join(' | ')) + '\nMức: ' + G.MUC[c.muc].toLowerCase() + (c.giai ? '\nGiải thích: ' + c.giai : ''); }).join('\n\n'); };

  /* ---------- Luật chơi ---------- */
  /* lưới ô cho n ô trên khung rộng W cao H: ô to nhất có thể, tỉ lệ ngang : cao từ .8 tới 1.9 */
  G.luoi = function (n, W, H, khe) { var tot = null; khe = khe || 0; for (var c = 1; c <= n; c++) { var r = Math.ceil(n / c), w = (W - khe * (c - 1)) / c, h = (H - khe * (r - 1)) / r, d = Math.min(w, h * 1.9) * Math.min(h, w / .8) - (c * r - n) * .02 * w * h; if (w > 0 && h > 0 && (!tot || d > tot.d)) tot = { c: c, r: r, d: d }; } return [tot.c, tot.r]; };
  /* phần thưởng trong hộp quà */
  G.QUA = { c10: '+10 điểm', c20: '+20 điểm', c30: '+30 điểm', doi: 'Nhân đôi điểm câu này', luot: 'Thêm một lượt', tang: 'Tặng đội ít điểm nhất 10 điểm' };
  G.chiaQua = function (n, R) { var m = ['c10', 'c20', 'c10', 'doi', 'c30', 'luot', 'c10', 'tang', 'c20', 'c10'], a = []; for (var i = 0; i < n; i++) a.push(m[i % m.length]); return R.tron(a); };
  /* độ dài đường đua: đội trả lời đúng khoảng bảy phần mười số câu là tới đích */
  G.duong = function (cau) { var t = cau.reduce(function (a, c) { return a + c.muc; }, 0); return Math.max(3, Math.min(30, Math.round(t * .7))); };
  /* o: { kieu, cau: [câu đã soát], doi: [tên đội], n: số câu dùng, si: số bạn mỗi đội (rung chuông), cuop: cho cướp điểm, tron: trộn thứ tự } */
  G.van = function (o, R) {
    var c = o.cau.map(function (x) { return JSON.parse(JSON.stringify(x)); }), n = Math.min(o.n || c.length, c.length), S; if (!n || !G.KIEU[o.kieu] || !o.doi.length) return null; if (o.tron !== false) c = R.tron(c); c = c.slice(0, n);
    if (o.kieu === 'chuong') c = c.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return a[0].muc - b[0].muc || a[1] - b[1]; }).map(function (x) { return x[0]; });
    S = { kieu: o.kieu, cau: c, doi: o.doi.map(function (t) { return { ten: t, diem: 0 }; }), cuopDuoc: !!o.cuop && o.doi.length > 1, i: null, da: 0, luot: 0, pha: 'chon' };
    if (o.kieu === 'cua' || o.kieu === 'qua') { S.o = c.map(function () { return 0; }); S.tl = null; S.sai = []; S.kq = ''; S.chon = null; } if (o.kieu === 'cua') { S.hinh = false; S.doan = []; S.luotHinh = null; } if (o.kieu === 'qua') { S.qua = G.chiaQua(n, R); S.mo = false; S.them = false; }
    if (o.kieu === 'chuong') { S.doi.forEach(function (d) { d.si = d.con = Math.max(1, o.si || 8); }); S.cuu = false; S.i = 0; S.pha = 'hoi'; } if (o.kieu === 'dua') { S.doi.forEach(function (d) { d.vt = 0; }); S.dich = G.duong(c); S.i = 0; S.pha = 'hoi'; } return S;
  };
  function het(S) { S.pha = 'het'; S.i = null; return S; }
  function tangDiem(S, d, v) { S.doi[d].diem += v; }
  G.itNhat = function (S, tru) { var k = -1; S.doi.forEach(function (d, i) { if (i !== tru && (k < 0 || d.diem < S.doi[k].diem)) k = i; }); return k; };
  G.dungCau = function (c, x) { return c.loai === 'tn' ? x === c.dung : c.loai === 'ds' ? (x === 0) === c.dung : null; };   /* câu đúng – sai: lựa chọn 0 là Đúng, 1 là Sai */
  G.buoc = function (S0, L) {
    var S = JSON.parse(JSON.stringify(S0)), c = S.i == null ? null : S.cau[S.i], nd = S.doi.length, a = L.a, d, v;
    if (a === 'suaDiem') { if (!(L.doi >= 0 && L.doi < nd) || !L.v) return null; S.doi[L.doi].diem = Math.max(0, S.doi[L.doi].diem + L.v); return S; } if (S.pha === 'het') return null; if (a === 'ketThuc') return het(S);
    if (S.kieu === 'cua' || S.kieu === 'qua') {
      if (a === 'mo') { if (S.pha !== 'chon' || S.o[L.o] !== 0) return null; S.i = L.o; S.pha = 'hoi'; S.tl = S.luot; S.sai = []; S.kq = ''; S.chon = null; S.mo = false; return S; }
      if (a === 'traLoi' || a === 'cham') { if (S.pha !== 'hoi') return null; if (a === 'traLoi') { if (c.loai === 'dien' || !(L.k >= 0 && L.k < (c.loai === 'ds' ? 2 : c.lc.length))) return null; if (S.daChon && S.daChon.indexOf(L.k) >= 0) return null; v = G.dungCau(c, L.k); S.chon = L.k; } else v = !!L.dung;
        if (v) { S.duoc = G.DIEM[c.muc] / (S.sai.length ? 2 : 1); tangDiem(S, S.tl, S.duoc); S.o[S.i] = 1; S.kq = 'dung'; S.pha = 'dap'; S.da++; } else { S.sai.push(S.tl); if (a === 'traLoi') S.daChon = (S.daChon || []).concat([L.k]); var hetLc = c.loai === 'ds' || (c.loai === 'tn' && S.daChon && S.daChon.length >= c.lc.length - 1); if (S.cuopDuoc && S.sai.length < nd && !hetLc) S.pha = 'cuop'; else { S.o[S.i] = 2; S.kq = 'khong'; S.pha = 'dap'; S.da++; } } return S; }
      if (a === 'cuop') { if (S.pha !== 'cuop' || !(L.doi >= 0 && L.doi < nd) || S.sai.indexOf(L.doi) >= 0) return null; S.tl = L.doi; S.chon = null; S.pha = 'hoi'; return S; } if (a === 'thoi') { if (S.pha !== 'cuop' && S.pha !== 'hoi') return null; S.o[S.i] = 2; S.kq = 'khong'; S.pha = 'dap'; S.da++; return S; }
      if (a === 'moQua') { if (S.kieu !== 'qua' || S.pha !== 'dap' || S.kq !== 'dung' || S.mo) return null; S.mo = true; v = S.qua[S.i]; if (/^c\d/.test(v)) tangDiem(S, S.tl, +v.slice(1)); else if (v === 'doi') tangDiem(S, S.tl, S.duoc); else if (v === 'luot') S.them = true; else if (v === 'tang') { d = G.itNhat(S, S.tl); if (d >= 0) { tangDiem(S, d, 10); S.tangCho = d; } else tangDiem(S, S.tl, 10); } return S; }
      if (a === 'doanHinh') { if (S.kieu !== 'cua' || S.pha !== 'chon' || S.hinh || !(L.doi >= 0 && L.doi < nd) || S.doan.indexOf(L.doi) >= 0) return null; S.doan.push(L.doi); if (L.dung) { S.hinh = true; S.luotHinh = L.doi; tangDiem(S, L.doi, G.HINH); } return S; }
      if (a === 'tiep') { if (S.pha !== 'dap' || (S.kieu === 'qua' && S.kq === 'dung' && !S.mo)) return null; S.i = null; S.tl = null; delete S.daChon; delete S.duoc; delete S.tangCho; if (S.them) S.them = false; else S.luot = (S.luot + 1) % nd; S.pha = 'chon'; return S.o.every(function (x) { return x; }) ? het(S) : S; }
      return null;
    }
    /* rung chuông vàng, đua đội: cả lớp cùng trả lời từng câu */
    if (a === 'hien') { if (S.pha !== 'hoi') return null; S.pha = 'dap'; return S; }
    if (a === 'ghi') { if (S.pha !== 'dap' || !Array.isArray(L.dung) || L.dung.length !== nd) return null; if (S.kieu === 'chuong') { if (L.dung.some(function (x, i) { return !(x >= 0 && x <= S.doi[i].con && x % 1 === 0); })) return null; L.dung.forEach(function (x, i) { S.doi[i].con = x; S.doi[i].diem += x * c.muc; }); } else L.dung.forEach(function (x, i) { if (x) { S.doi[i].vt = Math.min(S.dich, S.doi[i].vt + c.muc); S.doi[i].diem += G.DIEM[c.muc]; } }); S.ghi = L.dung; S.pha = 'ghi'; S.da++; return S; }
    if (a === 'cuu') { if (S.kieu !== 'chuong' || S.pha !== 'ghi' || S.cuu || S.i >= S.cau.length - 1 || S.doi.every(function (d) { return d.con === d.si; })) return null; S.cuu = true; S.doi.forEach(function (d) { d.con = d.si; }); return S; }
    if (a === 'tiep') { if (S.pha !== 'ghi') return null; if (S.i >= S.cau.length - 1 || (S.kieu === 'dua' && S.doi.some(function (d) { return d.vt >= S.dich; })) || (S.kieu === 'chuong' && S.doi.every(function (d) { return !d.con; }))) return het(S); S.i++; S.pha = 'hoi'; delete S.ghi; return S; }
    return null;
  };
  /* xếp hạng: [{ i, hang, ten, diem, phu }], đồng hạng khi mọi tiêu chí bằng nhau. Rung chuông: số bạn còn lại rồi điểm; đua: vị trí rồi điểm; còn lại: điểm */
  G.xepHang = function (S) { function khoa(d) { return S.kieu === 'chuong' ? [d.con, d.diem] : S.kieu === 'dua' ? [d.vt, d.diem] : [d.diem, 0]; } var a = S.doi.map(function (d, i) { return { i: i, ten: d.ten, diem: d.diem, k: khoa(d) }; }).sort(function (x, y) { return y.k[0] - x.k[0] || y.k[1] - x.k[1] || x.i - y.i; }); a.forEach(function (x, j) { x.hang = j && a[j - 1].k[0] === x.k[0] && a[j - 1].k[1] === x.k[1] ? a[j - 1].hang : j + 1; }); return a; };

  /* ---------- Bộ câu hỏi ví dụ ---------- */
  function tn(m, h, l, d, g) { return { loai: 'tn', hoi: h, lc: l, dung: d, muc: m, giai: g || '' }; } function ds(m, h, d, g) { return { loai: 'ds', hoi: h, lc: [], dung: d, muc: m, giai: g || '' }; } function dn(m, h, d, g) { return { loai: 'dien', hoi: h, lc: [], dung: [].concat(d), muc: m, giai: g || '' }; }
  G.VI_DU = [
    { ten: 'Toán lớp 3', cau: [tn(1, '7 × 8 = ?', ['54', '56', '63', '48'], 1), tn(1, '45 : 5 = ?', ['8', '7', '9', '6'], 2), ds(1, 'Số liền sau của 999 là 1000.', true, '999 + 1 = 1000'), dn(1, '1 giờ = … phút', '60'), tn(2, 'Hình vuông có cạnh 6 cm. Chu vi hình vuông là bao nhiêu?', ['24 cm', '36 cm', '12 cm', '18 cm'], 0, '6 × 4 = 24 (cm)'), ds(2, '1 km = 100 m.', false, '1 km = 1000 m'), tn(2, 'Số bé nhất có bốn chữ số khác nhau là số nào?', ['1000', '1234', '1032', '1023'], 3), dn(2, 'Số cần điền: 36 : … = 4', '9', '36 : 4 = 9'), tn(2, 'Một phần tư của 20 quả cam là mấy quả?', ['4 quả', '5 quả', '6 quả', '10 quả'], 1, '20 : 4 = 5 (quả)'), tn(3, 'Có 25 quyển vở, mỗi bạn được 4 quyển. Có nhiều nhất mấy bạn được nhận đủ, còn thừa mấy quyển?', ['5 bạn, thừa 5 quyển', '6 bạn, thừa 2 quyển', '6 bạn, thừa 1 quyển', '7 bạn, thừa 1 quyển'], 2, '25 : 4 = 6 (dư 1)'), dn(3, 'Hình chữ nhật dài 9 cm, rộng 5 cm. Diện tích là … cm²', '45', '9 × 5 = 45 (cm²)'), tn(3, 'Lan có 15 viên bi, Nam có gấp 3 lần Lan. Cả hai bạn có bao nhiêu viên bi?', ['60 viên', '45 viên', '30 viên', '50 viên'], 0, '15 × 3 = 45; 15 + 45 = 60 (viên)')] },
    { ten: 'Tiếng Việt lớp 4', cau: [tn(1, 'Từ nào là danh từ?', ['chạy', 'quyển sách', 'đẹp', 'nhanh'], 1), tn(1, 'Từ nào viết đúng chính tả?', ['xạch xẽ', 'sạch xẽ', 'xạch sẽ', 'sạch sẽ'], 3), ds(1, 'Tên riêng của người Việt Nam được viết hoa chữ cái đầu của mỗi tiếng.', true), dn(1, 'Điền tiếng còn thiếu: Đi một ngày đàng, học một … khôn.', 'sàng'), tn(2, 'Trạng ngữ trong câu “Mùa xuân, cây cối đâm chồi nảy lộc.” là gì?', ['Mùa xuân', 'cây cối', 'đâm chồi', 'nảy lộc'], 0), tn(2, 'Chủ ngữ trong câu “Những chú chim hót líu lo.” là gì?', ['hót líu lo', 'líu lo', 'Những chú chim', 'chú'], 2), ds(2, '“Chăm chỉ” là tính từ.', true), tn(2, 'Câu nào có hình ảnh nhân hóa?', ['Mặt trời mọc ở đằng đông.', 'Ông mặt trời thức dậy.', 'Mặt trời tỏa nắng.', 'Mặt trời tròn như quả bóng.'], 1, 'Mặt trời được gọi là “ông” và biết “thức dậy” như người.'), tn(2, 'Từ nào có nghĩa giống từ “dũng cảm”?', ['nhút nhát', 'hiền lành', 'chăm chỉ', 'gan dạ'], 3), dn(2, 'Điền tiếng còn thiếu: Có công mài sắt, có ngày nên …', 'kim'), tn(3, 'Dấu câu nào đặt ở đầu dòng để đánh dấu lời nói của nhân vật?', ['dấu gạch ngang', 'dấu chấm than', 'dấu chấm phẩy', 'dấu chấm hỏi'], 0), tn(3, 'Từ nào là từ láy?', ['bánh kẹo', 'sông núi', 'lấp lánh', 'quần áo'], 2)] },
    { ten: 'Khoa học, Lịch sử và Địa lí lớp 5', cau: [tn(1, 'Thủ đô của nước ta là thành phố nào?', ['Huế', 'Hà Nội', 'Đà Nẵng', 'Hải Phòng'], 1), ds(1, 'Quần đảo Hoàng Sa thuộc thành phố Đà Nẵng.', true), tn(1, 'Chất khí nào trong không khí cần cho sự thở của con người?', ['ô-xi', 'ni-tơ', 'các-bô-níc', 'khói'], 0), dn(1, 'Quốc khánh nước ta là ngày … tháng 9.', '2'), tn(2, 'Chiến thắng Điện Biên Phủ diễn ra năm nào?', ['1930', '1945', '1954', '1975'], 2), tn(2, 'Đỉnh núi nào cao nhất nước ta?', ['Bà Đen', 'Yên Tử', 'Ba Vì', 'Phan-xi-păng'], 3), ds(2, 'Cây khoai tây có thể mọc lên từ củ.', true), tn(2, 'Ai đọc bản Tuyên ngôn Độc lập ngày 2 tháng 9 năm 1945?', ['Võ Nguyên Giáp', 'Chủ tịch Hồ Chí Minh', 'Trường Chinh', 'Phạm Văn Đồng'], 1), dn(2, 'Từ ngày 1 tháng 7 năm 2025, cả nước có … tỉnh, thành phố.', '34'), tn(3, 'Năm 938, ai chỉ huy quân ta đánh thắng quân Nam Hán trên sông Bạch Đằng?', ['Lê Hoàn', 'Trần Hưng Đạo', 'Đinh Bộ Lĩnh', 'Ngô Quyền'], 3), tn(3, 'Sau khi thụ tinh, bộ phận nào của hoa phát triển thành quả?', ['bầu nhụy', 'cánh hoa', 'đài hoa', 'nhị hoa'], 0), tn(3, 'Muốn tách muối ra khỏi nước muối, ta làm cách nào?', ['dùng nam châm', 'lọc qua giấy lọc', 'làm bay hơi nước', 'để lắng'], 2)] }
  ];

  if (typeof window !== 'undefined') window.TITC = G; if (typeof module !== 'undefined' && module.exports) module.exports = G;
})();
