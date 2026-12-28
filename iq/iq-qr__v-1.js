/* =====================================================================
   IQ ASSESSMENT - SELF-CONTAINED ISO/IEC 18004 QR CODE ENCODER
   Byte-mode, Error Correction Level M, Versions 1..8 (up to 152 bytes).
   Zero external library dependencies; outputs crisp SVG & bit matrix.
   ===================================================================== */
(function (root) {
  'use strict';

  // GF(256) with primitive polynomial 0x11D
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    var g = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(g.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], factor);
      }
      g = next;
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGeneratorPoly(ecLen);
    var res = data.slice();
    for (var i = 0; i < ecLen; i++) res.push(0);
    for (var j = 0; j < data.length; j++) {
      var coef = res[j];
      if (coef !== 0) {
        for (var k = 0; k < gen.length; k++) {
          res[j + k] ^= gfMul(gen[k], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Versions 1..8, ECC Level M specification:
  // [size, totalDataBytes, ecBytesPerBlock, g1Blocks, g1DataBytes, g2Blocks, g2DataBytes, alignPositions]
  var VERSIONS = {
    1: { size: 21, cap: 14, ec: 10, b1: 1, d1: 16, b2: 0, d2: 0, align: [] },
    2: { size: 25, cap: 26, ec: 16, b1: 1, d1: 28, b2: 0, d2: 0, align: [6, 18] },
    3: { size: 29, cap: 42, ec: 26, b1: 1, d1: 44, b2: 0, d2: 0, align: [6, 22] },
    4: { size: 33, cap: 62, ec: 18, b1: 2, d1: 32, b2: 0, d2: 0, align: [6, 26] },
    5: { size: 37, cap: 84, ec: 24, b1: 2, d1: 43, b2: 0, d2: 0, align: [6, 30] },
    6: { size: 41, cap: 106, ec: 16, b1: 4, d1: 27, b2: 0, d2: 0, align: [6, 34] },
    7: { size: 45, cap: 122, ec: 18, b1: 4, d1: 31, b2: 0, d2: 0, align: [6, 22, 38] },
    8: { size: 49, cap: 152, ec: 22, b1: 2, d1: 38, b2: 2, d2: 39, align: [6, 24, 42] }
  };

  function utf8Bytes(str) {
    var out = [];
    var s = String(str || '');
    if (typeof TextEncoder !== 'undefined') {
      var arr = new TextEncoder().encode(s);
      for (var i = 0; i < arr.length; i++) out.push(arr[i]);
      return out;
    }
    for (var j = 0; j < s.length; j++) {
      var c = s.charCodeAt(j);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function buildCodewords(bytes, spec) {
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    }
    // Byte mode indicator (0100) + 8-bit length (for V1..V9)
    pushBits(4, 4);
    pushBits(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    var totalDataCodewords = spec.b1 * spec.d1 + spec.b2 * spec.d2;
    var maxBits = totalDataCodewords * 8;
    var termLen = Math.min(4, maxBits - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);
    var padBytes = [0xec, 0x11];
    var pi = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[pi % 2], 8);
      pi++;
    }
    var data = [];
    for (var k = 0; k < bits.length; k += 8) {
      var b = 0;
      for (var m = 0; m < 8; m++) b = (b << 1) | bits[k + m];
      data.push(b);
    }

    // Split into blocks and compute ECC
    var dataBlocks = [], ecBlocks = [], offset = 0;
    for (var b1 = 0; b1 < spec.b1; b1++) {
      var blk1 = data.slice(offset, offset + spec.d1);
      offset += spec.d1;
      dataBlocks.push(blk1);
      ecBlocks.push(rsEncode(blk1, spec.ec));
    }
    for (var b2 = 0; b2 < spec.b2; b2++) {
      var blk2 = data.slice(offset, offset + spec.d2);
      offset += spec.d2;
      dataBlocks.push(blk2);
      ecBlocks.push(rsEncode(blk2, spec.ec));
    }
    // Interleave data then ECC
    var interleaved = [];
    var maxD = Math.max(spec.d1, spec.d2);
    for (var idx = 0; idx < maxD; idx++) {
      for (var bi = 0; bi < dataBlocks.length; bi++) {
        if (idx < dataBlocks[bi].length) interleaved.push(dataBlocks[bi][idx]);
      }
    }
    for (var ei = 0; ei < spec.ec; ei++) {
      for (var ej = 0; ej < ecBlocks.length; ej++) {
        interleaved.push(ecBlocks[ej][ei]);
      }
    }
    return interleaved;
  }

  function makeMatrix(size) {
    var mod = new Array(size);
    var fn = new Array(size);
    for (var r = 0; r < size; r++) {
      mod[r] = new Array(size).fill(0);
      fn[r] = new Array(size).fill(false);
    }
    return { mod: mod, fn: fn, size: size };
  }

  function setMod(m, r, c, dark, isFn) {
    if (r < 0 || c < 0 || r >= m.size || c >= m.size) return;
    m.mod[r][c] = dark ? 1 : 0;
    if (isFn) m.fn[r][c] = true;
  }

  function placeFinder(m, r0, c0) {
    for (var dr = -1; dr <= 7; dr++) {
      for (var dc = -1; dc <= 7; dc++) {
        var r = r0 + dr, c = c0 + dc;
        if (r < 0 || c < 0 || r >= m.size || c >= m.size) continue;
        var inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        var dark = false;
        if (inOuter) {
          if (dr === 0 || dr === 6 || dc === 0 || dc === 6) dark = true;
          else if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) dark = true;
        }
        setMod(m, r, c, dark, true);
      }
    }
  }

  function placeAlignment(m, pos) {
    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var r = pos[i], c = pos[j];
        if (m.fn[r][c]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var d = Math.max(Math.abs(dr), Math.abs(dc));
            setMod(m, r + dr, c + dc, d === 2 || d === 0, true);
          }
        }
      }
    }
  }

  function placeTimingAndFormatReserve(m, version) {
    var s = m.size;
    for (var i = 8; i < s - 8; i++) {
      setMod(m, 6, i, i % 2 === 0, true);
      setMod(m, i, 6, i % 2 === 0, true);
    }
    setMod(m, s - 8, 8, true, true); // dark module
    for (var k = 0; k < 9; k++) {
      if (k !== 6) {
        m.fn[8][k] = true;
        m.fn[k][8] = true;
      }
    }
    for (var t = 0; t < 8; t++) {
      m.fn[8][s - 1 - t] = true;
      m.fn[s - 1 - t][8] = true;
    }
    // Version info only needed for version >= 7
    if (version >= 7) {
      var vInfo = version === 7 ? 0x07c94 : 0x085bc; // BCH(18,6) for 7 & 8
      for (var b = 0; b < 18; b++) {
        var bit = (vInfo >> b) & 1;
        var a = Math.floor(b / 3), b2 = b % 3;
        setMod(m, a, s - 11 + b2, bit, true);
        setMod(m, s - 11 + b2, a, bit, true);
      }
    }
  }

  function placeDataBits(m, codewords) {
    var bits = [];
    for (var i = 0; i < codewords.length; i++) {
      for (var b = 7; b >= 0; b--) bits.push((codewords[i] >> b) & 1);
    }
    var bi = 0;
    var s = m.size;
    var up = true;
    for (var right = s - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var step = 0; step < s; step++) {
        var r = up ? (s - 1 - step) : step;
        for (var colOffset = 0; colOffset < 2; colOffset++) {
          var c = right - colOffset;
          if (!m.fn[r][c]) {
            m.mod[r][c] = bi < bits.length ? bits[bi++] : 0;
          }
        }
      }
      up = !up;
    }
  }

  function applyMask(m, maskIdx) {
    var s = m.size;
    var conds = [
      function (r, c) { return (r + c) % 2 === 0; },
      function (r) { return r % 2 === 0; },
      function (r, c) { return c % 3 === 0; },
      function (r, c) { return (r + c) % 3 === 0; },
      function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
      function (r, c) { return ((r * c) % 2 + (r * c) % 3) === 0; },
      function (r, c) { return (((r * c) % 2 + (r * c) % 3) % 2) === 0; },
      function (r, c) { return (((r + c) % 2 + (r * c) % 3) % 2) === 0; }
    ];
    var fn = conds[maskIdx];
    for (var r = 0; r < s; r++) {
      for (var c = 0; c < s; c++) {
        if (!m.fn[r][c] && fn(r, c)) m.mod[r][c] ^= 1;
      }
    }
  }

  function writeFormatBits(m, maskIdx) {
    // ECC Level M = 00 -> 15-bit BCH + mask 0x5412
    var data = (0 << 3) | maskIdx; // M is 00
    var rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537);
    var bits = ((data << 10) | rem) ^ 0x5412;
    var s = m.size;
    for (var b = 0; b < 15; b++) {
      var dark = (bits >> b) & 1;
      // Copy 1 (top-left finder perimeter)
      if (b < 6) m.mod[b][8] = dark;
      else if (b === 6) m.mod[7][8] = dark;
      else if (b === 7) m.mod[8][8] = dark;
      else if (b === 8) m.mod[8][7] = dark;
      else m.mod[8][14 - b] = dark;

      // Copy 2 (top-right horizontal & bottom-left vertical)
      if (b < 8) m.mod[8][s - 1 - b] = dark;
      else m.mod[s - 15 + b][8] = dark;
    }
  }

  function penaltyScore(mod) {
    var s = mod.length, score = 0;
    // Rule 1 & 3
    for (var r = 0; r < s; r++) {
      var runR = 1, runC = 1;
      for (var c = 1; c < s; c++) {
        if (mod[r][c] === mod[r][c - 1]) runR++;
        else { if (runR >= 5) score += runR - 2; runR = 1; }
        if (mod[c][r] === mod[c - 1][r]) runC++;
        else { if (runC >= 5) score += runC - 2; runC = 1; }
      }
      if (runR >= 5) score += runR - 2;
      if (runC >= 5) score += runC - 2;
    }
    // Rule 2: 2x2 blocks
    var darkCount = 0;
    for (var r2 = 0; r2 < s; r2++) {
      for (var c2 = 0; c2 < s; c2++) {
        darkCount += mod[r2][c2];
        if (r2 < s - 1 && c2 < s - 1) {
          var v = mod[r2][c2];
          if (v === mod[r2][c2 + 1] && v === mod[r2 + 1][c2] && v === mod[r2 + 1][c2 + 1]) score += 3;
        }
      }
    }
    var pct = Math.abs((darkCount * 100) / (s * s) - 50);
    score += Math.floor(pct / 5) * 10;
    return score;
  }

  function cloneMod(mod) {
    return mod.map(function (row) { return row.slice(); });
  }

  function encode(text) {
    var bytes = utf8Bytes(text);
    var ver = 0;
    for (var v = 1; v <= 8; v++) {
      if (bytes.length <= VERSIONS[v].cap) { ver = v; break; }
    }
    if (!ver) {
      bytes = bytes.slice(0, VERSIONS[8].cap);
      ver = 8;
    }
    var spec = VERSIONS[ver];
    var cw = buildCodewords(bytes, spec);
    var base = makeMatrix(spec.size);
    placeFinder(base, 0, 0);
    placeFinder(base, 0, spec.size - 7);
    placeFinder(base, spec.size - 7, 0);
    placeAlignment(base, spec.align);
    placeTimingAndFormatReserve(base, ver);
    placeDataBits(base, cw);

    var bestMod = null, bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var cand = { size: base.size, fn: base.fn, mod: cloneMod(base.mod) };
      applyMask(cand, mask);
      writeFormatBits(cand, mask);
      var sc = penaltyScore(cand.mod);
      if (sc < bestScore) { bestScore = sc; bestMod = cand.mod; }
    }
    return { size: spec.size, version: ver, modules: bestMod };
  }

  function toSvg(text, opts) {
    opts = opts || {};
    var qr = encode(text);
    var qz = opts.quiet != null ? opts.quiet : 2;
    var fg = opts.fg || '#1B365D';
    var bg = opts.bg || '#FFFFFF';
    var dim = qr.size + qz * 2;
    var paths = [];
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          paths.push('M' + (c + qz) + ',' + (r + qz) + 'h1v1h-1z');
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim
      + '" shape-rendering="crispEdges" role="img" aria-label="QR Code">'
      + '<rect width="' + dim + '" height="' + dim + '" fill="' + bg + '"/>'
      + '<path d="' + paths.join('') + '" fill="' + fg + '"/></svg>';
  }

  var api = { encode: encode, toSvg: toSvg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IQQr = api;
})(typeof window !== 'undefined' ? window : globalThis);
