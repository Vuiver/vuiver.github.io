/* =====================================================================
   TIẾNG ANH LỚP 1–5 (Global Success): KHO DẠNG BÀI BÁM SÁCH, PHẦN DÙNG CHUNG (27/12/2026)
   - Dữ liệu từng lớp ở tieng-anh-dang-lop-N.js: TiengAnhDang.khai(N, {...}) gồm từ, mẫu câu, âm, bài đọc của từng Unit.
   - Tệp này sinh câu hỏi theo đúng các dạng bài trong sách (Listen and tick, Look, complete and read, Read and match…), xếp lượt luyện,
     bài kiểm tra ôn tập, bài thi học kỳ. Hình lấy ở /assets/ta/<tên>.svg (tools/tieng-anh/hinh).
   - Dùng ở: trang /tieng-anh-lop-N (tieng-anh-bai-tap.js), phiếu bài tập /phieu-bai-tap, và khi dựng Đề kiểm tra, Đề cương bằng Node (tools/tieng-anh).
   Không đụng tới DOM. T.hat(chuỗi) đặt hạt ngẫu nhiên để dựng lại được đúng bộ câu cũ; T.hat() trả về ngẫu nhiên thường.
   ===================================================================== */
(function (w) {
  'use strict';
  const T = w.TiengAnhDang = { kho: {} };

  /* ===================== NGẪU NHIÊN ===================== */
  let _r = Math.random;
  function bam(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  T.hat = function (s) {
    if (s === undefined || s === null) { _r = Math.random; return; }
    let a = bam(String(s)) || 1;
    _r = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  };
  const nn = (a, b) => a + Math.floor(_r() * (b - a + 1));
  const lay = (ds) => ds[Math.floor(_r() * ds.length)];
  const co = (p) => _r() < (p === undefined ? .5 : p);
  const tron = (ds) => { ds = ds.slice(); for (let i = ds.length - 1; i > 0; i--) { const j = Math.floor(_r() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; } return ds; };
  const mau = (ds, n) => tron(ds).slice(0, n);
  const boDau = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');
  const hoa = (s) => { const i = s.search(/[A-Za-zÀ-ỹ]/); return i < 0 || i > 1 ? s : s.slice(0, i) + s.charAt(i).toUpperCase() + s.slice(i + 1); };

  /* ===================== TÊN, ĐẠI TỪ ===================== */
  const TEN = { he: ['Nam', 'Minh', 'Phong', 'Khoa', 'Tom', 'Peter', 'Jack', 'Tony', 'David', 'Alex'], she: ['Mai', 'Lan', 'Linh', 'Vy', 'Emma', 'Anna', 'Kate', 'Lily', 'Sue', 'Nga'] };
  const DT = {
    he: { He: 'He', he: 'he', His: 'His', his: 'his', him: 'him', boy: 'boy', B: 'Bạn ấy', A: 'Anh ấy', nu: 'nam' },
    she: { He: 'She', he: 'she', His: 'Her', his: 'her', him: 'her', boy: 'girl', B: 'Bạn ấy', A: 'Cô ấy', nu: 'nu' }
  };
  const SO_CHU = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

  /* ===================== KHAI BÁO DỮ LIỆU =====================
     khai(lop, { unit: [ { so, ten, ky, tu, mau, am, doc, noi, viet } … ] })
       tu:  'en|nghĩa|tên hình|nhóm; …'  (nhóm: animal, food…; bỏ trống nếu không dùng cho câu "từ khác loại")
       mau: [{ h: câu hỏi, d: câu trả lời, v: [nghĩa câu hỏi, nghĩa câu trả lời], ds: 'chỗ trống|nghĩa|hình; …', k: ['h:từ:sai,sai', 'd:từ:sai,sai'], l: 'quy tắc' }]
            chỗ trống {1}, {2} (trong ds ngăn bằng ~); {He} {he} {his} {him} theo nam/nữ của hình; {N} {M}: tên bạn; hình có dấu * thì thay bằng nam/nu
            yn: 1 → câu hỏi Yes/No: y, n là hai câu trả lời, vy, vn là nghĩa;  chỉ có d: câu kể, không có câu hỏi
     Danh sách hình trong một mẫu phải phân biệt được với nhau khi nhìn. */
  const tach = (s, c) => String(s || '').split(c).map((x) => x.trim()).filter((x) => x !== '');
  T.khai = function (lop, K) {
    K.lop = lop;
    K.unit.forEach((u) => {
      u.lop = lop;
      u.tu = tach(u.tu, ';').map((x) => { const p = x.split('|').map((y) => y.trim()); return { en: p[0], vi: p[1], anh: p[2] || '', nhom: p[3] || '', u: u.so }; });
      u.mau = (u.mau || []).map((m, i) => {
        m.i = i; m.u = u.so;
        m.ds = tach(m.ds, ';').map((x) => { const p = x.split('|').map((y) => y.trim()); const a = (p[2] || '').split('@'); return { o: p[0].split('~').map((y) => y.trim()), v: (p[1] || '').split('~').map((y) => y.trim()), anh: a[0], g: a[1] || '' }; });
        m.oD = /\{\d?\}/.test(m.d || '') ? 1 : 0;      // chỗ trống nằm ở câu trả lời; 0: nằm ở câu hỏi (Where are the shoes? – Over there.)
        m.k = (m.k || []).map((x) => { const p = x.split(':'); return { o: p[0], tu: p[1], sai: p[2].split(',').map((y) => y.trim()) }; });
        m.gt = /\{(He|he|His|his|him|N)\}/.test([m.h, m.d, m.y, m.n].join(' ')) || m.ds.some((d) => d.anh.indexOf('*') >= 0) ? 1 : 0;
        return m;
      });
      u.doc = u.doc || []; u.am = u.am || [];
    });
    T.kho[lop] = K;
    return K;
  };
  T.unit = (lop, so) => T.kho[lop].unit.find((u) => u.so === so);

  /** Thay chỗ trống trong câu mẫu */
  function dienTho(s, c, vi) {
    if (!s) return '';
    const o = vi ? c.v : c.o, g = DT[c.g];
    const giua = (x, vt) => (vi && vt > 0 && x !== 'Chủ nhật' && /^\p{Lu}\p{Ll}*\s+\p{Ll}/u.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);      // nghĩa đứng giữa câu thì viết thường
    return s.replace(/\{(\w*)\}/g, (m, k, vt) => k === '' || /^\d$/.test(k) ? (o[(+k || 1) - 1] !== undefined ? giua(o[(+k || 1) - 1], vt) : '') : k === 'N' ? c.N : k === 'M' ? c.M : g[k] !== undefined ? (vt > 0 && (k === 'A' || k === 'B') ? g[k].charAt(0).toLowerCase() + g[k].slice(1) : g[k]) : m);
  }
  const dien = (s, c, vi) => hoa(dienTho(s, c, vi));
  /** Một câu mẫu cụ thể: mẫu m, mục thứ i, nam hay nữ. y: với câu Yes/No, true = đúng với hình */
  function the(m, it, g, y, itHoi) {
    g = it.g || g || (co() ? 'he' : 'she');
    const c = { m: m, it: it, g: g, o: (itHoi || it).o, v: (itHoi || it).v, N: lay(TEN[g]) };
    do { c.M = lay(TEN[co() ? 'he' : 'she']); } while (c.M === c.N);
    c.anh = it.anh.replace(/\*/g, DT[g].nu);
    c.h = dien(m.h, c); c.vh = dien((m.v || [])[0], c, 1);
    if (m.yn) { c.y = y; c.d = dien(y ? m.y : m.n, c); c.vd = dien(y ? m.vy || 'Đúng vậy.' : m.vn || 'Không phải.', c, 1); }
    else { c.d = dien(m.d, c); c.vd = dien((m.v || [])[1], c, 1); }
    return c;
  }
  const cauDayDu = (c) => (c.h && c.h !== '' ? c.h + ' – ' + c.d : c.d);
  const nghiaDayDu = (c) => (c.vh ? c.vh + ' – ' + c.vd : c.vd);
  const loiThoai = (c) => (c.h ? [['A', c.h], ['B', c.d]] : [['', c.d]]);
  const chinh = (c) => (c.m.oD || !c.h ? c.d : c.h);          // câu có từ cần hỏi
  const phu = (c) => (c.m.oD ? c.h : '');                      // câu hỏi đứng trước (nếu từ cần hỏi nằm ở câu trả lời)
  const coHinh = (m) => m.ds.length >= 2 && !!m.ds[0].anh && !m.kh;
  const cham = '_____';

  /* ===================== KHUÔN CÂU HỎI =====================
     { ma: tên dạng, de: lời dặn tiếng Anh như sách, dv: lời dặn tiếng Việt, loai, nghe: [[người, câu]…], anh: [tên hình…], cau: câu lớn, pa: [{t, a}], dung, gt, muc, u, khoa }
     loai: chon (chọn một phương án) · so (đánh số tranh) · xep (xếp từ thành câu) · chu (điền/xếp chữ cái) · go (gõ từ) · noi (nối cặp) · khung (đoạn văn nhiều chỗ trống) · oc (tìm từ trong ô chữ) */
  function cau(ma, de, dv, muc, u, o) {
    const q = Object.assign({ ma: ma, de: de, dv: dv, muc: muc, u: u, loai: 'chon' }, o);
    q.khoa = [q.ma.replace(/\d$/, ''), q.cau || '', JSON.stringify(q.nghe || ''), (q.anh || []).join(), q.loai === 'chon' ? (q.pa[q.dung].t || '') + (q.pa[q.dung].a || '') : JSON.stringify(q.dap || q.dung || ''), q.doan ? q.doan.v.join(' ') : ''].join('|').toLowerCase();
    return q;
  }
  /** Phương án: dung là phương án đúng, sai là danh sách phương án sai; trộn thứ tự */
  function pa(dung, sai) { const ds = tron([dung].concat(sai)); return { pa: ds, dung: ds.indexOf(dung) }; }
  const chuPA = (dung, sai, n) => { const s = []; tron(sai).forEach((x) => { if (x && x.toLowerCase() !== dung.toLowerCase() && !s.some((y) => y.toLowerCase() === x.toLowerCase()) && s.length < (n || 3) - 1) s.push(x); }); return pa({ t: dung }, s.map((x) => ({ t: x }))); };
  const TF = (d, a, b) => ({ pa: [{ t: a || 'True' }, { t: b || 'False' }], dung: d ? 0 : 1, giu: 1 });
  const ngoac = (s) => '“' + s + '”';
  const giai = (c) => ngoac(cauDayDu(c)) + (nghiaDayDu(c) ? ' nghĩa là: ' + nghiaDayDu(c) : '');

  /** Hình vẽ gần như nhau (thuỷ cung – ngắm cá, mùa đông – tuyết…) thì không cho đứng chung một câu chọn */
  const GIONG = {};
  'aquarium watch-fish they-watch-fish|helpful help-people|go-walk walk on-foot|cycle by-bicycle bike|eat-healthy eat-vegetables|drink-water warm-water water|campsite go-camping put-up-tent tent|farm visit-eco-farm|read clever read-books|play-sports play-basketball basketball|skate roller-skate|winter snowy cold|summer hot sunny|spring flower-festival|job-doctor go-doctor|job-dentist go-dentist|job-teacher teachers-day teacher-pupils job-english-teacher|job-cook cook help-cooking|sing job-singer|paint job-painter|play-chess chess|play-football football|play-volleyball volleyball|play-badminton badminton|play-table-tennis table-tennis|play-violin violin|play-guitar guitar join-music-club|play-piano piano|city building tower|school study-at-school|village countryside|juice drink-juice orange|lake walk-lake|river water-park|plane by-plane|train by-train|bus by-bus|car by-car|boat by-boat take-boat-trip|sea beach walk-beach|theme-park funfair|housework clean-floor|birthday-party childrens-day'
    .split('|').forEach((x, i) => x.split(' ').forEach((k) => { GIONG[k] = 'g' + i; }));
  const gocHinh = (a) => { const k = a.replace(/-(nam|nu|\*)$/, ''); return GIONG[k] || k; };
  /** Lấy n mục khác hình, khác chữ của một mẫu; mục đầu là mục được hỏi (it). m.cungO: các mục phải cùng ô ấy (cùng hỏi về con vật, cùng hỏi về món ăn) */
  function nhieuMuc(m, it, n) {
    const ra = [it];
    tron(m.ds).forEach((x) => { if (ra.length < n && !(m.cungO !== undefined && x.o[m.cungO] !== it.o[m.cungO]) && !ra.some((y) => (x.anh && gocHinh(y.anh) === gocHinh(x.anh)) || y.o.join('~') === x.o.join('~') || (m.khacO !== undefined && y.o[m.khacO] === x.o[m.khacO]))) ra.push(x); });
    return ra;
  }
  const anhCua = (it, g) => it.anh.replace(/\*/g, DT[g].nu);
  /** Câu ứng với một tranh (cùng tên người với câu đang hỏi) */
  const nhanTranh = (m, it, g, c) => { const x = the(m, it, g); if (c) { x.N = c.N; x.M = c.M; } return m.oD || !m.h ? dien(m.d, x) : dien(m.h, x); };

  /* ===================== CÁC DẠNG TỪ MẪU CÂU ===================== */
  const D = {};          // tên dạng → (u, m) => câu hỏi hoặc null
  /** 1. Listen and tick: nghe câu (hội thoại), chọn tranh */
  D.nghe_tranh = function (u, m, o) {
    if (!coHinh(m) || m.yn) return null;
    o = o || {};
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), o.n || (u.lop <= 2 ? 2 : 3)); if (ds.length < 2) return null;
    const c = the(m, ds[0], g), k = pa(ds[0], ds.slice(1));
    return cau('nghe_tranh', 'Listen and tick.', 'Nghe và chọn tranh đúng.', 1, u.so, { nghe: u.lop >= 3 || co(.4) ? loiThoai(c) : [['', chinh(c)]], pa: k.pa.map((x) => ({ a: anhCua(x, g), n: nhanTranh(m, x, g, c) })), dung: k.dung, gt: 'Lời bài nghe: ' + giai(c) });
  };
  /** Đưa động từ đứng đầu về nguyên thể: plays chess → play chess, took photos → take photos */
  const NT = { does: 'do', goes: 'go', has: 'have', watches: 'watch', washes: 'wash', took: 'take', swam: 'swim', ate: 'eat', bought: 'buy', flew: 'fly', went: 'go', danced: 'dance', saw: 'see' };
  const nguyenThe = (s) => s.replace(/^\w+/, (v) => NT[v] || v.replace(/ed$/, '').replace(/([^s])s$/, '$1'));
  /** Nghe hội thoại có chi tiết gây nhiễu: nhắc cả vật không đúng rồi đính chính */
  D.nghe_tranh2 = function (u, m) {
    if (!coHinh(m) || !m.nghe2) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 3); if (ds.length < 3) return null;
    const c = the(m, ds[0], g), x = ds[1], k = pa(ds[0], ds.slice(1));
    const lines = m.nghe2.map((s, i) => [i % 2 ? 'B' : 'A', dien(s.replace(/\{x(\d?)\}/g, (a, b) => x.o[(+b || 1) - 1]).replace(/\{xg\}/g, nguyenThe(x.o[0])), c)]).map((l) => (/^(Do|Are|Did|Will|Would|Can|Were) you\b/.test(l[1]) ? [l[0], l[1].replace(/\bmy\b/g, 'your')] : l));
    return cau('nghe_tranh2', 'Listen and tick.', 'Nghe cả đoạn hội thoại rồi chọn tranh đúng.', 3, u.so, { nghe: lines, pa: k.pa.map((y) => ({ a: anhCua(y, g), n: nhanTranh(m, y, g, c) })), dung: k.dung, gt: 'Lời bài nghe: ' + lines.map((l) => l[0] + ': ' + l[1]).join(' ') + ' Câu cuối cho biết tranh đúng.' });
  };
  /** 2. Listen and number: nghe 3–4 câu, đánh số tranh */
  D.nghe_so = function (u, m) {
    if (!coHinh(m) || m.yn || m.ds.length < 3) return null;
    const n = u.lop <= 2 ? 3 : 4, g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), n); if (ds.length < n) return null;
    const hien = tron(ds), nghe = ds.map((x) => the(m, x, g));
    return cau('nghe_so', 'Listen and number.', 'Nghe và đánh số tranh theo thứ tự nghe được.', 2, u.so, { loai: 'so', nghe: nghe.map((c, i) => [String(i + 1), chinh(c)]), anh: hien.map((x) => anhCua(x, g)), dung: hien.map((x) => ds.indexOf(x) + 1), gt: 'Lời bài nghe: ' + nghe.map((c, i) => (i + 1) + '. ' + chinh(c)).join(' ') });
  };
  /** 3. Listen and tick or cross */
  D.nghe_dungsai = function (u, m) {
    if (!coHinh(m) || m.yn) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 2), d = co(); if (ds.length < 2) return null;
    const c = the(m, ds[d ? 0 : 1], g);
    return cau('nghe_dungsai', 'Listen and tick or cross.', 'Nghe rồi cho biết tranh đúng (✓) hay sai (✗).', 1, u.so, Object.assign({ nghe: [['', chinh(c)]], anh: [anhCua(ds[0], g)] }, TF(d, '✓ Đúng', '✗ Sai'), { gt: 'Lời bài nghe: ' + giai(c) + (d ? ' – đúng với tranh.' : ' – không đúng với tranh.') }));
  };
  /** 4. Listen and circle / complete: nghe câu, chọn từ điền vào chỗ trống */
  D.nghe_dien = function (u, m) {
    if (m.ds.length < 3 || m.yn || m.kn || m.khongDien) return null;
    const ds = nhieuMuc(m, lay(m.ds), 3), c = the(m, ds[0]), s = trong(c, ds.slice(1).map((x) => x.o[m.oKhuyet || 0])); if (!s || new Set(s.sai.concat(s.dap).map((x) => x.toLowerCase())).size < 3 || s.sai.some((x) => (' ' + s.dap + ' ').indexOf(' ' + x + ' ') >= 0)) return null;          // không để “pencil” đứng cạnh “pencil case”
    return cau('nghe_dien', 'Listen and circle.', 'Nghe và chọn từ điền vào chỗ trống.', 2, u.so, Object.assign({ nghe: loiThoai(c), cau: (phu(c) ? phu(c) + '\n– ' : '') + s.cau }, chuPA(s.dap, s.sai, 3), { gt: 'Lời bài nghe: ' + giai(c) }));
  };
  /** 5. Nghe câu hỏi, chọn câu trả lời */
  D.nghe_dap = function (u, m, o) {
    if (!m.h || m.khongHoi) return null;
    const c = theBatKy(m), sai = cauKhac(u, m, c, 'd', o && o.pham); if (sai.length < 2) return null;
    return cau('nghe_dap', 'Listen and choose the correct answer.', 'Nghe câu hỏi và chọn câu trả lời phù hợp.', 3, u.so, Object.assign({ nghe: [['A', c.h]] }, chuPA(c.d, sai, 3), { gt: 'Câu hỏi: ' + ngoac(c.h) + (c.vh ? ' (' + c.vh + ')' : '') + '. Trả lời: ' + ngoac(c.d) }));
  };
  /** 6. Look and circle: nhìn tranh chọn câu */
  D.nhin_cau = function (u, m) {
    if (!coHinh(m) || m.yn || m.ds.length < 3) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 3), cs = ds.map((x) => the(m, x, g)); if (ds.length < 3) return null;
    return cau('nhin_cau', 'Look and circle.', 'Nhìn tranh và chọn câu đúng.', 1, u.so, Object.assign({ anh: [cs[0].anh], cau: phu(cs[0]) }, chuPA(chinh(cs[0]), cs.slice(1).map(chinh), 3), { gt: giai(cs[0]) }));
  };
  /** 7. Read and tick: đọc câu, chọn tranh */
  D.doc_tranh = function (u, m) {
    if (!coHinh(m) || m.yn) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 3), c = the(m, ds[0], g), k = pa(ds[0], ds.slice(1)); if (ds.length < 2) return null;
    return cau('doc_tranh', 'Read and tick.', 'Đọc và chọn tranh đúng.', 1, u.so, { cau: c.h && co(.7) ? c.h + '\n– ' + c.d : c.d, pa: k.pa.map((x) => ({ a: anhCua(x, g), n: nhanTranh(m, x, g, c) })), dung: k.dung, gt: giai(c) });
  };
  /** 8. Nhìn tranh, đọc câu: True / False */
  D.dungsai_tranh = function (u, m) {
    if (!coHinh(m) || m.yn) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 2), d = co(); if (ds.length < 2) return null;
    const c = the(m, ds[d ? 0 : 1], g), t = the(m, ds[0], g); t.N = c.N;
    return cau('dungsai_tranh', 'Look, read and tick.', 'Nhìn tranh, đọc câu, chọn True (đúng) hoặc False (sai).', 1, u.so, Object.assign({ anh: [anhCua(ds[0], g)], cau: c.h ? c.h + '\n– ' + c.d : c.d }, TF(d), { gt: d ? 'Câu này đúng với tranh: ' + nghiaDayDu(c) : 'Câu này không đúng với tranh. Câu đúng: ' + ngoac(t.d) }));
  };
  /** Khoét chỗ trống trong câu trả lời: bỏ a/an lại ngoài chỗ trống khi các phương án cùng mạo từ */
  function trong(c, saiO) {
    let dap = c.o[c.m.oKhuyet || 0], sai = saiO || [];
    if (!dap || c.m.kn) return null;
    let goc = chinh(c), vt = goc.toLowerCase().indexOf(dap.toLowerCase()); if (vt < 0) return null;
    const mt = /^(an?|some|the|two|three|four|five)\s+/i.exec(dap);
    if (mt && sai.every((x) => x.toLowerCase().indexOf(mt[0].toLowerCase()) === 0)) { dap = dap.slice(mt[0].length); sai = sai.map((x) => x.slice(mt[0].length)); vt += mt[0].length; }
    return { cau: goc.slice(0, vt) + cham + goc.slice(vt + dap.length), dap: goc.substr(vt, dap.length), sai: sai };
  }
  /** 9. Look, complete and read: nhìn tranh, chọn từ điền */
  D.nhin_dien = function (u, m) {
    if (!coHinh(m) || m.yn || m.ds.length < 3 || m.khongDien) return null;
    const g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), 3), c = the(m, ds[0], g), s = trong(c, ds.slice(1).map((x) => x.o[m.oKhuyet || 0])); if (!s || ds.length < 3 || new Set(s.sai.concat(s.dap).map((x) => x.toLowerCase())).size < 3) return null;
    return cau('nhin_dien', 'Look, complete and read.', 'Nhìn tranh, chọn từ điền vào chỗ trống.', 1, u.so, Object.assign({ anh: [c.anh], cau: (phu(c) ? phu(c) + '\n– ' : '') + s.cau }, chuPA(s.dap, s.sai, 3), { gt: giai(c) }));
  };
  /** 10. Look, complete and read: tự viết từ, có chữ cái đầu làm gợi ý */
  const goiY = (s) => s.split(' ').map((x) => x.length <= 1 ? x : x.charAt(0) + x.slice(1).replace(/[A-Za-z]/g, ' _')).join('   ');
  D.nhin_viet = function (u, m) {
    if (!coHinh(m) || m.yn || m.khongViet) return null;
    const g = co() ? 'he' : 'she', c = the(m, lay(m.ds), g), s = trong(c); if (!s) return null;
    let dap = s.dap, ca = s.cau; const mt = /^(an?|some|the|two|three|four|five|six|seven|eight|nine|ten)\s+/i.exec(dap);
    if (mt) { ca = ca.replace(cham, mt[0] + cham); dap = dap.slice(mt[0].length); }
    if (dap.length > 16 || !/^[A-Za-z' -]+$/.test(dap)) return null;
    return cau('nhin_viet', 'Look and write.', 'Nhìn tranh, viết từ còn thiếu (đã cho chữ cái đầu).', 2, u.so, { loai: 'go', anh: [c.anh], cau: (phu(c) ? phu(c) + '\n– ' : '') + ca, goi: goiY(dap), dap: [dap], gt: giai(c) });
  };
  /** 11. Chọn từ hoàn thành mẫu câu (ngữ pháp) */
  function choKhoa(c, k) {
    const goc = k.o === 'h' ? c.h : c.d, tu = dien(k.tu, c), re = new RegExp('(^|[^A-Za-z\'])(' + tu.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=$|[^A-Za-z\'])', 'i'), m = re.exec(goc);
    if (!m) return null;
    const vt = m.index + m[1].length, dau = goc.slice(0, vt).trim() === '';
    const kieu = (x) => dau ? hoa(x) : /^(I|I'[a-z]+)$/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1);
    return { goc: goc, cau: goc.slice(0, vt) + cham + goc.slice(vt + m[2].length), dap: m[2], sai: k.sai.map((x) => kieu(dienTho(x, c))), vt: vt };
  }
  const theBatKy = (m) => { const it = m.ds.length ? lay(m.ds) : { o: [], v: [], anh: '' }; return the(m, it, null, m.yn ? (m.ynAnh ? !/^(cant|khong)-/.test(it.anh) : co()) : undefined); };
  D.mau_dien = function (u, m) {
    if (!m.k.length) return null;
    const c = theBatKy(m), k = lay(m.k), s = choKhoa(c, k); if (!s) return null;
    const cd = k.o === 'h' ? s.cau + (c.d ? '\n– ' + c.d : '') : (c.h ? c.h + '\n– ' : '') + s.cau;
    return cau('mau_dien', 'Read and circle.', 'Chọn từ đúng để hoàn thành câu.', 2, u.so, Object.assign({ cau: cd }, chuPA(s.dap, s.sai, 3), { gt: (m.l ? m.l + ' ' : '') + 'Câu đúng: ' + ngoac(s.goc) }));
  };
  /** 12. Viết từ hoàn thành mẫu câu */
  D.mau_viet = function (u, m) {
    const ks = m.k.filter((k) => /^[A-Za-z']+$/.test(k.tu) && k.tu.length > 1 && !k.kv); if (!ks.length) return null;
    const c = theBatKy(m), k = lay(ks), s = choKhoa(c, k); if (!s) return null;
    const cd = k.o === 'h' ? s.cau + '\n– ' + c.d : (c.h ? c.h + '\n– ' : '') + s.cau;
    return cau('mau_viet', 'Read and complete.', 'Viết một từ còn thiếu vào chỗ trống (đã cho chữ cái đầu).', 3, u.so, { loai: 'go', cau: cd, goi: goiY(s.dap), dap: [s.dap], gt: (m.l ? m.l + ' ' : '') + 'Câu đúng: ' + ngoac(s.goc) });
  };
  /** Câu trả lời (hoặc câu hỏi) của các mẫu khác trong phạm vi, chắc chắn không hợp với câu đang hỏi */
  const kieuHoi = (h) => { const s = (h || '').toLowerCase().replace(/[^a-z' ]/g, ''); const t = s.split(' '); return /^(what|where|when|who|whose|why|how)/.test(t[0]) ? t.slice(0, 3).join(' ') : 'yn:' + t[0]; };
  /* Hai mẫu dễ nhầm: cùng nhãn tranh, hoặc có trong bảng xung của lớp (câu trả lời của mẫu này cũng hợp với câu hỏi của mẫu kia) */
  const xungKhac = (lop, a, b) => (a.tranh && a.tranh === b.tranh) || (T.kho[lop].xung || []).some((d) => (d[0] === a.h && d.indexOf(b.h, 1) > 0) || (d[0] === b.h && d.indexOf(a.h, 1) > 0));
  function mauKhac(u, m, pham) {
    const K = T.kho[u.lop], us = (pham && pham.length ? pham : K.unit.filter((x) => x.so <= u.so && x.so > u.so - 4).map((x) => x.so)).map((s) => T.unit(u.lop, s)).filter(Boolean);
    const ra = []; us.concat([u]).forEach((x) => x.mau.forEach((y) => { if (y !== m && y.h && !y.khongHoi && ra.indexOf(y) < 0) ra.push(y); }));
    return ra;
  }
  function cauKhac(u, m, c, ben, pham) {
    const loai = c.d.split(' ').slice(0, 2).join(' ').replace(/[,.]/g, ''), kh = kieuHoi(c.h), ra = [];
    tron(mauKhac(u, m, pham)).forEach((y) => {
      const x = theBatKy(y); if (!x.h) return;
      if (kieuHoi(x.h) === kh || xungKhac(u.lop, m, y)) return;
      if (ben === 'd') { const l2 = x.d.split(' ').slice(0, 2).join(' ').replace(/[,.]/g, ''); if (l2 === loai || (/^(yes|no)/i.test(x.d) && /^(yes|no)/i.test(c.d))) return; ra.push(x.d); } else { const l2 = x.d.split(' ').slice(0, 2).join(' ').replace(/[,.]/g, ''); if (l2 === loai) return; ra.push(x.h); }
    });
    return ra.filter((x, i) => ra.indexOf(x) === i);
  }
  /** 13. Chọn câu trả lời / chọn câu hỏi */
  D.hoi_dap = function (u, m, o) {
    if (!m.h || m.khongHoi) return null;
    const c = theBatKy(m), sai = cauKhac(u, m, c, 'd', o && o.pham); if (sai.length < 2) return null;
    return cau('hoi_dap', 'Read and choose the correct answer.', 'Đọc câu hỏi và chọn câu trả lời phù hợp.', 2, u.so, Object.assign({ cau: c.h }, chuPA(c.d, sai, 3), { gt: giai(c) }));
  };
  D.dap_hoi = function (u, m, o) {
    if (!m.h || m.khongHoi) return null;
    const c = theBatKy(m), sai = cauKhac(u, m, c, 'h', o && o.pham); if (sai.length < 2) return null;
    return cau('dap_hoi', 'Choose the correct question.', 'Đọc câu trả lời và chọn câu hỏi phù hợp.', 3, u.so, Object.assign({ cau: 'A: ' + cham + '\nB: ' + c.d }, chuPA(c.h, sai, 3), { gt: giai(c) }));
  };
  /** 14. Read and match: 4 cặp hỏi – đáp, hoặc câu – tranh */
  D.noi = function (u, m, o) {
    const ds = tron([m].concat(mauKhac(u, m, o && o.pham))).filter((x) => x.h && !x.khongHoi), cap = [], dau = {};
    ds.forEach((y) => { if (cap.length >= 4) return; const c = theBatKy(y), k1 = kieuHoi(c.h), k2 = c.d.split(' ').slice(0, 2).join(' '), yn = /^(yes|no)/i.test(c.d) ? 'yn' : k2; if (dau[k1] || dau[yn] || cap.some((x) => xungKhac(u.lop, x.m, y))) return; dau[k1] = dau[yn] = 1; cap.push(c); });
    if (cap.length < 3) return null;
    const phai = tron(cap.map((c) => c.d));
    return cau('noi', 'Read and match.', 'Nối câu hỏi với câu trả lời.', 2, u.so, { loai: 'noi', trai: cap.map((c) => ({ t: c.h })), phai: phai.map((x) => ({ t: x })), dung: cap.map((c) => phai.indexOf(c.d)), dap: cap.map((c) => c.h + c.d), gt: cap.map((c) => c.h + ' – ' + c.d).join(' · ') });
  };
  D.noi_tranh = function (u, m) {
    if (!coHinh(m) || m.yn || m.ds.length < 3) return null;
    const n = Math.min(4, m.ds.length), g = co() ? 'he' : 'she', ds = nhieuMuc(m, lay(m.ds), n); if (ds.length < 3) return null;
    const cs = ds.map((x) => the(m, x, g)); if (new Set(cs.map(chinh)).size < cs.length) return null;
    const phai = tron(ds);
    return cau('noi_tranh', 'Read and match.', 'Đọc câu rồi nối với tranh.', 2, u.so, { loai: 'noi', trai: cs.map((c) => ({ t: chinh(c) })), phai: phai.map((x) => ({ a: anhCua(x, g) })), dung: ds.map((x) => phai.indexOf(x)), dap: cs.map((c) => chinh(c) + c.anh), gt: cs.map((c) => chinh(c) + ((c.m.oD || !c.h ? c.vd : c.vh) ? ' (' + (c.m.oD || !c.h ? c.vd : c.vh) + ')' : '')).join(' ') });
  };
  /** 15. Xếp từ thành câu */
  const tachTu = (s) => s.replace(/([?.!,])/g, ' $1').split(/\s+/).filter(Boolean);
  /** Cách xếp khác cũng đúng: đổi chỗ hai vật nối bằng and, hai nơi from … to …, hai vật ở gần nhau */
  const xepKhac = (s) => {
    let k = /^(.+? )(the [a-z -]+?) and (the [a-z -]+?)([.?!])$/.exec(s) || /^(.+ )([a-z]+) and ([a-z]+)([.?!])$/.exec(s); if (k) return [k[1] + k[3] + ' and ' + k[2] + k[4]];
    k = /^(.+ from )(.+) to (.+)([.?!])$/.exec(s); if (k) return [k[1] + k[3] + ' to ' + k[2] + k[4]];
    k = /^(Is )(the [a-z -]+) near (the [a-z -]+)([.?!])$/.exec(s); return k ? [k[1] + k[3] + ' near ' + k[2] + k[4]] : [];
  };
  D.xep_cau = function (u, m) {
    const c = theBatKy(m), ben = c.h && co() ? 'h' : 'd', s = ben === 'h' ? c.h : c.d; if (m.khongXep) return null;
    const tu = tachTu(s), khac = xepKhac(s), so = tu.filter((x) => /[A-Za-z0-9]/.test(x)).length;
    const toi = u.lop === 1 ? 5 : u.lop === 2 ? 6 : u.lop === 3 ? 7 : 10; if (so < 3 || so > toi || /[,]/.test(s) || /\. /.test(s)) return null;
    const chu = tu.filter((y) => /[A-Za-z0-9]/.test(y)), dau = tu.filter((y) => !/[A-Za-z0-9]/.test(y)); let x, v = 0; do { x = tron(chu).concat(dau); } while (x.join(' ') === tu.join(' ') && v++ < 20);          // dấu câu luôn đứng cuối
    return cau('xep_cau', 'Put the words in order.', 'Xếp các từ thành câu đúng.', so >= 6 ? 3 : 2, u.so, { loai: 'xep', tu: x, dap: [s].concat(khac), gt: 'Câu đúng: ' + ngoac(s) + khac.map((y) => ' hoặc ' + ngoac(y)).join('') + (ben === 'h' ? (c.vh ? ' (' + c.vh + ')' : '') : (c.vd ? ' (' + c.vd + ')' : '')) });
  };
  /** 16. Câu hỏi Yes/No nhìn tranh */
  D.yn = function (u, m) {
    if (!m.yn || !coHinh(m)) return null;
    const g = co() ? 'he' : 'she', it = lay(m.ds), kh = m.ds.filter((x) => x.anh !== it.anh && (m.ynCung ? x.o[0] === it.o[0] && x.o[1] !== it.o[1] : x.o[0] !== it.o[0])), y = m.ynAnh ? !/^(cant|khong)-/.test(it.anh) : co(); let c;
    if (m.ynAnh) c = the(m, it, g, y); else { if (!y && !kh.length) return null; c = the(m, it, g, y, y ? it : lay(kh)); }
    const nguoc = Object.assign({}, c, { y: !y }), sai = [dien(!y ? m.y : m.n, nguoc)].concat(m.saiYN ? m.saiYN.map((s) => dien(s, c)) : []);
    return cau('yn', 'Look and answer.', 'Nhìn tranh và chọn câu trả lời đúng.', 2, u.so, Object.assign({ anh: [c.anh], cau: c.h }, chuPA(c.d, sai, 3), { gt: (m.l ? m.l + ' ' : '') + 'Trả lời: ' + ngoac(c.d) }));
  };
  D.nghe_yn = function (u, m) {
    const q = D.yn(u, m); if (!q) return null;
    return cau('nghe_yn', 'Listen, look and answer.', 'Nghe câu hỏi, nhìn tranh và chọn câu trả lời đúng.', 2, u.so, { nghe: [['A', q.cau]], anh: q.anh, pa: q.pa, dung: q.dung, gt: 'Câu hỏi: ' + ngoac(q.cau) + '. ' + q.gt });
  };
  /** 17. Tìm từ sai trong câu (nâng cao) */
  D.sua_loi = function (u, m) {
    const ks = m.k.filter((k) => !k.ks); if (!ks.length) return null;
    const c = theBatKy(m), k = lay(ks), s = choKhoa(c, k); if (!s) return null;
    const sai = lay(s.sai); if (/\s/.test(sai) || !sai) return null;
    const saiCau = s.cau.replace(cham, sai), tu = tachTu(saiCau).filter((x) => /[A-Za-z0-9]/.test(x)), kh = tu.filter((x) => x !== sai && x.length > 1); if (tu.filter((x) => x === sai).length !== 1 || kh.length < 2) return null;
    const cs = k.o === 'h' ? saiCau + (c.d ? '\n– ' + c.d : '') : (c.h ? c.h + '\n– ' : '') + saiCau;
    const ba = mau(kh.filter((x, i) => kh.indexOf(x) === i), 2).concat([sai]).sort((a, b) => tu.indexOf(a) - tu.indexOf(b));
    return cau('sua_loi', 'Find the mistake.', 'Tìm từ dùng sai trong câu ' + (k.o === 'h' ? (c.d ? 'hỏi.' : 'này.') : c.h ? 'trả lời.' : 'này.'), 3, u.so, { cau: cs, pa: ba.map((x) => ({ t: x })), dung: ba.indexOf(sai), giu: 1, gt: (m.l ? m.l + ' ' : '') + 'Sửa lại: ' + ngoac(s.goc) });
  };
  /** 18. Viết câu tiếng Anh theo nghĩa (nâng cao) */
  D.viet_nghia = function (u, m) {
    if (u.lop < 3 || m.khongXep) return null;
    const c = theBatKy(m), h = c.h && c.vh && co(), s = h ? c.h : c.d, v = h ? c.vh : c.vd; if (!v || !m.viNguoc || s.split(' ').length > 9 || s.split(' ').length < 3) return null;
    return cau('viet_nghia', 'Write the sentence in English.', 'Viết câu tiếng Anh có nghĩa:', 3, u.so, { loai: 'go', dai: 1, cau: v, dap: [s], gt: 'Câu đúng: ' + ngoac(s) });
  };

  /* ===================== CÁC DẠNG TỪ VỰNG ===================== */
  const W = {};
  const tuCoHinh = (u) => u.tu.filter((t) => t.anh);
  const anhTu = (t) => t.anh.replace(/\*/g, co() ? 'nam' : 'nu');
  const tuNgan = (t) => /^[A-Za-z]{3,10}$/.test(t.en);
  /** Các Unit đã học tới Unit u (4 Unit gần nhất); mấy Unit đầu ít từ thì lấy thêm Unit kế tiếp */
  function daHoc(K, u) {
    const ds = K.unit.filter((x) => x.so <= u.so && x.so > u.so - 4); let n = ds.reduce((t, x) => t + x.tu.length, 0);
    for (let s = u.so + 1; n < 14 && s <= u.so + 3; s++) { const x = K.unit.find((y) => y.so === s); if (x) { ds.push(x); n += x.tu.length; } }
    return ds.map((x) => x.so);
  }
  function tuPham(u, pham) { const K = T.kho[u.lop], ra = []; (pham && pham.length ? pham : daHoc(K, u)).forEach((s) => { const x = T.unit(u.lop, s); if (x) x.tu.forEach((t) => { if (!ra.some((y) => y.en.toLowerCase() === t.en.toLowerCase())) ra.push(t); }); }); return ra; }
  /** phương án nhiễu từ vựng: cùng Unit trước, thiếu thì lấy Unit gần; khác hình, khác nghĩa */
  function nhieuTu(u, t, n, dk, pham) {
    const ra = [], du = (x) => x.en !== t.en && x.vi !== t.vi && (!t.anh || !x.anh || gocHinh(x.anh) !== gocHinh(t.anh)) && !ra.some((y) => y.en === x.en || y.vi === x.vi || (x.anh && y.anh && gocHinh(y.anh) === gocHinh(x.anh))) && (!dk || dk(x));
    tron(u.tu).concat(tron(tuPham(u, pham))).forEach((x) => { if (ra.length < n && du(x)) ra.push(x); });
    return ra;
  }
  W.tu_tranh_nghe = function (u, o) {
    const t = lay(tuCoHinh(u)); if (!t) return null; const sai = nhieuTu(u, t, u.lop === 1 ? 1 : 2, (x) => x.anh, o && o.pham); if (!sai.length) return null;
    const k = pa(t, sai);
    return cau('tu_tranh_nghe', 'Listen and tick.', 'Nghe từ và chọn tranh đúng.', 1, u.so, { nghe: [['', t.en]], pa: k.pa.map((x) => ({ a: anhTu(x), n: x.en })), dung: k.dung, gt: 'Từ nghe được: ' + ngoac(t.en) + ' (' + t.vi + ').' });
  };
  W.tu_nhin = function (u, o) {
    const t = lay(tuCoHinh(u)); if (!t) return null; const sai = nhieuTu(u, t, 2, (x) => x.anh, o && o.pham); if (sai.length < 2) return null;
    return cau('tu_nhin', 'Look and circle.', 'Nhìn tranh và chọn từ đúng.', 1, u.so, Object.assign({ anh: [anhTu(t)] }, chuPA(t.en, sai.map((x) => x.en), 3), { gt: ngoac(t.en) + ' nghĩa là ' + t.vi + '.' }));
  };
  W.tu_doc = function (u, o) {
    const t = lay(tuCoHinh(u)); if (!t) return null; const sai = nhieuTu(u, t, 2, (x) => x.anh, o && o.pham); if (sai.length < 2) return null; const k = pa(t, sai);
    return cau('tu_doc', 'Read and tick.', 'Đọc từ và chọn tranh đúng.', 1, u.so, { cau: t.en, pa: k.pa.map((x) => ({ a: anhTu(x), n: x.en })), dung: k.dung, gt: ngoac(t.en) + ' nghĩa là ' + t.vi + '.' });
  };
  W.nghia = function (u, o) {
    const t = lay(u.tu.filter((x) => boDau(x.en).slice(0, 4) !== boDau(x.vi).slice(0, 4))); if (!t) return null; const sai = nhieuTu(u, t, 2, null, o && o.pham); if (sai.length < 2) return null;
    return co() ? cau('nghia', 'Choose the correct meaning.', 'Chọn nghĩa đúng của từ.', 1, u.so, Object.assign({ cau: t.en }, chuPA(t.vi, sai.map((x) => x.vi), 3), { gt: ngoac(t.en) + ' nghĩa là ' + t.vi + '.' }))
      : cau('nghia', 'Choose the correct word.', 'Chọn từ tiếng Anh có nghĩa là:', 1, u.so, Object.assign({ cau: t.vi }, chuPA(t.en, sai.map((x) => x.en), 3), { gt: ngoac(t.en) + ' nghĩa là ' + t.vi + '.' }));
  };
  /** Điền chữ cái còn thiếu */
  W.chu_thieu = function (u, o) {
    const t = lay(u.tu.filter((x) => /^[A-Za-z]{3,10}$/.test(x.en) && x.en === x.en.toLowerCase())); if (!t) return null; const s = t.en;
    const n = s.length <= 4 || u.lop === 1 ? 1 : s.length <= 6 ? 2 : 3; let vt;
    if (u.lop <= 2 && u.am.chu && s.indexOf(u.am.chu) >= 0) { const a = s.indexOf(u.am.chu); vt = []; for (let i = 0; i < u.am.chu.length; i++) vt.push(a + i); } else vt = mau(Array.from({ length: s.length }, (_, i) => i), n).sort((a, b) => a - b);
    const thieu = vt.map((i) => s.charAt(i));
    return cau('chu_thieu', 'Look and write.', 'Điền chữ cái còn thiếu để hoàn thành từ' + (t.anh ? '.' : ': ' + t.vi + '.'), 1, u.so, { loai: 'chu', anh: t.anh ? [anhTu(t)] : [], khung: s.split('').map((c, i) => vt.indexOf(i) >= 0 ? '_' : c), dap: [s], ke: tron(thieu.concat(mau('abcdefghijklmnoprstuvwy'.split('').filter((c) => thieu.indexOf(c) < 0), Math.max(2, 5 - thieu.length)))), gt: 'Từ đúng: ' + ngoac(s) + ' (' + t.vi + ').' });
  };
  /** Rearrange the letters */
  W.xep_chu = function (u) {
    const t = lay(u.tu.filter((x) => /^[a-z]{3,9}$/.test(x.en))); if (!t) return null; const s = t.en; let x, v = 0; do { x = tron(s.split('')); } while (x.join('') === s && v++ < 20);
    return cau('xep_chu', 'Rearrange the letters.', 'Xếp lại các chữ cái thành từ' + (t.anh ? ' chỉ hình trong tranh.' : ' có nghĩa là: ' + t.vi + '.'), 2, u.so, { loai: 'chu', anh: t.anh ? [anhTu(t)] : [], khung: s.split('').map(() => '_'), dap: [s], ke: x, xao: x.join(' / '), gt: 'Từ đúng: ' + ngoac(s) + ' (' + t.vi + ').' });
  };
  /** Nhìn tranh viết cả từ, cho chữ cái đầu */
  W.viet_tu = function (u) {
    const t = lay(u.tu.filter((x) => x.anh && /^[A-Za-z' -]{3,16}$/.test(x.en))); if (!t) return null;
    return cau('viet_tu', 'Look and write.', 'Nhìn tranh và viết từ (đã cho chữ cái đầu).', 2, u.so, { loai: 'go', anh: [anhTu(t)], goi: goiY(t.en), dap: [t.en], gt: 'Từ đúng: ' + ngoac(t.en) + ' (' + t.vi + ').' });
  };
  /** Từ khác loại */
  const LOAI_VI = { animal: 'con vật', food: 'đồ ăn', drink: 'đồ uống', colour: 'màu sắc', school: 'đồ dùng học tập', place: 'nơi chốn', job: 'nghề nghiệp', family: 'người trong gia đình', toy: 'đồ chơi', sport: 'môn thể thao, trò chơi', number: 'số đếm', body: 'bộ phận cơ thể', clothes: 'quần áo', subject: 'môn học', country: 'tên nước', thanhpho: 'thành phố', day: 'các ngày trong tuần', month: 'tháng', room: 'phòng', furniture: 'đồ vật trong phòng', action: 'hoạt động', weather: 'thời tiết', transport: 'cách đi lại', adj: 'tính chất, đặc điểm', season: 'mùa', health: 'bệnh, chỗ đau', shop: 'cửa hàng', nation: 'quốc tịch', freq: 'mức độ thường xuyên', prep: 'vị trí', home: 'nhà ở', meal: 'bữa ăn', nature: 'cảnh thiên nhiên', festival: 'ngày lễ, ngày đặc biệt', music: 'nhạc cụ' };
  const GAN = { place: ['room', 'shop', 'home', 'nature', 'country', 'thanhpho'], room: ['place', 'home', 'furniture'], shop: ['place'], home: ['place', 'room'], food: ['drink'], sport: ['action', 'toy'], action: ['sport'], toy: ['transport', 'sport', 'animal'], transport: ['toy'], adj: ['weather'], weather: ['adj', 'season'], season: ['weather', 'month'], nation: ['country', 'adj'], country: ['nation', 'place', 'thanhpho'], thanhpho: ['country', 'nation', 'place'], nature: ['place'], furniture: ['room'], drink: ['food'] };
  W.khac_loai = function (u, o) {
    const ds = tuPham(u, o && o.pham).filter((t) => t.nhom), nh = {}; ds.forEach((t) => { (nh[t.nhom] = nh[t.nhom] || []).push(t); });
    const lon = tron(Object.keys(nh).filter((k) => nh[k].length >= 3 && LOAI_VI[k])); if (!lon.length) return null;
    const uu = lon.filter((k) => nh[k].some((t) => t.u === u.so)), a = uu.length ? uu[0] : lon[0], khac = tron(ds.filter((t) => t.nhom !== a && (GAN[a] || []).indexOf(t.nhom) < 0 && LOAI_VI[t.nhom])); if (!khac.length) return null;
    const b = khac.find((t) => u.tu.some((x) => x.en === t.en)) || khac[0], ba = mau(nh[a], 3);
    return cau('khac_loai', 'Odd one out.', 'Chọn từ khác loại với các từ còn lại.', 2, u.so, Object.assign(chuPA(b.en, ba.map((x) => x.en), 4), { gt: ba.map((x) => x.en).join(', ') + ' chỉ ' + LOAI_VI[a] + '; ' + ngoac(b.en) + ' (' + b.vi + ') chỉ ' + LOAI_VI[b.nhom] + '.' }));
  };
  /** Find and circle: ô chữ tìm từ */
  W.o_chu = function (u, o) {
    const n = u.lop <= 1 ? 5 : u.lop === 2 ? 6 : 8, so = u.lop <= 2 ? 3 : 4, ds = mau(tuPham(u, o && o.pham).filter((t) => /^[a-z]+$/.test(t.en) && t.en.length >= 3 && t.en.length <= n && t.anh).sort(() => 0).filter((t) => t.u === u.so || co(.4)), 9);
    for (let lan = 0; lan < 30; lan++) {
      const L = Array.from({ length: n }, () => Array(n).fill('')), dat = [];
      tron(ds).forEach((t) => {
        if (dat.length >= so || dat.some((d) => d.tu.indexOf(t.en) >= 0 || t.en.indexOf(d.tu) >= 0 || d.anh === t.anh)) return;
        for (let v = 0; v < 40; v++) {
          const ng = co(), h = nn(0, ng ? n - 1 : n - t.en.length), c = nn(0, ng ? n - t.en.length : n - 1); let ok = true;
          for (let i = 0; i < t.en.length; i++) { const x = L[h + (ng ? 0 : i)][c + (ng ? i : 0)]; if (x && x !== t.en[i]) { ok = false; break; } }
          if (ok) { for (let i = 0; i < t.en.length; i++) L[h + (ng ? 0 : i)][c + (ng ? i : 0)] = t.en[i]; dat.push({ tu: t.en, vi: t.vi, anh: anhTu(t), h: h, c: c, ng: ng }); return; }
        }
      });
      if (dat.length < so) continue;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!L[i][j]) L[i][j] = lay('abcdefghijklmnoprstuvwyz'.split(''));
      const dong = L.map((r) => r.join('')).concat(L[0].map((_, j) => L.map((r) => r[j]).join(''))), dem = (s) => dong.reduce((a, d) => a + (d.split(s).length - 1), 0);
      if (dat.some((d) => dem(d.tu) !== 1)) continue;
      return cau('o_chu', 'Find and circle.', 'Tìm ' + so + ' từ trong ô chữ (hàng ngang hoặc cột dọc).', 2, u.so, { loai: 'oc', luoi: L, tim: dat, anh: dat.map((d) => d.anh), dap: dat.map((d) => d.tu), gt: 'Các từ cần tìm: ' + dat.map((d) => d.tu + ' (' + d.vi + ')').join(', ') + '.' });
    }
    return null;
  };

  /* ===================== ÂM, TRỌNG ÂM, NGỮ ĐIỆU =====================
     am.chu: chữ hoặc nhóm chữ đang học (lớp 1–2), am.cuoi: 1 nếu đứng cuối từ
     am.cap: [[nhãn a, 'từ,từ'], [nhãn b, 'từ,từ']] (lớp 3–4): hai nhóm từ có phần in đậm khác nhau; am.ten: phần chữ được hỏi
     am.trong: [['từ,từ' trọng âm 1], ['từ,từ' trọng âm 2]] (lớp 4–5);  am.nd: 1 → dạng ngữ điệu lên/xuống giọng (lớp 5) */
  const A = {};
  A.am_chu = function (u) {
    const a = u.am; if (!a.chu) return null;
    const co2 = tuPham(u).filter((t) => a.cuoi ? t.en.toLowerCase().slice(-a.chu.length) === a.chu : t.en.toLowerCase().indexOf(a.chu) === 0 || (a.giua && t.en.indexOf(a.chu) > 0)).filter((t) => t.u === u.so && t.anh), kh = tuPham(u).filter((t) => t.anh && t.en.toLowerCase().indexOf(a.chu) < 0);
    if (!co2.length || kh.length < 2) return null; const t = lay(co2), ds = mau(kh, 2), k = pa(t, ds), cho = a.cuoi ? 'tận cùng bằng' : a.giua ? 'có' : 'bắt đầu bằng';
    return cau('am_chu', 'Look and circle.', 'Từ nào ' + cho + (a.chu.length > 1 ? ' hai chữ cái ' : ' chữ cái ') + a.chu + '?', 1, u.so, { pa: k.pa.map((x) => ({ t: x.en, a: anhTu(x) })), dung: k.dung, cau: '', gt: ngoac(t.en) + ' (' + t.vi + ') ' + cho + ' ' + a.chu + '.' });
  };
  /** Listen and circle: nghe từ, chọn chữ cái đầu (cuối) */
  A.nghe_am = function (u) {
    const a = u.am; if (!a.chu) return null; const t = lay(u.tu.filter((x) => a.cuoi ? x.en.slice(-a.chu.length) === a.chu : x.en.toLowerCase().indexOf(a.chu) === 0)); if (!t) return null;
    const kh = T.kho[u.lop].unit.filter((x) => x.am.chu && x.am.chu !== a.chu && !!x.am.cuoi === !!a.cuoi && !x.am.giua && 'ck,iy'.split(',').every((c) => !(c.indexOf(x.am.chu) >= 0 && c.indexOf(a.chu) >= 0))).map((x) => x.am.chu); if (kh.length < 2) return null;
    return cau('nghe_am', 'Listen and circle.', 'Nghe từ và chọn chữ cái ' + (a.cuoi ? 'cuối' : 'đầu') + ' của từ.', 1, u.so, Object.assign({ nghe: [['', t.en]], cau: a.cuoi ? t.en.slice(0, -a.chu.length) + cham : cham + t.en.slice(a.chu.length) }, chuPA(a.chu, kh.filter((x, i) => kh.indexOf(x) === i), 3), { gt: 'Từ nghe được: ' + ngoac(t.en) + ' (' + t.vi + ').' }));
  };
  A.am_khac = function (u) {
    const a = u.am; if (!a.cap || a.cap.length < 2) return null; const x = co() ? 0 : 1, A1 = tach(a.cap[x][1], ','), B1 = tach(a.cap[1 - x][1], ','); if (A1.length < 2 || !B1.length) return null; const hai = mau(A1, Math.min(3, A1.length)), mot = lay(B1);
    return cau('am_khac', 'Odd one out.', a.hoi || 'Chọn từ có phần chữ ' + a.ten + ' đọc khác các từ còn lại.', 3, u.so, Object.assign(chuPA(mot, hai, 4), { gt: 'Trong ' + hai.join(', ') + ' phần chữ này đọc là ' + a.cap[x][0] + '; trong ' + mot + ' đọc là ' + a.cap[1 - x][0] + '.' }));
  };
  /** Điền nhóm chữ của âm đang học vào từ */
  A.am_dien = function (u) {
    const a = u.am; if (!a.dien) return null; const d = lay(tach(a.dien, ';').map((x) => x.split('|').map((y) => y.trim()))), sai = d[2].split(',');
    return cau('am_dien', 'Complete the word.', 'Chọn chữ điền vào chỗ trống để được từ có nghĩa là: ' + d[3] + '.', 1, u.so, Object.assign({ cau: d[0].replace(/_+/, cham) }, chuPA(d[1], sai, 3), { gt: 'Từ đúng: ' + ngoac(d[0].replace(/_+/, d[1])) + ' (' + d[3] + ').' }));
  };
  A.nghe_tu = function (u) {
    const a = u.am; if (!a.cap) return null; const ds = tach(a.cap.map((x) => x[1]).join(','), ',').filter((x) => /^[a-z]+$/i.test(x)); if (ds.length < 3) return null; const b = mau(ds, 3);
    return cau('nghe_tu', 'Listen and circle.', 'Nghe và chọn từ nghe được.', 1, u.so, Object.assign({ nghe: [['', b[0]]] }, chuPA(b[0], b.slice(1), 3), { gt: 'Từ nghe được: ' + ngoac(b[0]) + '.' }));
  };
  A.trong_am = function (u) {
    const a = u.am; if (!a.trong) return null; const x = co() ? 0 : 1, P = tach(a.trong[x], ','), Q = tach(a.trong[1 - x], ','); if (P.length < 2 || !Q.length) return null; const hai = mau(P, Math.min(3, P.length)), mot = lay(Q);
    return cau('trong_am', 'Circle the word with a different stress.', 'Chọn từ có trọng âm khác các từ còn lại.', 2, u.so, Object.assign(chuPA(mot, hai, 4), { gt: hai.join(', ') + ' có trọng âm rơi vào âm tiết thứ ' + (x ? 'hai' : 'nhất') + '; ' + mot + ' có trọng âm rơi vào âm tiết thứ ' + (x ? 'nhất' : 'hai') + '.' }));
  };
  /** Dạng quá khứ của động từ. am.qk: 'take|took;…' */
  A.qua_khu = function (u) {
    const a = u.am; if (!a.qk) return null; const ds = tach(a.qk, ';').map((x) => x.split('|').map((y) => y.trim())), d = lay(ds), ed = (v) => (/e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : v + 'ed'), sai = [];
    if (ed(d[0]) !== d[1]) sai.push(ed(d[0])); sai.push(d[2] || d[0] + 's'); tron(ds).forEach((x) => { if (x[1] !== d[1]) sai.push(x[1]); });
    return cau('qua_khu', 'Read and circle.', 'Chọn dạng đúng của động từ khi kể việc đã xảy ra (hôm qua, tuần trước…):', 2, u.so, Object.assign({ cau: d[0] + ' → ' + cham }, chuPA(d[1], sai.slice(0, 3), 3), { gt: 'Khi kể việc đã xảy ra, ' + ngoac(d[0]) + ' đổi thành ' + ngoac(d[1]) + '.' }));
  };
  /** Bảng chữ cái: chữ còn thiếu, đếm chữ cái của một từ (bài mở đầu lớp 3) */
  A.bang_chu = function (u) {
    if (!u.am.abc) return null; const C = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', i = nn(0, 21), k = nn(1, 3), d = C.charAt(i + k), sai = mau(C.split('').filter((c) => c !== d && Math.abs(C.indexOf(c) - i - k) <= 4), 2);
    return cau('bang_chu', 'Read and complete.', 'Chọn chữ cái còn thiếu theo thứ tự bảng chữ cái.', 1, u.so, Object.assign({ cau: C.slice(i, i + 5).split('').map((c, j) => (j === k ? cham : c)).join('   ') }, chuPA(d, sai, 3), { gt: 'Thứ tự đúng: ' + C.slice(i, i + 5).split('').join(' – ') + '.' }));
  };
  A.dem_chu = function (u) {
    if (!u.am.abc) return null; const s = lay(['BEN', 'LUCY', 'MARY', 'BILL', 'NAM', 'LINH', 'EMMA', 'PETER', 'MAI', 'HELLO', 'FRIEND', 'SCHOOL', 'TEACHER', 'ANNA', 'DAVID', 'PHONG']), n = s.length;
    return cau('dem_chu', 'Count the letters.', 'Đếm số chữ cái rồi chọn từ chỉ số đúng.', 1, u.so, Object.assign({ cau: s + ' = ' + cham }, chuPA(SO_CHU[n], [SO_CHU[n - 1], SO_CHU[n + 1], SO_CHU[Math.max(1, n - 2)]], 3), { gt: s + ' có ' + n + ' chữ cái: ' + s.split('').join(', ') + ' → ' + SO_CHU[n] + '.' }));
  };
  A.ngu_dieu = function (u) {
    if (!u.am.nd) return null; const len = co(), Y = [], Wh = []; T.kho[u.lop].unit.filter((x) => x.so <= u.so && x.so >= u.so - 9).forEach((x) => x.mau.forEach((m) => { if (!m.h || m.khongHoi) return; const c = theBatKy(m); (m.yn || /^(is|are|do|does|did|can|will|were|was|could|would you|may)\b/i.test(c.h) ? Y : Wh).push(c.h); if (!/^(yes|no)\b/i.test(c.d)) Wh.push(c.d); }));
    const P = len ? Y : Wh, Q = len ? Wh : Y; if (!P.length || Q.length < 2) return null; const dung = lay(P), sai = mau(Q, 2);
    return cau('ngu_dieu', 'Intonation.', len ? 'Câu nào đọc lên giọng (↗) ở cuối câu?' : 'Câu nào đọc xuống giọng (↘) ở cuối câu?', 2, u.so, Object.assign(chuPA(dung, sai, 3), { gt: 'Câu hỏi trả lời bằng Yes/No thường đọc lên giọng ở cuối câu; câu kể và câu hỏi có từ để hỏi (What, Where, How…) đọc xuống giọng.' }));
  };

  /* ===================== BÀI ĐỌC =====================
     unit.doc: [x => ({ t: tên bài, a: hình, v: [từng câu], q: [[kiểu, câu hỏi, đáp án, câu làm chứng], …], k: [[số câu, từ bị khoét], …] })]
     x: { he(), she() (tên không lặp), lay, mau, nn, co }.  kiểu: tf (đáp án 1/0) · mc (đáp án [đúng, sai, sai]) · go (đáp án chuỗi hoặc mảng) */
  function dungBai(u, i) {
    const daDung = [], ten = (g) => { let t; do { t = lay(TEN[g]); } while (daDung.indexOf(t) >= 0); daDung.push(t); return t; };
    const b = u.doc[i]({ he: () => ten('he'), she: () => ten('she'), lay: lay, mau: mau, nn: nn, co: co, SO: SO_CHU });
    b.u = u.so; b.i = i; return b;
  }
  T.dungBai = dungBai;
  const chungCu = (b, s) => s === undefined || !b.v[s] ? '' : 'Đọc lại câu: ' + ngoac(b.v[s].trim()) + ' ';
  function cauDoc(u, b, x) {
    const doan = { t: b.t, a: b.a, v: b.v, xd: b.xd }, cc = chungCu(b, x[3]);
    if (x[0] === 'tf') return cau('doc_tf', 'Read and tick True or False.', 'Đọc bài và chọn True (đúng) hoặc False (sai).', 2, u.so, Object.assign({ doan: doan, cau: x[1] }, TF(!!x[2]), { gt: cc + 'Vậy câu này ' + (x[2] ? 'đúng (True).' : 'sai (False).') }));
    if (x[0] === 'mc') return cau('doc_mc', 'Read and circle.', 'Đọc bài và chọn đáp án đúng.', x[4] || 2, u.so, Object.assign({ doan: doan, cau: x[1] }, chuPA(String(x[2][0]), x[2].slice(1).map(String), 3), { gt: cc + 'Đáp án: ' + String(x[2][0]).replace(/[.]$/, '') + '.' }));
    const dap = [].concat(x[2]).map(String);
    return cau('doc_go', 'Read and complete.', 'Đọc bài và viết từ còn thiếu vào chỗ trống.', 3, u.so, { loai: 'go', doan: doan, cau: x[1].replace('____', cham), goi: goiY(dap[0]), dap: dap, gt: cc + 'Từ cần điền: ' + dap[0] + '.' });
  }
  /** n câu hỏi về một bài đọc của Unit (cùng một bài) */
  T.cauBaiDoc = function (u, n, o) {
    if (!u.doc.length) return [];
    o = o || {}; const b = dungBai(u, o.i !== undefined ? o.i : nn(0, u.doc.length - 1)); let qs = b.q.slice();
    if (o.khongGo) qs = qs.filter((x) => x[0] !== 'go');
    let ds = o.giuThuTu === 0 ? tron(qs) : tron(qs.map((x, i) => i)).slice(0, n).sort((a, c) => a - c).map((i) => qs[i]);
    return ds.slice(0, n).map((x) => cauDoc(u, b, x));
  };
  /** Đọc và điền từ vào đoạn văn (có khung từ) */
  T.doanKhuyet = function (u, i) {
    if (!u.doc.length) return null;
    const cs = u.doc.map((_, j) => j), b = dungBai(u, i !== undefined ? i : lay(cs)); if (!b.k || b.k.length < 3) return null;
    const ks = tron(b.k).slice(0, u.lop <= 3 ? 4 : 5).sort((x, y) => x[0] - y[0] || b.v[x[0]].indexOf(x[1]) - b.v[y[0]].indexOf(y[1]));
    if (new Set(ks.map((x) => x[1].toLowerCase())).size < ks.length) return null;
    const v = b.v.slice(); let ok = true;
    ks.forEach((x, n) => { const re = new RegExp('(^|[^A-Za-z(])' + String(x[1]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])'); if (!re.test(v[x[0]])) { ok = false; return; } v[x[0]] = v[x[0]].replace(re, (a, d) => d + '(' + (n + 1) + ') ' + cham); });
    if (!ok) return null;
    return cau('doan_khuyet', 'Read and complete.', 'Đọc và chọn từ trong khung điền vào chỗ trống.', 2, u.so, { loai: 'khung', doan: { t: b.t, a: b.a, v: v, xd: b.xd }, hop: tron(ks.map((x) => x[1])), dap: ks.map((x) => x[1]), gt: 'Lần lượt điền: ' + ks.map((x, n) => '(' + (n + 1) + ') ' + x[1]).join(', ') + '.' });
  };
  /** Let's write: đọc thẻ thông tin rồi hoàn thành đoạn viết. unit.the: [x => ({ the: [[mục, giá trị]…], v: [câu có chỗ trống ____], dap: […] })] */
  T.theThongTin = function (u) {
    if (!u.the || !u.the.length) return null; const daDung = [], ten = (g) => { let t; do { t = lay(TEN[g]); } while (daDung.indexOf(t) >= 0); daDung.push(t); return t; };
    const b = lay(u.the)({ he: () => ten('he'), she: () => ten('she'), lay: lay, mau: mau, nn: nn, co: co, SO: SO_CHU }); let n = 0;
    const v = b.v.map((s) => s.replace(/____/g, () => '(' + (++n) + ') ' + cham));
    return cau('the', "Let's write.", 'Đọc thẻ thông tin rồi viết từ còn thiếu vào đoạn văn.', 3, u.so, { loai: 'khung', bang: b.the, doan: { v: v, xd: b.xd || v.some((s) => /^[A-Z][a-z]+: /.test(s)) ? 1 : undefined }, dap: b.dap.map((x) => Array.isArray(x) ? x[0] : x), dapNhieu: b.dap.map((x) => [].concat(x)), gt: 'Lần lượt điền: ' + b.dap.map((x, i) => '(' + (i + 1) + ') ' + [].concat(x)[0]).join(', ') + '.' });
  };

  Object.assign(T, { D: D, W: W, A: A, nn: nn, lay: lay, co: co, tron: tron, mau: mau, hoa: hoa, the_: the, theBatKy: theBatKy, tuPham: tuPham, LOAI_VI: LOAI_VI, cham: cham, SO_CHU: SO_CHU, gocHinh: gocHinh, boDau: boDau, bam: bam, TEN: TEN, tachTu: tachTu, goiY: goiY, cau: cau });

  /* ===================== XẾP BÀI =====================
     Nhóm dạng theo kĩ năng. Mỗi mục: [tên dạng, nguồn, lớp nhỏ nhất, lớp lớn nhất, mức] */
  const NHOM = {
    nghe: [['nghe_tranh', 'D', 1, 5, 1], ['nghe_dungsai', 'D', 1, 5, 1], ['nghe_so', 'D', 1, 5, 2], ['tu_tranh_nghe', 'W', 1, 3, 1], ['nghe_am', 'A', 1, 2, 1], ['nghe_tu', 'A', 3, 4, 1], ['nghe_dien', 'D', 2, 5, 2], ['nghe_yn', 'D', 2, 5, 2], ['nghe_dap', 'D', 3, 5, 3], ['nghe_tranh2', 'D', 3, 5, 3]],
    tu: [['tu_nhin', 'W', 1, 5, 1], ['tu_doc', 'W', 1, 3, 1], ['am_chu', 'A', 1, 2, 1], ['nghia', 'W', 2, 5, 1], ['am_dien', 'A', 3, 4, 1], ['khac_loai', 'W', 3, 5, 2], ['trong_am', 'A', 4, 5, 2], ['ngu_dieu', 'A', 5, 5, 2], ['bang_chu', 'A', 3, 3, 1], ['dem_chu', 'A', 3, 3, 1], ['am_khac', 'A', 3, 4, 3]],
    mau: [['nhin_cau', 'D', 1, 5, 1], ['nhin_dien', 'D', 1, 5, 1], ['yn', 'D', 2, 5, 2], ['mau_dien', 'D', 2, 5, 2], ['qua_khu', 'A', 5, 5, 2], ['hoi_dap', 'D', 2, 5, 2], ['dap_hoi', 'D', 3, 5, 3], ['sua_loi', 'D', 4, 5, 3]],
    doc: [['doc_tranh', 'D', 1, 5, 1], ['dungsai_tranh', 'D', 1, 5, 1], ['noi_tranh', 'D', 1, 5, 2], ['noi', 'D', 2, 5, 2]],
    viet: [['chu_thieu', 'W', 1, 4, 1], ['xep_chu', 'W', 1, 4, 2], ['viet_tu', 'W', 2, 5, 2], ['nhin_viet', 'D', 2, 5, 2], ['xep_cau', 'D', 1, 5, 2], ['mau_viet', 'D', 3, 5, 3]],
    vui: [['o_chu', 'W', 1, 4, 2]]
  };
  T.NHOM = NHOM;
  /** Gọi một dạng cho Unit u; trả null nếu Unit không có dữ liệu cho dạng ấy */
  T.goi = function (ma, u, o) {
    for (let v = 0; v < 12; v++) {
      let q = null;
      if (W[ma]) q = W[ma](u, o); else if (A[ma]) q = A[ma](u, o); else if (D[ma]) { const ms = u.mau.length ? tron(u.mau) : []; for (let i = 0; i < ms.length && !q; i++) if ((q = D[ma](u, ms[i], o))) q.mm = u.so + '.' + ms[i].i; }
      if (q) return q;
    }
    return null;
  };
  const dangCua = (nhom, lop, muc) => NHOM[nhom].filter((x) => lop >= x[2] && lop <= x[3] && (!muc || x[4] <= muc)).map((x) => x[0]);
  /** Lấy n câu của một kĩ năng, trải đều các Unit trong danh sách, không lặp dạng liền nhau, không trùng câu */
  function layNhom(nhom, us, n, o) {
    const ra = [], dem = o.dem, lop = us[0].lop; let i = o.vt || 0;
    for (let v = 0; ra.length < n && v < n * 40; v++) {
      const u = us[i % us.length], ds = dangCua(nhom, lop, o.muc).sort((a, b) => (dem[a] || 0) - (dem[b] || 0) + (_r() - .5) * .9);
      let q = null; for (let j = 0; j < ds.length && !q; j++) { if (ds.length > 2 && ra.length && ra[ra.length - 1].ma === ds[j]) continue; q = T.goi(ds[j], u, { pham: o.pham }); if (q && o.da[q.khoa]) q = null; }
      i++;
      if (!q) continue;
      o.da[q.khoa] = 1; dem[q.ma] = (dem[q.ma] || 0) + 1; ra.push(q);
    }
    o.vt = i; return ra;
  }
  T.layNhom = layNhom;
  /** Lượt luyện của một Unit: nghe, từ, mẫu câu, đọc, viết theo thứ tự Lesson 1 → 3 trong sách */
  T.luyen = function (lop, so, dem) {
    const u = T.unit(lop, so), o = { da: {}, dem: dem || {} }, us = [u], nho = lop <= 2;
    let ra = [];
    const a = layNhom('nghe', us, nho ? 3 : 4, o), b = layNhom('tu', us, nho ? 3 : 3, o), c = layNhom('mau', us, nho ? 2 : 3, o), d = layNhom('doc', us, nho ? 2 : 1, o), e = layNhom('viet', us, nho ? 2 : 3, o);
    ra = ra.concat(b.slice(0, 1), a.slice(0, 2), c.slice(0, 2), b.slice(1, 2), a.slice(2), c.slice(2), b.slice(2), d, e);
    const g = nho && co(.5) ? layNhom('vui', us, 1, o) : [];
    let doc = []; const dk = co(.35) ? T.doanKhuyet(u) : null; if (dk) doc = [dk]; else doc = T.cauBaiDoc(u, nho ? 2 : 3);
    if (!nho && co(.5)) { const t = T.theThongTin(u); if (t) e.pop(), doc.push(t); }
    return ra.concat(g, doc);
  };
  /** Bài kiểm tra ôn tập (Review) và bài thi học kỳ: đủ bốn phần Nghe – Từ vựng, mẫu câu – Đọc – Viết */
  T.PHAN = { nghe: 'Phần 1. Nghe (Listening)', tu: 'Phần 2. Từ vựng và mẫu câu', doc: 'Phần 3. Đọc (Reading)', viet: 'Phần 4. Viết (Writing)' };
  T.deThi = function (lop, dsSo, n, dem) {
    const us = tron(dsSo.map((s) => T.unit(lop, s))), o = { da: {}, dem: dem || {}, pham: dsSo }, ra = [], phan = (k, ds) => { ds.forEach((q, i) => { if (!i) q.phan = T.PHAN[k]; ra.push(q); }); };
    const p = Math.round(n / 4), sau = (ds) => ds.sort((a, b) => a.muc - b.muc);
    phan('nghe', sau(layNhom('nghe', us, p, o)));
    phan('tu', sau(layNhom('tu', us, Math.floor(p / 2), o)).concat(sau(layNhom('mau', us, p - Math.floor(p / 2), o))));
    let doc = []; const cd = tron(us.filter((u) => u.doc.length)); for (let i = 0; i < cd.length && doc.length < Math.ceil(p * .6); i++) doc = doc.concat(T.cauBaiDoc(cd[i], Math.min(3, p - doc.length)));
    phan('doc', sau(layNhom('doc', us, p - doc.length, o)).concat(doc));
    phan('viet', sau(layNhom('viet', us, n - ra.length, o)));
    return ra;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
