/* =====================================================================
   IQ CERTIFICATE RENDERER (CLASSIC ACADEMIC 1414x1000 EXECUTIVE EDITION)
   - Live vector <svg viewBox="0 0 1414 1000"> with Navy #1B365D & Gold #C5A059
   - Guilloche border, corner rosettes, subtle watermark, Gold Foil Seal, QR
   - High-Res 2828x2000 PNG export via Canvas + document.fonts.ready (perfect
     Vietnamese diacritics, zero external html2canvas, zero CORS taint)
   - Strictly bilingual English – Vietnamese across all fields
   ===================================================================== */
(function (root) {
  'use strict';

  var QR = (typeof require !== 'undefined') ? require('./iq-qr.js') : root.IQQr;

  var W = 1414;
  var H = 1000;
  var NAVY = '#1B365D';
  var NAVY_DARK = '#102442';
  var GOLD = '#C5A059';
  var GOLD_DARK = '#9B742C';
  var GOLD_LIGHT = '#E6CE91';

  var EN_CAT = {
    spatial: 'Spatial & Visual',
    logical: 'Logical Reasoning',
    numerical: 'Numerical Sequences',
    verbal: 'Verbal & Abstract'
  };

  var AGE_PLAQUE = {
    '6-10':  { en: 'AGES 6–10 • PRIMARY LEVEL',  vi: 'Dành cho nhóm tuổi 6–10' },
    '11-15': { en: 'AGES 11–15 • LOWER SECONDARY', vi: 'Dành cho nhóm tuổi 11–15' },
    '16+':   { en: 'AGES 16+ • ADVANCED LEVEL',   vi: 'Dành cho nhóm từ 16 tuổi' }
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normCdf(z) {
    var sign = z < 0 ? -1 : 1;
    var x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + sign * y);
  }

  function computePercentileTop(iqScore) {
    var iq = Number(iqScore) || 100;
    var cdf = normCdf((iq - 100) / 15) * 100;
    var percentile = Math.max(0.1, Math.min(99.9, Math.round(cdf * 10) / 10));
    var top = Math.max(0.1, Math.round((100 - percentile) * 10) / 10);
    return {
      percentileStr: percentile.toFixed(1) + '%',
      topStr: top.toFixed(1) + '%'
    };
  }

  function cleanEnRank(raw) {
    var s = String(raw || 'Average')
      .replace(/\s*-\s*Top.*$/i, '')
      .replace(/\s*\/\s*Mensa Level.*$/i, '')
      .trim();
    return s || 'Average';
  }

  function wrapLines(text, maxChars) {
    var words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var lines = [], cur = '';
    words.forEach(function (w) {
      if (!cur) { cur = w; return; }
      if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function buildEnglishComment(cert) {
    if (cert && cert.nhanXetEn) return String(cert.nhanXetEn).trim();
    var iqScore = Number(cert && cert.iqScore) || 100;
    var bd = (cert && cert.chiTiet) || {};
    var sorted = ['spatial', 'logical', 'numerical', 'verbal'].map(function (k) {
      var b = bd[k] || { percent: 0 };
      return { key: k, percent: b.percent || 0, name: EN_CAT[k] };
    }).sort(function (a, b) { return b.percent - a.percent; });

    var top1 = sorted[0], top2 = sorted[1];
    var tier;
    if (iqScore >= 130) {
      tier = 'The candidate demonstrates exceptional abstract reasoning on this assessment\'s estimated scale';
    } else if (iqScore >= 120) {
      tier = 'The candidate possesses superior analytical and synthetic reasoning ability';
    } else if (iqScore >= 110) {
      tier = 'The candidate achieves above-average deductive reasoning and pattern recognition';
    } else if (iqScore >= 90) {
      tier = 'The candidate demonstrates solid logical reasoning and information processing within the standard average range';
    } else {
      tier = 'The candidate shows foundational abstract reasoning and would benefit from further pattern-recognition practice';
    }

    if (top1.percent >= 70 && top2.percent >= 65) {
      return tier + ', excelling particularly in ' + top1.name + ' (' + top1.percent + '%) and ' + top2.name + ' (' + top2.percent + '%).';
    }
    if (top1.percent > 0) {
      return tier + ', with particular strength in ' + top1.name + ' (' + top1.percent + '%).';
    }
    return tier + '.';
  }

  function buildVerifyUrl(cert) {
    var origin = (cert && cert.verifyOrigin) ? cert.verifyOrigin : 'https://gochoctap.vn';
    if (!(cert && cert.verifyOrigin) && typeof window !== 'undefined' && window.location && window.location.origin && /^https?:/.test(window.location.origin)) {
      origin = window.location.origin;
    }
    if (cert && cert.maChungNhan && cert.maChungNhan !== 'IQ-GUEST' && cert.daLuu !== false) {
      return origin + '/kiemtraiq?cert=' + encodeURIComponent(cert.maChungNhan);
    }
    return origin + '/kiemtraiq';
  }

  function formatDurationMMSS(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function buildGuillocheLoops() {
    var x0 = 96, x1 = W - 96, step = 28;
    var dTop = [], dBot = [];
    for (var x = x0; x <= x1; x += step) {
      dTop.push('M' + x + ',46 Q' + (x + step / 2) + ',30 ' + (x + step) + ',46 Q' + (x + step / 2) + ',62 ' + x + ',46');
      dBot.push('M' + x + ',' + (H - 46) + ' Q' + (x + step / 2) + ',' + (H - 30) + ' ' + (x + step) + ',' + (H - 46) + ' Q' + (x + step / 2) + ',' + (H - 62) + ' ' + x + ',' + (H - 46));
    }
    var y0 = 96, y1 = H - 96;
    var dLeft = [], dRight = [];
    for (var y = y0; y <= y1; y += step) {
      dLeft.push('M46,' + y + ' Q30,' + (y + step / 2) + ' 46,' + (y + step) + ' Q62,' + (y + step / 2) + ' 46,' + y);
      dRight.push('M' + (W - 46) + ',' + y + ' Q' + (W - 30) + ',' + (y + step / 2) + ' ' + (W - 46) + ',' + (y + step) + ' Q' + (W - 62) + ',' + (y + step / 2) + ' ' + (W - 46) + ',' + y);
    }
    return '<path d="' + dTop.join(' ') + ' ' + dBot.join(' ') + ' ' + dLeft.join(' ') + ' ' + dRight.join(' ') + '" fill="none" stroke="' + GOLD + '" stroke-width="1.25" opacity="0.72"/>';
  }

  function buildCornerRosette(cx, cy) {
    var petals = '';
    for (var i = 0; i < 8; i++) {
      petals += '<ellipse cx="' + cx + '" cy="' + (cy - 14) + '" rx="5.5" ry="11" fill="none" stroke="' + GOLD + '" stroke-width="1.5" transform="rotate(' + (i * 45) + ' ' + cx + ' ' + cy + ')"/>';
    }
    return '<g>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="28" fill="#FAF5E8" stroke="' + NAVY + '" stroke-width="2.5"/>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="23" fill="none" stroke="' + GOLD + '" stroke-width="1.5"/>'
      + petals
      + '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + GOLD + '" stroke="' + NAVY + '" stroke-width="1.5"/>'
      + '</g>';
  }

  function buildWatermark() {
    var rays = '';
    for (var i = 0; i < 24; i++) {
      rays += '<line x1="707" y1="295" x2="707" y2="705" stroke="' + GOLD + '" stroke-width="1.2" opacity="0.08" transform="rotate(' + (i * 15) + ' 707 500)"/>';
    }
    return '<g aria-hidden="true">'
      + rays
      + '<circle cx="707" cy="500" r="220" fill="none" stroke="' + GOLD + '" stroke-width="1.8" opacity="0.11"/>'
      + '<circle cx="707" cy="500" r="195" fill="none" stroke="' + NAVY + '" stroke-width="1.4" stroke-dasharray="6 6" opacity="0.07"/>'
      + '<circle cx="707" cy="500" r="140" fill="none" stroke="' + GOLD + '" stroke-width="1.4" opacity="0.11"/>'
      + '</g>';
  }

  function buildGoldSeal(cx, cy, includeText) {
    var spikes = [];
    var n = 36;
    for (var i = 0; i < n * 2; i++) {
      var r = (i % 2 === 0) ? 66 : 58;
      var a = (i * Math.PI) / n;
      spikes.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    var ribbonLeft = '<polygon points="' + (cx - 34) + ',' + (cy + 34) + ' ' + (cx - 8) + ',' + (cy + 34) + ' ' + (cx - 17) + ',' + (cy + 114) + ' ' + (cx - 32) + ',' + (cy + 98) + ' ' + (cx - 47) + ',' + (cy + 114) + '" fill="' + NAVY_DARK + '" stroke="' + GOLD + '" stroke-width="1.8"/>';
    var ribbonRight = '<polygon points="' + (cx + 8) + ',' + (cy + 34) + ' ' + (cx + 34) + ',' + (cy + 34) + ' ' + (cx + 47) + ',' + (cy + 114) + ' ' + (cx + 32) + ',' + (cy + 98) + ' ' + (cx + 17) + ',' + (cy + 114) + '" fill="' + NAVY_DARK + '" stroke="' + GOLD + '" stroke-width="1.8"/>';
    var laurel = '<path d="M' + (cx - 26) + ',' + (cy + 27) + ' Q' + (cx - 16) + ',' + (cy + 38) + ' ' + (cx - 4) + ',' + (cy + 40) + ' M' + (cx + 26) + ',' + (cy + 27) + ' Q' + (cx + 16) + ',' + (cy + 38) + ' ' + (cx + 4) + ',' + (cy + 40) + '" fill="none" stroke="' + GOLD_DARK + '" stroke-width="1.6" stroke-linecap="round"/>';
    var sealText = includeText
      ? '<text x="' + cx + '" y="' + (cy - 27) + '" text-anchor="middle" fill="' + GOLD_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="9">★ ★ ★</text>'
        + '<text x="' + cx + '" y="' + (cy - 11) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Cinzel,serif" font-weight="800" font-size="11.5" letter-spacing="0.8">RESULT</text>'
        + '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Cinzel,serif" font-weight="800" font-size="11.5" letter-spacing="0.8">VERIFIED</text>'
        + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="9">KẾT QUẢ</text>'
        + '<text x="' + cx + '" y="' + (cy + 30) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="8.5">ĐÃ XÁC THỰC</text>'
      : '';

    return '<g>'
      + ribbonLeft + ribbonRight
      + '<polygon points="' + spikes.join(' ') + '" fill="url(#iqCertGoldGrad)" stroke="' + GOLD_DARK + '" stroke-width="1.8"/>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="50" fill="#FDF6DE" stroke="' + GOLD_DARK + '" stroke-width="2"/>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="none" stroke="' + GOLD_DARK + '" stroke-width="1" stroke-dasharray="2.5 2.5"/>'
      + laurel
      + sealText
      + '</g>';
  }

  function buildFooterEmblems() {
    // Open book icon above ASSESSMENT BOARD (center cx=676, y=858)
    var book = '<g transform="translate(656,844)" fill="none" stroke="' + GOLD_DARK + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M2 8c6-3 13-2 18 2 5-4 12-5 18-2v19c-6-3-13-2-18 2-5-4-12-5-18-2V8Z" fill="#FFF9EA"/>'
      + '<path d="M20 10v19"/>'
      + '<path d="M7 13c3-1 6-1 9 1M7 18c3-1 6-1 9 1M24 14c3-2 6-2 9-1M24 19c3-2 6-2 9-1" stroke-width="1.5"/>'
      + '</g>';
    // Graduation cap icon above Gochoctap.vn (center cx=952, y=858)
    var cap = '<g transform="translate(930,843)" fill="none" stroke="' + GOLD_DARK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
      + '<polygon points="22,4 42,13 22,22 2,13" fill="#E3BC67" fill-opacity="0.35"/>'
      + '<path d="M10 17v9c0 4 5.5 7 12 7s12-3 12-7v-9" fill="#FFF9EA"/>'
      + '<path d="M39 14v13"/>'
      + '<circle cx="39" cy="28" r="2" fill="' + GOLD_DARK + '"/>'
      + '</g>';
    return book + cap;
  }

  function buildQrGroup(verifyUrl, x, y, boxSize) {
    if (!QR || !QR.encode) return '';
    var qr = QR.encode(verifyUrl);
    var qz = 2;
    var dim = qr.size + qz * 2;
    var cell = boxSize / dim;
    var rects = [];
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          rects.push('M' + (x + (c + qz) * cell).toFixed(2) + ',' + (y + (r + qz) * cell).toFixed(2)
            + 'h' + cell.toFixed(2) + 'v' + cell.toFixed(2) + 'h-' + cell.toFixed(2) + 'z');
        }
      }
    }
    return '<g>'
      + '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="' + (boxSize + 8) + '" height="' + (boxSize + 8) + '" rx="5" fill="#FFFFFF" stroke="' + GOLD + '" stroke-width="1.5"/>'
      + '<path d="' + rects.join('') + '" fill="' + NAVY_DARK + '"/>'
      + '</g>';
  }

  function computeLayout(cert) {
    var name = String((cert && cert.hoTen) || 'Thí Sinh').trim();
    var unit = String((cert && cert.donVi) || '').trim();
    var nameFontSize = name.length > 32 ? 38 : (name.length > 26 ? 44 : (name.length > 20 ? 50 : 58));
    var iqScore = Number(cert && cert.iqScore) || 100;
    var iqDisplay = String((cert && (cert.iqDisplay || (iqScore >= 145 ? '145+' : iqScore))) || '100');
    var xepLoaiVi = String((cert && cert.xepLoaiVi) || 'Mức trung bình chuẩn');
    var xepLoaiEn = cleanEnRank(cert && cert.xepLoaiEn);
    var enRankFontSize = xepLoaiEn.length > 14 ? 30 : (xepLoaiEn.length > 10 ? 34 : 40);
    var viRankFontSize = xepLoaiVi.length > 22 ? 18 : 21;

    var pt = computePercentileTop(iqScore);
    var percentileStr = (cert && cert.percentileRank != null && !isNaN(Number(cert.percentileRank)))
      ? Number(cert.percentileRank).toFixed(1) + '%'
      : pt.percentileStr;
    var topStr = (cert && cert.topNumeric != null && !isNaN(Number(cert.topNumeric)))
      ? Number(cert.topNumeric).toFixed(1) + '%'
      : pt.topStr;

    var commentLinesEn = wrapLines(buildEnglishComment(cert), 84).slice(0, 2);
    var commentLinesVi = wrapLines((cert && cert.nhanXet) || '', 96).slice(0, 2);
    var totalQ = (cert && cert.tongCau) || 35;
    var certId = String((cert && cert.maChungNhan) || 'IQ-GUEST');
    var dateStr = String((cert && cert.ngayCap) || '');
    var timeStr = formatDurationMMSS(cert && cert.thoiGianGiay);
    var verifyUrl = buildVerifyUrl(cert);
    var nt = String((cert && cert.nhomTuoi) || '').trim();
    var agePlaque = AGE_PLAQUE[nt] || null;
    var hasVerifiedCode = !!(cert && cert.maChungNhan && cert.maChungNhan !== 'IQ-GUEST' && cert.daLuu !== false);
    var nameEstHalf = Math.round(name.length * (nameFontSize * 0.27) + 34);
    var unitEstHalf = unit ? Math.round(unit.length * 6.8 + 24) : 0;
    var nameLineHalf = Math.max(180, Math.min(280, Math.max(nameEstHalf, unitEstHalf)));
    return {
      name: name,
      unit: unit,
      nameFontSize: nameFontSize,
      nameLineHalf: nameLineHalf,
      iqDisplay: iqDisplay,
      xepLoaiVi: xepLoaiVi,
      xepLoaiEn: xepLoaiEn,
      enRankFontSize: enRankFontSize,
      viRankFontSize: viRankFontSize,
      percentileStr: percentileStr,
      topStr: topStr,
      commentLinesEn: commentLinesEn,
      commentLinesVi: commentLinesVi,
      totalQ: totalQ,
      certId: certId,
      dateStr: dateStr,
      timeStr: timeStr,
      verifyUrl: verifyUrl,
      agePlaque: agePlaque,
      isGuest: !!(cert && cert.isGuest),
      showGuestBadge: !!(cert && cert.isGuest && !hasVerifiedCode)
    };
  }

  function buildCertificateSvg(cert, includeText) {
    var d = computeLayout(cert);
    var defs = '<defs>'
      + '<radialGradient id="iqCertPaperGrad" cx="50%" cy="45%" r="72%">'
      + '<stop offset="0%" stop-color="#FFFDF9"/>'
      + '<stop offset="70%" stop-color="#FCF8EE"/>'
      + '<stop offset="100%" stop-color="#F4EAD2"/>'
      + '</radialGradient>'
      + '<linearGradient id="iqCertGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">'
      + '<stop offset="0%" stop-color="#F3DD9E"/>'
      + '<stop offset="48%" stop-color="#C8A253"/>'
      + '<stop offset="100%" stop-color="#9A752E"/>'
      + '</linearGradient>'
      + '<linearGradient id="iqCertBoxNavy" x1="0%" y1="0%" x2="0%" y2="100%">'
      + '<stop offset="0%" stop-color="#193E70"/>'
      + '<stop offset="100%" stop-color="#0E2548"/>'
      + '</linearGradient>'
      + '</defs>';

    var frame = ''
      + '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="url(#iqCertPaperGrad)"/>'
      + '<rect x="22" y="22" width="' + (W - 44) + '" height="' + (H - 44) + '" fill="none" stroke="' + NAVY + '" stroke-width="7"/>'
      + '<rect x="33" y="33" width="' + (W - 66) + '" height="' + (H - 66) + '" fill="none" stroke="' + GOLD + '" stroke-width="2.5"/>'
      + buildGuillocheLoops()
      + '<rect x="59" y="59" width="' + (W - 118) + '" height="' + (H - 118) + '" fill="none" stroke="' + NAVY + '" stroke-width="2"/>'
      + '<rect x="66" y="66" width="' + (W - 132) + '" height="' + (H - 132) + '" fill="none" stroke="' + GOLD + '" stroke-width="1.2"/>'
      + buildCornerRosette(59, 59)
      + buildCornerRosette(W - 59, 59)
      + buildCornerRosette(59, H - 59)
      + buildCornerRosette(W - 59, H - 59)
      + buildWatermark();

    var topCrest = ''
      + '<path d="M547,85 H674 M740,85 H867" stroke="' + GOLD + '" stroke-width="1.8"/>'
      + '<polygon points="707,63 714,78 730,80 718,90 721,106 707,98 693,106 696,90 684,80 700,78" fill="url(#iqCertGoldGrad)" stroke="' + GOLD_DARK + '" stroke-width="1"/>'
      + '<line x1="447" y1="268" x2="967" y2="268" stroke="' + GOLD + '" stroke-width="1.4"/>';

    var agePlaqueSvg = d.agePlaque
      ? '<rect x="1078" y="74" width="240" height="48" rx="10" fill="#FAF3DF" stroke="' + GOLD + '" stroke-width="1.6"/>'
        + '<rect x="1082" y="78" width="232" height="40" rx="7" fill="none" stroke="' + GOLD_LIGHT + '" stroke-width="1.05"/>'
      : '';

    var nameLineY = d.unit ? 398 : 412;
    var nameOrnament = '<line x1="' + (707 - d.nameLineHalf) + '" y1="' + nameLineY + '" x2="' + (707 + d.nameLineHalf) + '" y2="' + nameLineY + '" stroke="' + GOLD + '" stroke-width="1.8"/>';

    // Unified 4-Zone Executive Results Panel
    var iqBox = ''
      + '<rect x="148" y="452" width="1118" height="222" rx="20" fill="#FFFDF8" fill-opacity="0.9" stroke="' + GOLD + '" stroke-width="2.6"/>'
      + '<rect x="155" y="459" width="1104" height="208" rx="14" fill="none" stroke="' + GOLD_LIGHT + '" stroke-width="1.2"/>'
      // Zone 1 dark navy IQ card
      + '<rect x="180" y="472" width="234" height="182" rx="16" fill="url(#iqCertBoxNavy)" stroke="' + GOLD + '" stroke-width="3"/>'
      + '<rect x="187" y="479" width="220" height="168" rx="11" fill="none" stroke="' + GOLD_LIGHT + '" stroke-width="1"/>'
      // Vertical section dividers inside panel
      + '<line x1="440" y1="474" x2="440" y2="652" stroke="' + GOLD_LIGHT + '" stroke-width="1.4"/>'
      + '<line x1="792" y1="474" x2="792" y2="652" stroke="' + GOLD_LIGHT + '" stroke-width="1.4"/>'
      // Two cream pills in Zone 2
      + '<rect x="468" y="592" width="142" height="62" rx="26" fill="#FCF6E3" stroke="' + GOLD + '" stroke-width="1.4"/>'
      + '<rect x="622" y="592" width="142" height="62" rx="26" fill="#FCF6E3" stroke="' + GOLD + '" stroke-width="1.4"/>'
      // Zone 3 table grid hairlines
      + '<line x1="814" y1="533" x2="1072" y2="533" stroke="' + GOLD_LIGHT + '" stroke-width="1.2"/>'
      + '<line x1="814" y1="593" x2="1072" y2="593" stroke="' + GOLD_LIGHT + '" stroke-width="1.2"/>'
      + '<line x1="954" y1="476" x2="954" y2="650" stroke="' + GOLD_LIGHT + '" stroke-width="1.2"/>';

    var seal = buildGoldSeal(1170, 542, includeText);

    var footerLines = ''
      + '<line x1="310" y1="846" x2="310" y2="928" stroke="' + GOLD + '" stroke-width="1.4"/>'
      + '<line x1="502" y1="846" x2="502" y2="928" stroke="' + GOLD + '" stroke-width="1.4"/>'
      + '<line x1="850" y1="846" x2="850" y2="928" stroke="' + GOLD + '" stroke-width="1.4"/>'
      + '<line x1="1054" y1="846" x2="1054" y2="928" stroke="' + GOLD + '" stroke-width="1.4"/>';

    var footerIcons = buildFooterEmblems();
    var qrBlock = buildQrGroup(d.verifyUrl, 1078, 845, 84);

    var textLayer = '';
    if (includeText) {
      textLayer += ''
        + (d.agePlaque
          ? '<text x="1198" y="95" text-anchor="middle" fill="' + GOLD_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="10.2" letter-spacing="0.7">' + esc(d.agePlaque.en) + '</text>'
            + '<text x="1198" y="112" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="11.5">' + esc(d.agePlaque.vi) + '</text>'
          : '')
        + '<text x="707" y="158" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Cinzel,Playfair Display,serif" font-weight="800" font-size="38" letter-spacing="1.4">RECORD OF REASONING ASSESSMENT RESULT</text>'
        + '<text x="707" y="191" text-anchor="middle" fill="' + GOLD_DARK + '" font-family="Playfair Display,Georgia,serif" font-weight="700" font-size="22" letter-spacing="0.6">GIẤY GHI NHẬN KẾT QUẢ ĐÁNH GIÁ TƯ DUY</text>'
        + '<text x="707" y="222" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Cinzel,Be Vietnam Pro,sans-serif" font-weight="700" font-size="16" letter-spacing="1.1">ABSTRACT REASONING PRACTICE ASSESSMENT</text>'
        + '<text x="707" y="246" text-anchor="middle" fill="#1E3A5F" font-family="Be Vietnam Pro,sans-serif" font-weight="600" font-size="13" letter-spacing="0.6">ĐÁNH GIÁ NĂNG LỰC SUY LUẬN · ĐIỂM IQ ƯỚC LƯỢNG THAM KHẢO</text>'
        + '<text x="707" y="306" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="600" font-size="17.5">This record is presented to<tspan fill="' + GOLD + '">  •  </tspan>Ghi nhận kết quả của</text>'
        + '<text x="707" y="' + (d.unit ? 378 : 392) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Playfair Display,serif" font-weight="700" font-size="' + d.nameFontSize + '">' + esc(d.name) + '</text>'
        + (d.unit ? '<text x="707" y="432" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="23">' + esc(d.unit) + '</text>' : '');

      // Zone 1 IQ Score Card Texts
      textLayer += ''
        + '<text x="297" y="505" text-anchor="middle" fill="#FAF0D2" font-family="Cinzel,serif" font-weight="700" font-size="19" letter-spacing="1.4">IQ SCORE</text>'
        + '<text x="297" y="527" text-anchor="middle" fill="#EFE0B6" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="13.5" letter-spacing="0.7">CHỈ SỐ IQ</text>'
        + '<text x="297" y="608" text-anchor="middle" fill="#FFFFFF" font-family="Playfair Display,serif" font-weight="800" font-size="86">' + esc(d.iqDisplay) + '</text>'
        + '<text x="297" y="638" text-anchor="middle" fill="' + GOLD_LIGHT + '" font-family="Be Vietnam Pro,sans-serif" font-weight="600" font-size="13.5">Mean 100 • SD 15</text>';

      // Zone 2 Classification & Pills Texts
      textLayer += ''
        + '<text x="616" y="490" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12.5" letter-spacing="1.1">CLASSIFICATION</text>'
        + '<text x="616" y="528" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Playfair Display,serif" font-weight="800" font-size="' + d.enRankFontSize + '">' + esc(d.xepLoaiEn) + '</text>'
        + '<text x="616" y="551" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12.5" letter-spacing="0.8">XẾP LOẠI</text>'
        + '<text x="616" y="576" text-anchor="middle" fill="' + GOLD_DARK + '" font-family="Playfair Display,serif" font-weight="700" font-size="' + d.viRankFontSize + '">' + esc(d.xepLoaiVi) + '</text>'
        + '<text x="539" y="608" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="9" letter-spacing="0.5">PERCENTILE</text>'
        + '<text x="539" y="632" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Playfair Display,Be Vietnam Pro,serif" font-weight="800" font-size="24">' + esc(d.percentileStr) + '</text>'
        + '<text x="539" y="647" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="8.2">PHẦN TRĂM VỊ TRÍ</text>'
        + '<text x="693" y="608" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="9" letter-spacing="0.5">TOP</text>'
        + '<text x="693" y="632" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Playfair Display,Be Vietnam Pro,serif" font-weight="800" font-size="24">' + esc(d.topStr) + '</text>'
        + '<text x="693" y="647" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="8.2">THUỘC NHÓM</text>';

      // Zone 3 Metadata Rows
      textLayer += ''
        + '<text x="816" y="499" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12">QUESTIONS</text>'
        + '<text x="816" y="518" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="12">Số câu</text>'
        + '<text x="968" y="511" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="22">' + esc(d.totalQ) + '</text>'
        + '<text x="816" y="559" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12">TIME</text>'
        + '<text x="816" y="578" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="12">Thời gian</text>'
        + '<text x="968" y="571" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="22">' + esc(d.timeStr) + '</text>'
        + '<text x="816" y="619" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12">TEST DATE</text>'
        + '<text x="816" y="638" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="12">Ngày làm bài</text>'
        + '<text x="968" y="631" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="19">' + esc(d.dateStr) + '</text>';

      // Bilingual Commentary & Statistical Note
      var startY = (d.commentLinesEn.length + d.commentLinesVi.length <= 2) ? 712 : 704;
      d.commentLinesEn.forEach(function (ln, idx) {
        textLayer += '<text x="707" y="' + (startY + idx * 21) + '" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="16">' + esc(ln) + '</text>';
      });
      var viStartY = startY + d.commentLinesEn.length * 21 + (d.commentLinesEn.length ? 6 : 0);
      d.commentLinesVi.forEach(function (ln, idx) {
        textLayer += '<text x="707" y="' + (viStartY + idx * 20) + '" text-anchor="middle" fill="#1E293B" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="14.5">' + esc(ln) + '</text>';
      });
      var noteY = Math.max(viStartY + d.commentLinesVi.length * 20 + 6, 796);
      if (noteY > 800) noteY = 800;
      textLayer += ''
        + '<text x="707" y="' + noteY + '" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="12">Note: Estimated IQ score (scale 100 · 15) for reference only; not a substitute for an assessment by a licensed psychologist.</text>'
        + '<text x="707" y="' + (noteY + 18) + '" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-style="italic" font-weight="500" font-size="12">Ghi chú: Điểm IQ ước lượng (thang 100 · 15) chỉ để tham khảo, không thay thế bài trắc nghiệm do chuyên gia tâm lý thực hiện.</text>';

      // Bottom 5-Column Footer Bar
      textLayer += ''
        + '<text x="206" y="863" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12.5" letter-spacing="0.5">CERTIFICATE ID</text>'
        + '<text x="206" y="882" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="11.5">MÃ CHỨNG NHẬN</text>'
        + '<text x="206" y="910" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="18">' + esc(d.certId) + '</text>'
        + '<text x="406" y="863" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="12.5" letter-spacing="0.5">DATE OF ISSUE</text>'
        + '<text x="406" y="882" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="11.5">NGÀY CẤP</text>'
        + '<text x="406" y="910" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="18">' + esc(d.dateStr) + '</text>'
        + '<text x="676" y="899" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Cinzel,serif" font-weight="800" font-size="15.5" letter-spacing="1">ASSESSMENT BOARD</text>'
        + '<text x="676" y="920" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-weight="600" font-size="12.5">Hội đồng Đánh giá Năng lực Gochoctap.vn</text>'
        + '<text x="952" y="906" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="19.5">Gochoctap.vn</text>'
        + '<text x="1238" y="874" text-anchor="middle" fill="' + NAVY_DARK + '" font-family="Be Vietnam Pro,sans-serif" font-weight="800" font-size="12" letter-spacing="0.5">' + (d.showGuestBadge ? 'GUEST MODE' : 'SCAN TO VERIFY') + '</text>'
        + '<text x="1238" y="895" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="11.5">' + (d.showGuestBadge ? 'CHẾ ĐỘ' : 'QUÉT MÃ') + '</text>'
        + '<text x="1238" y="913" text-anchor="middle" fill="#334155" font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="11.5">' + (d.showGuestBadge ? 'KHÁCH' : 'XÁC THỰC') + '</text>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" class="iq-cert-svg" role="img" aria-label="Certificate of IQ Assessment Result">'
      + defs + frame + topCrest + agePlaqueSvg + nameOrnament + iqBox + seal + footerLines + footerIcons + qrBlock + textLayer
      + '</svg>';
  }

  function renderSvg(cert) {
    return buildCertificateSvg(cert, true);
  }

  function ensureFontsLoaded() {
    if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
    var loads = [];
    if (typeof document.fonts.load === 'function') {
      [
        ['800 38px "Cinzel"', 'RECORD OF REASONING ASSESSMENT RESULT'],
        ['700 22px "Playfair Display"', 'GIẤY GHI NHẬN KẾT QUẢ ĐÁNH GIÁ TƯ DUY'],
        ['700 58px "Playfair Display"', 'ĐÁNH GIÁ NĂNG LỰC Lê Thị Thúy'],
        ['800 40px "Playfair Display"', 'Thông minh vượt trội'],
        ['600 16px "Be Vietnam Pro"', 'ĐÁNH GIÁ NĂNG LỰC SUY LUẬN · ĐIỂM IQ ƯỚC LƯỢNG THAM KHẢO'],
        ['700 16px "Be Vietnam Pro"', 'Dành cho nhóm tuổi Giấy ghi nhận đã xác thực'],
        ['italic 500 14px "Be Vietnam Pro"', 'Thí sinh thể hiện năng lực phân tích'],
        ['800 22px "Be Vietnam Pro"', 'GIẤY CHỨNG NHẬN ĐÁNH GIÁ']
      ].forEach(function (pair) {
        try { loads.push(document.fonts.load(pair[0], pair[1])); } catch (e) { }
      });
    }
    return Promise.all(loads).then(function () { return document.fonts.ready; }).catch(function () { });
  }

  function drawCanvasText(ctx, cert) {
    var d = computeLayout(cert);
    ctx.textBaseline = 'alphabetic';

    // Top-right Age Norm Plaque
    ctx.textAlign = 'center';
    if (d.agePlaque) {
      ctx.fillStyle = GOLD_DARK;
      ctx.font = '800 10.2px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(d.agePlaque.en, 1198, 95);
      ctx.fillStyle = NAVY_DARK;
      ctx.font = '800 11.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(d.agePlaque.vi, 1198, 112);
    }

    // Top Header
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '800 38px "Cinzel", "Playfair Display", Georgia, serif';
    ctx.fillText('RECORD OF REASONING ASSESSMENT RESULT', 707, 158);

    ctx.fillStyle = GOLD_DARK;
    ctx.font = '700 22px "Playfair Display", Georgia, serif';
    ctx.fillText('GIẤY GHI NHẬN KẾT QUẢ ĐÁNH GIÁ TƯ DUY', 707, 191);

    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 16px "Cinzel", "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('ABSTRACT REASONING PRACTICE ASSESSMENT', 707, 222);

    ctx.fillStyle = '#1E3A5F';
    ctx.font = '600 13px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('ĐÁNH GIÁ NĂNG LỰC SUY LUẬN · ĐIỂM IQ ƯỚC LƯỢNG THAM KHẢO', 707, 246);

    // Recipient intro with gold bullet
    ctx.font = '600 17.5px "Be Vietnam Pro", system-ui, sans-serif';
    var p1 = 'This record is presented to';
    var p2 = '  •  ';
    var p3 = 'Ghi nhận kết quả của';
    var w1 = ctx.measureText(p1).width;
    var w2 = ctx.measureText(p2).width;
    var w3 = ctx.measureText(p3).width;
    var rx0 = 707 - (w1 + w2 + w3) / 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY_DARK;
    ctx.fillText(p1, rx0, 306);
    ctx.fillStyle = GOLD;
    ctx.fillText(p2, rx0 + w1, 306);
    ctx.fillStyle = NAVY_DARK;
    ctx.fillText(p3, rx0 + w1 + w2, 306);

    ctx.textAlign = 'center';
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 ' + d.nameFontSize + 'px "Playfair Display", Georgia, serif';
    ctx.fillText(d.name, 707, d.unit ? 378 : 392);

    if (d.unit) {
      ctx.fillStyle = NAVY_DARK;
      ctx.font = '700 23px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(d.unit, 707, 432);
    }

    // Zone 1 IQ Score Card
    ctx.fillStyle = '#FAF0D2';
    ctx.font = '700 19px "Cinzel", Georgia, serif';
    ctx.fillText('IQ SCORE', 297, 505);

    ctx.fillStyle = '#EFE0B6';
    ctx.font = '700 13.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('CHỈ SỐ IQ', 297, 527);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 86px "Playfair Display", Georgia, serif';
    ctx.fillText(d.iqDisplay, 297, 608);

    ctx.fillStyle = GOLD_LIGHT;
    ctx.font = '600 13.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Mean 100 • SD 15', 297, 638);

    // Zone 2 Classification & Pills
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('CLASSIFICATION', 616, 490);

    ctx.font = '800 ' + d.enRankFontSize + 'px "Playfair Display", Georgia, serif';
    ctx.fillText(d.xepLoaiEn, 616, 528);

    ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('XẾP LOẠI', 616, 551);

    ctx.fillStyle = GOLD_DARK;
    ctx.font = '700 ' + d.viRankFontSize + 'px "Playfair Display", Georgia, serif';
    ctx.fillText(d.xepLoaiVi, 616, 576);

    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 9px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('PERCENTILE', 539, 608);
    ctx.fillText('TOP', 693, 608);

    ctx.font = '800 24px "Playfair Display", "Be Vietnam Pro", Georgia, serif';
    ctx.fillText(d.percentileStr, 539, 632);
    ctx.fillText(d.topStr, 693, 632);

    ctx.font = '700 8.2px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('PHẦN TRĂM VỊ TRÍ', 539, 647);
    ctx.fillText('THUỘC NHÓM', 693, 647);

    // Zone 3 Metadata Rows
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('QUESTIONS', 816, 499);
    ctx.fillText('TIME', 816, 559);
    ctx.fillText('TEST DATE', 816, 619);

    ctx.fillStyle = '#334155';
    ctx.font = 'italic 500 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Số câu', 816, 518);
    ctx.fillText('Thời gian', 816, 578);
    ctx.fillText('Ngày làm bài', 816, 638);

    ctx.fillStyle = NAVY_DARK;
    ctx.font = '800 22px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(String(d.totalQ), 968, 511);
    ctx.fillText(d.timeStr, 968, 571);
    ctx.font = '800 19px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(d.dateStr, 968, 631);

    // Zone 4 Gold Seal text
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD_DARK;
    ctx.font = '800 9px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('★ ★ ★', 1170, 515);
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '800 11.5px "Cinzel", Georgia, serif';
    ctx.fillText('RESULT', 1170, 531);
    ctx.fillText('VERIFIED', 1170, 546);
    ctx.font = '800 9px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('KẾT QUẢ', 1170, 560);
    ctx.font = '800 8.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('ĐÃ XÁC THỰC', 1170, 572);

    // Bilingual Commentary & Note
    var startY = (d.commentLinesEn.length + d.commentLinesVi.length <= 2) ? 712 : 704;
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 16px "Be Vietnam Pro", system-ui, sans-serif';
    d.commentLinesEn.forEach(function (ln, idx) {
      ctx.fillText(ln, 707, startY + idx * 21);
    });
    var viStartY = startY + d.commentLinesEn.length * 21 + (d.commentLinesEn.length ? 6 : 0);
    ctx.fillStyle = '#1E293B';
    ctx.font = 'italic 500 14.5px "Be Vietnam Pro", system-ui, sans-serif';
    d.commentLinesVi.forEach(function (ln, idx) {
      ctx.fillText(ln, 707, viStartY + idx * 20);
    });
    var noteY = Math.max(viStartY + d.commentLinesVi.length * 20 + 6, 796);
    if (noteY > 800) noteY = 800;
    ctx.fillStyle = '#334155';
    ctx.font = 'italic 500 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Note: Estimated IQ score (scale 100 · 15) for reference only; not a substitute for an assessment by a licensed psychologist.', 707, noteY);
    ctx.fillText('Ghi chú: Điểm IQ ước lượng (thang 100 · 15) chỉ để tham khảo, không thay thế bài trắc nghiệm do chuyên gia tâm lý thực hiện.', 707, noteY + 18);

    // Bottom 5-Column Footer Bar
    ctx.fillStyle = NAVY_DARK;
    ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('CERTIFICATE ID', 206, 863);
    ctx.fillText('DATE OF ISSUE', 406, 863);

    ctx.fillStyle = '#334155';
    ctx.font = '700 11.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('MÃ CHỨNG NHẬN', 206, 882);
    ctx.fillText('NGÀY CẤP', 406, 882);

    ctx.fillStyle = NAVY_DARK;
    ctx.font = '800 18px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(d.certId, 206, 910);
    ctx.fillText(d.dateStr, 406, 910);

    ctx.font = '800 15.5px "Cinzel", Georgia, serif';
    ctx.fillText('ASSESSMENT BOARD', 676, 899);
    ctx.fillStyle = '#334155';
    ctx.font = '600 12.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Hội đồng Đánh giá Năng lực Gochoctap.vn', 676, 920);

    ctx.fillStyle = NAVY_DARK;
    ctx.font = '800 19.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Gochoctap.vn', 952, 906);

    ctx.font = '800 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(d.showGuestBadge ? 'GUEST MODE' : 'SCAN TO VERIFY', 1238, 874);
    ctx.fillStyle = '#334155';
    ctx.font = '700 11.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(d.showGuestBadge ? 'CHẾ ĐỘ' : 'QUÉT MÃ', 1238, 895);
    ctx.fillText(d.showGuestBadge ? 'KHÁCH' : 'XÁC THỰC', 1238, 913);
  }

  function renderToBlob(cert, scale) {
    var sc = scale || 2;
    return ensureFontsLoaded().then(function () {
      return new Promise(function (resolve, reject) {
        var svgStr = buildCertificateSvg(cert, false);
        var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          try {
            var canvas = document.createElement('canvas');
            canvas.width = W * sc;
            canvas.height = H * sc;
            var ctx = canvas.getContext('2d');
            ctx.scale(sc, sc);
            ctx.drawImage(img, 0, 0, W, H);
            drawCanvasText(ctx, cert);
            URL.revokeObjectURL(url);
            canvas.toBlob(function (pngBlob) {
              if (!pngBlob) { reject(new Error('Chưa thể xuất bản ảnh Chứng nhận, vui lòng thử lại.')); return; }
              resolve(pngBlob);
            }, 'image/png');
          } catch (err) {
            URL.revokeObjectURL(url);
            reject(err);
          }
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('Chưa thể khởi tạo bản xem Chứng nhận, vui lòng thử lại.'));
        };
        img.src = url;
      });
    });
  }

  function downloadPng(cert, filename) {
    return renderToBlob(cert, 2).then(function (pngBlob) {
      var a = document.createElement('a');
      var url = URL.createObjectURL(pngBlob);
      a.href = url;
      a.download = filename || ('IQ-Certificate-' + ((cert && cert.maChungNhan) || '5SU') + '.png');
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 400);
      return pngBlob;
    });
  }

  var api = {
    WIDTH: W,
    HEIGHT: H,
    renderSvg: renderSvg,
    buildCertificateSvg: buildCertificateSvg,
    renderToBlob: renderToBlob,
    downloadPng: downloadPng,
    buildVerifyUrl: buildVerifyUrl
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IQCertificate = api;
})(typeof window !== 'undefined' ? window : globalThis);
