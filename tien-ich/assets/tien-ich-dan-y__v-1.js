/* =====================================================================
   TIỆN ÍCH – DÀN Ý BÀI VĂN: lõi các kiểu bài viết lớp 2–5, câu hỏi gợi ý từng phần, bảng tự soát, ghép dàn ý (25/12/2026)
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Kiểm bằng tools/tien-ich/kiem/kiem_dan_y.py.
   Công cụ chỉ đặt câu hỏi gợi ý và xếp các ý do học sinh tự ghi thành dàn ý; không viết câu văn thay học sinh.

   TIDY.KIEU[]            → { id, ten, ngan, lop[], muc, dang, meo, phan[], soat[] }
        muc: 1 (đoạn văn lớp 2–3), 2 (lớp 4), 3 (lớp 5);  dang: 'doan' | 'bai' | 'thu' | 'don' | 'khac'
        phan[i] = { ten, ta, hoi[] }   một phần của bài (Mở bài, Thân bài…), mô tả ngắn và các câu hỏi gợi ý
   TIDY.theoLop(lớp)      → các kiểu bài của lớp đó, theo thứ tự trong KIEU
   TIDY.tim(id)           → kiểu bài
   TIDY.chuanY(s)         → danh sách ý từ ô ghi chú: mỗi dòng một ý, bỏ gạch đầu dòng, số thứ tự, khoảng trắng thừa; tối đa 8 ý, mỗi ý 160 kí tự
   TIDY.ghep(kiểu, đề, y) → { de, phan: [{ ten, muc: [{ hoi, y[] }], soY }], soHoi, daTraLoi, soY, thieu[] }
        y: { '<phần>-<câu>': 'chữ học sinh ghi' }
   TIDY.vanBan(dàn ý)     → dàn ý dạng chữ thuần để chép: tên phần, gạch đầu dòng từng ý
   ===================================================================== */
(function (goc) {
  'use strict';
  var Y = {};
  Y.TOI_DA_Y = 8; Y.DAI_Y = 160; Y.DAI_DE = 200;
  Y.DANG = { doan: 'Đoạn văn', bai: 'Bài văn', thu: 'Thư', don: 'Đơn', khac: 'Văn bản khác' };
  Y.MUC = [{ id: 1, ten: 'Mức 1', lop: 'Lớp 2–3', phu: 'Viết đoạn văn' }, { id: 2, ten: 'Mức 2', lop: 'Lớp 4', phu: 'Bài văn, thư, đơn' }, { id: 3, ten: 'Mức 3', lop: 'Lớp 5', phu: 'Tả người, tả cảnh, nêu ý kiến' }];

  var SOAT_DOAN = ['Đoạn văn có câu mở đầu nêu rõ em viết về điều gì.', 'Các câu trong đoạn cùng nói về một ý, câu sau nối tiếp câu trước.', 'Đầu câu viết hoa, cuối câu có dấu câu.', 'Em đã đọc lại và sửa lỗi chính tả.'];
  var SOAT_BAI = ['Bài có đủ ba phần: mở bài, thân bài, kết bài.', 'Mỗi ý lớn của thân bài viết thành một đoạn.', 'Em dùng từ ngữ gợi tả, hình ảnh so sánh hoặc nhân hoá ở chỗ phù hợp.', 'Đầu câu viết hoa, cuối câu có dấu câu; tên riêng viết hoa đúng.', 'Em đã đọc lại, sửa lỗi chính tả và lỗi dùng từ.'];

  Y.KIEU = [
    /* ---------------- Mức 1: đoạn văn lớp 2–3 ---------------- */
    { id: 'doan-ke', ten: 'Đoạn văn kể lại một việc, một hoạt động', ngan: 'Kể lại một việc', lop: [2, 3], muc: 1, dang: 'doan',
      meo: 'Kể theo thứ tự trước sau. Dùng các từ nối: đầu tiên, tiếp theo, sau đó, cuối cùng.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu việc em sẽ kể', hoi: ['Em kể về việc gì, hoạt động gì?', 'Việc đó diễn ra khi nào, ở đâu?', 'Em làm cùng ai?'] },
        { ten: 'Thân đoạn', ta: 'Kể lần lượt các việc theo thứ tự', hoi: ['Đầu tiên em (hoặc mọi người) làm gì?', 'Tiếp theo có những việc gì?', 'Việc nào làm em nhớ nhất? Vì sao?', 'Cuối cùng mọi việc kết thúc thế nào?'] },
        { ten: 'Kết đoạn', ta: 'Nêu cảm nghĩ của em', hoi: ['Em cảm thấy thế nào sau khi làm việc đó?', 'Em mong muốn hoặc tự hứa điều gì?'] }],
      soat: SOAT_DOAN.concat(['Các việc được kể theo đúng thứ tự trước sau.']) },
    { id: 'doan-ta-do-vat', ten: 'Đoạn văn tả một đồ vật', ngan: 'Tả đồ vật', lop: [2, 3], muc: 1, dang: 'doan',
      meo: 'Quan sát đồ vật thật kĩ trước khi viết: nhìn, sờ, nghe. Tả từ bao quát đến từng bộ phận.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu đồ vật', hoi: ['Em tả đồ vật gì?', 'Ai mua hoặc tặng cho em? Em có nó từ khi nào?'] },
        { ten: 'Thân đoạn', ta: 'Tả đặc điểm và ích lợi của đồ vật', hoi: ['Đồ vật có hình dáng, kích thước thế nào?', 'Nó có màu gì, làm bằng chất liệu gì?', 'Đồ vật có những bộ phận nào? Bộ phận nào nổi bật nhất?', 'Đồ vật dùng để làm gì? Nó giúp em thế nào?'] },
        { ten: 'Kết đoạn', ta: 'Nêu tình cảm với đồ vật', hoi: ['Em thích đồ vật ấy ở điểm nào?', 'Em giữ gìn nó ra sao?'] }],
      soat: SOAT_DOAN.concat(['Em tả cả hình dáng, màu sắc lẫn ích lợi của đồ vật.']) },
    { id: 'doan-gioi-thieu', ten: 'Đoạn văn giới thiệu đồ vật hoặc bản thân', ngan: 'Giới thiệu', lop: [2, 3], muc: 1, dang: 'doan',
      meo: 'Giới thiệu là giúp người đọc biết những điều chính xác: tên gọi, đặc điểm, điều đặc biệt.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Nêu tên người hoặc vật được giới thiệu', hoi: ['Em giới thiệu về ai hoặc đồ vật gì?', 'Tên gọi đầy đủ là gì?'] },
        { ten: 'Thân đoạn', ta: 'Nêu các thông tin chính', hoi: ['Nếu giới thiệu bản thân: em mấy tuổi, học lớp nào, trường nào?', 'Nếu giới thiệu bản thân: em thích gì, giỏi việc gì?', 'Nếu giới thiệu đồ vật: nó có đặc điểm gì dễ nhận ra?', 'Nếu giới thiệu đồ vật: nó được dùng vào việc gì, dùng như thế nào?'] },
        { ten: 'Kết đoạn', ta: 'Nêu mong muốn hoặc nhận xét', hoi: ['Em mong muốn điều gì (kết bạn, giữ gìn đồ vật…)?'] }],
      soat: SOAT_DOAN.concat(['Thông tin em nêu đúng với thực tế.']) },
    { id: 'doan-tinh-cam', ten: 'Đoạn văn nêu tình cảm, cảm xúc', ngan: 'Nêu tình cảm, cảm xúc', lop: [2, 3, 4], muc: 1, dang: 'doan',
      meo: 'Tình cảm thật nhất khi em kể được một việc cụ thể làm em xúc động.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu người hoặc cảnh vật em muốn nói tới', hoi: ['Em viết về ai (người thân, bạn bè, nhân vật trong truyện), hoặc về cảnh vật nào?', 'Người ấy (cảnh ấy) gắn bó với em thế nào?'] },
        { ten: 'Thân đoạn', ta: 'Nêu điều làm em yêu quý và cảm xúc của em', hoi: ['Người ấy có điểm gì đáng yêu, đáng quý? Cảnh ấy có gì đẹp?', 'Em nhớ nhất việc làm, kỉ niệm hay hình ảnh nào?', 'Khi ấy em cảm thấy thế nào (vui, thương, biết ơn, tự hào…)?'] },
        { ten: 'Kết đoạn', ta: 'Khẳng định tình cảm của em', hoi: ['Tình cảm của em với người ấy, cảnh ấy thế nào?', 'Em muốn nói điều gì với người ấy, hoặc làm gì cho cảnh vật ấy?'] }],
      soat: SOAT_DOAN.concat(['Em có dùng từ ngữ nói lên cảm xúc như yêu, quý, nhớ, biết ơn.']) },
    { id: 'doan-nhan-vat', ten: 'Đoạn văn nêu lí do thích hoặc không thích một nhân vật', ngan: 'Thích hay không thích nhân vật', lop: [3], muc: 1, dang: 'doan',
      meo: 'Lí do phải dựa vào việc làm, lời nói của nhân vật trong câu chuyện.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu nhân vật và câu chuyện', hoi: ['Nhân vật tên gì, trong câu chuyện nào?', 'Em thích hay không thích nhân vật ấy?'] },
        { ten: 'Thân đoạn', ta: 'Nêu lí do, có dẫn chứng từ câu chuyện', hoi: ['Nhân vật có đặc điểm gì (ngoại hình, tính cách)?', 'Việc làm hoặc lời nói nào của nhân vật khiến em thích (không thích)?', 'Vì sao việc làm, lời nói ấy gây ấn tượng với em?'] },
        { ten: 'Kết đoạn', ta: 'Nêu suy nghĩ của em', hoi: ['Em học được điều gì từ nhân vật ấy?', 'Em muốn nói gì với nhân vật, hoặc với các bạn chưa đọc truyện?'] }],
      soat: SOAT_DOAN.concat(['Em nêu được ít nhất một việc làm hoặc lời nói của nhân vật để làm lí do.']) },

    /* ---------------- Mức 2: lớp 4 ---------------- */
    { id: 'bai-thuat-viec', ten: 'Bài văn thuật lại một sự việc', ngan: 'Thuật lại một sự việc', lop: [4], muc: 2, dang: 'bai',
      meo: 'Thuật lại đúng trình tự thời gian. Sau mỗi hoạt động có thể nêu ngắn gọn kết quả hoặc cảm xúc.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu sự việc', hoi: ['Em thuật lại sự việc gì?', 'Sự việc diễn ra khi nào, ở đâu?', 'Những ai tham gia?'] },
        { ten: 'Thân bài', ta: 'Thuật lại các hoạt động theo trình tự', hoi: ['Hoạt động mở đầu là gì? Diễn ra thế nào?', 'Các hoạt động tiếp theo lần lượt là gì? Kết quả ra sao?', 'Hoạt động nào đáng nhớ nhất? Có chi tiết, lời nói nào em còn nhớ?', 'Sự việc kết thúc bằng hoạt động gì?'] },
        { ten: 'Kết bài', ta: 'Nêu suy nghĩ, cảm xúc', hoi: ['Em có suy nghĩ, cảm xúc gì về sự việc?', 'Sự việc ấy có ý nghĩa gì với em và mọi người?'] }],
      soat: SOAT_BAI.concat(['Các hoạt động được thuật theo đúng trình tự diễn ra.']) },
    { id: 'bai-ke-chuyen', ten: 'Bài văn kể lại một câu chuyện', ngan: 'Kể lại một câu chuyện', lop: [4], muc: 2, dang: 'bai',
      meo: 'Kể bằng lời của em, giữ đúng các sự việc chính. Có thể thêm lời kể, lời tả cho câu chuyện sinh động.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu câu chuyện', hoi: ['Em kể lại câu chuyện nào? Em đọc hoặc nghe ở đâu?', 'Câu chuyện có những nhân vật nào?', 'Em mở bài trực tiếp hay gián tiếp?'] },
        { ten: 'Thân bài', ta: 'Kể các sự việc theo trình tự', hoi: ['Câu chuyện mở đầu bằng sự việc gì?', 'Các sự việc tiếp theo diễn ra thế nào?', 'Sự việc nào gay cấn, hấp dẫn nhất? Nhân vật đã nói gì, làm gì?', 'Câu chuyện kết thúc ra sao?'] },
        { ten: 'Kết bài', ta: 'Nêu suy nghĩ về câu chuyện', hoi: ['Em có suy nghĩ, cảm xúc gì về câu chuyện hoặc nhân vật?', 'Câu chuyện giúp em hiểu ra điều gì?'] }],
      soat: SOAT_BAI.concat(['Em kể đủ các sự việc chính, đúng trình tự của câu chuyện.']) },
    { id: 'bai-ta-con-vat', ten: 'Bài văn miêu tả con vật', ngan: 'Tả con vật', lop: [4], muc: 2, dang: 'bai',
      meo: 'Quan sát con vật lúc nó ăn, ngủ, chơi đùa. Dùng so sánh, nhân hoá để con vật hiện lên sống động.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu con vật', hoi: ['Em tả con vật nào? Của nhà ai, em thấy ở đâu?', 'Em mở bài trực tiếp hay gián tiếp?'] },
        { ten: 'Thân bài', ta: 'Tả ngoại hình rồi tả hoạt động, thói quen', hoi: ['Nhìn bao quát, con vật to hay nhỏ, lông (da) màu gì?', 'Đầu, mắt, tai, mõm (mỏ) của nó có gì đặc biệt?', 'Thân, chân, đuôi (cánh) của nó thế nào?', 'Con vật thường làm gì: ăn, ngủ, chơi, kiếm mồi ra sao?', 'Nó có thói quen hay hành động nào làm em thấy thú vị?'] },
        { ten: 'Kết bài', ta: 'Nêu tình cảm với con vật', hoi: ['Em có tình cảm gì với con vật?', 'Em chăm sóc, bảo vệ nó như thế nào?'] }],
      soat: SOAT_BAI.concat(['Em tả cả đặc điểm ngoại hình lẫn hoạt động, thói quen của con vật.']) },
    { id: 'bai-ta-cay-coi', ten: 'Bài văn miêu tả cây cối', ngan: 'Tả cây cối', lop: [4], muc: 2, dang: 'bai',
      meo: 'Chọn một trong hai cách: tả lần lượt từng bộ phận của cây, hoặc tả cây theo từng thời kì phát triển.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu cây', hoi: ['Em tả cây gì? Cây được trồng ở đâu, ai trồng?', 'Em mở bài trực tiếp hay gián tiếp?'] },
        { ten: 'Thân bài', ta: 'Tả bao quát rồi tả chi tiết', hoi: ['Nhìn từ xa, cây có hình dáng thế nào, cao chừng nào?', 'Gốc, thân, cành của cây ra sao?', 'Lá, hoa, quả có màu sắc, hình dáng, hương vị gì?', 'Cây thay đổi thế nào theo mùa hoặc theo từng thời kì?', 'Cây có ích lợi gì? Có chim chóc, ong bướm hay kỉ niệm nào gắn với cây?'] },
        { ten: 'Kết bài', ta: 'Nêu tình cảm với cây', hoi: ['Em có tình cảm, suy nghĩ gì về cây?', 'Em làm gì để chăm sóc, bảo vệ cây?'] }],
      soat: SOAT_BAI.concat(['Em tả theo một trình tự rõ ràng: từng bộ phận hoặc từng thời kì phát triển của cây.']) },
    { id: 'doan-tuong-tuong', ten: 'Đoạn văn tưởng tượng', ngan: 'Đoạn văn tưởng tượng', lop: [4], muc: 2, dang: 'doan',
      meo: 'Tưởng tượng dựa trên câu chuyện đã học: viết thêm chi tiết, đổi kết thúc hoặc đóng vai một nhân vật.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu điều em tưởng tượng', hoi: ['Em dựa vào câu chuyện, bài đọc nào?', 'Em chọn cách nào: thêm chi tiết, đổi kết thúc hay đóng vai nhân vật?'] },
        { ten: 'Thân đoạn', ta: 'Kể điều em tưởng tượng', hoi: ['Chuyện gì xảy ra trong tưởng tượng của em?', 'Nhân vật nói gì, làm gì, nghĩ gì?', 'Có chi tiết nào bất ngờ, thú vị?'] },
        { ten: 'Kết đoạn', ta: 'Kết thúc điều em tưởng tượng', hoi: ['Sự việc kết thúc thế nào?', 'Em muốn gửi gắm điều gì qua đoạn văn?'] }],
      soat: SOAT_DOAN.concat(['Điều em tưởng tượng vẫn phù hợp với nhân vật và câu chuyện gốc.']) },
    { id: 'doan-y-kien', ten: 'Đoạn văn nêu ý kiến về một câu chuyện, nhân vật', ngan: 'Nêu ý kiến', lop: [4], muc: 2, dang: 'doan',
      meo: 'Ý kiến cần có lí do. Mỗi lí do nên kèm một dẫn chứng từ câu chuyện.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Nêu ý kiến của em', hoi: ['Em nêu ý kiến về câu chuyện, nhân vật hay sự việc nào?', 'Ý kiến của em là gì: thích hay không thích, đồng ý hay không đồng ý?'] },
        { ten: 'Thân đoạn', ta: 'Nêu các lí do và dẫn chứng', hoi: ['Lí do thứ nhất là gì? Chi tiết nào trong truyện cho thấy điều đó?', 'Lí do thứ hai là gì? Có dẫn chứng nào?', 'Còn lí do nào khác không?'] },
        { ten: 'Kết đoạn', ta: 'Khẳng định lại ý kiến', hoi: ['Em khẳng định lại ý kiến của mình thế nào?', 'Em rút ra bài học hoặc mong muốn gì?'] }],
      soat: SOAT_DOAN.concat(['Em nêu rõ ý kiến và có ít nhất hai lí do kèm dẫn chứng.']) },
    { id: 'thu', ten: 'Viết thư', ngan: 'Viết thư', lop: [3, 4], muc: 2, dang: 'thu',
      meo: 'Xưng hô phù hợp với người nhận thư. Lời thư chân thành, tự nhiên như đang trò chuyện.',
      phan: [
        { ten: 'Phần đầu thư', ta: 'Địa điểm, thời gian và lời chào', hoi: ['Em viết thư ở đâu, ngày tháng năm nào?', 'Em viết cho ai? Em gọi người ấy là gì, xưng là gì?'] },
        { ten: 'Phần chính', ta: 'Lí do viết thư, hỏi thăm và kể chuyện', hoi: ['Vì sao em viết thư (thăm hỏi, chúc mừng, cảm ơn, chia sẻ…)?', 'Em muốn hỏi thăm người nhận những gì (sức khoẻ, công việc, học tập)?', 'Em kể những chuyện gì về mình, gia đình, trường lớp?'] },
        { ten: 'Phần cuối thư', ta: 'Lời chúc, lời hứa và kí tên', hoi: ['Em chúc hoặc hứa với người nhận điều gì?', 'Em kí tên thế nào?'] }],
      soat: ['Thư có đủ phần đầu, phần chính, phần cuối.', 'Đầu thư ghi địa điểm, ngày tháng năm và lời chào.', 'Cách xưng hô phù hợp với người nhận.', 'Cuối thư có lời chúc hoặc lời hứa, chữ kí và tên người viết.', 'Em đã đọc lại, sửa lỗi chính tả.'] },
    { id: 'don', ten: 'Viết đơn', ngan: 'Viết đơn', lop: [4], muc: 2, dang: 'don',
      meo: 'Đơn viết ngắn gọn, đúng thể thức, lời lẽ lịch sự. Nêu rõ em xin điều gì và vì sao.',
      phan: [
        { ten: 'Phần đầu đơn', ta: 'Quốc hiệu, tiêu ngữ, tên đơn và nơi nhận', hoi: ['Em viết đơn ở đâu, ngày tháng năm nào?', 'Tên đơn là gì (Đơn xin…)?', 'Em gửi đơn cho ai, cơ quan nào (Kính gửi…)?'] },
        { ten: 'Nội dung đơn', ta: 'Giới thiệu bản thân, lí do và nguyện vọng', hoi: ['Em tên gì, học lớp nào, trường nào (hoặc ở đâu)?', 'Em viết đơn để xin, đề nghị điều gì?', 'Lí do của em là gì?', 'Em hứa sẽ làm gì nếu được chấp nhận?'] },
        { ten: 'Phần cuối đơn', ta: 'Lời cảm ơn và chữ kí', hoi: ['Em viết lời cảm ơn thế nào?', 'Ai kí tên ở cuối đơn (người viết đơn, ý kiến của bố mẹ nếu cần)?'] }],
      soat: ['Đầu đơn có Quốc hiệu, tiêu ngữ, địa điểm và ngày tháng năm.', 'Tên đơn viết giữa dòng; có dòng Kính gửi ghi rõ nơi nhận.', 'Nội dung nêu rõ em là ai, xin điều gì, vì sao.', 'Cuối đơn có lời hứa, lời cảm ơn, chữ kí và họ tên.', 'Lời lẽ lịch sự, không viết tắt, không sai chính tả.'] },
    { id: 'huong-dan', ten: 'Hướng dẫn thực hiện một công việc', ngan: 'Hướng dẫn làm một việc', lop: [3, 4], muc: 2, dang: 'khac',
      meo: 'Mỗi bước viết một ý ngắn, bắt đầu bằng từ chỉ việc làm: cắt, gấp, dán, trộn, bật…',
      phan: [
        { ten: 'Tên công việc', ta: 'Nêu việc cần hướng dẫn', hoi: ['Em hướng dẫn làm việc gì, hoặc dùng đồ vật gì?', 'Làm xong sẽ được sản phẩm hay kết quả gì?'] },
        { ten: 'Chuẩn bị', ta: 'Vật liệu, dụng cụ cần có', hoi: ['Cần những vật liệu, dụng cụ nào? Mỗi thứ bao nhiêu?'] },
        { ten: 'Các bước thực hiện', ta: 'Nêu lần lượt từng bước', hoi: ['Bước 1 làm gì?', 'Bước 2 làm gì?', 'Bước 3 làm gì? Còn bước nào nữa không?'] },
        { ten: 'Lưu ý', ta: 'Điều cần chú ý để làm đúng và an toàn', hoi: ['Cần chú ý điều gì để làm đúng, đẹp và an toàn?'] }],
      soat: ['Có tên công việc và phần chuẩn bị.', 'Các bước được đánh số, viết theo đúng thứ tự thực hiện.', 'Mỗi bước ngắn gọn, bắt đầu bằng từ chỉ việc làm.', 'Người chưa biết làm đọc xong có thể làm theo được.', 'Em đã đọc lại, sửa lỗi chính tả.'] },

    /* ---------------- Mức 3: lớp 5 ---------------- */
    { id: 'bai-ke-sang-tao', ten: 'Bài văn kể chuyện sáng tạo', ngan: 'Kể chuyện sáng tạo', lop: [5], muc: 3, dang: 'bai',
      meo: 'Sáng tạo nhưng không làm sai cốt truyện: thêm lời tả, lời thoại, đổi cách kết thúc hoặc kể bằng lời một nhân vật.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu câu chuyện và cách kể', hoi: ['Em kể lại câu chuyện nào?', 'Em sáng tạo theo cách nào: thêm chi tiết, đổi kết thúc hay đóng vai nhân vật?', 'Nếu đóng vai, em là nhân vật nào, xưng là gì?'] },
        { ten: 'Thân bài', ta: 'Kể các sự việc, có chi tiết sáng tạo', hoi: ['Các sự việc chính lần lượt là gì?', 'Em thêm lời tả cảnh, tả nhân vật ở chỗ nào?', 'Em thêm lời thoại, suy nghĩ của nhân vật ở chỗ nào?', 'Chi tiết sáng tạo nào làm câu chuyện hấp dẫn hơn?'] },
        { ten: 'Kết bài', ta: 'Kết thúc câu chuyện', hoi: ['Câu chuyện kết thúc thế nào (giữ nguyên hay kết thúc mới)?', 'Em nêu suy nghĩ, cảm xúc gì về câu chuyện?'] }],
      soat: SOAT_BAI.concat(['Chi tiết sáng tạo hợp lí, không làm thay đổi ý nghĩa chính của câu chuyện.']) },
    { id: 'bai-ta-nguoi', ten: 'Bài văn tả người', ngan: 'Tả người', lop: [5], muc: 3, dang: 'bai',
      meo: 'Chọn những nét riêng của người được tả, đừng liệt kê mọi thứ. Tả ngoại hình gắn với tính tình, việc làm.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu người được tả', hoi: ['Em tả ai? Người ấy có quan hệ thế nào với em?', 'Em mở bài trực tiếp hay gián tiếp?'] },
        { ten: 'Thân bài', ta: 'Tả ngoại hình, hoạt động và tính tình', hoi: ['Người ấy khoảng bao nhiêu tuổi, tầm vóc, dáng người thế nào?', 'Khuôn mặt, mái tóc, đôi mắt, nụ cười có nét gì riêng?', 'Người ấy thường ăn mặc ra sao, giọng nói thế nào?', 'Người ấy thường làm những việc gì? Khi làm việc trông ra sao?', 'Tính tình người ấy thế nào? Việc làm nào cho thấy điều đó?'] },
        { ten: 'Kết bài', ta: 'Nêu tình cảm, suy nghĩ', hoi: ['Em có tình cảm gì với người ấy?', 'Em mong muốn hoặc sẽ làm gì cho người ấy?'] }],
      soat: SOAT_BAI.concat(['Em tả được nét riêng về ngoại hình, hoạt động và tính tình của người ấy.']) },
    { id: 'bai-ta-phong-canh', ten: 'Bài văn tả phong cảnh', ngan: 'Tả phong cảnh', lop: [5], muc: 3, dang: 'bai',
      meo: 'Chọn một trình tự: từ xa đến gần, từ cao xuống thấp, từng phần của cảnh, hoặc theo thời gian trong ngày.',
      phan: [
        { ten: 'Mở bài', ta: 'Giới thiệu phong cảnh', hoi: ['Em tả cảnh gì, ở đâu?', 'Em ngắm cảnh vào lúc nào, nhân dịp gì?', 'Em mở bài trực tiếp hay gián tiếp?'] },
        { ten: 'Thân bài', ta: 'Tả bao quát rồi tả từng phần của cảnh', hoi: ['Nhìn bao quát, cảnh hiện ra thế nào (rộng, hẹp, màu sắc chủ đạo)?', 'Em tả theo trình tự nào: không gian hay thời gian?', 'Phần cảnh thứ nhất có gì nổi bật (hình dáng, màu sắc, âm thanh, mùi hương)?', 'Phần cảnh tiếp theo có gì đặc sắc?', 'Con người, con vật trong cảnh đang làm gì?'] },
        { ten: 'Kết bài', ta: 'Nêu cảm xúc, suy nghĩ', hoi: ['Cảnh ấy để lại cho em cảm xúc gì?', 'Em mong muốn điều gì cho cảnh đẹp ấy?'] }],
      soat: SOAT_BAI.concat(['Em tả theo một trình tự rõ ràng và dùng nhiều giác quan: nhìn, nghe, ngửi.']) },
    { id: 'doan-tan-thanh', ten: 'Đoạn văn nêu ý kiến tán thành hoặc phản đối', ngan: 'Tán thành hay phản đối', lop: [5], muc: 3, dang: 'doan',
      meo: 'Nói rõ em tán thành hay phản đối ngay từ câu đầu. Lí do cần kèm dẫn chứng mọi người có thể kiểm tra.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Nêu sự việc, hiện tượng và ý kiến của em', hoi: ['Sự việc, hiện tượng em bàn tới là gì?', 'Em tán thành hay phản đối?'] },
        { ten: 'Thân đoạn', ta: 'Trình bày lí do và dẫn chứng', hoi: ['Lí do thứ nhất là gì? Dẫn chứng nào cho thấy điều đó?', 'Lí do thứ hai là gì? Dẫn chứng nào cho thấy điều đó?', 'Nếu làm ngược lại thì có lợi hay có hại gì?'] },
        { ten: 'Kết đoạn', ta: 'Khẳng định lại ý kiến', hoi: ['Em khẳng định lại ý kiến thế nào?', 'Em đề nghị mọi người nên làm gì?'] }],
      soat: SOAT_DOAN.concat(['Ý kiến tán thành hay phản đối được nêu rõ ràng.', 'Có ít nhất hai lí do, mỗi lí do kèm dẫn chứng.']) },
    { id: 'doan-cam-xuc', ten: 'Đoạn văn thể hiện tình cảm, cảm xúc', ngan: 'Thể hiện tình cảm, cảm xúc', lop: [5], muc: 3, dang: 'doan',
      meo: 'Viết về một sự việc, một bài thơ hoặc một câu chuyện. Nêu rõ chi tiết nào làm em xúc động và vì sao.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu và nêu ấn tượng chung', hoi: ['Em viết về sự việc, bài thơ hay câu chuyện nào? Của tác giả nào (nếu có)?', 'Ấn tượng chung của em là gì?'] },
        { ten: 'Thân đoạn', ta: 'Nêu điều em yêu thích và cảm xúc của em', hoi: ['Chi tiết, hình ảnh, nhân vật nào em thích nhất?', 'Từ ngữ, câu thơ, lời văn nào hay? Hay ở chỗ nào?', 'Em có cảm xúc gì (xúc động, khâm phục, vui, thương…)? Vì sao?'] },
        { ten: 'Kết đoạn', ta: 'Khẳng định tình cảm, nêu ý nghĩa', hoi: ['Sự việc, bài thơ, câu chuyện ấy có ý nghĩa gì với em?', 'Em muốn chia sẻ điều gì với mọi người?'] }],
      soat: SOAT_DOAN.concat(['Em nêu được chi tiết cụ thể làm em xúc động và giải thích vì sao.']) },
    { id: 'doan-gioi-thieu-nv', ten: 'Đoạn văn giới thiệu nhân vật trong sách, phim hoạt hình', ngan: 'Giới thiệu nhân vật', lop: [5], muc: 3, dang: 'doan',
      meo: 'Giới thiệu để người chưa đọc, chưa xem cũng hình dung được nhân vật và muốn tìm đọc, tìm xem.',
      phan: [
        { ten: 'Mở đoạn', ta: 'Giới thiệu nhân vật', hoi: ['Nhân vật tên gì? Trong cuốn sách, bộ phim nào?', 'Tác giả hoặc nước sản xuất là ai, ở đâu (nếu biết)?'] },
        { ten: 'Thân đoạn', ta: 'Nêu đặc điểm nổi bật của nhân vật', hoi: ['Ngoại hình nhân vật có gì dễ nhớ?', 'Tính cách nhân vật thế nào?', 'Hành động, lời nói nào cho thấy tính cách ấy?', 'Nhân vật có tài năng hoặc điều gì đặc biệt?'] },
        { ten: 'Kết đoạn', ta: 'Nêu nhận xét, cảm nghĩ', hoi: ['Em nhận xét gì về nhân vật?', 'Vì sao mọi người nên đọc cuốn sách, xem bộ phim ấy?'] }],
      soat: SOAT_DOAN.concat(['Em nêu rõ tên nhân vật và tên cuốn sách, bộ phim.', 'Mỗi đặc điểm tính cách đều có hành động, lời nói minh hoạ.']) },
    { id: 'bao-cao', ten: 'Báo cáo công việc, báo cáo thảo luận nhóm', ngan: 'Viết báo cáo', lop: [4, 5], muc: 3, dang: 'khac',
      meo: 'Báo cáo viết ngắn gọn, chính xác, có số liệu. Kết quả có thể trình bày thành bảng.',
      phan: [
        { ten: 'Phần đầu', ta: 'Tên tổ chức, thời gian, tên báo cáo và người nhận', hoi: ['Báo cáo của tổ, nhóm, lớp nào? Viết ở đâu, ngày nào?', 'Tên báo cáo là gì?', 'Báo cáo gửi cho ai (Kính gửi…)?'] },
        { ten: 'Phần chính', ta: 'Nội dung công việc hoặc cuộc thảo luận và kết quả', hoi: ['Công việc (hoặc chủ đề thảo luận) là gì? Thời gian, địa điểm, người tham gia?', 'Đã làm những việc gì, hoặc có những ý kiến nào?', 'Kết quả ra sao? Có số liệu nào cần ghi?', 'Điều gì làm tốt, điều gì cần rút kinh nghiệm?'] },
        { ten: 'Phần cuối', ta: 'Đề xuất và chữ kí', hoi: ['Tổ, nhóm có đề xuất gì?', 'Ai là người viết báo cáo và kí tên?'] }],
      soat: ['Phần đầu có tên tổ chức, địa điểm, thời gian, tên báo cáo và người nhận.', 'Phần chính nêu rõ việc đã làm (hoặc các ý kiến) và kết quả.', 'Số liệu, tên người, thời gian ghi chính xác.', 'Cuối báo cáo có chữ kí và họ tên người viết.', 'Câu văn ngắn gọn, không sai chính tả.'] },
    { id: 'chuong-trinh', ten: 'Chương trình hoạt động', ngan: 'Chương trình hoạt động', lop: [5], muc: 3, dang: 'khac',
      meo: 'Chương trình càng cụ thể càng dễ làm: việc gì, ai làm, lúc nào, cần chuẩn bị gì.',
      phan: [
        { ten: 'Tên chương trình và mục đích', ta: 'Hoạt động gì, để làm gì', hoi: ['Hoạt động tên là gì?', 'Tổ chức hoạt động nhằm mục đích gì?'] },
        { ten: 'Thời gian, địa điểm', ta: 'Khi nào, ở đâu, ai tham gia', hoi: ['Hoạt động diễn ra vào ngày, giờ nào? Ở đâu?', 'Những ai tham gia?'] },
        { ten: 'Chuẩn bị', ta: 'Phân công và đồ dùng cần có', hoi: ['Cần chuẩn bị những gì?', 'Ai phụ trách việc nào?'] },
        { ten: 'Kế hoạch thực hiện', ta: 'Các việc theo thứ tự thời gian', hoi: ['Việc đầu tiên là gì, lúc mấy giờ, ai làm?', 'Các việc tiếp theo là gì, lúc mấy giờ, ai làm?', 'Hoạt động kết thúc bằng việc gì?'] }],
      soat: ['Có đủ bốn mục: mục đích; thời gian, địa điểm; chuẩn bị; kế hoạch thực hiện.', 'Mỗi việc ghi rõ thời gian và người phụ trách.', 'Các việc xếp theo đúng thứ tự thời gian.', 'Chương trình làm được trong thực tế.', 'Em đã đọc lại, sửa lỗi chính tả.'] }
  ];

  Y.tim = function (id) { for (var i = 0; i < Y.KIEU.length; i++) if (Y.KIEU[i].id === id) return Y.KIEU[i]; return null; };
  Y.theoLop = function (lop) { return Y.KIEU.filter(function (k) { return k.lop.indexOf(+lop) >= 0; }); };

  Y.chuanY = function (s) {
    var ra = [];
    String(s == null ? '' : s).normalize('NFC').split(/\r\n?|\n/).forEach(function (d) {
      d = d.replace(/[\t\u00a0\s]+/g, ' ').trim().replace(/^(?:[-–—•*+·]+|\d{1,2}[.)]|[a-zA-Z][.)])\s*/, '').trim();
      if (d && ra.length < Y.TOI_DA_Y) ra.push(d.slice(0, Y.DAI_Y).trim());
    });
    return ra;
  };
  Y.ghep = function (kieu, de, y) {
    var k = typeof kieu === 'string' ? Y.tim(kieu) : kieu, ra = { de: String(de == null ? '' : de).normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, Y.DAI_DE).trim(), phan: [], soHoi: 0, daTraLoi: 0, soY: 0, thieu: [] };
    if (!k) return ra;
    y = y || {};
    k.phan.forEach(function (p, i) {
      var muc = [], so = 0;
      p.hoi.forEach(function (h, j) { var ds = Y.chuanY(y[i + '-' + j]); muc.push({ hoi: h, y: ds }); ra.soHoi++; if (ds.length) ra.daTraLoi++; so += ds.length; });
      ra.phan.push({ ten: p.ten, ta: p.ta, muc: muc, soY: so }); ra.soY += so; if (!so) ra.thieu.push(p.ten);
    });
    return ra;
  };
  Y.vanBan = function (dy, tenKieu) {
    var dong = [];
    if (tenKieu) dong.push('DÀN Ý: ' + tenKieu.toUpperCase());
    if (dy.de) dong.push('Đề bài: ' + dy.de);
    dy.phan.forEach(function (p) {
      dong.push(''); dong.push(p.ten + ' (' + p.ta.charAt(0).toLowerCase() + p.ta.slice(1) + ')');
      var co = false;
      p.muc.forEach(function (m) { m.y.forEach(function (x) { dong.push('- ' + x); co = true; }); });
      if (!co) dong.push('- …');
    });
    return dong.join('\n');
  };

  goc.TIDY = Y;
  if (typeof module !== 'undefined' && module.exports) module.exports = Y;
})(typeof window !== 'undefined' ? window : globalThis);
