/* =====================================================================
   LUYỆN GIAO TIẾP TIẾNG ANH – LÕI LOGIC (không đụng giao diện)
   Dùng chung cho trang luyen-giao-tiep-tieng-anh.html và bộ kiểm thử Node.

   • Dữ liệu: /giao-tiep-tieng-anh.json (do cong-cu/nhap_giao_tiep.py dựng từ Excel)
   • Tiến độ: một đối tượng thuần, khoá theo ID bài chung (GT0001…GT1000) nên đổi lộ
     trình không mất dữ liệu; tiến độ từng ngày được tính lại theo lộ trình đang chọn.
   • Kho lưu: localStorage trên máy (mỗi tài khoản một khoá riêng, khách một khoá).
   • Đồng bộ tài khoản: mỗi câu có tSua (lúc sửa cuối). Câu đổi được đánh dấu chờ gửi,
     gửi lên Google Sheet (Apps Script) theo lô; khi tải từ máy chủ, bản nào sửa sau thì
     thắng. Lịch sử đánh giá gửi riêng thành từng dòng (sheet lịch sử riêng).
   ===================================================================== */
(function (goc, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else goc.GiaoTiepLoi = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NGAY_MS = 86400000;
  var LICH_ON = [1, 3, 7];            // ôn cách quãng: 1, 3, 7 ngày kể từ lần đánh giá
  var PHIEN_TIEN_DO = 2;
  var GIOI_HAN_LICH_SU = 30;          // giữ tối đa ngần này lần đánh giá gần nhất mỗi câu

  /* ---------------- DỮ LIỆU ---------------- */
  function kiemTraDuLieu(dl) {
    var loi = [];
    if (!dl || typeof dl !== 'object') return ['Dữ liệu rỗng hoặc không đọc được'];
    if (!Array.isArray(dl.bai) || !dl.bai.length) return ['Không có bài tập nào'];
    if (!Array.isArray(dl.chuDe) || !dl.chuDe.length) loi.push('Không có chủ đề');
    if (!Array.isArray(dl.loTrinh) || !dl.loTrinh.length) loi.push('Không có lộ trình');
    var coTuDien = Array.isArray(dl.tuDien);
    var tdMa = {};
    if (coTuDien) {
      if (!dl.tuDien.length) loi.push('Từ điển trống');
      dl.tuDien.forEach(function (t, idx) {
        if (!t || !t.ma || !t.tu) { loi.push('Mục từ thứ ' + (idx + 1) + ' thiếu mã/từ'); return; }
        if (tdMa[t.ma]) loi.push('Trùng mã từ điển ' + t.ma);
        tdMa[t.ma] = 1;
      });
    }
    var ids = {};
    dl.bai.forEach(function (b, i) {
      if (!b || !b.id) { loi.push('Bài thứ ' + (i + 1) + ' thiếu ID'); return; }
      if (ids[b.id]) loi.push('Trùng ID ' + b.id);
      ids[b.id] = 1;
      if (!(b.cd >= 0 && b.cd < (dl.chuDe || []).length)) loi.push(b.id + ': chủ đề không hợp lệ');
      if (coTuDien) {
        if (Array.isArray(b.tvChinh)) b.tvChinh.forEach(function (ti) { if (!(ti >= 0 && ti < dl.tuDien.length)) loi.push(b.id + ': tvChinh sai chỉ số'); });
        if (Array.isArray(b.tvDap)) b.tvDap.forEach(function (ti) { if (!(ti >= 0 && ti < dl.tuDien.length)) loi.push(b.id + ': tvDap sai chỉ số'); });
      }
    });
    (dl.loTrinh || []).forEach(function (lt) {
      var dem = {}, tong = 0;
      if (!Array.isArray(lt.ngay) || lt.ngay.length !== lt.soNgay) loi.push('Lộ trình ' + lt.ma + ': số ngày không khớp');
      (lt.ngay || []).forEach(function (d) {
        (d.bai || []).forEach(function (i) { if (dem[i]) loi.push('Lộ trình ' + lt.ma + ': bài lặp'); dem[i] = 1; tong++; });
        if (coTuDien && typeof d.soTuCotLoi !== 'number') loi.push('Lộ trình ' + lt.ma + ' ngày ' + d.so + ': thiếu soTuCotLoi');
        if (coTuDien && typeof d.soMucTuLanDau !== 'number') loi.push('Lộ trình ' + lt.ma + ' ngày ' + d.so + ': thiếu soMucTuLanDau');
      });
      if (tong !== dl.bai.length) loi.push('Lộ trình ' + lt.ma + ': tổng ' + tong + ' bài, cần ' + dl.bai.length);
    });
    return loi;
  }

  /* Dựng chỉ mục tra cứu nhanh: id → bài, ngày của bài & trạng thái từ vựng theo từng lộ trình… */
  function chiMuc(dl) {
    var cm = { dl: dl, bai: dl.bai, chuDe: dl.chuDe, dang: dl.dangBai, tuDien: dl.tuDien || [], tuTheoMa: {}, theoId: {}, lt: {}, dsLt: [] };
    cm.tuDien.forEach(function (t, idx) {
      var ban = { idx: idx, ma: t.ma, tu: t.tu, ipa: t.ipa || '', loai: t.loai || '', nghia: t.nghia || '' };
      t.idx = idx;
      cm.tuTheoMa[t.ma] = ban;
    });
    dl.bai.forEach(function (b, i) { b.i = i; cm.theoId[b.id] = b; });
    dl.loTrinh.forEach(function (lt) {
      var ngayCuaBai = new Array(dl.bai.length);
      var ngayDauTu = {};          // tu.toLowerCase() -> số ngày gặp đầu tiên trong lộ trình này
      var ngayUuTien = {};         // tdIdx -> số ngày là từ mới ưu tiên trong lộ trình này
      var nhomTuBai = new Array(dl.bai.length);
      lt.ngay.forEach(function (d) {
        (d.tuUuTien || []).forEach(function (ti) {
          if (!ngayUuTien[ti]) ngayUuTien[ti] = d.so;
        });
        (d.bai || []).forEach(function (i) {
          ngayCuaBai[i] = d.so;
          var b = dl.bai[i];
          var nhom = {};
          var tatCa = (b.tvChinh || []).concat(b.tvDap || []);
          tatCa.forEach(function (ti) {
            var td = cm.tuDien[ti];
            if (!td) return;
            var k = td.tu.toLowerCase();
            if (!(k in ngayDauTu)) {
              ngayDauTu[k] = d.so;
              nhom[ti] = 'moi';
            } else if (nhom[ti] !== 'moi') {
              nhom[ti] = ngayDauTu[k] === d.so ? 'cung-co' : 'on';
            }
          });
          nhomTuBai[i] = nhom;
        });
      });
      lt.ngayCuaBai = ngayCuaBai;
      lt.ngayDauTu = ngayDauTu;
      lt.ngayUuTien = ngayUuTien;
      lt.nhomTuBai = nhomTuBai;
      cm.lt[lt.ma] = lt; cm.dsLt.push(lt);
    });
    cm.dsLt.sort(function (a, b) { return b.soNgay - a.soNgay; });
    cm.chuoi = function (k) { return dl.chuoi[k] || ''; };
    cm.thuThach = function (ma, i) { var lt = cm.lt[ma]; return lt && lt.thuThach ? cm.chuoi(lt.thuThach[i]) : ''; };
    cm.muc = function (ma, i) { var lt = cm.lt[ma]; return lt && lt.muc ? cm.chuoi(lt.muc[i]) : ''; };
    cm.uuTien = function (ma, i) { var lt = cm.lt[ma]; return (lt && lt.uuTien) ? cm.chuoi(lt.uuTien[i]) : 'Trọng tâm'; };
    cm.laMoRong = function (ma, i) { return /mở rộng/i.test(cm.uuTien(ma, i)); };
    cm.ngay = function (ma, so) { var lt = cm.lt[ma]; return lt ? lt.ngay[so - 1] : null; };
    cm.tu = function (idxHoacMa) {
      return typeof idxHoacMa === 'number' ? cm.tuDien[idxHoacMa] || null : cm.tuTheoMa[idxHoacMa] || null;
    };
    cm.tuVungBai = function (ma, i) {
      var lt = cm.lt[ma], b = dl.bai[i];
      if (!b) return { chinh: [], dap: [] };
      var nhom = (lt && lt.nhomTuBai && lt.nhomTuBai[i]) || {};
      function mapDs(ds) {
        return (ds || []).map(function (ti) {
          var td = cm.tuDien[ti];
          if (!td) return null;
          return {
            idx: ti, ma: td.ma, tu: td.tu, ipa: td.ipa || '', loai: td.loai || '', nghia: td.nghia || '',
            nhom: nhom[ti] || 'on',
            ngayDau: lt && lt.ngayDauTu ? (lt.ngayDauTu[td.tu.toLowerCase()] || 0) : 0,
            uuTienNgay: lt && lt.ngayUuTien ? (lt.ngayUuTien[ti] || 0) : 0
          };
        }).filter(Boolean);
      }
      return { chinh: mapDs(b.tvChinh), dap: mapDs(b.tvDap) };
    };
    cm.ngayDauCuaTu = function (ma, idxHoacMa) {
      var lt = cm.lt[ma], td = cm.tu(idxHoacMa);
      return (lt && td && lt.ngayDauTu) ? (lt.ngayDauTu[td.tu.toLowerCase()] || 0) : 0;
    };
    return cm;
  }

  /* ---------------- TIẾN ĐỘ ---------------- */
  var TOI_DA_CHU = 600;                // độ dài tối đa câu trả lời / nháp gửi lên máy chủ
  var TOI_DA_SU_KIEN = 3000;          // hàng đợi lịch sử chờ gửi
  function trangThaiMoi() {
    return { phienBan: PHIEN_TIEN_DO, loTrinh: null, daChon: {}, bai: {}, viTri: {}, tuVung: {}, caiDat: { toc: 1, giong: '', giayPx: 10 },
      tSuaChung: 0, dongBo: { choGui: {}, choChung: false, choLs: [], soLs: 0, lanCuoi: 0, may: '' }, daGopLuc: 0 };
  }
  function sachTuVungMap(tv) {
    var kq = {};
    if (!tv || typeof tv !== 'object') return kq;
    Object.keys(tv).slice(0, 2000).forEach(function (ma) {
      if (typeof ma !== 'string' || !ma || ma.length > 80) return;
      var v = tv[ma], t = 0, ts = 0;
      if (Array.isArray(v)) { t = +v[0] || 0; ts = +v[1] || 0; }
      else if (v && typeof v === 'object') { t = v.t === 'nho' ? 1 : v.t === 'on' ? 2 : (+v.t || 0); ts = +v.ts || 0; }
      else if (v === 'nho' || v === 1) { t = 1; ts = 1; }
      else if (v === 'on' || v === 2) { t = 2; ts = 1; }
      if (t === 1 || t === 2 || ts > 0) kq[ma] = { t: t === 1 || t === 2 ? t : 0, ts: ts };
    });
    return kq;
  }
  /* Làm sạch dữ liệu đọc từ kho (hỗ trợ nâng cấp từ phiên bản 1 → 2, không làm mất tiến độ cũ) */
  function chuanHoa(st) {
    var m = trangThaiMoi();
    if (!st || typeof st !== 'object') return m;
    m.loTrinh = typeof st.loTrinh === 'string' ? st.loTrinh : null;
    m.daChon = st.daChon && typeof st.daChon === 'object' ? st.daChon : {};
    m.viTri = st.viTri && typeof st.viTri === 'object' ? st.viTri : {};
    m.tuVung = sachTuVungMap(st.tuVung);
    m.tSuaChung = +st.tSuaChung || 0;
    m.daGopLuc = +st.daGopLuc || 0;
    var db = st.dongBo && typeof st.dongBo === 'object' ? st.dongBo : {};
    m.dongBo = {
      choGui: db.choGui && typeof db.choGui === 'object' ? db.choGui : {},
      choChung: !!db.choChung,
      choLs: Array.isArray(db.choLs) ? db.choLs.filter(function (e) { return e && e.id && e.t; }).slice(-TOI_DA_SU_KIEN) : [],
      soLs: +db.soLs || 0, lanCuoi: +db.lanCuoi || 0, may: typeof db.may === 'string' ? db.may : ''
    };
    if (st.caiDat && typeof st.caiDat === 'object') {
      m.caiDat.toc = [0.75, 1, 1.25].indexOf(+st.caiDat.toc) >= 0 ? +st.caiDat.toc : 1;
      m.caiDat.giong = typeof st.caiDat.giong === 'string' ? st.caiDat.giong : '';
      m.caiDat.giayPx = [5, 10, 15, 20, 30].indexOf(+st.caiDat.giayPx) >= 0 ? +st.caiDat.giayPx : 10;
    }
    if (st.bai && typeof st.bai === 'object') {
      Object.keys(st.bai).forEach(function (id) {
        var b = st.bai[id];
        if (!b || typeof b !== 'object' || !/^GT\d{4}$/.test(id)) return;
        m.bai[id] = {
          nhap: typeof b.nhap === 'string' ? b.nhap.slice(0, 2000) : '',
          xong: !!b.xong, tl: typeof b.tl === 'string' ? b.tl.slice(0, 2000) : '',
          viet: b.viet === 'thuoc' || b.viet === 'on' ? b.viet : null,
          noi: b.noi === 'troi' || b.noi === 'luyen' ? b.noi : null,
          tXong: +b.tXong || 0, tDanhGia: +b.tDanhGia || 0,
          buoc: Math.max(0, Math.min(4, +b.buoc || 0)), han: +b.han || 0,
          tSua: +b.tSua || Math.max(+b.tDanhGia || 0, +b.tXong || 0),
          tPx: ('tPx' in b) ? (+b.tPx || 0) : ((b.xong && b.noi) ? (+b.tDanhGia || +b.tXong || 1) : 0),
          ghiAm: typeof b.ghiAm === 'string' ? b.ghiAm.slice(0, 60) : '',
          lichSu: Array.isArray(b.lichSu) ? b.lichSu.filter(function (x) { return x && x.t; }).slice(-GIOI_HAN_LICH_SU) : []
        };
      });
    }
    return m;
  }
  function o(st, id) {
    return st.bai[id] || (st.bai[id] = { nhap: '', xong: false, tl: '', viet: null, noi: null, tXong: 0, tDanhGia: 0, buoc: 0, han: 0, tSua: 0, tPx: 0, ghiAm: '', lichSu: [] });
  }
  function dbo(st) { if (!st.dongBo) st.dongBo = trangThaiMoi().dongBo; return st.dongBo; }
  /* Đánh dấu một câu đã đổi: ghi lúc sửa và đưa vào hàng chờ gửi */
  function danhDau(st, id, bay) { o(st, id).tSua = bay || Date.now(); dbo(st).choGui[id] = 1; }
  /* Lộ trình đang chọn, vị trí đang học, cài đặt giọng đọc: đổi thì gửi cả cụm */
  function danhDauChung(st, bay) { st.tSuaChung = bay || Date.now(); dbo(st).choChung = true; }
  /* Bản nháp: chỉ lưu chữ, KHÔNG tính là hoàn thành */
  function luuNhap(st, id, chu, bay) {
    var x = o(st, id), moi = String(chu || '').slice(0, 2000);
    if (x.nhap === moi) return;
    x.nhap = moi; danhDau(st, id, bay);
  }

  /* Lịch ôn 1-3-7 ngày tính từ thời điểm đánh giá. Đánh giá tốt khi câu đã tới hạn (hoặc lần
     đầu) thì lên một bậc; đánh giá chưa tốt thì về bậc 0 và đến hạn sau 1 ngày (vẫn nằm trong
     danh sách cần ôn ngay vì trạng thái là "Cần ôn lại"/"Cần luyện lại"). */
  function lenLich(x, tot, bay) {
    if (!tot) { x.buoc = 0; x.han = bay + NGAY_MS; return; }
    if (!x.han || bay >= x.han - NGAY_MS / 2) x.buoc = Math.min(x.buoc + 1, 4);
    x.han = x.buoc <= 3 ? bay + LICH_ON[Math.max(x.buoc, 1) - 1] * NGAY_MS : 0;   // qua bậc 7 ngày: đã thành thạo
  }
  /* Hoàn thành một bài: chỉ khi người học tự đánh giá Đã thuộc / Cần ôn lại sau khi kiểm tra */
  function danhGiaViet(st, id, kq, cauTraLoi, bay) {
    if (kq !== 'thuoc' && kq !== 'on') throw new Error('Kết quả viết không hợp lệ');
    var x = o(st, id);
    x.xong = true; x.viet = kq; x.tDanhGia = bay;
    if (!x.tXong) x.tXong = bay;
    if (typeof cauTraLoi === 'string') x.tl = cauTraLoi.slice(0, 2000);
    x.lichSu.push({ t: bay, loai: 'viet', kq: kq });
    if (x.lichSu.length > GIOI_HAN_LICH_SU) x.lichSu.splice(0, x.lichSu.length - GIOI_HAN_LICH_SU);
    lenLich(x, kq === 'thuoc', bay);
    danhDau(st, id, bay);
    return x;
  }
  /* Đánh giá luyện nói – thống kê riêng, không thay cho việc hoàn thành bài viết */
  function danhGiaNoi(st, id, kq, bay, laPx) {
    if (kq !== 'troi' && kq !== 'luyen') throw new Error('Kết quả nói không hợp lệ');
    var x = o(st, id);
    x.noi = kq; x.tDanhGia = bay;
    if (laPx) x.tPx = bay || Date.now();
    x.lichSu.push({ t: bay, loai: 'noi', kq: kq });
    if (x.lichSu.length > GIOI_HAN_LICH_SU) x.lichSu.splice(0, x.lichSu.length - GIOI_HAN_LICH_SU);
    lenLich(x, kq === 'troi', bay);
    danhDau(st, id, bay);
    return x;
  }
  function chonLoTrinh(st, ma, bay) { st.loTrinh = ma; if (!st.daChon[ma]) st.daChon[ma] = { batDau: bay }; st.daChon[ma].lanCuoi = bay; danhDauChung(st, bay); }
  function ghiViTri(st, ma, ngay, i, bay) {
    var v = st.viTri[ma];
    if (v && v.ngay === ngay && v.i === i) return;
    st.viTri[ma] = { ngay: ngay, i: i }; danhDauChung(st, bay);
  }

  /* ---------------- ĐỒNG BỘ TÀI KHOẢN ---------------- */
  /* Một lần tự đánh giá → một dòng lịch sử (gửi lên sheet lịch sử riêng).
     ev: { id, loai:'viet'|'noi', kq, lt, ngay, stt, chuDe, dang, tl }. Mỗi sự kiện có mã riêng
     (mã máy + số thứ tự) để máy chủ bỏ qua khi lỡ gửi lại. */
  function ghiSuKien(st, ev, bay) {
    var d = dbo(st);
    if (!d.may) d.may = Math.random().toString(36).slice(2, 8);
    d.soLs = (d.soLs || 0) + 1;
    var e = { ma: d.may + '-' + d.soLs, t: bay || Date.now() };
    Object.keys(ev || {}).forEach(function (k) { if (ev[k] != null) e[k] = ev[k]; });
    if (typeof e.tl === 'string') e.tl = e.tl.slice(0, TOI_DA_CHU);
    d.choLs.push(e);
    if (d.choLs.length > TOI_DA_SU_KIEN) d.choLs.splice(0, d.choLs.length - TOI_DA_SU_KIEN);
    return e;
  }
  var MA_VIET = { thuoc: 1, on: 2 }, MA_NOI = { troi: 1, luyen: 2 };
  /* Nén một câu thành mảng gọn để gửi/lưu trên sheet:
     [xong, viết(0/1 thuộc/2 ôn), nói(0/1 trôi/2 luyện), câu đã nộp, nháp, bậc ôn, hạn, lúc xong, lúc đánh giá, lúc sửa] */
  function nen(x) {
    return [x.xong ? 1 : 0, MA_VIET[x.viet] || 0, MA_NOI[x.noi] || 0, String(x.tl || '').slice(0, TOI_DA_CHU),
      String(x.nhap || '').slice(0, TOI_DA_CHU), x.buoc || 0, x.han || 0, x.tXong || 0, x.tDanhGia || 0, x.tSua || 0, String(x.ghiAm || '').slice(0, 60)];
  }
  function giaiNen(a) {
    if (!Array.isArray(a)) return null;
    return { xong: a[0] === 1, viet: a[1] === 1 ? 'thuoc' : a[1] === 2 ? 'on' : null, noi: a[2] === 1 ? 'troi' : a[2] === 2 ? 'luyen' : null,
      tl: typeof a[3] === 'string' ? a[3] : '', nhap: typeof a[4] === 'string' ? a[4] : '',
      buoc: Math.max(0, Math.min(4, +a[5] || 0)), han: +a[6] || 0, tXong: +a[7] || 0, tDanhGia: +a[8] || 0, tSua: +a[9] || 0,
      tPx: (a[0] === 1 && a[2] > 0) ? (+a[8] || +a[9] || 1) : 0,
      ghiAm: typeof a[10] === 'string' ? a[10] : '', lichSu: [] };
  }
  function danhGiaTuVung(st, maTu, kq, bay) {
    if (!st.tuVung || typeof st.tuVung !== 'object') st.tuVung = {};
    if (kq !== 'nho' && kq !== 'on' && kq !== '' && kq != null) throw new Error('Trạng thái từ vựng không hợp lệ');
    var ts = bay || Date.now();
    if (!kq) st.tuVung[maTu] = { t: 0, ts: ts };
    else st.tuVung[maTu] = { t: kq === 'nho' ? 1 : 2, ts: ts };
    danhDauChung(st, ts);
    return st.tuVung[maTu];
  }
  function trangThaiTu(st, maTu) {
    var v = st && st.tuVung && st.tuVung[maTu];
    if (!v) return null;
    return v.t === 1 ? 'nho' : (v.t === 2 ? 'on' : null);
  }
  function thongKeTuVungNgay(cm, st, ma, so) {
    var d = cm.ngay(ma, so);
    if (!d) return null;
    function demDsTu(ds) {
      var k = { tong: ds.length, nho: 0, on: 0, chua: 0 };
      ds.forEach(function (ti) {
        var td = cm.tuDien[ti];
        var tr = td ? trangThaiTu(st, td.ma) : null;
        if (tr === 'nho') k.nho++; else if (tr === 'on') k.on++; else k.chua++;
      });
      return k;
    }
    return {
      uuTien: demDsTu(d.tuUuTien || []),
      tuOn: demDsTu(d.tuOn || []),
      soTuCotLoi: typeof d.soTuCotLoi === 'number' ? d.soTuCotLoi : (d.tuUuTien || []).length,
      soMucTuLanDau: typeof d.soMucTuLanDau === 'number' ? d.soMucTuLanDau : 0,
      soBaiMoRong: typeof d.soBaiMoRong === 'number' ? d.soBaiMoRong : 0
    };
  }
  function nenTuVung(tv) {
    var kq = {};
    Object.keys(tv || {}).forEach(function (ma) {
      var v = tv[ma];
      if (v && (v.t === 1 || v.t === 2 || v.ts > 0)) kq[ma] = [v.t || 0, v.ts || 0];
    });
    return kq;
  }
  function tronTuVung(dich, nguon) {
    var doi = 0, sach = sachTuVungMap(nguon);
    if (!dich || typeof dich !== 'object') return 0;
    Object.keys(sach).forEach(function (ma) {
      var a = dich[ma], b = sach[ma];
      if (!a || (b.ts || 0) > (a.ts || 0)) { dich[ma] = b; doi++; }
    });
    return doi;
  }
  function laChung(st) {
    return { loTrinh: st.loTrinh, daChon: st.daChon, viTri: st.viTri, caiDat: st.caiDat,
      tuVung: nenTuVung(st.tuVung), t: st.tSuaChung || 0 };
  }
  /* Gói thay đổi chờ gửi (tối đa toiDa câu, toiDaLs dòng lịch sử mỗi lần để gói không quá lớn).
     Trả null khi không có gì để gửi. */
  function goiDongBo(st, toiDa, toiDaLs) {
    var d = dbo(st), ids = Object.keys(d.choGui).filter(function (id) { return /^GT\d{4}$/.test(id); }).sort().slice(0, toiDa || 250);
    var ls = d.choLs.slice(0, toiDaLs || 300);
    if (!ids.length && !ls.length && !d.choChung) return null;
    var bai = {}, moc = {};
    ids.forEach(function (id) { var x = st.bai[id]; if (!x) return; bai[id] = nen(x); moc[id] = x.tSua || 0; });
    return { bai: bai, chung: d.choChung ? laChung(st) : null, lichSu: ls,
      _moc: moc, _tChung: st.tSuaChung || 0, _soLs: ls.length, _maLs: ls.length ? ls[ls.length - 1].ma : '' };
  }
  /* Máy chủ đã nhận gói: bỏ khỏi hàng chờ những gì không bị sửa thêm trong lúc gửi */
  function xacNhanGui(st, goi, bay) {
    var d = dbo(st);
    Object.keys(goi._moc).forEach(function (id) { var x = st.bai[id]; if (!x || (x.tSua || 0) === goi._moc[id]) delete d.choGui[id]; });
    Object.keys(d.choGui).forEach(function (id) { if (!st.bai[id]) delete d.choGui[id]; });
    if (goi.chung && (st.tSuaChung || 0) === goi._tChung) d.choChung = false;
    if (goi._soLs) {
      var k = -1;
      for (var i = 0; i < d.choLs.length; i++) if (d.choLs[i].ma === goi._maLs) { k = i; break; }
      if (k >= 0) d.choLs.splice(0, k + 1);
    }
    d.lanCuoi = bay || Date.now();
  }
  /* Khôi phục từ tệp sao lưu khi đã đăng nhập: coi mọi câu là vừa sửa để đè lên máy chủ */
  function danhDauTatCa(st, bay) {
    bay = bay || Date.now();
    Object.keys(st.bai).forEach(function (id) { danhDau(st, id, bay); });
    danhDauChung(st, bay);
  }
  function soChoGui(st) { var d = dbo(st); return Object.keys(d.choGui).length + d.choLs.length + (d.choChung ? 1 : 0); }
  function coTienDo(st) {
    return Object.keys(st.bai || {}).some(function (id) { var x = st.bai[id]; return x && (x.xong || x.noi || (x.nhap && x.nhap.trim())); });
  }
  /* Gộp một bản tiến độ khác vào st: từng câu, bản nào sửa sau thì giữ (lịch sử trên máy được giữ nguyên
     và cộng thêm). guiLai = true: câu nhận từ bản kia cũng đưa vào hàng chờ gửi (gộp tiến độ khách vào tài khoản).
     Câu mà st mới hơn máy chủ thì đánh dấu chờ gửi để máy chủ được cập nhật. Trả số câu thay đổi trên máy. */
  function tronTienDo(st, khac, guiLai, laMay) {
    var d = dbo(st), doi = 0;
    var ids = {};
    Object.keys(khac.bai || {}).forEach(function (id) { ids[id] = 1; });
    if (laMay) Object.keys(st.bai).forEach(function (id) { ids[id] = 1; });
    Object.keys(ids).forEach(function (id) {
      if (!/^GT\d{4}$/.test(id)) return;
      var a = st.bai[id], b = khac.bai && khac.bai[id];
      if (b && (!a || (b.tSua || 0) > (a.tSua || 0))) {
        var ls = (a && a.lichSu || []).concat(b.lichSu || []);
        var daCo = {}; ls = ls.filter(function (e) { var k = e.t + e.loai + e.kq; if (daCo[k]) return false; daCo[k] = 1; return true; })
          .sort(function (p, q) { return p.t - q.t; }).slice(-GIOI_HAN_LICH_SU);
        st.bai[id] = { nhap: b.nhap || '', xong: !!b.xong, tl: b.tl || '', viet: b.viet || null, noi: b.noi || null,
          tXong: b.tXong || 0, tDanhGia: b.tDanhGia || 0, buoc: b.buoc || 0, han: b.han || 0, tSua: b.tSua || 0,
          tPx: ('tPx' in b) ? (+b.tPx || 0) : ((b.xong && b.noi) ? (+b.tDanhGia || +b.tXong || 1) : 0),
          ghiAm: b.ghiAm || (a && a.ghiAm) || '', lichSu: ls };
        doi++;
        if (guiLai) d.choGui[id] = 1; else delete d.choGui[id];
      } else if (a && b && b.ghiAm && (laMay ? a.ghiAm !== b.ghiAm : !a.ghiAm)) {
        a.ghiAm = b.ghiAm; doi++;
      } else if (laMay && a && (a.tSua || 0) > ((b && b.tSua) || 0)) {
        d.choGui[id] = 1;          // máy này mới hơn (học lúc mất mạng…): gửi lên
      }
    });
    var kc = laMay ? khac.chung : laChung(khac);
    if (!st.tuVung || typeof st.tuVung !== 'object') st.tuVung = {};
    if (kc && kc.tuVung) {
      var doiTv = tronTuVung(st.tuVung, kc.tuVung);
      if (doiTv) { doi += doiTv; if (guiLai) d.choChung = true; }
      if (laMay) {
        var tvMay = sachTuVungMap(kc.tuVung);
        Object.keys(st.tuVung).forEach(function (ma) {
          var a = st.tuVung[ma], b = tvMay[ma];
          if ((a.ts || 0) > ((b && b.ts) || 0)) d.choChung = true;
        });
      }
    } else if (laMay && Object.keys(st.tuVung).length) {
      d.choChung = true;
    }
    if (kc && (+kc.t || 0) > (st.tSuaChung || 0)) {
      if (typeof kc.loTrinh === 'string' || kc.loTrinh === null) st.loTrinh = kc.loTrinh;
      if (kc.daChon && typeof kc.daChon === 'object') st.daChon = kc.daChon;
      if (kc.viTri && typeof kc.viTri === 'object') st.viTri = kc.viTri;
      if (kc.caiDat && typeof kc.caiDat === 'object') st.caiDat = chuanHoa({ caiDat: kc.caiDat }).caiDat;
      st.tSuaChung = +kc.t; doi++;
      d.choChung = !!guiLai;
    } else if (laMay && (st.tSuaChung || 0) > ((kc && +kc.t) || 0)) d.choChung = true;
    if (guiLai && !laMay && khac.dongBo) (khac.dongBo.choLs || []).forEach(function (e) { d.choLs.push(e); });
    return doi;
  }
  /* Dữ liệu máy chủ trả về: { bai: {id: mảng nén}, chung: {...,t} } */
  function tronMay(st, may) {
    if (!may || typeof may !== 'object') return 0;
    var bai = {};
    Object.keys(may.bai || {}).forEach(function (id) { var x = giaiNen(may.bai[id]); if (x) bai[id] = x; });
    return tronTienDo(st, { bai: bai, chung: may.chung || null }, false, true);
  }

  /* ---------------- THỐNG KÊ ---------------- */
  function demDs(cm, st, dsIdx) {
    var r = { tong: dsIdx.length, xong: 0, thuoc: 0, on: 0, troi: 0, luyen: 0, nhap: 0 };
    dsIdx.forEach(function (i) {
      var x = st.bai[cm.bai[i].id];
      if (!x) return;
      if (x.xong) r.xong++; else if (x.nhap && x.nhap.trim()) r.nhap++;
      if (x.viet === 'thuoc') r.thuoc++; else if (x.viet === 'on') r.on++;
      if (x.noi === 'troi') r.troi++; else if (x.noi === 'luyen') r.luyen++;
    });
    r.tyLe = r.tong ? Math.round(r.xong * 100 / r.tong) : 0;
    r.trangThai = r.tong && r.xong === r.tong ? 'xong' : (r.xong || r.nhap || r.troi || r.luyen ? 'dang' : 'chua');
    return r;
  }
  function thongKeNgay(cm, st, ma, so) { var d = cm.ngay(ma, so); return d ? demDs(cm, st, d.bai) : null; }
  function thongKeLoTrinh(cm, st, ma) {
    var lt = cm.lt[ma]; if (!lt) return null;
    var ngay = lt.ngay.map(function (d) { var k = demDs(cm, st, d.bai); k.so = d.so; return k; });
    var r = demDs(cm, st, cm.bai.map(function (b) { return b.i; }));
    r.ngay = ngay;
    r.ngayXong = ngay.filter(function (k) { return k.trangThai === 'xong'; }).length;
    r.canOn = r.on;
    r.tiepTheo = viTriTiepTheo(cm, st, ma);
    return r;
  }
  /* Bài chưa xong đầu tiên trong một ngày, bắt đầu từ vị trí tu (vòng lại đầu ngày) */
  function baiChuaXong(cm, st, ma, so, tu) {
    var d = cm.ngay(ma, so); if (!d) return -1;
    var n = d.bai.length; tu = tu || 0;
    for (var k = 0; k < n; k++) {
      var j = (tu + k) % n, x = st.bai[cm.bai[d.bai[j]].id];
      if (!x || !x.xong) return j;
    }
    return -1;
  }
  /* Tiếp tục học theo đúng thứ tự ngày 1 → N (không nhảy cóc qua ngày chưa xong) */
  function viTriTiepTheo(cm, st, ma) {
    var lt = cm.lt[ma]; if (!lt) return null;
    var v = st.viTri[ma];
    for (var s = 1; s <= lt.soNgay; s++) {
      var tu = (v && v.ngay === s) ? (v.i || 0) : 0;
      var k = baiChuaXong(cm, st, ma, s, tu);
      if (k >= 0) return { ngay: s, i: k };
    }
    return null;   // đã hoàn thành cả lộ trình
  }
  /* Danh sách cần ôn: Cần ôn lại (viết) · Cần luyện lại (nói) · đến hạn ôn 1-3-7 ngày */
  function dsOnTap(cm, st, bay, loc) {
    loc = loc || {};
    var kq = [];
    cm.bai.forEach(function (b) {
      var x = st.bai[b.id]; if (!x) return;
      var lyDo = [];
      if (x.viet === 'on') lyDo.push('on');
      if (x.noi === 'luyen') lyDo.push('luyen');
      if (x.han && x.han <= bay && (x.xong || x.noi)) lyDo.push('han');
      if (!lyDo.length) return;
      if (loc.cd != null && loc.cd !== '' && b.cd !== +loc.cd) return;
      if (loc.dang != null && loc.dang !== '' && b.dang !== +loc.dang) return;
      if (loc.muc && lyDo.indexOf(loc.muc) < 0) return;
      kq.push({ id: b.id, i: b.i, lyDo: lyDo, han: x.han });
    });
    var uu = { on: 0, luyen: 1, han: 2 };
    kq.sort(function (a, c) { return uu[a.lyDo[0]] - uu[c.lyDo[0]] || a.i - c.i; });
    return kq;
  }
  function thongKeChuDe(cm, st) {
    return cm.chuDe.map(function (cd, k) {
      var r = demDs(cm, st, cm.bai.filter(function (b) { return b.cd === k; }).map(function (b) { return b.i; }));
      r.cd = k; r.ten = cd.ten;
      var daLam = r.xong + r.troi + r.luyen;
      r.canCaiThien = daLam ? (r.on + r.luyen) / Math.max(1, r.xong + r.troi + r.luyen) : 0;
      return r;
    });
  }
  function chuDeCanCaiThien(cm, st, toiDa) {
    return thongKeChuDe(cm, st).filter(function (r) { return r.on + r.luyen > 0 && r.xong >= 3; })
      .sort(function (a, b) { return b.canCaiThien - a.canCaiThien || (b.on + b.luyen) - (a.on + a.luyen); })
      .slice(0, toiDa || 5);
  }

  /* ---------------- KHO LƯU ---------------- */
  /* Kho trình duyệt. Muốn chuyển sang máy chủ chỉ cần một đối tượng khác có doc()/ghi(). */
  function khoTrinhDuyet(storage, khoa) {
    var dung = !!storage, loiGanNhat = null;
    try { if (storage) { storage.setItem(khoa + '-thu', '1'); storage.removeItem(khoa + '-thu'); } } catch (e) { dung = false; }
    return {
      loai: 'trinh-duyet', dungDuoc: function () { return dung; }, loi: function () { return loiGanNhat; },
      doc: function () {
        if (!dung) return trangThaiMoi();
        try { var s = storage.getItem(khoa); return chuanHoa(s ? JSON.parse(s) : null); }
        catch (e) { loiGanNhat = e; return trangThaiMoi(); }
      },
      ghi: function (st) {
        if (!dung) return false;
        try { storage.setItem(khoa, JSON.stringify(st)); loiGanNhat = null; return true; }
        catch (e) { loiGanNhat = e; return false; }
      }
    };
  }
  /* Sao lưu / khôi phục bằng tệp JSON (đổi máy, đổi trình duyệt) */
  function xuatTienDo(st) { return JSON.stringify({ loai: 'gochoctap-giao-tiep', phienBan: PHIEN_TIEN_DO, luc: Date.now(), duLieu: st }); }
  function nhapTienDo(chuoi) {
    var o2 = JSON.parse(chuoi);
    if (!o2 || o2.loai !== 'gochoctap-giao-tiep' || !o2.duLieu) throw new Error('Tệp không phải bản sao lưu tiến độ Luyện giao tiếp');
    return chuanHoa(o2.duLieu);
  }

  /* ---------------- TIỆN ÍCH NỘI DUNG ---------------- */
  /* Tách đề thành các đoạn: chữ thường, câu tiếng Anh trong ngoặc “…” (đọc được), câu tiếng Việt */
  var DAU_VIET = /[ăâđêôơưàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
  function tachDe(de) {
    var ds = [], re = /“([^”]*)”/g, m, cuoi = 0;
    while ((m = re.exec(de))) {
      if (m.index > cuoi) ds.push({ loai: 'chu', chu: de.slice(cuoi, m.index) });
      var t = m[1];
      ds.push({ loai: DAU_VIET.test(t) || !/[a-z]/i.test(t) ? 'viet' : 'anh', chu: t });
      cuoi = re.lastIndex;
    }
    if (cuoi < de.length) ds.push({ loai: 'chu', chu: de.slice(cuoi) });
    return ds;
  }
  function tachCongThuc(t) { return String(t || '').split(/\s+\/\s+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  /* Tách văn bản tiếng Anh đưa vào TTS: loại bỏ chuỗi IPA thuần hoặc đoạn /ipa/, đọc văn bản tiếng Anh chuẩn */
  var KY_TU_IPA = /[əɛɪɔʊʌɑæʃʒθðŋˈˌɚɹɫː]/;
  function vanBanDocAnh(t) {
    var s = String(t == null ? '' : t).trim();
    if (!s || /^\/[^/]+\/$/.test(s)) return '';
    s = s.replace(/\s*\/[^/]*[əɛɪɔʊʌɑæʃʒθðŋˈˌɚɹɫː][^/]*\/\s*/g, ' ').replace(/\.\.\./g, ', blank,').replace(/\s+/g, ' ').trim();
    if (!s || KY_TU_IPA.test(s)) return '';
    return s;
  }

  return {
    NGAY_MS: NGAY_MS, LICH_ON: LICH_ON, PHIEN_TIEN_DO: PHIEN_TIEN_DO, kiemTraDuLieu: kiemTraDuLieu, chiMuc: chiMuc,
    trangThaiMoi: trangThaiMoi, chuanHoa: chuanHoa, luuNhap: luuNhap, danhGiaViet: danhGiaViet, danhGiaNoi: danhGiaNoi,
    danhGiaTuVung: danhGiaTuVung, trangThaiTu: trangThaiTu, thongKeTuVungNgay: thongKeTuVungNgay,
    chonLoTrinh: chonLoTrinh, ghiViTri: ghiViTri, danhDauChung: danhDauChung, ghiSuKien: ghiSuKien, nen: nen, giaiNen: giaiNen,
    goiDongBo: goiDongBo, danhDauTatCa: danhDauTatCa, xacNhanGui: xacNhanGui, soChoGui: soChoGui, coTienDo: coTienDo, tronTienDo: tronTienDo, tronMay: tronMay,
    thongKeNgay: thongKeNgay, thongKeLoTrinh: thongKeLoTrinh,
    baiChuaXong: baiChuaXong, viTriTiepTheo: viTriTiepTheo, dsOnTap: dsOnTap, thongKeChuDe: thongKeChuDe,
    chuDeCanCaiThien: chuDeCanCaiThien, khoTrinhDuyet: khoTrinhDuyet, xuatTienDo: xuatTienDo, nhapTienDo: nhapTienDo,
    tachDe: tachDe, tachCongThuc: tachCongThuc, vanBanDocAnh: vanBanDocAnh
  };
});
