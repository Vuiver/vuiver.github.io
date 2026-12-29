/* =====================================================================
   BÀI TẬP VÀ BÀI THI TIẾNG ANH LỚP 1–5 (Global Success) – phần hiển thị, chấm bài, dùng chung cho 5 trang /tieng-anh-lop-N (27/12/2026)
   - Câu hỏi do TiengAnhDang (tieng-anh-dang-chung.js, tieng-anh-dang-lop-N.js) sinh theo Unit; tệp này vẽ câu, nhận bài làm, chấm, đọc bài nghe.
   - Trang gọi: BaiTapTA.gan({...}) một lần, rồi BaiTapTA.moUnit(unit) khi đổi Unit; BaiTapTA.moThi(1|2) mở bài thi cuối học kỳ.
   - Bài nghe đọc bằng giọng máy của trình duyệt (Web Speech); lời thoại A, B dùng hai giọng nếu máy có.
   ===================================================================== */
(function (w, d) {
  'use strict';
  const T = w.TiengAnhDang, BT = w.BaiTapTA = {};
  let C = null;                    // các hàm của trang (gan)
  let L = null;                    // lượt đang làm: { kieu: 'luyen'|'thi', cau: [...], vt, st: [...], dung: [...], … }
  let hen = null;                  // hẹn giờ sang câu, đọc tự động
  const demUnit = {};              // đếm dạng đã ra theo Unit để lượt sau đổi dạng
  const HINH = '/assets/ta/', AN = 'an';
  const el = (id) => d.getElementById(id);
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tao = (the, lop, html) => { const e = d.createElement(the); if (lop) e.className = lop; if (html !== undefined) e.innerHTML = html; return e; };
  const anhHtml = (a, alt) => '<img src="' + HINH + esc(a) + '.svg" alt="' + esc(alt || 'Tranh') + '" width="120" height="120" draggable="false">';
  const chuCau = (s) => esc(s).replace(/_{3,}/g, '<span class="tabt-trong"></span>').replace(/\n/g, '<br>');
  const KY = ['a', 'b', 'c', 'd', 'e', 'f'];

  /* ===================== GIAO DIỆN ===================== */
  const CSS = `
#khuTuVungChiTiet{height:auto!important;max-height:none!important;justify-content:flex-start!important}
.the-tu{min-width:0}.tabt-tuanh .tu-anh,.tabt-tuanh .tu-viet{overflow-wrap:anywhere}
#khuBaiTap{height:auto!important;max-height:none!important;min-height:min(620px,calc(100vh - 110px));justify-content:flex-start!important}
.tabt{display:flex;flex-direction:column;gap:12px;flex:1;min-width:0}
.tabt-dau{display:flex;align-items:center;gap:10px 12px;flex-wrap:wrap;background:rgba(6,30,100,.5);padding:9px 14px;border-radius:12px;border-left:4px solid var(--vang)}
.tabt-so{font-family:"Baloo 2",sans-serif;font-weight:800;color:var(--vang);font-size:16px;white-space:nowrap}
.tabt-de{flex:1 1 240px;min-width:0;line-height:1.35}
.tabt-de b{font-family:"Baloo 2",sans-serif;font-size:18px;color:#fff;font-weight:800;margin-right:6px}
.tabt-de span{font-size:14px;color:var(--mo)}
.tabt-nghe{display:flex;gap:8px;flex-wrap:wrap}
.tabt-loa{display:inline-flex;align-items:center;gap:6px;padding:8px 15px;border-radius:999px;background:linear-gradient(180deg,#ffd84d,#f5a800);color:#041c66;font-weight:800;font-size:14.5px;box-shadow:0 3px 12px rgba(245,168,0,.4);touch-action:manipulation}
.tabt-loa.phu{background:rgba(255,255,255,.14);color:#fff;box-shadow:none;border:1.5px solid var(--vien);padding:7px 12px;font-size:13px}
.tabt-loa.dang{animation:tabtNhip .9s ease-in-out infinite}
@keyframes tabtNhip{50%{transform:scale(1.06)}}
.tabt-phan{align-self:flex-start;background:rgba(255,216,77,.16);border:1.5px solid rgba(255,216,77,.55);color:#ffe89a;font-weight:800;font-size:13px;padding:4px 12px;border-radius:999px}
.tabt-than{display:flex;flex-direction:column;gap:14px;flex:1;min-width:0}
.tabt-doan{background:#fffdf5;color:#1c2b4a;border-radius:16px;padding:14px 16px;font-size:17px;line-height:1.6;box-shadow:0 6px 18px rgba(0,10,40,.35);min-width:0}
.tabt-doan h4{margin:0 0 6px;font-family:"Baloo 2",sans-serif;font-size:20px;line-height:1.2;color:#0b3fb8;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.tabt-doan h4 button{font-size:12.5px;font-weight:700;color:#0b3fb8;background:#e4edff;border-radius:999px;padding:4px 11px;font-family:"Be Vietnam Pro",sans-serif}
.tabt-doan img{float:right;width:118px;height:118px;margin:0 0 6px 12px;border-radius:12px}
.tabt-doan p{margin:0}.tabt-doan p+p{margin-top:3px}.tabt-doan p b{color:#0b3fb8}
.tabt-bang{border-collapse:collapse;background:#fffdf5;color:#1c2b4a;border-radius:12px;overflow:hidden;width:100%;font-size:15.5px;box-shadow:0 6px 18px rgba(0,10,40,.3)}
.tabt-bang td{border:1px solid #d9deea;padding:7px 12px}.tabt-bang td:first-child{background:#eaf1ff;font-weight:700;width:46%}
.tabt-cau{display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;flex:1;min-width:0}
.tabt-anh{background:#fff;border-radius:20px;padding:7px;border:3px solid rgba(255,216,77,.95);box-shadow:0 8px 24px rgba(0,5,30,.45);line-height:0}
.tabt-anh img{width:clamp(150px,27vh,230px);height:auto;border-radius:13px}
.tabt-lon{font-family:"Baloo 2",sans-serif;font-weight:700;font-size:25px;line-height:1.4;text-align:center;color:#fff;background:linear-gradient(135deg,rgba(255,216,77,.16),rgba(14,165,233,.16));border:1.5px solid rgba(255,216,77,.45);border-radius:16px;padding:9px 20px;max-width:100%;overflow-wrap:anywhere}
.tabt-trong{display:inline-block;min-width:92px;border-bottom:3px dashed var(--vang);height:.95em;margin:0 5px;vertical-align:baseline}
.tabt-lam{width:100%;display:flex;flex-direction:column;gap:12px;align-items:center}
.tabt-ls{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;width:100%;max-width:860px}
.tabt-ls.hai{grid-template-columns:repeat(2,minmax(0,1fr));max-width:460px}
.tabt-pa{display:flex;align-items:center;gap:12px;text-align:left;background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.05));border:2px solid var(--vien);border-radius:14px;padding:10px 14px;font-size:17.5px;font-weight:700;color:#fff;line-height:1.35;transition:border-color .15s,transform .15s,background .15s;touch-action:manipulation;min-width:0}
.tabt-pa i{font-style:normal;flex:none;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:#0b3488;border:1.5px solid var(--vien);font-family:"Baloo 2",sans-serif;font-weight:800;font-size:17px}
.tabt-pa span{min-width:0;overflow-wrap:anywhere}
.tabt-ls-anh{display:grid;grid-template-columns:repeat(var(--cot,3),minmax(0,190px));gap:14px;justify-content:center;width:100%}
.tabt-ls-anh .tabt-pa{flex-direction:column;gap:7px;padding:8px;text-align:center;font-size:18px;background:rgba(255,255,255,.1)}
.tabt-ls-anh .tabt-pa em{display:block;background:#fff;border-radius:12px;padding:5px;width:100%;line-height:0}
.tabt-ls-anh .tabt-pa img{width:100%;height:auto;border-radius:9px}
@media(hover:hover){.tabt-pa:not([disabled]):hover{border-color:var(--vang);transform:translateY(-2px)}}
.tabt-pa.chon{border-color:var(--vang);background:rgba(255,216,77,.24)}
.tabt-pa.chon i{background:var(--vang);color:#041c66}
.tabt-pa.dung{border-color:#fff!important;background:linear-gradient(180deg,#22a552,#15803d)!important}
.tabt-pa.dung i{background:#fff;color:#15803d}
.tabt-pa.sai{border-color:#fff!important;background:linear-gradient(180deg,#e04848,#b91c1c)!important;animation:shake .45s ease-in-out}
.tabt-pa.sai i{background:#fff;color:#b91c1c}
.tabt-pa[disabled]{cursor:default}
.tabt-so-anh{position:relative}
.tabt-so-anh u{position:absolute;top:-9px;right:-9px;width:36px;height:36px;border-radius:50%;background:var(--vang);color:#041c66;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:20px;display:grid;place-items:center;text-decoration:none;box-shadow:0 3px 10px rgba(0,0,0,.4);border:2px solid #fff}
.tabt-so-anh u:empty{background:#fff;border-color:#8fb4ff}
.tabt-hang{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}
.tabt-dong{min-height:58px;width:100%;max-width:820px;background:rgba(255,255,255,.08);border:2px dashed rgba(255,216,77,.6);border-radius:14px;padding:8px 12px}
.tabt-tu{background:#fff;color:#0b2a6b;border-radius:11px;padding:8px 15px;font-family:"Baloo 2",sans-serif;font-weight:700;font-size:20px;line-height:1.25;box-shadow:0 3px 0 #b9c8e8;touch-action:manipulation}
.tabt-tu[disabled]{opacity:.28;box-shadow:none}
.tabt-dong .tabt-tu{background:#ffe89a}.tabt-cham{font-family:"Baloo 2",sans-serif;font-weight:800;font-size:28px;color:var(--vang)}
.tabt-o{width:46px;height:52px;border-radius:10px;background:rgba(255,255,255,.1);border:2px solid var(--vien);display:grid;place-items:center;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:27px;color:#fff}
.tabt-o.trong{border:2.5px dashed var(--vang);background:rgba(255,216,77,.12);color:var(--vang)}
.tabt-chu{min-width:46px;height:48px;font-size:25px;padding:0 10px}
.tabt-nhap{font-family:"Baloo 2",sans-serif;font-weight:700;font-size:24px;text-align:center;color:#0b2a6b;background:#fff;border:3px solid var(--vang);border-radius:14px;padding:8px 14px;width:min(100%,360px)}
.tabt-nhap.dai{width:min(100%,640px);font-size:21px}
.tabt-goi{font-family:"Baloo 2",sans-serif;font-size:21px;letter-spacing:1px;color:#ffe89a;white-space:pre-wrap;text-align:center}
.tabt-noi{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:9px 26px;width:100%;max-width:880px;align-items:stretch}
.tabt-noi.co-anh{grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr)}
.tabt-ve{position:relative;display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.1);border:2px solid var(--vien);border-radius:13px;padding:8px 12px;font-size:17px;font-weight:700;text-align:left;line-height:1.3;min-height:50px;touch-action:manipulation;min-width:0;overflow-wrap:anywhere}
.tabt-ve i{font-style:normal;flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#0b3488;border:1.5px solid var(--vien);font-family:"Baloo 2",sans-serif;font-size:15px}
.tabt-ve em{background:#fff;border-radius:10px;padding:3px;line-height:0;margin:auto}.tabt-ve img{width:clamp(60px,9.5vh,84px);height:auto;border-radius:8px}
.tabt-ve.dang{border-color:var(--vang);background:rgba(255,216,77,.25)}
.tabt-ve[data-cap]{border-color:var(--mc);background:color-mix(in srgb,var(--mc) 32%,transparent)}
.tabt-ve[data-cap] i{background:var(--mc);border-color:#fff;color:#fff}
.tabt-ve.sai-cap{outline:3px solid #ff6b6b}.tabt-ve.dung-cap{outline:3px solid #4ade80}
.tabt-dien{display:inline-flex;min-width:84px;justify-content:center;border-bottom:2.5px solid #0b3fb8;color:#0b3fb8;font-weight:800;padding:0 7px;margin:0 2px;line-height:1.3;background:#eef4ff;border-radius:6px 6px 0 0;vertical-align:baseline}
.tabt-dien.trong{color:#8fa3c8;font-weight:600}.tabt-dien.cho{background:#fff3c4;border-color:#f5a800}
input.tabt-dien{font:inherit;font-weight:800;text-align:center;width:9.5em;max-width:100%;border:0;border-bottom:2.5px solid #0b3fb8;color:#0b3fb8}
.tabt-dien.ok{background:#d9f7e2;border-color:#15803d;color:#15803d}.tabt-dien.hong{background:#ffe1e1;border-color:#b91c1c;color:#b91c1c}
.tabt-luoi{display:grid;gap:3px;background:#fff;padding:7px;border-radius:14px;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 8px 24px rgba(0,5,30,.4)}
.tabt-luoi b{width:clamp(32px,8.2vw,44px);height:clamp(32px,8.2vw,44px);display:grid;place-items:center;font-family:"Baloo 2",sans-serif;font-size:22px;color:#0b2a6b;background:#f1f5ff;border-radius:7px;cursor:pointer}
.tabt-luoi b.qua{background:#ffe89a}.tabt-luoi b.xong{background:#9be7b4}
.tabt-tim{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.tabt-tim div{background:#fff;border-radius:12px;padding:5px;width:92px;text-align:center;color:#0b2a6b;font-weight:800;font-size:13.5px;border:3px solid transparent}
.tabt-tim img{width:100%;height:auto;border-radius:8px}.tabt-tim .xong{border-color:#4ade80}
.tabt-bao{border-radius:13px;padding:10px 15px;font-size:15px;line-height:1.5;font-weight:600}
.tabt-bao.dung{background:rgba(34,197,94,.24);border:1.5px solid var(--la-sang);color:#c9f7d6}
.tabt-bao.sai{background:rgba(239,68,68,.22);border:1.5px solid #f87171;color:#ffe0e0}
.tabt-bao b{color:#fff}.tabt-bao .gt{display:block;margin-top:3px;font-weight:500}
.tabt-chan{display:flex;justify-content:center;gap:12px;flex-wrap:wrap;position:sticky;bottom:0;padding:8px 0 2px;z-index:5}
.tabt-nutc{display:inline-flex;align-items:center;gap:8px;padding:10px 26px;border-radius:999px;font-family:"Baloo 2",sans-serif;font-weight:800;font-size:17px;background:linear-gradient(180deg,#ffd84d,#f59e0b);color:#041c66;box-shadow:0 4px 18px rgba(0,10,40,.45)}
.tabt-nutc[disabled]{filter:grayscale(.75);opacity:.6;cursor:not-allowed}
.tabt-nutc.phu{background:#123f9f;color:#fff;border:1.5px solid var(--vien)}
.tabt-thi-dau{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px 14px;background:rgba(6,30,100,.62);border:1.5px solid var(--vien);border-radius:14px;padding:8px 14px}
.tabt-dh{font-family:"Baloo 2",sans-serif;font-weight:800;font-size:22px;color:var(--vang);font-variant-numeric:tabular-nums}
.tabt-dh.gap{color:#ff9d9d}
.tabt-cc{display:flex;flex-wrap:wrap;gap:6px}
.tabt-cc button{width:32px;height:32px;border-radius:9px;background:rgba(255,255,255,.12);border:1.5px solid var(--vien);font-weight:800;font-size:13.5px}
.tabt-cc button.roi{background:#1e6bff}.tabt-cc button.nay{border-color:var(--vang);box-shadow:0 0 0 2px var(--vang)}
.tabt-hoi{background:rgba(255,216,77,.16);border:1.5px solid var(--vang);border-radius:14px;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-weight:700}
.tabt-kq{display:flex;flex-direction:column;gap:14px}
.tabt-diem{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:rgba(6,30,100,.6);border:1.5px solid var(--vien);border-radius:18px;padding:16px 20px}
.tabt-diem>strong{font-family:"Baloo 2",sans-serif;font-size:52px;line-height:1;color:var(--vang)}.tabt-diem>strong small{font-size:24px;color:var(--mo)}
.tabt-diem h3{margin:0;font-family:"Baloo 2",sans-serif;font-size:23px}.tabt-diem p{margin:3px 0 0;color:var(--mo);font-size:14.5px}
.tabt-pt{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.tabt-pt div{background:rgba(255,255,255,.08);border:1px solid var(--vien);border-radius:13px;padding:10px 13px;font-size:14px;color:var(--mo)}.tabt-pt b{display:block;color:#fff;font-size:20px;font-family:"Baloo 2",sans-serif}
.tabt-xem{background:rgba(255,255,255,.07);border:1px solid rgba(120,200,255,.35);border-left:5px solid #f87171;border-radius:13px;padding:11px 14px;font-size:15px;line-height:1.5}
.tabt-xem.ok{border-left-color:#4ade80}
.tabt-xem h5{margin:0 0 4px;font-size:15px;color:var(--vang)}.tabt-xem .hang{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:5px 0}
.tabt-xem img{width:64px;height:64px;background:#fff;border-radius:9px;padding:2px}.tabt-xem q{quotes:none;font-weight:700;color:#fff}
.tabt-xem .da{color:#a7f3c0;font-weight:700}.tabt-xem .bl{color:#ffc9c9}
.tabt-thu img{width:46px;height:46px;border-radius:9px;background:#fff;padding:1px;flex:none}
.the-tu .tabt-tuanh{display:flex;align-items:center;gap:10px;min-width:0}
.the-tu .tabt-tuanh img{width:52px;height:52px;border-radius:10px;background:#fff;padding:2px;flex:none}
.the-unit.the-thi{background:linear-gradient(135deg,rgba(255,216,77,.22),rgba(255,120,60,.16));border-color:rgba(255,216,77,.65)}
.the-unit.the-thi .so-tron{background:linear-gradient(135deg,#ffd84d,#ff9900);color:#041c66;border-color:#fff}
@media(min-width:861px){
.tabt-than.co-doan{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:18px;align-items:start}
.tabt-than.co-doan .tabt-ls,.tabt-than.co-doan .tabt-ls.hai{grid-template-columns:1fr;max-width:none}
.tabt-than.mot-cot{display:flex}
}
@media(max-width:860px){
.tabt-thi-dau{grid-template-columns:1fr auto}.tabt-thi-dau .tabt-cc{grid-column:1/-1;grid-row:2}.tabt-pt{grid-template-columns:1fr 1fr}
.tv-luoi{grid-template-columns:repeat(2,minmax(0,1fr))!important}.tv-luoi .the-tu{padding:7px 8px;gap:6px}.the-tu .tabt-tuanh{gap:7px}.the-tu .tabt-tuanh img{width:40px;height:40px}.tv-luoi .the-tu .tu-anh{font-size:13.5px;line-height:1.2}.tv-luoi .the-tu .nut-doc{width:26px;height:26px;font-size:12px;flex:none}
#khuBaiTap .cham-cau{width:14px;height:14px}
.tabt{gap:10px}.tabt-de b{font-size:16.5px}.tabt-de span{font-size:13px;display:block}
.tabt-lon{font-size:20px;padding:8px 13px}.tabt-anh img{width:clamp(130px,24vh,190px)}
.tabt-ls{grid-template-columns:1fr;gap:8px}.tabt-pa{font-size:16.5px;padding:9px 12px}
.tabt-ls-anh{gap:9px}.tabt-ls-anh .tabt-pa{padding:6px;font-size:15.5px}
.tabt-doan{font-size:16px;padding:12px 13px;line-height:1.55}.tabt-doan img{width:86px;height:86px}
.tabt-noi{gap:8px 10px}.tabt-ve{font-size:15px;padding:7px 8px;gap:7px}.tabt-ve i{width:24px;height:24px;font-size:13px}
.tabt-tu{font-size:18px;padding:7px 12px}.tabt-o{width:38px;height:46px;font-size:23px}.tabt-chu{min-width:42px;height:44px;font-size:22px}
.tabt-nutc{padding:10px 20px;font-size:16px}.tabt-diem>strong{font-size:42px}
.tabt-ls-anh.bon{grid-template-columns:repeat(2,minmax(0,170px))}
}
@media(prefers-reduced-motion:reduce){.tabt-loa.dang,.tabt-pa.sai{animation:none}}
`;

  /* ===================== ĐỌC BÀI NGHE ===================== */
  const coTiengNoi = 'speechSynthesis' in w && 'SpeechSynthesisUtterance' in w;
  const LA = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa|deranged|hysterical|junior|ralph/i;
  const NU = /samantha|aria|jenny|\bava\b|allison|zoe|susan|karen|moira|tessa|zira|google us english|female|serena|\bkate\b|joanna|michelle|sonia|libby|natasha/i, NAM = /daniel|\balex\b|aaron|\bguy\b|david|\bmark\b|uk english male|arthur|oliver|\btom\b|eddy|reed|ryan|christopher|eric|brian|matthew|\bmale\b/i;
  function haiGiong() {
    const v = coTiengNoi ? (w.speechSynthesis.getVoices() || []).filter((x) => /^en([-_]|$)/i.test(x.lang) && !LA.test(x.name)) : [];
    if (!v.length) return [null, null];
    const nhat = (re, bo) => v.filter((x) => x !== bo).map((x) => [(re.test(x.name) ? 5 : 0) + (/en[-_]US/i.test(x.lang) ? 3 : /en[-_]GB/i.test(x.lang) ? 2 : 0) + (/natural|premium|enhanced|online/i.test(x.name) ? 2 : 0), x]).sort((a, b) => b[0] - a[0]).map((x) => x[1])[0];
    const a = nhat(NU), b = nhat(NAM, a);
    return [a, b || a];
  }
  let luotDoc = 0;
  /** Đọc lần lượt các câu [[người, câu], …]; người B dùng giọng thứ hai; '1', '2'… đọc kèm số thứ tự */
  function doc(ds, cham, nut) {
    if (!C.coAm()) { if (nut) C.bao('🔇 Âm thanh đang tắt. Bấm nút loa ở đầu trang để bật.'); return; }
    if (!coTiengNoi) { if (nut) C.bao('Trình duyệt này chưa đọc được tiếng Anh. Bấm “Xem lời” để đọc lời bài nghe.'); return; }
    const n = ++luotDoc, g = haiGiong(), nguoi = [];
    w.speechSynthesis.cancel();
    if (nut) nut.classList.add('dang');
    const xong = () => { if (nut) nut.classList.remove('dang'); };
    ds.forEach((l, i) => {
      if (l[0] && nguoi.indexOf(l[0]) < 0) nguoi.push(l[0]);
      const so = /^\d+$/.test(l[0]), hai = !so && l[0] && nguoi.indexOf(l[0]) % 2 === 1;
      const u = new w.SpeechSynthesisUtterance((so ? 'Number ' + l[0] + '. ' : '') + String(l[1]).replace(/_{3,}/g, ' '));
      u.lang = 'en-US'; const v = hai ? g[1] : g[0]; if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = cham ? .58 : C.lop <= 2 ? .78 : .86; u.pitch = hai ? (g[1] && g[1] !== g[0] ? 1 : .78) : 1.08;
      if (i === ds.length - 1) { u.onend = () => { if (n === luotDoc) xong(); }; u.onerror = xong; }
      w.speechSynthesis.speak(u);
    });
    if (w.speechSynthesis.resume) w.speechSynthesis.resume();          // iPhone hay tự tạm dừng ngay sau khi bắt đầu đọc
    if (nut) setTimeout(() => { if (n === luotDoc && !w.speechSynthesis.speaking) xong(); }, 1500);
  }
  const loiNghe = (q) => q.nghe.map((l) => (l[0] ? '<b>' + esc(l[0]) + ':</b> ' : '') + esc(l[1])).join('<br>');

  /* ===================== SO ĐÁP ÁN GÕ ===================== */
  const RUT = { "can't": 'cannot', "won't": 'will not', "shan't": 'shall not', "let's": 'let us' };
  /** Chuẩn hoá câu gõ: bỏ dấu câu, viết thường, viết đủ I'm → I am, don't → do not, It's → It is */
  BT.chuan = function (s) {
    return String(s || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”]/g, ' ').replace(/[a-z]+'[a-z]+|[a-z]+s'/g, (t) => RUT[t] || t.replace(/n't$/, ' not').replace(/'m$/, ' am').replace(/'re$/, ' are').replace(/'ll$/, ' will').replace(/'ve$/, ' have').replace(/'d$/, ' would').replace(/^(it|he|she|that|this|there|here|what|where|who|when|how|why)'s$/, '$1 is')).replace(/\bcan not\b/g, 'cannot').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  };
  const goDung = (s, dap) => { const x = BT.chuan(s); return !!x && dap.some((y) => BT.chuan(y) === x); };

  /* ===================== CÁC KIỂU CÂU =====================
     Mỗi kiểu: ve(q, hop, st, doi) vẽ phần làm bài và ghi bài làm vào st; du(q, st) đã làm xong chưa; cham(q, st) đúng hay sai; khoa(q, hop, st) tô đúng sai rồi khoá lại */
  const MAU_CAP = ['#f97316', '#a855f7', '#0ea5e9', '#22c55e', '#ec4899'];
  const K = {};
  K.chon = {
    ve(q, hop, st, doi) {
      const coAnh = q.pa.some((p) => p.a), ls = tao('div', coAnh ? 'tabt-ls-anh' + (q.pa.length === 4 ? ' bon' : '') : 'tabt-ls' + (q.pa.length === 2 && q.pa.every((p) => p.t.length < 12) ? ' hai' : ''));
      if (coAnh) ls.style.setProperty('--cot', Math.min(4, q.pa.length));
      q.pa.forEach((p, i) => {
        const b = tao('button', 'tabt-pa' + (st.v === i ? ' chon' : ''), coAnh ? '<em>' + anhHtml(p.a, 'Tranh ' + KY[i]) + '</em>' + (p.t ? '<span>' + esc(p.t) + '</span>' : '<i>' + KY[i] + '</i>') : '<i>' + KY[i] + '</i><span>' + esc(p.t) + '</span>');
        b.type = 'button'; b.onclick = () => { st.v = i; ls.querySelectorAll('.tabt-pa').forEach((x, j) => x.classList.toggle('chon', j === i)); doi(true); };
        ls.appendChild(b);
      });
      hop.appendChild(ls);
    },
    du: (q, st) => st.v !== undefined,
    cham: (q, st) => st.v === q.dung,
    khoa(q, hop, st) { hop.querySelectorAll('.tabt-pa').forEach((b, i) => { b.disabled = true; b.classList.remove('chon'); if (i === q.dung) b.classList.add('dung'); else if (i === st.v) b.classList.add('sai'); }); }
  };
  K.so = {
    ve(q, hop, st, doi) {
      st.v = st.v || []; const ls = tao('div', 'tabt-ls-anh' + (q.anh.length === 4 ? ' bon' : '')); ls.style.setProperty('--cot', q.anh.length);
      const ve = () => ls.querySelectorAll('u').forEach((u, i) => { const k = st.v.indexOf(i); u.textContent = k < 0 ? '' : k + 1; });
      q.anh.forEach((a, i) => { const b = tao('button', 'tabt-pa tabt-so-anh', '<em>' + anhHtml(a, 'Tranh ' + (i + 1)) + '</em><u></u>'); b.type = 'button'; b.onclick = () => { const k = st.v.indexOf(i); if (k >= 0) st.v.splice(k); else st.v.push(i); ve(); doi(); }; ls.appendChild(b); });
      hop.appendChild(ls); hop.appendChild(tao('div', '', '<span style="color:var(--mo);font-size:14px">Bấm tranh theo thứ tự nghe được: tranh thứ nhất, thứ hai… Bấm lại để bỏ số.</span>')); ve();
    },
    du: (q, st) => (st.v || []).length === q.anh.length,
    cham: (q, st) => q.anh.every((_, i) => st.v.indexOf(i) + 1 === q.dung[i]),
    khoa(q, hop, st) { hop.querySelectorAll('.tabt-pa').forEach((b, i) => { b.disabled = true; const dg = (st.v || []).indexOf(i) + 1 === q.dung[i]; b.classList.add(dg ? 'dung' : 'sai'); b.querySelector('u').textContent = q.dung[i]; }); }
  };
  K.xep = {
    ve(q, hop, st, doi) {
      const cuoi = q.tu.filter((x) => /^[.!?]$/.test(x)).pop() || '', tu = q.tu.filter((x) => x !== cuoi || !/^[.!?]$/.test(x)); st.v = st.v || []; st.tu = tu;
      const dong = tao('div', 'tabt-dong tabt-hang'), kho = tao('div', 'tabt-hang');
      const ve = () => {
        dong.innerHTML = ''; kho.innerHTML = '';
        st.v.forEach((i, k) => { const b = tao('button', 'tabt-tu', esc(tu[i])); b.type = 'button'; b.onclick = () => { st.v.splice(k, 1); ve(); doi(); }; dong.appendChild(b); });
        if (cuoi) dong.appendChild(tao('span', 'tabt-cham', esc(cuoi)));
        tu.forEach((x, i) => { const b = tao('button', 'tabt-tu', esc(x)); b.type = 'button'; b.disabled = st.v.indexOf(i) >= 0; b.onclick = () => { st.v.push(i); ve(); doi(); }; kho.appendChild(b); });
      };
      hop.appendChild(dong); hop.appendChild(kho); ve();
    },
    du: (q, st) => !!st.tu && (st.v || []).length === st.tu.length,
    cham: (q, st) => goDung(st.v.map((i) => st.tu[i]).join(' '), q.dap),
    khoa(q, hop) { hop.querySelectorAll('button').forEach((b) => { b.disabled = true; }); }
  };
  K.chu = {
    ve(q, hop, st, doi) {
      st.v = st.v || []; const trong = []; q.khung.forEach((c, i) => { if (c === '_') trong.push(i); });
      const hang = tao('div', 'tabt-hang'), kho = tao('div', 'tabt-hang');
      const them = (i) => { if (st.v.length < trong.length && st.v.indexOf(i) < 0) { st.v.push(i); ve(); doi(); } };
      const ve = () => {
        hang.innerHTML = ''; kho.innerHTML = '';
        q.khung.forEach((c, i) => { const k = trong.indexOf(i), o = tao(k >= 0 ? 'button' : 'span', 'tabt-o' + (k >= 0 ? ' trong' : ''), k >= 0 ? (st.v[k] !== undefined ? esc(q.ke[st.v[k]]) : '') : esc(c)); if (k >= 0) { o.type = 'button'; o.setAttribute('aria-label', 'Ô chữ ' + (i + 1)); o.onclick = () => { if (st.v[k] !== undefined) { st.v.splice(k, 1); ve(); doi(); } }; } hang.appendChild(o); });
        q.ke.forEach((c, i) => { const b = tao('button', 'tabt-tu tabt-chu', esc(c)); b.type = 'button'; b.disabled = st.v.indexOf(i) >= 0; b.onclick = () => them(i); kho.appendChild(b); });
      };
      st.phim = (e) => { if (e.key === 'Backspace') { if (st.v.length) { st.v.pop(); ve(); doi(); e.preventDefault(); } return; } if (/^[a-z]$/i.test(e.key)) { const i = q.ke.findIndex((c, j) => c.toLowerCase() === e.key.toLowerCase() && st.v.indexOf(j) < 0); if (i >= 0) them(i); } };
      hop.appendChild(hang); hop.appendChild(kho); ve();
    },
    du: (q, st) => (st.v || []).length === q.khung.filter((c) => c === '_').length,
    cham: (q, st) => { let k = 0; return goDung(q.khung.map((c) => (c === '_' ? q.ke[st.v[k++]] : c)).join(''), q.dap); },
    khoa(q, hop) { hop.querySelectorAll('button').forEach((b) => { b.disabled = true; }); }
  };
  K.go = {
    ve(q, hop, st, doi) {
      const o = tao('input', 'tabt-nhap' + (q.dai ? ' dai' : '')); o.type = 'text'; o.autocomplete = 'off'; o.spellcheck = false; o.setAttribute('autocapitalize', 'off'); o.setAttribute('autocorrect', 'off'); o.setAttribute('lang', 'en'); o.setAttribute('aria-label', q.dai ? 'Viết câu tiếng Anh' : 'Viết từ còn thiếu'); o.placeholder = q.dai ? 'Viết câu tiếng Anh…' : 'Gõ từ ở đây…'; o.value = st.v || ''; o.maxLength = 90;
      o.oninput = () => { st.v = o.value; doi(); }; o.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (K.go.du(q, st)) doi('enter'); } };
      if (q.goi) hop.appendChild(tao('div', 'tabt-goi', esc(q.goi)));
      hop.appendChild(o); st.o = o;
    },
    du: (q, st) => !!String(st.v || '').trim(),
    cham: (q, st) => goDung(st.v, q.dap),
    khoa(q, hop, st) { const o = hop.querySelector('input'); if (o) { o.disabled = true; o.style.borderColor = K.go.cham(q, st) ? '#4ade80' : '#ff6b6b'; } }
  };
  K.noi = {
    ve(q, hop, st, doi) {
      st.v = st.v || q.trai.map(() => -1); const coAnh = q.phai.some((p) => p.a), bang = tao('div', 'tabt-noi' + (coAnh ? ' co-anh' : '')); let dang = null; const T1 = [], P1 = [];
      const ve = () => {
        T1.forEach((b, i) => { const c = st.v[i] >= 0; b.classList.toggle('dang', !!dang && dang[0] === 't' && dang[1] === i); if (c) { b.dataset.cap = 1; b.style.setProperty('--mc', MAU_CAP[i % 5]); } else delete b.dataset.cap; });
        P1.forEach((b, j) => { const i = st.v.indexOf(j); b.classList.toggle('dang', !!dang && dang[0] === 'p' && dang[1] === j); b.querySelector('i').textContent = i >= 0 ? i + 1 : KY[j]; if (i >= 0) { b.dataset.cap = 1; b.style.setProperty('--mc', MAU_CAP[i % 5]); } else delete b.dataset.cap; });
      };
      const bam = (ben, k) => {
        if (ben === 't' && st.v[k] >= 0) { st.v[k] = -1; dang = ['t', k]; } else if (ben === 'p' && st.v.indexOf(k) >= 0) { st.v[st.v.indexOf(k)] = -1; dang = ['p', k]; }
        else if (dang && dang[0] !== ben) { const i = ben === 't' ? k : dang[1], j = ben === 'p' ? k : dang[1]; st.v[i] = j; dang = null; } else dang = dang && dang[0] === ben && dang[1] === k ? null : [ben, k];
        ve(); doi();
      };
      for (let i = 0; i < Math.max(q.trai.length, q.phai.length); i++) {
        const a = tao('button', 'tabt-ve', '<i>' + (i + 1) + '</i><span>' + esc(q.trai[i].t) + '</span>'), p = q.phai[i], b = tao('button', 'tabt-ve', '<i>' + KY[i] + '</i>' + (p.a ? '<em>' + anhHtml(p.a, 'Tranh ' + KY[i]) + '</em>' : '<span>' + esc(p.t) + '</span>'));
        a.type = b.type = 'button'; a.onclick = () => bam('t', i); b.onclick = () => bam('p', i); T1.push(a); P1.push(b); bang.appendChild(a); bang.appendChild(b);
      }
      hop.appendChild(bang); hop.appendChild(tao('div', '', '<span style="color:var(--mo);font-size:14px">Bấm một ô bên trái rồi bấm ô phù hợp bên phải.</span>')); ve();
    },
    du: (q, st) => (st.v || []).every((x) => x >= 0) && !!st.v,
    cham: (q, st) => st.v.every((x, i) => tuongDuong(q, x, q.dung[i])),
    khoa(q, hop, st) { const b = hop.querySelectorAll('.tabt-ve'); b.forEach((x) => { x.disabled = true; }); (st.v || []).forEach((x, i) => { b[i * 2].classList.add(tuongDuong(q, x, q.dung[i]) ? 'dung-cap' : 'sai-cap'); }); }
  };
  /** Hai vế phải giống hệt nhau thì nối vế nào cũng đúng */
  function tuongDuong(q, a, b) { return a === b || (a >= 0 && q.phai[a] && q.phai[b] && (q.phai[a].t || '') === (q.phai[b].t || '') && (q.phai[a].a || '') === (q.phai[b].a || '')); }
  K.khung = {
    ve(q, hop, st, doi) {
      const n = q.dap.length; st.v = st.v || Array(n).fill(q.hop ? -1 : '');
      const the = tao('div', 'tabt-doan'), ta = (s) => esc(s).replace(/\((\d+)\) _{3,}/g, (m, k) => '(' + k + ') ' + (q.hop ? '<button type="button" class="tabt-dien trong" data-k="' + (k - 1) + '">…</button>' : '<input class="tabt-dien" data-k="' + (k - 1) + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="en" aria-label="Chỗ trống ' + k + '">'));
      the.innerHTML = (q.doan.t ? '<h4>' + esc(q.doan.t) + '</h4>' : '') + (q.doan.a ? anhHtml(q.doan.a) : '') + dongDoan(q.doan, ta);
      if (q.bang) hop.appendChild(tao('table', 'tabt-bang', q.bang.map((x) => '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>').join('')));
      hop.appendChild(the);
      if (!q.hop) { the.querySelectorAll('input').forEach((o) => { const k = +o.dataset.k; o.value = st.v[k] || ''; o.oninput = () => { st.v[k] = o.value; doi(); }; o.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const s = the.querySelector('input[data-k="' + (k + 1) + '"]'); if (s) s.focus(); else if (K.khung.du(q, st)) doi('enter'); } }; }); return; }
      const kho = tao('div', 'tabt-hang'); hop.appendChild(kho); let cho = st.v.indexOf(-1);
      const ve = () => {
        if (cho < 0 || st.v[cho] !== -1) cho = st.v.indexOf(-1);
        the.querySelectorAll('.tabt-dien').forEach((o) => { const k = +o.dataset.k, i = st.v[k]; o.textContent = i >= 0 ? q.hop[i] : '…'; o.classList.toggle('trong', i < 0); o.classList.toggle('cho', k === cho); o.onclick = () => { st.v[k] = -1; cho = k; ve(); doi(); }; });
        kho.innerHTML = ''; q.hop.forEach((x, i) => { const b = tao('button', 'tabt-tu', esc(x)); b.type = 'button'; b.disabled = st.v.indexOf(i) >= 0; b.onclick = () => { if (cho >= 0) { st.v[cho] = i; ve(); doi(); } }; kho.appendChild(b); });
      };
      ve();
    },
    du: (q, st) => !!st.v && st.v.every((x) => (q.hop ? x >= 0 : String(x).trim())),
    o: (q, st, i) => (q.hop ? st.v[i] >= 0 && q.hop[st.v[i]] === q.dap[i] : goDung(st.v[i], q.dapNhieu ? q.dapNhieu[i] : [q.dap[i]])),
    cham: (q, st) => q.dap.every((_, i) => K.khung.o(q, st, i)),
    khoa(q, hop, st) { hop.querySelectorAll('.tabt-dien').forEach((o) => { const k = +o.dataset.k; o.disabled = true; o.classList.remove('cho'); o.classList.add(st.v && K.khung.o(q, st, k) ? 'ok' : 'hong'); }); hop.querySelectorAll('.tabt-tu').forEach((b) => { b.disabled = true; }); }
  };
  K.oc = {
    ve(q, hop, st, doi) {
      st.v = st.v || []; const n = q.luoi.length, luoi = tao('div', 'tabt-luoi'); luoi.style.gridTemplateColumns = 'repeat(' + n + ',auto)'; const O = []; let dau = null, giu = false;
      const tim = tao('div', 'tabt-tim'); q.tim.forEach((x) => tim.appendChild(tao('div', '', anhHtml(x.anh) + '<span></span>')));
      const day = (a, b) => { const ra = []; if (!a || !b) return ra; if (a[0] === b[0]) for (let c = Math.min(a[1], b[1]); c <= Math.max(a[1], b[1]); c++) ra.push([a[0], c]); else if (a[1] === b[1]) for (let h = Math.min(a[0], b[0]); h <= Math.max(a[0], b[0]); h++) ra.push([h, a[1]]); return ra; };
      const ve = (qua) => {
        const x = {}; st.v.forEach((i) => { const t = q.tim[i]; for (let k = 0; k < t.tu.length; k++) x[(t.h + (t.ng ? 0 : k)) + '_' + (t.c + (t.ng ? k : 0))] = 1; });
        const y = {}; (qua || (dau ? [dau] : [])).forEach((c) => { y[c.join('_')] = 1; });
        O.forEach((o, i) => { const k = Math.floor(i / n) + '_' + (i % n); o.className = x[k] ? 'xong' : y[k] ? 'qua' : ''; });
        tim.querySelectorAll('div').forEach((o, i) => { const c = st.v.indexOf(i) >= 0; o.classList.toggle('xong', c); o.querySelector('span').textContent = c ? q.tim[i].tu : q.tim[i].tu.length + ' chữ cái'; });
      };
      const xet = (a, b) => { const o = day(a, b), s = o.map((c) => q.luoi[c[0]][c[1]]).join(''), i = q.tim.findIndex((t) => t.tu === s); if (i >= 0 && st.v.indexOf(i) < 0) { st.v.push(i); C.tiengDung(); } ve(); doi(); return i >= 0; };
      const oTai = (e) => { const x = d.elementFromPoint(e.clientX, e.clientY), i = O.indexOf(x); return i < 0 ? null : [Math.floor(i / n), i % n]; };
      for (let h = 0; h < n; h++) for (let c = 0; c < n; c++) { const o = tao('b', '', esc(q.luoi[h][c])); O.push(o); luoi.appendChild(o); }
      luoi.onpointerdown = (e) => { if (hop.dataset.khoa) return; const o = oTai(e); if (!o) return; if (dau && !giu && (dau[0] !== o[0] || dau[1] !== o[1]) && xet(dau, o)) { dau = null; ve(); return; } dau = o; giu = true; try { luoi.setPointerCapture(e.pointerId); } catch (x) {} ve(); };
      luoi.onpointermove = (e) => { if (giu && dau) { const o = oTai(e); if (o) ve(day(dau, o)); } };
      luoi.onpointerup = (e) => { if (!giu) return; giu = false; const o = oTai(e); if (dau && o && (o[0] !== dau[0] || o[1] !== dau[1])) { xet(dau, o); dau = null; ve(); } };
      hop.appendChild(tim); hop.appendChild(luoi); hop.appendChild(tao('div', '', '<span style="color:var(--mo);font-size:14px">Kéo từ chữ đầu tới chữ cuối của từ, hoặc bấm chữ đầu rồi bấm chữ cuối.</span>')); ve();
    },
    du: (q, st) => (st.v || []).length === q.tim.length,
    cham: (q, st) => (st.v || []).length === q.tim.length,
    khoa(q, hop) { hop.dataset.khoa = 1; hop.querySelectorAll('.tabt-luoi b').forEach((o, i) => { const n = q.luoi.length, h = Math.floor(i / n), c = i % n; if (q.tim.some((t) => (t.ng ? h === t.h && c >= t.c && c < t.c + t.tu.length : c === t.c && h >= t.h && h < t.h + t.tu.length))) o.className = 'xong'; }); hop.querySelectorAll('.tabt-tim div').forEach((o, i) => { o.querySelector('span').textContent = q.tim[i].tu; }); }
  };

  /* ===================== VẼ MỘT CÂU ===================== */
  function dongDoan(x, ta) {
    ta = ta || esc;
    if (x.xd) return x.v.map((s) => { const m = /^([^:]{1,16}): (.*)$/.exec(s); return '<p>' + (m ? '<b>' + esc(m[1]) + ':</b> ' + ta(m[2]) : ta(s)) + '</p>'; }).join('');
    return '<p>' + x.v.map(ta).join(' ') + '</p>';
  }
  const loiDoan = (x) => x.v.map((s) => { const m = x.xd && /^([^:]{1,16}): (.*)$/.exec(s); return m ? [m[1], m[2]] : ['', s]; });
  /** Vẽ câu q vào khung goc; trả lại hộp làm bài */
  function veCau(goc, q, st, o) {
    const dau = tao('div', 'tabt-dau', '<span class="tabt-so">' + o.nhan + '</span><div class="tabt-de"><b>' + esc(q.de) + '</b><span>' + esc(q.dv) + '</span></div>');
    if (q.phanTen) goc.appendChild(tao('div', 'tabt-phan', esc(q.phanTen)));
    if (q.nghe) {
      const n = tao('div', 'tabt-nghe'), a = tao('button', 'tabt-loa', '🔊 Nghe'), b = tao('button', 'tabt-loa phu', '🐢 Chậm'); a.type = b.type = 'button';
      a.onclick = () => doc(q.nghe, false, a); b.onclick = () => doc(q.nghe, true, b); n.appendChild(a); n.appendChild(b); goc._loa = a;
      if (!o.thi || !coTiengNoi) { const c = tao('button', 'tabt-loa phu', '👁 Xem lời'); c.type = 'button'; c.onclick = () => { const x = goc.querySelector('.tabt-loi'); if (x) x.classList.toggle(AN); }; n.appendChild(c); }
      dau.appendChild(n);
    }
    goc.appendChild(dau);
    if (q.nghe && (!o.thi || !coTiengNoi)) goc.appendChild(tao('div', 'tabt-doan tabt-loi ' + AN, '<p>' + loiNghe(q) + '</p>'));
    const doan = q.doan && q.loai !== 'khung', than = tao('div', 'tabt-than' + (doan ? ' co-doan' : ''));
    if (doan) {
      const x = tao('div', 'tabt-doan', '<h4>' + esc(q.doan.t || 'Reading') + (o.thi ? '' : ' <button type="button">🔊 Nghe đọc bài</button>') + '</h4>' + (q.doan.a ? anhHtml(q.doan.a) : '') + dongDoan(q.doan)), nut = x.querySelector('h4 button');
      if (nut) nut.onclick = () => doc(loiDoan(q.doan), false, nut); than.appendChild(x);
    }
    const c = tao('div', 'tabt-cau'), lam = tao('div', 'tabt-lam');
    if (q.anh && q.anh.length && q.loai !== 'so' && q.loai !== 'oc') c.appendChild(tao('div', 'tabt-anh', anhHtml(q.anh[0])));
    if (q.cau) c.appendChild(tao('div', 'tabt-lon', chuCau(q.cau)));
    c.appendChild(lam); than.appendChild(c); goc.appendChild(than);
    K[q.loai].ve(q, lam, st, o.doi);
    return lam;
  }
  /** Đáp án, bài làm dưới dạng chữ (kèm tranh nhỏ) */
  function chuDapAn(q) {
    if (q.loai === 'chon') { const p = q.pa[q.dung]; return (p.a ? anhHtml(p.a) : '') + (p.t ? esc(p.t) : p.a ? ' tranh ' + KY[q.dung] : ''); }
    if (q.loai === 'so') return q.dung.map((n, i) => 'tranh ' + (i + 1) + ' → số ' + n).join(', ');
    if (q.loai === 'noi') return q.trai.map((t, i) => (i + 1) + '. ' + esc(t.t) + ' → ' + (q.phai[q.dung[i]].t ? esc(q.phai[q.dung[i]].t) : anhHtml(q.phai[q.dung[i]].a))).join('<br>');
    if (q.loai === 'khung') return q.dap.map((x, i) => '(' + (i + 1) + ') ' + esc(x)).join(', ');
    return q.dap.map(esc).slice(0, q.loai === 'oc' ? 9 : 1).join(', ');
  }
  function chuBaiLam(q, st) {
    if (!K[q.loai].du(q, st)) { if (q.loai === 'oc' && st.v && st.v.length) return 'tìm được ' + st.v.map((i) => esc(q.tim[i].tu)).join(', '); return '<i>chưa làm xong</i>'; }
    if (q.loai === 'chon') { const p = q.pa[st.v]; return (p.a ? anhHtml(p.a) : '') + (p.t ? esc(p.t) : ' tranh ' + KY[st.v]); }
    if (q.loai === 'so') return q.anh.map((_, i) => 'tranh ' + (i + 1) + ' → số ' + (st.v.indexOf(i) + 1)).join(', ');
    if (q.loai === 'xep') return esc(st.v.map((i) => st.tu[i]).join(' '));
    if (q.loai === 'chu') { let k = 0; return esc(q.khung.map((c) => (c === '_' ? q.ke[st.v[k++]] : c)).join('')); }
    if (q.loai === 'go') return esc(st.v);
    if (q.loai === 'noi') return st.v.map((x, i) => (i + 1) + ' → ' + (q.phai[x].t ? esc(q.phai[x].t) : 'tranh ' + KY[x])).join('<br>');
    if (q.loai === 'khung') return st.v.map((x, i) => '(' + (i + 1) + ') ' + esc(q.hop ? q.hop[x] : x)).join(', ');
    return '';
  }

  /* ===================== LƯỢT LUYỆN CỦA UNIT ===================== */
  const day = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  function cauCuaUnit(unit) {
    const m = /review-?(\d)/.exec(unit.ma || ''), nho = C.lop <= 2, dem = demUnit[unit.id] = demUnit[unit.id] || {};
    T.hat();
    if (m) { const b = nho ? 4 : 5; return T.deThi(C.lop, day(b * (m[1] - 1) + 1, b * m[1]), nho ? 16 : 20, dem); }
    return T.luyen(C.lop, unit.id >= 100 ? 0 : unit.id, dem);
  }
  function dungHen() { if (hen) { clearTimeout(hen); hen = null; } }
  function dungDoc() { luotDoc++; if (coTiengNoi) w.speechSynthesis.cancel(); }
  function veCham() {
    const t = el('thanhChamCau'); t.innerHTML = ''; t.classList.remove(AN);
    L.cau.forEach((_, i) => t.appendChild(tao('div', 'cham-cau' + (i === L.vt ? ' active' : '') + (L.dung[i] === true ? ' dung' : L.dung[i] === false ? ' sai' : ''))));
  }
  BT.moUnit = function (unit, tuDoc) {
    dungHen(); dungDoc(); if (L && L.dh) clearInterval(L.dh);
    const cau = cauCuaUnit(unit);
    L = { kieu: 'luyen', unit: unit, cau: cau, vt: 0, st: cau.map(() => ({})), dung: [] };
    const on = /review/.test(unit.ma || '');
    el('btTieuDe').textContent = unit.ten + (on ? ' · Bài kiểm tra' : ' · Bài tập');
    el('btPhu').textContent = (on ? 'Ôn lại các Unit vừa học: ' : 'Luyện đủ nghe, từ vựng, mẫu câu, đọc, viết: ') + cau.length + ' câu. Mỗi lần làm là một lượt câu mới. Đúng hết được 3 sao ⭐⭐⭐';
    el('hopCauHoi').classList.remove(AN); el('manKetQua').classList.add(AN);
    veLuyen(tuDoc);
  };
  function veLuyen(tuDoc) {
    dungHen(); dungDoc(); veCham();
    const hop = el('hopCauHoi'), q = L.cau[L.vt], st = L.st[L.vt], goc = tao('div', 'tabt'); hop.innerHTML = ''; hop.appendChild(goc);
    const nutKT = tao('button', 'tabt-nutc', 'Kiểm tra'), nutTiep = tao('button', 'tabt-nutc ' + AN, L.vt < L.cau.length - 1 ? 'Câu tiếp theo ▸' : 'Xem kết quả ▸'), nutBo = tao('button', 'tabt-nutc phu', 'Bỏ qua'), bao = tao('div', 'tabt-bao ' + AN); nutKT.type = nutTiep.type = nutBo.type = 'button';
    let xong = false;
    const tiep = () => { dungHen(); L.vt++; if (L.vt < L.cau.length) veLuyen(true); else ketThucLuyen(); };
    const cham = (boQua) => {
      if (xong) return; if (!boQua && !K[q.loai].du(q, st)) return; xong = true;
      const dg = !boQua && K[q.loai].cham(q, st); L.dung[L.vt] = dg; K[q.loai].khoa(q, lam, st); dungDoc();
      const o = el('thanhChamCau').children[L.vt]; if (o) o.classList.add(dg ? 'dung' : 'sai');
      if (dg) C.tiengDung(); else C.tiengSai();
      bao.className = 'tabt-bao ' + (dg ? 'dung' : 'sai');
      bao.innerHTML = dg ? '🎉 <b>Chính xác!</b><span class="gt">' + esc(q.gt) + '</span>' : '💡 <b>Chưa đúng.</b> Đáp án: <b>' + chuDapAn(q) + '</b><span class="gt">' + esc(q.gt) + '</span>';
      const l = goc.querySelector('.tabt-loi'); if (l && !dg) l.classList.remove(AN);
      nutKT.classList.add(AN); nutBo.classList.add(AN); nutTiep.classList.remove(AN);
      if (dg) hen = setTimeout(tiep, q.doan || q.loai !== 'chon' ? 2600 : 1900); else { nutTiep.focus({ preventScroll: true }); bao.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    };
    const lam = veCau(goc, q, st, { nhan: 'Câu ' + (L.vt + 1) + '/' + L.cau.length, doi: (x) => { if (q.loai === 'chon' ? x === true : x === 'enter' || q.loai === 'oc' && K.oc.du(q, st)) cham(); else nutKT.disabled = !K[q.loai].du(q, st); } });
    goc.appendChild(bao);
    const chan = tao('div', 'tabt-chan'); if (q.loai !== 'chon') { nutKT.disabled = !K[q.loai].du(q, st); chan.appendChild(nutBo); if (q.loai !== 'oc') chan.appendChild(nutKT); } chan.appendChild(nutTiep); goc.appendChild(chan);
    nutKT.onclick = () => cham(); nutBo.onclick = () => cham(true); nutTiep.onclick = tiep;
    if (tuDoc !== false && q.nghe && C.dangMo()) hen = setTimeout(() => { hen = null; if (C.dangMo() && !xong) doc(q.nghe, false, goc._loa); }, 450);
    if (tuDoc !== false && C.dangMo()) { const r = el('khuBaiTap').getBoundingClientRect(); if (r.top < 0) w.scrollTo({ top: Math.max(0, w.pageYOffset + r.top - 70), behavior: 'auto' }); }
  }
  function ketThucLuyen() {
    dungHen(); dungDoc();
    const tong = L.cau.length, dg = L.dung.filter(Boolean).length, tl = Math.round(dg / tong * 100), sao = dg === tong ? 3 : tl >= 75 ? 2 : tl >= 50 ? 1 : 0;
    C.luuSao(L.unit.id, sao); C.ghiNhan(dg === tong); C.luuKetQua(L.unit, dg, tong, sao);
    el('hopCauHoi').classList.add(AN); el('manKetQua').classList.remove(AN);
    el('mqDung').textContent = dg; el('mqTong').textContent = tong; el('mqTiLe').textContent = tl + '%'; el('mqSaoNhan').textContent = '+' + sao + ' ⭐';
    const t = el('mqTieuDe'); t.textContent = ['💪 Chưa đạt sao nào. Bé làm lại một lượt câu mới nhé!', '👍 Bé đạt 1 sao! Ôn lại để được nhiều sao hơn nhé!', '👏 Bé làm rất tốt! Đúng hết sẽ được 3 sao!', '🌟 Xuất sắc! Bé đạt trọn 3 sao vàng!'][sao]; t.style.color = ['#fca5a5', '#86efac', '#38bdf8', 'var(--vang)'][sao];
    ['sao1', 'sao2', 'sao3'].forEach((k, i) => { el(k).className = ''; setTimeout(() => { if (sao > i) el(k).classList.add('on'); }, 300 + i * 400); });
    let x = el('tabtXemLai'); if (!x) { x = tao('div', 'tabt-kq'); x.id = 'tabtXemLai'; x.style.cssText = 'width:100%;text-align:left'; el('manKetQua').appendChild(x); }
    const sai = L.cau.map((q, i) => i).filter((i) => !L.dung[i]); x.innerHTML = sai.length ? '<h3 style="margin:6px 0 0;font-family:\'Baloo 2\',sans-serif">Xem lại ' + sai.length + ' câu chưa đúng</h3>' + sai.map((i) => theXem(L.cau[i], L.st[i], i, false)).join('') : '';
    if (sao > 0) { C.fanfare(); C.phaoHoa(); }
    C.veDanhSach(); if (!C.laKhach()) C.capNhatBST();
  }
  function theXem(q, st, i, dg) {
    const anh = [].concat(q.loai === 'so' || q.loai === 'chon' || q.loai === 'go' || q.loai === 'chu' ? q.anh || [] : []).map((a) => anhHtml(a)).join('');
    return '<div class="tabt-xem' + (dg ? ' ok' : '') + '"><h5>Câu ' + (i + 1) + '. ' + esc(q.de) + ' <span style="color:var(--mo);font-weight:500">' + esc(q.dv) + '</span></h5>' + (q.nghe ? '<div>🔊 ' + loiNghe(q) + '</div>' : '') + (anh ? '<div class="hang">' + anh + '</div>' : '') + (q.cau ? '<q>' + chuCau(q.cau) + '</q>' : '') +
      (dg ? '' : '<div class="hang bl">Bài làm: ' + chuBaiLam(q, st) + '</div>') + '<div class="hang da">Đáp án: ' + chuDapAn(q) + '</div><div style="color:var(--mo)">' + esc(q.gt) + '</div></div>';
  }
  BT.lamLai = function () { if (L && L.unit) BT.moUnit(L.unit, true); };

  /* ===================== BÀI THI CUỐI HỌC KỲ ===================== */
  BT.PHUT_THI = 40;
  const thiCo = () => (C.lop <= 2 ? { cau: 24, phut: 35, unit: 8 } : { cau: 28, phut: 40, unit: 10 });
  const khoaThi = () => C.khoaSao() + '_thi';
  const layThi = () => { try { return JSON.parse(localStorage.getItem(khoaThi()) || '{}') || {}; } catch (e) { return {}; } };
  /** Hai thẻ "Bài thi cuối học kỳ" ở cuối danh sách bài của từng kỳ */
  BT.theThi = function (hk) {
    const x = layThi()['hk' + hk], o = thiCo(), b = tao('button', 'the-unit the-thi' + (L && L.kieu === 'thi' && L.hk === hk ? ' active' : ''), '<div class="so-tron">🏆</div><div class="tt-unit"><div class="ten">Bài thi cuối học kỳ ' + hk + '</div><div class="phu"><span>' + o.cau + ' câu · ' + o.phut + ' phút</span></div></div><div class="sao-unit">' + (C.laKhach() ? '<span class="khoa-badge">🔒 Đăng ký</span>' : x ? '<span class="on" style="font-weight:800;font-size:14px">' + String(x.diem).replace('.', ',') + '</span>' : '') + '</div>');
    b.type = 'button'; b.onclick = () => BT.moThi(hk); return b;
  };
  BT.moThi = function (hk) {
    if (C.laKhach()) { C.moiDangKy(); return; }
    if (!BT.choRoi()) return;
    dungHen(); dungDoc(); if (L && L.dh) clearInterval(L.dh);
    const o = thiCo(), us = hk === 1 ? day(1, o.unit) : day(o.unit + 1, o.unit * 2); T.hat();
    const cau = T.deThi(C.lop, us, o.cau, {}); let p = ''; cau.forEach((q) => { if (q.phan) p = q.phan; q.phanTen = p; });
    L = { kieu: 'thi', hk: hk, unit: C.layUnit(), cau: cau, vt: 0, st: cau.map(() => ({})), dung: [], het: Date.now() + o.phut * 60000, phut: o.phut, bd: Date.now(), xong: false };
    C.moTab(); C.veDanhSach(); C.dongDanhSach();
    el('btTieuDe').textContent = 'Bài thi cuối học kỳ ' + hk + ' · Tiếng Anh lớp ' + C.lop;
    el('btPhu').textContent = o.cau + ' câu, ' + o.phut + ' phút, thang điểm 10. Nội dung Unit ' + us[0] + '–' + us[us.length - 1] + '. Được sửa bài cho tới khi nộp.';
    el('thanhChamCau').classList.add(AN); el('hopCauHoi').classList.remove(AN); el('manKetQua').classList.add(AN);
    L.dh = setInterval(() => { const x = el('tabtDH'), g = gioCon(); if (x) { x.textContent = g[1]; x.classList.toggle('gap', g[0] <= 300); } if (g[0] <= 0) nop(true); }, 500);
    veThi();
  };
  const gioCon = () => { const c = Math.max(0, Math.ceil((L.het - Date.now()) / 1000)); return [c, '⏱ ' + Math.floor(c / 60) + ':' + String(c % 60).padStart(2, '0')]; };
  function veThi() {
    dungHen(); dungDoc();
    const hop = el('hopCauHoi'), q = L.cau[L.vt], st = L.st[L.vt], goc = tao('div', 'tabt'); hop.innerHTML = ''; hop.appendChild(goc);
    const dau = tao('div', 'tabt-thi-dau', '<span class="tabt-dh" id="tabtDH">' + gioCon()[1] + '</span><div class="tabt-cc"></div>'), cc = dau.querySelector('.tabt-cc'), nutNop = tao('button', 'tabt-loa', '📮 Nộp bài'); nutNop.type = 'button'; dau.appendChild(nutNop); goc.appendChild(dau);
    const veCC = () => { cc.innerHTML = ''; L.cau.forEach((x, i) => { const b = tao('button', (K[x.loai].du(x, L.st[i]) ? 'roi' : '') + (i === L.vt ? ' nay' : ''), String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', 'Tới câu ' + (i + 1)); b.onclick = () => { L.vt = i; veThi(); }; cc.appendChild(b); }); };
    veCC();
    veCau(goc, q, st, { nhan: 'Câu ' + (L.vt + 1) + '/' + L.cau.length, thi: 1, doi: (x) => { veCC(); if (x === 'enter' && L.vt < L.cau.length - 1) { L.vt++; veThi(); } } });
    const chan = tao('div', 'tabt-chan'), tr = tao('button', 'tabt-nutc phu', '◂ Câu trước'), sau = tao('button', 'tabt-nutc', L.vt < L.cau.length - 1 ? 'Câu sau ▸' : 'Nộp bài'); tr.type = sau.type = 'button'; tr.disabled = !L.vt;
    tr.onclick = () => { L.vt--; veThi(); }; sau.onclick = () => { if (L.vt < L.cau.length - 1) { L.vt++; veThi(); } else hoiNop(goc); }; nutNop.onclick = () => hoiNop(goc);
    chan.appendChild(tr); chan.appendChild(sau); goc.appendChild(chan);
    if (q.nghe) hen = setTimeout(() => { hen = null; if (C.dangMo() && L && !L.xong) doc(q.nghe, false, goc._loa); }, 450);
    const r = el('khuBaiTap').getBoundingClientRect(); if (r.top < 0) w.scrollTo({ top: Math.max(0, w.pageYOffset + r.top - 70), behavior: 'auto' });
  }
  function hoiNop(goc) {
    const con = L.cau.filter((q, i) => !K[q.loai].du(q, L.st[i])).length; let x = goc.querySelector('.tabt-hoi'); if (x) x.remove();
    x = tao('div', 'tabt-hoi', '<span>' + (con ? 'Còn ' + con + ' câu chưa làm xong. Nộp bài luôn?' : 'Đã làm đủ ' + L.cau.length + ' câu. Nộp bài?') + '</span><span class="tabt-hang"></span>');
    const a = tao('button', 'tabt-nutc phu', 'Làm tiếp'), b = tao('button', 'tabt-nutc', 'Nộp bài'); a.type = b.type = 'button'; a.onclick = () => x.remove(); b.onclick = () => nop(false); x.lastChild.appendChild(a); x.lastChild.appendChild(b); goc.insertBefore(x, goc.children[1]); x.scrollIntoView({ block: 'nearest' });
  }
  function nop(hetGio) {
    if (!L || L.kieu !== 'thi' || L.xong) return; L.xong = true; clearInterval(L.dh); dungHen(); dungDoc();
    L.dung = L.cau.map((q, i) => K[q.loai].du(q, L.st[i]) && K[q.loai].cham(q, L.st[i]));
    const tong = L.cau.length, dg = L.dung.filter(Boolean).length, diem = Math.round(dg / tong * 100) / 10, tl = dg / tong, sao = dg === tong ? 3 : tl >= .75 ? 2 : tl >= .5 ? 1 : 0, giay = Math.min(L.phut * 60, Math.round((Date.now() - L.bd) / 1000)), kq = layThi(), cu = kq['hk' + L.hk];
    if (!cu || diem > cu.diem) { kq['hk' + L.hk] = { diem: diem, dung: dg, tong: tong, ngay: new Date().toISOString().slice(0, 10) }; try { localStorage.setItem(khoaThi(), JSON.stringify(kq)); } catch (e) {} }
    C.ghiNhan(dg === tong); C.luuKetQua({ ma: 'thi-hk' + L.hk, ten: 'Bài thi cuối học kỳ ' + L.hk }, dg, tong, sao);
    const pt = {}, thu = []; L.cau.forEach((q, i) => { if (!pt[q.phanTen]) { pt[q.phanTen] = [0, 0]; thu.push(q.phanTen); } pt[q.phanTen][1]++; if (L.dung[i]) pt[q.phanTen][0]++; });
    const hop = el('hopCauHoi'), goc = tao('div', 'tabt tabt-kq'); hop.innerHTML = ''; hop.appendChild(goc);
    goc.innerHTML = '<div class="tabt-diem"><strong>' + String(diem).replace('.', ',') + '<small>/10</small></strong><div><h3>' + (diem >= 9 ? '🌟 Xuất sắc!' : diem >= 7 ? '👏 Làm tốt lắm!' : diem >= 5 ? '👍 Đạt yêu cầu. Cố thêm nhé!' : '💪 Ôn lại rồi thi lần nữa nhé!') + '</h3><p>Đúng ' + dg + '/' + tong + ' câu · làm trong ' + Math.floor(giay / 60) + ' phút ' + (giay % 60) + ' giây' + (hetGio ? ' · hết giờ, bài được nộp tự động' : '') + (cu ? ' · điểm cao nhất ' + String(Math.max(cu.diem, diem)).replace('.', ',') : '') + '</p></div></div><div class="tabt-pt">' + thu.map((p) => '<div>' + esc(p.replace(/^Phần \d+\. /, '')) + '<b>' + pt[p][0] + '/' + pt[p][1] + ' câu</b></div>').join('') + '</div>';
    const chan = tao('div', 'tabt-hang'), a = tao('button', 'tabt-nutc', '🔁 Thi đề khác'), b = tao('button', 'tabt-nutc phu', 'Về bài đang học'); a.type = b.type = 'button'; a.onclick = () => BT.moThi(L.hk); b.onclick = () => { BT.moUnit(C.layUnit(), false); C.veDanhSach(); }; chan.appendChild(a); chan.appendChild(b); goc.appendChild(chan);
    const sai = L.cau.map((q, i) => i).filter((i) => !L.dung[i]);
    goc.insertAdjacentHTML('beforeend', sai.length ? '<h3 style="margin:4px 0 0;font-family:\'Baloo 2\',sans-serif">Xem lại ' + sai.length + ' câu chưa đúng</h3>' + sai.map((i) => theXem(L.cau[i], L.st[i], i, false)).join('') : '');
    if (diem >= 5) { C.fanfare(); C.phaoHoa(); } C.veDanhSach(); C.capNhatBST(); w.scrollTo({ top: 0, behavior: 'smooth' });
  }
  /** Đang thi dở mà đổi bài hay đổi thẻ thì hỏi lại */
  BT.choRoi = function () { if (!L || L.kieu !== 'thi' || L.xong) return true; if (!w.confirm('Bài thi đang làm dở sẽ bị huỷ. Thoát bài thi?')) return false; clearInterval(L.dh); L.xong = true; return true; };
  BT.dangThi = () => !!(L && L.kieu === 'thi' && !L.xong);
  /** Mở lại thẻ Bài tập: đọc lại câu nghe đang dở */
  BT.vaoTab = function () { if (L && L.kieu === 'thi' && L.xong && !el('hopCauHoi').querySelector('.tabt-kq')) { BT.moUnit(C.layUnit(), true); return; } if (!L || el('hopCauHoi').classList.contains(AN)) return; const q = L.cau[L.vt]; if (q && q.nghe && L.dung[L.vt] === undefined && !L.xong) { dungHen(); hen = setTimeout(() => { hen = null; if (C.dangMo()) doc(q.nghe, false, el('hopCauHoi').firstChild && el('hopCauHoi').firstChild._loa); }, 350); } };
  BT.dungDoc = function () { dungHen(); dungDoc(); };

  /* ===================== TRANH CHO TỪ VỰNG CỦA TRANG ===================== */
  /* từ trên trang không có đúng chữ ấy trong kho nhưng có tranh hợp nghĩa */
  const TU_THEM = {}; 'clocks:clock-2,locks:lock-2,mops:mop-2,pots:pot-2,running:run-nam,lemons:lemon-2,washing:wash-dishes-nu,hi:hello,bye:goodbye,touch:touch-nose-nam,open your book:open-book-nam,open your books:open-book-nam,close your book:close-book-nu,break time:playground,chat with my friends:chat-friends,big:door-big,small:door-small,new:school-bag-new,old:school-bag-old,pet:dog,toy:teddy-bear,zoo:zoo,puppy:puppy,kitten:kitten,hello:hello,read aloud:read-nu,say goodbye:goodbye,kick:play-football-nam,fly:fly-kite-nu,skip:skip-nu,play badminton:play-badminton-nam,teacher:job-teacher-nu,sports:play-sports-nam,sport:play-sports-nam,games:play-games-nam,game:play-games-nam,sing:sing-nu,song:sing-songs,traffic:street-busy,busy:street-busy,quiet:village-quiet,noisy:road-noisy,home:house,long:look-long-hair,round:look-round-face,gym:gym,television:television,pupil:job-pupil-nam,works:job-worker-nam,watch:watch-tv-nam,housework:housework-nam,monkey:monkey,go:traffic-go,near:vt-bookshop-near-bakery,opposite:vt-bookshop-opposite-bakery,behind:vt-bookshop-behind-bakery,between:vt-bookshop-between-bakery-pet-shop,school bag:school-bag,pencil case:pencil-case,library:library,dance:dance-nu,tug of war:play-tug-of-war,nest:nest,web:web,den:den,burrow:burrow,summer camp:campsite,summer holiday:summer,hospital:hospital,garden:garden,corridor:di-corridor-left-library,classroom:classroom,ground floor:tang-library-ground,first floor:tang-library-first,second floor:tang-library-second,third floor:tang-library-third,above:pictures-above-board,beside:pens-beside-notebook,in front of:pens-in-front-of-clock,under:books-under-desk,eraser:eraser,school trip:they-visit-buildings,sightseeing:they-visit-buildings,see interesting places:old-town,amusement park:theme-park,holiday:beach,tet:new-year-party,peach blossoms:peach-blossoms,have a party:birthday-party,fruit juice:juice,once a week:tuan-yoga-1,twice a week:tuan-yoga-2,three times a week:tuan-yoga-3,every day:tuan-yoga-7,swimmer:swim-nam,decorate:decorate-house-nam,vegetables:eat-vegetables-nam,cheese:cheese,meat:meat,dwarf:dwarfs,ferry:by-ferry,november:thang-november,december:thang-december,grow flowers:job-gardener-nam,report the news:job-reporter-nu,teach children:job-teacher-nu,write stories:job-writer-nam,foreign friend:friendly,class:classroom'.split(',').forEach((x) => { const p = x.split(':'); TU_THEM[p[0]] = p[1]; });
  let khoTu = null;
  BT.anhTu = function (en, uid) {
    if (!khoTu) { khoTu = {}; T.kho[C.lop].unit.forEach((u) => u.tu.forEach((t) => { if (!t.anh) return; const a = t.anh.replace(/\*/g, u.so % 2 ? 'nam' : 'nu'), k = t.en.toLowerCase(); khoTu[u.so + ':' + k] = a; if (!khoTu[k]) khoTu[k] = a; })); }
    const k = String(en).toLowerCase().replace(/[.!?]/g, '').trim(); return khoTu[(uid >= 100 ? 0 : uid) + ':' + k] || khoTu[k] || khoTu[k.replace(/^(a|an|the) /, '')] || TU_THEM[k] || '';
  };
  /** Chữ tiếng Anh kèm tranh (không có tranh thì dùng biểu tượng cũ) cho thẻ từ vựng */
  BT.tuKemTranh = function (tv, uid) { const a = BT.anhTu(tv.en, uid); return '<div class="tabt-tuanh">' + (a ? anhHtml(a, '') : '') + '<div style="min-width:0"><div class="tu-anh">' + (a ? '' : (tv.icon || '🔤') + ' ') + esc(tv.en) + '</div><div class="tu-viet">' + esc(tv.vi) + '</div></div></div>'; };

  BT.gan = function (o) {
    C = o;
    if (!el('cssTabt')) { const s = d.createElement('style'); s.id = 'cssTabt'; s.textContent = CSS; d.head.appendChild(s); }
    if (coTiengNoi && w.speechSynthesis.getVoices) { w.speechSynthesis.getVoices(); }
    d.addEventListener('keydown', (e) => { if (!L || L.xong || !C.dangMo() || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '') || e.ctrlKey || e.metaKey || e.altKey) return; const q = L.cau[L.vt], st = L.st[L.vt]; if (q && q.loai === 'chu' && st && st.phim && L.dung[L.vt] === undefined) st.phim(e); });
    w.addEventListener('beforeunload', (e) => { if (BT.dangThi()) { e.preventDefault(); e.returnValue = ''; } });
  };
  BT.K = K; BT.luot = () => L; BT.veLai = () => { if (L.kieu === 'thi') veThi(); else veLuyen(false); };
})(window, document);
