/* =====================================================================
   IQ ASSESSMENT ENGINE (Mensa International Online & Raven's Standard)
   Supports 3 Psychometric Age-Stratified Tracks:
   - '6-10'  (Tiểu học · Raven's CPM Standard):        25Q / 20m (11 SP, 5 LG, 5 NM, 4 VB)
   - '11-15' (THCS · Raven's SPM & WISC-V Standard):  35Q / 25m (13 SP, 9 LG, 8 NM, 5 VB)
   - '16+'   (THPT & Người lớn · Raven's APM / Mensa):35Q / 25m (13 SP, 9 LG, 8 NM, 5 VB)
   - Mean = 100, SD = 15, range 75..146 / 145+
   ===================================================================== */
(function (root) {
  'use strict';

  var AGE_GROUP_ORDER = ['6-10', '11-15', '16+'];

  var AGE_GROUPS = {
    '6-10': {
      key: '6-10',
      label: '6–10 tuổi',
      shortLabel: '6–10 tuổi',
      level: 'Tiểu học',
      standard: "Đề tư duy hình ảnh & logic · Tiểu học",
      descVi: 'Bộ 25 câu tư duy hình ảnh trực quan, quy luật số & logic phù hợp học sinh Tiểu học',
      examSize: 25,
      examMinutes: 20,
      examSeconds: 1200,
      minAnswered: 8,
      minSeconds: 45,
      bankSize: 300,
      quota: {
        spatial:   { easy: 4, medium: 4, hard: 3 },
        logical:   { easy: 2, medium: 2, hard: 1 },
        numerical: { easy: 2, medium: 2, hard: 1 },
        verbal:    { easy: 2, medium: 1, hard: 1 }
      },
      tiers: [
        { label: 'Phần 1: Cơ bản (1–10)', start: 0, end: 10 },
        { label: 'Phần 2: Trung bình (11–19)', start: 10, end: 19 },
        { label: 'Phần 3: Nâng cao (20–25)', start: 19, end: 25 }
      ],
      certEn: 'AGES 6–10 • PRIMARY LEVEL',
      certVi: 'Dành cho nhóm tuổi 6–10'
    },
    '11-15': {
      key: '11-15',
      label: '11–15 tuổi',
      shortLabel: '11–15 tuổi',
      level: 'THCS',
      standard: "Đề tư duy phân tầng · THCS",
      descVi: 'Bộ 35 câu tư duy phân tầng (theo phong cách Raven) dành cho lứa tuổi THCS',
      examSize: 35,
      examMinutes: 25,
      examSeconds: 1500,
      minAnswered: 10,
      minSeconds: 60,
      bankSize: 315,
      quota: {
        spatial:   { easy: 4, medium: 5, hard: 4 },
        logical:   { easy: 2, medium: 4, hard: 3 },
        numerical: { easy: 2, medium: 4, hard: 2 },
        verbal:    { easy: 2, medium: 2, hard: 1 }
      },
      tiers: [
        { label: 'Phần 1: Cơ bản (1–10)', start: 0, end: 10 },
        { label: 'Phần 2: Trung bình (11–25)', start: 10, end: 25 },
        { label: 'Phần 3: Nâng cao (26–35)', start: 25, end: 35 }
      ],
      certEn: 'AGES 11–15 • LOWER SECONDARY',
      certVi: 'Dành cho nhóm tuổi 11–15'
    },
    '16+': {
      key: '16+',
      label: 'Từ 16 tuổi trở lên',
      shortLabel: 'Từ 16 tuổi+',
      level: 'THPT & Người lớn',
      standard: "Đề suy luận trừu tượng nâng cao",
      descVi: 'Bộ 35 câu suy luận trừu tượng nâng cao (theo phong cách ma trận Raven)',
      examSize: 35,
      examMinutes: 25,
      examSeconds: 1500,
      minAnswered: 10,
      minSeconds: 60,
      bankSize: 350,
      quota: {
        spatial:   { easy: 4, medium: 5, hard: 4 },
        logical:   { easy: 2, medium: 4, hard: 3 },
        numerical: { easy: 2, medium: 4, hard: 2 },
        verbal:    { easy: 2, medium: 2, hard: 1 }
      },
      tiers: [
        { label: 'Phần 1: Cơ bản (1–10)', start: 0, end: 10 },
        { label: 'Phần 2: Trung bình (11–25)', start: 10, end: 25 },
        { label: 'Phần 3: Nâng cao (26–35)', start: 25, end: 35 }
      ],
      certEn: 'AGES 16+ • ADVANCED LEVEL',
      certVi: 'Dành cho nhóm từ 16 tuổi'
    }
  };

  var EXAM_SIZE = 35;
  var EXAM_MINUTES = 25;
  var EXAM_SECONDS = EXAM_MINUTES * 60;
  var SEEN_STORAGE_KEY = 'iq_seen_question_ids_v1';
  var SEEN_STORAGE_PREFIX = 'iq_seen_question_ids_v2_';

  var EXAM_QUOTA = AGE_GROUPS['16+'].quota;

  var DIFF_WEIGHTS = { easy: 1.0, medium: 1.2, hard: 1.5 };

  var CATEGORY_META = {
    spatial:   { vi: 'Tư duy Hình học & Không gian', en: 'Spatial & Visual', shortVi: 'Hình học & Không gian' },
    logical:   { vi: 'Tư duy Logic & Suy luận',     en: 'Logical Reasoning', shortVi: 'Logic & Suy luận' },
    numerical: { vi: 'Dãy số & Toán tư duy',        en: 'Numerical Sequences', shortVi: 'Toán tư duy & Dãy số' },
    verbal:    { vi: 'Ngôn ngữ & Trừu tượng',       en: 'Verbal & Abstract', shortVi: 'Ngôn ngữ & Trừu tượng' }
  };

  var IQ_CURVES = {
    '6-10': [
      [0.00, 75], [0.16, 80], [0.32, 90], [0.48, 100], [0.60, 110],
      [0.72, 120], [0.83, 130], [0.91, 138], [0.97, 143], [1.00, 146]
    ],
    '11-15': [
      [0.00, 75], [0.15, 79], [0.30, 89], [0.45, 100], [0.58, 110],
      [0.70, 120], [0.81, 130], [0.90, 138], [0.96, 143], [1.00, 146]
    ],
    '16+': [
      [0.00, 75], [0.14, 79], [0.28, 89], [0.43, 100], [0.56, 110],
      [0.68, 120], [0.80, 130], [0.89, 138], [0.96, 143], [1.00, 146]
    ]
  };

  function normalizeAgeGroup(ageGroup) {
    var k = String(ageGroup == null ? '' : ageGroup).trim();
    return AGE_GROUPS[k] ? k : '16+';
  }

  function getAgeGroupConfig(ageGroup) {
    return AGE_GROUPS[normalizeAgeGroup(ageGroup)];
  }

  function shuffle(arr, rng) {
    var copy = arr.slice();
    var rand = rng || Math.random;
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function chuanHoaHoTen(str) {
    var clean = String(str == null ? '' : str).trim().replace(/\s+/g, ' ');
    if (!clean) return '';
    return clean.split(' ').map(function (w) {
      if (!w) return '';
      return w.charAt(0).toLocaleUpperCase('vi-VN') + w.slice(1).toLocaleLowerCase('vi-VN');
    }).join(' ');
  }

  function readSeenIds(ageGroup, storage) {
    if (ageGroup && typeof ageGroup === 'object') {
      storage = ageGroup;
      ageGroup = '';
    }
    var ls = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!ls) return [];
    var key = ageGroup ? (SEEN_STORAGE_PREFIX + normalizeAgeGroup(ageGroup)) : SEEN_STORAGE_KEY;
    try {
      var parsed = JSON.parse(ls.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function recordSeenIds(examQuestions, allBankSize, ageGroup, storage) {
    if (ageGroup && typeof ageGroup === 'object') {
      storage = ageGroup;
      ageGroup = '';
    }
    var ls = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!ls || !Array.isArray(examQuestions)) return;
    var key = ageGroup ? (SEEN_STORAGE_PREFIX + normalizeAgeGroup(ageGroup)) : SEEN_STORAGE_KEY;
    try {
      var cur = readSeenIds(ageGroup, ls);
      var set = {};
      cur.forEach(function (id) { set[id] = true; });
      examQuestions.forEach(function (q) { if (q && q.id) set[q.id] = true; });
      var next = Object.keys(set);
      if (allBankSize && next.length >= allBankSize) {
        next = examQuestions.map(function (q) { return q.id; }).filter(Boolean);
      }
      ls.setItem(key, JSON.stringify(next));
    } catch (e) { }
  }

  function shuffleQuestionOptions(q, rng) {
    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    var hasAns = !!(q && q.correctAnswer);
    var origOpts = (q.options || []).map(function (o) {
      return {
        origKey: o.origKey || o.key,
        text: o.text || '',
        svg: o.svg || '',
        isCorrect: hasAns && (o.key === q.correctAnswer)
      };
    });
    var arranged = q.fixedOrder ? origOpts : shuffle(origOpts, rng);
    var shuffledCorrectKey = '';
    var finalOpts = arranged.map(function (o, idx) {
      var newKey = letters[idx] || o.origKey;
      if (o.isCorrect) shuffledCorrectKey = newKey;
      return { key: newKey, origKey: o.origKey, text: o.text, svg: o.svg };
    });
    var item = {
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      questionText: q.questionText,
      svgIllustration: q.svgIllustration || '',
      options: finalOpts,
      fixedOrder: !!q.fixedOrder
    };
    if (hasAns) {
      item.correctAnswer = q.correctAnswer;
      item.shuffledCorrectKey = shuffledCorrectKey || q.correctAnswer;
    }
    if (q.explanation) item.explanation = q.explanation;
    return item;
  }

  function generateExam(bankAll, seenIdsInput, rng, ageGroup) {
    var bank = Array.isArray(bankAll) ? bankAll : [];
    var cfg = ageGroup ? getAgeGroupConfig(ageGroup) : { quota: EXAM_QUOTA, key: '16+' };
    var seenList = Array.isArray(seenIdsInput)
      ? seenIdsInput
      : (seenIdsInput && typeof seenIdsInput.forEach === 'function' ? Array.from(seenIdsInput) : readSeenIds(ageGroup || ''));
    var seenMap = {};
    seenList.forEach(function (id) { seenMap[id] = true; });

    var tiers = { easy: [], medium: [], hard: [] };
    var categories = ['spatial', 'logical', 'numerical', 'verbal'];
    var diffs = ['easy', 'medium', 'hard'];
    var pickedIdMap = {};
    var pickedStemMap = {};
    function stemKey(q) {
      return String(q.questionText || '').replace(/\s+/g, ' ').trim().toLowerCase() + '|' + String(q.svgIllustration || '');
    }

    categories.forEach(function (cat) {
      diffs.forEach(function (diff) {
        var need = cfg.quota[cat][diff];
        var pool = bank.filter(function (q) { return q.category === cat && q.difficulty === diff; });
        var unseen = shuffle(pool.filter(function (q) { return !seenMap[q.id]; }), rng);
        var seen = shuffle(pool.filter(function (q) { return !!seenMap[q.id]; }), rng);
        var picked = [];
        function addFrom(list) {
          for (var i = 0; i < list.length && picked.length < need; i++) {
            var item = list[i];
            var sk = stemKey(item);
            if (pickedIdMap[item.id] || pickedStemMap[sk]) continue;
            pickedIdMap[item.id] = true;
            pickedStemMap[sk] = true;
            picked.push(item);
          }
        }
        addFrom(unseen);
        if (picked.length < need) addFrom(seen);
        if (picked.length < need) {
          throw new Error('Không đủ câu hỏi độc lập cho ô ' + cat + '/' + diff);
        }
        tiers[diff] = tiers[diff].concat(picked);
      });
    });

    var ordered = []
      .concat(shuffle(tiers.easy, rng))
      .concat(shuffle(tiers.medium, rng))
      .concat(shuffle(tiers.hard, rng));

    var uniqueIds = {};
    ordered.forEach(function (q) { uniqueIds[q.id] = true; });
    if (ordered.length !== cfg.examSize || Object.keys(uniqueIds).length !== cfg.examSize) {
      throw new Error('Phát hiện trùng hoặc sai số lượng câu trong đề thi');
    }

    return ordered.map(function (q, idx) {
      var item = shuffleQuestionOptions(q, rng);
      item.order = idx + 1;
      return item;
    });
  }

  function normCdf(z) {
    var sign = z < 0 ? -1 : 1;
    var x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return 0.5 * (1 + sign * y);
  }

  function ratioToIQ(ratio, ageGroup) {
    var r = Math.max(0, Math.min(1, Number(ratio) || 0));
    var curve = IQ_CURVES[ageGroup ? normalizeAgeGroup(ageGroup) : '11-15'];
    for (var i = 1; i < curve.length; i++) {
      var r0 = curve[i - 1][0], iq0 = curve[i - 1][1];
      var r1 = curve[i][0], iq1 = curve[i][1];
      if (r <= r1) {
        var frac = (r - r0) / (r1 - r0);
        return Math.round(iq0 + frac * (iq1 - iq0));
      }
    }
    return 146;
  }

  function classifyIQ(iq) {
    var n = Number(iq) || 100;
    if (n >= 130) return { vi: 'Xuất sắc vượt trội', en: 'Very Superior', level: 'very-superior' };
    if (n >= 120) return { vi: 'Thông minh vượt trội', en: 'Superior', level: 'superior' };
    if (n >= 110) return { vi: 'Trên mức trung bình', en: 'High Average', level: 'high-average' };
    if (n >= 90)  return { vi: 'Mức trung bình chuẩn', en: 'Average', level: 'average' };
    return { vi: 'Cần rèn luyện thêm tư duy', en: 'Below Average', level: 'below-average' };
  }

  function formatTopPercent(iq) {
    var z = ((Number(iq) || 100) - 100) / 15;
    var cdf = normCdf(z);
    var percentileRank = Math.max(0.1, Math.min(99.9, Math.round(cdf * 1000) / 10));
    var topNumeric = Math.max(0.1, Math.round((100 - percentileRank) * 10) / 10);
    var label = 'Top ' + (topNumeric < 10 ? topNumeric.toFixed(1) : Math.round(topNumeric)) + '%';
    return {
      label: label,
      percentileRank: percentileRank,
      topNumeric: topNumeric
    };
  }

  function taoNhanXet(breakdown, iqScore) {
    var keys = ['spatial', 'logical', 'numerical', 'verbal'];
    var sorted = keys.map(function (k) {
      var b = breakdown[k] || { percent: 0, correct: 0, total: 0 };
      return { key: k, percent: b.percent || 0, name: CATEGORY_META[k].shortVi };
    }).sort(function (a, b) { return b.percent - a.percent; });

    var top1 = sorted[0], top2 = sorted[1];
    var tier;
    if (iqScore >= 130) {
      tier = 'Thí sinh thể hiện năng lực suy luận trừu tượng xuất sắc trên thang ước lượng của bài';
    } else if (iqScore >= 120) {
      tier = 'Thí sinh sở hữu năng lực tư duy phân tích và tổng hợp vượt trội';
    } else if (iqScore >= 110) {
      tier = 'Thí sinh đạt khả năng suy luận và nhận diện quy luật trên mức trung bình chuẩn';
    } else if (iqScore >= 90) {
      tier = 'Thí sinh có nền tảng tư duy logic và xử lý thông tin ổn định ở mức chuẩn chung';
    } else {
      tier = 'Thí sinh bước đầu làm quen với các dạng suy luận trừu tượng và cần rèn luyện thêm phản xạ quy luật';
    }

    if (top1.percent >= 70 && top2.percent >= 65) {
      return tier + ', nổi bật nhất ở nhóm ' + top1.name + ' (' + top1.percent + '%) và ' + top2.name + ' (' + top2.percent + '%).';
    }
    if (top1.percent > 0) {
      return tier + ', với thế mạnh rõ nét nhất thuộc về nhóm ' + top1.name + ' (' + top1.percent + '%).';
    }
    return tier + '.';
  }

  function taoNhanXetEn(breakdown, iqScore) {
    var keys = ['spatial', 'logical', 'numerical', 'verbal'];
    var sorted = keys.map(function (k) {
      var b = (breakdown && breakdown[k]) || { percent: 0, correct: 0, total: 0 };
      return { key: k, percent: b.percent || 0, name: CATEGORY_META[k].en };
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

  function taoMaChungNhan(nowObj) {
    var d = nowObj instanceof Date ? nowObj : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var code = '';
    for (var i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'IQ-' + y + m + day + '-' + code;
  }

  function formatNgayVN(d) {
    var dt = d instanceof Date ? d : new Date();
    return String(dt.getDate()).padStart(2, '0') + '/'
      + String(dt.getMonth() + 1).padStart(2, '0') + '/'
      + dt.getFullYear();
  }

  function resolveDisplayedCorrectKey(q, originalCorrectKey) {
    if (q && q.shuffledCorrectKey) return q.shuffledCorrectKey;
    if (!q || !originalCorrectKey) return '';
    var opts = q.options || [];
    for (var i = 0; i < opts.length; i++) {
      if ((opts[i].origKey || opts[i].key) === originalCorrectKey) {
        return opts[i].key;
      }
    }
    return originalCorrectKey;
  }

  function gradeExam(examQuestions, keyMap, answers, durationSeconds, ageGroup) {
    var ansMap = answers || {};
    var cfg = ageGroup ? getAgeGroupConfig(ageGroup) : { key: '16+', examSeconds: EXAM_SECONDS };
    var breakdown = {
      spatial:   { correct: 0, total: 0, percent: 0 },
      logical:   { correct: 0, total: 0, percent: 0 },
      numerical: { correct: 0, total: 0, percent: 0 },
      verbal:    { correct: 0, total: 0, percent: 0 }
    };

    var rawCorrect = 0;
    var weightedScore = 0;
    var maxWeighted = 0;
    var details = [];

    (examQuestions || []).forEach(function (q, idx) {
      var w = DIFF_WEIGHTS[q.difficulty] || 1.0;
      maxWeighted += w;
      var cat = breakdown[q.category] ? q.category : 'logical';
      breakdown[cat].total += 1;

      var userChoice = Array.isArray(ansMap) ? ansMap[idx] : ansMap[q.id];
      var origAns = keyMap ? (keyMap[q.id] && keyMap[q.id].a ? keyMap[q.id].a : keyMap[q.id]) : '';
      var expectedKey = resolveDisplayedCorrectKey(q, origAns);
      var isCorrect = !!userChoice && !!expectedKey && userChoice === expectedKey;

      if (isCorrect) {
        rawCorrect += 1;
        weightedScore += w;
        breakdown[cat].correct += 1;
      }
      details.push({
        order: q.order || (idx + 1),
        id: q.id,
        category: q.category,
        difficulty: q.difficulty,
        userAnswer: userChoice || '',
        correctAnswer: expectedKey,
        isCorrect: isCorrect
      });
    });

    Object.keys(breakdown).forEach(function (k) {
      var b = breakdown[k];
      b.percent = b.total ? Math.round((b.correct / b.total) * 100) : 0;
    });

    var ratio = maxWeighted > 0 ? (weightedScore / maxWeighted) : 0;
    var iqScore = ratioToIQ(ratio, ageGroup);
    var iqDisplay = iqScore >= 145 ? '145+' : String(iqScore);
    var cls = classifyIQ(iqScore);
    var pct = formatTopPercent(iqScore);
    var comment = taoNhanXet(breakdown, iqScore);
    var commentEn = taoNhanXetEn(breakdown, iqScore);
    var maxSec = cfg.examSeconds || EXAM_SECONDS;
    var dur = Math.max(0, Math.min(maxSec, Math.round(Number(durationSeconds) || 0)));

    return {
      nhomTuoi: ageGroup ? normalizeAgeGroup(ageGroup) : '',
      iqScore: iqScore,
      iqDisplay: iqDisplay,
      xepLoaiVi: cls.vi,
      xepLoaiEn: cls.en,
      level: cls.level,
      phanTramVuot: pct.label,
      percentileRank: pct.percentileRank,
      soDung: rawCorrect,
      tongCau: (examQuestions || []).length,
      diemTrongSo: Math.round(weightedScore * 100) / 100,
      diemToiDaTrongSo: Math.round(maxWeighted * 100) / 100,
      thoiGianGiay: dur,
      chiTiet: breakdown,
      nhanXet: comment,
      nhanXetEn: commentEn,
      details: details
    };
  }

  var api = {
    AGE_GROUP_ORDER: AGE_GROUP_ORDER,
    AGE_GROUPS: AGE_GROUPS,
    normalizeAgeGroup: normalizeAgeGroup,
    getAgeGroupConfig: getAgeGroupConfig,
    EXAM_SIZE: EXAM_SIZE,
    EXAM_MINUTES: EXAM_MINUTES,
    EXAM_SECONDS: EXAM_SECONDS,
    EXAM_QUOTA: EXAM_QUOTA,
    DIFF_WEIGHTS: DIFF_WEIGHTS,
    CATEGORY_META: CATEGORY_META,
    SEEN_STORAGE_KEY: SEEN_STORAGE_KEY,
    SEEN_STORAGE_PREFIX: SEEN_STORAGE_PREFIX,
    chuanHoaHoTen: chuanHoaHoTen,
    readSeenIds: readSeenIds,
    recordSeenIds: recordSeenIds,
    generateExam: generateExam,
    gradeExam: gradeExam,
    ratioToIQ: ratioToIQ,
    classifyIQ: classifyIQ,
    formatTopPercent: formatTopPercent,
    taoNhanXet: taoNhanXet,
    taoNhanXetEn: taoNhanXetEn,
    taoMaChungNhan: taoMaChungNhan,
    formatNgayVN: formatNgayVN
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IQEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
