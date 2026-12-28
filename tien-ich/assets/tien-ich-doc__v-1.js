/* =====================================================================
   TIỆN ÍCH – ĐO TỐC ĐỘ ĐỌC: lõi đếm tiếng, tính tốc độ, xếp mức, thống kê lớp, bài đọc mẫu (25/12/2026)
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Cần TITV (tien-ich-tv.js), nên có TISO (đọc số).
   Kiểm bằng tools/tien-ich/kiem/kiem_doc.py.

   TIDO.CHUAN[lớp]               → [thấp, cao]: tốc độ đọc thành tiếng (tiếng/phút) theo Chương trình môn Ngữ văn 2018 (Thông tư 32/2018/TT-BGDĐT)
   TIDO.phanTich(s)              → { van, doan[], dv[], tong }
        doan[i] = [{ t, k, dv }]   các mảnh của đoạn (chữ, số, dấu, khoảng trắng); dv: chỉ số đơn vị đọc, -1 nếu là dấu hoặc khoảng trắng
        dv[i]   = { t, n, luy, doan }   một chữ hoặc một số; n: số tiếng khi đọc (số 12 đọc "mười hai" = 2 tiếng); luy: số tiếng tính từ đầu bài tới hết đơn vị này
   TIDO.tinh(pt, { den, sai, ms }) → { doc, loi, dung, ms, tocDo, tho, chinhXac, het } hoặc null (bài rỗng, thời gian dưới 3 giây hay trên 15 phút)
        den: chỉ số đơn vị cuối cùng đã đọc (bỏ trống = đọc hết bài); sai: chỉ số các đơn vị đọc sai; ms: thời gian đọc (mili giây)
        doc = số tiếng đã đọc, loi = số tiếng đọc sai, dung = doc − loi
        tocDo = dung × 60 000 / ms (làm tròn tới đơn vị): số tiếng đọc đúng trong 1 phút
        tho   = doc × 60 000 / ms: số tiếng đọc được trong 1 phút, kể cả tiếng sai;  chinhXac = dung × 100 / doc (%)
   TIDO.xepLoai(tocDo, lớp)      → 'duoi' | 'dat' | 'tren'  so với khoảng CHUAN của lớp
   TIDO.dinhGio(ms, lẻ)          → "1:05" hoặc "1:05,3"
   TIDO.thongKe([tocDo…], lớp)   → { n, tb, trungVi, cao, thap, duoi, dat, tren }
   TIDO.docTen(s)                → danh sách họ tên từ văn bản dán (mỗi dòng một em; bỏ số thứ tự, cột thừa)
   ===================================================================== */
(function (goc) {
  'use strict';
  var V = goc.TITV || (typeof require !== 'undefined' ? require('./tien-ich-tv.js') : null);
  var D = {};

  D.CHUAN = { 1: [40, 60], 2: [60, 70], 3: [70, 80], 4: [80, 90], 5: [90, 100] };
  D.DAI = { 1: [40, 65], 2: [80, 115], 3: [110, 145], 4: [140, 175], 5: [170, 205] };   /* khoảng số tiếng của bài đọc mẫu từng lớp */
  D.TOI_THIEU_MS = 3000; D.TOI_DA_MS = 15 * 60000; D.TOI_DA_TIENG = 600; D.TOI_THIEU_TIENG = 10;
  D.TEN_MUC = { duoi: 'Chậm hơn mức của lớp', dat: 'Đạt mức của lớp', tren: 'Nhanh hơn mức của lớp' };

  D.chuan = function (s) {
    s = String(s == null ? '' : s).normalize('NFC').replace(/\r\n?|\u2028|\u2029/g, '\n').replace(/[\t\u00a0\u2000-\u200b\u202f\u3000\ufeff]/g, ' ');
    return s.split('\n').map(function (d) { return d.replace(/ {2,}/g, ' ').trim(); }).filter(Boolean).join('\n');
  };

  D.phanTich = function (s) {
    var van = D.chuan(s), pt = { van: van, doan: [], dv: [], tong: 0 }, luy = 0;
    if (!van) return pt;
    van.split('\n').forEach(function (d, di) {
      var tk = V.tach(d).map(function (x) {
        var m = { t: x.t, k: x.k, dv: -1 };
        if (x.k === 'tieng' || x.k === 'so') {
          var n = x.k === 'so' ? V.tiengCuaSo(x.t) : 1;
          luy += n; m.dv = pt.dv.length; pt.dv.push({ t: x.t, n: n, luy: luy, doan: di });
        }
        return m;
      });
      pt.doan.push(tk);
    });
    pt.tong = luy;
    return pt;
  };

  D.tinh = function (pt, o) {
    o = o || {};
    var n = pt.dv.length, ms = Math.round(+o.ms), den, loi = 0, da = {}, i, doc, dung;
    if (!n || !(ms >= D.TOI_THIEU_MS) || ms > D.TOI_DA_MS) return null;
    den = o.den == null || o.den === '' || isNaN(+o.den) ? n - 1 : Math.max(0, Math.min(n - 1, Math.floor(+o.den)));
    (o.sai || []).forEach(function (x) { x = Math.floor(+x); if (x >= 0 && x <= den && !da[x]) { da[x] = 1; loi += pt.dv[x].n; } });
    doc = pt.dv[den].luy; dung = doc - loi;
    return { doc: doc, loi: loi, dung: dung, ms: ms, tocDo: Math.round(dung * 60000 / ms), tho: Math.round(doc * 60000 / ms), chinhXac: Math.round(dung * 100 / doc), het: den === n - 1 };
  };

  D.tinhVan = function (van, o) { return D.tinh(D.phanTich(van), o); };   /* dạng gọi bằng văn bản, tiện cho bộ kiểm chạy trong Node */

  D.xepLoai = function (tocDo, lop) { var c = D.CHUAN[lop]; return !c ? '' : tocDo < c[0] ? 'duoi' : tocDo > c[1] ? 'tren' : 'dat'; };

  D.dinhGio = function (ms, le) {
    ms = Math.max(0, Math.round(+ms) || 0);
    var phanMuoi = Math.floor(ms / 100), giay = Math.floor(phanMuoi / 10), s = Math.floor(giay / 60) + ':' + ('0' + (giay % 60)).slice(-2);
    return le ? s + ',' + (phanMuoi % 10) : s;
  };

  D.thongKe = function (ds, lop) {
    var a = (ds || []).filter(function (x) { return typeof x === 'number' && isFinite(x); }).slice().sort(function (x, y) { return x - y; }), n = a.length, tong = 0, k = { n: n, tb: 0, trungVi: 0, cao: 0, thap: 0, duoi: 0, dat: 0, tren: 0 };
    if (!n) return k;
    a.forEach(function (x) { tong += x; var l = D.xepLoai(x, lop); if (l) k[l]++; });
    k.tb = Math.round(tong * 10 / n) / 10;
    k.trungVi = n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
    k.thap = a[0]; k.cao = a[n - 1];
    return k;
  };

  D.TOI_DA_HS = 60;
  D.docTen = function (s) {
    var ra = [];
    String(s == null ? '' : s).normalize('NFC').split(/\r\n?|\n/).forEach(function (d) {
      var o = d.split('\t').map(function (x) { return x.replace(/[\u00a0\s]+/g, ' ').trim(); }).filter(function (x) { return x && !/^\d+[.)]?$/.test(x); }), t;
      if (!o.length) return;
      t = o[0].replace(/^\d+\s*[.)\-–:]\s*/, '').replace(/^[-–•*]\s*/, '').trim().slice(0, 40).trim();
      if (t && !/^(stt|họ và tên|họ tên|tên)$/i.test(t) && ra.length < D.TOI_DA_HS) ra.push(t);
    });
    return ra;
  };

  /* Bài đọc mẫu do Góc Học Tập tự soạn (không lấy từ sách giáo khoa). Mỗi lớp 3 bài: truyện, miêu tả, thông tin. */
  D.BAI = [
    { id: 'l1-ga-trong', lop: 1, loai: 'Truyện', ten: 'Chú gà trống', van: 'Nhà bà có chú gà trống. Chú có cái mào đỏ và bộ lông vàng óng. Sáng nào chú cũng dậy sớm. Chú nhảy lên đống rơm, vươn cổ gáy vang: Ò ó o! Nghe tiếng chú, cả nhà thức dậy. Bé vội đánh răng, rửa mặt rồi đi học.' },
    { id: 'l1-vuon-rau', lop: 1, loai: 'Miêu tả', ten: 'Vườn rau của mẹ', van: 'Sau nhà em có một vườn rau nhỏ. Mẹ trồng rau cải, rau muống và mấy luống hành. Chiều nào em cũng giúp mẹ tưới rau. Những giọt nước mát làm lá rau xanh mướt. Bữa cơm có đĩa rau mẹ trồng, cả nhà ăn rất ngon.' },
    { id: 'l1-con-mua', lop: 1, loai: 'Miêu tả', ten: 'Cơn mưa', van: 'Trời đang nắng bỗng có mây đen kéo đến. Gió thổi mạnh. Mưa rơi lộp độp trên mái nhà. Cây cối trong vườn vui mừng đón mưa. Mưa tạnh, bầu trời lại xanh trong. Trên cành, mấy chú chim sẻ rủ nhau hót vang.' },
    { id: 'l2-ban-moi', lop: 2, loai: 'Truyện', ten: 'Bạn mới của Na', van: 'Hôm nay lớp Na có một bạn mới. Bạn ấy tên là Minh, vừa chuyển từ trường khác đến. Minh đứng trên bục giảng, hai tay nắm chặt quai cặp, mặt đỏ bừng. Cô giáo xếp Minh ngồi cạnh Na.\nGiờ ra chơi, Na rủ Minh ra sân chơi nhảy dây cùng các bạn. Lúc đầu Minh còn rụt rè, nhưng chỉ một lát sau bạn đã cười nói vui vẻ. Na thấy Minh thật dễ mến.\nTan học, Minh khoe với mẹ: “Con có bạn mới rồi mẹ ạ!”' },
    { id: 'l2-dong-ho', lop: 2, loai: 'Truyện', ten: 'Chiếc đồng hồ báo thức', van: 'Sinh nhật năm nay, bố tặng Bin một chiếc đồng hồ báo thức. Chiếc đồng hồ có hình chú gấu trúc với hai cái tai tròn xoe. Bin đặt chú gấu ngay trên bàn học, cạnh chồng sách.\nMỗi tối, Bin tự vặn chuông hẹn giờ. Sáng hôm sau, đúng sáu giờ, chú gấu reo lên: “Reng! Reng! Dậy thôi!”. Bin bật dậy, gấp chăn màn gọn gàng rồi tập thể dục.\nTừ ngày có đồng hồ, Bin không còn đi học muộn nữa. Mẹ khen Bin đã biết tự lo cho mình.' },
    { id: 'l2-con-ong', lop: 2, loai: 'Thông tin', ten: 'Con ong chăm chỉ', van: 'Ong là loài vật rất chăm chỉ. Mỗi đàn ong có một ong chúa, vài trăm ong đực và hàng nghìn ong thợ.\nOng thợ bay đi khắp nơi tìm hoa để hút mật. Khi tìm được vườn hoa, chúng bay về tổ và nhảy múa để báo cho cả đàn biết đường. Mật hoa được ong mang về, cất trong những ô nhỏ hình sáu cạnh.\nNhờ có ong thụ phấn, cây cối ra nhiều quả ngọt. Vì thế, chúng ta không nên phá tổ ong.' },
    { id: 'l3-but-chi', lop: 3, loai: 'Truyện', ten: 'Cây bút chì của Lan', van: 'Trong hộp bút của Lan có một cây bút chì đã ngắn chỉ còn bằng ngón tay út. Thân bút sờn nước sơn, đầu gỗ lỗ chỗ vết gọt. Mấy lần mẹ bảo Lan bỏ đi để dùng bút mới, nhưng Lan chỉ lắc đầu.\nCây bút ấy là quà của bà nội tặng hôm Lan vào lớp Một. Nó đã cùng Lan viết những nét chữ đầu tiên, vẽ bức tranh đầu tiên tặng mẹ. Mỗi lần cầm bút, Lan lại nhớ bàn tay ấm của bà nắm tay mình tập viết.\nLan lấy một chiếc nắp bút cũ, lồng vào đuôi bút chì cho dài thêm. Thế là cây bút nhỏ lại tiếp tục theo Lan đến lớp mỗi ngày.' },
    { id: 'l3-lang-chai', lop: 3, loai: 'Miêu tả', ten: 'Buổi sáng ở làng chài', van: 'Trời vừa hửng sáng, làng chài đã rộn ràng. Ngoài khơi, những con thuyền nối đuôi nhau trở về sau một đêm đánh cá. Cánh buồm nâu căng gió, in bóng trên mặt biển hồng rực ánh bình minh.\nTrên bãi cát, các bà, các chị đã chờ sẵn với những chiếc sọt tre. Thuyền vừa cập bến, cá được chuyển lên bờ: cá thu, cá nục, cá chim lấp lánh như dát bạc. Tiếng cười nói, tiếng gọi nhau vang cả một vùng. Lũ trẻ chạy dọc mép sóng nhặt vỏ ốc, vỏ sò.\nMùi gió biển mằn mặn quyện với mùi cá tươi làm nên hương vị riêng của làng chài quê em.' },
    { id: 'l3-la-xanh', lop: 3, loai: 'Thông tin', ten: 'Vì sao lá cây có màu xanh?', van: 'Em có bao giờ tự hỏi vì sao lá cây thường có màu xanh không? Đó là vì trong lá có rất nhiều chất diệp lục. Chất diệp lục có màu xanh lục. Nhờ nó, lá cây hứng ánh nắng mặt trời để tạo ra chất nuôi cây, giống như một nhà bếp tí hon. Trong lúc “nấu ăn”, lá cây còn nhả ra khí ô-xi giúp bầu không khí trong lành.\nĐến mùa thu, ở những nơi trời lạnh, chất diệp lục trong lá ít dần. Lúc ấy, sắc vàng, sắc cam vốn bị màu xanh che khuất mới hiện ra. Vì vậy, nhiều loài cây đổi màu lá trước khi rụng.' },
    { id: 'l4-tang-tren', lop: 4, loai: 'Truyện', ten: 'Người bạn ở tầng trên', van: 'Nhà Tùng ở tầng ba của một khu tập thể cũ. Dạo gần đây, cứ đến tối là trên trần nhà lại vang lên những tiếng lộc cộc. Tùng bực lắm vì không sao tập trung học bài được.\nMột hôm, Tùng quyết định lên tầng bốn để hỏi cho ra lẽ. Mở cửa là một cậu bé trạc tuổi Tùng, chân phải bó bột trắng toát, tay chống đôi nạng gỗ. Cậu bé tên Khang, bị ngã xe nên phải nghỉ học cả tháng. Mỗi tối, Khang tập đi quanh phòng để chóng được trở lại trường.\nNghe xong, Tùng thấy má mình nóng bừng. Cậu lí nhí xin lỗi rồi chạy về lấy vở, chép lại bài trên lớp cho bạn. Từ hôm ấy, tối nào Tùng cũng lên tầng bốn. Tiếng lộc cộc vẫn vang lên, nhưng giờ đây nó xen lẫn tiếng hai đứa trẻ cùng nhau đọc bài.' },
    { id: 'l4-mua-rao', lop: 4, loai: 'Miêu tả', ten: 'Cơn mưa rào mùa hạ', van: 'Buổi trưa hè oi ả, không một ngọn gió. Hàng cây bên đường đứng im phăng phắc, lá rũ xuống vì nắng. Bỗng từ phía chân trời, những đám mây đen ùn ùn kéo đến. Gió nổi lên, cuốn theo bụi và lá khô bay mù mịt. Một tia chớp rạch ngang bầu trời, rồi tiếng sấm ì ầm dội lại.\nNhững hạt mưa đầu tiên rơi lộp độp xuống mái tôn. Chỉ một lát sau, mưa đã trắng xoá cả đất trời. Nước chảy ồ ồ qua máng xối, sủi bọt trắng trên sân gạch. Cây cối hả hê vẫy lá đón mưa. Mấy chú vịt kéo nhau ra sân, vừa lạch bạch chạy vừa kêu cạc cạc.\nKhoảng nửa giờ sau, mưa ngớt dần rồi tạnh hẳn. Mặt trời ló ra, cầu vồng hiện lên rực rỡ phía cuối cánh đồng. Không khí mát mẻ, thơm mùi đất mới.' },
    { id: 'l4-giac-ngu', lop: 4, loai: 'Thông tin', ten: 'Giấc ngủ của em', van: 'Ngủ không chỉ là lúc cơ thể nghỉ ngơi. Trong khi em ngủ, bộ não vẫn làm việc: nó sắp xếp lại những điều em đã học trong ngày và cất vào trí nhớ. Cơ thể cũng tiết ra nhiều chất giúp xương dài thêm, cơ bắp khoẻ hơn. Vì vậy, trẻ ngủ đủ giấc thường nhớ bài tốt hơn và khoẻ mạnh hơn.\nCác bác sĩ khuyên học sinh tiểu học nên ngủ từ chín đến mười hai tiếng mỗi ngày. Muốn dễ ngủ, em nên đi ngủ và thức dậy đúng giờ, kể cả ngày nghỉ. Trước giờ ngủ khoảng một tiếng, em hãy tắt ti vi, cất điện thoại, máy tính bảng. Ánh sáng từ màn hình làm não tưởng rằng trời vẫn còn sáng nên khó ngủ hơn.\nMột cuốn truyện hay hoặc vài bản nhạc nhẹ sẽ đưa em vào giấc ngủ êm ái.' },
    { id: 'l5-xe-buyt', lop: 5, loai: 'Truyện', ten: 'Chuyến xe buýt số 12', van: 'Chiều thứ Sáu, chuyến xe buýt số 12 chật kín người. Quân may mắn tìm được một chỗ ngồi gần cửa sổ. Cậu vừa đặt cặp xuống thì xe dừng ở trạm kế tiếp. Một bà cụ tóc bạc trắng, tay xách chiếc làn nặng, chậm chạp bước lên. Bà đưa mắt nhìn quanh nhưng không còn ghế nào trống.\nQuân ngập ngừng. Cả tuần học thêm, đôi chân cậu mỏi nhừ, mà quãng đường về nhà còn những mười hai trạm. Xe chuyển bánh, bà cụ lảo đảo, bám vội vào thanh vịn. Hình ảnh ấy làm Quân chợt nhớ đến bà ngoại ở quê, cũng mái tóc bạc, cũng dáng đi chậm chạp như thế.\nCậu đứng bật dậy: “Bà ơi, bà ngồi đây ạ!”. Bà cụ ngồi xuống, nắm tay Quân, cười móm mém: “Bà cảm ơn cháu. Cháu ngoan quá!”. Suốt quãng đường còn lại, Quân đứng bên bà, nghe bà kể chuyện ngày xưa đi học phải lội bộ qua mấy quả đồi. Kì lạ thay, cậu không còn thấy mỏi chân nữa.' },
    { id: 'l5-hoang-hon', lop: 5, loai: 'Miêu tả', ten: 'Hoàng hôn trên cánh đồng', van: 'Mặt trời đỏ như một quả cầu lửa khổng lồ đang từ từ lặn xuống sau rặng tre cuối làng. Cả cánh đồng lúa chín nhuộm một màu vàng óng, lấp lánh như được ai rắc lên một lớp mật ong. Gió chiều thổi nhẹ, những bông lúa trĩu hạt cúi đầu thì thầm với nhau. Xa xa, đàn cò trắng chao nghiêng đôi cánh, lững thững bay về tổ.\nTrên con đường đất nhỏ, mấy bác nông dân vác cuốc trở về, bóng đổ dài trên mặt ruộng. Tiếng trẻ con gọi nhau í ới lùa trâu về chuồng hoà lẫn với tiếng sáo diều vi vu trên cao. Khói bếp từ những mái nhà bắt đầu bay lên, mang theo mùi rơm rạ và mùi cơm mới thơm nồng.\nBầu trời chuyển dần từ vàng cam sang tím biếc. Ngôi sao đầu tiên đã lấp ló phía chân trời. Em đứng lặng trên bờ đê, hít căng lồng ngực làn không khí trong lành, thấy lòng mình dịu lại. Quê hương em đẹp biết bao trong buổi chiều tà yên ả ấy.' },
    { id: 'l5-rac-nhua', lop: 5, loai: 'Thông tin', ten: 'Rác nhựa và đại dương', van: 'Mỗi năm, con người thải ra hàng trăm triệu tấn rác nhựa. Một phần trong số đó theo sông ngòi trôi ra biển. Khác với vỏ chuối hay lá cây, nhựa rất khó phân huỷ. Một chiếc túi ni lông bị vứt đi có thể tồn tại rất lâu trong thiên nhiên. Dưới tác động của sóng và nắng, nó chỉ vỡ dần thành những mảnh li ti gọi là vi nhựa.\nRùa biển thường nhầm túi ni lông trôi nổi với sứa, món ăn ưa thích của chúng. Nhiều loài chim biển nuốt phải nắp chai, mẩu nhựa rồi chết vì không tiêu hoá được. Vi nhựa còn đi vào cơ thể cá, tôm và có thể quay trở lại bữa ăn của chính chúng ta.\nTin vui là mỗi người đều có thể góp phần thay đổi điều đó. Em hãy mang theo bình nước cá nhân thay cho chai nhựa dùng một lần, dùng túi vải khi đi chợ, phân loại rác tại nhà và nhắc người thân cùng làm. Những việc nhỏ ấy, nếu hàng triệu người cùng làm, sẽ giúp biển xanh trở lại.' }
  ];

  goc.TIDO = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
