// 附加功能 04：账号级「追剧/收藏」与「喜欢/爱心」与红果 App 双向同步。
// 网页端收藏/点赞按钮本身只弹下载 App 二维码，无写入接口；本模块读取 GM_cookie 获取网页登录态，
// 复用原版 signer74532 签名算法（源码自原版逐字复制，未改动原版文件）调用 App 接口读写账号状态。
// 需支持 GM_cookie 的脚本管理器（Tampermonkey / ScriptCat），且需先在红果网页登录账号。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  var W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var API_BASE = 'https://api5-normal-sinfonlinea.fqnovel.com';
  var deviceId = '4465539348203307';
  var installId = '4465539348207403';
  var cdid = '4e27a50b-3fb6-4d8c-9a20-f7e2c6d9e5b1';
  var openudid = 'a1b2c3d4e5f60718';
  var prof = { channel: 'xiaomi_1967_64', model: '23127PN0CC', brand: 'Xiaomi', osVersion: '14', osApi: '34', resolution: '1200*2670', dpi: '460', versionCode: '74532', romVersion: 'miui_V140_V14.0.27.0.TMRCNXM' };

  // ---- 与原版一致的 signer74532（从 upstream 逐字复制） ----
  function rotateLeft(value, shiftBits) {
    return value << shiftBits | value >>> 32 - shiftBits;
  }
  function addUnsigned(left, right) {
    return left + right >>> 0;
  }
  function f(x, y, z) {
    return x & y | ~x & z;
  }
  function g(x, y, z) {
    return x & z | y & ~z;
  }
  function h(x, y, z) {
    return x ^ y ^ z;
  }
  function i(x, y, z) {
    return y ^ (x | ~z);
  }
  function ff(a, b, c, d, x, s, ac) {
    return addUnsigned(rotateLeft(addUnsigned(a, addUnsigned(addUnsigned(f(b, c, d), x), ac)), s), b);
  }
  function gg(a, b, c, d, x, s, ac) {
    return addUnsigned(rotateLeft(addUnsigned(a, addUnsigned(addUnsigned(g(b, c, d), x), ac)), s), b);
  }
  function hh(a, b, c, d, x, s, ac) {
    return addUnsigned(rotateLeft(addUnsigned(a, addUnsigned(addUnsigned(h(b, c, d), x), ac)), s), b);
  }
  function ii(a, b, c, d, x, s, ac) {
    return addUnsigned(rotateLeft(addUnsigned(a, addUnsigned(addUnsigned(i(b, c, d), x), ac)), s), b);
  }
  function convertToWordArray(bytes) {
    const wordCount = Math.ceil((bytes.length + 9) / 64) * 16;
    const words = new Array(wordCount).fill(0);
    for (let byteIndex = 0; byteIndex < bytes.length; byteIndex++) {
      const wordIndex = Math.floor(byteIndex / 4);
      const bytePosition = byteIndex % 4 * 8;
      words[wordIndex] = words[wordIndex] | bytes[byteIndex] << bytePosition;
    }
    const paddingWordIndex = Math.floor(bytes.length / 4);
    const paddingBytePosition = bytes.length % 4 * 8;
    words[paddingWordIndex] = words[paddingWordIndex] | 128 << paddingBytePosition;
    words[wordCount - 2] = bytes.length << 3;
    words[wordCount - 1] = bytes.length >>> 29;
    return words;
  }
  function wordToHex(value) {
    let hex2 = "";
    for (let byteIndex = 0; byteIndex < 4; byteIndex++) {
      const byte = value >>> byteIndex * 8 & 255;
      hex2 += byte.toString(16).padStart(2, "0");
    }
    return hex2;
  }
  function md5(input) {
    const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
    const words = convertToWordArray(bytes);
    let a = 1732584193;
    let b = 4023233417;
    let c = 2562383102;
    let d = 271733878;
    for (let k = 0; k < words.length; k += 16) {
      const aa = a;
      const bb = b;
      const cc = c;
      const dd = d;
      a = ff(a, b, c, d, words[k], 7, 3614090360);
      d = ff(d, a, b, c, words[k + 1], 12, 3905402710);
      c = ff(c, d, a, b, words[k + 2], 17, 606105819);
      b = ff(b, c, d, a, words[k + 3], 22, 3250441966);
      a = ff(a, b, c, d, words[k + 4], 7, 4118548399);
      d = ff(d, a, b, c, words[k + 5], 12, 1200080426);
      c = ff(c, d, a, b, words[k + 6], 17, 2821735955);
      b = ff(b, c, d, a, words[k + 7], 22, 4249261313);
      a = ff(a, b, c, d, words[k + 8], 7, 1770035416);
      d = ff(d, a, b, c, words[k + 9], 12, 2336552879);
      c = ff(c, d, a, b, words[k + 10], 17, 4294925233);
      b = ff(b, c, d, a, words[k + 11], 22, 2304563134);
      a = ff(a, b, c, d, words[k + 12], 7, 1804603682);
      d = ff(d, a, b, c, words[k + 13], 12, 4254626195);
      c = ff(c, d, a, b, words[k + 14], 17, 2792965006);
      b = ff(b, c, d, a, words[k + 15], 22, 1236535329);
      a = gg(a, b, c, d, words[k + 1], 5, 4129170786);
      d = gg(d, a, b, c, words[k + 6], 9, 3225465664);
      c = gg(c, d, a, b, words[k + 11], 14, 643717713);
      b = gg(b, c, d, a, words[k], 20, 3921069994);
      a = gg(a, b, c, d, words[k + 5], 5, 3593408605);
      d = gg(d, a, b, c, words[k + 10], 9, 38016083);
      c = gg(c, d, a, b, words[k + 15], 14, 3634488961);
      b = gg(b, c, d, a, words[k + 4], 20, 3889429448);
      a = gg(a, b, c, d, words[k + 9], 5, 568446438);
      d = gg(d, a, b, c, words[k + 14], 9, 3275163606);
      c = gg(c, d, a, b, words[k + 3], 14, 4107603335);
      b = gg(b, c, d, a, words[k + 8], 20, 1163531501);
      a = gg(a, b, c, d, words[k + 13], 5, 2850285829);
      d = gg(d, a, b, c, words[k + 2], 9, 4243563512);
      c = gg(c, d, a, b, words[k + 7], 14, 1735328473);
      b = gg(b, c, d, a, words[k + 12], 20, 2368359562);
      a = hh(a, b, c, d, words[k + 5], 4, 4294588738);
      d = hh(d, a, b, c, words[k + 8], 11, 2272392833);
      c = hh(c, d, a, b, words[k + 11], 16, 1839030562);
      b = hh(b, c, d, a, words[k + 14], 23, 4259657740);
      a = hh(a, b, c, d, words[k + 1], 4, 2763975236);
      d = hh(d, a, b, c, words[k + 4], 11, 1272893353);
      c = hh(c, d, a, b, words[k + 7], 16, 4139469664);
      b = hh(b, c, d, a, words[k + 10], 23, 3200236656);
      a = hh(a, b, c, d, words[k + 13], 4, 681279174);
      d = hh(d, a, b, c, words[k], 11, 3936430074);
      c = hh(c, d, a, b, words[k + 3], 16, 3572445317);
      b = hh(b, c, d, a, words[k + 6], 23, 76029189);
      a = hh(a, b, c, d, words[k + 9], 4, 3654602809);
      d = hh(d, a, b, c, words[k + 12], 11, 3873151461);
      c = hh(c, d, a, b, words[k + 15], 16, 530742520);
      b = hh(b, c, d, a, words[k + 2], 23, 3299628645);
      a = ii(a, b, c, d, words[k], 6, 4096336452);
      d = ii(d, a, b, c, words[k + 7], 10, 1126891415);
      c = ii(c, d, a, b, words[k + 14], 15, 2878612391);
      b = ii(b, c, d, a, words[k + 5], 21, 4237533241);
      a = ii(a, b, c, d, words[k + 12], 6, 1700485571);
      d = ii(d, a, b, c, words[k + 3], 10, 2399980690);
      c = ii(c, d, a, b, words[k + 10], 15, 4293915773);
      b = ii(b, c, d, a, words[k + 1], 21, 2240044497);
      a = ii(a, b, c, d, words[k + 8], 6, 1873313359);
      d = ii(d, a, b, c, words[k + 15], 10, 4264355552);
      c = ii(c, d, a, b, words[k + 6], 15, 2734768916);
      b = ii(b, c, d, a, words[k + 13], 21, 1309151649);
      a = ii(a, b, c, d, words[k + 4], 6, 4149444226);
      d = ii(d, a, b, c, words[k + 11], 10, 3174756917);
      c = ii(c, d, a, b, words[k + 2], 15, 718787259);
      b = ii(b, c, d, a, words[k + 9], 21, 3951481745);
      a = addUnsigned(a, aa);
      b = addUnsigned(b, bb);
      c = addUnsigned(c, cc);
      d = addUnsigned(d, dd);
    }
    return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
  }
  function rotl(value, shift) {
    const normalizedShift = shift & 31;
    return value << normalizedShift | value >>> 32 - normalizedShift;
  }
  function p0(value) {
    return value ^ rotl(value, 9) ^ rotl(value, 17);
  }
  function p1(value) {
    return value ^ rotl(value, 15) ^ rotl(value, 23);
  }
  function sm3(input) {
    const inputLength = input.length;
    const paddedLength = Math.ceil((inputLength + 9) / 64) * 64;
    const message = new Uint8Array(paddedLength);
    message.set(input);
    message[inputLength] = 128;
    const bitLength = BigInt(inputLength) * 8n;
    for (let i2 = 0; i2 < 8; i2++) {
      message[paddedLength - 1 - i2] = Number(bitLength >> BigInt(i2 * 8) & 0xffn);
    }
    const dataView = new DataView(message.buffer);
    const state = new Uint32Array([
      1937774191,
      1226093241,
      388252375,
      3666478592,
      2842636476,
      372324522,
      3817729613,
      2969243214
    ]);
    const words = new Uint32Array(68);
    const expandedWords = new Uint32Array(64);
    for (let block = 0; block < message.length / 64; block++) {
      const start = block * 64;
      for (let i2 = 0; i2 < 16; i2++) {
        words[i2] = dataView.getUint32(start + i2 * 4, false);
      }
      for (let i2 = 16; i2 < 68; i2++) {
        words[i2] = p1(words[i2 - 16] ^ words[i2 - 9] ^ rotl(words[i2 - 3], 15)) ^ rotl(words[i2 - 13], 7) ^ words[i2 - 6];
      }
      for (let i2 = 0; i2 < 64; i2++) {
        expandedWords[i2] = words[i2] ^ words[i2 + 4];
      }
      let a = state[0];
      let b = state[1];
      let c = state[2];
      let d = state[3];
      let e = state[4];
      let f2 = state[5];
      let g2 = state[6];
      let h2 = state[7];
      for (let i2 = 0; i2 < 64; i2++) {
        const t = i2 <= 15 ? 2043430169 : 2055708042;
        const ss1 = rotl(rotl(a, 12) + e + rotl(t, i2), 7);
        const ss2 = ss1 ^ rotl(a, 12);
        const tt1 = (i2 <= 15 ? a ^ b ^ c : a & b | a & c | b & c) + d + ss2 + expandedWords[i2];
        const tt2 = (i2 <= 15 ? e ^ f2 ^ g2 : e & f2 | ~e & g2) + h2 + ss1 + words[i2];
        d = c;
        c = rotl(b, 9);
        b = a;
        a = tt1;
        h2 = g2;
        g2 = rotl(f2, 19);
        f2 = e;
        e = p0(tt2);
      }
      state[0] = state[0] ^ a;
      state[1] = state[1] ^ b;
      state[2] = state[2] ^ c;
      state[3] = state[3] ^ d;
      state[4] = state[4] ^ e;
      state[5] = state[5] ^ f2;
      state[6] = state[6] ^ g2;
      state[7] = state[7] ^ h2;
    }
    const result = new Uint8Array(32);
    for (let i2 = 0; i2 < state.length; i2++) {
      const word = state[i2];
      result[i2 * 4] = word >>> 24;
      result[i2 * 4 + 1] = word >>> 16;
      result[i2 * 4 + 2] = word >>> 8;
      result[i2 * 4 + 3] = word;
    }
    return result;
  }
  function b64encode(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 32768;
    const chunks = [];
    for (let i2 = 0; i2 < bytes.length; i2 += chunkSize) {
      chunks.push(
        String.fromCharCode(...bytes.subarray(i2, i2 + chunkSize))
      );
    }
    return btoa(chunks.join(""));
  }
  function createSigner74532(deps) {
    const md5Hex = deps.md5;
    const sm3Fn = deps.sm3;
    const te = new TextEncoder();
    const sb = (s) => te.encode(String(s));
    const h2b = (h) => {
      const o = new Uint8Array(h.length >> 1);
      for (let i = 0; i < o.length; i++) o[i] = parseInt(h.substr(i * 2, 2), 16);
      return o;
    };
    const b2h = (u) => {
      let s = "";
      for (let i = 0; i < u.length; i++) s += u[i].toString(16).padStart(2, "0");
      return s;
    };
    const cat = function () {
      let n = 0;
      for (let i = 0; i < arguments.length; i++) n += arguments[i].length;
      const o = new Uint8Array(n);
      let p = 0;
      for (let i = 0; i < arguments.length; i++) {
        o.set(arguments[i], p);
        p += arguments[i].length;
      }
      return o;
    };
    const md5b = (d) => h2b(md5Hex(typeof d === "string" ? sb(d) : d));
    const sm3b = (d) => sm3Fn(typeof d === "string" ? sb(d) : d);
    const le32 = (v) => new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]);
    const getCr = () => {
      try {
        if (typeof crypto !== "undefined" && crypto.getRandomValues) return crypto;
      } catch (e) {}
      return (typeof unsafeWindow !== "undefined" && unsafeWindow.crypto) ? unsafeWindow.crypto : window.crypto;
    };
    const rnd = (n) => {
      const b = new Uint8Array(n);
      getCr().getRandomValues(b);
      return b;
    };
    const ru32 = () => {
      const b = rnd(4);
      return (b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24)) >>> 0;
    };
    const b64 = (u8) => b64encode(u8);
    const encodeComponent = (value) => {
      const raw = sb(value);
      const unreserved = "-_.!~*'()";
      let out = "";
      for (let i = 0; i < raw.length; i++) {
        const c = raw[i];
        if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a) || (c >= 0x30 && c <= 0x39)) out += String.fromCharCode(c);
        else if (unreserved.indexOf(String.fromCharCode(c)) >= 0) out += String.fromCharCode(c);
        else out += "%" + c.toString(16).toUpperCase().padStart(2, "0");
      }
      return out;
    };
    const encodeQuery = (pairs) => pairs.map((p) => encodeComponent(p[0]) + "=" + encodeComponent(p[1])).join("&");

    // ---- f13 常量与算法（gate==12 分支；libmetasec_ml.so @0xA6A60/@0xA6A80）----
    const F13_SEED = 0x9d4a97c2;
    const F13_INITIAL = [0x7aba4fc8, 0x67166507, 0x6403fa00, 0x340f512f, 0x3aab4d10, 0xb31d643a, 0xab4fabed, 0x804b3850];
    const F13_HT = [0xebb64faf, 0x7aadcc2, 0xcf3187bf, 0xe01138ff, 0x6d0bfcff, 0x5a30a3be, 0xb41ad638, 0x34180eb8, 0xf233eb6f, 0xb1a584cc, 0xccc30dc7, 0x47d1db51, 0xd55653de, 0x70a84fa1, 0x57473c12, 0xf76f0288, 0x2c077f0a, 0xda0dcad0, 0xfbb86f6c, 0xfdc4cf00, 0x688a020d, 0xe676c6a6, 0x8cd6338b, 0x1a3c8d0e, 0xcce8b06b, 0x6ad0ed0b, 0xa0522717, 0xdc71ac83, 0x2285db71, 0xd5b4dda6, 0x736f8650, 0x6560306c, 0x617ce2a6, 0xe423417e, 0xa40e143, 0x544e4032, 0x88dffb2a, 0x716c1ae0, 0x4c467a88, 0x5b23bb3, 0xe1d0b866, 0xbaa3dcb8, 0xae3374d3, 0xc3381a50, 0x1702f75b, 0xfe6da368, 0xf0b4cf48, 0x4e0ffbb8, 0x72aad10d, 0x26c53a3d, 0xf2bce0f6, 0xb4557581, 0x4a257fdd, 0x8c3182a2, 0xab0b3b86, 0x3d5dfb14, 0x4f103634, 0xd37b52d7, 0x444eff16, 0xeb0a33d1, 0x6ca86f6e, 0x284ba7, 0x8387cfa, 0x5fb37586];
    const rotr32 = (x, n) => {
      n &= 31;
      x >>>= 0;
      return n ? ((x >>> n) | (x << (32 - n))) >>> 0 : x;
    };
    const rotl32 = (x, n) => {
      n &= 31;
      x >>>= 0;
      return n ? ((x << n) | (x >>> (32 - n))) >>> 0 : x;
    };
    const rbe32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    const wbe32 = (b, o, v) => {
      b[o] = (v >>> 24) & 255;
      b[o + 1] = (v >>> 16) & 255;
      b[o + 2] = (v >>> 8) & 255;
      b[o + 3] = v & 255;
    };
    function sumMd5b(data) {
      let check = 0x20220420;
      for (let i = 0; i < 12 && i < data.length; i++) {
        const byte = data[i];
        const shift = (i & 1) === 0 ? 3 : 5;
        const temp = ((check >>> shift) ^ check) >>> 0;
        if ((i & 1) === 0) check = (byte ^ ((check << 7) >>> 0)) >>> 0;
        else check = ~(byte | ((check << 11) >>> 0)) >>> 0;
        check = (check ^ temp) >>> 0;
      }
      return (((check | 4) ^ 0x01000000) >>> 0);
    }
    function hashF13V5(qh, bm, ts) {
      ts = ts >>> 0;
      const count = (F13_SEED + ts) >>> 0;
      const table = new Array(64);
      for (let i = 0; i < 64; i++) table[i] = rotr32(F13_HT[i], (count + 1) & 255);
      const shift = (count + 2) & 7;
      const pads = [0xfa, 0x45, 0x61, 0xd7];
      const pad = new Uint8Array(4);
      for (let i = 0; i < 4; i++) pad[i] = ((pads[i] | (pads[i] << 8)) >>> shift) & 0xff;
      const data = cat(qh, bm, le32(ts), pad, new Uint8Array([0, 0, 0, 0, 0, 0, 1, 0xa0]));
      const words = new Array(128);
      for (let i = 0; i < 16; i++) words[i] = rbe32(data, i * 4);
      for (let i = 0; i < 112; i++) {
        const x = words[i + 1];
        const y = words[i + 14];
        words[i + 16] = (words[i] + words[i + 9] + (rotl32(x, 14) ^ rotl32(x, 25) ^ (x >>> 3)) + (rotl32(y, 13) ^ rotl32(y, 15) ^ (y >>> 10))) >>> 0;
      }
      const ini = new Array(8);
      for (let i = 0; i < 8; i++) ini[i] = rotr32(F13_INITIAL[i], count & 31);
      let state = ini.slice();
      for (let i = 0; i < 96; i++) {
        const base = (F13_SEED + i) >>> 0;
        const n1 = (((state[4] ^ state[0]) & state[1]) ^ state[4]) >>> 0;
        const x = state[1];
        const n2 = (rotl32(x, 26) ^ rotl32(x, 21) ^ rotl32(x, 7)) >>> 0;
        const n4 = (words[base & 127] + n1 + n2 + table[base & 63] + state[6]) >>> 0;
        const y = state[3];
        const n5 = (rotl32(y, 30) ^ rotl32(y, 19) ^ rotl32(y, 10)) >>> 0;
        const n6 = ((y & state[5]) | ((y | state[5]) & state[2])) >>> 0;
        const old = state[7];
        state = [state[7], state[0], state[1], state[2], state[3], state[4], state[5], state[6]];
        state[7] = (n5 + n6 + n4) >>> 0;
        state[0] = (old + n4) >>> 0;
      }
      const expanded = new Uint8Array(32);
      for (let i = 0; i < 8; i++) wbe32(expanded, i * 4, (state[i] + ini[i]) >>> 0);
      const folded = new Uint8Array(16);
      for (let i = 0; i < 16; i++) folded[i] = expanded[i] ^ expanded[i + 16];
      const tail = ((sumMd5b(folded) | 0x20) >>> 0);
      return cat(folded, le32(tail));
    }
    function getIV(initial, data) {
      let v = initial >>> 0;
      for (let i = 0; i < data.length; i++) {
        const by = data[i];
        if ((i & 1) === 0) v = ((v >>> 4) ^ v ^ ((v << 6) >>> 0) ^ by) >>> 0;
        else v = ~(((v >>> 7) ^ v ^ ((by | ((v << 12) >>> 0)) >>> 0)) >>> 0) >>> 0;
      }
      return v >>> 0;
    }
    function branchIV(qh, bm, ts) {
      let s = getIV(0x20230928, qh);
      s = getIV(s, bm);
      return getIV(s, le32(ts >>> 0));
    }

    // ---- X-Medusa 加密（medusa2.js 同口径：m[24] = bits[31] 完整字节）----
    const SIGN_KEY = h2b("abd3c178a46d39ad4fb312d3d23941c3447c28b7a74153a038708f7aa92f9575");
    const MAGIC16 = h2b("2d4b4fca49750d433fb5ae2c226dcc56");
    const PREFIX5 = new Uint8Array([5, 0, 0, 0]);
    const WIRE = [6, 5, 3, 4, 2, 7, 1, 0];
    const COMPACT = [1, 7, 3, 6, 2, 0, 4, 5];
    const AES_INITIAL = [0xbbb5de72, 0xd4638d5b, 0x92a5f73b, 0x89f8a1c9];
    const AES_CON = [[2, 0, 3, 1], [1, 3, 2, 0], [3, 2, 1, 0], [2, 3, 1, 0]];
    const AES_ORDER = [
      [0, 9, 14, 15, 4, 13, 2, 7, 8, 1, 6, 3, 12, 5, 10, 11],
      [0, 9, 14, 11, 4, 13, 2, 3, 8, 1, 6, 15, 12, 5, 10, 7],
      [0, 9, 14, 3, 4, 13, 2, 15, 8, 1, 6, 11, 12, 5, 10, 7],
      [0, 9, 14, 15, 4, 13, 2, 3, 8, 1, 6, 11, 12, 5, 10, 7]
    ];
    const SBOX = h2b("53290fe9e51f316f90f74a7e034d367784ab49237cd0135cdc632c322fd3be0e2624a417ecd9151a7ff64f60730a87f9445ec6ada2f865d22b696c4188f24c0df37b75510b939f6bc2fe6883e68bc8c722181ba0bdb08c9871b50c9a16b46eea8eed20ba4b8a14e0fcf1468dbbef05a93e5a9d7dcf06898635c1fd99f5de287a80c594daaab19b6279fbd75070cb52eb2555c456e39e7839853874e2f0013ac0b64742d8ca10e4b79c955de8b843ce4ed464a6a72ed508091c92e7b3eedd1e1dd12afac321618fa3d65f9167c982f43d66a53c6a1997585b346dbf9672ff37cdbc073b2dae11453304df00815476b2a13fccdb30b957a8acafe127400248591238922563e36406d37a24100b7902a028044e218453c2a399199c9d13dc40c55ba67e502273850ebdc1a2e2188b8f2d9e3cb909b8c46a2a9f4a6dd93007eafa65b7b3a881aa908cc74f0ad76bbbb58617c37012ca05a469fd44e62eecf1e4272ce860c0ae5eadf99b20d8f0234174006f3f110d7657d01645d4eff8f71471cbfe1cb2f52648727bf3c9de55153e031b4d61757db63dbf7782eeafe9018a8891362fb14759ac32bab03b349aeb5a377c5156be4c8dfbe13a684bda39cf836697c894545fe0f2491acea9fc6252f4ff1e0fe72bd2df6e67a7f635e5bcc6d1a5dd951d89960887a18eb40c785cdb1f80ed42299333ab98cdd67f316cd54346585dccd759fb722789b08807cc0fda293f7e5e1819bb0353517020b31d3d00374952bea2c421e862040a9ec892a05b266b7a0d0cc316f483b81af39715657ffe32ad8de0c13077646035236ee5363e5f900e9a7cf850a81cd9960b6df73317226f99eaa6fff15cec34acb98246639b918ab2851466a7cdfc4ad1b52c2ae95a58d3734e47ddd5b7560193f644ef9c408b7dee39b4d6aabf4de761e3252d4c7ba3843187745d55e6a5db05d42b45caed43c0c5d0b64bfa9d94a4a9d8f2f0e1a108dcfd288fd2bc1fc7bd675412138169cb09249875ba3b68cfb11180afae104fc9789571c6dfce02413886796ae21e3c488cc21b9f423a066c2eabf98e2fdeeb5776e4f5d09a515ba58cbbab3e37b09fd4f6d9244df80512e84cd7956be301cf64f1429d58577cc241f3a2c655144f81aaf95a4e108da894b38970561ae9002619fbbac91fa922ed202bfc62cb08e0de2a7f3631435f8b47c8a3c563b4db4071ce74c46da6fa696a9e282d1e825d663b93bfd56c48dce1884bb10fccea063929f746443fd830a4232e53da21a1f2d1bdfebc3a02c10a1b8ad31d04fd616590d272ac737e98eb33af60528716bee78ec0ee8699031177277d9cff32542c67caf5f44591681335ae0e178f3409a7803db83892dde5b9b7f0c750e24aef077badd678a09b850b84ec1597e4963cb5e675df1c0d6fb618496ecd76c35c798325590c2fb27a5e");
    const SIGK = SIGN_KEY;
    const KEY_AES = md5b(SIGK.subarray(0, 16));
    const IV_AES = md5b(SIGK.subarray(16));
    const dbl8 = (v) => (((v << 1) & 0xff) ^ ((v & 0x80) ? 0x1b : 0)) & 0xff;
    const rol8 = (v, n) => {
      n &= 7;
      return n ? (((v << n) | (v >> (8 - n))) & 0xff) : (v & 0xff);
    };
    class Aes74532 {
      constructor(key, ts) {
        const w = ts & 3;
        this.sbox = SBOX.subarray(w * 256, w * 256 + 256);
        this.con = AES_CON[w];
        this.order = AES_ORDER[w];
        const ini = AES_INITIAL[w];
        const exp = new Uint8Array(48);
        const ib = le32(ini);
        for (let o = 0; o < 4; o++) exp.set(ib, o * 4);
        for (let i = 0; i < 16; i++) exp[i] ^= key[i];
        let rot = 8;
        for (let i = 4; i < 12; i++) {
          const at = 4 * (i - 1);
          let a = exp[at], b = exp[at + 1], c = exp[at + 2], d = exp[at + 3];
          if ((i & 3) === 0) {
            const mixed = ((ini >>> (rot & 24)) ^ this.sbox[b]) & 0xff;
            b = this.sbox[c];
            c = this.sbox[d];
            d = this.sbox[a];
            a = mixed;
          }
          rot = (rot + 2) >>> 0;
          exp[at + 4] = a ^ exp[at - 12];
          exp[at + 5] = b ^ exp[at - 11];
          exp[at + 6] = c ^ exp[at - 10];
          exp[at + 7] = d ^ exp[at - 9];
        }
        this.keys = [];
        for (let i = 0; i < 12; i++) this.keys.push(exp.subarray(i * 4, i * 4 + 4));
      }
      addcon(rows, start) {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) rows[r][c] ^= this.keys[start + r][this.con[c]];
      }
      block(value) {
        const rows = [];
        for (let r = 0; r < 4; r++) rows.push([value[r * 4], value[r * 4 + 1], value[r * 4 + 2], value[r * 4 + 3]]);
        this.addcon(rows, 0);
        for (const rnd of [1, 2]) {
          for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) rows[r][c] = this.sbox[rows[r][c]];
          const prev = rows.map((r) => r.slice());
          for (let r = 0; r < 4; r++) rows[r] = prev[this.con[r]].slice();
          const flat = [];
          for (let i = 0; i < 16; i++) flat.push(rows[(i / 4) | 0][i % 4]);
          for (let i = 0; i < 16; i++) rows[(i / 4) | 0][i % 4] = flat[this.order[i]];
          if (rnd === 1) {
            for (let r = 0; r < 4; r++) {
              const p = rows[r].slice();
              rows[r] = [0, 1, 2, 3].map((c) => p[this.con[c]]);
            }
            for (let c = 0; c < 4; c++) {
              const s = rows[0][c] ^ rows[1][c] ^ rows[2][c] ^ rows[3][c];
              const f0 = rows[0][c];
              rows[0][c] ^= s ^ dbl8(rows[0][c] ^ rows[1][c]);
              rows[1][c] ^= s ^ dbl8(rows[1][c] ^ rows[2][c]);
              rows[2][c] ^= s ^ dbl8(rows[2][c] ^ rows[3][c]);
              rows[3][c] ^= s ^ dbl8(rows[3][c] ^ f0);
            }
          }
          this.addcon(rows, rnd * 4);
        }
        const out = new Uint8Array(16);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r * 4 + c] = rows[r][c] ^ this.keys[4 + r][c];
        return out;
      }
    }
    function fwdByte(value, d0, d1) {
      let m = (rol8(value, 4) + d0) & 0xff;
      m = ((~m & 0xff) ^ d1) & 0xff;
      m = (rol8(m, 3) + d1) & 0xff;
      m = (m ^ d0) & 0xff;
      return ~m & 0xff;
    }
    function xmxor(data, key) {
      const n = data.length;
      const e = new Uint8Array(n);
      for (let i = 0; i < n; i++) {
        const at = (i * 4) & 28;
        e[n - 1 - i] = fwdByte(data[i], key[at], key[at + 1]);
      }
      const last = e[n - 1] ^ e[n - 2];
      const first = e[0];
      e[0] = ((~last & 0xff) + first) & 0xff;
      e[1] = (((e[0] ^ e[n - 1] ^ 0xfe) + e[1]) & 0xff);
      e[2] = (e[2] + (((last - first) & 0xff) ^ rol8(e[1], 3) ^ 2)) & 0xff;
      for (let i = 0; i < n - 4; i++) {
        const t = (rol8(e[i + 2], 3) ^ e[i + 1] ^ ((i + 3) & 0xff)) & 0xff;
        e[i + 3] = ((~t & 0xff) + e[i + 3]) & 0xff;
      }
      e[n - 1] ^= e[n - 2];
      let total = 0;
      for (let i = 1; i < n; i++) total = (total + e[i]) & 0xff;
      e[0] = ((e[0] ^ e[1]) + total) & 0xff;
      return e;
    }
    function seedBytes(nonce) {
      const high = (nonce >>> 16) & 0xff;
      const sw = (((high << 11) | ((nonce >>> 24) & 0xff)) ^ (high >>> 5) ^ high) >>> 0;
      return le32(~sw >>> 0);
    }
    function encrypt(message, opts) {
      const ts = opts.ts >>> 0;
      const nonce = opts.nonce >>> 0;
      const flags = opts.flags || new Uint8Array(8);
      const seedHash = sm3b(cat(SIGK, le32(nonce), SIGK));
      const seed = seedBytes(nonce);
      const xm = xmxor(message, seedHash);
      const tr = cat(flags, xm);
      tr.reverse();
      for (let i = 0; i < tr.length; i++) tr[i] ^= seed[3 - (i & 3)];
      const src = cat(opts.head9, tr, new Uint8Array([(nonce >>> 16) & 0xff, (nonce >>> 24) & 0xff]));
      const plain = new Uint8Array(31);
      for (let idx = 0; idx < 31; idx++) {
        let v = 0;
        for (let p = 0; p < 8; p++) v |= ((src[idx * 8 + p] >> WIRE[p]) & 1) << COMPACT[p];
        plain[idx] = v;
      }
      const pl32 = cat(plain, new Uint8Array([1]));
      const v = new Aes74532(KEY_AES, ts);
      const head = new Uint8Array(16);
      for (let j = 0; j < 16; j++) head[j] = pl32[j] ^ IV_AES[j];
      const first = v.block(head);
      const tail = new Uint8Array(16);
      for (let j = 0; j < 16; j++) tail[j] = pl32[16 + j] ^ first[j];
      const second = v.block(tail);
      const bits = cat(first, second);
      const out = src.slice();
      for (let idx = 0; idx < 31; idx++) {
        for (let p = 0; p < 8; p++) {
          const at = idx * 8 + p;
          const bit = (bits[idx] >>> COMPACT[p]) & 1;
          out[at] = ((out[at] & ~(1 << WIRE[p])) | (bit << WIRE[p])) & 0xff;
        }
      }
      const base = cat(PREFIX5, MAGIC16);
      const tsb = le32(ts);
      const prefix = new Uint8Array(20);
      for (let i = 0; i < 20; i++) prefix[i] = base[i] ^ tsb[i & 3];
      return cat(prefix, new Uint8Array([nonce & 0xff, (nonce >>> 8) & 0xff, 0, 1]), new Uint8Array([bits[31] & 0xff]), out);
    }

    // ---- X-Helios（srv_post74532.js 同口径）----
    const M64 = (1n << 64n) - 1n;
    const rotr64 = (v, n) => {
      n %= 64n;
      return ((v >> n) | (v << (64n - n))) & M64;
    };
    const rdc64 = (b, o) => {
      let v = 0n;
      for (let i = 7; i >= 0; i--) v = (v << 8n) | BigInt(b[o + i]);
      return v;
    };
    const wrc64 = (v, b, o) => {
      for (let i = 0; i < 8; i++) b[o + i] = Number((v >> BigInt(8 * i)) & 0xffn);
    };
    function expandHT(h) {
      const ht = new Uint8Array(288);
      for (let i = 0; i < 32; i++) ht[i] = h.charCodeAt(i) & 0xff;
      let b0 = rdc64(ht, 0), b8 = rdc64(ht, 8);
      const t = [rdc64(ht, 0), rdc64(ht, 8), rdc64(ht, 16), rdc64(ht, 24)];
      t.shift();
      t.shift();
      for (let i = 0; i < 0x22; i++) {
        let x8 = rotr64(b8, 8n);
        x8 = (x8 + b0) & M64;
        x8 ^= BigInt(i);
        t.push(x8);
        x8 = (x8 ^ rotr64(b0, 61n)) & M64;
        wrc64(x8, ht, (i + 1) * 8);
        b0 = x8;
        b8 = t[0];
        t.shift();
      }
      return ht;
    }
    function encB(ht, blk, off) {
      let d0 = rdc64(blk, off), d1 = rdc64(blk, off + 8);
      for (let i = 0; i < 0x22; i++) {
        const h = rdc64(ht, i * 8);
        d1 = (h ^ ((d0 + rotr64(d1, 8n)) & M64)) & M64;
        d0 = (d1 ^ rotr64(d0, 61n)) & M64;
      }
      const out = new Uint8Array(16);
      wrc64(d0, out, 0);
      wrc64(d1, out, 8);
      return out;
    }
    function rawH(h, data) {
      const size = data.length;
      const padTo = size + (16 - (size % 16 || 16));
      const ns = padTo <= size ? size + 16 : padTo;
      const pad = ns - size;
      const buf = new Uint8Array(ns);
      buf.fill(pad);
      buf.set(data, 0);
      const ht = expandHT(h);
      const out = new Uint8Array(ns);
      for (let i = 0; i < ns / 16; i++) out.set(encB(ht, buf, i * 16), i * 16);
      return out;
    }
    function helios(kh) {
      const r = rnd(4);
      const mh = md5Hex(cat(r, sb("1967")));
      const d = sb(String(kh) + "-1394812046-1967");
      return b64(cat(r, rawH(mh, d)));
    }

    // ---- 7.4.5.32 模板消息（864B，真机 gate==12 帧）----
    // 已确认可改：f5=device_id、f6=install_id、f12=zigzag(ts)、f17=zigzag(ts)、f13、f14
    const TPL = h2b("0a102d4b4fca49750d433fb5ae2c226dcc56100a1892c2b2a9052204313936372a1032323435363730323032383031333533320a313339343831323034363a08372e342e352e333242147630342e31302e30332d6d6c2d616e64726f696448808cd04052080000000000000000608a9799b20d6a1413453ebdb6561396782a10ecd77ec583e6b30e6f72068647b784339d7a0f088e03100218bee15428f8f1c5aa0d8201194175593357655467786a334a7868584f567966436b5871315988018a9799b20da201046e6f6e65a801e205ba01f50208c602108a80b4fb0a188c80b4fb0a32137630342e31302e30332e30342d627567666978389e284209343937383631383761629002080210041a04313936372210323234353637303230323830313335332a194175593357655467786a334a7868584f567966436b587131593208216e6f7065726d2138efc06c40efc06c480450efc06c5a08216e6f7473657421620f417369612f5368616e676861692c386a057a685f434e70108501bf3260438d012ff2c64295018ca02e419d0100e4733da501bf32e043ad012ff24643b201023133b80116c00118c801e0e7828cd068d001aca9c894d068d801fa87a1deca68e001f6a0dc94d068e80102f2010a32333034395241443843fa01055265646d698202066d6172626c658a02066d6172626c659202066d6172626c659a02065869616f6d69a2020471636f6db0023ec002eea6c894d0686a007208372e342e352e333278fe128801cc259001a291fcad0c98018a8c99b20da001a29183aec41bb001dc8aad9103c20193027b22636d72223a31363737373231362c22636d7232223a31363737373231362c22756e5f68223a313930383632353331322c2276706e223a302c22737473223a363336332c226b64223a302c22666b64223a343038313534363234332c227064223a323132333136393435332c226c70223a22327c3532303833303931333139317c3532303935333132393130367c323034333337363330343837397c343738313133323936363038222c22666c223a22307c307c323136393034373036317c3335323836343634317c333234343430343334367c3330323635393336337c333936303535393537327c307c307c313437333833323432222c2264796e223a22222c22646f223a302c22746b223a747275657d");
    function parsePb(m) {
      const out = [];
      let o = 0;
      const rv = () => {
        let v = 0, s = 0, b;
        do {
          b = m[o++];
          v += (b & 0x7f) * Math.pow(2, s);
          s += 7;
        } while (b & 0x80);
        return v;
      };
      while (o < m.length) {
        const st = o;
        const k = rv();
        const f = Math.floor(k / 8);
        const w = k & 7;
        if (w === 0) {
          const vs = o;
          const v = rv();
          out.push({ f, w, st, vs, ve: o, v });
        } else if (w === 2) {
          const ln = rv();
          const vs = o;
          out.push({ f, w, st, vs, ve: o + ln, len: ln });
          o += ln;
        } else if (w === 5) {
          out.push({ f, w, st, vs: o, ve: o + 4 });
          o += 4;
        } else if (w === 1) {
          out.push({ f, w, st, vs: o, ve: o + 8 });
          o += 8;
        } else break;
      }
      return out;
    }
    const pvar = (v) => {
      const a = [];
      do {
        let b = v % 128;
        v = Math.floor(v / 128);
        if (v) b |= 0x80;
        a.push(b);
      } while (v);
      return new Uint8Array(a);
    };
    const pvarField = (f, v) => cat(pvar((f << 3) | 0), pvar(v));
    const pbytesField = (f, b) => cat(pvar((f << 3) | 2), pvar(b.length), b);
    const pstrField = (f, s) => pbytesField(f, sb(s));
    const PB_FIELDS = parsePb(TPL);
    function buildMessage(deviceId, ts, f13, f14) {
      const parts = [];
      for (let i = 0; i < PB_FIELDS.length; i++) {
        const x = PB_FIELDS[i];
        if (x.f === 5) parts.push(pstrField(5, deviceId));
        else if (x.f === 12 || x.f === 17) parts.push(pvarField(x.f, ts * 2));
        else if (x.f === 13) parts.push(pbytesField(13, f13));
        else if (x.f === 14) parts.push(pbytesField(14, f14));
        else parts.push(TPL.subarray(x.st, x.ve));
      }
      return cat.apply(null, parts);
    }

    // ---- 对外：signRequest（GET/POST 通用）----
    function signRequest(path, pairs, nowMillis, deviceId, installId, body) {
      const bodyBytes = body == null ? null : typeof body === "string" ? sb(body) : body instanceof Uint8Array ? body : new Uint8Array(body);
      const bm = bodyBytes ? md5b(bodyBytes) : new Uint8Array(16);
      const nowMs = Math.floor(Number(nowMillis));
      let ts = 0, ticket = 0, query = "", qh = null;
      for (let k = 0; k < 12000; k++) {
        ticket = nowMs + k;
        ts = Math.floor(ticket / 1000) >>> 0;
        const ps = [];
        for (let i = 0; i < pairs.length; i++) {
          const p = pairs[i];
          if (p[0] === "ts" || p[0] === "_rticket") continue;
          ps.push([p[0], p[1]]);
        }
        ps.push(["_rticket", String(ticket)]);
        query = encodeQuery(ps);
        qh = sm3b(query);
        if ((branchIV(qh, bm, ts) & 15) === 12) break;
        if (k === 11999) throw new Error("xmedusa74532: 未找到 gate==12 的 ts");
      }
      const f14 = qh.subarray(0, 6);
      const f13 = hashF13V5(qh, bm, ts);
      const msg = buildMessage(String(deviceId), ts, f13, f14);
      const entropy = rnd(4);
      const check = (0x18000001 | ((f14[0] & 63) << 14) | ((f13[0] & 63) << 8)) >>> 0;
      const head9 = cat(new Uint8Array([0x99]), entropy, le32(check));
      const frame = encrypt(msg, { ts, nonce: ru32(), head9, flags: new Uint8Array(8) });
      const headers = {
        "Accept": "application/json; charset=utf-8,application/x-protobuf",
        "x-xs-from-web": "0",
        "x-ss-req-ticket": String(ticket),
        "x-tt-request-tag": "t=0;n=0",
        "sdk-version": "2",
        "passport-sdk-version": "50561",
        "x-vc-bdturing-sdk-version": "3.7.2.cn",
        "x-khronos": String(ts),
        "x-helios": helios(ts),
        "x-medusa": b64(frame),
        "x-tt-dt": ""
      };
      if (bodyBytes) {
        headers["Content-Type"] = "application/json; charset=UTF-8";
        headers["x-ss-stub"] = b2h(bm).toUpperCase();
      }
      return { query, headers, khronos: ts, ticket, path };
    }

    return {
      signRequest, buildMessage, encrypt, helios, hashF13V5, branchIV,
      encodeQuery, _debug: { TPL, PB_FIELDS, F13_INITIAL, F13_HT, SIGK, KEY_AES, IV_AES, rawH, expandHT }
    };
  }

const signer74532 = createSigner74532({ md5, sm3 });

  var requestPairs = [['iid', installId], ['device_id', deviceId], ['ac', 'wifi'], ['channel', prof.channel], ['aid', '1967'], ['app_name', 'novelapp'], ['cdid', cdid], ['version_code', '74532'], ['version_name', '7.4.5.32'], ['device_platform', 'android'], ['os', 'android'], ['ssmix', 'a'], ['device_type', prof.model], ['device_brand', prof.brand], ['language', 'zh'], ['os_api', prof.osApi], ['os_version', prof.osVersion], ['manifest_version_code', '74532'], ['resolution', prof.resolution], ['dpi', prof.dpi], ['update_version_code', '74532'], ['host_abi', 'arm64-v8a'], ['dragon_device_type', 'phone'], ['pv_player', '74532'], ['compliance_status', '0'], ['need_personal_recommend', '1'], ['player_so_load', '1'], ['is_android_pad_screen', '0'], ['openudid', openudid], ['rom_version', prof.romVersion], ['klink_egdi', ''], ['is_64_runtime', 'false'], ['is_64_device', 'true'], ['is_x86_device', 'false']];

  // ---- 会话 Cookie ----
  var COOKIE_NAMES = /^(sessionid|sessionid_ss|sid_tt|uid_tt|sid_guard|passport_csrf_token|ttwid|store-region|store-region-src|s_v_web_id)$/;
  function listCookies() {
    return new Promise(function (resolve) {
      var done = false;
      var finish = function (arr) { if (!done) { done = true; resolve(arr || []); } };
      setTimeout(function () { finish([]); }, 1500);
      try {
        var fn = (typeof GM_cookie !== 'undefined' && GM_cookie && GM_cookie.list) ? GM_cookie.list.bind(GM_cookie) : (typeof GM !== 'undefined' && GM && GM.cookie && GM.cookie.list ? GM.cookie.list.bind(GM.cookie) : null);
        if (!fn) { finish([]); return; }
        fn({ url: location.origin + '/' }, function (list, err) { finish(err ? [] : list); });
      } catch (e) { finish([]); }
    });
  }
  async function cookieHeader() {
    var list = await listCookies();
    var parts = [];
    for (var i = 0; i < list.length; i++) {
      if (COOKIE_NAMES.test(list[i].name)) parts.push(list[i].name + '=' + list[i].value);
    }
    if (!parts.length) parts = document.cookie.split(';').map(function (x) { return x.trim(); }).filter(Boolean);
    return parts.join('; ');
  }

  function gmReq(opt) {
    return new Promise(function (resolve, reject) {
      var fn = (typeof GM_xmlhttpRequest === 'function') ? GM_xmlhttpRequest : (typeof GM !== 'undefined' && GM.xmlHttpRequest ? GM.xmlHttpRequest.bind(GM) : null);
      if (!fn) { reject(new Error('GM_xmlhttpRequest 不可用')); return; }
      var req = { method: opt.method || 'GET', url: opt.url, headers: opt.headers || {}, data: opt.data, responseType: opt.responseType || 'text', timeout: opt.timeout || 20000,
        onload: function (r) { if (r.status >= 200 && r.status < 300) resolve(r); else reject(new Error('HTTP ' + r.status)); },
        onerror: function (e) { reject(new Error('网络请求失败' + (e && e.error ? ': ' + e.error : ''))); },
        ontimeout: function () { reject(new Error('请求超时')); },
        onabort: function () { reject(new Error('请求已取消')); } };
      if (opt.cookie) req.cookie = opt.cookie;
      try { fn(req); } catch (e) { reject(e); }
    });
  }
  async function appReq(method, path, payload, dp) {
    var cookie = await cookieHeader();
    var body = payload != null ? JSON.stringify(payload) : '';
    var signed = signer74532.signRequest(path, requestPairs, Date.now(), deviceId, installId, body);
    var headers = Object.assign({}, signed.headers, { 'x-ss-dp': String(dp || 1967), 'lc': '101' });
    if (cookie) headers['x-tt-passport-csrf-token'] = (cookie.match(/passport_csrf_token=([^;]+)/) || [])[1] || '';
    var url = API_BASE + path + '?' + signed.query;
    var r = await gmReq({ method: method, url: url, headers: headers, data: body || undefined, cookie: cookie });
    var text = r.responseText || r.response || '';
    try { return JSON.parse(text); } catch (e) { throw new Error('App 接口返回解析失败: ' + text.slice(0, 120)); }
  }
  function appPost(path, payload, dp) { return appReq('POST', path, payload, dp); }
  function appGet(path, dp) { return appReq('GET', path, null, dp); }

  async function checkLogin() {
    try {
      var r = await fetch('/api/pc/profile', { credentials: 'include', cache: 'no-store' });
      var j = await r.json();
      return !!(j && j.profile);
    } catch (e) { return false; }
  }
  function getSeriesId() {
    var m = (location.pathname || '').match(/^\/player\/(\d+)/);
    if (m) return m[1];
    var q = new URLSearchParams(location.search || '');
    return q.get('series_id') || q.get('feed_series_id') || null;
  }
  function currentVid() {
    var s = null; try { s = W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; } catch (e) {}
    if (s && s.ep && s.ep.vid) return String(s.ep.vid);
    var m = (location.pathname || '').match(/\/player\/\d+\/([^\/?#]+)/);
    if (m) return m[1];
    return null;
  }

  var state = { loggedIn: false, sid: null, followed: false, followedCnt: null, vid: null, liked: false, diggCnt: null, eps: {} };
  var pending = {};
  var syncing = false;
  var lastHref = location.href;
  var badge = null;

  function setBadge(text, color) {
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'hgx-sync-badge';
      badge.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:2147483645;padding:4px 10px;border-radius:12px;background:rgba(20,20,22,.88);color:#eee;font:12px/1.4 sans-serif;cursor:pointer;user-select:none;border:1px solid #666;';
      badge.addEventListener('click', function (e) { e.stopPropagation(); pull(true); });
      (document.body || document.documentElement).appendChild(badge);
    }
    badge.textContent = text;
    badge.style.background = color || 'rgba(20,20,22,.88)';
  }
  function toast(msg) {
    var el = document.getElementById('hgx-sync-toast');
    if (!el) {
      el = document.createElement('div'); el.id = 'hgx-sync-toast';
      el.style.cssText = 'position:fixed;right:16px;top:100px;z-index:2147483646;padding:8px 14px;border-radius:8px;background:rgba(20,20,22,.92);color:#fff;font:13px/1.5 sans-serif;pointer-events:none;';
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = msg; el.style.display = 'block';
    clearTimeout(el._t); el._t = setTimeout(function () { el.style.display = 'none'; }, 2800);
  }

  function ensureStyle() {
    if (document.getElementById('hgx-sync-style')) return;
    var st = document.createElement('style'); st.id = 'hgx-sync-style';
    st.textContent = '.hgx-followed svg{fill:#ffd700 !important;}.hgx-liked svg{fill:#ff3b30 !important;}' +
      '.hgx-followed img,.hgx-liked img{filter:brightness(0) saturate(100%) invert(1);}' +
      '.hgx-sync-mark{display:inline-block;margin-left:2px;font-size:11px;color:#ffd700;}' ;
    (document.head || document.documentElement).appendChild(st);
  }
  function renderUi() {
    ensureStyle();
    var favs = document.querySelectorAll('div[class*="pc-social"] button[aria-label="收藏"],div[aria-label="互动功能"] button[aria-label^="收藏 "],button[aria-label*="追剧"]');
    for (var i = 0; i < favs.length; i++) favs[i].classList.toggle('hgx-followed', !!state.followed);
    var likes = document.querySelectorAll('div[class*="pc-social"] button[aria-label="点赞"],div[aria-label="互动功能"] button[aria-label^="点赞 "]');
    for (var j = 0; j < likes.length; j++) likes[j].classList.toggle('hgx-liked', !!state.liked);
  }

  async function pull(manual) {
    if (syncing) return;
    var sid = getSeriesId();
    var vid = currentVid();
    if (!sid) { if (manual) toast('当前页没有剧集 ID'); return; }
    syncing = true;
    try {
      var logged = await checkLogin();
      state.loggedIn = logged;
      if (!logged) { setBadge('🔄 未登录·不同步', '#7a3b2e'); return; }
      var d = await appPost('/novel/player/video_detail/v1/', { series_id: String(sid), biz_param: { device_level: 3, need_all_video_definition: true, need_mp4_align: false, source: 5, use_os_player: false, video_id_type: 1, video_platform: 3 } }, 1967);
      var vd = d && d.data && d.data.video_data;
      if (!vd) throw new Error('未获取到剧集详情');
      state.sid = String(sid);
      state.followed = !!vd.followed;
      state.followedCnt = vd.followed_cnt != null ? Number(vd.followed_cnt) : null;
      state.vid = vid;
      var list = vd.video_list || [];
      state.eps = {};
      for (var i = 0; i < list.length; i++) {
        var e = list[i];
        if (e && e.vid != null) state.eps[String(e.vid)] = { liked: !!e.user_digg, cnt: e.digged_count != null ? Number(e.digged_count) : null };
      }
      var cur = vid ? state.eps[String(vid)] : null;
      state.liked = !!(cur && cur.liked);
      state.diggCnt = cur ? cur.cnt : null;
      renderUi();
      setBadge('🔄 已同步' + (state.followed ? '★' : '') + (state.liked ? '♥' : ''), '#2e6b3e');
      if (manual) toast('账号状态已同步：' + (state.followed ? '已追剧' : '未追剧') + ' / ' + (state.liked ? '已点赞' : '未点赞'));
    } catch (e) {
      setBadge('🔄 同步异常', '#8a3b2e');
      if (manual) toast('同步失败：' + (e && e.message ? e.message : e));
    } finally { syncing = false; }
  }

  async function writeFollow(sid, want) {
    var key = 'f:' + sid;
    if (pending[key]) return;
    pending[key] = true;
    state.followed = want; renderUi();
    var item = { book_id: String(sid), book_type: 2, modify_time: Date.now(), video_shelf_operate_type: want ? 0 : 1 };
    var payload = want ? { is_cancelled: false, shark_extra: { enter_from: 'MainFragmentActivity', previous_page: '', page_list: 'MainFragmentActivity', is_active_behavior: 'true', inactive_type: '0' }, update_bookshelf_video_list: [item] } : { is_cancelled: true, update_bookshelf_video_list: [item] };
    try {
      var r = await appPost('/reading/bookapi/bookshelf/video/update/v', payload, 8662);
      if (r && r.code === 0) { toast(want ? '已追剧，已同步到账号' : '已取消追剧，已同步到账号'); await pull(false); }
      else { state.followed = !want; renderUi(); toast('追剧同步失败：' + (r && r.message ? r.message : '未知错误')); }
    } catch (e) { state.followed = !want; renderUi(); toast('追剧同步失败：' + e.message); }
    finally { pending[key] = false; }
  }
  async function writeLike(vid, want) {
    var key = 'l:' + vid;
    if (pending[key]) return;
    pending[key] = true;
    state.liked = want; renderUi();
    try {
      var r = await appPost('/reading/ugc/action/set/v1/', { action_type: want ? 3 : 4, object_type: 10, object_id: String(vid) }, 8662);
      if (r && r.code === 0) { toast(want ? '已点赞，已同步到账号' : '已取消点赞，已同步到账号'); await pull(false); }
      else { state.liked = !want; renderUi(); toast('点赞同步失败：' + (r && r.message ? r.message : '未知错误')); }
    } catch (e) { state.liked = !want; renderUi(); toast('点赞同步失败：' + e.message); }
    finally { pending[key] = false; }
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!t) return;
    var aria = String(t.getAttribute('aria-label') || '');
    var isFav = aria === '收藏' || aria.indexOf('收藏 ') === 0 || aria.indexOf('追剧') >= 0;
    var isLike = aria === '点赞' || aria.indexOf('点赞 ') === 0;
    if (!isFav && !isLike) return;
    var sid = getSeriesId();
    var vid = currentVid();
    if (!sid || (isLike && !vid)) return;
    ev.preventDefault(); ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    if (!state.loggedIn) { toast('请先在红果网页登录账号，才能同步收藏/喜欢'); return; }
    if (isFav) writeFollow(sid, !state.followed);
    else writeLike(vid, !state.liked);
  }, true);

  setInterval(function () {
    if (location.href !== lastHref) { lastHref = location.href; setTimeout(function () { pull(false); }, 800); }
  }, 350);
  setInterval(function () { if (!document.hidden) pull(false); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pull(false); });
  setTimeout(function () { pull(false); }, 1800);

  W.__hgSync = { pull: pull, state: function () { return JSON.parse(JSON.stringify(state)); } };
})();
