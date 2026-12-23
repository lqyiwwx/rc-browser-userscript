// ==UserScript==
// @name         🍎红果短剧助手
// @namespace    https://github.com/lqyiwwx/rc-browser-userscript
// @version      1.6.0
// @description  红果短剧网页版解锁锁定剧集的原生播放器（基于 GreasyFork 612172 原版，原版代码保持不变），移除选集锁图标，支持推荐页/详情页第6集及以后免弹窗播放，高倍速画质自适应，并同步追剧/喜欢到红果账号；支持 WebCodecs 硬件 HEVC 解码实现真 1080P 高倍速（不支持时自动回退原版软件解码）。
// @license      GPL-3.0-or-later
// @author       AI
// @icon         https://lf-fe.fqnovelstatic.com/obj/novel-fanqie-fe/growth/incentive-h5-monorepo/apps/hongguo/app-logo.png
// @match        https://hongguoduanju.com/*
// @match        https://*.hongguoduanju.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        unsafeWindow
// @grant        GM_info
// @grant        GM_cookie
// @grant        GM.cookie
// @connect      hongguoduanju.com
// @connect      fqnovel.com
// @connect      fqnovelpic.com
// @connect      fqnovelvod.com
// @connect      snssdk.com
// @connect      ankltoken.com
// @connect      bytevcloudapi.com
// @connect      pstatp.com
// @connect      volccdn.com
// @connect      douyinvod.com
// @connect      *
// @run-at       document-idle
// @noframes
// ==/UserScript==
(function () {
  'use strict';

  // ===================== App 请求签名 (74532) =====================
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

  // ===================== 构建时内嵌的 HEVC 解码 Worker =====================
  const WORKER_BUNDLE = `async function tr(n = {}) {
  var k,
    r = n,
    _ = !1,
    o = !0,
    s = [],
    E = "./this.program",
    d = (j, A) => {
      throw A;
    },
    f = import.meta.url,
    v = "";
  function B(j) {
    return r.locateFile ? r.locateFile(j, v) : v + j;
  }
  var L, F;
  if (_ || o) {
    try {
      v = new URL(".", f).href;
    } catch {}
    o &&
      (F = (j) => {
        var A = new XMLHttpRequest();
        return (
          A.open("GET", j, !1),
          (A.responseType = "arraybuffer"),
          A.send(null),
          new Uint8Array(A.response)
        );
      }),
      (L = async (j) => {
        var A = await fetch(j, { credentials: "same-origin" });
        if (A.ok) return A.arrayBuffer();
        throw new Error(A.status + " : " + A.url);
      });
  }
  var J = console.log.bind(console),
    h = console.error.bind(console),
    aA,
    tA = !1,
    K,
    kA,
    BA,
    Y,
    S,
    rA,
    AA,
    eA,
    I,
    pA,
    lA,
    $,
    W,
    nA = !1;
  function dA() {
    var j = kj.buffer;
    (Y = new Int8Array(j)),
      (rA = new Int16Array(j)),
      (S = new Uint8Array(j)),
      (AA = new Uint16Array(j)),
      (eA = new Int32Array(j)),
      (I = new Uint32Array(j)),
      (pA = new Float32Array(j)),
      (lA = new Float64Array(j)),
      ($ = new BigInt64Array(j)),
      (W = new BigUint64Array(j));
  }
  function iA() {
    if (r.preRun)
      for (
        typeof r.preRun == "function" && (r.preRun = [r.preRun]);
        r.preRun.length;

      )
        Et(r.preRun.shift());
    sA(SA);
  }
  function OA() {
    (nA = !0), UA.M();
  }
  function w() {
    if (r.postRun)
      for (
        typeof r.postRun == "function" && (r.postRun = [r.postRun]);
        r.postRun.length;

      )
        NA(r.postRun.shift());
    sA(uA);
  }
  function FA(j) {
    r.onAbort?.(j),
      (j = "Aborted(" + j + ")"),
      h(j),
      (tA = !0),
      (j += ". Build with -sASSERTIONS for more info.");
    var A = new WebAssembly.RuntimeError(j);
    throw (BA?.(A), A);
  }
  var GA;
  function hA() {
    return r.locateFile ? B("libde265.wasm") : "libde265.wasm";
  }
  function IA(j) {
    if (j == GA && aA) return new Uint8Array(aA);
    if (F) return F(j);
    throw "both async and sync fetching of the wasm failed";
  }
  async function $A(j) {
    if (!aA)
      try {
        var A = await L(j);
        return new Uint8Array(A);
      } catch {}
    return IA(j);
  }
  async function WA(j, A) {
    try {
      var t = await $A(j),
        e = await WebAssembly.instantiate(t, A);
      return e;
    } catch (l) {
      h(\`failed to asynchronously prepare wasm: \${l}\`), FA(l);
    }
  }
  async function wA(j, A, t) {
    if (!j)
      try {
        var e = fetch(A, { credentials: "same-origin" }),
          l = await WebAssembly.instantiateStreaming(e, t);
        return l;
      } catch (a) {
        h(\`wasm streaming compile failed: \${a}\`),
          h("falling back to ArrayBuffer instantiation");
      }
    return WA(A, t);
  }
  function RA() {
    var j = { a: Q6 };
    return j;
  }
  async function R() {
    function j(a, i) {
      return (UA = a.exports), X6(UA), dA(), UA;
    }
    function A(a) {
      return j(a.instance);
    }
    var t = RA();
    if (r.instantiateWasm)
      return new Promise((a, i) => {
        r.instantiateWasm(t, (u, c) => {
          a(j(u, c));
        });
      });
    GA ??= hA();
    var e = await wA(aA, GA, t),
      l = A(e);
    return l;
  }
  class jA {
    name = "ExitStatus";
    constructor(A) {
      (this.message = \`Program terminated with exit(\${A})\`), (this.status = A);
    }
  }
  var sA = (j) => {
      for (; j.length > 0; ) j.shift()(r);
    },
    uA = [],
    NA = (j) => uA.push(j),
    SA = [],
    Et = (j) => SA.push(j),
    sj = !0;
  class _t {
    constructor(A) {
      (this.excPtr = A), (this.ptr = A - 24);
    }
    set_type(A) {
      I[(this.ptr + 4) >> 2] = A;
    }
    get_type() {
      return I[(this.ptr + 4) >> 2];
    }
    set_destructor(A) {
      I[(this.ptr + 8) >> 2] = A;
    }
    get_destructor() {
      return I[(this.ptr + 8) >> 2];
    }
    set_caught(A) {
      (A = A ? 1 : 0), (Y[this.ptr + 12] = A);
    }
    get_caught() {
      return Y[this.ptr + 12] != 0;
    }
    set_rethrown(A) {
      (A = A ? 1 : 0), (Y[this.ptr + 13] = A);
    }
    get_rethrown() {
      return Y[this.ptr + 13] != 0;
    }
    init(A, t) {
      this.set_adjusted_ptr(0), this.set_type(A), this.set_destructor(t);
    }
    set_adjusted_ptr(A) {
      I[(this.ptr + 16) >> 2] = A;
    }
    get_adjusted_ptr() {
      return I[(this.ptr + 16) >> 2];
    }
  }
  var Hj = 0,
    ct = 0,
    dt = (j, A, t) => {
      var e = new _t(j);
      throw (e.init(A, t), (Hj = j), ct++, Hj);
    },
    Gt = () => FA(""),
    ZA = {},
    zA = (j) => {
      for (; j.length; ) {
        var A = j.pop(),
          t = j.pop();
        t(A);
      }
    };
  function MA(j) {
    return this.fromWireType(I[j >> 2]);
  }
  var TA = {},
    JA = {},
    VA = {},
    qt = class extends Error {
      constructor(A) {
        super(A), (this.name = "InternalError");
      }
    },
    XA = (j) => {
      throw new qt(j);
    },
    oA = (j, A, t) => {
      j.forEach((u) => (VA[u] = A));
      function e(u) {
        var c = t(u);
        c.length !== j.length && XA("Mismatched type converter count");
        for (var G = 0; G < j.length; ++G) Z(j[G], c[G]);
      }
      var l = new Array(A.length),
        a = [],
        i = 0;
      for (let [u, c] of A.entries())
        JA.hasOwnProperty(c)
          ? (l[u] = JA[c])
          : (a.push(c),
            TA.hasOwnProperty(c) || (TA[c] = []),
            TA[c].push(() => {
              (l[u] = JA[c]), ++i, i === a.length && e(l);
            }));
      a.length === 0 && e(l);
    },
    ft = (j) => {
      var A = ZA[j];
      delete ZA[j];
      var t = A.rawConstructor,
        e = A.rawDestructor,
        l = A.fields,
        a = l
          .map((i) => i.getterReturnType)
          .concat(l.map((i) => i.setterArgumentType));
      oA([j], a, (i) => {
        var u = {};
        for (var [c, G] of l.entries()) {
          let q = i[c],
            m = G.getter,
            N = G.getterContext,
            g = i[c + l.length],
            T = G.setter,
            P = G.setterContext;
          u[G.fieldName] = {
            read: (b) => q.fromWireType(m(N, b)),
            write: (b, y) => {
              var qA = [];
              T(P, b, g.toWireType(qA, y)), zA(qA);
            },
            optional: q.optional,
          };
        }
        return [
          {
            name: A.name,
            fromWireType: (q) => {
              var m = {};
              for (var N in u) m[N] = u[N].read(q);
              return e(q), m;
            },
            toWireType: (q, m) => {
              for (var N in u)
                if (!(N in m) && !u[N].optional)
                  throw new TypeError(\`Missing field: "\${N}"\`);
              var g = t();
              for (N in u) u[N].write(g, m[N]);
              return q !== null && q.push(e, g), g;
            },
            readValueFromPointer: MA,
            destructorFunction: e,
          },
        ];
      });
    },
    O = (j) => {
      for (var A = ""; ; ) {
        var t = S[j++];
        if (!t) return A;
        A += String.fromCharCode(t);
      }
    },
    CA = class extends Error {
      constructor(A) {
        super(A), (this.name = "BindingError");
      }
    },
    H = (j) => {
      throw new CA(j);
    };
  function mt(j, A, t = {}) {
    var e = A.name;
    if (
      (j || H(\`type "\${e}" must have a positive integer typeid pointer\`),
      JA.hasOwnProperty(j))
    ) {
      if (t.ignoreDuplicateRegistrations) return;
      H(\`Cannot register type '\${e}' twice\`);
    }
    if (((JA[j] = A), delete VA[j], TA.hasOwnProperty(j))) {
      var l = TA[j];
      delete TA[j], l.forEach((a) => a());
    }
  }
  function Z(j, A, t = {}) {
    return mt(j, A, t);
  }
  var gj = (j, A, t) => {
      switch (A) {
        case 1:
          return t ? (e) => Y[e] : (e) => S[e];
        case 2:
          return t ? (e) => rA[e >> 1] : (e) => AA[e >> 1];
        case 4:
          return t ? (e) => eA[e >> 2] : (e) => I[e >> 2];
        case 8:
          return t ? (e) => $[e >> 3] : (e) => W[e >> 3];
        default:
          throw new TypeError(\`invalid integer width (\${A}): \${j}\`);
      }
    },
    vt = (j, A, t, e, l) => {
      A = O(A);
      let a = e === 0n,
        i = (u) => u;
      if (a) {
        let u = t * 8;
        (i = (c) => BigInt.asUintN(u, c)), (l = i(l));
      }
      Z(j, {
        name: A,
        fromWireType: i,
        toWireType: (u, c) => (typeof c == "number" && (c = BigInt(c)), c),
        readValueFromPointer: gj(A, t, !a),
        destructorFunction: null,
      });
    },
    Bt = (j, A, t, e) => {
      (A = O(A)),
        Z(j, {
          name: A,
          fromWireType: function (l) {
            return !!l;
          },
          toWireType: function (l, a) {
            return a ? t : e;
          },
          readValueFromPointer: function (l) {
            return this.fromWireType(S[l]);
          },
          destructorFunction: null,
        });
    },
    pt = (j) => ({
      count: j.count,
      deleteScheduled: j.deleteScheduled,
      preservePointerOnDelete: j.preservePointerOnDelete,
      ptr: j.ptr,
      ptrType: j.ptrType,
      smartPtr: j.smartPtr,
      smartPtrType: j.smartPtrType,
    }),
    aj = (j) => {
      function A(t) {
        return t.$$.ptrType.registeredClass.name;
      }
      H(A(j) + " instance already deleted");
    },
    ij = !1,
    Lj = (j) => {},
    Ft = (j) => {
      j.smartPtr
        ? j.smartPtrType.rawDestructor(j.smartPtr)
        : j.ptrType.registeredClass.rawDestructor(j.ptr);
    },
    hj = (j) => {
      j.count.value -= 1;
      var A = j.count.value === 0;
      A && Ft(j);
    },
    DA = (j) =>
      globalThis.FinalizationRegistry
        ? ((ij = new FinalizationRegistry((A) => {
            hj(A.$$);
          })),
          (DA = (A) => {
            var t = A.$$,
              e = !!t.smartPtr;
            if (e) {
              var l = { $$: t };
              ij.register(A, l, A);
            }
            return A;
          }),
          (Lj = (A) => ij.unregister(A)),
          DA(j))
        : ((DA = (A) => A), j),
    QA = [],
    Nt = () => {
      for (; QA.length; ) {
        var j = QA.pop();
        (j.$$.deleteScheduled = !1), j.delete();
      }
    },
    Ij,
    Jt = () => {
      let j = Aj.prototype;
      Object.assign(j, {
        isAliasOf(t) {
          if (!(this instanceof Aj) || !(t instanceof Aj)) return !1;
          var e = this.$$.ptrType.registeredClass,
            l = this.$$.ptr;
          t.$$ = t.$$;
          for (
            var a = t.$$.ptrType.registeredClass, i = t.$$.ptr;
            e.baseClass;

          )
            (l = e.upcast(l)), (e = e.baseClass);
          for (; a.baseClass; ) (i = a.upcast(i)), (a = a.baseClass);
          return e === a && l === i;
        },
        clone() {
          if ((this.$$.ptr || aj(this), this.$$.preservePointerOnDelete))
            return (this.$$.count.value += 1), this;
          var t = DA(
            Object.create(Object.getPrototypeOf(this), {
              $$: { value: pt(this.$$) },
            }),
          );
          return (t.$$.count.value += 1), (t.$$.deleteScheduled = !1), t;
        },
        delete() {
          this.$$.ptr || aj(this),
            this.$$.deleteScheduled &&
              !this.$$.preservePointerOnDelete &&
              H("Object already scheduled for deletion"),
            Lj(this),
            hj(this.$$),
            this.$$.preservePointerOnDelete ||
              ((this.$$.smartPtr = void 0), (this.$$.ptr = void 0));
        },
        isDeleted() {
          return !this.$$.ptr;
        },
        deleteLater() {
          return (
            this.$$.ptr || aj(this),
            this.$$.deleteScheduled &&
              !this.$$.preservePointerOnDelete &&
              H("Object already scheduled for deletion"),
            QA.push(this),
            QA.length === 1 && Ij && Ij(Nt),
            (this.$$.deleteScheduled = !0),
            this
          );
        },
      });
      let A = Symbol.dispose;
      A && (j[A] = j.delete);
    };
  function Aj() {}
  var jj = (j, A) => Object.defineProperty(A, "name", { value: j }),
    $j = {},
    Tj = (j, A, t) => {
      if (j[A].overloadTable === void 0) {
        var e = j[A];
        (j[A] = function (...l) {
          return (
            j[A].overloadTable.hasOwnProperty(l.length) ||
              H(
                \`Function '\${t}' called with an invalid number of arguments (\${l.length}) - expects one of (\${j[A].overloadTable})!\`,
              ),
            j[A].overloadTable[l.length].apply(this, l)
          );
        }),
          (j[A].overloadTable = []),
          (j[A].overloadTable[e.argCount] = e);
      }
    },
    KA = (j, A, t) => {
      r.hasOwnProperty(j)
        ? ((t === void 0 ||
            (r[j].overloadTable !== void 0 &&
              r[j].overloadTable[t] !== void 0)) &&
            H(\`Cannot register public name '\${j}' twice\`),
          Tj(r, j, j),
          r[j].overloadTable.hasOwnProperty(t) &&
            H(
              \`Cannot register multiple overloads of a function with the same number of arguments (\${t})!\`,
            ),
          (r[j].overloadTable[t] = A))
        : ((r[j] = A), (r[j].argCount = t));
    },
    Ht = 48,
    gt = 57,
    Lt = (j) => {
      j = j.replace(/[^a-zA-Z0-9_]/g, "$");
      var A = j.charCodeAt(0);
      return A >= Ht && A <= gt ? \`_\${j}\` : j;
    };
  function ht(j, A, t, e, l, a, i, u) {
    (this.name = j),
      (this.constructor = A),
      (this.instancePrototype = t),
      (this.rawDestructor = e),
      (this.baseClass = l),
      (this.getActualType = a),
      (this.upcast = i),
      (this.downcast = u),
      (this.pureVirtualFunctions = []);
  }
  var tj = (j, A, t) => {
      for (; A !== t; )
        A.upcast ||
          H(
            \`Expected null or instance of \${t.name}, got an instance of \${A.name}\`,
          ),
          (j = A.upcast(j)),
          (A = A.baseClass);
      return j;
    },
    uj = (j) => {
      if (j === null) return "null";
      var A = typeof j;
      return A === "object" || A === "array" || A === "function"
        ? j.toString()
        : "" + j;
    };
  function It(j, A) {
    if (A === null)
      return this.isReference && H(\`null is not a valid \${this.name}\`), 0;
    A.$$ || H(\`Cannot pass "\${uj(A)}" as a \${this.name}\`),
      A.$$.ptr ||
        H(\`Cannot pass deleted object as a pointer of type \${this.name}\`);
    var t = A.$$.ptrType.registeredClass,
      e = tj(A.$$.ptr, t, this.registeredClass);
    return e;
  }
  function $t(j, A) {
    var t;
    if (A === null)
      return (
        this.isReference && H(\`null is not a valid \${this.name}\`),
        this.isSmartPointer
          ? ((t = this.rawConstructor()),
            j !== null && j.push(this.rawDestructor, t),
            t)
          : 0
      );
    (!A || !A.$$) && H(\`Cannot pass "\${uj(A)}" as a \${this.name}\`),
      A.$$.ptr ||
        H(\`Cannot pass deleted object as a pointer of type \${this.name}\`),
      !this.isConst &&
        A.$$.ptrType.isConst &&
        H(
          \`Cannot convert argument of type \${A.$$.smartPtrType ? A.$$.smartPtrType.name : A.$$.ptrType.name} to parameter type \${this.name}\`,
        );
    var e = A.$$.ptrType.registeredClass;
    if (((t = tj(A.$$.ptr, e, this.registeredClass)), this.isSmartPointer))
      switch (
        (A.$$.smartPtr === void 0 &&
          H("Passing raw pointer to smart pointer is illegal"),
        this.sharingPolicy)
      ) {
        case 0:
          A.$$.smartPtrType === this
            ? (t = A.$$.smartPtr)
            : H(
                \`Cannot convert argument of type \${A.$$.smartPtrType ? A.$$.smartPtrType.name : A.$$.ptrType.name} to parameter type \${this.name}\`,
              );
          break;
        case 1:
          t = A.$$.smartPtr;
          break;
        case 2:
          if (A.$$.smartPtrType === this) t = A.$$.smartPtr;
          else {
            var l = A.clone();
            (t = this.rawShare(
              t,
              V.toHandle(() => l.delete()),
            )),
              j !== null && j.push(this.rawDestructor, t);
          }
          break;
        default:
          H("Unsupported sharing policy");
      }
    return t;
  }
  function Tt(j, A) {
    if (A === null)
      return this.isReference && H(\`null is not a valid \${this.name}\`), 0;
    A.$$ || H(\`Cannot pass "\${uj(A)}" as a \${this.name}\`),
      A.$$.ptr ||
        H(\`Cannot pass deleted object as a pointer of type \${this.name}\`),
      A.$$.ptrType.isConst &&
        H(
          \`Cannot convert argument of type \${A.$$.ptrType.name} to parameter type \${this.name}\`,
        );
    var t = A.$$.ptrType.registeredClass,
      e = tj(A.$$.ptr, t, this.registeredClass);
    return e;
  }
  var yj = (j, A, t) => {
      if (A === t) return j;
      if (t.baseClass === void 0) return null;
      var e = yj(j, A, t.baseClass);
      return e === null ? null : t.downcast(e);
    },
    yt = {},
    Pt = (j, A) => {
      for (A === void 0 && H("ptr should not be undefined"); j.baseClass; )
        (A = j.upcast(A)), (j = j.baseClass);
      return A;
    },
    bt = (j, A) => ((A = Pt(j, A)), yt[A]),
    rj = (j, A) => {
      (!A.ptrType || !A.ptr) && XA("makeClassHandle requires ptr and ptrType");
      var t = !!A.smartPtrType,
        e = !!A.smartPtr;
      return (
        t !== e && XA("Both smartPtrType and smartPtr must be specified"),
        (A.count = { value: 1 }),
        DA(Object.create(j, { $$: { value: A, writable: !0 } }))
      );
    };
  function Ot(j) {
    var A = this.getPointee(j);
    if (!A) return this.destructor(j), null;
    var t = bt(this.registeredClass, A);
    if (t !== void 0) {
      if (t.$$.count.value === 0)
        return (t.$$.ptr = A), (t.$$.smartPtr = j), t.clone();
      var e = t.clone();
      return this.destructor(j), e;
    }
    function l() {
      return this.isSmartPointer
        ? rj(this.registeredClass.instancePrototype, {
            ptrType: this.pointeeType,
            ptr: A,
            smartPtrType: this,
            smartPtr: j,
          })
        : rj(this.registeredClass.instancePrototype, { ptrType: this, ptr: j });
    }
    var a = this.registeredClass.getActualType(A),
      i = $j[a];
    if (!i) return l.call(this);
    var u;
    this.isConst ? (u = i.constPointerType) : (u = i.pointerType);
    var c = yj(A, this.registeredClass, u.registeredClass);
    return c === null
      ? l.call(this)
      : this.isSmartPointer
        ? rj(u.registeredClass.instancePrototype, {
            ptrType: u,
            ptr: c,
            smartPtrType: this,
            smartPtr: j,
          })
        : rj(u.registeredClass.instancePrototype, { ptrType: u, ptr: c });
  }
  var wt = () => {
    Object.assign(ej.prototype, {
      getPointee(j) {
        return this.rawGetPointee && (j = this.rawGetPointee(j)), j;
      },
      destructor(j) {
        this.rawDestructor?.(j);
      },
      readValueFromPointer: MA,
      fromWireType: Ot,
    });
  };
  function ej(j, A, t, e, l, a, i, u, c, G, q) {
    (this.name = j),
      (this.registeredClass = A),
      (this.isReference = t),
      (this.isConst = e),
      (this.isSmartPointer = l),
      (this.pointeeType = a),
      (this.sharingPolicy = i),
      (this.rawGetPointee = u),
      (this.rawConstructor = c),
      (this.rawShare = G),
      (this.rawDestructor = q),
      !l && A.baseClass === void 0
        ? e
          ? ((this.toWireType = It), (this.destructorFunction = null))
          : ((this.toWireType = Tt), (this.destructorFunction = null))
        : (this.toWireType = $t);
  }
  var Pj = (j, A, t) => {
      r.hasOwnProperty(j) || XA("Replacing nonexistent public symbol"),
        r[j].overloadTable !== void 0 && t !== void 0
          ? (r[j].overloadTable[t] = A)
          : ((r[j] = A), (r[j].argCount = t));
    },
    bj = [],
    Rt = (j) => {
      var A = bj[j];
      return A || (bj[j] = A = At.get(j)), A;
    },
    z = (j, A, t = !1) => {
      j = O(j);
      function e() {
        var a = Rt(A);
        return a;
      }
      var l = e();
      return (
        typeof l != "function" &&
          H(\`unknown function pointer with signature \${j}: \${A}\`),
        l
      );
    };
  class St extends Error {}
  var Oj = (j) => {
      var A = Xj(j),
        t = O(A);
      return EA(A), t;
    },
    yA = (j, A) => {
      var t = [],
        e = {};
      function l(a) {
        if (!e[a] && !JA[a]) {
          if (VA[a]) {
            VA[a].forEach(l);
            return;
          }
          t.push(a), (e[a] = !0);
        }
      }
      throw (A.forEach(l), new St(\`\${j}: \` + t.map(Oj).join([", "])));
    },
    Mt = (j, A, t, e, l, a, i, u, c, G, q, m, N) => {
      (q = O(q)),
        (a = z(l, a)),
        (u &&= z(i, u)),
        (G &&= z(c, G)),
        (N = z(m, N));
      var g = Lt(q);
      KA(g, function () {
        yA(\`Cannot construct \${q} due to unbound types\`, [e]);
      }),
        oA([j, A, t], e ? [e] : [], (T) => {
          T = T[0];
          var P, b;
          e
            ? ((P = T.registeredClass), (b = P.instancePrototype))
            : (b = Aj.prototype);
          var y = jj(q, function (...mj) {
              if (Object.getPrototypeOf(this) !== qA)
                throw new CA(\`Use 'new' to construct \${q}\`);
              if (X.constructor_body === void 0)
                throw new CA(\`\${q} has no accessible constructor\`);
              var rt = X.constructor_body[mj.length];
              if (rt === void 0)
                throw new CA(
                  \`Tried to invoke ctor of \${q} with invalid number of parameters (\${mj.length}) - expected (\${Object.keys(X.constructor_body).toString()}) parameters instead!\`,
                );
              return rt.apply(this, mj);
            }),
            qA = Object.create(b, { constructor: { value: y } });
          y.prototype = qA;
          var X = new ht(q, y, qA, N, P, a, u, G);
          X.baseClass &&
            ((X.baseClass.__derivedClasses ??= []),
            X.baseClass.__derivedClasses.push(X));
          var jr = new ej(q, X, !0, !1, !1),
            jt = new ej(q + "*", X, !1, !1, !1),
            tt = new ej(q + " const*", X, !1, !0, !1);
          return (
            ($j[j] = { pointerType: jt, constPointerType: tt }),
            Pj(g, y),
            [jr, jt, tt]
          );
        });
    },
    oj = (j, A) => {
      for (var t = [], e = 0; e < j; e++) t.push(I[(A + e * 4) >> 2]);
      return t;
    };
  function Ct(j) {
    for (var A = 1; A < j.length; ++A)
      if (j[A] !== null && j[A].destructorFunction === void 0) return !0;
    return !1;
  }
  var Dt = {
    ttfnn: function (A, t, e, l, a, i, u, c) {
      return function (G) {
        var q = u(null, this),
          m = c(null, G),
          N = e(l, q, m),
          g = i(N);
        return g;
      };
    },
    ftf: function (A, t, e, l, a, i, u) {
      return function () {
        var c = e(l),
          G = i(c);
        return G;
      };
    },
    ttfn: function (A, t, e, l, a, i, u) {
      return function () {
        var c = u(null, this),
          G = e(l, c),
          q = i(G);
        return q;
      };
    },
    tffn: function (A, t, e, l, a, i, u) {
      return function () {
        var c = u(null, this);
        e(l, c);
      };
    },
    tffnnn: function (A, t, e, l, a, i, u, c, G) {
      return function (q, m) {
        var N = u(null, this),
          g = c(null, q),
          T = G(null, m);
        e(l, N, g, T);
      };
    },
    tffnn: function (A, t, e, l, a, i, u, c) {
      return function (G) {
        var q = u(null, this),
          m = c(null, G);
        e(l, q, m);
      };
    },
    ttfntn: function (A, t, e, l, a, i, u, c, G, q) {
      return function (m, N) {
        var g = u(null, this),
          T = c(null, m),
          P = G(null, N),
          b = e(l, g, T, P);
        q(T);
        var y = i(b);
        return y;
      };
    },
    ftfn: function (A, t, e, l, a, i, u, c) {
      return function (G) {
        var q = c(null, G),
          m = e(l, q),
          N = i(m);
        return N;
      };
    },
  };
  function Kt(j, A, t, e) {
    let l = [A ? "t" : "f", t ? "t" : "f", e ? "t" : "f"];
    for (let a = A ? 1 : 2; a < j.length; ++a) {
      let i = j[a],
        u = "";
      i.destructorFunction === void 0
        ? (u = "u")
        : i.destructorFunction === null
          ? (u = "n")
          : (u = "t"),
        l.push(u);
    }
    return l.join("");
  }
  function Ej(j, A, t, e, l, a) {
    var i = A.length;
    i < 2 &&
      H(
        "argTypes array size mismatch! Must at least get return value and 'this' types!",
      );
    for (
      var u = A[1] !== null && t !== null,
        c = Ct(A),
        G = !A[0].isVoid,
        q = A[0],
        m = A[1],
        N = [j, H, e, l, zA, q.fromWireType.bind(q), m?.toWireType.bind(m)],
        g = 2;
      g < i;
      ++g
    ) {
      var T = A[g];
      N.push(T.toWireType.bind(T));
    }
    if (!c)
      for (var g = u ? 1 : 2; g < A.length; ++g)
        A[g].destructorFunction !== null && N.push(A[g].destructorFunction);
    var P = Kt(A, u, G, a),
      b = Dt[P](...N);
    return jj(j, b);
  }
  var xt = (j, A, t, e, l, a) => {
      var i = oj(A, t);
      (l = z(e, l)),
        oA([], [j], (u) => {
          u = u[0];
          var c = \`constructor \${u.name}\`;
          if (
            (u.registeredClass.constructor_body === void 0 &&
              (u.registeredClass.constructor_body = []),
            u.registeredClass.constructor_body[A - 1] !== void 0)
          )
            throw new CA(
              \`Cannot register multiple constructors with identical number of parameters (\${A - 1}) for class '\${u.name}'! Overload resolution is currently only performed using the parameter count, not actual type info!\`,
            );
          return (
            (u.registeredClass.constructor_body[A - 1] = () => {
              yA(\`Cannot construct \${u.name} due to unbound types\`, i);
            }),
            oA(
              [],
              i,
              (G) => (
                G.splice(1, 0, null),
                (u.registeredClass.constructor_body[A - 1] = Ej(
                  c,
                  G,
                  null,
                  l,
                  a,
                )),
                []
              ),
            ),
            []
          );
        });
    },
    wj = (j) => {
      j = j.trim();
      let A = j.indexOf("(");
      return A === -1 ? j : j.slice(0, A);
    },
    Ut = (j, A, t, e, l, a, i, u, c, G) => {
      var q = oj(t, e);
      (A = O(A)),
        (A = wj(A)),
        (a = z(l, a, c)),
        oA([], [j], (m) => {
          m = m[0];
          var N = \`\${m.name}.\${A}\`;
          A.startsWith("@@") && (A = Symbol[A.substring(2)]),
            u && m.registeredClass.pureVirtualFunctions.push(A);
          function g() {
            yA(\`Cannot call \${N} due to unbound types\`, q);
          }
          var T = m.registeredClass.instancePrototype,
            P = T[A];
          return (
            P === void 0 ||
            (P.overloadTable === void 0 &&
              P.className !== m.name &&
              P.argCount === t - 2)
              ? ((g.argCount = t - 2), (g.className = m.name), (T[A] = g))
              : (Tj(T, A, N), (T[A].overloadTable[t - 2] = g)),
            oA([], q, (b) => {
              var y = Ej(N, b, m, a, i, c);
              return (
                T[A].overloadTable === void 0
                  ? ((y.argCount = t - 2), (T[A] = y))
                  : (T[A].overloadTable[t - 2] = y),
                []
              );
            }),
            []
          );
        });
    },
    Rj = (j, A, t) => (
      j instanceof Object || H(\`\${t} with invalid "this": \${j}\`),
      j instanceof A.registeredClass.constructor ||
        H(\`\${t} incompatible with "this" of type \${j.constructor.name}\`),
      j.$$.ptr ||
        H(\`cannot call emscripten binding method \${t} on deleted object\`),
      tj(j.$$.ptr, j.$$.ptrType.registeredClass, A.registeredClass)
    ),
    Yt = (j, A, t, e, l, a, i, u, c, G) => {
      (A = O(A)),
        (l = z(e, l)),
        oA([], [j], (q) => {
          q = q[0];
          var m = \`\${q.name}.\${A}\`,
            N = {
              get() {
                yA(\`Cannot access \${m} due to unbound types\`, [t, i]);
              },
              enumerable: !0,
              configurable: !0,
            };
          return (
            c
              ? (N.set = () =>
                  yA(\`Cannot access \${m} due to unbound types\`, [t, i]))
              : (N.set = (g) => H(m + " is a read-only property")),
            Object.defineProperty(q.registeredClass.instancePrototype, A, N),
            oA([], c ? [t, i] : [t], (g) => {
              var T = g[0],
                P = {
                  get() {
                    var y = Rj(this, q, m + " getter");
                    return T.fromWireType(l(a, y));
                  },
                  enumerable: !0,
                };
              if (c) {
                c = z(u, c);
                var b = g[1];
                P.set = function (y) {
                  var qA = Rj(this, q, m + " setter"),
                    X = [];
                  c(G, qA, b.toWireType(X, y)), zA(X);
                };
              }
              return (
                Object.defineProperty(
                  q.registeredClass.instancePrototype,
                  A,
                  P,
                ),
                []
              );
            }),
            []
          );
        });
    },
    Sj = [],
    HA = [0, 1, , 1, null, 1, !0, 1, !1, 1],
    _j = (j) => {
      j > 9 && --HA[j + 1] === 0 && ((HA[j] = void 0), Sj.push(j));
    },
    V = {
      toValue: (j) => (j || H(\`Cannot use deleted val. handle = \${j}\`), HA[j]),
      toHandle: (j) => {
        switch (j) {
          case void 0:
            return 2;
          case null:
            return 4;
          case !0:
            return 6;
          case !1:
            return 8;
          default: {
            let A = Sj.pop() || HA.length;
            return (HA[A] = j), (HA[A + 1] = 1), A;
          }
        }
      },
    },
    Wt = {
      name: "emscripten::val",
      fromWireType: (j) => {
        var A = V.toValue(j);
        return _j(j), A;
      },
      toWireType: (j, A) => V.toHandle(A),
      readValueFromPointer: MA,
      destructorFunction: null,
    },
    Mj = (j) => Z(j, Wt),
    cj = (j, A, t) => {
      switch (A) {
        case 1:
          return t
            ? function (e) {
                return this.fromWireType(Y[e]);
              }
            : function (e) {
                return this.fromWireType(S[e]);
              };
        case 2:
          return t
            ? function (e) {
                return this.fromWireType(rA[e >> 1]);
              }
            : function (e) {
                return this.fromWireType(AA[e >> 1]);
              };
        case 4:
          return t
            ? function (e) {
                return this.fromWireType(eA[e >> 2]);
              }
            : function (e) {
                return this.fromWireType(I[e >> 2]);
              };
        default:
          throw new TypeError(\`invalid integer width (\${A}): \${j}\`);
      }
    };
  function Zt(j) {
    return j === 0 ? "object" : j === 1 ? "number" : "string";
  }
  var zt = (j, A, t, e, l) => {
      A = O(A);
      let a = Zt(l);
      switch (a) {
        case "object": {
          let G = function () {};
          (G.values = {}),
            Z(j, {
              name: A,
              constructor: G,
              valueType: a,
              fromWireType: function (q) {
                return this.constructor.values[q];
              },
              toWireType: (q, m) => m.value,
              readValueFromPointer: cj(A, t, e),
              destructorFunction: null,
            }),
            KA(A, G);
          break;
        }
        case "number": {
          var i = {};
          Z(j, {
            name: A,
            keysMap: i,
            valueType: a,
            fromWireType: (G) => G,
            toWireType: (G, q) => q,
            readValueFromPointer: cj(A, t, e),
            destructorFunction: null,
          }),
            KA(A, i),
            delete r[A].argCount;
          break;
        }
        case "string": {
          var u = {},
            c = {},
            i = {};
          Z(j, {
            name: A,
            valuesMap: u,
            reverseMap: c,
            keysMap: i,
            valueType: a,
            fromWireType: function (q) {
              return this.reverseMap[q];
            },
            toWireType: function (q, m) {
              return this.valuesMap[m];
            },
            readValueFromPointer: cj(A, t, e),
            destructorFunction: null,
          }),
            KA(A, i),
            delete r[A].argCount;
          break;
        }
      }
    },
    Cj = (j, A) => {
      var t = JA[j];
      return t === void 0 && H(\`\${A} has unknown type \${Oj(j)}\`), t;
    },
    Vt = (j, A, t) => {
      var e = Cj(j, "enum");
      switch (((A = O(A)), e.valueType)) {
        case "object": {
          var l = e.constructor,
            a = Object.create(e.constructor.prototype, {
              value: { value: t },
              constructor: { value: jj(\`\${e.name}_\${A}\`, function () {}) },
            });
          (l.values[t] = a), (l[A] = a);
          break;
        }
        case "number": {
          e.keysMap[A] = t;
          break;
        }
        case "string": {
          (e.valuesMap[A] = t), (e.reverseMap[t] = A), (e.keysMap[A] = A);
          break;
        }
      }
    },
    Xt = (j, A) => {
      switch (A) {
        case 4:
          return function (t) {
            return this.fromWireType(pA[t >> 2]);
          };
        case 8:
          return function (t) {
            return this.fromWireType(lA[t >> 3]);
          };
        default:
          throw new TypeError(\`invalid float width (\${A}): \${j}\`);
      }
    },
    Qt = (j, A, t) => {
      (A = O(A)),
        Z(j, {
          name: A,
          fromWireType: (e) => e,
          toWireType: (e, l) => l,
          readValueFromPointer: Xt(A, t),
          destructorFunction: null,
        });
    },
    A6 = (j, A, t, e, l, a, i, u) => {
      var c = oj(A, t);
      (j = O(j)),
        (j = wj(j)),
        (l = z(e, l, i)),
        KA(
          j,
          function () {
            yA(\`Cannot call \${j} due to unbound types\`, c);
          },
          A - 1,
        ),
        oA([], c, (G) => {
          var q = [G[0], null].concat(G.slice(1));
          return Pj(j, Ej(j, q, null, l, a, i), A - 1), [];
        });
    },
    j6 = (j, A, t, e, l) => {
      A = O(A);
      let a = e === 0,
        i = (c) => c;
      if (a) {
        var u = 32 - 8 * t;
        (i = (c) => (c << u) >>> u), (l = i(l));
      }
      Z(j, {
        name: A,
        fromWireType: i,
        toWireType: (c, G) => G,
        readValueFromPointer: gj(A, t, e !== 0),
        destructorFunction: null,
      });
    },
    t6 = (j, A, t) => {
      var e = [
          Int8Array,
          Uint8Array,
          Int16Array,
          Uint16Array,
          Int32Array,
          Uint32Array,
          Float32Array,
          Float64Array,
          BigInt64Array,
          BigUint64Array,
        ],
        l = e[A];
      function a(i) {
        var u = I[i >> 2],
          c = I[(i + 4) >> 2];
        return new l(Y.buffer, c, u);
      }
      (t = O(t)),
        Z(
          j,
          { name: t, fromWireType: a, readValueFromPointer: a },
          { ignoreDuplicateRegistrations: !0 },
        );
    },
    r6 = (j, A, t, e) => {
      if (!(e > 0)) return 0;
      for (var l = t, a = t + e - 1, i = 0; i < j.length; ++i) {
        var u = j.codePointAt(i);
        if (u <= 127) {
          if (t >= a) break;
          A[t++] = u;
        } else if (u <= 2047) {
          if (t + 1 >= a) break;
          (A[t++] = 192 | (u >> 6)), (A[t++] = 128 | (u & 63));
        } else if (u <= 65535) {
          if (t + 2 >= a) break;
          (A[t++] = 224 | (u >> 12)),
            (A[t++] = 128 | ((u >> 6) & 63)),
            (A[t++] = 128 | (u & 63));
        } else {
          if (t + 3 >= a) break;
          (A[t++] = 240 | (u >> 18)),
            (A[t++] = 128 | ((u >> 12) & 63)),
            (A[t++] = 128 | ((u >> 6) & 63)),
            (A[t++] = 128 | (u & 63)),
            i++;
        }
      }
      return (A[t] = 0), t - l;
    },
    e6 = (j, A, t) => r6(j, S, A, t),
    k6 = (j) => {
      for (var A = 0, t = 0; t < j.length; ++t) {
        var e = j.charCodeAt(t);
        e <= 127
          ? A++
          : e <= 2047
            ? (A += 2)
            : e >= 55296 && e <= 57343
              ? ((A += 4), ++t)
              : (A += 3);
      }
      return A;
    },
    Dj = globalThis.TextDecoder && new TextDecoder(),
    Kj = (j, A, t, e) => {
      var l = A + t;
      if (e) return l;
      for (; j[A] && !(A >= l); ) ++A;
      return A;
    },
    xj = (j, A = 0, t, e) => {
      var l = Kj(j, A, t, e);
      if (l - A > 16 && j.buffer && Dj) return Dj.decode(j.subarray(A, l));
      for (var a = ""; A < l; ) {
        var i = j[A++];
        if (!(i & 128)) {
          a += String.fromCharCode(i);
          continue;
        }
        var u = j[A++] & 63;
        if ((i & 224) == 192) {
          a += String.fromCharCode(((i & 31) << 6) | u);
          continue;
        }
        var c = j[A++] & 63;
        if (
          ((i & 240) == 224
            ? (i = ((i & 15) << 12) | (u << 6) | c)
            : (i = ((i & 7) << 18) | (u << 12) | (c << 6) | (j[A++] & 63)),
          i < 65536)
        )
          a += String.fromCharCode(i);
        else {
          var G = i - 65536;
          a += String.fromCharCode(55296 | (G >> 10), 56320 | (G & 1023));
        }
      }
      return a;
    },
    l6 = (j, A, t) => (j ? xj(S, j, A, t) : ""),
    n6 = (j, A) => {
      A = O(A);
      var t = !0;
      Z(j, {
        name: A,
        fromWireType(e) {
          var l = I[e >> 2],
            a = e + 4,
            i;
          if (t) i = l6(a, l, !0);
          else {
            i = "";
            for (var u = 0; u < l; ++u) i += String.fromCharCode(S[a + u]);
          }
          return EA(e), i;
        },
        toWireType(e, l) {
          l instanceof ArrayBuffer && (l = new Uint8Array(l));
          var a,
            i = typeof l == "string";
          i ||
            (ArrayBuffer.isView(l) && l.BYTES_PER_ELEMENT == 1) ||
            H("Cannot pass non-string to std::string"),
            t && i ? (a = k6(l)) : (a = l.length);
          var u = fj(4 + a + 1),
            c = u + 4;
          if (((I[u >> 2] = a), i))
            if (t) e6(l, c, a + 1);
            else
              for (var G = 0; G < a; ++G) {
                var q = l.charCodeAt(G);
                q > 255 &&
                  (EA(u),
                  H("String has UTF-16 code units that do not fit in 8 bits")),
                  (S[c + G] = q);
              }
          else S.set(l, c);
          return e !== null && e.push(EA, u), u;
        },
        readValueFromPointer: MA,
        destructorFunction(e) {
          EA(e);
        },
      });
    },
    Uj = globalThis.TextDecoder ? new TextDecoder("utf-16le") : void 0,
    s6 = (j, A, t) => {
      var e = j >> 1,
        l = Kj(AA, e, A / 2, t);
      if (l - e > 16 && Uj) return Uj.decode(AA.subarray(e, l));
      for (var a = "", i = e; i < l; ++i) {
        var u = AA[i];
        a += String.fromCharCode(u);
      }
      return a;
    },
    a6 = (j, A, t) => {
      if (((t ??= 2147483647), t < 2)) return 0;
      t -= 2;
      for (
        var e = A, l = t < j.length * 2 ? t / 2 : j.length, a = 0;
        a < l;
        ++a
      ) {
        var i = j.charCodeAt(a);
        (rA[A >> 1] = i), (A += 2);
      }
      return (rA[A >> 1] = 0), A - e;
    },
    i6 = (j) => j.length * 2,
    u6 = (j, A, t) => {
      for (var e = "", l = j >> 2, a = 0; !(a >= A / 4); a++) {
        var i = I[l + a];
        if (!i && !t) break;
        e += String.fromCodePoint(i);
      }
      return e;
    },
    o6 = (j, A, t) => {
      if (((t ??= 2147483647), t < 4)) return 0;
      for (var e = A, l = e + t - 4, a = 0; a < j.length; ++a) {
        var i = j.codePointAt(a);
        if ((i > 65535 && a++, (eA[A >> 2] = i), (A += 4), A + 4 > l)) break;
      }
      return (eA[A >> 2] = 0), A - e;
    },
    E6 = (j) => {
      for (var A = 0, t = 0; t < j.length; ++t) {
        var e = j.codePointAt(t);
        e > 65535 && t++, (A += 4);
      }
      return A;
    },
    _6 = (j, A, t) => {
      t = O(t);
      var e, l, a;
      A === 2 ? ((e = s6), (l = a6), (a = i6)) : ((e = u6), (l = o6), (a = E6)),
        Z(j, {
          name: t,
          fromWireType: (i) => {
            var u = I[i >> 2],
              c = e(i + 4, u * A, !0);
            return EA(i), c;
          },
          toWireType: (i, u) => {
            typeof u != "string" &&
              H(\`Cannot pass non-string to C++ string type \${t}\`);
            var c = a(u),
              G = fj(4 + c + A);
            return (
              (I[G >> 2] = c / A),
              l(u, G + 4, c + A),
              i !== null && i.push(EA, G),
              G
            );
          },
          readValueFromPointer: MA,
          destructorFunction(i) {
            EA(i);
          },
        });
    },
    c6 = (j, A) => {
      Mj(j);
    },
    d6 = (j, A, t, e, l, a) => {
      ZA[j] = {
        name: O(A),
        rawConstructor: z(t, e),
        rawDestructor: z(l, a),
        fields: [],
      };
    },
    G6 = (j, A, t, e, l, a, i, u, c, G) => {
      ZA[j].fields.push({
        fieldName: O(A),
        getterReturnType: t,
        getter: z(e, l),
        getterContext: a,
        setterArgumentType: i,
        setter: z(u, c),
        setterContext: G,
      });
    },
    q6 = (j, A) => {
      (A = O(A)),
        Z(j, {
          isVoid: !0,
          name: A,
          fromWireType: () => {},
          toWireType: (t, e) => {},
        });
    },
    Yj = 0,
    f6 = () => {
      (sj = !1), (Yj = 0);
    },
    dj = [],
    m6 = (j) => {
      var A = dj.length;
      return dj.push(j), A;
    },
    v6 = (j, A) => {
      for (var t = new Array(j), e = 0; e < j; ++e)
        t[e] = Cj(I[(A + e * 4) >> 2], \`parameter \${e}\`);
      return t;
    },
    B6 = (j, A, t) => {
      var e = [],
        l = j(e, t);
      return e.length && (I[A >> 2] = V.toHandle(e)), l;
    },
    p6 = {},
    Wj = (j) => {
      var A = p6[j];
      return A === void 0 ? O(j) : A;
    },
    F6 = (j, A, t) => {
      var e = 8,
        [l, ...a] = v6(j, A),
        i = l.toWireType.bind(l),
        u = a.map((m) => m.readValueFromPointer.bind(m));
      j--;
      var c = new Array(j),
        G = (m, N, g, T) => {
          for (var P = 0, b = 0; b < j; ++b) (c[b] = u[b](T + P)), (P += e);
          var y;
          switch (t) {
            case 0:
              y = V.toValue(m).apply(null, c);
              break;
            case 2:
              y = Reflect.construct(V.toValue(m), c);
              break;
            case 3:
              y = c[0];
              break;
            case 1:
              y = V.toValue(m)[Wj(N)](...c);
              break;
          }
          return B6(i, g, y);
        },
        q = \`methodCaller<(\${a.map((m) => m.name)}) => \${l.name}>\`;
      return m6(jj(q, G));
    },
    N6 = (j) => {
      j > 9 && (HA[j + 1] += 1);
    },
    J6 = (j, A, t, e, l) => dj[j](A, t, e, l),
    H6 = (j) => V.toHandle(Wj(j)),
    g6 = () => V.toHandle({}),
    L6 = (j) => {
      var A = V.toValue(j);
      zA(A), _j(j);
    },
    h6 = (j, A, t) => {
      (j = V.toValue(j)), (A = V.toValue(A)), (t = V.toValue(t)), (j[A] = t);
    },
    xA = {},
    Zj = (j) => {
      if (j instanceof jA || j == "unwind") return K;
      d(1, j);
    },
    zj = () => sj || Yj > 0,
    Vj = (j) => {
      (K = j), zj() || (r.onExit?.(j), (tA = !0)), d(j, new jA(j));
    },
    I6 = (j, A) => {
      (K = j), Vj(j);
    },
    $6 = I6,
    T6 = () => {
      if (!zj())
        try {
          $6(K);
        } catch (j) {
          Zj(j);
        }
    },
    y6 = (j) => {
      if (!tA)
        try {
          j(), T6();
        } catch (A) {
          Zj(A);
        }
    },
    P6 = () => performance.now(),
    b6 = (j, A) => {
      if ((xA[j] && (clearTimeout(xA[j].id), delete xA[j]), !A)) return 0;
      var t = setTimeout(() => {
        delete xA[j], y6(() => Qj(j, P6()));
      }, A);
      return (xA[j] = { id: t, timeout_ms: A }), 0;
    },
    O6 = () => 2147483648,
    w6 = (j, A) => Math.ceil(j / A) * A,
    R6 = (j) => {
      var A = kj.buffer.byteLength,
        t = ((j - A + 65535) / 65536) | 0;
      try {
        return kj.grow(t), dA(), 1;
      } catch {}
    },
    S6 = (j) => {
      var A = S.length;
      j >>>= 0;
      var t = O6();
      if (j > t) return !1;
      for (var e = 1; e <= 4; e *= 2) {
        var l = A * (1 + 0.2 / e);
        l = Math.min(l, j + 100663296);
        var a = Math.min(t, w6(Math.max(j, l), 65536)),
          i = R6(a);
        if (i) return !0;
      }
      return !1;
    },
    Gj = {},
    M6 = () => E || "./this.program",
    qj = () => {
      if (!qj.strings) {
        var j =
            (globalThis.navigator?.language ?? "C").replace("-", "_") +
            ".UTF-8",
          A = {
            USER: "web_user",
            LOGNAME: "web_user",
            PATH: "/",
            PWD: "/",
            HOME: "/home/web_user",
            LANG: j,
            _: M6(),
          };
        for (var t in Gj) Gj[t] === void 0 ? delete A[t] : (A[t] = Gj[t]);
        var e = [];
        for (var t in A) e.push(\`\${t}=\${A[t]}\`);
        qj.strings = e;
      }
      return qj.strings;
    },
    C6 = (j) => 52,
    D6 = 9007199254740992,
    K6 = -9007199254740992,
    x6 = (j) => (j < K6 || j > D6 ? NaN : Number(j));
  function U6(j, A, t, e) {
    return (A = x6(A)), 70;
  }
  var Y6 = [null, [], []],
    W6 = (j, A) => {
      var t = Y6[j];
      A === 0 || A === 10
        ? ((j === 1 ? J : h)(xj(t)), (t.length = 0))
        : t.push(A);
    },
    Z6 = (j, A, t, e) => {
      for (var l = 0, a = 0; a < t; a++) {
        var i = I[A >> 2],
          u = I[(A + 4) >> 2];
        A += 8;
        for (var c = 0; c < u; c++) W6(j, S[i + c]);
        l += u;
      }
      return (I[e >> 2] = l), 0;
    };
  if (
    (Jt(),
    wt(),
    r.noExitRuntime && (sj = r.noExitRuntime),
    r.print && (J = r.print),
    r.printErr && (h = r.printErr),
    r.wasmBinary && (aA = r.wasmBinary),
    r.arguments && (s = r.arguments),
    r.thisProgram && (E = r.thisProgram),
    r.preInit)
  )
    for (
      typeof r.preInit == "function" && (r.preInit = [r.preInit]);
      r.preInit.length > 0;

    )
      r.preInit.shift()();
  var Xj, fj, EA, Qj, z6, V6, kj, At;
  function X6(j) {
    (Xj = j.N),
      (fj = j.O),
      (EA = j.P),
      (Qj = j.R),
      (z6 = kj = j.L),
      (V6 = At = j.Q);
  }
  var Q6 = {
    p: dt,
    y: Gt,
    I: ft,
    r: vt,
    F: Bt,
    o: Mt,
    H: xt,
    b: Ut,
    d: Yt,
    D: Mj,
    n: zt,
    a: Vt,
    q: Qt,
    g: A6,
    e: j6,
    c: t6,
    E: n6,
    h: _6,
    u: c6,
    J: d6,
    s: G6,
    G: q6,
    w: f6,
    k: F6,
    f: _j,
    K: N6,
    j: J6,
    l: H6,
    t: g6,
    i: L6,
    m: h6,
    x: b6,
    z: S6,
    C: C6,
    A: U6,
    B: Z6,
    v: Vj,
  };
  function Ar() {
    iA();
    function j() {
      (r.calledRun = !0),
        !tA && (OA(), kA?.(r), r.onRuntimeInitialized?.(), w());
    }
    r.setStatus
      ? (r.setStatus("Running..."),
        setTimeout(() => {
          setTimeout(() => r.setStatus(""), 1), j();
        }, 1))
      : j();
  }
  var UA;
  return (
    (UA = await R()),
    Ar(),
    nA
      ? (k = r)
      : (k = new Promise((j, A) => {
          (kA = j), (BA = A);
        })),
    k
  );
}
var et = tr;
var kt =
  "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ABA2AsADIAJB3RkgA0HAA2oQJSACQbwxQQAQJSADIAAsABE2ArADIAJB3RkgA0GwA2oQJSACQbwxQQAQJSADIAAsABI2AqADIAJB3RkgA0GgA2oQJSACQbwxQQAQJSADIAAsABM2ApADIAJB3RkgA0GQA2oQJSACQbwxQQAQJSADIAAsABQ2AoADIAJB3RkgA0GAA2oQJSACQbwxQQAQJSADIAAsABU2AvACIAJB3RkgA0HwAmoQJSACQbwxQQAQJSADIAAsABY2AuACIAJB3RkgA0HgAmoQJSACQbwxQQAQJSADIAAsABc2AtACIAJB3RkgA0HQAmoQJSACQbwxQQAQJSADIAAsABg2AsACIAJB3RkgA0HAAmoQJSACQbwxQQAQJSADIAAsABk2ArACIAJB3RkgA0GwAmoQJSACQbwxQQAQJSADIAAsABo2AqACIAJB3RkgA0GgAmoQJSACQbwxQQAQJSADIAAsABs2ApACIAJB3RkgA0GQAmoQJSACQbwxQQAQJSADIAAsABw2AoACIAJB3RkgA0GAAmoQJSACQbwxQQAQJSADIAAsAB02AvABIAJB3RkgA0HwAWoQJSACQbwxQQAQJSADIAAsAB42AuABIAJB3RkgA0HgAWoQJSACQbwxQQAQJSADIAAsAB82AtABIAJB3RkgA0HQAWoQJSACQbwxQQAQJSADIAAsACA2AsABIAJB3RkgA0HAAWoQJSACQbwxQQAQJSADIAAsACE2ArABIAJB3RkgA0GwAWoQJSACQbwxQQAQJSADIAAsACI2AqABIAJB3RkgA0GgAWoQJSACQbwxQQAQJSADIAAsACM2ApABIAJB3RkgA0GQAWoQJSACQbwxQQAQJSADIAAsACQ2AoABIAJB3RkgA0GAAWoQJSACQbwxQQAQJSADIAAsACU2AnAgAkHdGSADQfAAahAlIAJBvDFBABAlIAMgACwAJjYCYCACQd0ZIANB4ABqECUgAkG8MUEAECUgAyAALAAnNgJQIAJB3RkgA0HQAGoQJSACQdr7AEEAECUgAyAALAAoNgJEIAMgATYCQCACQbzKACADQUBrECUgAyAALAApNgI0IAMgATYCMCACQeHKACADQTBqECUgAyAALAAqNgIkIAMgATYCICACQfjDACADQSBqECUgAyAALAArNgIUIAMgATYCECACQdDDACAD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ASABKQMIIgVCAYY3AwggACAFQj+IPAAJIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAKIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAALIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAMIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAANIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAOIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAPIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAQIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAARIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAASIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAATIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAUIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAVIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAWIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAXIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAYIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAZIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAaIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAbIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAcIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAdIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAeIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAfIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAgIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAhIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAiIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAjIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9IQUgBEEPSg0BDAILCyAFpyEDC0HAACADawUgAgtBAWs2AhAgASABKQMIIgVCAYY3AwggACAFQj+IPAAkIAEgASgCECICQQBMBH9BwAAgAmutIQUgASgCBCECAkADQCACBEAgASABKAIAIgNBAWo2AgAgAzEAACEGIAEgAkEBayICNgIEIAEgASkDCCAGIAWnIgRBCGsiA62GhDcDCCAFQgh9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AmogCCAJIAogByAAKALAAREFAAsgAigCFEUNAyAKICxtIQEgCSAtbSEDIBhBCEwEQCAnIBYgDEEQaiAIIAMgASAAKAKwARELACAmIBYgKSAIIAMgASAAKAKwARELAAwECyAnIBYgDEEQaiAIIAMgASAYIAAoAsABEQUAICYgFiApIAggAyABIBggACgCwAERBQAMAwsCQCAAKAJUIgFBFEYEQCAAQekHNgJQDAELIAAgAUEBajYCVCAuIAFBAnRqQfMHNgIACyACQQM6ALgCDAILIAUEQCAQIAEtAIQDaiEFIAEgDCwAAiIGaiwAhgQgBHQhBCABIAZBAXRqIhAsAKcFIAEgBkECdGoiDi4BqAQhBiAQLACmBSAOLgGmBCEOIBAuAcYDIRAgAS0AhQMhFQJAIAdBCEwEQCAoICUgDEGQgAJqIAggCSAKIBAgBCAFIAAoArQBEQ0ADAELICggJSAMQZCAAmogCCAJIAogECAEIAUgByAAKALEAREIAAsgAigCFEUNAiAKICxtIQEgCSAtbSEEIAsgFWohBSADdCEHIAN0IQMgGEEITARAICcgFiAMQRBqIAggBCABIA4gByAFIAAoArQBEQ0AICYgFiApIAggBCABIAYgAyAFIAAoArQBEQ0ADAMLICcgFiAMQRBqIAggBCABIA4gByAFIBggACgCxAERCAAgJiAWICkgCCAEIAEgBiADIAUgGCAAKALEAREIAAwCCwJAIAAoAlQiAUEURgRAIABB6Qc2AlAMAQsgACABQQFqNgJUIC4gAUECdGpB8wc2AgALIAJBAzoAuAIMAQsCQCAaQf8BcSIFQQFHDQAgBkEBRw0AIDQtACpFBEACQCAHQQhMBEAgKCAlIAxBkIACaiAVIAggCSAKIAAoAqwBEQUADAELICggJSAMQZCAAmogFSAIIAkgCiAHIAAoArwBEQkACyACKAIURQ0CIAogLG0hASAJIC1tIQMgDEGQwAFqIQQgGEEITARAICcgFiAMQRBqIBkgCCADIAEgACgCrAERBQAgJiAWICkgBCAIIAMgASAAKAKsAREFAAwDCyAnIBYgDEEQaiAZIAggAyABIBggACgCvAERCQAgJiAWICkgBCAIIAMgASAYIAAoArwBEQkADAILIBAgAS0AhANqIQUgASAMLAADIgZqLACWBCAEdCEQIAEgDCwAAiIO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IAEgA0IBhiIENwMIIAogB0E0bGoiCSADQj+IPAAAIAEgAEEBTAR/QcEAIABrrSEDIAEoAgQhAAJAA0AgAARAIAEgASgCACIGQQFqNgIAIAYxAAAhBSABIABBAWsiADYCBCABIAQgBSADpyILQQhrIgathoQiBDcDCCADQgh9IQMgC0EPSg0BDAILCyADpyEGC0HAACAGawUgBgtBAWsiADYCECABIARCAYYiAzcDCCAJIARCP4g8ACwgB0EBaiIHIAhHDQALIAJBCUgEQCAIIQcDQCABIABBAUwEf0HAACAAa60hBCABKAIEIQACQANAIAAEQCABIAEoAgAiAkEBajYCACACMQAAIQUgASAAQQFrIgA2AgQgASADIAUgBKciAkEIayIGrYaEIgM3AwggBEIIfSEEIAJBD0oNAQwCCwsgBKchBgtBwAAgBmsFIAALQQJrIgA2AhAgASADQgKGIgM3AwggB0EBaiIHQQhHDQALC0EAIQADQCAKIABBNGxqIAEQhgEgAEEBaiIAIAhHDQALCwuoGgEFfyAAQdiIATYCACAAKAKIGSICIAAoAowZIgFHBEADQCAAIAFBBGsoAgAiAwR/IAMQchAmIAAoAogZIQIgACgCjBkFIAELQQRrIgE2AowZIAEgAkcNAAsLIAIEQCAAIAI2AowZIAIQJgsgACgC6BAiAyAAKALkECICRwRAQQAhAQNAIAIgAUECdGooAgAiBARAIAQQcRAmIAAoAugQIQMgACgC5BAhAgsgAUEBaiIBIAMgAmtBAnVJDQALCyAAQQA2ApARIAAoAoQRIgIgACgCgBEiAWtBAnUiA0EDTwRAA0AgASgCABAmIAAgACgCgBFBBGoiATYCgBEgACgChBEiAiABa0ECdSIDQQJLDQALC0GABCEEAkACQAJAIANBAWsOAgEAAgtBgAghBAsgACAENgKMEQsCQCABIAJGDQADQCABKAIAECYgAUEEaiIBIAJHDQALIAAoAoARIgIgACgChBEiAUYNACAAIAEgAiABa0EDakF8cWo2AoQRCyAAKAL8ECIBBEAgARAmCyAAKALwECIBBEAgACABNgL0ECABECYLIAAoAuQQIgEEQCAAIAE2AugQIAEQJgsgAEGIDGoQLCAAQYQMahAsIABBgAxqECwgAEH8C2oQLCAAQfgLahAsIABB9AtqECwgAEHwC2oQLCAAQewLahAsIABB6AtqECwgAEHkC2oQLCAAQeALahAsIABB3AtqECwgAEHYC2oQLCAAQdQLahAsIABB0AtqECwgAEHMC2oQLCAAQcgLahAsIABBxAtqECwgAEHAC2oQLCAAQbwLahAsIABBuAtqECwgAEG0C2oQLCAAQbALahAsIABBrAtqECwgAEGoC2oQLCAAQaQLahAsIABBoAtqECwgAEGcC2oQLCAAQZgLahAsIABBlAtqECwgAEGQC2oQLCAAQYwLahAsIABBADYCiAsgACgC/AoiAiAAKAL4CiIBa0ECdSIDQQNPBEADQCABKAIAECYgACAAKAL4CkEEaiIBNgL4CiAAKAL8CiICIAFrQQJ1IgNBAksNAAsLQYAEIQQCQAJAAkAgA0EBaw4CAQACC0GACCEECyAAIAQ2AoQLCwJAIAEgAkYNAANAIAEoAgAQJiABQQRqIgEgAkcNAAsgACgC+AoiAiAAKAL8CiIBRg0AIAAgASACIAFrQQNqQXxxajYC/AoLIAAoAvQKIgEEQCABECYLAkAgACgC7AoiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKALkCiIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAtwKIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLQdgKIQEDQAJAIAAgAUEIayIBaigCBCICRQ0AIAIgAigCBCIDQQFrNgIEIAMNACACIAIoAgAoAggRAAAgAhArCyABQdgGRw0ACwJAIAAoAtQGIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCzAYiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKALEBiIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoArwGIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCtAYiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAKsBiIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAqQGIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCnAYiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAKUBiIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAowGIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgChAYiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAL8BSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAvQFIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgC7AUiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKALkBSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAtwFIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgC1AUiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKALMBSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAsQFIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCvAUiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAK0BSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAqwFIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCpAUiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAKcBSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoApQFIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgCjAUiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKAKEBSIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAvwEIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgC9AQiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsCQCAAKALsBCIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCwJAIAAoAuQEIgFFDQAgASABKAIEIgJBAWs2AgQgAg0AIAEgASgCACgCCBEAACABECsLAkAgACgC3AQiAUUNACABIAEoAgQiAkEBazYCBCACDQAgASABKAIAKAIIEQAAIAEQKwsgACgCxAQiAwRAIABBzARqIQQDQCAAKAK0BCIFIAAoAsAEIgJBCHZB/P//B3FqKAIAIAJB/wdxQQJ0aigCACEBIAAgA0EBazYCxAQgACACQQFqIgI2AsAEIAJBgBBPBEAgBSgCABAmIAAgACgCtARBBGo2ArQEIAAgACgCwARBgAhrNgLABAsgACAAKALIBCABKAIYazYCyAQCQCAAKALQBCAAKALMBGtBP00EQCAEIAEQLgwBCyABKAIUECYgASgCICICBEAgASACNgIkIAIQJgsgARAmCyAAKALEBCIDDQALCwJAIAAoAqwEIgFFDQAgACgC0AQgACgCzARrQT9NBEAgAEHMBGogARAuDAELIAEoAhQQJiABKAIgIgIEQCABIAI2AiQgAhAmCyABECYLIAAoAtAEIgQgACgCzAQiA0cEQEEAIQIDQCADIAJBAnRqKAIAIgEEQCABKAIUECYgASgCICIDBEAgASADNgIkIAMQJgsgARAmIAAoAtAEIQQgACgCzAQhAwsgAkEBaiICIAQgA2tBAnVJDQALCyADBEAgACADNgLQBCADECYLIABBADYCxAQgACgCuAQiAiAAKAK0BCIBa0ECdSIDQQNPBEAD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LQCkBCIHIA0tAKUEIgNBAXFyRQ0AIAMhASANKAKIGSANKAKMGUcNACANQdwQahChASAjIA0oApARNgIMDAILIAcNACABQQFxDQAgI0EBNgIMQQ0hBQwBCwJAIA0oAugQIgMgDSgC5BAiAWtBAnUiByANKALcEEkNACABIANHBEADQCABIAVBAnRqKAIAIgMtAGhFBEAgAygCZEUNAwsgBUEBaiIFIAdHDQALCyAjQQE2AgxBCSEFDAELAkBBAAJ/An8CQCAEBEAgDSgCtAQiAyANKALABCIBQQh2Qfz//wdxaigCACABQf8HcUECdGooAgAhGSANIARBAWs2AsQEIA0gAUEBaiIBNgLABCABQYAQTwRAIAMoAgAQJiANIA0oArQEQQRqNgK0BCANIA0oAsAEQYAIazYCwAQLIA0gDSgCyAQgGSgCGCIDazYCyAQgGSgCFCEEIA5BADYCGCAOQgA3AxAgDiADNgIMIA4gBDYCCCAEIQFBQCADRQ0CGiAOIAFBAWoiATYCCCAEMQAAISwgDiADQQFrIgU2AgwgDiAsQjiGIis3AxAgBUUNASAOIARBAmoiATYCCCAEMQABISwgDiADQQJrIgU2AgwgDiArICxCMIaEIis3AxAgBUUNASAOIARBA2oiATYCCCAEMQACISwgDiADQQNrIgU2AgwgDiArICxCKIaEIis3AxAgBUUNASAOIARBBGoiATYCCCAEMQADISwgDiADQQRrIgU2AgwgDiArICxCIIaEIis3AxAgBUUNASAOIARBBWoiATYCCCAEMQAEISwgDiADQQVrIgU2AgwgDiArICxCGIaEIis3AxAgBUUNASAOIARBBmoiATYCCCAEMQAFISwgDiADQQZrIgU2AgwgDiArICxCEIaEIis3AxAgBUUNASAOIARBB2oiATYCCCAEMQAGISwgDiADQQdrIgU2AgwgDiArICxCCIaEIis3AxAgBUUNASAOIARBCGoiATYCCCAEMQAHISwgDiADQQhrIgI2AgwgDiArICyEIis3AxBBSAwCC0EBIQECQCANLQClBEEBRw0AIA0oAogZIA0oAowZRw0AQQ0hBQwECyANIA5BIGoQoAEhBSAOLQAgDAILQUALIQUgDiAFQQcgAyADQQdPG0EDdGoiA0FAayIMNgIYIA5BADoAByAOQQA7AAUCQAJAIANBQEwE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BEAgAUECOgC4AgsCQCAZRQ0AIAkoAtAEIAkoAswEa0E/TQRAIAlBzARqIBkQLgwBCyAZKAIUECYgGSgCICIBBEAgGSABNgIkIAEQJgsgGRAmCyANKAIAIgEEQCAKIAE2AswKIAEQJgsCQCAKKALACiICRQ0AIAIgAigCAEEBayIBNgIAIAENACAKKAK8CiIBBEAgARAmIAooAsAKIgJFDQELIAIQJgsgGCgCACIBBEAgCiABNgKUBiABECYLAkAgCigCCCIBRQ0AIAEgASgCBCICQQFrNgIEIAINACABIAEoAgAoAggRAAAgARArCyAKECYMBwsgBUEBaiICQYCAgIAETw0MIANB/////wMgBCABayIEQQF1IgcgAiACIAdJGyAEQfz///8HTxsiAgR/IAJBgICAgARPDQIgAkECdBAnBUEACyIHaiIEIAo2AgAgBCAFQQJ0ayEFIAMEQCAFIAEgA/wKAAALIAYgByACQQJ0ajYCPCAGIARBBGoiAzYCOCAGIAU2AjQgAUUNACABECYLIAYgAzYCOCARKAIAIQMCQCARKAIQIgJBAEoEQCARKAIEIQEMAQsgESkDCCEsQcAAIAJrIgWtIS4CQEHHACACQQ8gBSAFQQ9OG2prQQN2IgIgESgCBCIBIAEgAksbIgZBCEkEQCADIQIMAQsCQCARIAMgASACIAEgAkkbakEBak8NACADIBtPDQAgAyECDAELIAFBAWshBP0MAAAAAAAAAAAAAAAAAAAAACAs/R4AITEgBf0R/QwAAAAA+P///wAAAAAAAAAA/a4BITIgASAGQQFqrSIsQn6EICx8Ii2nIgJrIQEgAiADaiECIC4gLUIDhn0hLkIAISwDQCAxIAP9Ef0MAAAAAAEAAAAAAAAAAAAAAP2uASIz/RsALwAA/RD9iQH9qQH9yQEiMf0dACAy/Qz4////+P////j////4/////a4B/ckBIjT9HQCG/RIgMf0dASA0/R0Bhv0eAf1QITEgMv0M8P////D////w////8P////2uASEyIAQiBUECayEEIANBAmohAyAsQgJ8IiwgLVINAAsgESAFQQFrNgIEIBEgM/0bAUEBajYCACARIDEgMf0MAAAAAAAAAAAAAAAAAAAAAP0NCAkKCwwNDg8AAQIDBAUGB/1QIjH9WwMIACAx/R0AISwLAkADQCABBEAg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K6chCAtBwAAgCGsLIgFBCGsiAjYCECADIC1CCIYiLDcDCCAtQjiIISsgLUL//////////xFYBEAgBCArp0ECdCIBLwGArQE7AQIgAS8Bgq0BDAILICtC/wFRBEAgAUEXTARAQcgAIAFrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICwgLSArpyIBQQhrIgithoQiLDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBEGsiATYCECADICxCEIYiLTcDCCAEICxCMIg9AQIgAyACQR9MBH9B0AAgAmutISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEsIAMgAkEBayICNgIEIAMgLSAsICunIgFBCGsiCK2GhCItNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrBSABC0EQayICNgIQIAMgLUIQhiIsNwMIIC1CMIinDAILIARBADsBAkEADAELIARBADsBAiAtISxBAAs7AQQgAkEATARAQcAAIAJrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICwgLSArpyIBQQhrIgithoQiLDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBAWsiCzYCECADICxCAYYiLTcDCCAEICxCP4g8AAYCQCAsQgBZBEAgLSEsDAELIAMgAkEBTAR/QcEAIAJrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLCADIAJBAWsiAjYCBCADIC0gLCArpyIBQQhrIgithoQiLTcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIawUgCwtBAWsiCzYCECADIC1CAYYiLDcDCCAEIC1CP4g8AAcLIARBAjoAFCAEQYIEOwESIARBADoAECAEQQU2AgwgC0EATARAQcAAIAtrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICwgLSArpyIBQQhrIgithoQiLDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayELCyADIAtBAWsiAjYCECADICxCAYYiLTcDCCAEICxCP4g8AAgCQCAsQgBZDQAgC0EDTARAQcEAIAtrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLCADIAJBAWsiAjYCBCADIC0gLCArpyIBQQhrIgithoQiLTcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBA2siCzYCECADIC1CA4YiLjcDCCAEQQUgLUI9iCIspyAsQgVaGzYCDCACQQNMBEBBwwAgAmutISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEsIAMgAkEBayICNgIEIAMgLiAsICunIgFBCGsiCK2GhCIuNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrIQsLIAMgC0EBayIINgIQIAMgLkIBhiIsNwMIIAQgLkI/iDwAECALQQFMBEBBwQAgC2utISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEtIAMgAkEBayICNgIEIAMgLCAtICunIgFBCGsiCK2GhCIsNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrIQgLIAMgCEEBayICNgIQIAMgLEIBhiItNwMIIAQgLEI/iDwAESAsQgBZDQAgCEEITARAQcEAIAhrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLCADIAJBAWsiAjYCBCADIC0gLCArpyIBQQhrIgithoQiLTcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBCGsiCzYCECADIC1CCIYiLjcDCCAEIC1COIgiLDwAEgJAAkACQCAsQgNWDQAgLKdBAWsOAgAAAQsgLUKAgICAgICAgAtUDQELIARBAjoAEgsgAkEPTARAQcgAIAJrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLCADIAJBAWsiAjYCBCADIC4gLCArpyIBQQhrIgithoQiLjcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayELCyADIAtBCGsiATYCECADIC5CCIYiLDcDCCAEIC5COIgiLTwAEwJAAkACQCAtQgNWDQAgLadBAWsOAgAAAQsgLkKAgICAgICAgBJUDQELIARBAjoAEwsgAyALQQ9MBH9ByAAgC2utISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEtIAMgAkEBayICNgIEIAMgLCAtICunIgFBCGsiCK2GhCIsNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrBSABC0EIazYCECADICxCCIY3AwggBEECICxCOIinICxC//////////8KVhs6ABQgAygCECECCyADIAJBAEwEf0HAACACa60hKyADKAIEIQICQANAIAIEQCADIAMoAgAiAUEBajYCACABMQAAISwgAyACQQFrIgI2AgQgAyADKQMIICwgK6ciAUEIayIIrYaENwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrBSACC0EBayICNgIQIAMgAykDCCIsQgGGNwMIIAQgLEI/iDwAFQJAAkACQCAsQgBTBEAgAxAoIgFB4fJ5RgRAIAcoAlAiAkEURg0DDAQLIAQgAToAFiADECgiC0Hh8nlGBEAgBygCUCICQRRGDQMMBAsgAygCECECDAELQQAhCyAEQQA6ABYLIAQgCzoAFyACQQBMBEBBwAAgAmutISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEsIAMgAkEBayICNgIEIAMgAykDCCAsICunIgFBCGsiCK2GhDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBAWsiCzYCECADIAMpAwgiLUIBhiIsNwMIIAQgLUI/iDwAGCACQQFMBEBBwQAgAmutISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEtIAMgAkEBayICNgIEIAMgLCAtICunIgFBCGsiCK2GhCIsNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrIQsLIAMgC0EBayICNgIQIAMgLEIBhiItNwMIIAQgLEI/iDwAGSALQQFMBEBBwQAgC2utISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEsIAMgAkEBayICNgIEIAMgLSAsICunIgFBCGsiCK2GhCItNwMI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AAAhLSADIAJBAWsiAjYCBCADICsgLSAspyIBQQhrIgithoQiKzcDCCAsQgh9ISwgAUEPSg0BDAILCyAspyEIC0HAACAIayELCyADIAtBCGsiAjYCECADICtCCIYiLDcDCCAEICtCOIg+AkQgC0EMTARAQcgAIAtrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICwgLSArpyIBQQhrIgithoQiLDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayECCyADIAJBBWsiCzYCECADICxCBYYiLTcDCCAEICxCO4g+AkggAkEFTARAQcUAIAJrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLCADIAJBAWsiAjYCBCADIC0gLCArpyIBQQhrIgithoQiLTcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayELCyADIAtBAWsiATYCECADIC1CAYYiLDcDCCAEIC1CP4g8AEwgAyALQQVMBH9BwQAgC2utISsgAygCBCECAkADQCACBEAgAyADKAIAIgFBAWo2AgAgATEAACEtIAMgAkEBayICNgIEIAMgLCAtICunIgFBCGsiCK2GhCIsNwMIICtCCH0hKyABQQ9KDQEMAgsLICunIQgLQcAAIAhrBSABC0EFayILNgIQIAMgLEIFhiIrNwMIIAQgLEI7iD4CUAsgC0EDTARAQcAAIAtrrSEsIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICsgLSAspyIBQQhrIgithoQiKzcDCCAsQgh9ISwgAUEPSg0BDAILCyAspyEIC0HAACAIayELCyADIAtBBGsiCDYCECADICtCBIYiLDcDCCAEICtCPIg+AlQgC0EHTARAQcQAIAtrrSErIAMoAgQhAgJAA0AgAgRAIAMgAygCACIBQQFqNgIAIAExAAAhLSADIAJBAWsiAjYCBCADICwgLSArpyIBQQhrIgithoQiLDcDCCArQgh9ISsgAUEPSg0BDAILCyArpyEIC0HAACAIayEICyADIAhBBGsiAjYCECADICxCBIYiLTcDCCAEICxCPIg+AlgCQCAuQgBZBEAgLSEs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gwFqIgEgLEI/iDwAACACQQFMBEBBwQAgAmutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACErIAMgAkEBayICNgIEIAMgLSArICynIgdBCGsiBK2GhCItNwMIICxCCH0hLCAHQQ9KDQEMAgsLICynIQQLQcAAIARrIQQLIAMgBEEBayICNgIQIAMgLUIBhiIrNwMIIAEgLUI/iDwAASAEQQFMBEBBwQAgBGutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACEtIAMgAkEBayICNgIEIAMgKyAtICynIgdBCGsiBK2GhCIrNwMIICxCCH0hLCAHQQ9KDQEMAgsLICynIQQLQcAAIARrIQILIAMgAkEBayIENgIQIAMgK0IBhiItNwMIIAEgK0I/iDwAAiACQQFMBEBBwQAgAmutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACErIAMgAkEBayICNgIEIAMgLSArICynIgdBCGsiBK2GhCItNwMIICxCCH0hLCAHQQ9KDQEMAgsLICynIQQLQcAAIARrIQQLIAMgBEEBayICNgIQIAMgLUIBhiIrNwMIIAEgLUI/iDwAAyAEQQFMBEBBwQAgBGutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACEtIAMgAkEBayICNgIEIAMgKyAtICynIgdBCGsiBK2GhCIrNwMIICxCCH0hLCAHQQ9KDQEMAgsLICynIQQLQcAAIARrIQILIAMgAkEBayIENgIQIAMgK0IBhiItNwMIIAEgK0I/iDwABCACQQFMBEBBwQAgAmutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACErIAMgAkEBayICNgIEIAMgLSArICynIgdBCGsiBK2GhCItNwMIICxCCH0hLCAHQQ9KDQEMAgsLICynIQQLQcAAIARrIQQLIAMgBEEBayICNgIQIAMgLUIBhiIrNwMIIAEgLUI/iDwABSAEQQFMBEBBwQAgBGutISwgAygCBCECAkADQCACBEAgAyADKAIAIgRBAWo2AgAgBDEAACEtIAMgAkEBayICNgIEIAMgKyAtICynIgdBCGsiBK2GhCIrNwMIICxCCH0hLCAHQQ9KDQEMAgsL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DiABQQFqIgI2AgggATEAACEtIA4gCEEBayIFNgIMIA4gLCAtICunIg9BCGsiCa2GhCIsNwMQICtCCH0hKyACIQEgBSIDIgciDCIGIhAiBCIKIhciESISIhgiCyEIIA9BD0oNAQwCCwsgK6chCUEAIQgLQcAAIAlrIRUgCCIPIgkiFiEUCyAOIBVBCGsiEzYCGCAOICxCCIYiLTcDECAaICxCOIg8AAIgFUEPTARAQcgAIBVrrSErAkADQCALBEAgDiABQQFqIgI2AgggATEAACEsIA4gC0EBayIFNgIMIA4gLSAsICunIghBCGsiD62GhCItNwMQICtCCH0hKyACIQEgBSIDIgciDCIGIhAiBCIKIhciESISIhghCyAIQQ9KDQEMAgsLICunIQ9BACELC0HAACAPayETIAsiCCIPIgkiFiEUCyAOIBNBCGsiFTYCGCAOIC1CCIYiLDcDECAaIC1COIg8AAMgE0EPTARAQcgAIBNrrSErAkADQCAYBEAgDiABQQFqIgI2AgggATEAACEtIA4gGEEBayIFNgIMIA4gLCAtICunIgtBCGsiCK2GhCIsNwMQICtCCH0hKyACIQEgBSIDIgciDCIGIhAiBCIKIhciESISIRggC0EPSg0BDAILCyArpyEIQQAhGAtBwAAgCGshFSAYIgsiCCIPIgkiFiEUCyAOIBVBCGsiEzYCGCAOICxCCIYiLTcDECAaICxCOIg8AAQgFUEPTARAQcgAIBVrrSErAkADQCASBEAgDiABQQFqIgI2AgggATEAACEsIA4gEkEBayIFNgIMIA4gLSAsICunIghBCGsiC62GhCItNwMQICtCCH0hKyACIQEgBSIDIgciDCIGIhAiBCIKIhciESESIAhBD0oNAQwCCwsgK6chC0EAIRILQcAAIAtrIRMgEiIYIgsiCCIPIgkiFiEUCyAOIBNBCGsiFTYCGCAOIC1CCIYiLDcDECAaIC1COIg8AAUgE0EPTARAQcgAIBNrrSErAkADQCARBEAgDiABQQFqIgI2AgggATEAACEtIA4gEUEBayIFNgIMIA4gLCAtICunIghBCGsiGK2GhCIsNwMQICtCCH0hKyACIQEgBSIDIgciDCIGIhAiBCIKIhchESAIQQ9KDQEMAgsLICunIRhBACERC0HAACAYayEVIBEiEiIYIgsiCCIPIgkiFiEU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IARqIgU2AgAgAyADKAIEIARrNgIECyAFQQA6AAAgACAAKAIsIgE2AhwgACABNgIUIAILsgUCBn4EfyABIAEoAgBBB2pBeHEiAUEQajYCACAAIAEpAwAhAiABKQMIIQYjAEEgayIAJAAgBkL///////8/gyEDAn4gBkIwiEL//wGDIgSnIghBgfgAa0H9D00EQCADQgSGIAJCPIiEIQMgCEGA+ABrrSEEAkAgAkL//////////w+DIgJCgYCAgICAgIAIWgRAIANCAXwhAwwBCyACQoCAgICAgICACFINACADQgGDIAN8IQMLQgAgAyADQv////////8HViIBGyECIAGtIAR8DAELAkAgAiADhFANACAEQv//AVINACADQgSGIAJCPIiEQoCAgICAgIAEhCECQv8PDAELIAhB/ocBSwRAQgAhAkL/DwwBC0GA+ABBgfgAIARQIgkbIgogCGsiAUHwAEoEQEIAIQJCAAwBCyADIANCgICAgICAwACEIAkbIQNBACEJIAggCkcEQCACIQQgAyEFAkBBgAEgAWsiCEHAAHEEQCACIAhBQGqthiEFQgAhBAwBCyAIRQ0AIAUgCK0iB4YgBEHAACAIa62IhCEFIAQgB4YhBAsgACAENwMQIAAgBTcDGCAAKQMQIAApAxiEQgBSIQkLAkAgAUHAAHEEQCADIAFBQGqtiCECQgAhAwwBCyABRQ0AIANBwAAgAWuthiACIAGtIgSIhCECIAMgBIghAwsgACACNwMAIAAgAzcDCCAAKQMIQgSGIAApAwAiA0I8iIQhAgJAIAmtIANC//////////8Pg4QiA0KBgICAgICAgAhaBEAgAkIBfCECDAELIANCgICAgICAgIAIUg0AIAJCAYMgAnwhAgsgAkKAgICAgICACIUgAiACQv////////8HViIBGyECIAGtCyEDIABBIGokACAGQoCAgICAgICAgH+DIANCNIaEIAKEvzkDAAu7FwMSfwF8A34jAEGwBGsiCyQAIAtBADYCLAJAIAG9IhlCAFMEQEEBIRBBpAkhFCABmiIBvSEZDAELIARBgBBxBEBBASEQQacJIRQMAQtBqglBpQkgBEEBcSIQGyEUIBBFIRcLAkAgGUKAgICAgICA+P8Ag0KAgICAgICA+P8AUQRAIABBICACIBBBA2oiBiAEQf//e3EQMSAAIBQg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/AoAAAsgACACakEAOgAAIANBgAFqJAAPCxBEAAuoAQEDfyMAQYABayIDJAAgAyABKAIMNgIAIANBEGoiAUHAGSADEFogARBAIgJB+P///wdJBEACQAJAIAJBC08EQCACQQdyIgRBAWoQJyEBIAAgBEH/////B2s2AgggACABNgIAIAAgAjYCBCABIQAMAQsgACACOgALIAJFDQELIAJFDQAgACADQRBqIAL8CgAACyAAIAJqQQA6AAAgA0GAAWokAA8LEEQAC5UBAQR/IAAEQAJAIAAoAgAiASgCkBEiA0UNACABKAKAESIEIAEoAowRIgJBCHZB/P//B3FqKAIAIAJB/wdxQQJ0aigCAEEAOgBoIAEgAkEBaiICNgKMESABIANBAWs2ApARIAJBgBBJDQAgBCgCABAmIAEgASgCgBFBBGo2AoARIAEgASgCjBFBgAhrNgKMEQsgABAmCwuoAQEDfyMAQYABayIDJAAgAyABKAIINgIAIANBEGoiAUHLGSADEFogARBAIgJB+P///wdJBEACQAJAIAJBC08EQCACQQdyIgRBAWoQJyEBIAAgBEH/////B2s2AgggACABNgIAIAAgAjYCBCABIQAMAQsgACACOgALIAJFDQELIAJFDQAgACADQRBqIAL8CgAACyAAIAJqQQA6AAAgA0GAAWokAA8LEEQAC4QKAQx/IABBATYCBCAAKAIMIgEgASgCxAJBAWs2AsQCIAEgASgCyAJBAWo2AsgCIAAoAgwiASgCfCILKALsgwEhCiABIAAgCygC/IMBIgxBAWsiAyAAKAIIIAAoAhgQOCAAKAIIIgJBAEoEQCAAKAIMIAAgAyACQQFrIAAoAhgQOCAAKAIIIQILIAJBAWoiASALKAKEhAFIBH8gACgCDCAAIAMgASAAKAIYEDggACgCCCICQQFqBSABCyAKdCIDIAAoAhAiBCgCHCIBIAEgA0obIQggAiAKdCEBIAAoAhQiBigCfCICKALIgwFBB2pBCG0hByACKALAgwFBB2pBCG0hCQJAIAQoAigiAiAGKAIoRwRAIAEgCE4NASABIQIDQCAEKAIYIAlsIgUEQCAGKAIEIAIgCWwiAyAGKAIobGogBCgCBCADIAQoAihsaiAF/AoAAAsgAkEBaiICIAhHDQALDAELIAggAWsgAiAJbGwiA0UNACABIAlsIAJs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AkAgESgChAIgLkECdCIYQQJ1aiARKAKQAiAwbGotAABBA3EiKUUNACARKAIoICRsIgIgESgCBCIFIBhqaiEGAkAgHEUEQCADIAYtAAAiBDoAICADIAYgH2otAAAiCDoAACADIAYgC2otAAAiDjoAISADIAYgD2otAAAiFToAASADIAYgGWotAAAiAToAIiADIAYgGmotAAAiBToAAiADIAYgF2otAAAiHjoAIyADIAYgI2otAAAiEDoAAyADIAZBAWoiAi0AADoAJCADIAIgH2otAAA6AAQgAyACIAtqLQAAOgAlIAMgAiAPai0AADoABSADIAIgGWotAAA6ACYgAyACIBpqLQAAOgAGIAMgAiAXai0AADoAJyADIAIgI2otAAA6AAcgAyAGQQJqIgItAAA6ACggAyACIB9qLQAAOgAIIAMgAiALai0AADoAKSADIAIgD2otAAA6AAkgAyACIBlqLQAAOgAqIAMgAiAaai0AADoACiADIAIgF2otAAA6ACsgAyACICNqLQAAOgALIAMgBkEDaiIHLQAAIgI6ACwgAyAHIB9qLQAAIgo6AAwgAyAHIAtqLQAAIhQ6AC0gAyAHIA9qLQAAIgk6AA0gAyAHIBlqLQAAIhM6AC4gByAaai0AACEMIAMgByAXai0AACIdOgAvIAcgI2ohBwwBCyADIAUgKiAvdGogAmoiAigAACIENgIgIAMgBkEBay0AACIIOgAAIAMgBkECay0AACIVOgABIAMgBkEDay0AACIFOgACIAMgBkEEay0AACIQOgADIAMgAiALaigAADYCJCADIAYgC2oiCkEBay0AADoABCADIApBAmstAAA6AAUgAyAKQQNrLQAAOgAGIAMgCkEEay0AADoAByADIAIgGWooAAA2AiggAyAGIBlqIgpBAWstAAA6AAggAyAKQQJrLQAAOgAJIAMgCkEDay0AADoACiADIApBBGstAAA6AAsgAyACIBdqKAAAIgI2AiwgAyAGIBdqIgxBAWstAAAiCjoADCADIAxBAmstAAAiCToADSAMQQRrIQcgBEEYdiEeIARBCHYhDiAEQRB2IQEgAkEYdiEdIAJBCHYhFCACQRB2IRMgDEEDay0AACEMCyADIActAAAiIDoADyADIAw6AA4gESgCoAEiKCAYIBEoAqgBIgd1QQNsaiIsIBEoAqwBIi0gJCAHdWxBA2wiImoiJiwAAiESQTMgEiAcBH8gKCAYQQFrIAd1QQNsaiAiagUgLCAtIDQgB3VsQQNsagssAAJqQQFqQQF1IiEgESgCNCARKAKMASAYIBEoApQBIhJ1QRhsaiARKAKYASAkIBJ1bEEYbGovAQJBAnRqKAIAIisoAvwFaiISQQAgEkEAShsiEiASQTNOGy0A0JsBIDJ0IhIgAkH/AXEiAiATQf8BcSAUQf8BcUEBdGtqIhQgFEEfdSIUcyAUayIUIAxB/wFxIAlB/wFxQQF0ayAKaiIMIAxBH3UiDHMgDGsiCWoiEyAEQf8BcSIEIAFB/wFxIA5B/wFxQQF0a2oiASABQR91IgFzIAFrIjogCEH/AXEiDiAFQf8BcSAVQf8BcUEBdGtqIgUgBUEfdSIFcyAFayIFaiIIak0NAEE1ICsoAoAGIClBAXQgIWpqQQJrIgFBACABQQBKGyIBIAFBNU4bLQCQnAEgMnQhDEEAIQECf0EAIBJBAnYiFSAIQQF0TQ0AGkEAIAQgHkH/AXFrIgggCEEfdSIIcyAIayAQQf8BcSAOayIIIAhBH3UiCHMgCGtqIBJBA3ZPDQAaIA4gBGsiBCAEQR91IgRzIARrIAxBBWxBAWpBAXZJCyEOAkAgE0EBdCAVTw0AIAIgHWsiBCAEQR91IgRzIARrICAgCmsiBCAEQR91IgRzIARraiASQQN2Tw0AIAogAmsiAiACQR91IgJzIAJrIAxBBWxBAWpBAXZJIQELIBQgOmohHSAFIAlqIQkgEkEBdiASakEDdiEEIDMtAOxEIQIgASAOcSEpAn8gHEUEQCAsIC0gNCAHdWxBA2xqLwAAIQogJi8AACEFIAJFBEAgCkGAEHFFIQpBAQwCCyAKQYAYcUUhCiAFQYAIcUUMAQsgKCAYQQFrIAd1QQNsaiAiai8AACIFQYAQcUUgAkUiAiAFQYAIcUVycSEKIAIgJi8AACIFQYAIcUVyCyAFQYAQcUVxIgggBCAdS3EhLCAMQQF0IQVBACECQQAgDGshKCAMQQpsIS0gBiALaiEiQQAgDEEBdiIUayETIAQgCUsgCnEhJgNAIAMgAkECdCIOaiIBLQABIQQgA0EgaiAOaiIQLQACIR0gEC0AASEOIBAtAAAhCSABLQACIR4gAS0AACEHAkAgKUUEQCAJIAdrQQlsIA4gBGtBfWxqQQhqQQR1IgEgAUEfdSIQcyAQayAtTw0BICggASAMIAEgDEgbIAEgKEgbIRACQAJ/IBxFBEAgCgRAIAYgAiALa2ogByAQaiIBIBYgASAWSBtBACABQQBOGzoAAAsgCEUNAiAJIBBrIgEgFiABIBZIG0EAIAFBAE4bIQEgAgwBCyAKBEAgBiACIAtsakEBayAHIBBqIgEgFiABIBZIG0EAIAFBAE4bOgAACyAIRQ0BIAkgEGsiASAWIAEgFkgbQQAgAUEAThshASACIAtsCyAGaiABOgAACwJAICZFDQAgEyAHIB5qQQFqQQF2IARrIBBqQQF1IgEgFCABIBRIGyABIBNIGyAEaiIBIBYgASAWSBtBACABQQBOGyEBIBxFBEAgBiACIBlraiABOgAADAELIAYgAiALbGpBAmsgAToAAAsgLEUNASATIAkgHWpBAWpBAXYgDiAQamtBAXUiASAUIAEgFEgbIAEgE0gbIA5qIgEgFiABIBZIG0EAIAFBAE4bIQEgHEUEQCACICJqIAE6AAAMAgsgBiACIAtsaiABOgABDAELIA4gBWsiGCAdIAcgCWoiEiAOaiIgakECakECdiIVIAUgDmoiISAVICFIGyAVIBhIGyEVIAQgBWsiISAEIBJqIhIgHmpBAmpBAnYiGCAEIAVqIisgGCArSBsgGCAhSBshGCAdIAVrIiEgICAdQQNsaiAQLQADQQF0akEEakEDdiIQIAUgHWoiICAQICBIGyAQICFIGyEQIB4gBWsiICASIB5BA2xqIAEtAANBAXRqQQRqQQN2IgEgBSAeaiISIAEgEkgbIAEgIEgbIRIgCSAFayIgIB0gCUEBdCIhIAdBAXRBBGoiKyAEamogDkEBdGpqQQN2IgEgBSAJaiIJIAEgCUgbIAEgIEgbIQkgByAFayIdIB4gK2ogBEEBdGogIWogDmpBA3YiASAFIAdqIgQgASAESBsgASAdSBshBCAcRQRAIAIgBmohASAKRQRAIAhFDQIgASAJOgAAIAEgC2ogFToAACABIBlqIBA6AAAMAgsgASAfaiAEOgAAIAhFBEAgASAPaiAYOgAAIAEgGmogEjoAAAwCCyABIAk6AAAgASAPaiAYOgAAIAEgC2ogFToAACABIBpqIBI6AAAgASAZaiAQOgAADAELIAYgAiALbGohASAKBEAgAUEBayAEOgAACyAIBEAgASAJOgAACyAKBEAgAUECayAYOgAACyAIBEAgASAVOgABCyAKBEAgAUEDayASOgAACyAIRQ0AIAEgEDoAAgsgAkEBaiICQQRHDQALCyAqQQFqISogLiA9aiIuIDlIDQALIA0gPGoiDSA4SA0ACyAAKAIIIhEoAnwhMwsgMygC0IMBRQ0AIAAtABAhDSAzKALIgwFBCU4EQCARIA1BAXEgGyA3IDEQbQwBCyARIA1BAXEgGyA3IDEQbAtBACEFIDtBAEoEQEECQQMgPhshGwNAIAAoAggiDSgCwAIgBUHMAGxqIAAoAgwgDSgCfCgC/IMBbEHMAGxqIg0oAgAgG0gEQCANIBs2AgALIAVBAWoiBSA7Rw0ACwsgAEEDNgIEIAAoAggiACAAKALIAkEBazYCyAIgACAAKALQAkEBajYC0AIgA0FAayQACwkAIAEgABECAAv5BAEDfwJ/AkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAIAFB6AdrDiIBAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZGhscHR4fICEiAAtBzwwhAgJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAIAEOEzQAMzMBAgMEBQYHCAkKCwwNDg8yC0GLEgw1C0HVCww0C0GxDwwzC0GdGgwyC0HlCAwxC0GQEwwwC0HrDgwvC0H1CwwuC0GVGAwtC0G9FgwsC0HxFwwrC0GsFwwqC0GyDAwpC0HdFAwoC0HwGQwnC0HmDAwmC0GIIQwlC0HnFgwkC0GnCgwjC0GMCwwiC0GpNAwhC0HsFQwgC0H/FQwfC0GSFgweC0G2EAwdC0GQGQwcC0H0GAwbC0HDKgwaC0HJFwwZC0HXEAwYC0HhEgwXC0G3EgwWC0G3CQwVC0GQFQwUC0HGGAwTC0GCDgwSC0HOFQwRC0GbMQwQC0HkCQwPC0G9DQwOC0HFCAwNC0H0IwwMC0G3GgwLC0GfEgwKC0H3EwwJC0GnHgwIC0HiHgwHC0GeHwwGC0G5EwwFC0HzCAwECyABQfYDRg0CC0HYDCECCyACDAELQc4RCyIDEEAiAkH4////B0kEQAJAAkAgAkELTwRAIAJBB3IiBEEBahAnIQEgACAEQf////8HazYCCCAAIAE2AgAgACACNgIEIAEhAAwBCyAAIAI6AAsgAkUNAQsgAkUNACAAIAMgAvwKAAALIAAgAmpBADoAAA8LEEQAC6gBAQF/IAAoArxCIgEEQCAAIAE2AsBCIAEQJgsgACgCsEIiAQRAIAAgATYCtEIgARAmCyAAKAKkQiIBBEAgACABNgKoQiABECYLIAAoAphCIgEEQCAAIAE2ApxCIAEQJgsgACgCjEIiAQRAIAAgATYCkEIgARAmCwJAIAAoAhQiAEUNACAAIAAoAgQiAUEBazYCBCABDQAgACAAKAIAKAIIEQAAIAAQKwsLDwAgAEG0iwE2AgAgABAmCw0AIABBtIsBNgIAIAALcAEFfyMAQRBrIgIkACACQQRqIgUgASAAEQQAIAIoAgggAiwADyIBIAFBAEgiBhsiAEEEahAvIgMgADYCACACKAIEIQQgAARAIANBBGogBCAFIAYbIAD8CgAACyABQQBIBEAgBBAmCyACQRBqJAAgAwsbAQF/IAAoAvxEIgEEQCAAIAE2AoBFIAEQJgsLDwAgAEHEigE2AgAgABAmCw0AIABBxIoBNgIAIAALjAEBBH8gACgCjAUiAQRAIAAgATYCkAUgARAmCyAAKAKABSIBBEAgACABNgKEBSABECYLIAAoAtwEIgEEQCABIQIgACgC4AQiAyABRwRAA0AgA0EMayICKAIAIgQEQCADQQhrIAQ2AgAgBBAmCyACIgMgAUcNAAsgACgC3AQhAgsgACABNgLgBCACECYLCw8AIABB0IkBNgIAIAAQJgsNACAAQdCJATYCACAACwQAQRALIgEBfyABQQBOBH8gASAAKALoECAAKALkEGtBAnVIBUEACwsqAQF/IAAoAugQIAAoAuQQIgBrQQJ1IAFLBH8gACABQQJ0aigCAAVBAAsLBABBAAsJACAAEJ8BECYLBABBAQsNACAAQSAgASACEJMBCw0AIABBECABIAIQkwELvBQBfH8gACABLwEOIhMgAS8BBiIOaiIHIAEvAQoiFyABLwECIhhqIglqIgQgAS8BDCIZIAEvAQQiGmoiCiABLwEIIhsgAS8BACIgaiIMaiIFaiIGIAEgAkEDdGoiAy8BDiIhIAMvAQYiImoiDyADLwEKIiMgAy8BAiIkaiIQaiILIAMvAQwiJSADLwEEIiZqIhEgAy8BCCInIAMvAQAiKGoiFGoiDWoiCGsiEiABIAJBAnRqIgMvAQ4iMiADLwEGIjNqIikgAy8BCiI0IAMvAQIiNWoiKmoiHCADLwEMIjYgAy8BBCI3aiIrIAMvAQgiOCADLwEAIjlqIixqIh1qIhUgASACQQxsaiIDLwEOIjogAy8BBiI7aiItIAMvAQoiPCADLwECIj1qIi5qIh4gAy8BDCI+IAMvAQQiP2oiLyADLwEIIkAgAy8BACJBaiIwaiIxaiIfayIWayJCIAEgAkEBdGoiAy8BDiJDIAMvAQYiRGoiRSADLwEKIkYgAy8BAiJHaiJIaiJJIAMvAQwiSiADLwEEIktqIkwgAy8BCCJNIAMvAQAiTmoiT2oiUGoiUSABIAJBCmxqIgMvAQ4iUiADLwEGIlNqIlQgAy8BCiJVIAMvAQIiVmoiV2oiWCADLwEMIlkgAy8BBCJaaiJbIAMvAQgiXCADLwEAIl1qIl5qIl9qImBrImEgASACQQZsaiIDLwEOImIgAy8BBiJjaiJkIAMvAQoiZSADLwECImZqImdqImggAy8BDCJpIAMvAQQiamoiayADLwEIImwgAy8BACIDaiJtaiJuaiJvIAEgAkEObGoiAS8BDiICIAEvAQYicGoicSABLwEKInIgAS8BAiJzaiJ0aiJ1IAEvAQwidiABLwEEIndqInggAS8BCCJ5IAEvAQAiAWoiemoie2oifGsifWsifms7AXAgACBCIH5qOwFgIAAgEiAWaiISIGEgfWoiFms7AVAgACASIBZqOwFAIAAgBiAIaiIGIBUgH2oiCGsiEiBRIGBqIhUgbyB8aiIfayIWazsBMCAAIBIgFmo7ASAgACAGIAhqIgYgFSAfaiIIazsBECAAIAYgCGo7AQAgACAFIARrIgQgDSALayIFayIGIB0gHGsiCyAxIB5rIg1rIghrIhIgUCBJayIcIF8gWGsiHWsiFSBuIGhrIh4geyB1ayIxayIfayIWazsBciAAIBIgFmo7AWIgACAGIAhqIgYgFSAfaiIIazsBUiAAIAYgCGo7AUIgACAEIAVqIgQgCyANaiIFayIGIBwgHWoiCyAeIDFqIg1rIghrOwEyIAAgBiAIajsBIiAAIAQgBWoiBCALIA1qIgVrOwESIAAgBCAFajsBAiAAIAkgB2siByAMIAprIglqIgQgECAPayIKIBQgEWsiDGoiBWsiBiAqIClrIg8gLCArayIQaiILIC4gLWsiESAwIC9rIhRqIg1rIghrIhIgSCBFayIpIE8gTGsiKmoiHCBXIFRrIisgXiBbayIsaiIdayIVIGcgZGsiLSBtIGtrIi5qIh4gdCBxayIvIHogeGsiMGoiMWsiH2siFms7AXQgACASIBZqOwFkIAAgBiAIaiIGIBUgH2oiCGs7AVQgACAGIAhqOwFEIAAgBCAFaiIEIAsgDWoiBWsiBiAcIB1qIgsgHiAxaiINayIIazsBNCAAIAYgCGo7ASQgACAEIAVqIgQgCyANaiIFazsBFCAAIAQgBWo7AQQgACAJIAdrIgcgDCAKayIJayIEIBAgD2siCiAUIBFrIgxrIgVrIgYgKiApayIPICwgK2siEGsiCyAuIC1rIhEgMCAvayIUayINayIIazsBdiAAIAYgCGo7AWYgACAEIAVqIgQgCyANaiIFazsBViAAIAQgBWo7AUYgACAHIAlqIgcgCiAMaiIJayIEIA8gEGoiCiARIBRqIgxrIgVrOwE2IAAgBCAFajsBJiAAIAcgCWoiByAKIAxqIglrOwEWIAAgByAJajsBBiAAIA4gE2siEyAYIBdrIg5qIgcgGiAZayIXICAgG2siGGoiCWoiBCAiICFrIhkgJCAjayIaaiIKICYgJWsiGyAoICdrIiBqIgxqIgVrIgYgMyAyayIhIDUgNGsiImoiDyA3IDZrIiMgOSA4ayIkaiIQaiILIDsgOmsiJSA9IDxrIiZqIhEgPyA+ayInIEEgQGsiKGoiFGoiDWsiCGsiEiBEIENrIjIgRyBGayIzaiIpIEsgSmsiNCBOIE1rIjVqIipqIhwgUyBSayI2IFYgVWsiN2oiKyBaIFlrIjggXSBcayI5aiIsaiIdayIVIGMgYmsiOiBmIGVrIjtqIi0gaiBpayI8IAMgbGsiA2oiPWoiLiBwIAJrIgIgcyByayIeaiI+IHcgdmsiPyABIHlrIgFqIi9qIkBrIkFrIjBrOwF4IAAgEiAwajsBaCAAIAYgCGoiBiAVIEFqIghrOwFYIAAgBiAIajsBSCAAIAQgBWoiBCALIA1qIgVrIgYgHCAdaiILIC4gQGoiDWsiCGs7ATggACAGIAhqOwEoIAAgBCAFaiIEIAsgDWoiBWs7ARggACAEIAVqOwEIIAAgCSAHayIHIAwgCmsiCWsiBCAQIA9rIgogFCARayIMayIFayIGICogKWsiDyAsICtrIhBrIgsgPSAtayIRIC8gPmsiFGsiDWsiCGs7AXogACAGIAhqOwFqIAAgBCAFaiIEIAsgDWoiBWs7AVogACAEIAVqOwFKIAAgByAJaiIHIAogDGoiCWsiBCAPIBBqIgogESAUaiIMayIFazsBOiAAIAQgBWo7ASogACAHIAlqIgcgCiAMaiIJazsBGiAAIAcgCWo7AQogACAOIBNrIhMgGCAXayIOaiIHIBogGWsiFyAgIBtrIhhqIglrIgQgIiAhayIZICQgI2siGmoiCiAmICVrIhsgKCAnayIgaiIMayIFayIGIDMgMmsiISA1IDRrIiJqIg8gNyA2ayIjIDkgOGsiJGoiEGsiCyA7IDprIiUgAyA8ayIDaiImIB4gAmsiAiABID9rIgFqIhFrIidrIihrOwF8IAAgBiAoajsBbCAAIAQgBWoiBCALICdqIgVrOwFcIAAgBCAFajsBTCAAIAcgCWoiByAKIAxqIglrIgQgDyAQaiIKIBEgJmoiDGsiBWs7ATwgACAEIAVqOwEsIAAgByAJaiIHIAogDGoiCWs7ARwgACAHIAlqOwEMIAAgASACayIBIAMgJWsiAmoiAyAkICNrIgcgIiAhayIJaiIEaiIKICAgG2siGyAaIBlrIhlqIhogGCAXayIXIA4gE2siE2oiDmoiGGo7AQ4gACAYIAprOwEeIAAgBCADayIDIA4gGmsiDmo7AS4gACAOIANrOwE+IAAgAiABayIBIAkgB2siAmoiAyAZIBtrIg4gEyAXayITaiIHajsBTiAAIAcgA2s7AV4gACACIAFrIgEgEyAOayICajsBbiAAIAIgAWs7AX4L/AMBHH8gACABLwEGIgcgAS8BAiIIaiIEIAEvAQQiCyABLwEAIgxqIgVqIgYgASACQQJ0aiIDLwEGIg0gAy8BAiIOaiIJIAMvAQQiDyADLwEAIhFqIhBqIgprIhIgASACQQF0aiIDLwEGIhMgAy8BAiIUaiIVIAMvAQQiFiADLwEAIgNqIhdqIhggASACQQZsaiIBLwEGIgIgAS8BAiIZaiIaIAEvAQQiGyABLwEAIgFqIhxqIh1rIh5rOwEYIAAgEiAeajsBECAAIAYgCmoiBiAYIB1qIgprOwEIIAAgBiAKajsBACAAIAUgBGsiBCAQIAlrIgVrIgYgFyAVayIJIBwgGmsiEGsiCms7ARogACAGIApqOwESIAAgBCAFaiIEIAkgEGoiBWs7AQogACAEIAVqOwECIAAgCCAHayIHIAwgC2siCGoiBCAOIA1rIgsgESAPayIMaiIFayIGIBQgE2siDSADIBZrIgNqIg4gGSACayICIAEgG2siAWoiCWsiD2s7ARwgACAGIA9qOwEUIAAgBCAFaiIEIAkgDmoiBWs7AQwgACAEIAVqOwEEIAAgCCAHayIHIAwgC2siCGsiBCADIA1rIgMgASACayIBayICazsBHiAAIAIgBGo7ARYgACAHIAhqIgIgASADaiIBazsBDiAAIAEgAmo7AQYLBwBBgKyACAsMACAAQSAgASACEFULDAAgAEEQIAEgAhBVCwwAIABBCCABIAIQVQsMACAAQQQgASACEFULjwoCBnsJfyABIAJBAnRq/QMBACEFIAAgASACQQZsav0DAQAiA/0Mtv///7b///+2////tv////21ASABIAJBAXRq/QMBACIGIAH9AwEAIgf9rgH9DEoAAABKAAAASgAAAEoAAAD9tQH9rgFBAf2sAf0MAID//wCA//8AgP//AID///24Af0M/38AAP9/AAD/fwAA/38AAP22ASIE/RsDIgFBtv//B2wgBP0bASICIAT9GwAiCWpBygBsakGAAWpBCHY7AQogACAE/RsCIgpBygBsIgsgAkGsf2wgCUE3bGpqIAFB4///B2xqQYABakEIdjsBDiAAIAJBY2wgCUHUAGxqIApBtv//B2xqIAFBN2xqQYABakEIdjsBDCAAIAsgAkE3bCAJQR1samogAUHUAGxqQYABakEIdjsBCCAAIAP9DOP////j////4////+P////9tQEgBf0MSgAAAEoAAABKAAAASgAAAP21ASIIIAb9DKz///+s////rP///6z////9tQEgB/0MNwAAADcAAAA3AAAANwAAAP21Af2uAf2uAf2uAf0MAQAAAAEAAAABAAAAAQAAAP2uAUEB/awB/QwAgP//AID//wCA//8AgP///bgB/Qz/fwAA/38AAP9/AAD/fwAA/bYBIgT9GwMiAUG2//8HbCAE/RsBIgIgBP0bACIJakHKAGxqQYABakEIdjsBGiAAIAP9DDcAAAA3AAAANwAAADcAAAD9tQEgBf0Mtv///7b///+2////tv////21ASAG/Qzj////4////+P////j/////bUBIAf9DFQAAABUAAAAVAAAAFQAAAD9tQH9rgH9rgH9rgH9DAEAAAABAAAAAQAAAAEAAAD9rgFBAf2sAf0MAID//wCA//8AgP//AID///24Af0M/38AAP9/AAD/fwAA/38AAP22ASIF/RsDIgpBtv//B2wgBf0bASILIAX9GwAiDGpBygBsakGAAWpBCHY7ARIgACAD/QxUAAAAVAAAAFQAAABUAAAA/bUBIAggBv0MNwAAADcAAAA3AAAANwAAAP21ASAH/QwdAAAAHQAAAB0AAAAdAAAA/bUB/a4B/a4B/a4B/QwBAAAAAQAAAAEAAAABAAAA/a4BQQH9rAH9DACA//8AgP//AID//wCA///9uAH9DP9/AAD/fwAA/38AAP9/AAD9tgEiA/0bAyINQbb//wdsIAP9GwEiDiAD/RsAIg9qQcoAbGpBgAFqQQh2OwECIAAgBP0bAiIQQcoAbCIRIAJBrH9sIAlBN2xqaiABQeP//wdsakGAAWpBCHY7AR4gACACQWNsIAlB1ABsaiAQQbb//wdsaiABQTdsakGAAWpBCHY7ARwgACARIAJBN2wgCUEdbGpqIAFB1ABsakGAAWpBCHY7ARggACAF/RsCIgFBygBsIgIgC0Gsf2wgDEE3bGpqIApB4///B2xqQYABakEIdjsBFiAAIAtBY2wgDEHUAGxqIAFBtv//B2xqIApBN2xqQYABakEIdjsBFCAAIAIgC0E3bCAMQR1samogCkHUAGxqQYABakEIdjsBECAAIAP9GwIiAUHKAGwiAiAOQax/bCAPQTdsamogDUHj//8HbGpBgAFqQQh2OwEGIAAgDkFjbCAPQdQAbGogAUG2//8HbGogDUE3bGpBgAFqQQh2OwEEIAAgAiAOQTdsIA9BHWxqaiANQdQAbGpBgAFqQQh2OwEACw4AIABBICABIAIgAxBYCw4AIABBECABIAIgAxBYCw4AIABBCCABIAIgAxBYCw4AIABBBCABIAIgAxBYC6ELARh/IAEuAQohGyABLgEaIQwgAS4BEiESIAEuAQIhEyABLgEOIRQgAS4BDCEVIAEuAQghFiAAQQEgAkEBa3QiBkEAQQEgA3QiBGsiAyABLgEWIgpBtn9sIAEuAQYiBUHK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dGooAgAgBS0AAGoiBSAGIAUgBkgbQQAgBUEAThs6AAAgCCAEQQFqIgVqIgogCSAFQQJ0aigCACAKLQAAaiIFIAYgBSAGSBtBACAFQQBOGzoAACAEQQJqIgQgA0cNAAsLIAdBAWoiByADRw0ACwsL0gMBDn8gAUECTgRAIAFBAm0hCiABQQFxIQsgAUECa0EBdiIMQQFqIgJB/v///wdxIQ0gAkEBcSEOA0AgACABIAdsQQF0aiEIIAAgASAHayABbEEBdGohBUEAIQNBACEJQQAhAgJAIAwEQANAIAggA0EBdGoiAi8BACEEIAIgBSADQX9zQQF0aiIGLwEAOwEAIAYgBDsBACACLwECIQQgAiAFIANB/v///wdzQQF0aiICLwEAOwECIAIgBDsBACAIIANBAnIiBEEBdGoiAi8BACEGIAIgBSADQf3///8Hc0EBdGoiDy8BADsBACAPIAY7AQAgAi8BAiEGIAIgBSADQfz///8Hc0EBdGoiAi8BADsBAiACIAY7AQAgA0EEaiEDIAlBAmoiCSANRw0ACyADIQIgDkUNAQsgCCACQQF0aiIDLwEAIQQgAyAFIAJBf3NBAXRqIgkvAQA7AQAgCSAEOwEAIAMvAQIhBCADIAUgAkH+////B3NBAXRqIgMvAQA7AQIgAyAEOwEAIAJBAmohAyACIQQLIAsEQCAIIANBAXRqIgIvAQAhAyACIAVBfSAEa0EBdGoiAi8BADsBACACIAM7AQALIAdBAWoiByAKRw0ACwsLDgAgACACQSAgASADEFYLDgAgACACQRAgASADEFYLDgAgACACQQggASADEFYLDgAgACACQQQgASADEFYLygsCCn8EeyMAQSBrIgwgAf0DARgiEP0MSgAAAEoAAABKAAAASgAAAP21ASAB/QMBECIR/Qy2////tv///7b///+2/////bUBIAH9AAEAIg4gEP0NAAEKCwQFDg8AAQABAAEAAf2nASIP/RsAIgFBygBs/REgDiAQ/Q0ICQIDDA0GBwABAAEAAQAB/acBIg79GwEiCEHKAGz9HAEgD/0bAiIJQcoAbP0cAiAO/RsDIgRBygBs/RwD/a4B/a4B/QxAAAAAQAAAAEAAAABAAAAA/a4BQQf9rAEgEP0M4////+P////j////4/////21ASAR/Qw3AAAANwAAADcAAAA3AAAA/bUBIA/9DFQAAAC2////VAAAALb////9tQEgDv0Mtv///1QAAAC2////VAAAAP21Af2uAf2uAf2uAf0MQAAAAEAAAABAAAAAQAAAAP2uAUEH/awB/YUB/QsEECAMIBD9DDcAAAA3AAAANwAAADcAAAD9tQEgEf0MVAAAAFQAAABUAAAAVAAAAP21ASABQR1sIA79DEoAAAA3AAAASgAAADcAAAD9tQEiDv0bAGr9ESAIQR1sIA/9DDcAAABKAAAANwAAAEoAAAD9tQEiD/0bAWr9HAEgCUEdbCAO/RsCav0cAiAEQR1sIA/9GwNq/RwD/a4B/a4B/QxAAAAAQAAAAEAAAABAAAAA/a4BQQf9rAEgEP0MrP///6z///+s////rP////21ASAR/Qzj////4////+P////j/////bUBIA8gDv2uAf2uAf2uAf0MQAAAAEAAAABAAAAAQAAAAP2uAUEH/awB/YUB/QsEAEEUIANrIQhBfyADdEF/cyEBQQFBEyADa3QhCQJAIAJBAUcEQEEAIQMDQCAMIANBA3RqIgcuAQIhBSAAIAIgA2xBAXRqIgRBBGogBC8BBEH//wFBgIB+IAcuAQQiCkG2f2wgBy4BACILQcoAbGogBy4BBiIHQcoAbGogCWogCHUiBiAGQYCAfkwbIgYgBkH//wFOG2oiBiABIAEgBkobQQAgBkEAThs7AQAgBCAELwEAQf//AUGAgH4gBUHKAGwiDSALQR1saiAKQdQAbGogB0E3bGogCWogCHUiBiAGQYCAfkwbIgYgBkH//wFOG2oiBiABIAEgBkobQQAgBkEAThs7AQAgBCAELwECQf//AUGAgH4gDSALQTdsaiAKQWNsaiAHQax/bGogCWogCHUiBiAGQYCAfkwbIgYgBkH//wFOG2oiBiABIAEgBkobQQAgBkEAThs7AQIgBCAELwEGQf//AUGAgH4gBUG2f2wgC0HUAGxqIApBN2xqIAdBY2xqIAlqIAh1IgQgBEGAgH5MGyIEIARB//8BThtqIgQgASABIARKG0EAIARBAE4bOwEGIANBAWoiA0EERw0ACwwBCyAALwEEIQdBACEDA0AgDCADQQN0aiIELgECIQsgACADQQF0aiICIAdB//8DcUH//wFBgIB+IAQuAQQiB0G2f2wgBC4BACIKQcoAbGogBC4BBiIEQcoAbGogCWogCHUiBSAFQYCAfkwbIgUgBUH//wFOG2oiBSABIAEgBUobQQAgBUEAThs7AQQgAiACLwEAQf//AUGAgH4gC0HKAGwiBiAKQR1saiAHQdQAbGogBEE3bGogCWogCHUiBSAFQYCAfkwbIgUgBUH//wFOG2oiBSABIAEgBUobQQAgBUEAThs7AQAgAiACLwECQf//AUGAgH4gBiAKQTdsaiAHQWNsaiAEQax/bGogCWogCHUiBSAFQYCAfkwbIgUgBUH//wFOG2oiBSABIAEgBUobQQAgBUEAThs7AQIgAiACLwEGQf//AUGAgH4gC0G2f2wgCkHUAGxqIAdBN2xqIARBY2xqIAlqIAh1IgIgAkGAgH5MGyICIAJB//8BThtqIgIgASABIAJKG0EAIAJBAE4bIgc7AQYgA0EBaiIDQQRHDQALCwvhBQEEfyAAIAAvAQBBAUETIANrdCIGIAEuAQBBB3RqQRQgA2siB3VqIgRBfyADdEF/cyIDIAMgBEobQQAgBEEAThs7AQAgACAALwECIAEuAQJBB3QgBmogB3VqIgQgAyADIARKG0EAIARBAE4bOwECIAAgAC8BBCABLgEEQQd0IAZqIAd1aiIEIAMgAyAEShtBACAEQQBOGzsBBCAAIAAvAQYgAS4BBkEHdCAGaiAHdWoiBCADIAMgBEobQQAgBEEAThs7AQYgACACQQF0aiIEIAQvAQAgAS4BCEEHdCAGaiAHdWoiBSADIAMgBUobQQAgBUEAThs7AQAgBCAELwECIAEuAQpBB3QgBmogB3VqIgUgAyADIAVKG0EAIAVBAE4bOwECIAQgBC8BBCABLgEMQQd0IAZqIAd1aiIFIAMgAyAFShtBACAFQQBOGzsBBCAEIAQvAQYgAS4BDkEHdCAGaiAHdWoiBCADIAMgBEobQQAgBEEAThs7AQYgACACQQJ0aiIEIAQvAQAgAS4BEEEHdCAGaiAHdWoiBSADIAMgBUobQQAgBUEAThs7AQAgBCAELwECIAEuARJBB3QgBmogB3VqIgUgAyADIAVKG0EAIAVBAE4bOwECIAQgBC8BBCABLgEUQQd0IAZqIAd1aiIFIAMgAyAFShtBACAFQQBOGzsBBCAEIAQvAQYgAS4BFkEHdCAGaiAHdWoiBCADIAMgBEobQQAgBEEAThs7AQYgACACQQZsaiIAIAAvAQAgAS4BGEEHdCAGaiAHdWoiAiADIAIgA0gbQQAgAkEAThs7AQAgACAALwECIAEuARpBB3QgBmogB3VqIgIgAyACIANIG0EAIAJBAE4bOwECIAAgAC8BBCABLgEcQQd0IAZqIAd1aiICIAMgAiADSBtBACACQQBOGzsBBCAAIAAvAQYgAS4BHkEHdCAGaiAHdWoiACADIAAgA0gbQQAgAEEAThs7AQYLDAAgACACQSAgARBXCwwAIAAgAkEQIAEQVwsMACAAIAJBCCABEFcLDAAgACACQQQgARBXC6wVAhB/BXsgAf0DARgiE/0MSgAAAEoAAABKAAAASgAAAP21ASAB/QMBECIX/Qy2////tv///7b///+2/////bUBIAH9AAEAIhQgFP0NAAEKCwQFDg8AAQABAAEAAf2nASIV/RsAIgFBygBs/REgFCAU/Q0ICQIDDA0GBwABAAEAAQAB/acBIhb9GwEiBkHKAGz9HAEgFf0bAiIFQcoAbP0cAiAW/RsDIgRBygBs/RwD/a4B/a4B/QxAAAAAQAAAAEAAAABAAAAA/a4BQQf9rAEgE/0M4////+P////j////4/////21ASAX/Qw3AAAANwAAADcAAAA3AAAA/bUBIBX9DFQAAAC2////VAAAALb////9tQEgFv0Mtv///1QAAAC2////VAAAAP21Af2uAf2uAf2uAf0MQAAAAEAAAABAAAAAQAAAAP2uAUEH/awB/YUBIRQgE/0MNwAAADcAAAA3AAAANwAAAP21ASAX/QxUAAAAVAAAAFQAAABUAAAA/bUBIAFBHWwgFv0MSgAAADcAAABKAAAANwAAAP21ASIW/RsAav0RIAZBHWwgFf0MNwAAAEoAAAA3AAAASgAAAP21ASIV/RsBav0cASAFQR1sIBb9GwJq/RwCIARBHWwgFf0bA2r9HAP9rgH9rgH9DEAAAABAAAAAQAAAAEAAAAD9rgFBB/2sASAT/Qys////rP///6z///+s/////bUBIBf9DOP////j////4////+P////9tQEgFSAW/a4B/a4B/a4B/QxAAAAAQAAAAEAAAABAAAAA/a4BQQf9rAH9hQEhEyACQQFHBEAgAEH/ASAALQACIBP9GAIiAUG2f2wgE/0YACIGQcoAbGogE/0YAyIFQcoAbGpBgBBqQQx1aiIEQQAgBEEAShsiBCAEQf8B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AQAgCEECaiEIIAEgB2ohByAJQQFqIgkgBUcNAAsgCkEBaiIKIARHDQALCwujBAEIfwJAIAVBAEwNACAEQQBMDQAgAkEDayEKA0AgBiAJQQF0aiEHIAogAyAJbGohAkEAIQgDQCAHIAItAAYgAi0AAUECdCACLQAAayACLQACQXZsaiACLQADQTpsaiACLQAEQRFsaiACLQAFQXtsamo7AQAgAkEBaiECIAcgBUEBdGohByAIQQFqIgggBEcNAAsgCUEBaiIJIAVHDQALIAVBA3EhCiAFQQRrQQJ2IgtBAWoiAkH+////B3EhDCACQQFxIQ1BACEJIAVBBEkhDgNAIAAgCUEBdGohByAGIAUgCWxBAXRqIQICQCAORQRAQQAhAwJAIAsEQANAIAcgAi8BADsBACAHIAFBAXQiCGoiByACLwECOwEAIAcgCGoiByACLwEEOwEAIAcgCGoiByACLwEGOwEAIAcgCGoiByACLwEIOwEAIAcgCGoiByACLwEKOwEAIAcgCGoiByACLwEMOwEAIAcgCGoiByACLwEOOwEAIAcgCGohByACQRBqIQIgA0ECaiIDIAxHDQALIA1FDQELIAcgAi8BADsBACAHIAFBAXQiA2oiByACLwECOwEAIAMgB2oiByACLwEEOwEAIAMgB2oiByACLwEGOwEAIAMgB2ohByACQQhqIQILIApFDQELQQAhCANAIAcgAi8BADsBACACQQJqIQIgByABQQF0aiEHIAhBAWoiCCAKRw0ACwsgCUEBaiIJIARHDQALCwsWACAAIAEgAiADIAQgBSAGQQFBARA9CxYAIAAgASACIAMgBCAFIAZBAUECED0LFgAgACABIAIgAyAEIAUgBkEBQQMQPQumBAEIfwJAIAVBAEwNACAEQQBMDQAgAkEDayEKA0AgBiAJQQF0aiEHIAogAyAJbGohAkEAIQgDQCAHIAItAAFBAnQgAi0AAGsgAi0ABCACLQADakEobGogAi0ABkECdGogAi0AB2sgAi0ABSACLQACakF1bGo7AQAgAkEBaiECIAcgBUEBdGohByAIQQFqIgggBEcNAAsgCUEBaiIJIAVHDQALIAVBA3EhCiAFQQRrQQJ2IgtBAWoiAkH+////B3EhDCACQQFxIQ1BACEJIAVBBEkhDgNAIAAgCUEBdGohByAGIAUgCWxBAXRqIQICQCAORQRAQQAhAwJAIAsEQANAIAcgAi8BADsBACAHIAFBAXQiCGoiByACLwECOwEAIAcgCGoiByACLwEEOwEAIAcgCGoiByACLwEGOwEAIAcgCGoiByACLwEIOwEAIAcgCGoiByACLwEKOwEAIAcgCGoiByACLwEMOwEAIAcgCGoiByACLwEOOwEAIAcgCGohByACQRBqIQIgA0ECaiIDIAxHDQALIA1FDQELIAcgAi8BADsBACAHIAFBAXQiA2oiByACLwECOwEAIAMgB2oiByACLwEEOwEAIAMgB2oiByACLwEGOwEAIAMgB2ohByACQQhqIQILIApFDQELQQAhCANAIAcgAi8BADsBACACQQJqIQIgByABQQF0aiEHIAhBAWoiCCAKRw0ACwsgCUEBaiIJIARHDQALCwsWACAAIAEgAiADIAQgBSAGQQJBARA9CxYAIAAgASACIAMgBCAFIAZBAkECED0LFgAgACABIAIgAyAEIAUgBkECQQMQPQujBAEIfwJAIAVBAEwNACAEQQBMDQAgAkECayEKA0AgBiAJQQF0aiEHIAogAyAJbGohAkEAIQgDQCAHIAItAAAgAi0AAUF7bGogAi0AAkERbGogAi0AA0E6bGogAi0ABEF2bGogAi0ABUECdGogAi0ABms7AQAgAkEBaiECIAcgBUEBdGohByAIQQFqIgggBEcNAAsgCUEBaiIJIAVHDQALIAVBA3EhCiAFQQRrQQJ2IgtBAWoiAkH+////B3EhDCACQQFxIQ1BACEJIAVBBEkhDgNAIAAgCUEBdGohByAGIAUgCWxBAXRqIQICQCAORQRAQQAhAwJAIAsEQANAIAcgAi8BADsBACAHIAFBAXQiCGoiByACLwECOwEAIAcgCGoiByACLwEEOwEAIAcgCGoiByACLwEGOwEAIAcgCGoiByACLwEIOwEAIAcgCGoiByACLwEKOwEAIAcgCGoiByACLwEMOwEAIAcgCGoiByACLwEOOwEAIAcgCGohByACQRBqIQIgA0ECaiIDIAxHDQALIA1FDQELIAcgAi8BADsBACAHIAFBAXQiA2oiByACLwECOwEAIAMgB2oiByACLwEEOwEAIAMgB2oiByACLwEGOwEAIAMgB2ohByACQQhqIQILIApFDQELQQAhCANAIAcgAi8BADsBACACQQJqIQIgByABQQF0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/asB/a4B/bEBIA79rAH9DP//AAD//wAA//8AAP//AAD9TiAc/agBQQT9qwEgHv2oAf0MNgAAADYAAAA2AAAANgAAAP21Af2uASAcIBz9DQYHCAkKCwwNAAEAAQABAAH9pwFBAf2rASAd/agBQQL9qwH9rgH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNByALIBRqIQsgHP0ZByEKIAIhCAsDQCAKwSEDIA8gASAIbEEBdGogCy4BBEE2bCALLgECIgpBBHRqIANBAXQgCy4BBkECdGprIA51OwEAIAtBAmohCyAIQQFqIgggBUcNAAsMBgsgCy8BACEKQQAhCCATBEAgCv0QIR0DQCAPIAhBAXQiA2ogAyALaiID/QABAiIc/acB/QwcAAAAHAAAABwAAAAcAAAA/bUBIB0gHP0NDg8QERITFBUWFxgZGhscHf2nAUEC/asB/bEBIAP9AAEEIh79pwH9DC4AAAAuAAAALgAAAC4AAAD9tQH9rgEgA/0AAQYiHf2nAf0M+v////r////6////+v////21Af2uASAO/awB/Qz//wAA//8AAP//AAD//wAA/U4gHP2oAf0MHAAAABwAAAAcAAAAHAAAAP21ASAcIBz9DQYHCAkKCwwNAAEAAQABAAH9pwFBAv2rAf2xASAe/agB/QwuAAAALgAAAC4AAAAuAAAA/bUB/a4BIB39qAH9DPr////6////+v////r////9tQH9rgEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNBiALIBRqIQsgHP0ZByEKIAIhCAsDQCAKwSEDIA8gASAIbEEBdGogCy4BAiIKQRxsIANBAnRrIAsuAQRBLmxqIAsuAQZBemxqIA51OwEAIAtBAmohCyAIQQFqIgggBUcNAAsMBQsgCy8BACEKQQAhCCATBEAgCv0QIR0DQCAPIAhBAXQiA2ogAyALaiID/QABBCIh/acBIAP9AAECIhz9pwH9rgH9DCQAAAAkAAAAJAAAACQAAAD9tQEgA/0AAQYiHv2nASAdIBz9DQ4PEBESExQVFhcYGRobHB39pwH9rgFBAv2rAf2xASAO/awB/Qz//wAA//8AAP//AAD//wAA/U4gIf2oASAc/agB/a4B/QwkAAAAJAAAACQAAAAkAAAA/bUBIB79qAEgHCAc/Q0GBwgJCgsMDQABAAEAAQAB/acB/a4BQQL9qwH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNBSALIBRqIQsgHP0ZByEKIAIhCAsgCEEBciEDIAkEQCAKwSEGIA8gASAIbEEBdGogCy4BAiIKIAsuAQRqQSRsIAYgCy4BBmpBAnRrIA51OwEAIAtBAmohCyADIQgLIAMgBUYNBANAIA8gASAIbEEBdGogCy4BAiIDIAsuAQRqQSRsIAsuAQYgCsFqQQJ0ayAOdTsBACAPIAhBAWogAWxBAXRqIAsuAQQiCiALLgEGakEkbCADIAsuAQhqQQJ0ayAOdTsBACALQQRqIQsgCEECaiIIIAVHDQALDAQLIAsvAQAhCkEAIQggEwRAIAr9ECEdA0AgDyAIQQF0IgNqIAMgC2oiA/0AAQIiHP2nAf0MLgAAAC4AAAAuAAAALgAAAP21ASAdIBz9DQ4PEBESExQVFhcYGRobHB39pwH9DPr////6////+v////r////9tQH9rgEgA/0AAQQiHv2nAf0MHAAAABwAAAAcAAAAHAAAAP21Af2uASAD/QABBiId/acBQQL9qwH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1OIBz9qAH9DC4AAAAuAAAALgAAAC4AAAD9tQEgHCAc/Q0GBwgJCgsMDQABAAEAAQAB/acB/Qz6////+v////r////6/////bUB/a4BIB79qAH9DBwAAAAcAAAAHAAAABwAAAD9tQH9rgEgHf2oAUEC/asB/bEBIA79rAH9DP//AAD//wAA//8AAP//AAD9Tv2GAf0LAQAgHCEdIAhBCGoiCCACRw0ACyACIAVGDQQgCyAUaiELIBz9GQchCiACIQgLA0AgCsEhAyAPIAEgCGxBAXRqIAsuAQIiCkEubCADQXpsaiALLgEEQRxsaiALLgEGQQJ0ayAOdTsBACALQQJqIQsgCEEBaiIIIAVHDQALDAMLIAsvAQAhCkEAIQggEwRAIAr9ECEdA0AgDyAIQQF0IgNqIAMgC2oiA/0AAQIiHP2nAf0MNgAAADYAAAA2AAAANgAAAP21ASAD/QABBCIe/acBQQT9qwH9rgEgHSAc/Q0ODxAREhMUFRYXGBkaGxwd/acBQQL9qwEgA/0AAQYiHf2nAUEB/asB/a4B/bEBIA79rAH9DP//AAD//wAA//8AAP//AAD9TiAc/agB/Qw2AAAANgAAADYAAAA2AAAA/bUBIB79qAFBBP2rAf2uASAcIBz9DQYHCAkKCwwNAAEAAQABAAH9pwFBAv2rASAd/agBQQH9qwH9rgH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNAyALIBRqIQsgHP0ZByEKIAIhCAsDQCAKwSEDIA8gASAIbEEBdGogCy4BAiIKQTZsIAsuAQRBBHRqIANBAnQgCy4BBkEBdGprIA51OwEAIAtBAmohCyAIQQFqIgggBUcNAAsMAgsgCy8BACEKQQAhCCATBEAgCv0QIR0DQCAPIAhBAXQiA2ogAyALaiID/QABBCIh/acB/QwKAAAACgAAAAoAAAAKAAAA/bUBIAP9AAECIhz9pwH9DDoAAAA6AAAAOgAAADoAAAD9tQH9rgEgA/0AAQYiHv2nASAdIBz9DQ4PEBESExQVFhcYGRobHB39pwH9rgFBAf2rAf2xASAO/awB/Qz//wAA//8AAP//AAD//wAA/U4gIf2oAf0MCgAAAAoAAAAKAAAACgAAAP21ASAc/agB/Qw6AAAAOgAAADoAAAA6AAAA/bUB/a4BIB79qAEgHCAc/Q0GBwgJCgsMDQABAAEAAQAB/acB/a4BQQH9qwH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNAiALIBRqIQsgHP0ZByEKIAIhCAsDQCAPIAEgCGxBAXRqIAsuAQRBCmwgCy4BAiIDQTpsaiALLgEGIArBakEBdGsgDnU7AQAgC0ECaiELIAMhCiAIQQFqIgggBUcNAAsMAQsgCy8BACEKQQAhCCATBEAgCv0QIR0DQCAPIAhBAXQiA2ogAyALaiID/QABBCIh/acB/Qw6AAAAOgAAADoAAAA6AAAA/bUBIAP9AAECIhz9pwH9DAoAAAAKAAAACgAAAAoAAAD9tQH9rgEgA/0AAQYiHv2nASAdIBz9DQ4PEBESExQVFhcYGRobHB39pwH9rgFBAf2rAf2xASAO/awB/Qz//wAA//8AAP//AAD//wAA/U4gIf2oAf0MOgAAADoAAAA6AAAAOgAAAP21ASAc/agB/QwKAAAACgAAAAoAAAAKAAAA/bUB/a4BIB79qAEgHCAc/Q0GBwgJCgsMDQABAAEAAQAB/acB/a4BQQH9qwH9sQEgDv2sAf0M//8AAP//AAD//wAA//8AAP1O/YYB/QsBACAcIR0gCEEIaiIIIAJHDQALIAIgBUYNASALIBRqIQsgHP0ZByEKIAIhCAsDQCAPIAEgCGxBAXRqIAsuAQRBOmwgCy4BAiIDQQpsaiALLgEGIArBakEBdGsgDnU7AQAgC0ECaiELIAMhCiAIQQFqIgggBUcNAAsLIBFBAWoiESAERw0ACwsLzAMCCX8BewJAIAVBAEwNACAEQQBMDQBBDiAHayEJIARBA3EhDSAEQfj///8HcSIOQQF0IQ8gACACIAMgBUEBayIGbCAEakEBdGpJBH8gAiAAIAEgBmwgBGpBAXRqSQVBAAsgASADckGAgICABHFBHnZyIARBCElyQQFxIRADQCAAIAEgC2xBAXRqIQcgAiADIAtsQQF0aiEIQQAhCgJAIBAEf0EABQNAIAcgCkEBdCIGaiAGIAhq/QABACIR/akBIAn9qwH9DP//AAD//wAA//8AAP//AAD9TiAR/aoBIAn9qwH9DP//AAD//wAA//8AAP//AAD9Tv2GAf0LAQAgCkEIaiIKIA5HDQALIAQgDkYNASAIIA9qIQggByAPaiEHIA4LIQZBACEKIAYhDCANBEADQCAHIAgvAQAgCXQ7AQAgB0ECaiEHIAhBAmohCCAKQQFqIgogDUcNAAsgBiANciEMCyAGIARrQXxLDQADQCAHIAgvAQAgCXQ7AQAgByAILwECIAl0OwECIAcgCC8BBCAJdDsBBCAHIAgvAQYgCXQ7AQYgB0EIaiEHIAhBCGohCCAMQQRqIgwgBEcNAAsLIAtBAWoiCyAFRw0ACwsLC7q3AT0AQYAIC5B4eyB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlciwgYnl0ZXM6IFVpbnQ4QXJyYXk7IHN0cmlkZTogbnVtYmVyIH0AY2Fubm90IGFwcGx5IFNBTyBiZWNhdXNlIHdlIHJhbiBvdXQgb2YgbWVtb3J5AEFjY2VzcyB3aXRoIGludmFsaWQgc2xpY2UgaGVhZGVyIGluZGV4AC0rICAgMFgweAAtMFgrMFggMFgtMHgrMHggMHgAZmF1bHR5IHJlZmVyZW5jZSBwaWN0dXJlIGxpc3QAdW5zaWduZWQgc2hvcnQAbnVtYmVyIG9mIHRocmVhZHMgbGltaXRlZCB0byBtYXhpbXVtIGFtb3VudAB1bnNpZ25lZCBpbnQAY29tcG9uZW50AFByZW1hdHVyZSBlbmQgb2Ygc2xpY2Ugc2VnbWVudABEZWNvZGluZ1Jlc3VsdABoZWlnaHQAcmVzZXQAZmxvYXQAY2hyb21hRm9ybWF0AHB0cwBtYXRyaXhDb2VmZmljaWVudHMASW5jb3JyZWN0IGVudHJ5LXBvaW50IG9mZnNldHMARm9ybWF0UmFuZ2VFeHRlbnNpb25zAGJ5dGVzAGNvbG9yUHJpbWFyaWVzAGNvZWZmaWNpZW50IG91dCBvZiBpbWFnZSBib3VuZHMAY2Fubm90IHN0YXJ0IGRlY29kaW5nIHRocmVhZHMAdHJhbnNmZXJDaGFyYWN0ZXJpc3RpY3MAdmVjdG9yAGNvbW1hbmQtbGluZSBwYXJhbWV0ZXIgZXJyb3IAbm8gZXJyb3IAdW5rbm93biBlcnJvcgB1bnNwZWNpZmllZCBkZWNvZGluZyBlcnJvcgBFcnJvcgBnZXRfdmVyc2lvbl9taW5vcgBnZXRfdmVyc2lvbl9tYWpvcgBzdWJfbGF5ZXIARGVjb2RlcgBub24tZXhpc3RpbmcgbG9uZy10ZXJtIHJlZmVyZW5jZSBjYW5kaWRhdGUgc3BlY2lmaWVkIGluIHNsaWNlIGhlYWRlcgBpbnZhbGlkIGNocm9tYSBmb3JtYXQgaW4gU1BTIGhlYWRlcgB1bnNpZ25lZCBjaGFyAHVua25vd24Ac3RkOjpleGNlcHRpb24AZ2V0X3ZlcnNpb24ATWFpbgBuYW4AUGFyYW0AYm9vbABEUEIvb3V0cHV0IHF1ZXVlIGZ1bGwAZ2VuZXJhbABwdXNoRW5kT2ZOYWwAYmFkX2FycmF5X25ld19sZW5ndGgAd2lkdGgAaW1hZ2UgY2hlY2tzdW0gbWlzbWF0Y2gAdW5zaWduZWQgbG9uZyBsb25nAHVuc2lnbmVkIGxvbmcAc3RkOjp3c3RyaW5nAGJhc2ljX3N0cmluZwBzdGQ6OnN0cmluZwBzdGQ6OnUxNnN0cmluZwBzdGQ6OnUzMnN0cmluZwB3YXJuaW5nAGltcG9zc2libGUgbW90aW9uIHZlY3RvciBzY2FsaW5nAG51bU1WX1AgIT0gbnVtTVZfUSBpbiBkZWJsb2NraW5nAG5hbFVuaXRzUGVuZGluZwBpbnB1dEJ5dGVzUGVuZGluZwBpbmYAZ2V0TmV4dFBpY3R1cmUAcGVla05leHRQaWN0dXJlAE1haW5TdGlsbFBpY3R1cmUAdW5pbXBsZW1lbnRlZCBkZWNvZGVyIGZlYXR1cmUAbW9yZQBtb25vY2hyb21lAHB1c2hFbmRPZkZyYW1lAG5vIHN1Y2ggZmlsZQBkb3VibGUAUENNIGJpdC1kZXB0aCB0b28gbGFyZ2UAc2hvcnQtdGVybSByZWYtcGljLXNldCBpbmRleCBvdXQgb2YgcmFuZ2UAbnVtYmVyIG9mIHNob3J0LXRlcm0gcmVmLXBpYy1zZXRzIG91dCBvZiByYW5nZQBjb2RlZCBwYXJhbWV0ZXIgb3V0IG9mIHJhbmdlAGlzRnVsbFJhbmdlAENocm9tYSBmb3JtYXQgb2YgcmVmZXJlbmNlIGltYWdlIGRvZXMgbm90IG1hdGNoIGN1cnJlbnQgaW1hZ2UAQml0LWRlcHRoIG9mIHJlZmVyZW5jZSBpbWFnZSBkb2VzIG5vdCBtYXRjaCBjdXJyZW50IGltYWdlAEltYWdlAGRlY29kZQBzdHJpZGUAZ2V0X3ZlcnNpb25fbWFpbnRlbmFuY2UAZmlyc3Qgc2xpY2UgbWlzc2luZywgY2Fubm90IGRlY29kZSBkZXBlbmRlbnQgc2xpY2UAZW5kX29mX3N1Yl9zdHJlYW1fb25lX2JpdCBub3Qgc2V0IHRvIDEgd2hlbiBpdCBzaG91bGQgYmUAdm9pZABzbGljZSBzZWdtZW50IGFkZHJlc3MgaW52YWxpZABzcHMgaGVhZGVyIGludmFsaWQAcHBzIGhlYWRlciBpbnZhbGlkAHNsaWNlIGhlYWRlciBpbnZhbGlkAGhpZ2hlc3RUaWQAY3VycmVudFRpZABjYW5ub3QgZnJlZSBsaWJyYXJ5IGRhdGEgKG5vdCBpbml0aWFsaXplZABUb28gbWFueSB3YXJuaW5ncyBxdWV1ZWQAc2NhbGluZyBsaXN0IGxvZ2dpbmcgb3V0cHV0IG5vdCBpbXBsZW1lbnRlZABTRUkgZGF0YSBjYW5ub3QgYmUgcHJvY2Vzc2VkAG5vbi1leGlzdGluZyByZWZlcmVuY2UgcGljdHVyZSBhY2Nlc3NlZABubyBtb3JlIGlucHV0IGRhdGEsIGRlY29kZXIgc3RhbGxlZABnbG9iYWwgbGlicmFyeSBpbml0aWFsaXphdGlvbiBmYWlsZWQAdW5zcGVjaWZpZWQAbWF4aW11bSBudW1iZXIgb2YgcmVmZXJlbmNlIHBpY3R1cmVzIGV4Y2VlZGVkAG5vbi1leGlzdGluZyBTUFMgcmVmZXJlbmNlZABub24tZXhpc3RpbmcgUFBTIHJlZmVyZW5jZWQAc2xpY2Utc2VnbWVudC0lZDslZABjdGItcm93LSVkAHNhby0lZABkZWJsb2NrLSVkAColZABzdGQ6OmJhZF9hbGxvYwBwcmVtYXR1cmUgZW5kIG9mIHNsaWNlIGRhdGEAZmx1c2hEYXRhAENocm9tYQBDVEIgb3V0c2lkZSBvZiBpbWFnZSBhcmVhAGNvbGxvY2F0ZWQgbW90aW9uLXZlY3RvciBpcyBvdXRzaWRlIGltYWdlIGFyZWEARVJST1JfT1VUX09GX01FTU9SWQBXQVJOSU5HX0NBTk5PVF9BUFBMWV9TQU9fT1VUX09GX01FTU9SWQBXQVJOSU5HX0ZBVUxUWV9SRUZFUkVOQ0VfUElDVFVSRV9MSVNUAFdBUk5JTkdfUFJFTUFUVVJFX0VORF9PRl9TTElDRV9TRUdNRU5UAEVSUk9SX05PVF9JTVBMRU1FTlRFRF9ZRVQAV0FSTklOR19FT1NTX0JJVF9OT1RfU0VUAFdBUk5JTkdfSU5DT1JSRUNUX0VOVFJZX1BPSU5UX09GRlNFVABXQVJOSU5HX0lOVkFMSURfQ0hST01BX0ZPUk1BVABXQVJOSU5HX0lOVkFMSURfU0xJQ0VfSEVBREVSX0lOREVYX0FDQ0VTUwBXQVJOSU5HX1JFRkVSRU5DRV9JTUFHRV9TSVpFX0RPRVNfTk9UX01BVENIX1NQUwBXQVJOSU5HX0JJVF9ERVBUSF9PRl9DVVJSRU5UX0lNQUdFX0RPRVNfTk9UX01BVENIX1NQUwBXQVJOSU5HX0NIUk9NQV9PRl9DVVJSRU5UX0lNQUdFX0RPRVNfTk9UX01BVENIX1NQUwBTaXplIG9mIHJlZmVyZW5jZSBpbWFnZSBkb2VzIG5vdCBtYXRjaCBjdXJyZW50IHNpemUgaW4gU1BTAENocm9tYSBmb3JtYXQgb2YgY3VycmVudCBpbWFnZSBkb2VzIG5vdCBtYXRjaCBjaHJvbWEgaW4gU1BTAEJpdC1kZXB0aCBvZiBjdXJyZW50IGltYWdlIGRvZXMgbm90IG1hdGNoIFNQUwBFUlJPUl9DT0VGRklDSUVOVF9PVVRfT0ZfSU1BR0VfQk9VTkRTAEVSUk9SX1VOU1BFQ0lGSUVEX0RFQ09ESU5HX0VSUk9SAE5PTl9FWElTVElOR19MVF9SRUZFUkVOQ0VfQ0FORElEQVRFX0lOX1NMSUNFX0hFQURFUgBFUlJPUl9OT19JTklUSUFMX1NMSUNFX0hFQURFUgBXQVJOSU5HX05VTU1WUF9OT1RfRVFVQUxfVE9fTlVNTVZRAENhbm5vdCBydW4gZGVjb2RlciBtdWx0aS10aHJlYWRlZCBiZWNhdXNlIHN0cmVhbSBkb2VzIG5vdCBzdXBwb3J0IFdQUABXQVJOSU5HX0RFUEVOREVOVF9TTElDRV9XSVRIX0FERFJFU1NfWkVSTwBXQVJOSU5HX0JPVEhfUFJFREZMQUdTX1pFUk8ATU9OTwBESVNBQkxFX1NBTwBOQU4AV0FSTklOR19OVU1CRVJfT0ZfVEhSRUFEU19MSU1JVEVEX1RPX01BWElNVU0AU0VDQU0ARVJST1JfQ0FOTk9UX1NUQVJUX1RIUkVBRFBPT0wAV0FSTklOR19XQVJOSU5HX0JVRkZFUl9GVUxMAEVSUk9SX0lNQUdFX0JVRkZFUl9GVUxMAFBBTABPSwBFUlJPUl9DQU5OT1RfUFJPQ0VTU19TRUkAV0FSTklOR19TUFNfTUlTU0lOR19DQU5OT1RfREVDT0RFX1NFSQBTUFMgaGVhZGVyIG1pc3NpbmcsIGNhbm5vdCBkZWNvZGUgU0VJAFdBUk5JTkdfUkVGRVJFTkNFX0lNQUdFX0NIUk9NQV9GT1JNQVRfRE9FU19OT1RfTUFUQ0gAV0FSTklOR19SRUZFUkVOQ0VfSU1BR0VfQklUX0RFUFRIX0RPRVNfTk9UX01BVENIAEVSUk9SX0NIRUNLU1VNX01JU01BVENIAEVSUk9SX1BBUkFNRVRFUl9QQVJTSU5HAFdBUk5JTkdfSU5DT1JSRUNUX01PVElPTl9WRUNUT1JfU0NBTElORwBESVNBQkxFX0RFQkxPQ0tJTkcAV0FSTklOR19OT19XUFBfQ0FOTk9UX1VTRV9NVUxUSVRIUkVBRElORwBJTkYARVJST1JfTk9fU1VDSF9GSUxFAFdBUk5JTkdfUENNX0JJVERFUFRIX1RPT19MQVJHRQBXQVJOSU5HX1NIT1JUX1RFUk1fUkVGX1BJQ19TRVRfT1VUX09GX1JBTkdFAFdBUk5JTkdfTlVNQkVSX09GX1NIT1JUX1RFUk1fUkVGX1BJQ19TRVRTX09VVF9PRl9SQU5HRQBFUlJPUl9DT0RFRF9QQVJBTUVURVJfT1VUX09GX1JBTkdFAEVSUk9SX1BSRU1BVFVSRV9FTkRfT0ZfU0xJQ0UAV0FSTklOR19TTElDRV9TRUdNRU5UX0FERFJFU1NfSU5WQUxJRABXQVJOSU5HX1NQU19IRUFERVJfSU5WQUxJRABXQVJOSU5HX1BQU19IRUFERVJfSU5WQUxJRABXQVJOSU5HX1NMSUNFSEVBREVSX0lOVkFMSUQARVJST1JfTElCUkFSWV9OT1RfSU5JVElBTElaRUQAV0FSTklOR19OT05FWElTVElOR19SRUZFUkVOQ0VfUElDVFVSRV9BQ0NFU1NFRABFUlJPUl9MSUJSQVJZX0lOSVRJQUxJWkFUSU9OX0ZBSUxFRABXQVJOSU5HX01BWF9OVU1fUkVGX1BJQ1NfRVhDRUVERUQAV0FSTklOR19OT05FWElTVElOR19TUFNfUkVGRVJFTkNFRABXQVJOSU5HX05PTkVYSVNUSU5HX1BQU19SRUZFUkVOQ0VEAE5UU0MAYm90aCBwcmVkRmxhZ3NbXSBhcmUgemVybyBpbiBNQwBNQUMARVJST1JfV0FJVElOR19GT1JfSU5QVVRfREFUQQBXQVJOSU5HX0NPTExPQ0FURURfTU9USU9OX1ZFQ1RPUl9PVVRTSURFX0lNQUdFX0FSRUEARVJST1JfQ1RCX09VVFNJREVfSU1BR0VfQVJFQQBXQVJOSU5HX0NUQl9PVVRTSURFX0lNQUdFX0FSRUEAZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8c2hvcnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIHNob3J0PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGludD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8ZmxvYXQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVpbnQ4X3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludDhfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dWludDE2X3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGludDE2X3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVpbnQ2NF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQ2NF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8Y2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgY2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8c2lnbmVkIGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGRvdWJsZT4ANDo0OjQANDQ0ADQ6MjoyADQyMgA0OjI6MAA0MjAATWFpbjEwAGRlcGVuZGVudCBzbGljZSB3aXRoIGFkZHJlc3MgMAAuACosAHNldEZyYW1lUmF0aW8ocGVyY2VudCkAcHVzaE5hbChpbnB1dCwgcHRzKQBwdXNoRGF0YShpbnB1dCwgcHRzKQBjaGFuZ2VGcmFtZVJhdGUobW9yZU9yTGVzcykAKGZyb20gcHBzKQBzdGFydFdvcmtlclRocmVhZHModGhyZWFkcykAZ2V0RXJyb3JUZXh0KGVycm9yKQBpc09rKGVycm9yKQAodW5rbm93bikAZ2V0UGFyYW1ldGVyQm9vbChwYXJhbSkAKG51bGwpAGdldEhlaWdodChjaGFubmVsKQBnZXRCaXRzUGVyUGl4ZWwoY2hhbm5lbCkAZ2V0V2lkdGgoY2hhbm5lbCkAZ2V0SW1hZ2VQbGFuZShjaGFubmVsKQBzZXRQYXJhbWV0ZXJCb29sKHBhcmFtLCB2YWx1ZSkAKG92ZXJyaWRlKQBzZXRMaW1pdFRpZChtYXhUaWQpAChmcm9tIFBQUykAQ1RCIG91dHNpZGUgb2YgaW1hZ2UgYXJlYSAoY29uY2VhbGluZyBzdHJlYW0gZXJyb3IuLi4pAColZCAAKiVkJWMgACAgJXNfcHJvZmlsZV9jb21wYXRpYmlsaXR5X2ZsYWdzOiAAdGlsZSByb3cgYm91bmRhcmllczogAHRpbGUgY29sdW1uIGJvdW5kYXJpZXM6IAByZWZfcGljX3NldFsgJTJkIF06IABFUlI6IABJTkZPOiAAU1BTIGVycm9yOiBDQiBhbGlnbm1lbnQKAColcwoAc2xpY2VfZGVibG9ja2luZ19maWx0ZXJfZGlzYWJsZWRfZmxhZyA6ICVkICVzCgBudW1fcmVmX2lkeF9sMV9hY3RpdmUgICAgICAgICAgOiAlZCAlcwoAbnVtX3JlZl9pZHhfbDBfYWN0aXZlICAgICAgICAgIDogJWQgJXMKACAgJXNfcHJvZmlsZV9pZGMgICAgICAgOiAlcwoAICB2aWRlb19mb3JtYXQgICAgICAgICAgICAgICAgOiAlcwoAU1BTIGVycm9yOiB0cmFuc2Zvcm0gaGllcmFyY2h5IGRlcHRoIChpbnRlcikgPiBDVEIgc2l6ZSAtIG1pbiBUQiBzaXplCgBTUFMgZXJyb3I6IHRyYW5zZm9ybSBoaWVyYXJjaHkgZGVwdGggKGludHJhKSA+IENUQiBzaXplIC0gbWluIFRCIHNpemUKAGludmFsaWQgU1BTIHJlZmVyZW5jZWQKAGludmFsaWQgUFBTIHJlZmVyZW5jZWQKAFBQUyAlZCBoYXMgbm90IGJlZW4gcmVhZAoAc2FtcGxlIGFzcGVjdCByYXRpbyAgICAgICAgOiAlZDolZAoATGF5ZXIgJWQKAHZwc19udW1fbGF5ZXJfc2V0cyA9ICVkCgB2cHNfbnVtX3VuaXRzX2luX3RpY2sgPSAlZAoAbGF5ZXIgJWQ6IHZwc19tYXhfZGVjX3BpY19idWZmZXJpbmcgPSAlZAoAbGF5ZXIgKGFsbCk6IHZwc19tYXhfZGVjX3BpY19idWZmZXJpbmcgPSAlZAoAdnBzX3RpbWluZ19pbmZvX3ByZXNlbnRfZmxhZyA9ICVkCgB2cHNfZXh0ZW5zaW9uX2ZsYWcgPSAlZAoAdnBzX3BvY19wcm9wb3J0aW9uYWxfdG9fdGltaW5nX2ZsYWcgPSAlZAoAdnBzX251bV90aWNrc19wb2NfZGlmZl9vbmUgPSAlZAoAaHJkX2xheWVyX3NldF9pZHhbJWRdID0gJWQKAGxheWVyX2lkX2luY2x1ZGVkX2ZsYWdbJWRdWyVkXSA9ICVkCgAgICAgICAgICAgICAgdnBzX21heF9udW1fcmVvcmRlcl9waWNzICA9ICVkCgAgICAgICAgICAgICAgdnBzX21heF9sYXRlbmN5X2luY3JlYXNlICA9ICVkCgB2cHNfbWF4X2xheWVyX2lkICAgPSAlZAoAdnBzX251bV9ocmRfcGFyYW1ldGVycyAgICAgPSAlZAoAdnBzX3RpbWVfc2NhbGUgICAgICAgID0gJWQKAGNvbmZfd2luX2JvdHRvbV9vZmZzZXQ6ICVkCgBjaHJvbWFfbG9jX2luZm9fcHJlc2VudF9mbGFnOiAlZAoAbGlzdHNfbW9kaWZpY2F0aW9uX3ByZXNlbnRfZmxhZzogJWQKAGRlYmxvY2tpbmdfZmlsdGVyX2NvbnRyb2xfcHJlc2VudF9mbGFnOiAlZAoAdmlkZW9fc2lnbmFsX3R5cGVfcHJlc2VudF9mbGFnOiAlZAoAcGljX3NjYWxpbmdfbGlzdF9kYXRhX3ByZXNlbnRfZmxhZzogJWQKAHBpY19kaXNhYmxlX2RlYmxvY2tpbmdfZmlsdGVyX2ZsYWc6ICVkCgBuZXV0cmFsX2Nocm9tYV9pbmRpY2F0aW9uX2ZsYWc6ICVkCgB1bmlmb3JtX3NwYWNpbmdfZmxhZzogJWQKAHRyYW5zcXVhbnRfYnlwYXNzX2VuYWJsZV9mbGFnOiAlZAoAY29uc3RyYWluZWRfaW50cmFfcHJlZF9mbGFnOiAlZAoAcHBzX2xvb3BfZmlsdGVyX2Fjcm9zc19zbGljZXNfZW5hYmxlZF9mbGFnOiAlZAoAdHJhbnNmb3JtX3NraXBfZW5hYmxlZF9mbGFnOiAlZAoAZGVibG9ja2luZ19maWx0ZXJfb3ZlcnJpZGVfZW5hYmxlZF9mbGFnOiAlZAoAZW50cm9weV9jb2Rpbmdfc3luY19lbmFibGVkX2ZsYWc6ICVkCgAgIGNocm9tYV9zYW1wbGVfbG9jX3R5cGVfYm90dG9tX2ZpZWxkOiAlZAoAICAlZDogJWQKAGNvbmZfd2luX3JpZ2h0X29mZnNldCA6ICVkCgBudW1fc2hvcnRfdGVybV9yZWZfcGljX3NldHMgOiAlZAoAbnVtX2xvbmdfdGVybV9yZWZfcGljc19zcHMgOiAlZAoAcGljX2hlaWdodF9pbl9sdW1hX3NhbXBsZXMgOiAlZAoAbWF4X3RyYW5zZm9ybV9oaWVyYXJjaHlfZGVwdGhfaW50ZXIgOiAlZAoAICAgICVzX2ZyYW1lX29ubHlfY29uc3RyYWludF9mbGFnIDogJWQKACAgICAlc19ub25fcGFja2VkX2NvbnN0cmFpbnRfZmxhZyA6ICVkCgBwcHNfc2xpY2VfY2hyb21hX3FwX29mZnNldHNfcHJlc2VudF9mbGFnIDogJWQKAHZ1aV9ocmRfcGFyYW1ldGVyc19wcmVzZW50X2ZsYWcgOiAlZAoAbG9uZ190ZXJtX3JlZl9waWNzX3ByZXNlbnRfZmxhZyA6ICVkCgBvdmVyc2Nhbl9pbmZvX3ByZXNlbnRfZmxhZyA6ICVkCgB2cHNfc3ViX2xheWVyX29yZGVyaW5nX2luZm9fcHJlc2VudF9mbGFnIDogJWQKAHNwc19zdWJfbGF5ZXJfb3JkZXJpbmdfaW5mb19wcmVzZW50X2ZsYWcgOiAlZAoAZnJhbWVfZmllbGRfaW5mb19wcmVzZW50X2ZsYWcgOiAlZAoAICBjb2xvdXJfZGVzY3JpcHRpb25fcHJlc2VudF9mbGFnIDogJWQKAHNsaWNlX3NlZ21lbnRfaGVhZGVyX2V4dGVuc2lvbl9wcmVzZW50X2ZsYWcgOiAlZAoAc3BzX3NjYWxpbmdfbGlzdF9kYXRhX3ByZXNlbnRfZmxhZyA6ICVkCgAgIG1vdGlvbl92ZWN0b3JzX292ZXJfcGljX2JvdW5kYXJpZXNfZmxhZyA6ICVkCgBzcHNfbXVsdGlsYXllcl9leHRlbnNpb25fZmxhZyA6ICVkCgBwcHNfbXVsdGlsYXllcl9leHRlbnNpb25fZmxhZyA6ICVkCgBzcHNfdGVtcG9yYWxfaWRfbmVzdGluZ19mbGFnIDogJWQKAHZ1aV9wb2NfcHJvcG9ydGlvbmFsX3RvX3RpbWluZ19mbGFnIDogJWQKAHNlcGFyYXRlX2NvbG91cl9wbGFuZV9mbGFnIDogJWQKAHNjYWxpbmdfbGlzdF9lbmFibGVfZmxhZyA6ICVkCgBzdHJvbmdfaW50cmFfc21vb3RoaW5nX2VuYWJsZV9mbGFnIDogJWQKAGRlYmxvY2tpbmdfZmlsdGVyX292ZXJyaWRlX2ZsYWcgOiAlZAoAbnVtX3JlZl9pZHhfYWN0aXZlX292ZXJyaWRlX2ZsYWcgOiAlZAoAICAgICVzX3Byb2dyZXNzaXZlX3NvdXJjZV9mbGFnIDogJWQKACAgICAlc19pbnRlcmxhY2VkX3NvdXJjZV9mbGFnIDogJWQKAHNhbXBsZV9hZGFwdGl2ZV9vZmZzZXRfZW5hYmxlZF9mbGFnIDogJWQKAGRlcGVuZGVudF9zbGljZV9zZWdtZW50c19lbmFibGVkX2ZsYWcgOiAlZAoAbG9vcF9maWx0ZXJfYWNyb3NzX3RpbGVzX2VuYWJsZWRfZmxhZyA6ICVkCgBzbGljZV9sb29wX2ZpbHRlcl9hY3Jvc3Nfc2xpY2VzX2VuYWJsZWRfZmxhZyA6ICVkCgBzbGljZV90ZW1wb3JhbF9tdnBfZW5hYmxlZF9mbGFnIDogJWQKAGNyb3NzX2NvbXBvbmVudF9wcmVkaWN0aW9uX2VuYWJsZWRfZmxhZyA6ICVkCgBwZXJzaXN0ZW50X3JpY2VfYWRhcHRhdGlvbl9lbmFibGVkX2ZsYWcgOiAlZAoAbG9nMl9kaWZmX21heF9taW5fdHJhbnNmb3JtX2Jsb2NrX3NpemUgOiAlZAoAbG9nMl9kaWZmX21heF9taW5fbHVtYV9jb2RpbmdfYmxvY2tfc2l6ZSA6ICVkCgBsb2cyX21pbl9sdW1hX2NvZGluZ19ibG9ja19zaXplIDogJWQKAGxvZzJfZGlmZl9tYXhfbWluX3BjbV9sdW1hX2NvZGluZ19ibG9ja19zaXplIDogJWQKAGxvZzJfbWluX3BjbV9sdW1hX2NvZGluZ19ibG9ja19zaXplIDogJWQKAG51bV9yZWZfaWR4X2wxX2RlZmF1bHRfYWN0aXZlIDogJWQKAG51bV9yZWZfaWR4X2wwX2RlZmF1bHRfYWN0aXZlIDogJWQKAGxvZzJfbWF4X3BpY19vcmRlcl9jbnRfbHNiIDogJWQKAG1heF90cmFuc2Zvcm1faGllcmFyY2h5X2RlcHRoX2ludHJhIDogJWQKAGJpdF9kZXB0aF9jaHJvbWEgOiAlZAoAZW50cnkgcG9pbnQgWyVpXSA6ICVkCgAgIHNwc19tYXhfbGF0ZW5jeV9pbmNyZWFzZV9wbHVzMSA6ICVkCgByZWZfcGljX2xpc3RfbW9kaWZpY2F0aW9uX2ZsYWdfbDEgOiAlZAoAcmVmX3BpY19saXN0X21vZGlmaWNhdGlvbl9mbGFnX2wwIDogJWQKAExvZzJNaW5DdUNocm9tYVFwT2Zmc2V0U2l6ZSAoUkV4dCkgOiAlZAoATG9nMk1heFRyYW5zZm9ybVNraXBTaXplICAgIChSRXh0KSA6ICVkCgBjb25mX3dpbl9sZWZ0X29mZnNldCAgOiAlZAoAICBkZWZfZGlzcF93aW5fYm90dG9tX29mZnNldCAgOiAlZAoAc2xpY2VfYmV0YV9vZmZzZXQgIDogJWQKAHBpY193aWR0aF9pbl9sdW1hX3NhbXBsZXMgIDogJWQKAHZ1aV90aW1pbmdfaW5mb19wcmVzZW50X2ZsYWcgIDogJWQKAG92ZXJzY2FuX2FwcHJvcHJpYXRlX2ZsYWcgIDogJWQKAHBjbV9sb29wX2ZpbHRlcl9kaXNhYmxlX2ZsYWcgIDogJWQKAGZpdmVfbWludXNfbWF4X251bV9tZXJnZV9jYW5kICA6ICVkCgB2aWRlb19wYXJhbWV0ZXJfc2V0X2lkICA6ICVkCgAgIGRlZl9kaXNwX3dpbl9yaWdodF9vZmZzZXQgICA6ICVkCgBjb25mX3dpbl90b3Bfb2Zmc2V0ICAgOiAlZAoAZGVmYXVsdF9kaXNwbGF5X3dpbmRvd19mbGFnICAgOiAlZAoAY3VfcXBfZGVsdGFfZW5hYmxlZF9mbGFnICAgOiAlZAoAbG9nMl9taW5fdHJhbnNmb3JtX2Jsb2NrX3NpemUgICA6ICVkCgAgIGNocm9tYV9zYW1wbGVfbG9jX3R5cGVfdG9wX2ZpZWxkICAgOiAlZAoAYml0X2RlcHRoX2x1bWEgICA6ICVkCgBwY21fc2FtcGxlX2JpdF9kZXB0aF9jaHJvbWEgICA6ICVkCgBNYXhDYlNpemVZICAgOiAlZAoATWluQ2JTaXplWSAgIDogJWQKAE1heFRCU2l6ZVkgICA6ICVkCgBNaW5UQlNpemVZICAgOiAlZAoAICBkZWZfZGlzcF93aW5fbGVmdF9vZmZzZXQgICAgOiAlZAoAc2xpY2VfdGNfb2Zmc2V0ICAgIDogJWQKAG51bV9leHRyYV9zbGljZV9oZWFkZXJfYml0cyAgICA6ICVkCgBudW1fZW50cnlfcG9pbnRfb2Zmc2V0cyAgICA6ICVkCgBudW1fdGlsZV9jb2x1bW5zICAgIDogJWQKACAgdHJhbnNmZXJfY2hhcmFjdGVyaXN0aWNzICAgIDogJWQKACAgbG9nMl9tYXhfbXZfbGVuZ3RoX2hvcml6b250YWwgICAgOiAlZAoAY29uZm9ybWFuY2Vfd2luZG93X2ZsYWcgICAgOiAlZAoAY2FiYWNfaW5pdF9wcmVzZW50X2ZsYWcgICAgOiAlZAoAc3BzX2V4dGVuc2lvbl9wcmVzZW50X2ZsYWcgICAgOiAlZAoAICByZXN0cmljdGVkX3JlZl9waWNfbGlzdHNfZmxhZyAgICA6ICVkCgB0cmFuc2Zvcm1fc2tpcF9yb3RhdGlvbl9lbmFibGVkX2ZsYWcgICAgOiAlZAoAc2VxX3BhcmFtZXRlcl9zZXRfaWQgICAgOiAlZAoAc2xpY2VfY3JfcXBfb2Zmc2V0ICAgICA6ICVkCgBzbGljZV9jYl9xcF9vZmZzZXQgICAgIDogJWQKACAgZGVmX2Rpc3Bfd2luX3RvcF9vZmZzZXQgICAgIDogJWQKAGRpZmZfY3VfcXBfZGVsdGFfZGVwdGggICAgIDogJWQKAG91dHB1dF9mbGFnX3ByZXNlbnRfZmxhZyAgICAgOiAlZAoAdHJhbnNmb3JtX3NraXBfY29udGV4dF9lbmFibGVkX2ZsYWcgICAgIDogJWQKAGNhYmFjX2J5cGFzc19hbGlnbm1lbnRfZW5hYmxlZF9mbGFnICAgICA6ICVkCgBoaWdoX3ByZWNpc2lvbl9vZmZzZXRzX2VuYWJsZWRfZmxhZyAgICAgOiAlZAoAICAlc19wcm9maWxlX3NwYWNlICAgICA6ICVkCgAgIG1pbl9zcGF0aWFsX3NlZ21lbnRhdGlvbl9pZGMgICAgIDogJWQKAHBjbV9zYW1wbGVfYml0X2RlcHRoX2x1bWEgICAgIDogJWQKAEN0YlNpemVZICAgICA6ICVkCgBzcHNfbWF4X3N1Yl9sYXllcnMgICAgICA6ICVkCgBsb2cyX3BhcmFsbGVsX21lcmdlX2xldmVsICAgICAgOiAlZAoAICBsb2cyX21heF9tdl9sZW5ndGhfdmVydGljYWwgICAgICA6ICVkCgAgIHNwc19tYXhfZGVjX3BpY19idWZmZXJpbmcgICAgICA6ICVkCgBzaG9ydF90ZXJtX3JlZl9waWNfc2V0X3Nwc19mbGFnICAgICAgOiAlZAoAc3BzX3JhbmdlX2V4dGVuc2lvbl9mbGFnICAgICAgOiAlZAoAcHBzX3JhbmdlX2V4dGVuc2lvbl9mbGFnICAgICAgOiAlZAoAZXh0ZW5kZWRfcHJlY2lzaW9uX3Byb2Nlc3NpbmdfZmxhZyAgICAgIDogJWQKAHNpZ25fZGF0YV9oaWRpbmdfZmxhZyAgICAgIDogJWQKAGNocm9tYV9xcF9vZmZzZXRfbGlzdF9lbmFibGVkX2ZsYWcgICAgICA6ICVkCgBzcHNfdGVtcG9yYWxfbXZwX2VuYWJsZWRfZmxhZyAgICAgIDogJWQKAGZpcnN0X3NsaWNlX3NlZ21lbnRfaW5fcGljX2ZsYWcgICAgICA6ICVkCgBsb2cyX21heF90cmFuc2Zvcm1fc2tpcF9ibG9ja19zaXplICAgICAgOiAlZAoAbnVtX3RpbGVfcm93cyAgICAgICA6ICVkCgAgIHNwc19tYXhfbnVtX3Jlb3JkZXJfcGljcyAgICAgICA6ICVkCgAgIHZ1aV9udW1fdW5pdHNfaW5fdGljayAgICAgICA6ICVkCgAgIHRpbGVzX2ZpeGVkX3N0cnVjdHVyZV9mbGFnICAgICAgIDogJWQKACAgdmlkZW9fZnVsbF9yYW5nZV9mbGFnICAgICAgIDogJWQKAHNlcV9wYXJhbWV0ZXJfc2V0X2lkICAgICAgIDogJWQKAHBpY19wYXJhbWV0ZXJfc2V0X2lkICAgICAgIDogJWQKACAgbWF4X2JpdHNfcGVyX21pbl9jdV9kZW5vbSAgICAgICAgOiAlZAoAdnVpX3BhcmFtZXRlcnNfcHJlc2VudF9mbGFnICAgICAgICA6ICVkCgBjb2xsb2NhdGVkX2Zyb21fbDBfZmxhZyAgICAgICAgOiAlZAoAQ2hyb21hV2VpZ2h0X0wlZFslZF1bJWRdICAgICAgICA6ICVkCgBDaHJvbWFPZmZzZXRfTCVkWyVkXVslZF0gICAgICAgIDogJWQKAFBpY0hlaWdodEluQ3Ric1kgICAgICAgIDogJWQKAGx1bWFfbG9nMl93ZWlnaHRfZGVub20gICAgICAgICA6ICVkCgBkZXBlbmRlbnRfc2xpY2Vfc2VnbWVudF9mbGFnICAgICAgICAgOiAlZAoAbm9fb3V0cHV0X29mX3ByaW9yX3BpY3NfZmxhZyAgICAgICAgIDogJWQKACAgJXNfdGllcl9mbGFnICAgICAgICAgOiAlZAoAYml0c3RyZWFtX3Jlc3RyaWN0aW9uX2ZsYWcgICAgICAgICA6ICVkCgB3ZWlnaHRlZF9iaXByZWRfZmxhZyAgICAgICAgIDogJWQKAHNsaWNlX3FwX2RlbHRhICAgICAgICAgOiAlZAoAUGljV2lkdGhJbkN0YnNZICAgICAgICAgOiAlZAoAICBtYXhfYnl0ZXNfcGVyX3BpY19kZW5vbSAgICAgICAgICA6ICVkCgBDaHJvbWFMb2cyV2VpZ2h0RGVub20gICAgICAgICAgOiAlZAoAZGlmZl9jdV9jaHJvbWFfcXBfb2Zmc2V0X2RlcHRoICAgICAgICAgIDogJWQKAHZwc190ZW1wb3JhbF9pZF9uZXN0aW5nX2ZsYWcgICAgICAgICAgOiAlZAoATG9nMk1pbkN1UXBEZWx0YVNpemUgICAgICAgICAgOiAlZAoAdnVpX251bV90aWNrc19wb2NfZGlmZl9vbmUgICAgICAgICAgOiAlZAoAc2hvcnRfdGVybV9yZWZfcGljX3NldF9pZHggICAgICAgICAgIDogJWQKAHNwc19leHRlbnNpb25fNmJpdHMgICAgICAgICAgIDogJWQKAHBwc19leHRlbnNpb25fNmJpdHMgICAgICAgICAgIDogJWQKAHdlaWdodGVkX3ByZWRfZmxhZyAgICAgICAgICAgOiAlZAoAaW50cmFfc21vb3RoaW5nX2Rpc2FibGVkX2ZsYWcgICAgICAgICAgIDogJWQKAHRpbGVzX2VuYWJsZWRfZmxhZyAgICAgICAgICAgOiAlZAoAc2xpY2Vfc2FvX2Nocm9tYV9mbGFnICAgICAgICAgICA6ICVkCgBzbGljZV9waWNfcGFyYW1ldGVyX3NldF9pZCAgICAgICAgICAgOiAlZAoAICBjb2xvdXJfcHJpbWFyaWVzICAgICAgICAgICAgOiAlZAoAcHBzX2V4dGVuc2lvbl9mbGFnICAgICAgICAgICAgOiAlZAoAbG9nMl9zYW9fb2Zmc2V0X3NjYWxlX2Nocm9tYSAgICAgICAgICAgIDogJWQKAGx1bWFfb2Zmc2V0X2wlZFslZF0gICAgICAgICAgICA6ICVkCgBjb2xsb2NhdGVkX3JlZl9pZHggICAgICAgICAgICAgOiAlZAoAcGljX2NyX3FwX29mZnNldCAgICAgICAgICAgICA6ICVkCgBwaWNfY2JfcXBfb2Zmc2V0ICAgICAgICAgICAgIDogJWQKAGV4cGxpY2l0X3JkcGNtX2VuYWJsZWRfZmxhZyAgICAgICAgICAgICA6ICVkCgBpbXBsaWNpdF9yZHBjbV9lbmFibGVkX2ZsYWcgICAgICAgICAgICAgOiAlZAoAc2xpY2Vfc2FvX2x1bWFfZmxhZyAgICAgICAgICAgICA6ICVkCgBMdW1hV2VpZ2h0X0wlZFslZF0gICAgICAgICAgICAgOiAlZAoAICB2dWlfdGltZV9zY2FsZSAgICAgICAgICAgICAgOiAlZAoAc2xpY2VfcGljX29yZGVyX2NudF9sc2IgICAgICAgICAgICAgIDogJWQKAGxvZzJfc2FvX29mZnNldF9zY2FsZV9sdW1hICAgICAgICAgICAgICA6ICVkCgBTdWJIZWlnaHRDICAgICAgICAgICAgICA6ICVkCgAgIG1hdHJpeF9jb2VmZnMgICAgICAgICAgICAgICA6ICVkCgBjaHJvbWFfcXBfb2Zmc2V0X2xpc3RfbGVuICAgICAgICAgICAgICAgOiAlZAoAbXZkX2wxX3plcm9fZmxhZyAgICAgICAgICAgICAgIDogJWQKAFN1YldpZHRoQyAgICAgICAgICAgICAgIDogJWQKAHNsaWNlX3NlZ21lbnRfYWRkcmVzcyAgICAgICAgICAgICAgICA6ICVkCgBwaWNfaW5pdF9xcCAgICAgICAgICAgICAgICA6ICVkCgBjYWJhY19pbml0X2ZsYWcgICAgICAgICAgICAgICAgOiAlZAoAZmllbGRfc2VxX2ZsYWcgICAgICAgICAgICAgICAgOiAlZAoAdmlkZW9fcGFyYW1ldGVyX3NldF9pZCAgICAgICAgICAgICAgICA6ICVkCgBvZmZzZXRfbGVuICAgICAgICAgICAgICAgICA6ICVkCgB2cHNfbWF4X3N1Yl9sYXllcnMgICAgICAgICAgICAgICAgICAgIDogJWQKAGFtcF9lbmFibGVkX2ZsYWcgICAgICAgICAgICAgICAgICAgIDogJWQKAHBjbV9lbmFibGVkX2ZsYWcgICAgICAgICAgICAgICAgICAgIDogJWQKAGNyX3FwX29mZnNldF9saXN0WyVkXSAgICAgICAgICAgICAgICAgICAgOiAlZAoAY2JfcXBfb2Zmc2V0X2xpc3RbJWRdICAgICAgICAgICAgICAgICAgICA6ICVkCgBwaWNfb3V0cHV0X2ZsYWcgICAgICAgICAgICAgICAgICAgICAgOiAlZAoAY29sb3VyX3BsYW5lX2lkICAgICAgICAgICAgICAgICAgICAgIDogJWQKAG51bV9sb25nX3Rlcm1fcGljcyAgICAgICAgICAgICAgICAgICAgICAgOiAlZAoAdnBzX21heF9sYXllcnMgICAgICAgICAgICAgICAgICAgICAgICA6ICVkCgBudW1fbG9uZ190ZXJtX3NwcyAgICAgICAgICAgICAgICAgICAgICAgIDogJWQKAGJldGFfb2Zmc2V0OiAgJWQKAHRjX29mZnNldDogICAgJWQKAHNsaWNlX3R5cGUgICAgICAgICAgICAgICAgICAgICAgICAgICA6ICVjCgAgIFByb2ZpbGUvVGllci9MZXZlbCBbTGF5ZXIgJWRdCgBTUFMgZXJyb3I6IGJpdGRlcHRoIFkgbm90IGluIFs4OzE2XQoAU1BTIGVycm9yOiBiaXRkZXB0aCBDIG5vdCBpbiBbODsxNl0KAFNQUyBlcnJvcjogVEJfbWF4ID4gMzIgb3IgQ1RCCgBTUFMgZXJyb3I6IFRCID4gQ0IKAC0tLS0tLS0tLS0tLS0tLS0tIFNQUy1yYW5nZS1leHRlbnNpb24gLS0tLS0tLS0tLS0tLS0tLS0KAC0tLS0tLS0tLS0tLS0tLS0tIFZQUyAtLS0tLS0tLS0tLS0tLS0tLQoALS0tLS0tLS0tLS0tLS0tLS0gU1BTIC0tLS0tLS0tLS0tLS0tLS0tCgAtLS0tLS0tLS0tLS0tLS0tLSBQUFMgLS0tLS0tLS0tLS0tLS0tLS0KAC0tLS0tLS0tLS0tLS0tLS0tIFZVSSAtLS0tLS0tLS0tLS0tLS0tLQoALS0tLS0tLS0tLS0tLS0tLS0gU0xJQ0UgLS0tLS0tLS0tLS0tLS0tLS0KAC0tLS0tLS0tLS0gUFBTIHJhbmdlLWV4dGVuc2lvbiAtLS0tLS0tLS0tCgAqCgBjaHJvbWFfZm9ybWF0X2lkYyAgICAgICA6ICVkICglcykKACAgJXNfbGV2ZWxfaWRjICAgICAgICAgOiAlZCAoJTQuMmYpCgBsdF9yZWZfcGljX3BvY19sc2Jfc3BzWyVkXSA6ICVkICAgKHVzZWRfYnlfY3Vycl9waWNfbHRfc3BzX2ZsYWc9JWQpCgAAAKhbAABpcAAAnFsAAGlwAAAEXAAAhD4AADExZGUyNjVfZXJyb3IAAAD8QAAAfD4AAHBwaQBUWwAAfD4AAGlwaQAEXAAAtD4AADEyZGUyNjVfY2hyb21hAAAcXgAA0D4AAOBAAAAxMEltYWdlUGxhbmUAAAAA5F0AAOg+AAA1SW1hZ2UAAOBcAAAAPwAAAAAAAOA+AABQNUltYWdlAOBcAAAYPwAAAQAAAOA+AABQSzVJbWFnZQBwcAB2AHZwAAAAAJxbAADwPgAAnFsAAGlwcGkAaXBwAAAAAMQ+AADwPgAAnFsAAHBwcGkAAAAA4EAAAJxbAADgQAAAdEIAAGpwcABpcHAAaXBwAORdAAB8PwAAMTREZWNvZGluZ1Jlc3VsdABwAHZwAGlwcAB2cHBpAGlwcAB2cHBpAORdAACsPwAAN0RlY29kZXIAAAAA4FwAAMg/AAAAAAAApD8AAFA3RGVjb2RlcgAAAOBcAADkPwAAAQAAAKQ/AABQSzdEZWNvZGVyAHBwAHZwAAAAALg/AABwcAAAfD4AALg/AACcWwAAaXBwaQBBoIABC3R8PgAAuD8AAPxAAADMWwAAaXBwcGoAAAA8WwAAuD8AAHZwcAB8PgAAuD8AAGlwcABpcHAAdD8AALg/AABwcHAA8D4AALg/AABwcHAAaXBwADxbAAC4PwAAnFsAAHZwcGkAAAAAnFsAALg/AACcWwAAaXBwaQBBoIEBC5ELPFsAALg/AACwQAAAVFsAAARcAAC4QAAAMTFkZTI2NV9wYXJhbQB2cHBpaQBUWwAAuD8AALBAAABpcHBpAAAAAORdAADoQAAATjEwZW1zY3JpcHRlbjN2YWxFAADkXQAABEEAAE5TdDNfXzIxMmJhc2ljX3N0cmluZ0ljTlNfMTFjaGFyX3RyYWl0c0ljRUVOU185YWxsb2NhdG9ySWNFRUVFAADkXQAATEEAAE5TdDNfXzIxMmJhc2ljX3N0cmluZ0l3TlNfMTFjaGFyX3RyYWl0c0l3RUVOU185YWxsb2NhdG9ySXdFRUVFAADkXQAAlEEAAE5TdDNfXzIxMmJhc2ljX3N0cmluZ0lEc05TXzExY2hhcl90cmFpdHNJRHNFRU5TXzlhbGxvY2F0b3JJRHNFRUVFAAAA5F0AAOBBAABOU3QzX18yMTJiYXNpY19zdHJpbmdJRGlOU18xMWNoYXJfdHJhaXRzSURpRUVOU185YWxsb2NhdG9ySURpRUVFRQAAAORdAAAsQgAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJY0VFAADkXQAAVEIAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWFFRQAA5F0AAHxCAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0loRUUAAORdAACkQgAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJc0VFAADkXQAAzEIAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SXRFRQAA5F0AAPRCAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lpRUUAAORdAAAcQwAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJakVFAADkXQAAREMAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SWxFRQAA5F0AAGxDAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0ltRUUAAORdAACUQwAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJeEVFAADkXQAAvEMAAE4xMGVtc2NyaXB0ZW4xMW1lbW9yeV92aWV3SXlFRQAA5F0AAORDAABOMTBlbXNjcmlwdGVuMTFtZW1vcnlfdmlld0lmRUUAAORdAAAMRAAATjEwZW1zY3JpcHRlbjExbWVtb3J5X3ZpZXdJZEVFAABMAAAAVAAAAFQAAABQAAAAWAAAAFgAAADAQQAAyEEAAMhBAAAAAAAAaEQAAJ4AAACfAAAAoAAAAKEAAAAcXgAAdEQAAIhEAAAxNWRlY29kZXJfY29udGV4dAAAAIRcAACgRAAAAAAAAAEAAACwRAAAAgQAADEyYmFzZV9jb250ZXh0AADkXQAAuEQAADExZXJyb3JfcXVldWUAAAAAAAAA5EQAAKIAAACjAAAApAAAAKUAAACmAAAAHF4AAPBEAAB8WQAATlN0M19fMjIwX19zaGFyZWRfcHRyX2VtcGxhY2VJMTl2aWRlb19wYXJhbWV0ZXJfc2V0TlNfOWFsbG9jYXRvcklTMV9FRUVFAAAAAAAAAABYRQAApwAAAKgAAACpAAAApQAAAKoAAAAcXgAAZEUAAHxZAABOU3QzX18yMjBfX3NoYXJlZF9wdHJfZW1wbGFjZUkxN3NlcV9wYXJhbWV0ZXJfc2V0TlNfOWFsbG9jYXRvcklTMV9FRUVFAAAAAAAAyEUAAKsAAACsAAAArQAAAKUAAACuAAAAHF4AANRFAAB8WQAATlN0M19fMjIwX19zaGFyZWRfcHRyX2VtcGxhY2VJMTdwaWNfcGFyYW1ldGVyX3NldE5TXzlhbGxvY2F0b3JJUzFfRUVFRQAAlQAAAIYAAABuAAAAmgAAAHoAAACJAEHAjAELMYwAAADGAAAAqQAAAMYAAACLAAAAjQAAAJ0AAABrAAAAiwAAAH4AAABrAAAAiwAAAH4AQYCNAQuhAbgAAACaAAAAiwAAAJoAAACaAAAAmgAAAIsAAACaAAAAmgAAALgAAACaAAAAtwAAAD8AAACYAAAAmAAAAAAAAABvAAAAjQAAAJkAAABvAAAAXgAAAIoAAAC2AAAAmgAAAJUAAABrAAAApwAAAJoAAACVAAAAXAAAAKcAAACaAAAAmQAAAIoAAACKAAAAfAAAAIoAAABeAAAA4AAAAKcAAAB6AEGwjgEL1QFuAAAAbgAAAHwAAAB9AAAAjAAAAJkAAAB9AAAAfwAAAIwAAABtAAAAbwAAAI8AAAB/AAAAbwAAAE8AAABsAAAAewAAAD8AAAB9AAAAbgAAAF4AAABuAAAAXwAAAE8AAAB9AAAAbwAAAG4AAABOAAAAbgAAAG8AAABvAAAAXwAAAF4AAABsAAAAewAAAGwAAAB9AAAAbgAAAHwAAABuAAAAXwAAAF4AAAB9AAAAbwAAAG8AAABPAAAAfQAAAH4AAABvAAAAbwAAAE8AAABsAAAAewAAAF0AQZCQAQulBFsAAACrAAAAhgAAAI0AAAB5AAAAjAAAAD0AAACaAAAAeQAAAIwAAAA9AAAAmgAAAG8AAABvAAAAfQAAAG4AAABuAAAAXgAAAHwAAABsAAAAfAAAAGsAAAB9AAAAjQAAALMAAACZAAAAfQAAAGsAAAB9AAAAjQAAALMAAACZAAAAfQAAAGsAAAB9AAAAjQAAALMAAACZAAAAfQAAAIwAAACLAAAAtgAAALYAAACYAAAAiAAAAJgAAACIAAAAmQAAAIgAAACLAAAAbwAAAIgAAACLAAAAbwAAAJsAAACaAAAAiwAAAJkAAACLAAAAewAAAHsAAAA/AAAAmQAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKoAAACZAAAAewAAAHsAAABrAAAAeQAAAGsAAAB5AAAApwAAAJcAAAC3AAAAjAAAAJcAAAC3AAAAjAAAAKoAAACaAAAAiwAAAJkAAACLAAAAewAAAHsAAAA/AAAAfAAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKYAAAC3AAAAjAAAAIgAAACZAAAAmgAAAKoAAACZAAAAigAAAIoAAAB6AAAAeQAAAHoAAAB5AAAApwAAAJcAAAC3AAAAjAAAAJcAAAC3AAAAjABBwJQBCxWNAAAAbwAAAIwAAACMAAAAjAAAAIwAQeCUAQvxAowAAABcAAAAiQAAAIoAAACMAAAAmAAAAIoAAACLAAAAmQAAAEoAAACVAAAAXAAAAIsAAABrAAAAegAAAJgAAACMAAAAswAAAKYAAAC2AAAAjAAAAOMAAAB6AAAAxQAAAJoAAADEAAAAxAAAAKcAAACaAAAAmAAAAKcAAAC2AAAAtgAAAIYAAACVAAAAiAAAAJkAAAB5AAAAiAAAAIkAAACpAAAAwgAAAKYAAACnAAAAmgAAAKcAAACJAAAAtgAAAJoAAADEAAAApwAAAKcAAACaAAAAmAAAAKcAAAC2AAAAtgAAAIYAAACVAAAAiAAAAJkAAAB5AAAAiAAAAHoAAACpAAAA0AAAAKYAAACnAAAAmgAAAJgAAACnAAAAtgAAAIoAAACZAAAAiAAAAKcAAACYAAAAmAAAAGsAAACnAAAAWwAAAHoAAABrAAAApwAAAGsAAACnAAAAWwAAAGsAAABrAAAApwAAAMgAAAC5AAAAoABB4JcBC+ADgLDQ8ICnxeOAnrvYe5ayzXSOqcNvh6C5aYCYr2R6kKZfdImeWm6CllVoe45RY3WHTV5vgElZaXpFVWR0QlBfbj5MWmg7SFZjOEVRXjVBTVkzPklVMDtFUC44QkwrNT9IKTI7RScwOEElLTY+IyszOyEpMDggJy41HiUrMh0jKTAbISctGh8lKxgeIykXHCEnFhsgJRUaHiMUGB0hExcbHxIWGh4RFRkcEBQXGw8TFhkOEhUYDhEUFw0QExYMDxIVDA4RFAsOEBMLDQ8SCgwPEQoMDhAJCw0PCQsMDggKDA4ICQsNBwkLDAcJCgwHCAoLBggJCwYHCQoGBwgJAgICAgECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8gISIjJCUmJygpKissLS4vMDEyMzQ1Njc4OTo7PD0+Pj8GBQQEAwMDAwICAgICAgICAQEBAQEBAQEBAQEBAQEBAQAAAQICBAQFBgcICQkLCwwNDQ8PEBASEhMTFRUWFhcYGBkaGhsbHB0dHh4eHyAgISEhIiIjIyMkJCQlJSUmJj8AAAAAmE0AAK8AAACwAAAAsQAAALIAAAAcXgAApE0AANRTAAAyNnRocmVhZF90YXNrX2RlYmxvY2tfQ1RCUm93AEHgmwELJAYHCAkKCwwNDg8QERIUFhgaHB4gIiQmKCosLjAyNDY4Ojw+QABBopwBCyQBAQEBAQEBAQECAgICAwMDAwQEBAUFBgYHCAkKCw0OEBIUFhgAQdCcAQvWCEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAWlpYVVJOSUM9Ni4mHxYNBPzz6uHa0srDvbeyrquopqZaV1BGOSsZCffn1ce6sKmmpqmwusfV5/cJGSs5RlBXWlpSQy4W/OHKt6umqLLD2vMNJj1OWFpVSTYfBOrSva6mWUsyEu7Otaentc7uEjJLWVlLMhLuzrWnp7XO7hIyS1lYQx/zyq6mstL8JklaVT0W6sOrprfaBC5OWlI2DeG9qFc5CdWwprrnGUZaUCv3x6mpx/crUFpGGee6prDVCTlXVS7zvaa36iZSWDb8w6ay4R9OWj0Eyqiu2hZJWkMN0qtTJNytrdwkU1Mk3K2t3CRTUyTcra3cJFNTJNytrdwkU1IWyqbDDU5VH9KmvQRJWCbaqLf8Q1ou4auy8z1aNuquUAm6qec5WivVpscZV0b3sLD3RlcZx6bVK1o556m6CVBO/K63DVVD6qjDH1o22qbSLlomyqbhPVgWvavzSVIEskvup84yWRK1tRJZMs6n7ktL7qfOMlkStbUSWTLOp+5LSeGm6k5D2qbzUj3SqPxVNsqrBFguw64NWia9shZaH7dG1akJWhmwxzlQ56b3Vyu6uitX96bnUDnHsBlaCanVRkPKsiZV6qYEWg2o4VIut8M9SdKuH1jzpvxaFqvaTja9QMDAQEDAwEBAwMBAQMDAQEDAwEBAwMBAQMDAQEDAwEA9t9JSH6jzWvymFlXasjZDvcpOJqvqWgSmDVjhri5Jwzmw51r3qStGutVXCaYZUMfHUBmmCVfVukYrqfda57A5Nqv8WNLDUg2mJkOy6lrht0kfphZOvdpa8649LqgEVcoypxJLte5Zzs5Z7rVLEqcyMqcSS7XuWc7OWe61SxKnMi6mJjamHz2oFkOrDUmuBE6y/FK381W96ljD4VrK2lrSK6Y5GalGCbBQ97pX58da1dVax+dXuvdQsAlGqRk5pismqEn8vVrS4VWyDT2mNhauUurKWsPzTqsfLqZDBLdY2iStU9zcU60kJK1T3NxTrSQkrVPc3FOtJCStU9zcU60kH7JawwQ2qFLa6kmmQ/PSVasuDb1atxYmrljK/D2mTuEZulqwKwnHV6k599VQpkbn50amUNX3OalXxwkrsFq6GRbDVaZJ2vwuslquNvPhQ6hYvR8NylKmTtIEJrdaqz3qEs5Lp1m1Mu7uMrVZp0vOEhLOS6dZtTLu7jK1WadLzhIN2j2yWKZVtzbhBBbSQ65aplK9Lur8H8pJq1qoTsMm8wnnK8dGsFemWqlQujnVGff3GdU5ulCpWqZXsEbHK+cJBPMW4SbSNsNDt06uVahaplqmWKtSskm9Pcou2h/qDfyzAAAAtAAAAAAAAABwUgAArwAAALUAAAC2AAAAtwAAABxeAAB8UgAA1FMAADE1dGhyZWFkX3Rhc2tfc2FvAAAAZGMAAGZjAABwYwAAkGMAABBkAAAQZgBBsKUBCxZkYwAAEG4AACBuAABAbgAAwG4AAMBwAEHQpQELFmRjAADAeAAA0HgAAPB4AABweQAAcHsAQfilAQsOcIMAAJCDAAAQhAAAEIYAQZCmAQsOEI4AADCOAACwjgAAsJAAQaimAQsasJgAANCYAABQmQAAUJsAAJBSAACwUgAA0FIAQdGmAQvUAQEEBQIDBAUGBggIBwcIYwAAAAAaAAAACgAAAAEAAAAAAQICAgIDBQcICgwNDxESExQVFhcXGBgZGRobGxwcHR0eHwAAAAAArFMAAK8AAAC4AAAAuQAAALoAAAAcXgAAuFMAANRTAAAyNXRocmVhZF90YXNrX3NsaWNlX3NlZ21lbnQA5F0AANxTAAAxMXRocmVhZF90YXNrAAAAAAAAAARUAACvAAAAuwAAALwAAAC9AAAAHF4AABBUAADUUwAAMTl0aHJlYWRfdGFza19jdGJfcm93AEG4qAELiQQgAAAAGgAAABUAAAARAAAADQAAAAkAAAAFAAAAAgAAAAAAAAD+////+/////f////z////7////+v////m////4P///+b////r////7/////P////3////+/////7///8AAAAAAgAAAAUAAAAJAAAADQAAABEAAAAVAAAAGgAAACAAAAAAAAAAAPD//5r5//9y/P//iv3//x7+//96/v//xf7//wD////F/v//ev7//x7+//+K/f//cvz//5r5//8A8P//AAAAAAAAAAABAAAAAAAAAAIAAAABAAAAAgAAAAAAAAADAAAAAQAAAAMAAAACAAAAAwAAAAEAAAAAAAAAAgAAAAAAAAACAAAAAQAAAAMAAAAAAAAAAwAAAAEAAAADAAAAAgAAAAAAAABwVQAAvgAAAL8AAAAcXgAAfFUAAKBVAAAzME1vdGlvblZlY3RvckFjY2Vzc19kZTI2NV9pbWFnZQAAAADkXQAAqFUAADE4TW90aW9uVmVjdG9yQWNjZXNzAAAAAAAAAAADAAAAAwAAAAIAAAAAAAAAAwAAAAQAAAAEAAAAAQAAAAIAAAACAAAAAQAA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AAAAAAAAAEhcAADHAAAA4AAAAMkAAADKAAAAzwAAAOEAAADiAAAA4wAAAORdAAAcXQAAAAAAADxeAACbAAAA5AAAAOUAQeS8AQs55gAAAOYAAADnAAAA5wAAAOcAAADnAAAA5wAAAOcAAADmAAAA5gAAAOcAAADmAAAA5gAAAOYAAADmAEHAvQELHecAAADnAAAA5gAAAOYAAAAAAAAA5gAAAAAAAADnAEHxvgELArACAEGAvwELkQEQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBEQERAREhESEhESFRMUFRQTFRgWFhgYFhYYGRkbHhsZGR0fIyMfHSQpLCkkLzY2L0FGQVhYcxAQEBAQEBAQEBARERERERISEhISEhQUFBQUFBQYGBgYGBgYGBkZGRkZGRkcHBwcHBwhISEhISkpKSk2NjZHR1sFAEGcwAELAcAAQbTAAQsKwQAAAMIAAADgpABBzMABCwECAEHcwAELCP//////////AEGgwQELAQUAQazBAQsBwwBBxMEBCw7BAAAAxAAAAOikAAAABABB3MEBCwEBAEHswQELBf////8KAEGwwgELAcYAQdDCAQuiAggSAACwnQIAAAAAANCdAgD//////////8jIV1UAAAAAAAAAAGxhAABsYQAAdGEAAHRhAAB8YQAAfGEAAIRhAACEYQAAjGEAAIxhAACUYQAAlGEAAJxhAACcYQAApGEAAKRhAACsYQAArGEAALRhAAC0YQAAvGEAALxhAADEYQAAxGEAAMxhAADMYQAA1GEAANRhAADcYQAA3GEAAORhAADkYQAA7GEAAOxhAAD0YQAA9GEAAPxhAAD8YQAABGIAAARiAAAMYgAADGIAABRiAAAUYgAAHGIAABxiAAAkYgAAJGIAACxiAAAsYgAANGIAADRiAAA8YgAAPGIAAERiAABEYgAATGIAAExiAABUYgAAVGIAAFxiAABcYgAAZGIAAGRiAEH0xQELBlASAABQEgBBhMYBCwawnQIAUBIAQZzGAQsZyMhXVQAQAAAAEAAA//////////8AAAAAAQBB6NECCwO4nQIAQbS7CgsBEwBBxLsKCwETAEHUuwoLAgkSAEHc3woLASg=";
function vj(n, k) {
  return String.fromCharCode(n[k], n[k + 1], n[k + 2], n[k + 3]);
}
function gA(n, k, r, _) {
  let o = [],
    s = r;
  for (; s + 8 <= _; ) {
    let E = k.getUint32(s),
      d = vj(n, s + 4),
      f = 8;
    if (E === 1) {
      if (s + 16 > _) break;
      (E = Number(k.getBigUint64(s + 8))), (f = 16);
    } else E === 0 && (E = _ - s);
    if (E < f || s + E > _) break;
    o.push({ type: d, start: s, dataStart: s + f, end: s + E, size: E }),
      (s += E);
  }
  return o;
}
function C(n, k) {
  for (let r of n) if (r.type === k) return r;
  return null;
}
function lj(n, k, r, _, o, s = 0) {
  if (s > 6) return null;
  for (let E of gA(n, k, r, _)) {
    if (E.type === o) return E;
    if (["wave", "sinf", "schi", "encv", "enca"].includes(E.type)) {
      let d = lj(n, k, E.dataStart, E.end, o, s + 1);
      if (d) return d;
    }
  }
  return null;
}
function er(n, k) {
  let r = k.dataStart;
  if (k.end - r < 23) throw new Error("hvcC too short");
  let o = n.subarray(r, k.end),
    s = (o[21] & 3) + 1,
    E = o[22],
    d = 23,
    f = [];
  for (let v = 0; v < E && d + 3 <= o.length; v++) {
    let B = o[d] & 63,
      L = (o[d + 1] << 8) | o[d + 2];
    d += 3;
    for (let F = 0; F < L && d + 2 <= o.length; F++) {
      let J = (o[d] << 8) | o[d + 1];
      if (((d += 2), d + J > o.length)) break;
      f.push({ type: B, data: o.slice(d, d + J) }), (d += J);
    }
  }
  return { nalLengthSize: s, parameterSets: f };
}
function kr(n, k) {
  let r = n.subarray(k.dataStart, k.end);
  if (r.length < 7) throw new Error("avcC too short");
  let _ = (r[4] & 3) + 1,
    o = r[5] & 31,
    s = 6,
    E = [];
  for (let d = 0; d < o && s + 2 <= r.length; d++) {
    let f = (r[s] << 8) | r[s + 1];
    (s += 2), E.push({ type: 7, data: r.slice(s, s + f) }), (s += f);
  }
  if (s < r.length) {
    let d = r[s++];
    for (let f = 0; f < d && s + 2 <= r.length; f++) {
      let v = (r[s] << 8) | r[s + 1];
      (s += 2), E.push({ type: 8, data: r.slice(s, s + v) }), (s += v);
    }
  }
  return { nalLengthSize: _, parameterSets: E };
}
function lr(n, k, r) {
  let _ = k.getUint32(r.dataStart + 4),
    o = r.dataStart + 8,
    s = [];
  for (let E = 0; E < _ && o + 8 <= r.end; E++) {
    let d = k.getUint32(o),
      f = k.getUint32(o + 4);
    o += 8;
    for (let v = 0; v < d && s.length < 2e6; v++) s.push(f);
  }
  return s;
}
function nr(n, k, r) {
  let _ = n[r.dataStart],
    o = k.getUint32(r.dataStart + 4),
    s = r.dataStart + 8,
    E = [];
  for (let d = 0; d < o && s + 8 <= r.end; d++) {
    let f = k.getUint32(s),
      v = _ === 1 ? k.getInt32(s + 4) : k.getUint32(s + 4);
    s += 8;
    for (let B = 0; B < f && E.length < 2e6; B++) E.push(v);
  }
  return E;
}
function sr(n, k, r) {
  let _ = k.getUint32(r.dataStart + 4),
    o = new Set(),
    s = r.dataStart + 8;
  for (let E = 0; E < _ && s + 4 <= r.end; E++)
    o.add(k.getUint32(s) - 1), (s += 4);
  return o;
}
function ar(n, k, r) {
  let _ = k.getUint32(r.dataStart + 4),
    o = k.getUint32(r.dataStart + 8),
    s = new Array(o);
  if (_ !== 0) s.fill(_);
  else {
    let E = r.dataStart + 12;
    for (let d = 0; d < o && E + 4 <= r.end; d++, E += 4) s[d] = k.getUint32(E);
  }
  return s;
}
function ir(n, k, r) {
  let _ = k.getUint32(r.dataStart + 4),
    o = new Array(_),
    s = r.dataStart + 8;
  if (r.type === "co64")
    for (let E = 0; E < _ && s + 8 <= r.end; E++, s += 8)
      o[E] = Number(k.getBigUint64(s));
  else
    for (let E = 0; E < _ && s + 4 <= r.end; E++, s += 4) o[E] = k.getUint32(s);
  return o;
}
function ur(n, k, r) {
  let _ = k.getUint32(r.dataStart + 4),
    o = [],
    s = r.dataStart + 8;
  for (let E = 0; E < _ && s + 12 <= r.end; E++, s += 12)
    o.push({
      firstChunk: k.getUint32(s),
      samplesPerChunk: k.getUint32(s + 4),
      descIndex: k.getUint32(s + 8),
    });
  return o;
}
function or(n, k, r, _) {
  let o = [],
    s = 0,
    E = 0;
  for (let d = 0; d < k.length && s < n.length; d++) {
    let f = d + 1;
    for (; E + 1 < r.length && r[E + 1].firstChunk <= f; ) E++;
    let v = r.length ? r[E].samplesPerChunk : 0,
      B = k[d];
    for (let L = 0; L < v && s < n.length; L++, s++) {
      let F = n[s];
      if (B < 0 || B + F > _) throw new Error("sample out of range");
      o.push({ offset: B, size: F }), (B += F);
    }
  }
  if (s < n.length)
    throw new Error(\`sample table incomplete: \${s}/\${n.length}\`);
  return o;
}
function Er(n, k, r) {
  if (k + 2 > r) return null;
  let _ = n[k++],
    o = 0,
    s = 0;
  for (; k < r && s < 4; ) {
    let E = n[k++];
    if (((o = (o << 7) | (E & 127)), s++, !(E & 128))) break;
  }
  return { tag: _, len: o, start: k, end: Math.min(r, k + o) };
}
function nt(n, k, r, _ = 0) {
  if (_ > 5) return null;
  let o = k;
  for (; o + 2 <= r; ) {
    let s = Er(n, o, r);
    if (!s || s.end <= o) break;
    if (s.tag === 5) return n.slice(s.start, s.end);
    let E = null;
    if (s.tag === 3) {
      let d = s.start + 2;
      if (d >= s.end) return null;
      let f = n[d++];
      if ((f & 128 && (d += 2), f & 64)) {
        if (d >= s.end) return null;
        d += 1 + n[d];
      }
      f & 32 && (d += 2), (E = d);
    } else s.tag === 4 ? (E = s.start + 13) : (E = s.start);
    if (E != null && E < s.end) {
      let d = nt(n, E, s.end, _ + 1);
      if (d) return d;
    }
    o = s.end;
  }
  return null;
}
var lt = [
  96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3,
  7350,
];
function _r(n, k, r, _, o) {
  let s = 2,
    E = lt.indexOf(_);
  E < 0 && (E = 4);
  let d = o || 2;
  if (r && r.length >= 2) {
    let F = (r[0] >> 3) & 31,
      J = ((r[0] & 7) << 1) | (r[1] >> 7),
      h = (r[1] >> 3) & 15;
    F > 0 && (s = F), J >= 0 && J < lt.length && (E = J), h > 0 && (d = h);
  }
  let f = s === 2 || s === 5 || s === 29 ? 1 : Math.max(0, s - 1),
    v = 0;
  for (let F of k) {
    if (F.size + 7 > 8191) throw new Error("AAC frame too large for ADTS");
    v += F.size + 7;
  }
  let B = new Uint8Array(v),
    L = 0;
  for (let F of k) {
    let J = F.size + 7;
    (B[L++] = 255),
      (B[L++] = 241),
      (B[L++] = ((f & 3) << 6) | ((E & 15) << 2) | ((d >> 2) & 1)),
      (B[L++] = ((d & 3) << 6) | ((J >> 11) & 3)),
      (B[L++] = (J >> 3) & 255),
      (B[L++] = ((J & 7) << 5) | 31),
      (B[L++] = 252),
      B.set(n.subarray(F.offset, F.offset + F.size), L),
      (L += F.size);
  }
  return B;
}
function cr(n, k, r, _) {
  let o = gA(n, k, r.dataStart, r.end),
    s = C(o, "tkhd"),
    E = C(o, "mdia");
  if (!E) return null;
  let d = gA(n, k, E.dataStart, E.end),
    f = C(d, "mdhd"),
    v = C(d, "hdlr"),
    B = C(d, "minf");
  if (!f || !v || !B) return null;
  let L = vj(n, v.dataStart + 8),
    F = n[f.dataStart],
    J = F === 1 ? k.getUint32(f.dataStart + 20) : k.getUint32(f.dataStart + 12),
    h =
      F === 1
        ? Number(k.getBigUint64(f.dataStart + 24))
        : k.getUint32(f.dataStart + 16),
    aA = gA(n, k, B.dataStart, B.end),
    tA = C(aA, "stbl");
  if (!tA) return null;
  let K = gA(n, k, tA.dataStart, tA.end),
    kA = C(K, "stsd"),
    BA = C(K, "stts"),
    Y = C(K, "stsc"),
    S = C(K, "stsz"),
    rA = C(K, "stco") || C(K, "co64");
  if (!kA || !BA || !Y || !S || !rA) return null;
  let AA = C(K, "stss"),
    eA = C(K, "ctts"),
    I = ar(n, k, S),
    pA = ir(n, k, rA),
    lA = or(I, pA, ur(n, k, Y), n.length),
    $ = lr(n, k, BA),
    W = eA ? nr(n, k, eA) : null,
    nA = AA ? sr(n, k, AA) : null,
    dA = 0;
  for (let R = 0; R < lA.length; R++) {
    let jA = $[R] != null ? $[R] : $.length ? $[$.length - 1] : 0,
      sA = lA[R];
    (sA.durationTicks = jA),
      (sA.dts = dA / J),
      (sA.pts = (dA + ((W && W[R]) || 0)) / J),
      (sA.duration = jA / J),
      (sA.keyframe = nA ? nA.has(R) : !0),
      (dA += jA);
  }
  let iA = 1 / 0;
  for (let R of lA) R.pts < iA && (iA = R.pts);
  if (iA > 0 && iA < 5) for (let R of lA) R.pts = Math.max(0, R.pts - iA);
  let OA = k.getUint32(kA.dataStart + 4),
    w = kA.dataStart + 8,
    FA = "",
    GA = 0,
    hA = 0,
    IA = 0,
    $A = 0,
    WA = null,
    wA = 4,
    RA = [];
  for (let R = 0; R < OA && w + 8 <= kA.end; R++) {
    let jA = k.getUint32(w),
      sA = vj(n, w + 4);
    if (jA < 8 || w + jA > kA.end) break;
    if (((FA = sA), L === "vide")) {
      (GA = k.getUint16(w + 32)), (hA = k.getUint16(w + 34));
      let uA = lj(n, k, w + 86, w + jA, "hvcC");
      if (uA) {
        let NA = er(n, uA);
        (wA = NA.nalLengthSize), (RA = NA.parameterSets);
      } else {
        let NA = lj(n, k, w + 86, w + jA, "avcC");
        if (NA) {
          let SA = kr(n, NA);
          (wA = SA.nalLengthSize), (RA = SA.parameterSets);
        }
      }
    } else if (L === "soun") {
      (IA = k.getUint16(w + 24)), ($A = k.getUint32(w + 32) >>> 16);
      let uA = lj(n, k, w + 36, w + jA, "esds");
      uA && (WA = nt(n, uA.dataStart + 4, uA.end));
    }
    break;
  }
  return {
    handler: L,
    codec: FA,
    timescale: J,
    duration: h / J,
    width: GA,
    height: hA,
    channels: IA,
    sampleRate: $A,
    asc: WA,
    samples: lA,
    nalLengthSize: wA,
    parameterSets: RA,
  };
}
function st(n) {
  let k = n instanceof Uint8Array ? n : new Uint8Array(n),
    r = new DataView(k.buffer, k.byteOffset, k.byteLength),
    _ = gA(k, r, 0, k.length),
    o = C(_, "moov");
  if (!o) throw new Error("MP4 \\u7F3A\\u5C11 moov");
  let s = gA(k, r, o.dataStart, o.end),
    E = C(s, "mvhd"),
    d = 1e3,
    f = 0;
  if (E) {
    let J = k[E.dataStart];
    (d =
      J === 1 ? r.getUint32(E.dataStart + 20) : r.getUint32(E.dataStart + 12)),
      (f =
        J === 1
          ? Number(r.getBigUint64(E.dataStart + 24))
          : r.getUint32(E.dataStart + 16));
  }
  let v = null,
    B = null;
  for (let J of s) {
    if (J.type !== "trak") continue;
    let h = cr(k, r, J, d);
    h &&
      (h.handler === "vide" && !v
        ? (v = h)
        : h.handler === "soun" && !B && (B = h));
  }
  if (!v) throw new Error("MP4 \\u4E2D\\u6CA1\\u6709\\u89C6\\u9891\\u8F68");
  if (!v.parameterSets.length)
    throw new Error(
      "\\u89C6\\u9891\\u8F68\\u7F3A\\u5C11 HEVC \\u53C2\\u6570\\u96C6(hvcC)",
    );
  v.samples.forEach((J, h) => {
    J.index = h;
  });
  let L = [];
  v.samples.forEach((J, h) => {
    J.keyframe && L.push(h);
  }),
    (!L.length || L[0] !== 0) && L.unshift(0),
    (v.keyframes = L),
    (v.duration = Math.max(
      v.duration || 0,
      v.samples.length
        ? v.samples[v.samples.length - 1].pts +
            v.samples[v.samples.length - 1].duration
        : 0,
    ));
  let F = null;
  return (
    B &&
      B.samples.length &&
      ((F = _r(k, B.samples, B.asc, B.sampleRate, B.channels)),
      (B.adtsLength = F.length)),
    { movieTimescale: d, movieDuration: f, video: v, audio: B, audioAdts: F }
  );
}
function Bj(n, k) {
  return String.fromCharCode(n[k], n[k + 1], n[k + 2], n[k + 3]);
}
function PA(n, k, r, _) {
  let o = [],
    s = r;
  for (; s + 8 <= _; ) {
    let E = k.getUint32(s),
      d = Bj(n, s + 4),
      f = 8;
    if (E === 1) {
      if (s + 16 > _) break;
      (E = Number(k.getBigUint64(s + 8))), (f = 16);
    } else E === 0 && (E = _ - s);
    if (E < f || s + E > _) break;
    o.push({ type: d, start: s, dataStart: s + f, end: s + E, size: E }),
      (s += E);
  }
  return o;
}
function bA(n, k) {
  for (let r of n) if (r.type === k) return r;
  return null;
}
function x(n) {
  let k = 0;
  for (let o of n) k += o.length;
  let r = new Uint8Array(k),
    _ = 0;
  for (let o of n) r.set(o, _), (_ += o.length);
  return r;
}
function p(n) {
  return new Uint8Array([
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ]);
}
function D(n) {
  return new Uint8Array([(n >>> 8) & 255, n & 255]);
}
function fA(n) {
  let k = new Uint8Array(n.length);
  for (let r = 0; r < n.length; r++) k[r] = n.charCodeAt(r) & 255;
  return k;
}
function _A(n, ...k) {
  let r = x(k.map((o) => (o instanceof Uint8Array ? o : new Uint8Array(o)))),
    _ = x([p(8 + r.length), fA(n)]);
  return x([_, r]);
}
function Q(n, k, r, ..._) {
  let o = new Uint8Array([k & 255, (r >>> 16) & 255, (r >>> 8) & 255, r & 255]);
  return _A(n, o, ..._);
}
var dr = x([65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].map(p));
function at(n, k, r) {
  let _ = [p(0), p(0), p(n), p(0), p(k)];
  return (
    r
      ? _.push(p(0), p(0), D(0), D(0), D(256), D(0))
      : _.push(p(65536), D(256), D(0), p(0), p(0)),
    _.push(dr),
    r ? _.push(p(0), p(0)) : _.push(new Uint8Array(24), p(2)),
    x(_)
  );
}
function Gr(n, k) {
  let r = PA(n, k, 0, n.length),
    _ = bA(r, "moov");
  if (!_) return null;
  for (let o of PA(n, k, _.dataStart, _.end)) {
    if (o.type !== "trak") continue;
    let s = bA(PA(n, k, o.dataStart, o.end), "mdia");
    if (!s) continue;
    let E = PA(n, k, s.dataStart, s.end),
      d = bA(E, "hdlr");
    if (!d || Bj(n, d.dataStart + 8) !== "soun") continue;
    let f = bA(E, "minf");
    if (!f) continue;
    let v = bA(PA(n, k, f.dataStart, f.end), "stbl");
    if (!v) continue;
    let B = bA(PA(n, k, v.dataStart, v.end), "stsd");
    if (!B || !k.getUint32(B.dataStart + 4)) continue;
    let F = B.dataStart + 8,
      J = k.getUint32(F);
    if (J < 36 || F + J > B.end) continue;
    let h = n.subarray(F, F + J);
    if (Bj(n, F + 4) === "mp4a") return h;
  }
  return null;
}
function qr(n) {
  let k = (E, d) => {
      let f = d.length;
      return x([new Uint8Array([E, 128, 128, 128, f & 127]), d]);
    },
    r = k(5, n),
    _ = k(4, x([new Uint8Array([64, 21, 0, 0, 0]), p(0), p(0), r])),
    o = k(6, new Uint8Array([2])),
    s = k(3, x([D(0), new Uint8Array([0]), _, o]));
  return Q("esds", 0, 0, s);
}
function fr(n, k, r) {
  let _ = x([
      fA("mp4a"),
      new Uint8Array(6),
      D(1),
      new Uint8Array(8),
      D(k),
      D(16),
      D(0),
      D(0),
      p((Math.round(n) & 65535) << 16),
    ]),
    o = x([_, qr(r)]);
  return x([p(8 + o.length), o]);
}
function mr(n) {
  let k = [];
  for (let r of n) {
    let _ = k[k.length - 1];
    _ && _[1] === r ? _[0]++ : k.push([1, r]);
  }
  return k;
}
function it(n, k) {
  let r = k && k.audio;
  if (!r || !r.samples || !r.samples.length) return null;
  let _ = new DataView(n.buffer, n.byteOffset, n.byteLength),
    o = r.samples,
    s = o.length,
    E = r.timescale || r.sampleRate || 44100,
    d = 0,
    f = [];
  for (let $ of o) {
    let W =
      $.durationTicks != null
        ? $.durationTicks
        : Math.round(($.duration || 0) * E);
    f.push(W), (d += W);
  }
  let v = d / E,
    B = Math.round(v * 1e3),
    L = [],
    F = [];
  for (let $ of o) {
    let W = $.offset,
      nA = $.offset + $.size;
    if (W < 0 || nA > n.length || $.size <= 0) return null;
    L.push(n.subarray(W, nA)), F.push($.size);
  }
  let J = x(L),
    h = Gr(n, _);
  if (!h) {
    if (!r.asc) return null;
    h = fr(r.sampleRate || 44100, r.channels || 2, r.asc);
  }
  let aA = Q("stsd", 0, 0, p(1), h),
    tA = mr(f),
    K = Q("stts", 0, 0, p(tA.length), ...tA.map(($) => x([p($[0]), p($[1])]))),
    kA = Q("stsc", 0, 0, p(1), p(1), p(s), p(1)),
    BA = Q("stsz", 0, 0, p(0), p(s), ...F.map(p)),
    Y = ($) => Q("stco", 0, 0, p(1), p($)),
    S = ($) => _A("stbl", aA, K, kA, BA, Y($)),
    rA = ($) => {
      let W = Q("smhd", 0, 0, D(0), D(0)),
        nA = Q("url ", 0, 1),
        dA = Q("dref", 0, 0, p(1), nA),
        iA = _A("dinf", dA),
        OA = _A("minf", W, iA, S($)),
        w = Q("mdhd", 0, 0, p(0), p(0), p(E), p(d), D(21956), D(0)),
        FA = Q(
          "hdlr",
          0,
          0,
          p(0),
          fA("soun"),
          new Uint8Array(12),
          fA("SoundHandler\\0"),
        ),
        GA = _A("mdia", w, FA, OA),
        hA = Q("tkhd", 0, 7, at(1, B, !0)),
        IA = _A("trak", hA, GA),
        $A = Q("mvhd", 0, 0, at(0, B, !1));
      return _A("moov", $A, IA);
    },
    AA = _A("ftyp", fA("M4A "), p(0), fA("M4A "), fA("mp42"), fA("isom")),
    eA = rA(0).length,
    I = AA.length + eA + 8,
    pA = rA(I);
  if (pA.length !== eA) throw new Error("m4a moov size mismatch");
  let lA = _A("mdat", J);
  return x([AA, pA, lA]);
}
var mA = null,
  pj = null,
  M = null,
  YA = null,
  U = null,
  cA = null,
  vA = -1,
  LA = 0,
  Jj = 0,
  nj = 0,
  Fj = !1;
function vr(n) {
  let k = atob(n),
    r = new Uint8Array(k.length);
  for (let _ = 0; _ < k.length; _++) r[_] = k.charCodeAt(_);
  return r;
}
async function Br() {
  return (
    mA ||
    (pj ||
      (pj = (async () => {
        let n = vr(kt);
        return (mA = await et({ wasmBinary: n })), mA;
      })()),
    pj)
  );
}
function Nj(n) {
  let { width: k, height: r, bytes: _, stride: o } = n,
    s = k * r;
  if (o > k && _.buffer && _.byteOffset + o * r <= _.buffer.byteLength) {
    let E = new Uint8Array(_.buffer, _.byteOffset, o * r),
      d = new Uint8Array(s);
    for (let f = 0; f < r; f++) d.set(E.subarray(f * o, f * o + k), f * k);
    return d;
  }
  return _.slice(0, s);
}
function ot(n, k) {
  let r = n.getWidth(0),
    _ = n.getHeight(0);
  if (n.chromaFormat !== 1) return;
  let s = n.getImagePlane(0),
    E = n.getImagePlane(1),
    d = n.getImagePlane(2),
    f = Nj(s),
    v = Nj(E),
    B = Nj(d),
    L = {
      type: "frame",
      gen: vA,
      pts: k,
      width: r,
      height: _,
      chromaW: E.width,
      chromaH: E.height,
      fullRange: !!n.isFullRange,
      matrix: n.matrixCoefficients || 0,
      y: f.buffer,
      u: v.buffer,
      v: B.buffer,
    };
  self.postMessage(L, [f.buffer, v.buffer, B.buffer]);
}
function pr(n) {
  let k = BigInt(Math.round(n.pts * 1e6));
  if (n.keyframe)
    for (let s of U.parameterSets) M.pushNal(s.data, k), M.pushEndOfNal();
  let r = n.offset,
    _ = r + n.size,
    o = U.nalLengthSize;
  for (; r + o <= _; ) {
    let s = 0;
    for (let E = 0; E < o; E++) s = s * 256 + YA[r + E];
    if (((r += o), s <= 0 || r + s > _)) break;
    M.pushNal(YA.subarray(r, r + s), k), M.pushEndOfNal(), (r += s);
  }
  M.pushEndOfFrame();
}
function Fr() {
  let n = !0;
  for (; n; ) {
    let k = M.decode();
    if (((n = k.more), !mA.isOk(k.error))) {
      if (k.error === mA.Error.ERROR_WAITING_FOR_INPUT_DATA) break;
      if ((nj++, nj > 40)) {
        self.postMessage({
          type: "error",
          gen: vA,
          message:
            "\\u89C6\\u9891\\u89E3\\u7801\\u9519\\u8BEF: " + mA.getErrorText(k.error),
        });
        break;
      }
      break;
    }
    let r;
    for (; (r = M.getNextPicture()); ) {
      let _ = Number(r.pts) / 1e6;
      _ + 0.001 >= Jj && ot(r, _), r.delete();
    }
  }
}
function Nr(n) {
  let k = U.keyframes,
    r = k[0] || 0;
  for (let _ of k) {
    let o = U.samples[_];
    if (o && o.pts <= n + 0.02) r = _;
    else break;
  }
  return r;
}
function ut(n) {
  if (!(!M || !U || Fj)) {
    Fj = !0;
    try {
      let k = U.samples,
        r = 0;
      for (; LA < k.length; ) {
        let o = k[LA];
        if ((pr(o), LA++, r++, Fr(), o.dts >= n || r > 600)) break;
      }
      let _ = LA >= k.length;
      if (_)
        try {
          M.flushData();
          let o;
          for (; (o = M.getNextPicture()); ) {
            let s = Number(o.pts) / 1e6;
            s + 0.001 >= Jj && ot(o, s), o.delete();
          }
        } catch {}
      self.postMessage({
        type: "chunkDone",
        gen: vA,
        nextSample: LA,
        eof: _,
        errors: nj,
      });
    } catch (k) {
      self.postMessage({
        type: "error",
        gen: vA,
        message: String((k && k.message) || k),
      });
    } finally {
      Fj = !1;
    }
  }
}
self.onmessage = async (n) => {
  let k = n.data || {};
  try {
    if (k.type === "init") {
      await Br(),
        (YA = new Uint8Array(k.buffer)),
        (cA = st(YA)),
        (U = cA.video),
        (vA = k.gen),
        (LA = 0);
      let r = null;
      try {
        r = it(YA, cA);
      } catch {
        r = null;
      }
      let _ = r
        ? r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength)
        : null;
      self.postMessage(
        {
          type: "meta",
          gen: k.gen,
          codec: U.codec,
          width: U.width,
          height: U.height,
          duration: U.duration,
          sampleCount: U.samples.length,
          hasAudio: !!_,
          audioM4a: _,
          audioSampleRate: cA.audio ? cA.audio.sampleRate : 0,
          audioChannels: cA.audio ? cA.audio.channels : 0,
          audioDuration: cA.audio ? cA.audio.duration : 0,
        },
        _ ? [_] : [],
      );
    } else if (k.type === "start") {
      if (!U) return;
      if (((vA = k.gen), M))
        try {
          M.delete();
        } catch {}
      (M = new mA.Decoder()),
        (nj = 0),
        (LA = Nr(k.from)),
        (Jj = Math.max(0, k.from - 0.06)),
        ut(k.until);
    } else if (k.type === "extend") {
      if (!U || k.gen !== vA || !M) return;
      ut(k.until);
    } else if (k.type === "stop") {
      if (M) {
        try {
          M.delete();
        } catch {}
        M = null;
      }
      vA = -1;
    }
  } catch (r) {
    self.postMessage({
      type: "error",
      gen: k.gen,
      message: String((r && r.message) || r),
    });
  }
};
`;

  // ===================== 常量与设备参数 =====================
  const API_BASE = 'https://api5-normal-sinfonlinea.fqnovel.com';
  const QUALITY_OPTIONS = [
    { value: '360p', label: '360P 流畅' },
    { value: '480p', label: '480P 标清' },
    { value: '540p', label: '540P 高清' },
    { value: '720p', label: '720P 超清' },
    { value: '1080p', label: '1080P 高清' },
  ];
  const QUALITY_RANK = { '360p': 0, '480p': 1, '540p': 2, '720p': 3, '1080p': 4 };
  const LOOKAHEAD = 1.4;
  const MANJU_SPADE_CONST = new Uint8Array([77, 212, 194, 230, 184, 49, 98, 9, 14, 82, 179, 199, 166, 115, 59, 164, 28, 178, 70, 43, 130, 154, 181, 138, 25, 107, 57, 219, 87, 23, 117, 36, 244, 155, 175, 127, 8, 232, 214, 141, 38, 167, 46, 55, 193, 169, 90, 47, 31, 5, 165, 24, 146, 174, 242, 148, 151, 50, 182, 42, 56, 170, 221, 88]);

  const deviceId = '4465539348203307';
  const installId = '4465539348207403';
  const cdid = '4e27a50b-3fb6-4d8c-9a20-f7e2c6d9e5b1';
  const openudid = 'a1b2c3d4e5f60718';
  const prof = { channel: 'xiaomi_1967_64', model: '23127PN0CC', brand: 'Xiaomi', osVersion: '14', osApi: '34', resolution: '1200*2670', dpi: '460', versionCode: '74532', romVersion: 'miui_V140_V14.0.27.0.TMRCNXM' };
  const requestPairs = [['iid', installId], ['device_id', deviceId], ['ac', 'wifi'], ['channel', prof.channel], ['aid', '1967'], ['app_name', 'novelapp'], ['cdid', cdid], ['version_code', '74532'], ['version_name', '7.4.5.32'], ['device_platform', 'android'], ['os', 'android'], ['ssmix', 'a'], ['device_type', prof.model], ['device_brand', prof.brand], ['language', 'zh'], ['os_api', prof.osApi], ['os_version', prof.osVersion], ['manifest_version_code', '74532'], ['resolution', prof.resolution], ['dpi', prof.dpi], ['update_version_code', '74532'], ['host_abi', 'arm64-v8a'], ['dragon_device_type', 'phone'], ['pv_player', '74532'], ['compliance_status', '0'], ['need_personal_recommend', '1'], ['player_so_load', '1'], ['is_android_pad_screen', '0'], ['openudid', openudid], ['rom_version', prof.romVersion], ['klink_egdi', ''], ['is_64_runtime', 'false'], ['is_64_device', 'true'], ['is_x86_device', 'false']];

  function getCrypto() {
    try { if (typeof crypto !== 'undefined' && crypto.subtle) return crypto; } catch (e) {}
    try { if (typeof unsafeWindow !== 'undefined' && unsafeWindow.crypto) return unsafeWindow.crypto; } catch (e) {}
    return window.crypto;
  }

  // ===================== GM 网络请求 =====================
  function gmReq(opt) {
    return new Promise((resolve, reject) => {
      const fn = (typeof GM_xmlhttpRequest === 'function') ? GM_xmlhttpRequest : (typeof GM !== 'undefined' && GM.xmlHttpRequest ? GM.xmlHttpRequest.bind(GM) : null);
      if (!fn) { reject(new Error('GM_xmlhttpRequest 不可用，请确认已启用油猴脚本权限')); return; }
      try {
        fn({
          method: opt.method || 'GET',
          url: opt.url,
          headers: opt.headers || {},
          data: opt.data,
          responseType: opt.responseType || 'text',
          timeout: opt.timeout || 45000,
          onload: (r) => {
            if (r.status >= 200 && r.status < 300) resolve(r);
            else reject(new Error('HTTP ' + r.status + (r.statusText ? ' ' + r.statusText : '')));
          },
          onerror: (e) => reject(new Error('网络请求失败' + (e && e.error ? ': ' + e.error : ''))),
          ontimeout: () => reject(new Error('请求超时')),
          onabort: () => reject(new Error('请求已取消')),
        });
      } catch (e) { reject(e); }
    });
  }

  async function appPost(path, payload) {
    const bodyText = JSON.stringify(payload);
    const plain = new TextEncoder().encode(bodyText);
    const now = Date.now();
    const signed = signer74532.signRequest(path, requestPairs, now, deviceId, installId, plain);
    const headers = Object.assign({}, signed.headers, { 'x-ss-dp': '1967', 'lc': '101' });
    const r = await gmReq({ method: 'POST', url: API_BASE + path + '?' + signed.query, headers, data: bodyText, responseType: 'text', timeout: 30000 });
    const text = r.responseText || r.response || '';
    let j;
    try { j = JSON.parse(text); } catch (e) { throw new Error('App 接口返回解析失败（HTTP ' + r.status + '）'); }
    if (j.code !== 0) throw new Error('App 接口错误 ' + j.code + '：' + (j.message || '未知错误'));
    return j.data || j;
  }

  const detailCache = new Map();
  const playCache = new Map();

  async function getSeriesDetail(seriesId) {
    const hit = detailCache.get(seriesId);
    if (hit && Date.now() - hit.ts < 5 * 60 * 1000) return hit.detail;
    const data = await appPost('/novel/player/video_detail/v1/', {
      series_id: String(seriesId),
      biz_param: { device_level: 3, need_all_video_definition: true, need_mp4_align: false, source: 5, use_os_player: false, video_id_type: 1, video_platform: 3 },
    });
    const vd = data.video_data || data;
    const rawList = vd.video_list || vd.video_list_info || [];
    const arr = Array.isArray(rawList) ? rawList : Object.values(rawList);
    const eps = arr.map((e, i) => ({
      vid: String(e.vid != null ? e.vid : e.video_id),
      index: Number(e.vid_index != null ? e.vid_index : (e.index != null ? e.index : i + 1)),
      title: e.title || e.video_title || '',
      duration: Number(e.duration || 0),
      cover: e.cover || e.cover_url || '',
      // App 详情里每集自带点赞数 / 评论数（用于网页右下角互动栏跟随 App 当前集刷新）
      diggCount: e.digged_count != null ? Number(e.digged_count) : (e.digg_count != null ? Number(e.digg_count) : null),
      commentCount: e.comment_count != null ? Number(e.comment_count) : null,
    })).filter(e => e.vid && e.vid !== 'undefined' && e.vid !== 'null');
    if (!eps.length) throw new Error('未获取到剧集列表');
    eps.sort((a, b) => a.index - b.index);
    const detail = { seriesId: String(seriesId), title: vd.series_title || vd.title || vd.book_name || ('剧集 ' + seriesId), eps };
    detailCache.set(seriesId, { ts: Date.now(), detail });
    return detail;
  }

  function normalizeQuality(q) { return String(q || '').trim().toLowerCase(); }

  async function fetchFallbackList(fbRaw, codecType) {
    let u;
    try { u = new URL(fbRaw, location.href); } catch (e) { throw new Error('App 播放地址格式异常'); }
    if (codecType) u.searchParams.set('codec_type', String(codecType));
    else u.searchParams.delete('codec_type');
    const fr = await gmReq({ method: 'GET', url: u.toString(), headers: { 'Accept': 'application/json' }, responseType: 'text', timeout: 30000 });
    let fb;
    try { fb = JSON.parse(fr.responseText || fr.response); } catch (e) { throw new Error('App 清晰度列表解析失败'); }
    const info = (fb.video_info && fb.video_info.data) || fb.data || fb;
    const rawList = (info && info.video_list) || [];
    const list = Array.isArray(rawList) ? rawList : Object.values(rawList);
    return { info, list: list.filter(v => v && v.main_url) };
  }

  // App 的 fallback_api 会按 codec_type 返回不同编码的流：
  //   codec_type=1 → h265（hvc1，内置 libde265 可解）
  //   codec_type=3 → bytevc1（实际也是 hvc1，可解）
  //   codec_type=0/4 → 低中档是 bytevc2（样本入口 bvc2，私有编码，内置 HEVC 解码器解不了），只有 1080p 是 h265
  // 之前只要接口返回了 list 就接受，一旦 codec_type=1/3 偶发失败就会落到 bytevc2，表现为“视频轨缺少 HEVC 参数集(hvcC)”。
  function isHevcStream(v) {
    if (!v) return false;
    const ct = String(v.codec_type || '').trim().toLowerCase();
    if (!ct) return true; // 旧接口不带 codec_type 时交给 demux 兜底校验
    return ct === 'h265' || ct === 'bytevc1';
  }

  function isPlayableStream(v) {
    if (!v || !v.main_url) return false;
    if (!v.encrypt) return true;
    if (!v.spade_a) return false;
    const method = normalizeQuality(v.encryption_method || '');
    return !method || method === 'cenc-aes-ctr';
  }

  // 依次向 fallback_api 要 HEVC 流（h265 优先，其次 bytevc1，最后才看 codec_type=0 里剩下的 h265 档）；
  // 每个编码类型失败自动重试一次；返回的 list 只含可解密且能交给 HEVC 解码器的流。
  async function fetchHevcStreams(fbRaw) {
    const tries = [];
    let info = null, list = [];
    for (const ct of [1, 3, 0]) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await fetchFallbackList(fbRaw, ct);
          const usable = r.list.filter((v) => isPlayableStream(v) && isHevcStream(v));
          tries.push({ ct, attempt: attempt + 1, total: r.list.length, hevc: usable.length });
          if (usable.length) { info = r.info; list = usable; }
          break; // 请求成功：有 HEVC 流就用，没有（例如全是 bytevc2）直接换下一个 codec_type
        } catch (e) {
          tries.push({ ct, attempt: attempt + 1, err: String((e && e.message) || e).slice(0, 100) });
          if (attempt === 0) await new Promise((r) => setTimeout(r, 250));
        }
      }
      if (list.length) break;
    }
    if (!info || !list.length) {
      const detail = tries.map((t) => t.err ? ('ct' + t.ct + ':' + t.err) : ('ct' + t.ct + ':仅' + t.total + '条非HEVC')).join('；');
      const err = new Error('未获取到可解码的 HEVC 视频流（' + detail + '），请点击重试');
      err.tries = tries;
      throw err;
    }
    return { info, list, tries };
  }

  const streamCache = new Map();
  async function getStreamList(seriesId, ep, force) {
    const key = String(seriesId) + ':' + String(ep.vid);
    if (force) streamCache.delete(key);
    const hit = streamCache.get(key);
    if (hit && Date.now() - hit.ts < 3 * 60 * 1000) return hit;
    const modelData = await appPost('/novel/player/multi_video_model/player/v1', {
      biz_param: { detail_page_version: 0, device_level: 1, disable_digg_stat: false, disable_video_relate_book: false, need_all_video_definition: true, need_mp4_align: false, use_os_player: false, use_server_dns: false, video_platform: 1024 },
      mixed_video_id_map: { '1004': [ep.vid] },
      dr_scene: 'player',
    });
    const entry = (modelData && (modelData[ep.vid] || modelData[String(ep.vid)])) || (modelData && Object.values(modelData)[0]);
    if (!entry) throw new Error('未获取到视频模型');
    let m;
    try { m = typeof entry.video_model === 'string' ? JSON.parse(entry.video_model) : (entry.video_model || entry); } catch (e) { throw new Error('视频模型解析失败'); }
    const fbRaw = m && m.fallback_api && (m.fallback_api.fallback_api || m.fallback_api);
    if (typeof fbRaw !== 'string' || !fbRaw) throw new Error('未找到 App 播放地址');
    const fetched = await fetchHevcStreams(fbRaw);
    const info = fetched.info;
    const usable = fetched.list.slice().sort((a, b) => (QUALITY_RANK[normalizeQuality(a.definition)] ?? 0) - (QUALITY_RANK[normalizeQuality(b.definition)] ?? 0));
    const out = { ts: Date.now(), info, streams: usable, tries: fetched.tries };
    streamCache.set(key, out);
    return out;
  }

  // 当前集 App 接口实际提供的清晰度（去重、由低到高）；清晰度菜单用它展示真实可选项
  async function getPlayableQualities(seriesId, ep) {
    const sv = await getStreamList(seriesId, ep, false);
    const seen = new Set();
    const list = [];
    for (const v of sv.streams) {
      const q = normalizeQuality(v.definition);
      if (q && !seen.has(q)) { seen.add(q); list.push(q); }
    }
    return list;
  }

  async function getPlayInfo(seriesId, ep, quality, force) {
    const q = normalizeQuality(quality) || '360p';
    const cacheKey = seriesId + ':' + ep.vid + ':' + q;
    if (force) playCache.delete(cacheKey);
    const hit = playCache.get(cacheKey);
    if (hit && Date.now() - hit.ts < 3 * 60 * 1000) return hit;
    const sv = await getStreamList(seriesId, ep, !!force);
    const streams = sv.streams;
    const qRank = QUALITY_RANK[q] ?? 0;
    let pick = streams.find(v => normalizeQuality(v.definition) === q);
    if (!pick) {
      // 目标档位不存在时：优先选不高于目标清晰度的最高档；若没有，则选最低可用档
      const below = streams.filter(v => (QUALITY_RANK[normalizeQuality(v.definition)] ?? 0) <= qRank);
      pick = below.length ? below[below.length - 1] : streams[0];
    }
    if (!pick) throw new Error('未找到可用视频流');
    const realUrl = await decryptSpadeUrl(pick.main_url, sv.info.key_seed);
    const out = { ts: Date.now(), url: realUrl, encrypt: !!pick.encrypt, spade_a: pick.spade_a || '', definition: normalizeQuality(pick.definition) || q };
    playCache.set(cacheKey, out);
    return out;
  }

  // ===================== SPADE 地址解密 + CENC 解密 =====================
  function b64UrlToBytes(s) {
    let t = String(s || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    const pad = (4 - t.length % 4) % 4;
    if (pad) t += '='.repeat(pad);
    const bin = atob(t);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function decryptSpadeUrl(mainUrl, keySeed) {
    const raw = b64UrlToBytes(mainUrl);
    const bodyLen = Math.floor((raw.length - 4) / 16) * 16;
    if (bodyLen < 16) throw new Error('视频地址数据异常');
    const cipher = raw.slice(4, 4 + bodyLen);
    const seed = b64UrlToBytes(keySeed);
    const subtle = getCrypto().subtle;
    const h1 = new Uint8Array(await subtle.digest('SHA-512', seed));
    const tmp = new Uint8Array(h1.length + MANJU_SPADE_CONST.length);
    tmp.set(h1, 0);
    tmp.set(MANJU_SPADE_CONST, h1.length);
    const h2 = new Uint8Array(await subtle.digest('SHA-512', tmp));
    const ck = await subtle.importKey('raw', h2.slice(0, 16), { name: 'AES-CBC' }, false, ['decrypt']);
    const plain = new Uint8Array(await subtle.decrypt({ name: 'AES-CBC', iv: h2.slice(16, 32) }, ck, cipher));
    const url = new TextDecoder().decode(plain).replace(/\0+$/g, '').trim();
    if (!/^https?:\/\//i.test(url)) throw new Error('视频地址解密失败');
    return url;
  }

  function audioSpadeKey(spadeA) {
    let encoded = String(spadeA || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) throw new Error('视频解密参数格式异常');
    while (encoded.length % 4) encoded += '=';
    const bin = atob(encoded);
    const raw = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
    if (raw.length < 4) throw new Error('视频解密参数过短');
    const outLen = raw.length - (raw[0] ^ raw[1] ^ raw[2]) + 0x2f;
    if (outLen < 33 || outLen > raw.length - 1) throw new Error('视频解密参数长度异常');
    const decoded = raw.slice(1, 1 + outLen);
    let prevA = 0x55;
    let prevB = 0xf6;
    for (let i = 0; i < decoded.length; i++) {
      const cur = decoded[i];
      const keep = i & 1 ? cur : prevA;
      if (!(i & 1)) { prevA = prevB; prevB = cur; }
      let bits = 0;
      for (let x = i; x; x >>>= 1) bits += x & 1;
      decoded[i] = ((prevA ^ cur) - bits - 0x15) & 0xff;
      prevA = keep;
    }
    let hex = '';
    for (let i = 1; i < 33; i++) hex += String.fromCharCode(decoded[i]);
    if (!/^[0-9a-fA-F]{32}$/.test(hex)) throw new Error('视频解密密钥无效');
    const key = new Uint8Array(16);
    for (let i = 0; i < 16; i++) key[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return key;
  }

  function cencBoxes(dv, start, end) {
    const out = [];
    let pos = start;
    while (pos + 8 <= end) {
      let size = dv.getUint32(pos, false);
      const type = String.fromCharCode(dv.getUint8(pos + 4), dv.getUint8(pos + 5), dv.getUint8(pos + 6), dv.getUint8(pos + 7));
      let head = 8;
      if (size === 1) {
        if (pos + 16 > end) break;
        size = dv.getUint32(pos + 8, false) * 4294967296 + dv.getUint32(pos + 12, false);
        head = 16;
      } else if (size === 0) size = end - pos;
      if (size < head || pos + size > end) break;
      out.push({ type, start: pos, payload: pos + head, end: pos + size });
      pos += size;
    }
    return out;
  }

  function cencWalk(dv, start, end, out) {
    for (const b of cencBoxes(dv, start, end)) {
      out.push(b);
      let child = -1;
      if (['moov', 'trak', 'mdia', 'minf', 'stbl', 'sinf', 'schi'].includes(b.type)) child = b.payload;
      else if (b.type === 'stsd') child = b.payload + 8;
      else if (b.type === 'encv') child = b.payload + 78;
      else if (b.type === 'enca') child = b.payload + 28;
      if (child >= 0 && child < b.end) cencWalk(dv, child, b.end, out);
    }
  }

  async function cencDecryptTrack(bytes, dv, boxes, cryptoKey, webCrypto, label) {
    const get = (t) => boxes.find((b) => b.type === t);
    const enc = get('encv') || get('enca');
    const tenc = get('tenc');
    const senc = get('senc');
    const stsz = get('stsz');
    const stsc = get('stsc');
    const stco = get('stco') || get('co64');
    if (!enc || !tenc || !senc || !stsz || !stsc || !stco) return false;
    const ivSize = bytes[tenc.payload + 7];
    if (ivSize !== 8 && ivSize !== 16) throw new Error(label + ' IV 长度异常');
    const fixedSize = dv.getUint32(stsz.payload + 4, false);
    const sampleCount = dv.getUint32(stsz.payload + 8, false);
    if (!sampleCount || sampleCount > 1000000) throw new Error(label + ' 样本数量异常');
    const sizes = new Array(sampleCount);
    if (fixedSize) sizes.fill(fixedSize);
    else for (let i = 0; i < sampleCount; i++) sizes[i] = dv.getUint32(stsz.payload + 12 + i * 4, false);
    const stscCount = dv.getUint32(stsc.payload + 4, false);
    const stscEntries = [];
    for (let i = 0; i < stscCount; i++) {
      const o = stsc.payload + 8 + i * 12;
      stscEntries.push({ first: dv.getUint32(o, false), per: dv.getUint32(o + 4, false) });
    }
    const co64 = stco.type === 'co64';
    const chunkCount = dv.getUint32(stco.payload + 4, false);
    const chunkOffsets = [];
    for (let i = 0; i < chunkCount; i++) {
      const o = stco.payload + 8 + i * (co64 ? 8 : 4);
      chunkOffsets.push(co64 ? dv.getUint32(o, false) * 4294967296 + dv.getUint32(o + 4, false) : dv.getUint32(o, false));
    }
    const sampleOffsets = new Array(sampleCount);
    let si = 0;
    for (let i = 0; i < stscEntries.length && si < sampleCount; i++) {
      const first = stscEntries[i].first - 1;
      const next = i + 1 < stscEntries.length ? stscEntries[i + 1].first - 1 : chunkOffsets.length;
      for (let c = first; c < next && c < chunkOffsets.length && si < sampleCount; c++) {
        let pos = chunkOffsets[c];
        for (let k = 0; k < stscEntries[i].per && si < sampleCount; k++) {
          sampleOffsets[si++] = pos;
          pos += sizes[si - 1];
        }
      }
    }
    if (si < sampleCount) throw new Error(label + ' 样本偏移解析失败');
    const flags = dv.getUint32(senc.payload, false) & 0xffffff;
    const sencCount = dv.getUint32(senc.payload + 4, false);
    if (sencCount < sampleCount) throw new Error(label + ' 加密表不完整');
    let cur = senc.payload + 8;
    const records = [];
    for (let i = 0; i < sampleCount; i++) {
      if (cur + ivSize > senc.end) throw new Error(label + ' IV 表不完整');
      const iv = bytes.slice(cur, cur + ivSize);
      cur += ivSize;
      const parts = [];
      let pos = 0;
      if (flags & 2) {
        if (cur + 2 > senc.end) throw new Error(label + ' 子样本表不完整');
        const n = dv.getUint16(cur, false);
        cur += 2;
        for (let j = 0; j < n; j++) {
          if (cur + 6 > senc.end) throw new Error(label + ' 子样本表不完整');
          const clearLen = dv.getUint16(cur, false);
          const encLen = dv.getUint32(cur + 2, false);
          cur += 6;
          pos += clearLen;
          if (encLen > 0) { parts.push({ start: pos, length: encLen }); pos += encLen; }
        }
      } else {
        parts.push({ start: 0, length: sizes[i] });
      }
      records.push({ iv, parts });
    }
    for (let i = 0; i < sampleCount; i++) {
      const rec = records[i];
      let total = 0;
      for (const p of rec.parts) total += p.length;
      if (!total) continue;
      const ct = new Uint8Array(total);
      let off = 0;
      const base = sampleOffsets[i];
      for (const p of rec.parts) {
        ct.set(bytes.subarray(base + p.start, base + p.start + p.length), off);
        off += p.length;
      }
      const counter = new Uint8Array(16);
      counter.set(rec.iv.subarray(0, Math.min(16, rec.iv.length)));
      const plain = new Uint8Array(await webCrypto.subtle.decrypt({ name: 'AES-CTR', counter, length: 64 }, cryptoKey, ct));
      off = 0;
      for (const p of rec.parts) {
        bytes.set(plain.subarray(off, off + p.length), base + p.start);
        off += p.length;
      }
    }
    const writeType = (off, t) => { for (let i = 0; i < 4; i++) bytes[off + i] = t.charCodeAt(i); };
    const frma = boxes.find((b) => b.type === 'frma');
    let codec = enc.type === 'encv' ? 'hvc1' : 'mp4a';
    if (frma) {
      const c = String.fromCharCode(bytes[frma.payload], bytes[frma.payload + 1], bytes[frma.payload + 2], bytes[frma.payload + 3]);
      if (/^[\x20-\x7e]{4}$/.test(c)) codec = c;
    }
    writeType(enc.start + 4, codec);
    for (const b of boxes) {
      if (['sinf', 'senc', 'saiz', 'saio', 'sgpd', 'sbgp'].includes(b.type)) writeType(b.start + 4, 'free');
    }
    return true;
  }

  async function manjuCencDecrypt(buffer, keyBytes) {
    const bytes = new Uint8Array(buffer);
    const dv = new DataView(buffer);
    const top = cencBoxes(dv, 0, bytes.length);
    const moov = top.find((b) => b.type === 'moov');
    if (!moov) throw new Error('视频封装缺少 moov');
    const traks = cencBoxes(dv, moov.payload, moov.end).filter((b) => b.type === 'trak');
    if (!traks.length) throw new Error('视频封装缺少轨道');
    const webCrypto = getCrypto();
    if (!webCrypto || !webCrypto.subtle) throw new Error('当前环境不支持视频解密');
    const cryptoKey = await webCrypto.subtle.importKey('raw', keyBytes, { name: 'AES-CTR' }, false, ['decrypt']);
    let done = 0;
    for (const trak of traks) {
      const list = [];
      cencWalk(dv, trak.payload, trak.end, list);
      const hdlr = list.find((b) => b.type === 'hdlr');
      const handler = hdlr ? String.fromCharCode(bytes[hdlr.payload + 8], bytes[hdlr.payload + 9], bytes[hdlr.payload + 10], bytes[hdlr.payload + 11]) : '';
      if (await cencDecryptTrack(bytes, dv, list, cryptoKey, webCrypto, handler || 'track')) done++;
    }
    if (!done) throw new Error('视频封装不是受支持的 CENC 格式');
    return bytes;
  }

  // ===================== v2 运行时：复用网页自带 xgplayer 播放器 =====================
  // 思路：App 接口取流 → 解密 → Worker 解 HEVC 出 YUV 帧 → 画到叠在原生 <video> 上的透明 canvas；
  // 原生 <video> 的 src 指向 Worker 生成的 M4A（AAC 音频），时间轴/进度条/倍速/音量/全屏全部由网页自带播放器驱动。
  const FREE_LIMIT = 5;
  const LS_QUALITY = 'hg_helper_quality';
  const LS_VOLUME = 'hg_helper_volume';
  // App 集评论里的表情 token → 站点表情图编号（取自站点 bundle bs6 模块的映射）
  const EMOJI_MAP = { '[微笑]': '1', '[偷笑]': '2', '[笑]': '3', '[什么]': '4', '[害羞]': '5', '[爱慕]': '6', '[飞吻]': '7', '[奸笑]': '8', '[尬笑]': '9', '[思考]': '10', '[撇嘴]': '11', '[做鬼脸]': '12', '[酷]': '13', '[翻白眼]': '14', '[惊呆]': '15', '[震惊]': '16', '[送心]': '17', '[委屈]': '18', '[快哭了]': '19', '[笑哭]': '20', '[哭]': '21', '[大笑]': '22', '[舔屏]': '23', '[怒]': '24', '[捂脸]': '25', '[吐]': '26', '[恐惧]': '27', '[抓狂]': '28', '[敬礼]': '29', '[石化]': '30', '[OK]': '31', '[赞]': '32', '[爱心]': '33', '[伤心]': '34', '[KISS]': '35', '[懂了]': '36', '[探究]': '37', '[重拳出击]': '38', '[吃瓜]': '39', '[盯]': '40', '[你细品]': '41', '[赶稿中]': '42', '[注意]': '43', '[饱了]': '44', '[码住]': '45', '[学会了]': '46', '[顶帖]': '47', '[求爆更]': '48', '[求关注]': '49', '[爽]': '50', '[鼓掌]': '51', '[没看够]': '52', '[送花]': '53' };
  const EMOJI_BASE = 'https://lf3-static.bytednsdoc.com/obj/eden-cn/ukj-slcvu-oadvyn/ljhwZthlaukjlkulzlp/share';
  const EMOJI_RE = /\[([^\[\]]{1,8})\]/g;
  const COMMENT_TIME_FMT = (typeof Intl !== 'undefined' && Intl.DateTimeFormat) ? new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : null;

  function loadPref(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function savePref(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }

  // ===================== 剧集记忆 =====================
  // localStorage.hg_helper_episode_memory = { "<seriesId>": { index, vid, ts } }：每部剧记住最后看到第几集，下次点进这部剧自动回到那一集。
  const LS_EPISODES = 'hg_helper_episode_memory';
  const HG2_EPISODES_MAX = 200;
  const SS_LIVE_SERIES = 'hg_helper_live_series';
  function loadEpisodeMemory() {
    try {
      const raw = localStorage.getItem(LS_EPISODES);
      if (!raw) return {};
      const o = JSON.parse(raw);
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function getRememberedEpisode(seriesId) {
    if (!seriesId) return null;
    const rec = loadEpisodeMemory()[String(seriesId)];
    if (!rec || typeof rec !== 'object') return null;
    const index = Math.floor(Number(rec.index));
    if (!isFinite(index) || index < 1) return null;
    return { index, vid: rec.vid ? String(rec.vid) : '' };
  }
  function rememberEpisode(seriesId, index, vid) {
    try {
      seriesId = String(seriesId || '');
      index = Math.floor(Number(index));
      if (!/^\d+$/.test(seriesId) || !isFinite(index) || index < 1) return;
      const map = loadEpisodeMemory();
      const old = map[seriesId];
      const v = (vid != null && vid !== '') ? String(vid) : (old && Number(old.index) === index ? String(old.vid || '') : '');
      if (old && Number(old.index) === index && String(old.vid || '') === v) {
        old.ts = Date.now();
      } else {
        map[seriesId] = { index, vid: v, ts: Date.now() };
      }
      const keys = Object.keys(map);
      if (keys.length > HG2_EPISODES_MAX) {
        keys.sort((a, b) => (Number(map[b] && map[b].ts) || 0) - (Number(map[a] && map[a].ts) || 0));
        for (const k of keys.slice(HG2_EPISODES_MAX)) delete map[k];
      }
      localStorage.setItem(LS_EPISODES, JSON.stringify(map));
    } catch (e) {}
  }
  // 同一个标签页里正在用 App 源看某部剧（地址栏还停在原生免费集 vid 上）：刷新后仍应回到 App 记忆的那一集
  function markLiveSeries(seriesId) {
    try { sessionStorage.setItem(SS_LIVE_SERIES, JSON.stringify({ sid: String(seriesId || ''), ts: Date.now() })); } catch (e) {}
  }
  function clearLiveSeries() {
    try { sessionStorage.removeItem(SS_LIVE_SERIES); } catch (e) {}
  }
  function liveSeriesId() {
    try {
      const o = JSON.parse(sessionStorage.getItem(SS_LIVE_SERIES) || 'null');
      if (o && o.sid && Date.now() - Number(o.ts || 0) < 12 * 3600 * 1000) return String(o.sid);
    } catch (e) {}
    return '';
  }

  // ===================== 音量记忆 =====================
  // localStorage.hg_helper_volume = {"v":0..1,"m":true/false}。只记用户亲手调出来的值；站点/播放器自己写入的音量不覆盖记忆。
  function normalizeVolumePref(raw) {
    if (!raw) return null;
    let o = raw;
    if (typeof raw === 'string') { try { o = JSON.parse(raw); } catch (e) { return null; } }
    if (!o || typeof o !== 'object') return null;
    const v = Number(o.v);
    if (!isFinite(v) || v < 0 || v > 1) return null;
    return { v: Math.round(v * 1000) / 1000, m: !!o.m };
  }
  function loadVolumePref() { return normalizeVolumePref(loadPref(LS_VOLUME, '')); }
  function getXgVideo() {
    const list = document.querySelectorAll('.xgplayer video');
    for (let i = list.length - 1; i >= 0; i--) {
      const v = list[i];
      if (v.getClientRects().length > 0) return v;
    }
    return null;
  }
  // 事件是否发生在播放器原生音量控件（喇叭图标/滑块/拖动圆点）上
  function isVolumeControlEvent(ev) {
    if (!ev) return false;
    const path = (typeof ev.composedPath === 'function' && ev.composedPath()) || [ev.target];
    for (let i = 0; i < path.length; i++) {
      const el = path[i];
      if (!el || el.nodeType !== 1) continue;
      if (el.closest && el.closest('.xgplayer-volume')) return true;
      const cls = typeof el.className === 'string' ? el.className : '';
      if (/(^|\s)(xgplayer-slider|xgplayer-bar|xgplayer-drag)(\s|$)/.test(cls) && el.closest && el.closest('.xgplayer')) return true;
    }
    return false;
  }
  function saveVolumeFromVideo(video) {
    if (!video || video.tagName !== 'VIDEO') return;
    const v = Math.round(Math.max(0, Math.min(1, Number(video.volume) || 0)) * 1000) / 1000;
    const m = !!video.muted;
    if (S.vol && S.vol.v === v && S.vol.m === m) return;
    S.vol = { v: v, m: m };
    savePref(LS_VOLUME, JSON.stringify(S.vol));
  }
  function volumeMatches(video) {
    return !!(video && S.vol && Math.abs((Number(video.volume) || 0) - S.vol.v) <= 0.001 && !!video.muted === S.vol.m);
  }
  function applyVolumePref(video) {
    if (!video || video.tagName !== 'VIDEO' || !S.vol) return;
    const now = performance.now();
    // 指针在窗口外松开等异常时别让“正在拖动”标记永久阻塞
    if (S.volDown && now - S.volDownAt > 8000) S.volDown = false;
    if (S.volDown || now < S.volUserUntil) return;
    if (volumeMatches(video)) return;
    try {
      if (Math.abs((Number(video.volume) || 0) - S.vol.v) > 0.001) video.volume = S.vol.v;
      if (!!video.muted !== S.vol.m) video.muted = S.vol.m;
    } catch (e) {}
  }
  function queueVolumeApply(video) {
    if (!S.vol) return;
    const target = video || getXgVideo();
    if (!target) return;
    // 站点/播放器在 loadedmetadata、play 等事件里会按自己的默认值再写一次音量，事件后延迟再套用记忆值
    setTimeout(() => { try { applyVolumePref(target); } catch (e) {} }, 60);
    setTimeout(() => { try { applyVolumePref(target); } catch (e) {} }, 280);
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
    return h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss;
  }

  function getSeriesIdFromUrl() {
    const m = location.pathname.match(/\/player\/(\d+)/);
    if (m) return m[1];
    const q = new URLSearchParams(location.search).get('series_id');
    if (q && /^\d+$/.test(q)) return q;
    return null;
  }

  function getVidFromUrl() {
    // 剧集页 URL 形如 /player/{seriesId}/{vid}，vid 可能是纯数字也可能是 v1_xxx 形式
    const mv = location.pathname.match(/player\/\d+\/([^\/?#]+)/);
    if (mv && mv[1] && !/^\d+$/.test(mv[1])) { try { return decodeURIComponent(mv[1]); } catch (e) { return mv[1]; } }
    const m = location.pathname.match(/\/player\/\d+\/(\d+)/);
    if (m) return m[1];
    const sp = new URLSearchParams(location.search);
    return sp.get('vid') || sp.get('video_id') || sp.get('episode_id') || null;
  }

  function getWorkerUrl() {
    if (!S.workerUrl) {
      const blob = new Blob([WORKER_BUNDLE], { type: 'text/javascript' });
      S.workerUrl = URL.createObjectURL(blob);
    }
    return S.workerUrl;
  }

  // ===================== 状态 =====================
  const S = {
    active: false,
    seriesId: null, detail: null, detailPromise: null, ep: null,
    quality: normalizeQuality(loadPref(LS_QUALITY, '360p')) || '360p',
    actualQuality: '',
    gen: 0, loadToken: 0,
    worker: null, workerUrl: null, workerReady: false, workerEof: false,
    extending: false, requestedUntil: 0, decodeFrom: -1,
    frames: [], currentFrame: null, duration: 0, trackDuration: 0, vw: 0, vh: 0,
    canvas: null, canvasBox: null, videoFit: 'contain', useGL: false, gl: null, glProgram: null, glTextures: null, glLoc: null, ctx2d: null, frameCanvas: null, frameCtx: null,
    audioUrl: null,
    ready: false, started: false, autoplayWanted: false, wantPlay: false, stalled: false, startAt: 0, selfPause: false, lastResumeTry: 0,
    pendingSeekAt: -1, lastSeekEvent: 0, badgeStatus: '',
    video: null, root: null,
    rafId: 0, badge: null, toast: null, toastTimer: 0, badgeTimer: 0,
    lastHref: '', tickCount: 0,
    defOrigText: null, styleEl: null, internalClick: false,
    shieldPause: false, shieldUntil: 0,
    crumbOrig: null, titleOrig: null, netPatched: false, cmtRefreshTimer: 0, cmt: null,
    // 滚轮/键盘切集的手势累计（一次手势只切一集，触控板惯性不连跳）
    wheelAcc: 0, wheelLastTs: 0, wheelGestureLock: false, wheelLastStepAt: 0,
    // App 源自建清晰度菜单（点哪档切哪档）
    qmenu: null, qmenuSeq: 0,
    // 右下角互动栏（收藏/评论/点赞）计数随 App 当前集刷新：social = { vid, commentTotal, diggCount }
    social: null, railSeq: 0,
    // 音量记忆：vol = { v: 0..1, m: 是否静音 }；volDown/volUserUntil 用来区分“用户正在调音量”与站点/脚本写入
    vol: loadVolumePref(), volDown: false, volDownAt: 0, volUserUntil: 0,
    // App 模式下音频源被原生播放器改写后的自愈节流 / 续播位置 / 恢复重试闸
    audioHealAt: 0, lastGoodTime: 0, lastGoodAt: 0, healResume: false, healPlayingSince: 0,
    // 剧集记忆自动恢复的进行中状态：{ seriesId, href, targetIndex, vid, token, startCur, timer }
    mem: null,
  };
  const boundVideos = new WeakSet();
  // 站点对游客会在 play 事件里立刻 pause 视频；脚本主动开播/续播时短暂屏蔽外部 pause 调用，避免被站点拦停
  try {
    const _origPause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.pause = function () {
      if (S.active && this === S.video && S.shieldPause && !S.selfPause) return;
      return _origPause.apply(this, arguments);
    };
    // 用户点原生播放键/空格等恢复播放时，xgplayer 会调 video.play()，站点游客拦截随即同步 pause；这里在放行 play 前先张开护盾
    const _origPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (S.active && this === S.video && !S.selfPlay) {
        S.shieldPause = true;
        S.shieldUntil = performance.now() + 800;
        S.wantPlay = true;
        S.started = true;
      }
      return _origPlay.apply(this, arguments);
    };
  } catch (e) {}

  try { installNetPatch(); } catch (e) {}

  // ===================== 站点接口改写（评论区跟随 App 剧集） =====================
  // 站点自己的评论面板（React）只按它路由里的 vid 取评论，而脚本接管第 6 集起不改变站点路由；
  // 因此在主世界拦截站点发出的评论/互动请求，把 group_id / item_id 换成当前 App 源剧集的 vid，
  // 并去掉按旧 URL 计算的 msToken / a_bogus 签名，站点原生评论面板就能原样加载 App 集的评论、回复与翻页。
  function installNetPatch() {
    if (S.netPatched) return;
    let W;
    try { W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window; } catch (e) { W = window; }
    if (!W) return;
    if (W.__hg2Net) { S.netPatched = true; return; }
    const activeVid = () => {
      try { return (S.active && S.ep && S.ep.vid) ? String(S.ep.vid) : ''; } catch (e) { return ''; }
    };
    const rewrite = (u, method) => {
      const vid = activeVid();
      if (!vid) return u;
      const m = String(method || 'GET').toUpperCase();
      if (m !== 'GET' && m !== 'HEAD') return u;
      let url;
      try { url = new W.URL(String(u), W.location.href); } catch (e) { return u; }
      if (url.origin !== W.location.origin) return u;
      let hit = false;
      if (url.pathname === '/api/pc/comments') { url.searchParams.set('group_id', vid); hit = true; }
      else if (url.pathname === '/api/player/episode-social') { url.searchParams.set('item_id', vid); hit = true; }
      // 弹幕：站点只按路由里的原生集 vid 取弹幕，App 集必须改写成当前 App 集的 vid（series_id 不变）
      else if (url.pathname === '/api/pc/danmaku') { url.searchParams.set('item_id', vid); hit = true; }
      if (!hit) return u;
      url.searchParams.delete('msToken');
      url.searchParams.delete('a_bogus');
      return url.toString();
    };
    try {
      const of = W.fetch;
      if (typeof of === 'function') {
        W.fetch = function (input, init) {
          try {
            const method = (init && init.method) || (input && input.method) || 'GET';
            if (typeof input === 'string') {
              input = rewrite(input, method);
            } else if (input && typeof input.url === 'string') {
              const nu = rewrite(input.url, method);
              if (nu !== input.url) input = new W.Request(nu, input);
            } else if (input && typeof input.href === 'string') {
              const nu = rewrite(input.href, method);
              if (nu !== input.href) input = nu;
            }
          } catch (e) {}
          return of.apply(this, arguments);
        };
      }
      const XP = W.XMLHttpRequest && W.XMLHttpRequest.prototype;
      if (XP && typeof XP.open === 'function') {
        const oo = XP.open;
        XP.open = function (method, u) {
          try {
            const nu = rewrite(u, method);
            if (nu !== u) {
              const args = Array.prototype.slice.call(arguments);
              args[1] = nu;
              return oo.apply(this, args);
            }
          } catch (e) {}
          return oo.apply(this, arguments);
        };
      }
      W.__hg2Net = { version: 1 };
      S.netPatched = true;
    } catch (e) {
      console.warn('[红果助手] 评论接口改写安装失败：', e && e.message ? e.message : e);
    }
  }

  // App 模式切集时，如果站点评论区正开着（显示的是旧集评论），让站点原生 tab 重新挂载一次评论区以按新 vid 重新请求
  function refreshSiteCommentsIfOpen() {
    if (!S.active) return;
    let tabs;
    try { tabs = Array.from(document.querySelectorAll('button[role="tab"]')); } catch (e) { return; }
    if (tabs.length < 2) return;
    const cur = tabs.find((b) => b.getAttribute('aria-selected') === 'true');
    if (!cur || !/评论/.test(cur.textContent || '')) return;
    const videoTab = tabs.find((b) => /视频/.test(b.textContent || ''));
    const commentTab = tabs.find((b) => /评论/.test(b.textContent || ''));
    if (!videoTab || !commentTab) return;
    S.internalClick = true;
    try { videoTab.click(); } catch (e) {}
    finally { S.internalClick = false; }
    clearTimeout(S.cmtRefreshTimer);
    S.cmtRefreshTimer = setTimeout(() => {
      S.cmtRefreshTimer = 0;
      if (!S.active) return;
      let t = null;
      try { t = Array.from(document.querySelectorAll('button[role="tab"]')).find((b) => /评论/.test(b.textContent || '')); } catch (e) {}
      if (!t) return;
      S.internalClick = true;
      try { t.click(); } catch (e) {}
      finally { S.internalClick = false; }
    }, 140);
  }

  // ===================== App 集评论接管 =====================
  // 站点原生评论列表来自路由集（进入 App 模式前那一集）的页面数据，切到 App 集后不会更新；
  // 这里隐藏原生列表，克隆站点评论的 DOM 结构与哈希类名，改用 App 集的评论接口自行渲染（看评论 / 展开回复 / 翻页）。
  function fmtCommentTime(sec) {
    const n = Number(sec);
    if (!COMMENT_TIME_FMT || !isFinite(n) || n <= 0) return '';
    try {
      const parts = {};
      for (const p of COMMENT_TIME_FMT.formatToParts(new Date(n * 1000))) parts[p.type] = p.value;
      return parts.month + '-' + parts.day + ' ' + parts.hour + ':' + parts.minute;
    } catch (e) { return ''; }
  }

  function commentApiGet(path, params) {
    const u = new URL(path, location.origin);
    Object.keys(params).forEach((k) => { if (params[k] != null) u.searchParams.set(k, String(params[k])); });
    return fetch(u.toString(), { method: 'GET', credentials: 'include', headers: { Accept: 'application/json' } }).then((r) => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then((j) => {
      if (!j || j.isSuccess === false || !j.data) throw new Error((j && (j.reason || j.message)) || '接口返回异常');
      return j.data;
    });
  }

  // 把 "[送花]好看[笑哭]" 这样的评论文本转成站点同款节点：span.dragon-emoji-text + img.dragon-emoji
  function buildEmojiFragment(content) {
    const frag = document.createDocumentFragment();
    const text = String(content == null ? '' : content);
    const pushText = (s) => { if (s) { const sp = document.createElement('span'); sp.className = 'dragon-emoji-text'; sp.textContent = s; frag.appendChild(sp); } };
    let last = 0, m;
    EMOJI_RE.lastIndex = 0;
    while ((m = EMOJI_RE.exec(text))) {
      const idx = EMOJI_MAP[m[0]];
      if (!idx) continue;
      pushText(text.slice(last, m.index));
      const img = document.createElement('img');
      img.className = 'dragon-emoji';
      img.src = EMOJI_BASE + '/emoji/8662/emoji_dr_' + idx + '.png';
      img.alt = '';
      img.title = m[0];
      img.draggable = false;
      frag.appendChild(img);
      last = m.index + m[0].length;
    }
    pushText(text.slice(last));
    return frag;
  }

  function setAvatarImg(img, url) {
    if (!img) return;
    if (!url) { img.style.visibility = 'hidden'; img.removeAttribute('src'); return; }
    img.referrerPolicy = 'no-referrer';
    img.loading = 'lazy';
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; }, { once: true });
    img.src = url;
  }

  function fillCommentCard(card, item) {
    const contentEl = card.querySelector('p[class*="pc-content"]');
    if (contentEl) { contentEl.textContent = ''; contentEl.appendChild(buildEmojiFragment(item.content)); }
    const userEl = card.querySelector('[class*="pc-user"]');
    const avatar = userEl ? userEl.querySelector('img') : null;
    if (avatar) { avatar.alt = ''; setAvatarImg(avatar, item.user_avatar || ''); }
    const nameEl = card.querySelector('[class*="pc-user-name"]');
    if (nameEl) nameEl.textContent = item.user_name || '红果用户';
    const timeEl = card.querySelector('time');
    if (timeEl) {
      const ts = fmtCommentTime(item.create_time);
      timeEl.textContent = ts;
      if (ts) { try { timeEl.setAttribute('datetime', new Date(Number(item.create_time) * 1000).toISOString()); } catch (e) {} }
      else timeEl.removeAttribute('datetime');
    }
    const small = card.querySelector('small');
    if (small) {
      for (const n of Array.from(small.childNodes)) if (n.nodeType === 3) small.removeChild(n);
      small.appendChild(document.createTextNode(String(item.digg_count == null ? '0' : item.digg_count)));
    }
    for (const n of Array.from(card.querySelectorAll('[class*="pc-replies"]'))) { try { n.remove(); } catch (e) {} }
  }

  // 回复卡：照搬站点 bundle 里的原生回复结构（pc-reply-GCS8Rf / pc-main-kk6uaL / pc-name-y4q8Pl / pc-replyContent-c6RjNb / pc-reply-actions-uq_bnw / pc-reply-like-zr9zat）
  function makeReplyCard(cmt, item) {
    const el = document.createElement('div'); el.className = 'pc-reply-GCS8Rf';
    if (item.user_avatar) {
      const av = document.createElement('img'); av.className = 'pc-avatar-t_gnQX'; av.alt = ''; setAvatarImg(av, item.user_avatar); el.appendChild(av);
    } else {
      const sp = document.createElement('span'); sp.className = 'pc-avatar-t_gnQX'; sp.setAttribute('aria-hidden', 'true'); el.appendChild(sp);
    }
    const main = document.createElement('div'); main.className = 'pc-main-kk6uaL';
    const name = document.createElement('span'); name.className = 'pc-name-y4q8Pl'; name.textContent = item.user_name || '红果用户'; main.appendChild(name);
    const p = document.createElement('p'); p.className = 'pc-replyContent-c6RjNb'; p.appendChild(buildEmojiFragment(item.content)); main.appendChild(p);
    const acts = document.createElement('div'); acts.className = 'pc-reply-actions-uq_bnw';
    const ts = fmtCommentTime(item.create_time);
    if (ts) { const tm = document.createElement('time'); tm.textContent = ts; try { tm.setAttribute('datetime', new Date(Number(item.create_time) * 1000).toISOString()); } catch (e) {} acts.appendChild(tm); }
    const dc = String(item.digg_count == null ? '0' : item.digg_count);
    const like = document.createElement('button'); like.type = 'button'; like.className = 'pc-reply-like-zr9zat'; like.disabled = true;
    like.setAttribute('aria-label', '给这条回复点赞，已有 ' + dc + ' 个赞');
    if (cmt.likeIcon) { const im = document.createElement('img'); im.src = cmt.likeIcon; im.alt = ''; like.appendChild(im); }
    like.appendChild(document.createTextNode(dc));
    acts.appendChild(like);
    main.appendChild(acts); el.appendChild(main);
    return el;
  }

  function makeMainCard(cmt, item) {
    const card = cmt.template.cloneNode(true);
    fillCommentCard(card, item);
    const cid = String(item.id);
    const replyBtn = card.querySelector('button[class*="pc-reply-entry"]');
    if (replyBtn) { replyBtn.textContent = '回复'; replyBtn.setAttribute('data-hg-cmt', 'reply'); replyBtn.setAttribute('data-cid', cid); }
    const rc = Number(item.reply_count) || 0;
    const st = { item, card, repliesEl: null, expanded: false, loading: false, loaded: false, err: false, items: [], nextOffset: 0, hasMore: false, total: rc, seq: 0, listEl: null, statusEl: null, moreBtn: null };
    cmt.states.set(cid, st);
    if (rc > 0) {
      const repliesEl = document.createElement('div');
      repliesEl.className = 'pc-replies-FSljek ';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'pc-toggle-ljobZX'; btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '查看 ' + rc + ' 条回复';
      btn.setAttribute('data-hg-cmt', 'toggle'); btn.setAttribute('data-cid', cid);
      repliesEl.appendChild(btn);
      card.appendChild(repliesEl);
      st.repliesEl = repliesEl;
    }
    return card;
  }

  function collapseReplies(cmt, st) {
    st.seq++; st.expanded = false; st.loading = false; st.loaded = false; st.err = false; st.items = []; st.nextOffset = 0; st.hasMore = false;
    if (!st.repliesEl) return;
    st.repliesEl.className = 'pc-replies-FSljek ';
    st.repliesEl.textContent = '';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pc-toggle-ljobZX'; btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '查看 ' + st.total + ' 条回复';
    btn.setAttribute('data-hg-cmt', 'toggle'); btn.setAttribute('data-cid', String(st.item.id));
    st.repliesEl.appendChild(btn);
  }

  function expandReplies(cmt, st) {
    if (!st.repliesEl) return;
    if (!st.expanded) {
      st.expanded = true; st.items = []; st.nextOffset = 0; st.hasMore = false; st.loaded = false; st.err = false;
      st.repliesEl.className = 'pc-replies-FSljek pc-replies-expanded-ObHxJ8';
      st.repliesEl.textContent = '';
      const list = document.createElement('div'); list.className = 'pc-list-dvaM7o'; st.listEl = list; st.repliesEl.appendChild(list);
      const status = document.createElement('span'); status.className = 'pc-status-n0In15'; status.style.display = 'none'; st.statusEl = status; st.repliesEl.appendChild(status);
      const more = document.createElement('button'); more.type = 'button'; more.className = 'pc-toggle-ljobZX'; more.style.display = 'none';
      more.setAttribute('data-hg-cmt', 'replies-more'); more.setAttribute('data-cid', String(st.item.id)); st.moreBtn = more; st.repliesEl.appendChild(more);
      const collapse = document.createElement('button'); collapse.type = 'button'; collapse.className = 'pc-toggle-ljobZX'; collapse.setAttribute('aria-expanded', 'true');
      collapse.textContent = '收起 ' + st.total + ' 条回复';
      collapse.setAttribute('data-hg-cmt', 'collapse'); collapse.setAttribute('data-cid', String(st.item.id));
      st.repliesEl.appendChild(collapse);
    }
    if (st.loading) return;
    fetchReplies(cmt, st, st.nextOffset || 0);
  }

  async function fetchReplies(cmt, st, offset) {
    const seq = ++st.seq;
    st.loading = true; st.err = false;
    if (st.statusEl) { st.statusEl.style.display = ''; st.statusEl.textContent = '回复加载中…'; }
    if (st.moreBtn) st.moreBtn.style.display = 'none';
    try {
      const data = await commentApiGet('/api/pc/comment-replies', { comment_id: st.item.id, scope: 'episode', offset, count: 20 });
      if (S.cmt !== cmt || st.seq !== seq || !st.expanded) return;
      const items = Array.isArray(data.items) ? data.items : [];
      for (const it of items) { if (it) st.listEl.appendChild(makeReplyCard(cmt, it)); }
      st.items = st.items.concat(items);
      st.nextOffset = Number(data.next_offset) || (offset + items.length);
      st.hasMore = !!data.has_more;
      st.loaded = true; st.loading = false;
      if (st.statusEl) {
        if (st.items.length === 0 && !st.hasMore) { st.statusEl.style.display = ''; st.statusEl.textContent = '暂无回复'; }
        else st.statusEl.style.display = 'none';
      }
      if (st.moreBtn) {
        if (st.hasMore) { st.moreBtn.style.display = ''; st.moreBtn.disabled = false; st.moreBtn.textContent = '加载更多回复'; }
        else st.moreBtn.style.display = 'none';
      }
    } catch (e) {
      if (S.cmt !== cmt || st.seq !== seq) return;
      st.loading = false; st.err = true;
      if (st.statusEl) st.statusEl.style.display = 'none';
      if (st.moreBtn) { st.moreBtn.style.display = ''; st.moreBtn.disabled = false; st.moreBtn.textContent = '回复加载失败，点击重试'; }
    }
  }

  function updateCommentsFooterUi(cmt) {
    const stEl = cmt.statusEl, more = cmt.moreBtn;
    if (!stEl || !more) return;
    if (!cmt.loaded) {
      if (cmt.error) { stEl.className = 'hg2-cmt-status hg2-cmt-err'; stEl.textContent = '评论加载失败，点击重试'; stEl.style.display = ''; }
      else { stEl.className = 'hg2-cmt-status'; stEl.textContent = '评论加载中…'; stEl.style.display = ''; }
      more.style.display = 'none';
      return;
    }
    if (cmt.items.length === 0 && !cmt.hasMore) { stEl.className = 'hg2-cmt-status'; stEl.textContent = cmt.error ? '评论加载失败，点击重试' : '暂无评论'; stEl.style.display = ''; more.style.display = 'none'; return; }
    if (cmt.loading) { stEl.className = 'hg2-cmt-status'; stEl.textContent = '评论加载中…'; stEl.style.display = ''; more.style.display = 'none'; return; }
    stEl.style.display = 'none';
    more.style.display = ''; more.disabled = false;
    if (cmt.error) { more.className = 'hg2-cmt-more hg2-cmt-err'; more.textContent = '评论加载失败，点击重试'; }
    else if (cmt.hasMore) { more.className = 'hg2-cmt-more'; more.textContent = '加载更多评论'; }
    else { more.className = 'hg2-cmt-more hg2-cmt-end'; more.textContent = '没有更多评论了'; more.disabled = true; }
  }

  function appendMainCard(cmt, item) {
    if (!cmt.listEl) return;
    try { cmt.listEl.insertBefore(makeMainCard(cmt, item), cmt.statusEl); } catch (e) { console.warn('[红果助手] 评论渲染失败', e); }
  }

  async function loadComments(cmt, offset) {
    if (cmt.loading) return;
    const seq = ++cmt.reqSeq;
    cmt.loading = true; cmt.error = '';
    updateCommentsFooterUi(cmt);
    try {
      const data = await commentApiGet('/api/pc/comments', { series_id: cmt.sid, group_id: cmt.vid, scope: 'episode', offset, count: 20 });
      if (S.cmt !== cmt || cmt.reqSeq !== seq) return;
      cmt.loading = false;
      const items = Array.isArray(data.items) ? data.items : [];
      cmt.total = Number(data.total_count) || cmt.total || 0;
      cmt.hasMore = !!data.has_more;
      cmt.nextOffset = Number(data.next_offset) || (offset + items.length);
      cmt.loaded = true;
      for (const item of items) {
        if (!item || item.id == null) continue;
        const key = String(item.id);
        if (cmt.seen.has(key)) continue;
        cmt.seen.add(key);
        cmt.items.push(item);
        appendMainCard(cmt, item);
      }
      updateCommentsFooterUi(cmt);
      // 评论接口返回的 total_count 是当前 App 集的评论总数：顺手同步到右下角互动栏，省得重复请求
      if (S.active && S.ep && String(S.ep.vid) === String(cmt.vid) && data.total_count != null && isFinite(Number(data.total_count))) {
        if (!S.social || String(S.social.vid) !== String(cmt.vid)) S.social = { vid: String(cmt.vid), commentTotal: null, diggCount: (S.ep.diggCount != null ? Number(S.ep.diggCount) : null) };
        if (!S.social.commentTotal || Number(data.total_count) > S.social.commentTotal) S.social.commentTotal = Number(data.total_count);
        syncSocialRail();
      }
    } catch (e) {
      if (S.cmt !== cmt || cmt.reqSeq !== seq) return;
      cmt.loading = false; cmt.error = (e && e.message) ? e.message : String(e);
      updateCommentsFooterUi(cmt);
    }
  }

  // 原生评论列表首次渲染出来后，把它的 section / article 克隆成模板；之后整块替换成自己的列表
  function structureComments(cmt) {
    cmt.scrollEl.textContent = '';
    let section = null;
    if (cmt.sectionTpl) {
      try {
        section = cmt.sectionTpl.cloneNode(true);
        const list = section.querySelector('[class*="pc-list"]');
        if (list) {
          list.textContent = '';
          list.appendChild(cmt.statusEl);
          list.appendChild(cmt.moreBtn);
          cmt.listEl = list;
          cmt.sectionEl = section;
        }
      } catch (e) { cmt.listEl = null; }
    }
    if (!cmt.listEl) {
      const wrap = document.createElement('div'); wrap.className = 'hg2-cmt-plain';
      wrap.appendChild(cmt.statusEl); wrap.appendChild(cmt.moreBtn);
      cmt.listEl = wrap; cmt.scrollEl.appendChild(wrap);
    } else {
      cmt.scrollEl.appendChild(section);
    }
    cmt.structured = true;
    for (const item of cmt.items) appendMainCard(cmt, item);
    updateCommentsFooterUi(cmt);
  }

  function createCommentState(sid, vid, nativeScroll) {
    const scrollEl = document.createElement('div');
    scrollEl.className = (nativeScroll.className || '') + ' hg2-cmt-scroll';
    scrollEl.setAttribute('data-hg2', 'cmt');
    const statusEl = document.createElement('div'); statusEl.className = 'hg2-cmt-status'; statusEl.textContent = '评论加载中…'; statusEl.setAttribute('data-hg-cmt', 'retry');
    const moreBtn = document.createElement('button'); moreBtn.type = 'button'; moreBtn.className = 'hg2-cmt-more'; moreBtn.setAttribute('data-hg-cmt', 'load-more'); moreBtn.style.display = 'none'; moreBtn.textContent = '加载更多评论';
    scrollEl.appendChild(statusEl); scrollEl.appendChild(moreBtn);
    const cmt = { sid, vid, scrollEl, nativeScroll: null, nativeDisplay: null, structured: false, template: null, sectionTpl: null, likeIcon: '', listEl: null, statusEl, moreBtn, items: [], seen: new Set(), nextOffset: 0, hasMore: false, total: 0, loaded: false, loading: false, error: '', reqSeq: 0, states: new Map() };
    scrollEl.addEventListener('click', (ev) => onCommentClick(ev, cmt));
    loadComments(cmt, 0);
    return cmt;
  }

  function onCommentClick(ev, cmt) {
    const t = ev.target && ev.target.closest ? ev.target.closest('[data-hg-cmt]') : null;
    if (!t || !cmt.scrollEl.contains(t)) return;
    ev.preventDefault(); ev.stopPropagation();
    const act = t.getAttribute('data-hg-cmt');
    const cid = t.getAttribute('data-cid');
    if (act === 'load-more' || act === 'retry') { if (cmt.loading) return; loadComments(cmt, cmt.items.length === 0 ? 0 : cmt.nextOffset); return; }
    if (act === 'reply') { showToast('网页版仅支持查看评论，回复请到 App 内操作', { duration: 2200 }); return; }
    const st = cid != null ? cmt.states.get(String(cid)) : null;
    if (!st) return;
    if (act === 'toggle') { expandReplies(cmt, st); return; }
    if (act === 'collapse') { collapseReplies(cmt, st); return; }
    if (act === 'replies-more') { if (st.loading || !st.expanded) return; fetchReplies(cmt, st, st.nextOffset || 0); return; }
  }

  function teardownComments(cmt) {
    if (!cmt) return;
    try { cmt.reqSeq++; } catch (e) {}
    try { if (cmt.scrollEl && cmt.scrollEl.parentNode) cmt.scrollEl.parentNode.removeChild(cmt.scrollEl); } catch (e) {}
    try { if (cmt.nativeScroll) cmt.nativeScroll.style.display = cmt.nativeDisplay || ''; } catch (e) {}
  }

  // 评论区 tab 不在前台（或面板被站点换成了别的页签内容）时，把自建的滚动容器摘下来并还原原生滚动容器的内联样式；
  // 否则 React 切换页签后不会认识我们多插进去的节点，它会留在面板里盖住选集按钮。
  function detachCommentsScroll(cmt) {
    if (!cmt) return;
    try { if (cmt.scrollEl && cmt.scrollEl.parentNode) cmt.scrollEl.parentNode.removeChild(cmt.scrollEl); } catch (e) {}
    try { if (cmt.nativeScroll && cmt.nativeScroll.style.display === 'none') cmt.nativeScroll.style.display = cmt.nativeDisplay || ''; } catch (e) {}
  }

  function syncAppComments() {
    if (!S.active || !S.ep) return;
    const vid = String(S.ep.vid || '');
    const sid = String(S.seriesId || getSeriesIdFromUrl() || '');
    if (!vid || !sid) return;
    let panel = null, nativeScroll = null, footer = null;
    try {
      panel = document.querySelector('div[class*="pc-comment-panel"]');
      if (!panel) { detachCommentsScroll(S.cmt); return; }
      const selTab = panel.querySelector('button[role="tab"][aria-selected="true"]');
      if (selTab && !/评论/.test(selTab.textContent || '')) { detachCommentsScroll(S.cmt); return; }
      nativeScroll = panel.querySelector('div[class*="pc-comment-scroll"]:not(.hg2-cmt-scroll)');
      footer = panel.querySelector('div[class*="pc-comment-footer"]');
    } catch (e) { return; }
    if (!nativeScroll || !footer) { detachCommentsScroll(S.cmt); return; }
    let cmt = S.cmt;
    if (!cmt || cmt.vid !== vid || cmt.sid !== sid) {
      if (cmt) teardownComments(cmt);
      cmt = createCommentState(sid, vid, nativeScroll);
      S.cmt = cmt;
    }
    if (cmt.nativeScroll !== nativeScroll) {
      if (cmt.nativeDisplay == null) cmt.nativeDisplay = nativeScroll.style.display || '';
      cmt.nativeScroll = nativeScroll;
    }
    if (nativeScroll.style.display !== 'none') nativeScroll.style.display = 'none';
    try {
      if (cmt.scrollEl.parentNode !== panel || cmt.scrollEl.nextElementSibling !== footer) panel.insertBefore(cmt.scrollEl, footer);
    } catch (e) { return; }
    if (!cmt.template) {
      let art = null, sec = null;
      try { art = nativeScroll.querySelector('article'); sec = nativeScroll.querySelector('section'); } catch (e) {}
      if (art) {
        cmt.template = art.cloneNode(true);
        const smallImg = cmt.template.querySelector('small img');
        if (smallImg) cmt.likeIcon = smallImg.getAttribute('src') || '';
        cmt.sectionTpl = sec ? sec.cloneNode(true) : null;
      }
    }
    if (cmt.template && !cmt.structured) structureComments(cmt);
  }

  // ===================== 站点标题 / 面包屑跟随 App 剧集 =====================
  // 站点路由与 React 状态仍停留在进入 App 模式前的免费集；这里只做 DOM 层展示同步，不改路由（站点路由遇到 6+ 集 URL 会 404）
  function syncSiteHeading() {
    if (!S.active || !S.ep) return;
    const label = '第' + S.ep.index + '集';
    try {
      const crumb = document.querySelector('span[class*="pc-current"]');
      if (crumb) {
        if (S.crumbOrig == null) S.crumbOrig = crumb.textContent || '';
        if (crumb.textContent !== label) crumb.textContent = label;
      }
    } catch (e) {}
    try {
      const t = document.title;
      if (/第\s*\d+\s*集/.test(t)) {
        if (S.titleOrig == null) S.titleOrig = t;
        const nt = t.replace(/第\s*\d+\s*集/, label);
        if (nt !== t) document.title = nt;
      }
    } catch (e) {}
  }

  function restoreSiteHeading() {
    let label = null;
    try { const idx = siteCurrentIndex(); if (idx) label = '第' + idx + '集'; } catch (e) {}
    if (!label && S.crumbOrig) { const m = String(S.crumbOrig).match(/第\s*\d+\s*集/); if (m) label = m[0]; }
    if (!label) label = '第1集';
    try {
      const crumb = document.querySelector('span[class*="pc-current"]');
      if (crumb && /第\s*\d+\s*集/.test(crumb.textContent || '')) crumb.textContent = label;
    } catch (e) {}
    try {
      const t = document.title;
      if (/第\s*\d+\s*集/.test(t)) {
        const nt = t.replace(/第\s*\d+\s*集/, label);
        if (nt !== t) document.title = nt;
      }
    } catch (e) {}
    S.crumbOrig = null; S.titleOrig = null;
  }

  // ===================== 注入样式 =====================
  function ensureStyle() {
    if (S.styleEl && S.styleEl.isConnected) return;
    const st = document.createElement('style');
    st.id = 'hg2-style';
    st.textContent = [
      // 画布不铺满整个 xgplayer 根节点，而是由 resizeCanvas() 精确对齐到原生 <video> 的盒子（避开右侧选集栏、底部控制栏和站点浮层）
      '.hg2-canvas{position:absolute;left:0;top:0;display:block;pointer-events:none;z-index:2;background:#000;opacity:0;transition:opacity .10s linear;}',
      '.hg2-badge{position:absolute;left:12px;top:10px;z-index:12;pointer-events:none;background:rgba(0,0,0,.55);color:#fff;font-size:12px;line-height:20px;padding:1px 9px;border-radius:10px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;letter-spacing:.2px;display:none;white-space:nowrap;}',
      '.hg2-badge.hg2-show{display:block;}',
      '.hg2-toast{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:13;max-width:78%;pointer-events:none;background:rgba(20,20,22,.88);color:#fff;font-size:13px;line-height:20px;padding:8px 16px;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.35);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;text-align:center;display:none;}',
      '.hg2-toast.hg2-show{display:block;}',
      '.hg2-toast.hg2-click{pointer-events:auto;cursor:pointer;}',
      // 清晰度菜单（App 源自建：点哪档精确切哪档，替代原先点一下自动循环切档）
      // pointer-events:auto 必须显式给：xgplayer 根节点本身常是 pointer-events:none（只给控制条子节点单独放开），否则菜单虽然看得见却全被穿透成点视频
      '.hg2-qmenu{position:absolute;z-index:15;min-width:112px;padding:6px 0;background:rgba(24,24,26,.94);border:1px solid rgba(255,255,255,.10);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.42);display:block;pointer-events:auto !important;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;user-select:none;}',
      '.hg2-qmenu .hg2-qmenu-item{display:flex !important;pointer-events:auto !important;align-items:center;justify-content:space-between;gap:14px;width:100% !important;height:auto !important;min-height:0 !important;box-sizing:border-box;padding:8px 14px !important;margin:0 !important;background:transparent !important;border:0 !important;border-radius:0 !important;color:rgba(255,255,255,.86) !important;font-family:inherit !important;font-size:13px !important;font-weight:400 !important;line-height:20px !important;text-align:left !important;white-space:nowrap;cursor:pointer;text-shadow:none !important;letter-spacing:normal !important;}',
      '.hg2-qmenu .hg2-qmenu-item:hover{background:rgba(255,255,255,.08) !important;color:#fff !important;}',
      '.hg2-qmenu .hg2-qmenu-item.hg2-qmenu-active{color:rgb(250,119,5) !important;font-weight:600 !important;}',
      '.hg2-qmenu .hg2-qmenu-item.hg2-qmenu-active::after{content:"\\2713";font-size:12px;line-height:1;margin-left:10px;}',
      '.hg2-qmenu .hg2-qmenu-tip{padding:9px 14px;font-size:12px !important;line-height:20px;color:rgba(255,255,255,.65);white-space:nowrap;text-align:center;font-family:inherit;}',
      '.hg2-qmenu .hg2-qmenu-tip.hg2-qmenu-err{color:rgb(250,119,5);cursor:pointer;}',
      'html.hg2-active div[class*="pc-backdrop"]:has(> div[class*="pc-login-dialog"]){display:none !important;}',
      // 选集高亮完全照搬站点原生激活态（实测：按钮底 rgba(250,119,5,.1)、圆角 8px；数字 rgb(250,119,5)、字重 500）
      // App 源正在播哪一集，就把原生激活态“挪”到哪一集；站点自己记住的旧集（进 App 模式前那一集）恢复成未选中样式
      'html.hg2-active button[class*="pc-episode"].hg2-ep-active{outline:none !important;background:rgba(250,119,5,.1) !important;border-radius:8px !important;}',
      'button[class*="pc-episode"].hg2-ep-active > span[class*="pc-episode-text"]{color:rgb(250,119,5) !important;font-weight:500 !important;}',
      'button[class*="pc-episode"].hg2-ep-active [class*="pc-lock-container"]{display:none !important;}',
      // 音量条悬停桥：宽屏布局下原生音量滑块底边距按钮顶边约 44px，鼠标上移经过空隙时 xgplayer 会判定 mouseleave 直接收起滑块。
      // 给音量按钮挂一个向上的透明热区（伪元素属于按钮本身，指针经空隙/滑块时不会离开按钮），滑块与图标置于热区之上保持可点可拖。
      '.xgplayer-volume::before{content:"";position:absolute;left:50%;bottom:0;width:84px;height:280px;transform:translateX(-50%);z-index:0;}',
      '.xgplayer-volume>.xgplayer-slider{z-index:1;}',
      '.xgplayer-volume>.xgplayer-icon{position:relative;z-index:1;}',
      'html.hg2-active button[class*="pc-episode"][class*="pc-episode-active"]:not(.hg2-ep-active){background:rgba(255,255,255,.08) !important;}',
      'html.hg2-active button[class*="pc-episode"][class*="pc-episode-active"]:not(.hg2-ep-active) > span[class*="pc-episode-text"]{color:rgb(255,255,255) !important;font-weight:400 !important;}',
      // App 模式隐藏站点顶栏“下载 APP”弹出的二维码气泡：它绝对定位悬浮在右侧面板之上，会挡住评论“加载更多”等按钮
      'html.hg2-active #desktop-download-popover,html.hg2-active [class*="pc-popover"][id*="download"]{display:none !important;}',
      // App 集评论接管：自有滚动容器沿用原生 scroll 类名，这里只补我们自建的少量节点样式
      '.hg2-cmt-scroll{display:block !important;flex:1 1 0% !important;min-height:0 !important;overflow-y:auto !important;padding-bottom:12px !important;}',
      '.hg2-cmt-scroll img.dragon-emoji{display:inline-block !important;width:17px !important;height:17px !important;margin:0 2px !important;vertical-align:-3px !important;object-fit:contain !important;}',
      '.hg2-cmt-scroll p[class*="pc-content"],.hg2-cmt-scroll p[class*="pc-replyContent"]{white-space:pre-wrap !important;word-break:break-word !important;overflow-wrap:anywhere !important;}',
      '.hg2-cmt-plain{padding:4px 0;}',
      '.hg2-cmt-more{display:block;width:100%;padding:14px 0 8px;margin:0;background:none;border:0;font:inherit;font-size:13px;line-height:20px;color:rgba(128,128,128,.95);cursor:pointer;text-align:center;}',
      '.hg2-cmt-more:hover{color:rgb(250,119,5);}',
      '.hg2-cmt-more[disabled]{cursor:default;opacity:.75;}',
      '.hg2-cmt-more.hg2-cmt-err,.hg2-cmt-status.hg2-cmt-err{color:rgb(250,119,5);}',
      '.hg2-cmt-status{padding:24px 0;text-align:center;font-size:13px;line-height:20px;color:rgba(128,128,128,.95);cursor:pointer;}',
      '.hg2-cmt-scroll .pc-toggle-ljobZX{cursor:pointer;}',
      '.hg2-cmt-scroll time{white-space:nowrap;}',
      // 右下角互动栏计数：App 模式下隐藏站点 React 原计数 span，并排显示脚本按 App 当前集算出的计数（回原生集时移除）
      '.hg2-rail-hide{display:none !important;}',
      '.hg2-rail-count{display:inline-block;}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
    S.styleEl = st;
  }

  // ===================== 原生播放器定位 =====================
  function getVideoRoot() {
    const root = document.querySelector('.xgplayer');
    if (!root) return { root: null, video: null };
    let video = root.querySelector('video');
    if (!video) video = document.querySelector('video');
    return { root, video };
  }

  // ===================== 叠加画布与渲染 =====================
  function ensureCanvas(root) {
    if (!root) return null;
    if (S.canvas && S.canvas.parentNode === root) return S.canvas;
    if (S.canvas && S.canvas.parentNode) S.canvas.parentNode.removeChild(S.canvas);
    const c = document.createElement('canvas');
    c.className = 'hg2-canvas';
    c.width = 2; c.height = 2;
    root.appendChild(c);
    S.canvas = c;
    S.canvasBox = null;
    S.useGL = initGL(c);
    if (!S.useGL) {
      S.ctx2d = c.getContext('2d');
      S.frameCanvas = document.createElement('canvas');
      S.frameCtx = S.frameCanvas.getContext('2d');
    }
    resizeCanvas();
    if (S.currentFrame) renderFrame(S.currentFrame);
    return c;
  }

  function initGL(canvas) {
    let gl = null;
    try {
      const attrs = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
      gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    } catch (e) { gl = null; }
    if (!gl) return false;
    const vsSrc = 'attribute vec2 aPos; varying vec2 vTex; void main(){ vTex = vec2((aPos.x + 1.0) * 0.5, (1.0 - aPos.y) * 0.5); gl_Position = vec4(aPos, 0.0, 1.0); }';
    const fsSrc = 'precision mediump float; varying vec2 vTex; uniform sampler2D uY; uniform sampler2D uU; uniform sampler2D uV; uniform int uFull; uniform int uMatrix; void main(){ float y = texture2D(uY, vTex).r; float cb = texture2D(uU, vTex).r - 0.5; float cr = texture2D(uV, vTex).r - 0.5; vec3 rgb; if (uFull == 1) { if (uMatrix == 1) { rgb = vec3(y + 1.5748 * cr, y - 0.187324 * cb - 0.468124 * cr, y + 1.8556 * cb); } else { rgb = vec3(y + 1.402 * cr, y - 0.344136 * cb - 0.714136 * cr, y + 1.772 * cb); } } else { float yy = 1.164383 * (y - 0.0627451); if (uMatrix == 1) { rgb = vec3(yy + 1.792741 * cr, yy - 0.213249 * cb - 0.532909 * cr, yy + 2.112402 * cb); } else { rgb = vec3(yy + 1.596027 * cr, yy - 0.391762 * cb - 0.812968 * cr, yy + 2.017232 * cb); } } gl_FragColor = vec4(clamp(rgb, 0.0, 1.0), 1.0); }';
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const info = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('shader compile: ' + info);
      }
      return sh;
    };
    try {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('program link failed');
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const mkTex = () => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      };
      const texY = mkTex(), texU = mkTex(), texV = mkTex();
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.uniform1i(gl.getUniformLocation(prog, 'uY'), 0);
      gl.uniform1i(gl.getUniformLocation(prog, 'uU'), 1);
      gl.uniform1i(gl.getUniformLocation(prog, 'uV'), 2);
      S.gl = gl;
      S.glProgram = prog;
      S.glTextures = { y: texY, u: texU, v: texV };
      S.glLoc = { full: gl.getUniformLocation(prog, 'uFull'), matrix: gl.getUniformLocation(prog, 'uMatrix') };
      return true;
    } catch (e) {
      console.warn('[红果助手] WebGL 初始化失败，改用 2D 渲染', e);
      return false;
    }
  }

  function uploadPlane(gl, tex, data, w, h) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array(data));
  }

  function renderFrame(frame) {
    if (!frame) return;
    if (S.useGL) {
      try { renderFrameGL(frame); return; } catch (e) { console.warn('[红果助手] WebGL 渲染失败，尝试 2D 回退', e); S.useGL = false; }
    }
    renderFrame2D(frame);
  }

  function renderFrameGL(frame) {
    const gl = S.gl, c = S.canvas;
    if (!gl || !c) throw new Error('no gl');
    if (c.width < 1 || c.height < 1) return;
    gl.useProgram(S.glProgram);
    gl.activeTexture(gl.TEXTURE0); uploadPlane(gl, S.glTextures.y, frame.y, frame.width, frame.height);
    gl.activeTexture(gl.TEXTURE1); uploadPlane(gl, S.glTextures.u, frame.u, frame.chromaW, frame.chromaH);
    gl.activeTexture(gl.TEXTURE2); uploadPlane(gl, S.glTextures.v, frame.v, frame.chromaW, frame.chromaH);
    gl.uniform1i(S.glLoc.full, frame.fullRange ? 1 : 0);
    gl.uniform1i(S.glLoc.matrix, frame.matrix | 0);
    gl.viewport(0, 0, c.width, c.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const fit = S.videoFit || 'contain';
    let vw, vh;
    if (fit === 'fill') { vw = c.width; vh = c.height; }
    else {
      const scale = (fit === 'cover' ? Math.max : Math.min)(c.width / frame.width, c.height / frame.height);
      vw = Math.max(1, Math.round(frame.width * scale));
      vh = Math.max(1, Math.round(frame.height * scale));
    }
    const vx = Math.round((c.width - vw) / 2);
    const vy = Math.round((c.height - vh) / 2);
    gl.viewport(vx, vy, vw, vh);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function renderFrame2D(frame) {
    if (!S.ctx2d || !S.frameCtx) return;
    const w = frame.width, h = frame.height;
    if (S.frameCanvas.width !== w || S.frameCanvas.height !== h) {
      S.frameCanvas.width = w; S.frameCanvas.height = h;
    }
    const y = new Uint8Array(frame.y), u = new Uint8Array(frame.u), v = new Uint8Array(frame.v);
    const img = S.frameCtx.createImageData(w, h);
    const out = img.data, cw = frame.chromaW;
    const full = frame.fullRange, bt709 = frame.matrix === 1;
    for (let j = 0; j < h; j++) {
      const cy = j >> 1;
      for (let i = 0; i < w; i++) {
        const yi = j * w + i, ci = cy * cw + (i >> 1);
        const cb = u[ci] - 128, cr = v[ci] - 128;
        let yy, r, g, b;
        if (full) {
          yy = y[yi];
          if (bt709) { r = yy + 1.5748 * cr; g = yy - 0.187324 * cb - 0.468124 * cr; b = yy + 1.8556 * cb; }
          else { r = yy + 1.402 * cr; g = yy - 0.344136 * cb - 0.714136 * cr; b = yy + 1.772 * cb; }
        } else {
          yy = 1.164383 * (y[yi] - 16);
          if (bt709) { r = yy + 1.792741 * cr; g = yy - 0.213249 * cb - 0.532909 * cr; b = yy + 2.112402 * cb; }
          else { r = yy + 1.596027 * cr; g = yy - 0.391762 * cb - 0.812968 * cr; b = yy + 2.017232 * cb; }
        }
        const k = (j * w + i) * 4;
        out[k] = r < 0 ? 0 : r > 255 ? 255 : r;
        out[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
        out[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
        out[k + 3] = 255;
      }
    }
    S.frameCtx.putImageData(img, 0, 0);
    const c = S.canvas, ctx = S.ctx2d;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
    const fit = S.videoFit || 'contain';
    let dw, dh;
    if (fit === 'fill') { dw = c.width; dh = c.height; }
    else {
      const s = (fit === 'cover' ? Math.max : Math.min)(c.width / w, c.height / h);
      dw = Math.round(w * s); dh = Math.round(h * s);
    }
    ctx.drawImage(S.frameCanvas, Math.round((c.width - dw) / 2), Math.round((c.height - dh) / 2), dw, dh);
  }

  // 画布盒子 = 原生 <video> 元素的实际盒子（相对 .xgplayer 根节点定位）。
  // 1～5 集原生播放时，站点把 <video> 放在左侧 920×589 区域（右侧是选集栏、下方是控制栏），
  // 所以 App 源画面必须也只占这个盒子，页面布局才和原生完全一致；全屏/窗口缩放时逐帧跟随。
  function resizeCanvas() {
    if (!S.canvas || !S.root) return;
    const rootRect = S.root.getBoundingClientRect();
    const video = S.video;
    let vr = video ? video.getBoundingClientRect() : null;
    if (!vr || vr.width < 2 || vr.height < 2) vr = rootRect;
    if (!vr || vr.width < 2 || vr.height < 2) return;
    const left = Math.round((vr.left - rootRect.left) * 100) / 100;
    const top = Math.round((vr.top - rootRect.top) * 100) / 100;
    const w = Math.round(vr.width * 100) / 100;
    const h = Math.round(vr.height * 100) / 100;
    const box = S.canvasBox;
    if (!box || box.left !== left || box.top !== top || box.w !== w || box.h !== h) {
      S.canvasBox = { left, top, w, h };
      const st = S.canvas.style;
      st.left = left + 'px'; st.top = top + 'px'; st.width = w + 'px'; st.height = h + 'px';
      // 跟随原生 video 的 object-fit（站点用 contain），画面位置、大小、黑边都与原生一致
      try { S.videoFit = (video && getComputedStyle(video).objectFit) || 'contain'; } catch (e) { S.videoFit = 'contain'; }
      if (S.currentFrame) renderFrame(S.currentFrame);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(2, Math.round(w * dpr));
    const ph = Math.max(2, Math.round(h * dpr));
    if (S.canvas.width !== pw || S.canvas.height !== ph) {
      S.canvas.width = pw; S.canvas.height = ph;
      if (S.currentFrame) renderFrame(S.currentFrame);
    }
  }

  function showCanvas() { if (S.canvas) S.canvas.style.opacity = '1'; }
  function hideCanvas() { if (S.canvas) S.canvas.style.opacity = '0'; }

  function chooseFrame(t) {
    const frames = S.frames;
    let best = null;
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].pts <= t + 0.025) best = frames[i];
      else break;
    }
    if (!best && frames.length) {
      const first = frames[0];
      if (first.pts - t < 0.25) best = first;
    }
    return best;
  }

  // ===================== 角标 / 提示 =====================
  function ensureBadge() {
    if (!S.root) return null;
    if (!S.badge) {
      const b = document.createElement('div');
      b.className = 'hg2-badge';
      S.badge = b;
    }
    if (S.badge.parentNode !== S.root) S.root.appendChild(S.badge);
    return S.badge;
  }

  function updateBadge(status) {
    if (!S.active) { hideBadge(); return; }
    const b = ensureBadge();
    if (!b) return;
    S.badgeStatus = status || '';
    const q = (S.actualQuality || S.quality || '').toUpperCase();
    let text = 'App 源';
    if (S.ep) text += ' · 第 ' + S.ep.index + ' 集';
    if (q) text += ' · ' + q;
    if (status) text += ' · ' + status;
    b.textContent = text;
    b.classList.add('hg2-show');
    clearTimeout(S.badgeTimer); S.badgeTimer = 0;
    if (!status) {
      // 加载/缓冲等状态实时显示；进入稳定播放后短暂保留再淡出，避免长期压住站点左上角的面包屑，视觉与 1～5 集原生播放一致
      S.badgeTimer = setTimeout(() => {
        if (S.active && !S.badgeStatus && S.badge) S.badge.classList.remove('hg2-show');
      }, 3200);
    }
  }

  function hideBadge() {
    clearTimeout(S.badgeTimer); S.badgeTimer = 0;
    if (S.badge) S.badge.classList.remove('hg2-show');
  }

  function showToast(text, opts) {
    opts = opts || {};
    if (!S.root) return;
    if (!S.toast) {
      const t = document.createElement('div');
      t.className = 'hg2-toast';
      t.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const fn = S.toastClick;
        if (fn) { hideToast(); try { fn(); } catch (e) {} }
      });
      S.toast = t;
    }
    if (S.toast.parentNode !== S.root) S.root.appendChild(S.toast);
    S.toast.textContent = text || '';
    S.toast.classList.add('hg2-show');
    S.toastClick = opts.onClick || null;
    S.toast.classList.toggle('hg2-click', !!opts.onClick);
    clearTimeout(S.toastTimer);
    if (opts.duration !== 0) S.toastTimer = setTimeout(() => hideToast(), opts.duration || 3000);
  }

  function hideToast() {
    clearTimeout(S.toastTimer);
    if (S.toast) { S.toast.classList.remove('hg2-show'); S.toast.classList.remove('hg2-click'); }
    S.toastClick = null;
  }

  // 把原生清晰度标签同步成 App 源实际清晰度
  function syncDefLabel() {
    if (!S.root) return;
    const el = S.root.querySelector('[data-pc-plugin="pcDefinitionText"] .xgplayer-pc-textbtn-inner') || S.root.querySelector('[data-pc-plugin="pcDefinitionText"]');
    if (!el) return;
    if (S.active) {
      const want = (S.actualQuality || S.quality || '').toUpperCase();
      if (want && el.textContent !== want) el.textContent = want;
    } else if (S.defOrigText != null && el.textContent !== S.defOrigText) {
      el.textContent = S.defOrigText;
    }
  }

  // ===================== 站点弹窗清理 =====================
  function closeGuideModal() {
    let nodes;
    try { nodes = document.querySelectorAll('div[class*="pc-content-active"]'); } catch (e) { return; }
    for (const n of nodes) {
      const r = n.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      const txt = n.textContent || '';
      const isLogin = /登录发现更多精彩|验证码登录|获取验证码/.test(txt);
      if (isLogin) { if (!S.active) continue; } // 脚本接管播放时顺手关掉站点弹出的登录引导；未接管时保留
      else if (!/扫码|下载红果|红果短剧App|海量热门/.test(txt)) continue;
      const btn = n.querySelector('button[class*="pc-close"]');
      if (btn) { try { btn.click(); } catch (e) {} }
    }
  }

  function closeQualityBubble() {
    if (!S.root || S.internalClick) return;
    const btn = S.root.querySelector('[class*="pc-quality-login-bubble"] button[class*="pc-quality-login-bubble-close"]');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    S.internalClick = true;
    try { btn.click(); } catch (e) {} finally { S.internalClick = false; }
  }

  // ===================== 解码调度 =====================
  function decodeAhead() {
    const r = (S.video && S.video.playbackRate) || 1;
    return Math.max(LOOKAHEAD, r * 1.0 + 0.6);
  }

  function startDecode(from) {
    if (!S.worker || !S.workerReady) return;
    const gen = ++S.gen;
    const dur = S.duration || 0;
    const until = Math.min(dur > 0 ? dur + 0.25 : 1e12, from + decodeAhead() + 1.0);
    S.frames = [];
    S.workerEof = false;
    S.extending = true;
    S.requestedUntil = until;
    S.decodeFrom = from;
    S.pendingSeekAt = -1;
    try { S.worker.postMessage({ type: 'start', gen, from, until }); } catch (e) {}
  }

  function pumpDecode() {
    if (!S.active || !S.worker || !S.workerReady || S.workerEof || S.extending) return;
    if (S.pendingSeekAt >= 0) return; // 有还没处理完的 seek：别再为旧位置续解，等 seek 停稳后统一重启
    const video = S.video;
    if (!video) return;
    const t = video.currentTime || 0;
    const target = t + decodeAhead();
    const lastPts = S.frames.length ? S.frames[S.frames.length - 1].pts : -1;
    if (lastPts >= target + 0.35) return;
    const dur = S.duration || 0;
    const base = Math.max(S.requestedUntil, target);
    const until = Math.min(dur > 0 ? dur + 0.25 : 1e12, base + 3.0);
    if (until <= S.requestedUntil + 0.01) return;
    S.requestedUntil = until;
    S.extending = true;
    try { S.worker.postMessage({ type: 'extend', gen: S.gen, until }); } catch (e) { S.extending = false; }
  }

  function ensureDecodeAt(t) {
    if (!S.active || !S.workerReady || !S.worker) return;
    if (S.extending && Math.abs(S.decodeFrom - t) < 0.08) return; // 已经在从附近位置解码
    const f = chooseFrame(t);
    if (f && f.pts >= t - 0.35 && f.pts <= t + 0.05) return; // 缓冲里已有准确帧
    startDecode(t);
  }

  function onWorkerMessage(ev, token) {
    if (token !== S.loadToken) return;
    const msg = ev.data || {};
    if (msg.type === 'meta') {
      onMeta(msg);
    } else if (msg.type === 'frame') {
      if (msg.gen !== S.gen) return;
      S.frames.push(msg);
      // 大多数情况帧是顺序到达的，仅在乱序时排序
      const n = S.frames.length;
      if (n > 1 && S.frames[n - 2].pts > msg.pts) S.frames.sort((a, b) => a.pts - b.pts);
    } else if (msg.type === 'chunkDone') {
      if (msg.gen !== S.gen) return;
      S.extending = false;
      S.workerEof = !!msg.eof;
      pumpDecode();
    } else if (msg.type === 'error') {
      if (msg.gen !== S.gen) return;
      S.extending = false;
      showToast('解码出错：' + (msg.message || '未知错误') + '（点击重试）', { duration: 0, onClick: retryCurrent });
    }
  }

  function onMeta(msg) {
    S.workerReady = true; S.workerEof = false; S.extending = false;
    S.vw = msg.width || 0; S.vh = msg.height || 0;
    S.trackDuration = Number(msg.duration) || 0;
    S.duration = S.trackDuration || (S.ep && S.ep.duration) || 0;
    if (!msg.hasAudio || !msg.audioM4a) {
      showToast('未找到可播放的音频轨（点击重试）', { duration: 0, onClick: retryCurrent });
      return;
    }
    let url = null;
    try { url = URL.createObjectURL(new Blob([msg.audioM4a], { type: 'audio/mp4' })); } catch (e) { url = null; }
    if (!url) { showToast('音频封装失败（点击重试）', { duration: 0, onClick: retryCurrent }); return; }
    const old = S.audioUrl;
    S.audioUrl = url;
    S.ready = true;
    S.startAt = Math.max(0, Math.min(S.startAt || 0, Math.max(0, S.duration - 0.25)));
    const video = S.video || getVideoRoot().video;
    if (video) {
      S.video = video;
      try { video.src = url; video.load(); } catch (e) { console.warn('[红果助手] 设置音频源失败', e); }
    }
    if (old && old !== url) { try { URL.revokeObjectURL(old); } catch (e) {} }
    startDecode(S.startAt);
    updateBadge();
  }

  // ===================== 原生 video 事件 =====================
  function clickPlay() {
    const root = S.root, video = S.video;
    if (!root || !video) return;
    if (video.ended) { try { video.currentTime = 0; } catch (e) {} }
    S.shieldPause = true;
    S.shieldUntil = performance.now() + 700;
    let btn = root.querySelector('.xgplayer-play');
    if (!btn || btn.getClientRects().length === 0) btn = root.querySelector('.xgplayer-replay') || root.querySelector('.xgplayer-start');
    if (btn) { try { btn.click(); } catch (e) {} }
    setTimeout(() => {
      if (!S.active || S.video !== video) return;
      if (video.paused && !video.ended && S.wantPlay) {
        S.shieldPause = true;
        S.shieldUntil = performance.now() + 700;
        try {
          const p = video.play();
          if (p && p.catch) p.catch((err) => {
            if (err && err.name === 'NotAllowedError') showToast('浏览器阻止了自动播放，请点击播放按钮', { duration: 3500 });
          });
        } catch (e) {}
      }
    }, 320);
  }

  function bindVideo(video) {
    if (!video || boundVideos.has(video)) return;
    boundVideos.add(video);
    video.addEventListener('play', () => {
      if (!S.active) return;
      S.wantPlay = true; S.stalled = false; S.started = true; S.shieldPause = false;
      if (S.badgeStatus) updateBadge();
    });
    video.addEventListener('pause', () => {
      if (!S.active) return;
      // 我们为了等缓冲主动暂停的：保持 wantPlay，帧到位后自动续播
      if (S.selfPause) { S.selfPause = false; return; }
      if (S.stalled) return;
      S.wantPlay = false;
    });
    video.addEventListener('seeked', () => {
      if (!S.active) return;
      if (S.video !== video) return;
      // 拖动进度条会高频触发 seeked：这里只记下目标位置，等停稳且解码线程空闲后再统一重启解码
      S.lastResumeTry = 0;
      S.pendingSeekAt = video.currentTime || 0;
      S.lastSeekEvent = performance.now();
      if (S.ready && S.audioUrl && video.src === S.audioUrl) { S.lastGoodTime = video.currentTime || 0; S.lastGoodAt = performance.now(); }
    });
    // timeupdate 约 4Hz，比 rAF 在后台/被遮挡时（可降到 1Hz）更密，用于尽量精确记录断源前的播放进度
    video.addEventListener('timeupdate', () => {
      if (!S.active || S.video !== video) return;
      if (S.ready && S.audioUrl && video.src === S.audioUrl && !video.paused && !video.ended) {
        const ct = video.currentTime || 0;
        if (ct >= (S.lastGoodTime || 0) - 0.5) { S.lastGoodTime = ct; S.lastGoodAt = performance.now(); }
      }
    });
    video.addEventListener('loadedmetadata', () => {
      if (!S.active || S.video !== video) return;
      if (isFinite(video.duration) && video.duration > 0) S.duration = video.duration;
      if (S.startAt > 0.05 && Math.abs(video.currentTime - S.startAt) > 0.25) {
        try { video.currentTime = S.startAt; } catch (e) {}
      }
    });
    video.addEventListener('durationchange', () => {
      if (!S.active || S.video !== video) return;
      if (isFinite(video.duration) && video.duration > 0) S.duration = video.duration;
    });
    video.addEventListener('ended', () => {
      if (!S.active || S.video !== video) return;
      onEnded();
    });
    video.addEventListener('error', () => {
      if (!S.active || S.video !== video) return;
      const err = video.error;
      console.warn('[红果助手] 原生音频播放出错', err && err.message);
      showToast('音频播放出错' + (err && err.code ? '（代码 ' + err.code + '）' : '') + '（点击重试）', { duration: 0, onClick: retryCurrent });
    });
  }

  function onEnded() {
    if (!S.active) return;
    const n = adjacentEp(1);
    if (n) {
      showToast('自动播放下一集：第 ' + n.index + ' 集', { duration: 1800 });
      loadEpisode(n, { autoplay: true, startAt: 0 });
    } else {
      showToast('已经是最后一集了', { duration: 2500 });
    }
  }

  function adjacentEp(delta) {
    if (!S.detail || !S.ep) return null;
    const eps = S.detail.eps;
    const pos = eps.findIndex((e) => e.vid === S.ep.vid);
    if (pos < 0) return null;
    return eps[pos + delta] || null;
  }

  // App 模式自检：原生 xgplayer 在媒体报错自愈 / 重载时会把它自己的 HLS 地址写回同一个 <video>，
  // 表现为画面还在、标题/选集/互动栏仍是 App 集，但声音没了、blob 源变成原生源、时间停住。
  // 这里一旦发现源被改写就锁回我们的 M4A，并从被改写前的位置续播（带 1.2s 节流，避免与站点反复抢源）。
  function healAppAudioSource() {
    if (!S.active || !S.ready || !S.audioUrl) return;
    const video = S.video;
    if (!video || video !== S.video) return;
    if (video.src === S.audioUrl) return;
    const now = performance.now();
    if (now - (S.audioHealAt || 0) < 1200) return;
    S.audioHealAt = now;
    const dur = S.duration || 0;
    // 源被重置时 currentTime 往往已经被清零，改用最后一次正常播放时记录的进度续播
    const fallbackAt = Math.max(0, Number(video.currentTime) || 0);
    const tracked = Number(S.lastGoodTime) || 0;
    const at = Math.max(0, Math.min(tracked > 0.05 ? tracked : fallbackAt, dur > 0.25 ? dur - 0.25 : 0));
    const wasPlaying = S.wantPlay || !video.paused;
    S.startAt = at;
    S.selfPause = true;
    try { video.pause(); } catch (e) {}
    S.selfPause = false;
    S.shieldPause = true; S.shieldUntil = now + 1600;
    S.autoplayWanted = wasPlaying;
    S.wantPlay = wasPlaying;
    S.stalled = wasPlaying;
    S.started = true;
    S.healResume = wasPlaying;
    S.healPlayingSince = 0;
    S.lastResumeTry = 0;
    S.pendingSeekAt = -1;
    try { video.src = S.audioUrl; video.load(); } catch (e) {}
    ensureDecodeAt(at);
    console.warn('[红果助手] 原生播放器改写了音频源，已锁回 App 音频并从 ' + at.toFixed(2) + 's 续播');
  }

  function retryCurrent() {
    if (S.ep) loadEpisode(S.ep, { autoplay: true, startAt: S.startAt || 0 });
  }

  // ===================== 右下角互动栏计数（跟随 App 当前集） =====================
  // 站点 SSR 的“评论 / 点赞”数字挂在原生免费集上；脚本切到 App 集后站点不会重取互动数据，
  // 这里用 App 详情里的当前集点赞数 + pc/comments 返回的当前集评论总数重写这两个按钮的可见数字。
  // 收藏是整部剧的 series_favorite_count（与集无关），保持原生不动。
  const railCountFmt = (function () {
    try { return new Intl.NumberFormat('zh-CN', { notation: 'compact', maximumFractionDigits: 1 }); } catch (e) { return null; }
  })();

  function fmtRailCount(n, fallback) {
    if (n == null || n === '') return fallback || '';
    const v = Number(n);
    if (!isFinite(v) || v < 0) return fallback || '';
    try { if (railCountFmt) return railCountFmt.format(v); } catch (e) {}
    return v >= 10000 ? (Math.round(v / 1000) / 10) + '万' : String(v);
  }

  function syncSocialRail() {
    if (!S.active || !S.ep) return;
    let btns;
    try { btns = Array.from(document.querySelectorAll('div[class*="pc-social"] button[aria-label="评论"],div[class*="pc-social"] button[aria-label="点赞"]')); } catch (e) { return; }
    if (!btns.length) return;
    const sameVid = S.social && String(S.social.vid) === String(S.ep.vid);
    const cmtTotal = sameVid && S.social.commentTotal != null ? S.social.commentTotal : (S.ep.commentCount != null ? S.ep.commentCount : null);
    const diggTotal = sameVid && S.social.diggCount != null ? S.social.diggCount : (S.ep.diggCount != null ? S.ep.diggCount : null);
    for (const btn of btns) {
      const isLike = btn.getAttribute('aria-label') === '点赞';
      const val = isLike ? diggTotal : cmtTotal;
      const text = fmtRailCount(val, '');
      if (!text) continue;
      const spans = Array.from(btn.children).filter((x) => x.tagName === 'SPAN');
      let mine = spans.find((x) => x.classList.contains('hg2-rail-count')) || null;
      const orig = spans.find((x) => x !== mine && !x.classList.contains('hg2-rail-count')) || null;
      if (!orig && !mine) continue; // 结构还没就绪（例如表情/懒加载占位），下一轮再试
      if (orig && !orig.classList.contains('hg2-rail-hide')) orig.classList.add('hg2-rail-hide');
      if (!mine && orig) {
        mine = document.createElement('span');
        mine.className = 'hg2-rail-count';
        orig.insertAdjacentElement('afterend', mine);
      }
      if (!mine) continue;
      if (mine.textContent !== text) mine.textContent = text;
      if (mine.getAttribute('data-hg2-count') !== String(val)) {
        mine.setAttribute('data-hg2-count', String(val));
        btn.setAttribute('data-hg2-rail', isLike ? 'like' : 'comment');
      }
    }
  }

  function clearSocialRail() {
    try {
      for (const el of Array.from(document.querySelectorAll('.hg2-rail-count'))) { if (el.parentNode) el.parentNode.removeChild(el); }
      for (const el of Array.from(document.querySelectorAll('.hg2-rail-hide'))) el.classList.remove('hg2-rail-hide');
      for (const el of Array.from(document.querySelectorAll('button[data-hg2-rail]'))) el.removeAttribute('data-hg2-rail');
    } catch (e) {}
  }

  async function fetchRailTotal(vid) {
    const seriesId = String(S.seriesId || getSeriesIdFromUrl() || '');
    if (!seriesId || !vid) return;
    const seq = ++S.railSeq;
    try {
      const data = await commentApiGet('/api/pc/comments', { series_id: seriesId, group_id: vid, scope: 'episode', offset: 0, count: 20 });
      if (seq !== S.railSeq) return;
      if (!S.active || !S.ep || String(S.ep.vid) !== String(vid) || !S.social || String(S.social.vid) !== String(vid)) return;
      if (data.total_count == null) return;
      const total = Number(data.total_count);
      if (!isFinite(total) || total < 0) return;
      if (S.social.commentTotal == null || total > S.social.commentTotal) S.social.commentTotal = total;
      syncSocialRail();
    } catch (e) { /* 评论接口失败时保留 App 详情里的 comment_count 兜底 */ }
  }

  // ===================== 每帧渲染 =====================
  function tick() {
    S.rafId = 0;
    if (!S.active) return;
    S.rafId = requestAnimationFrame(tick);
    try { tickBody(); } catch (e) { console.warn('[红果助手] 渲染循环异常', e); }
  }

  function tickBody() {
    const { root, video } = getVideoRoot();
    if (!root || !video) return;
    if (root !== S.root || video !== S.video) {
      const rootChanged = root !== S.root;
      S.root = root; S.video = video;
      bindVideo(video);
      if (rootChanged || !S.canvas || S.canvas.parentNode !== root) {
        ensureCanvas(root);
        if (S.badge) root.appendChild(S.badge);
        if (S.toast) root.appendChild(S.toast);
      }
      if (S.audioUrl && video.src !== S.audioUrl) {
        try { video.src = S.audioUrl; video.load(); } catch (e) {}
      }
    }
    if (S.canvas && S.canvas.parentNode !== root) root.appendChild(S.canvas);
    healAppAudioSource();
    resizeCanvas();
    applyVolumePref(video);

    const t = video.currentTime || 0;
    // 记录“最后一次确认播放正常”的进度与时间：原生播放器改写源时会先把 currentTime 清零，自愈只能靠这份记录续播
    if (S.ready && S.audioUrl && video.src === S.audioUrl && !video.paused && !video.ended) {
      S.lastGoodTime = t; S.lastGoodAt = performance.now();
    }
    const f = chooseFrame(t);
    const accurate = !!(f && f.pts >= t - 0.35);
    if (accurate && f !== S.currentFrame) {
      S.currentFrame = f;
      renderFrame(f);
      showCanvas();
    }

    // 丢弃过旧帧（保留最近约 1 秒，供小范围回拖）
    if (S.frames.length > 1) {
      const keepFrom = t - 1.0;
      let cut = 0;
      while (cut < S.frames.length - 1 && S.frames[cut].pts < keepFrom) cut++;
      if (cut > 0) S.frames.splice(0, cut);
    }

    // 缓冲不足时自动暂停原生时间轴，帧到位后自动续播，避免音画不同步
    const now = performance.now();
    if (S.shieldPause && now > S.shieldUntil) S.shieldPause = false;
    const playing = !video.paused && !video.ended;
    if (playing && S.ready) {
      if (!accurate) {
        S.healPlayingSince = 0;
        if (!S.stalled) { S.stalled = true; updateBadge('缓冲中'); }
        S.selfPause = true;
        try { video.pause(); } catch (e) {}
      } else if (S.healResume) {
        // 自愈后必须连续播稳 0.7s 才撤掉恢复闸；期间被站点游客拦截 pause 打断就继续每 350ms 重试
        if (!S.healPlayingSince) S.healPlayingSince = now;
        else if (now - S.healPlayingSince > 700) { S.healResume = false; S.healPlayingSince = 0; }
      }
    } else if (S.ready) {
      if (S.healResume) S.healPlayingSince = 0;
      if (S.autoplayWanted && !S.started) {
        // 首帧解码出足够缓冲后自动开播；被播放器/浏览器拒绝时每 450ms 重试，直到真正开始播放
        const lastPts = S.frames.length ? S.frames[S.frames.length - 1].pts : -1;
        if (accurate && lastPts - t >= 0.35 && now - S.lastResumeTry >= 450) {
          S.lastResumeTry = now; S.wantPlay = true;
          clickPlay();
        }
      } else if ((S.stalled || S.healResume) && (S.wantPlay || S.healResume) && accurate && now - S.lastResumeTry >= 350) {
        // 只发续播请求；真正的 'play' 事件才会清掉 stalled
        S.wantPlay = true;
        S.lastResumeTry = now;
        clickPlay();
      }
    }

    // 拖动进度条停稳后再重启解码：合并高频 seeked，避免解码线程排队重复解同一段
    if (S.pendingSeekAt >= 0 && !S.extending && now - S.lastSeekEvent >= 180) {
      const target = S.pendingSeekAt;
      S.pendingSeekAt = -1;
      ensureDecodeAt(target);
    }

    pumpDecode();

    S.tickCount++;
    if (S.tickCount % 15 === 0) {
      syncDefLabel();
      syncSiteHeading();
      markActiveButton();
    }
    if (S.tickCount % 30 === 0) {
      closeGuideModal();
      closeQualityBubble();
    }
    if (S.tickCount % 6 === 0) { syncAppComments(); syncSocialRail(); }
  }

  // ===================== 剧集列表与按钮 =====================
  function epIndexFromButton(btn) {
    if (!btn) return 0;
    const label = btn.getAttribute('aria-label') || '';
    const m = label.match(/第\s*(\d+)\s*集/);
    if (m) return Number(m[1]);
    const txt = (btn.textContent || '').replace(/\s+/g, '');
    const m2 = txt.match(/^\d+/);
    if (m2) return Number(m2[0]);
    return 0;
  }

  function siteCurrentIndex() {
    // 站点自己的“当前集”＝选集栏里带原生激活类的按钮（App 模式下脚本只用 CSS 压住它的样式，类名仍在，React 也一直认它是当前集）
    const b = document.querySelector('button[class*="pc-episode"][class*="pc-episode-active"]');
    const i = epIndexFromButton(b);
    if (i) return i;
    const vid = getVidFromUrl();
    if (vid && S.detail && S.seriesId === getSeriesIdFromUrl()) {
      const norm = (v) => String(v == null ? '' : v).replace(/^v\d+_/, '');
      const ep = S.detail.eps.find((e) => String(e.vid) === String(vid) || norm(e.vid) === norm(vid));
      if (ep) return ep.index;
    }
    return 0;
  }

  function markButtons(detail) {
    const btns = document.querySelectorAll('button[class*="pc-episode"]');
    for (const btn of btns) {
      const idx = epIndexFromButton(btn);
      if (idx > FREE_LIMIT) {
        if (btn.getAttribute('data-hg2-app') !== '1') {
          btn.setAttribute('data-hg2-app', '1');
          btn.title = '红果助手：点击用 App 免费源播放';
        }
      }
    }
    markActiveButton();
  }

  function markActiveButton() {
    let btns;
    try { btns = document.querySelectorAll('button[class*="pc-episode"]'); } catch (e) { return; }
    for (const btn of btns) {
      const on = S.active && S.ep && epIndexFromButton(btn) === S.ep.index;
      if (btn.classList.contains('hg2-ep-active') !== !!on) btn.classList.toggle('hg2-ep-active', !!on);
    }
  }

  // ===================== 详情与加载 =====================
  async function ensureDetail(seriesId) {
    seriesId = String(seriesId);
    if (S.seriesId === seriesId && S.detail) return S.detail;
    if (S.seriesId === seriesId && S.detailPromise) return S.detailPromise;
    S.seriesId = seriesId;
    const p = getSeriesDetail(seriesId).then((d) => {
      if (S.seriesId === seriesId) S.detail = d;
      return d;
    });
    S.detailPromise = p;
    p.catch(() => { if (S.detailPromise === p) S.detailPromise = null; });
    return p;
  }

  async function downloadBuffer(url, token) {
    // 优先走页面 fetch：CDN 允许跨域，302 到动态节点也能直接跟随；GM_xmlhttpRequest 作为后备。
    try {
      const resp = await fetch(url, { method: 'GET', headers: { 'Accept': 'video/mp4,video/*;q=0.9,*/*;q=0.8', 'Range': 'bytes=0-' }, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const buf = await resp.arrayBuffer();
      if (token !== S.loadToken) throw new Error('cancelled');
      if (buf && buf.byteLength) return buf;
    } catch (e) {
      if (token !== S.loadToken) throw new Error('cancelled');
      console.warn('[红果助手] 页面直连 CDN 失败，尝试 GM_xmlhttpRequest 后备：', e && e.message ? e.message : e);
    }
    const r = await gmReq({ method: 'GET', url, headers: { 'Accept': 'video/mp4,video/*;q=0.9,*/*;q=0.8', 'Range': 'bytes=0-' }, responseType: 'arraybuffer', timeout: 180000 });
    if (token !== S.loadToken) throw new Error('cancelled');
    const buf = r.response;
    if (buf instanceof ArrayBuffer) return buf;
    if (buf && buf.buffer instanceof ArrayBuffer) return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    throw new Error('视频下载返回类型异常');
  }

  async function loadEpisode(ep, opts) {
    opts = opts || {};
    const token = ++S.loadToken;
    const gen = ++S.gen;
    closeQualityMenu();
    const prevVid = S.ep && S.ep.vid;
    S.ep = ep;
    cancelEpisodeRestore();
    // 剧集记忆：只要脚本开始加载某一集（点选集 / 滚轮 / 自动连播 / 切清晰度重载），就把它记成这部剧的最后观看集
    const memSid = S.seriesId || getSeriesIdFromUrl();
    rememberEpisode(memSid, ep.index, ep.vid);
    markLiveSeries(memSid);
    S.wheelAcc = 0;
    // 互动栏计数切到当前 App 集（点赞先取 App 详情，评论总数异步取 pc/comments；收藏保持原生整剧值）
    S.social = { vid: String(ep.vid), commentTotal: null, diggCount: (ep.diggCount != null && isFinite(Number(ep.diggCount)) ? Number(ep.diggCount) : null) };
    S.railSeq++;
    syncSocialRail();
    fetchRailTotal(String(ep.vid));
    syncSiteHeading();
    if (S.cmt && String(S.cmt.vid) !== String(ep.vid)) { teardownComments(S.cmt); S.cmt = null; }
    S.autoplayWanted = opts.autoplay !== false;
    S.started = false; S.stalled = false; S.wantPlay = false; S.selfPause = false; S.lastResumeTry = 0; S.shieldPause = false; S.shieldUntil = 0;
    S.audioHealAt = 0; S.lastGoodTime = 0; S.lastGoodAt = 0; S.healResume = false; S.healPlayingSince = 0;
    S.startAt = Math.max(0, Number(opts.startAt) || 0);
    S.frames = []; S.currentFrame = null;
    S.ready = false; S.workerReady = false; S.workerEof = false; S.extending = false; S.requestedUntil = 0; S.decodeFrom = -1;
    S.pendingSeekAt = -1; S.lastSeekEvent = 0;
    S.trackDuration = 0;
    S.duration = ep.duration || 0;
    S.actualQuality = '';
    hideToast();
    if (S.worker) { try { S.worker.terminate(); } catch (e) {} S.worker = null; }
    const video = S.video;
    if (video && !video.paused) { S.selfPause = true; try { video.pause(); } catch (e) { S.selfPause = false; } }
    hideCanvas();
    updateBadge('加载中');
    markActiveButton();
    try {
      let info = await getPlayInfo(S.seriesId, ep, S.quality);
      if (token !== S.loadToken) return;
      applyActualQuality(info.definition);
      updateBadge('下载中');
      let ab = null, lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) {
          updateBadge('重试 ' + (attempt + 1) + '/3');
          info = await getPlayInfo(S.seriesId, ep, S.quality, true);
          if (token !== S.loadToken) return;
          applyActualQuality(info.definition);
        }
        try {
          ab = await downloadBuffer(info.url, token);
          lastErr = null;
          break;
        } catch (e) {
          if (e && e.message === 'cancelled') throw e;
          lastErr = e;
          if (attempt < 2) await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
        }
      }
      if (!ab) throw lastErr || new Error('视频下载失败');
      if (token !== S.loadToken) return;
      let buffer = ab;
      if (info.encrypt) {
        if (!info.spade_a) throw new Error('该视频流已加密，但缺少解密参数');
        updateBadge('解密中');
        const key = audioSpadeKey(info.spade_a);
        const plain = await manjuCencDecrypt(ab, key);
        buffer = plain.buffer.slice(plain.byteOffset, plain.byteOffset + plain.byteLength);
        if (token !== S.loadToken) return;
      }
      updateBadge('解析中');
      const w = new Worker(getWorkerUrl(), { type: 'module' });
      S.worker = w;
      w.onmessage = (ev) => onWorkerMessage(ev, token);
      w.onerror = (e) => {
        if (token !== S.loadToken) return;
        showToast('解码线程启动失败：' + (e.message || '未知错误') + '（点击重试）', { duration: 0, onClick: retryCurrent });
      };
      w.postMessage({ type: 'init', gen, buffer }, [buffer]);
    } catch (e) {
      if (token !== S.loadToken) return;
      if (e && e.message === 'cancelled') return;
      showToast('加载失败：' + (e && e.message ? e.message : e) + '（点击重试）', { duration: 0, onClick: retryCurrent });
    }
  }

  // ===================== 进入 / 退出 App 模式 =====================
  function enterAppMode() {
    const { root, video } = getVideoRoot();
    S.active = true;
    ensureStyle();
    if (root && video) {
      S.root = root; S.video = video;
      bindVideo(video);
      ensureCanvas(root);
      const defEl = root.querySelector('[data-pc-plugin="pcDefinitionText"] .xgplayer-pc-textbtn-inner');
      if (defEl && S.defOrigText == null) S.defOrigText = defEl.textContent;
      updateBadge();
    }
    document.documentElement.classList.add('hg2-active');
    S.tickCount = 0;
    S.wheelAcc = 0;
    if (!S.rafId) S.rafId = requestAnimationFrame(tick);
  }

  function deactivateAppMode() {
    if (!S.active && !S.worker) return;
    S.loadToken++; S.gen++;
    closeQualityMenu();
    S.active = false;
    // 注意：这里不清 sessionStorage 里的 App 标记。pagehide（刷新/离开）也会走到 deactivateAppMode，
    // 若在此清除，同一标签页刷新后地址栏还停在原生免费集 vid 时就会丢掉“刚才在看 App 集”的信息。
    // 真正由 App 模式切回原生免费集时，由 onDocClick / checkRoute 在对应分支里 clearLiveSeries()。
    // 回原生免费集：撤掉互动栏计数改写，露出站点 React 自己的数值
    S.railSeq++;
    S.social = null;
    clearSocialRail();
    clearTimeout(S.cmtRefreshTimer); S.cmtRefreshTimer = 0;
    if (S.cmt) { teardownComments(S.cmt); S.cmt = null; }
    if (S.rafId) { cancelAnimationFrame(S.rafId); S.rafId = 0; }
    if (S.worker) { try { S.worker.terminate(); } catch (e) {} S.worker = null; }
    S.workerReady = false; S.workerEof = false; S.extending = false; S.ready = false; S.started = false; S.autoplayWanted = false; S.wantPlay = false; S.stalled = false; S.selfPause = false; S.shieldPause = false; S.shieldUntil = 0; S.audioHealAt = 0;
    S.frames = []; S.currentFrame = null; S.ep = null; S.actualQuality = '';
    if (S.audioUrl) { try { URL.revokeObjectURL(S.audioUrl); } catch (e) {} S.audioUrl = null; }
    hideCanvas(); hideBadge(); hideToast();
    document.documentElement.classList.remove('hg2-active');
    restoreSiteHeading();
    syncDefLabel();
    S.defOrigText = null;
    markActiveButton();
    S.root = null; S.video = null;
    S.wheelAcc = 0;
  }

  async function activateEpisode(index, opts) {
    opts = opts || {};
    const seriesId = getSeriesIdFromUrl();
    if (!seriesId) return;
    try {
      if (!S.active) {
        // 先挂上 canvas/循环，再异步取详情，点击后立刻有视觉反馈
        enterAppMode();
      }
      const detail = await ensureDetail(seriesId);
      if (String(getSeriesIdFromUrl()) !== String(seriesId)) return;
      markButtons(detail);
      const ep = detail.eps.find((e) => e.index === index) || detail.eps[index - 1];
      if (!ep) throw new Error('未找到第 ' + index + ' 集');
      if (S.active && S.ep && S.ep.vid === ep.vid && S.worker) return;
      if (!S.active) enterAppMode();
      await loadEpisode(ep, { autoplay: opts.autoplay !== false, startAt: 0 });
    } catch (e) {
      if (!S.active) enterAppMode();
      showToast('无法加载 App 源：' + (e && e.message ? e.message : e) + '（点击重试）', { duration: 0, onClick: () => activateEpisode(index, opts) });
    }
  }

  // 把“实际拿到的清晰度”记为当前档位并写入 localStorage：下一集 / 下一个视频都按这个档位请求
  function applyActualQuality(def) {
    const q = normalizeQuality(def);
    if (q) {
      S.actualQuality = q;
      if (q !== S.quality) S.quality = q;
      savePref(LS_QUALITY, q);
    } else {
      S.actualQuality = S.quality;
    }
  }

  // ===================== 清晰度菜单（点哪档切哪档） =====================
  function closeQualityMenu() {
    S.qmenuSeq++;
    if (S.qmenu) { try { S.qmenu.remove(); } catch (e) {} S.qmenu = null; }
  }

  function positionQualityMenu() {
    const menu = S.qmenu, root = S.root;
    if (!menu || !root) return;
    const btn = root.querySelector('[data-pc-plugin="pcDefinitionText"]');
    if (!btn) return;
    const rr = root.getBoundingClientRect(), br = btn.getBoundingClientRect();
    if (rr.width < 10 || br.width < 2) return;
    const mw = menu.offsetWidth || 112;
    const left = Math.max(8, Math.min(rr.width - mw - 8, br.right - rr.left - mw));
    menu.style.left = Math.round(left) + 'px';
    menu.style.bottom = Math.round(Math.max(8, rr.bottom - br.top + 10)) + 'px';
  }

  function ensureQualityMenu() {
    if (S.qmenu && S.qmenu.parentNode === S.root) return S.qmenu;
    if (S.qmenu) { try { S.qmenu.remove(); } catch (e) {} S.qmenu = null; }
    if (!S.root) return null;
    try { if (getComputedStyle(S.root).position === 'static') S.root.style.position = 'relative'; } catch (e) {}
    const m = document.createElement('div');
    m.className = 'hg2-qmenu';
    m.setAttribute('role', 'menu');
    m.setAttribute('aria-label', '清晰度');
    // 菜单挂在 xgplayer 根节点内部：屏蔽 pointer/mouse 冒泡，免得触发播放器的拖拽/点击手势
    m.addEventListener('mousedown', (e) => { e.stopPropagation(); });
    m.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    m.addEventListener('dblclick', (e) => { e.stopPropagation(); });
    S.root.appendChild(m);
    S.qmenu = m;
    return m;
  }

  async function fillQualityMenu(ep) {
    const m = S.qmenu;
    if (!m || !ep) return;
    const seq = ++S.qmenuSeq;
    m.textContent = '';
    const loading = document.createElement('div');
    loading.className = 'hg2-qmenu-tip';
    loading.textContent = '正在获取清晰度…';
    m.appendChild(loading);
    positionQualityMenu();
    let qualities = [];
    try {
      qualities = await getPlayableQualities(S.seriesId, ep);
    } catch (e) {
      if (seq !== S.qmenuSeq || S.qmenu !== m) return;
      m.textContent = '';
      const err = document.createElement('div');
      err.className = 'hg2-qmenu-tip hg2-qmenu-err';
      err.textContent = '获取失败，点击重试';
      err.title = String((e && e.message) || e);
      m.appendChild(err);
      positionQualityMenu();
      return;
    }
    if (seq !== S.qmenuSeq || S.qmenu !== m) return;
    const cur = normalizeQuality(S.actualQuality || S.quality);
    // 只列出这一集 App 接口真实提供的档位（由高到低），点哪档就精确请求哪档
    const list = qualities.slice().filter((q) => QUALITY_RANK[q] != null).sort((a, b) => QUALITY_RANK[a] - QUALITY_RANK[b]).reverse();
    m.textContent = '';
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'hg2-qmenu-tip';
      empty.textContent = '暂无可用清晰度';
      m.appendChild(empty);
      positionQualityMenu();
      return;
    }
    for (const q of list) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'hg2-qmenu-item' + (q === cur ? ' hg2-qmenu-active' : '');
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', q === cur ? 'true' : 'false');
      item.setAttribute('data-q', q);
      item.textContent = q.toUpperCase();
      m.appendChild(item);
    }
    positionQualityMenu();
  }

  function toggleQualityMenu() {
    if (!S.active || !S.root || !S.ep) return;
    if (S.qmenu) { closeQualityMenu(); return; }
    const m = ensureQualityMenu();
    if (!m) return;
    fillQualityMenu(S.ep);
  }

  function retryQualityMenu() {
    if (!S.active || !S.ep) return;
    if (!S.qmenu) ensureQualityMenu();
    fillQualityMenu(S.ep);
  }

  // 点哪档按哪档重新加载（保留当前播放进度），不再自动循环；成功后由 applyActualQuality 记住实际档位
  function chooseQuality(q) {
    q = normalizeQuality(q);
    if (!q || QUALITY_RANK[q] == null) return;
    const fromMenu = !!S.qmenu;
    closeQualityMenu();
    if (!S.active || !S.ep) { S.quality = q; savePref(LS_QUALITY, q); return; }
    const cur = normalizeQuality(S.actualQuality || S.quality);
    if (q === cur) {
      if (fromMenu) showToast('当前清晰度：' + q.toUpperCase(), { duration: 1100 });
      return;
    }
    const video = S.video;
    const t = video ? video.currentTime : 0;
    S.quality = q;
    savePref(LS_QUALITY, q);
    showToast('切换清晰度：' + q.toUpperCase(), { duration: 1400 });
    loadEpisode(S.ep, { autoplay: true, startAt: t });
  }

  // ===================== 点击接管 =====================
  function onDocClick(ev) {
    if (S.internalClick) return;
    // 右侧页签切换后尽快同步评论区接管状态。不依赖 rAF：窗口被遮挡或切到后台时 rAF 会降到约 1Hz，
    // 自建的评论滚动容器若不及时摘下，会留在站点复用的面板节点里把“视频”页签的选集区往下顶。
    try {
      const tabBtn = ev.target && ev.target.closest ? ev.target.closest('button[role="tab"]') : null;
      if (tabBtn) {
        setTimeout(() => { try { syncAppComments(); } catch (e) {} }, 60);
        setTimeout(() => { try { syncAppComments(); } catch (e) {} }, 400);
      }
    } catch (e) {}
    const path = ev.composedPath ? ev.composedPath() : [];
    // 0) 清晰度菜单（挂在 xgplayer 根内部，必须先于选集/清晰度按钮判断）
    let qHit = null, qInside = false;
    for (const n of path) {
      if (!n || !n.classList) continue;
      if (n.classList.contains('hg2-qmenu-item') || n.classList.contains('hg2-qmenu-tip')) { qHit = n; qInside = true; break; }
      if (n.classList.contains('hg2-qmenu')) { qInside = true; break; }
    }
    if (qInside) {
      ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      if (qHit) {
        ev.preventDefault();
        if (qHit.classList.contains('hg2-qmenu-item')) { chooseQuality(qHit.getAttribute('data-q')); return; }
        if (qHit.classList.contains('hg2-qmenu-err')) { retryQualityMenu(); return; }
      }
      return;
    }
    let defBtn = null;
    for (const n of path) {
      if (n && n.getAttribute && n.getAttribute('data-pc-plugin') === 'pcDefinitionText') { defBtn = n; break; }
    }
    if (S.qmenu && !defBtn) closeQualityMenu();
    // 1) 剧集按钮
    let epBtn = null;
    for (const n of path) {
      if (n && n.tagName === 'BUTTON' && /pc-episode/.test(n.className || '')) { epBtn = n; break; }
    }
    if (!epBtn && ev.target && ev.target.closest) {
      try { epBtn = ev.target.closest('button[class*="pc-episode"]'); } catch (e) { epBtn = null; }
    }
    if (epBtn) {
      const idx = epIndexFromButton(epBtn);
      const sid = getSeriesIdFromUrl();
      if (idx >= 1) {
        // 用户亲手点了某一集：取消尚未完成的自动恢复，并立刻记下这一集
        cancelEpisodeRestore();
        if (sid) {
          let v0 = '';
          try {
            const e0 = S.detail && S.detail.eps && S.detail.eps.find((e) => Number(e.index) === idx);
            if (e0) v0 = e0.vid;
          } catch (e) {}
          rememberEpisode(sid, idx, v0);
        }
      }
      if (idx > FREE_LIMIT) {
        if (sid) {
          ev.preventDefault(); ev.stopPropagation();
          if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
          activateEpisode(idx, { autoplay: true });
          return;
        }
      } else if (idx >= 1) {
        if (S.active) {
          // 免费集交还给网页原生播放器。站点自己认为的“当前集”还是进入 App 模式前那一集（地址栏没变）：
          // 点它时站点不会重新加载，而原生 <video> 的源已被我们换成 App 音频，直接退出会留下黑屏/残留音频。
          // 这种情况强制重载页面回到原生免费播放；点其它免费集则放行，让站点正常路由加载原生播放器。
          const sameAsSite = idx === siteCurrentIndex();
          deactivateAppMode();
          clearLiveSeries();
          if (sameAsSite) {
            ev.preventDefault(); ev.stopPropagation();
            if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
            setTimeout(() => { try { location.reload(); } catch (e) {} }, 30);
          }
        }
        return;
      }
    }
    // 2) 原生「下一集」按钮
    let nextBtn = null;
    for (const n of path) {
      if (n && n.className && typeof n.className === 'string' && /xgplayer-pc-next/.test(n.className)) { nextBtn = n; break; }
    }
    if (!nextBtn && ev.target && ev.target.closest) {
      try { nextBtn = ev.target.closest('.xgplayer-pc-next'); } catch (e) { nextBtn = null; }
    }
    if (nextBtn) {
      const sid = getSeriesIdFromUrl();
      if (!sid) return;
      cancelEpisodeRestore();
      if (S.active) {
        ev.preventDefault(); ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        const n = adjacentEp(1);
        if (n) loadEpisode(n, { autoplay: true, startAt: 0 });
        else showToast('已经是最后一集了', { duration: 2000 });
        return;
      }
      const cur = siteCurrentIndex();
      if (cur >= 1 && cur + 1 <= FREE_LIMIT) {
        // 站点原生「下一集」：先把目标集记下来（站点随后会更新地址栏，checkRoute 也会再同步一次）
        let v1 = '';
        try {
          const e1 = S.detail && S.detail.eps && S.detail.eps.find((e) => Number(e.index) === cur + 1);
          if (e1) v1 = e1.vid;
        } catch (e) {}
        rememberEpisode(sid, cur + 1, v1);
      }
      if (cur >= 1 && cur + 1 > FREE_LIMIT) {
        ev.preventDefault(); ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        activateEpisode(cur + 1, { autoplay: true });
        return;
      }
      return;
    }
    // 3) 清晰度按钮：App 模式下打开/收起自建清晰度菜单（点哪档切哪档）
    if (defBtn && S.active) {
      // 只有点在清晰度文字本身才切换；气泡（“立即登录”/关闭 ×）里的点击交还给站点处理
      const tgt = ev.target;
      let inBubble = false;
      try { inBubble = !!(tgt && tgt.closest && tgt.closest('[class*="pc-quality-login-bubble"]')); } catch (e) { inBubble = false; }
      if (inBubble || S.internalClick) return;
      ev.preventDefault(); ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      toggleQualityMenu();
      return;
    }
  }

  // ===================== 滚轮 / 方向键切换上一集・下一集（直达 VIP 集，不弹扫码引导） =====================
  // 站点原生是在 section.player-stage 上监听 wheel、并在 window 冒泡阶段监听 ArrowUp/ArrowDown，滚到 VIP 集时调用
  // 扫码引导（暂停视频并弹“下载 App 扫码观看”）。这里在捕获阶段统一接管：
  //   · 原生免费集之间（1-5）：模拟点击站点自己的选集按钮，仍走站点原生路由与原生播放器；
  //   · 目标进入第 6 集及之后：直接进入 App 模式播 App 源（地址栏不变，不经过站点路由，自然没有扫码引导）；
  //   · App 模式里继续上下滚（包括往回滚到 1-5 集）：留在 App 模式用 App 源切集，避免整页刷新。
  const HG2_WHEEL_STEP = 20;        // 累计滚动量阈值（站点手势自身也是 20）
  const HG2_WHEEL_RESET_GAP = 200;  // 两次 wheel 事件间隔超过该值视为新手势
  const HG2_STEP_COOLDOWN = 550;    // 两次切集最小间隔，拦住触控板惯性

  function siteLoginDialogOpen() {
    try {
      const els = document.querySelectorAll('div[class*="pc-login-dialog"]');
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.width > 40 && r.height > 40) {
          const cs = getComputedStyle(el);
          if (cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.01) return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function findEpButton(index) {
    let fallback = null;
    try {
      const btns = document.querySelectorAll('button[class*="pc-episode"]');
      for (const b of btns) {
        if (epIndexFromButton(b) !== index) continue;
        const r = b.getBoundingClientRect();
        const cs = getComputedStyle(b);
        if (r.width > 4 && r.height > 4 && cs.display !== 'none' && cs.visibility !== 'hidden') return b;
        if (!fallback) fallback = b;
      }
    } catch (e) {}
    return fallback;
  }

  // 网页原生模式下的当前集：以地址栏 vid 对照 App 详情为准（站点路由切换瞬间按钮高亮可能滞后），取不到再用原生高亮按钮
  function nativeCurrentIndex() {
    let idx = 0;
    try {
      const sid = getSeriesIdFromUrl();
      if (sid && S.detail && String(S.seriesId) === String(sid)) {
        const vid = getVidFromUrl();
        if (vid) {
          const norm = (v) => String(v == null ? '' : v).replace(/^v\d+_/, '');
          const ep = S.detail.eps.find((e) => String(e.vid) === String(vid) || norm(e.vid) === norm(vid));
          if (ep) idx = ep.index;
        }
      }
    } catch (e) {}
    if (!idx) { try { idx = siteCurrentIndex(); } catch (e) { idx = 0; } }
    return idx || 0;
  }

  function goNativeEpisode(target, fallbackVid) {
    const btn = findEpButton(target);
    if (btn) { try { btn.click(); return true; } catch (e) {} }
    let vid = fallbackVid;
    if (!vid) {
      try {
        const ep = S.detail && S.detail.eps && S.detail.eps.find((e) => e.index === target);
        if (ep) vid = ep.vid;
      } catch (e) {}
    }
    const sid = getSeriesIdFromUrl();
    if (sid && vid) {
      try { location.href = '/player/' + encodeURIComponent(String(sid)) + '/' + encodeURIComponent(String(vid)); return true; } catch (e) {}
    }
    return false;
  }

  function performStep(dir) {
    cancelEpisodeRestore();
    if (S.active) {
      if (!S.ep) return;
      const n = adjacentEp(dir);
      if (!n) { showToast(dir > 0 ? '已经是最后一集了' : '已经是第一集了', { duration: 1600 }); return; }
      // App 模式下上下滚/方向键切集一律继续走 App 源（含往回滚到 1-5 集）：
      // 不改变站点路由，不会触发站点对“点到地址栏当前集”的整页刷新，切集连续无白屏
      loadEpisode(n, { autoplay: true, startAt: 0 });
      return;
    }
    // 网页原生模式
    const cur = nativeCurrentIndex();
    if (!cur) return;
    const target = cur + dir;
    if (target < 1) return;
    const total = (S.detail && S.detail.eps && S.detail.eps.length) || 0;
    if (total && target > total) return;
    if (target > FREE_LIMIT) {
      activateEpisode(target, { autoplay: true });
      return;
    }
    const sid = getSeriesIdFromUrl();
    if (sid) {
      let v2 = '';
      try {
        const e2 = S.detail && S.detail.eps && S.detail.eps.find((e) => Number(e.index) === target);
        if (e2) v2 = e2.vid;
      } catch (e) {}
      rememberEpisode(sid, target, v2);
    }
    goNativeEpisode(target, null);
  }

  function consumeEvent(ev) {
    try { ev.preventDefault(); } catch (e) {}
    try { ev.stopPropagation(); } catch (e) {}
    try { if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); } catch (e) {}
  }

  function onWheelCapture(ev) {
    try {
      if (ev.ctrlKey) return; // 触控板双指缩放
      if (!ev.deltaY) return;
      if (ev.deltaX && Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return; // 横向滚动照旧给站点
      const t = ev.target;
      if (!t || !t.closest) return;
      // 站点新 PC 播放页的播放区是 xgplayer 根节点（class="pc-mse pc-player-xxx xgplayer ..."）；
      // 中英版/旧版布局的 class 会变，这里以 .xgplayer 为准，兼容旧版 section.player-stage
      const stage = t.closest('.xgplayer, section[class*="player-stage"], [data-reference-id="inner-player-stage"]');
      if (!stage) return;
      // 清晰度菜单打开时，滚轮落在菜单上不当作切集手势
      if (t.closest('.hg2-qmenu')) { consumeEvent(ev); return; }
      // 只在剧集播放页接管（首页推荐流里若也有 .xgplayer 预览播放器，滚轮照常滚页面）
      if (!getSeriesIdFromUrl()) return;
      // App 模式以脚本当前正在播的 S.ep 为内部当前集：自动恢复到第 N 集时地址栏可能还停在无集数的 /player/{sid}
      // 或进入 App 前的免费集 vid，不能因为地址栏没有 vid 就把滚轮放给站点（站点内部仍以为是第 1 集，会滚到第 2 集）
      if (!S.active && !getVidFromUrl()) return;
      if (t.closest('button, a, input, textarea, select, [contenteditable="true"], [data-feed-controls]')) return;
      if (siteLoginDialogOpen()) return; // 站点弹窗打开时和站点原生行为一致：不切集
      let dy = ev.deltaY;
      if (ev.deltaMode === 1) dy *= 16; else if (ev.deltaMode === 2) dy *= (stage.clientHeight || 600);
      const now = performance.now();
      if (now - S.wheelLastTs > HG2_WHEEL_RESET_GAP) { S.wheelAcc = 0; S.wheelGestureLock = false; }
      S.wheelLastTs = now;
      // 只要确定为播放区滚轮就屏蔽站点自己的监听，避免两套手势同时切集（一个手势只允许切一次）
      consumeEvent(ev);
      if (S.wheelGestureLock || now - S.wheelLastStepAt < HG2_STEP_COOLDOWN) return;
      S.wheelAcc += dy;
      if (Math.abs(S.wheelAcc) < HG2_WHEEL_STEP) return;
      const dir = S.wheelAcc > 0 ? 1 : -1;
      S.wheelAcc = 0; S.wheelGestureLock = true; S.wheelLastStepAt = now;
      performStep(dir);
    } catch (e) { console.warn('[红果助手] 滚轮切集异常', e); }
  }

  function onKeyCapture(ev) {
    try {
      if (ev.defaultPrevented || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const k = ev.key;
      if (k !== 'ArrowUp' && k !== 'ArrowDown') return;
      const t = ev.target;
      if (t && t.closest && t.closest('input, textarea, select, button, a, [contenteditable="true"]')) return;
      const ae = document.activeElement;
      if (ae && ae !== document.body && ae.closest && ae.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (!document.querySelector('.xgplayer video')) return; // 只在播放页生效
      if (!getSeriesIdFromUrl()) return; // 首页等非剧集页不接管方向键
      // 同滚轮：App 模式（含无 vid 地址恢复出来的第 N 集）由脚本按 S.ep 切上一集/下一集，不交给站点按地址栏的第 1 集处理
      if (!S.active && !getVidFromUrl()) return;
      if (siteLoginDialogOpen()) return;
      consumeEvent(ev);
      performStep(k === 'ArrowDown' ? 1 : -1);
    } catch (e) { console.warn('[红果助手] 键盘切集异常', e); }
  }

  // 站点在 video 的 ended 回调里按“地址栏集数 +1”自动下一集：App 模式下会跳错集，网页第 5 集播完则直接弹 VIP 扫码。
  // 在捕获阶段拦下这两种情况：App 模式由脚本自己连播下一集；原生免费集刚好剩最后一集时直接进入 App 模式续播。
  function onEndedCapture(ev) {
    try {
      const v = ev.target;
      if (!v || v.tagName !== 'VIDEO') return;
      if (!v.closest || !v.closest('.xgplayer')) return; // 只处理主播放器
      if (S.active) {
        if (S.video && v !== S.video) return;
        ev.stopImmediatePropagation();
        ev.stopPropagation();
        onEnded();
        return;
      }
      const sid = getSeriesIdFromUrl();
      if (!sid) return;
      if (!S.detail || String(S.seriesId) !== String(sid) || !S.detail.eps || !S.detail.eps.length) return;
      const total = S.detail.eps.length;
      if (total <= FREE_LIMIT) return;
      const cur = nativeCurrentIndex();
      if (!cur || cur !== FREE_LIMIT) return; // 仅处理“网页最后一集免费集播完”这一个边界
      ev.stopImmediatePropagation();
      ev.stopPropagation();
      activateEpisode(FREE_LIMIT + 1, { autoplay: true });
    } catch (e) { console.warn('[红果助手] ended 接管异常', e); }
  }

  // ===================== 剧集记忆：进入播放页时恢复上次看到的那一集 =====================
  function cancelEpisodeRestore() {
    if (S.mem && S.mem.timer) { try { clearTimeout(S.mem.timer); } catch (e) {} }
    S.mem = null;
  }

  function restoreStillWanted(token) {
    const m = S.mem;
    if (!m || m.token !== token) return false;
    if (location.href !== m.href) return false;
    if (String(getSeriesIdFromUrl() || '') !== String(m.seriesId)) return false;
    return true;
  }

  // 目标是 App 集（第 6 集及之后）：等原生播放器挂出来，再走 App 源加载
  function waitPlayerThenRestore(index, token) {
    const started = performance.now();
    const step = () => {
      if (!restoreStillWanted(token)) return;
      const m = S.mem;
      if (S.active && S.ep) { cancelEpisodeRestore(); return; }
      const { root, video } = getVideoRoot();
      if (root && video) {
        const sid = m.seriesId;
        cancelEpisodeRestore();
        if (String(getSeriesIdFromUrl() || '') !== sid) return;
        activateEpisode(index, { autoplay: true });
        return;
      }
      if (performance.now() - started > 15000) { cancelEpisodeRestore(); return; }
      m.timer = setTimeout(step, 150);
    };
    step();
  }

  // 目标是网页原生免费集（1~5）：等选集按钮渲染出来后点站点自己的按钮，走站点原生切集
  function waitNativeButtonThenRestore(index, vid, token) {
    const started = performance.now();
    const step = () => {
      if (!restoreStillWanted(token)) return;
      const m = S.mem;
      if (S.active) { cancelEpisodeRestore(); return; }
      let cur = 0; try { cur = siteCurrentIndex(); } catch (e) {}
      if (cur && m.startCur && cur !== m.startCur) { cancelEpisodeRestore(); return; } // 用户自己切到别的集了，不抢
      const btn = findEpButton(index);
      const sid = m.seriesId;
      if (btn) {
        cancelEpisodeRestore();
        clearLiveSeries();
        rememberEpisode(sid, index, vid);
        try { btn.click(); return; } catch (e) {}
        try { location.href = '/player/' + encodeURIComponent(sid) + '/' + encodeURIComponent(vid); } catch (e) {}
        return;
      }
      if (performance.now() - started > 12000) {
        cancelEpisodeRestore();
        clearLiveSeries();
        if (String(getSeriesIdFromUrl() || '') === sid) {
          try { location.href = '/player/' + encodeURIComponent(sid) + (index === 1 ? '' : '/' + encodeURIComponent(vid)); } catch (e) {}
        }
        return;
      }
      m.timer = setTimeout(step, 200);
    };
    step();
  }

  function maybeRestoreEpisode(seriesId, detail, urlEpIndex) {
    if (String(getSeriesIdFromUrl() || '') !== String(seriesId)) return;
    if (S.active && S.ep) return;
    const eps = (detail && detail.eps) || [];
    const startCur = urlEpIndex || 1;
    const saved = getRememberedEpisode(seriesId);
    if (!saved) {
      const curEp = eps.find((e) => Number(e.index) === startCur);
      if (curEp) rememberEpisode(seriesId, curEp.index, curEp.vid);
      return;
    }
    let ep = eps.find((e) => Number(e.index) === saved.index);
    if (!ep && saved.vid) ep = eps.find((e) => String(e.vid) === saved.vid);
    if (!ep) return;
    if (Number(ep.index) === startCur) {
      // 当前要播的就是记忆中的那一集（例如刷新当前免费集）：只同步记忆，不切集
      rememberEpisode(seriesId, ep.index, ep.vid);
      if (Number(ep.index) <= FREE_LIMIT) clearLiveSeries();
      return;
    }
    const entry = S.mem;
    if (entry && entry.href === location.href && entry.seriesId === String(seriesId) && entry.targetIndex === Number(ep.index)) return;
    const token = (entry && entry.token ? entry.token : 0) + 1;
    S.mem = { seriesId: String(seriesId), href: location.href, savedIndex: saved.index, targetIndex: Number(ep.index), vid: String(ep.vid), token, startedAt: performance.now(), startCur, timer: 0 };
    if (Number(ep.index) > FREE_LIMIT) {
      waitPlayerThenRestore(Number(ep.index), token);
    } else {
      clearLiveSeries();
      waitNativeButtonThenRestore(Number(ep.index), String(ep.vid), token);
    }
  }

  // 把地址栏里的 vid 对应到 App 详情里的剧集。原生免费集的地址栏 vid 是 v1_xxx（网页播放 id），
  // App 详情里只有数字 vid，两者不能直接相等比较；这时以站点选集栏当前激活的集数为准（页面刚打开时按钮可能稍晚渲染，最多等 3 秒）。
  async function episodeForUrlVid(detail, v) {
    if (!v) return null;
    const eps = (detail && detail.eps) || [];
    let ep = eps.find((e) => String(e.vid) === String(v));
    if (ep) return ep;
    const norm = (s) => String(s == null ? '' : s).replace(/^v\d+_/, '');
    ep = eps.find((e) => norm(e.vid) === norm(v));
    if (ep) return ep;
    for (let i = 0; i < 15; i++) {
      let cur = 0; try { cur = siteCurrentIndex(); } catch (e) { cur = 0; }
      if (cur) {
        const hit = eps.find((e) => Number(e.index) === cur);
        if (hit) return hit;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    return null;
  }

  // ===================== 路由监听（轮询 location） =====================
  function checkRoute() {
    if (location.href === S.lastHref) return;
    S.lastHref = location.href;
    if (S.mem && S.mem.href !== location.href) cancelEpisodeRestore();
    // 只在真正的播放页（/player/{sid}[/{vid}]）做恢复与记忆。
    // 详情页 /detail?series_id=... 虽然也带 series_id，但绝不能在那里启动“等选集按钮/等播放器”的恢复计时器，
    // 否则停留超过 12 秒会被带去播放页。
    if (!/^\/player\/\d+/.test(location.pathname || '')) {
      cancelEpisodeRestore();
      clearLiveSeries();
      if (S.active) deactivateAppMode();
      S.seriesId = null; S.detail = null; S.detailPromise = null;
      return;
    }
    const seriesId = getSeriesIdFromUrl();
    if (!seriesId) {
      cancelEpisodeRestore();
      clearLiveSeries();
      if (S.active) deactivateAppMode();
      S.seriesId = null; S.detail = null; S.detailPromise = null;
      return;
    }
    if (S.seriesId !== seriesId) {
      cancelEpisodeRestore();
      // 首次加载时 S.seriesId 还是 null：此时必须保留同标签页的 App 标记（刷新恢复要用）；
      // 只有从一个已有剧切到另一部剧时才清掉。
      if (S.seriesId) clearLiveSeries();
      S.seriesId = seriesId; S.detail = null; S.detailPromise = null;
    }
    const vid = getVidFromUrl();
    if (S.active && S.ep) {
      if (!vid || String(vid) !== String(S.ep.vid)) { deactivateAppMode(); clearLiveSeries(); }
      else return;
    }
    ensureDetail(seriesId).then(async (detail) => {
      if (S.lastHref !== location.href) return;
      if (S.seriesId !== seriesId) return;
      markButtons(detail);
      const v = getVidFromUrl();
      const vEp = await episodeForUrlVid(detail, v);
      if (S.lastHref !== location.href) return;
      if (S.seriesId !== seriesId) return;
      const live = liveSeriesId() === String(seriesId);
      // 需要恢复上次观看集的入口：①地址不带具体集（/player/{sid}，站点默认第1集）；②地址是第1集 vid（首页推荐卡片等入口）；
      // ③同一个标签页刚才在用 App 源看这部剧，刷新后地址栏还停在进入 App 模式前的原生免费集 vid 上
      const shouldRestore = !v || !!(vEp && vEp.index <= FREE_LIMIT && (live || vEp.index === 1));
      if (shouldRestore) {
        maybeRestoreEpisode(seriesId, detail, vEp ? vEp.index : 0);
        return;
      }
      if (vEp) {
        clearLiveSeries();
        rememberEpisode(seriesId, vEp.index, vEp.vid);
        if (vEp.index > FREE_LIMIT) {
          if (!(S.active && S.ep && S.ep.vid === vEp.vid)) activateEpisode(vEp.index, { autoplay: true });
        }
      }
    }).catch((e) => { console.warn('[红果助手] 获取剧集详情失败', e && e.message ? e.message : e); });
  }

  // ===================== 自检句柄（调试/探针用，返回 JSON 字符串避免跨上下文对象包装问题） =====================
  async function getStreamManifest(seriesId, vid) {
    const modelData = await appPost('/novel/player/multi_video_model/player/v1', {
      biz_param: { detail_page_version: 0, device_level: 1, disable_digg_stat: false, disable_video_relate_book: false, need_all_video_definition: true, need_mp4_align: false, use_os_player: false, use_server_dns: false, video_platform: 1024 },
      mixed_video_id_map: { '1004': [vid] },
      dr_scene: 'player',
    });
    const entry = (modelData && (modelData[vid] || modelData[String(vid)])) || (modelData && Object.values(modelData)[0]);
    if (!entry) throw new Error('未获取到视频模型');
    let m;
    try { m = typeof entry.video_model === 'string' ? JSON.parse(entry.video_model) : (entry.video_model || entry); } catch (e) { throw new Error('视频模型解析失败'); }
    const fbRaw = m && m.fallback_api && (m.fallback_api.fallback_api || m.fallback_api);
    if (typeof fbRaw !== 'string' || !fbRaw) throw new Error('未找到 App 播放地址');
    const fetched = await fetchHevcStreams(fbRaw);
    const info = fetched.info, list = fetched.list, tries = fetched.tries;
    const rows = list.map((v) => {
      const o = {};
      for (const k of Object.keys(v)) {
        const val = v[k];
        if (typeof val === 'string' && val.length > 48) o[k] = 'str:' + val.length;
        else if (val === null || typeof val !== 'object') o[k] = val;
        else o[k] = '[obj]';
      }
      return o;
    });
    return JSON.stringify({ vid, entryKeys: Object.keys(entry), modelKeys: Object.keys(m || {}), infoKeys: info ? Object.keys(info) : [], tries, rows });
  }

  function debugSnapshot() {
    return JSON.stringify({
      active: S.active, quality: S.quality, actualQuality: S.actualQuality, badgeStatus: S.badgeStatus,
      savedQuality: loadPref(LS_QUALITY, ''),
      savedVolume: loadPref(LS_VOLUME, ''),
      savedEpisode: getRememberedEpisode(S.seriesId || getSeriesIdFromUrl()),
      restoring: S.mem ? { target: S.mem.targetIndex, seriesId: S.mem.seriesId } : null,
      volume: S.video ? { v: +(+S.video.volume).toFixed(3), m: !!S.video.muted } : null, volDown: !!S.volDown,
      menuOpen: !!S.qmenu,
      menuItems: S.qmenu ? Array.from(S.qmenu.querySelectorAll('.hg2-qmenu-item')).map((b) => b.getAttribute('data-q')) : [],
      ep: S.ep ? { index: S.ep.index, vid: S.ep.vid, diggCount: S.ep.diggCount, commentCount: S.ep.commentCount } : null, seriesId: S.seriesId,
      social: S.social || null,
      href: location.href, title: document.title, ready: S.ready, started: S.started, duration: S.duration, frames: S.frames.length,
      audio: {
        same: !!(S.video && S.audioUrl && S.video.src === S.audioUrl), healResume: !!S.healResume, lastGoodTime: +(S.lastGoodTime || 0).toFixed(2),
        wantPlay: !!S.wantPlay, stalled: !!S.stalled, extending: !!S.extending, workerReady: !!S.workerReady,
        error: S.video && S.video.error ? S.video.error.code : 0, readyState: S.video ? S.video.readyState : -1, netState: S.video ? S.video.networkState : -1,
        paused: S.video ? S.video.paused : null, time: S.video ? +(+S.video.currentTime || 0).toFixed(2) : -1,
      },
      cookieNames: document.cookie.split(';').map((x) => x.trim().split('=')[0]).filter(Boolean),
    });
  }

  try {
    const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
    W.__hg2 = {
      snapshot: debugSnapshot,
      manifest: getStreamManifest,
      detail: (seriesId) => getSeriesDetail(String(seriesId)).then((d) => JSON.stringify(d)),
      playInfo: (seriesId, ep, q, force) => getPlayInfo(String(seriesId), ep, q, !!force).then((i) => JSON.stringify({ ts: i.ts, encrypt: i.encrypt, definition: i.definition, hasSpadeA: !!i.spade_a, urlLen: String(i.url).length })),
      activateEpisode: (index, opts) => activateEpisode(Number(index), opts || { autoplay: true }),
      loadCurrent: (opts) => { if (S.ep) return loadEpisode(S.ep, opts || { autoplay: true, startAt: 0 }); return null; },
      reloadWithQuality: (q, opts) => { opts = opts || {}; S.quality = normalizeQuality(q); savePref(LS_QUALITY, S.quality); if (S.ep) { const video = S.video; const t = video ? video.currentTime : 0; return loadEpisode(S.ep, { autoplay: opts.autoplay !== false, startAt: opts.startAt != null ? opts.startAt : t }); } return null; },
    };
  } catch (e) {}

  // ===================== 初始化 =====================
  function init() {
    try { if (window.top !== window.self) return; } catch (e) {}
    ensureStyle();
    document.addEventListener('click', onDocClick, true);
    // window 捕获阶段先于站点挂在 section.player-stage 上的 wheel 监听，以及挂在 video 上的 ended 监听
    window.addEventListener('wheel', onWheelCapture, { capture: true, passive: false });
    // document 捕获阶段先于站点挂在 window 冒泡阶段的键盘监听
    document.addEventListener('keydown', onKeyCapture, true);
    window.addEventListener('ended', onEndedCapture, true);
    window.addEventListener('pagehide', () => { if (S.active) deactivateAppMode(); });

    // 音量记忆：用户操作原生音量按钮/滑块（含拖动过程）时，把当前 volume + muted 存进 localStorage
    const volDown = (ev) => { if (!isVolumeControlEvent(ev)) return; S.volDown = true; S.volDownAt = performance.now(); S.volUserUntil = S.volDownAt + 8000; };
    const volMove = (ev) => { if (!S.volDown) return; S.volDownAt = performance.now(); S.volUserUntil = performance.now() + 2000; };
    const volUp = () => { if (!S.volDown) return; S.volDown = false; S.volUserUntil = performance.now() + 1200; };
    ['pointerdown', 'mousedown', 'touchstart'].forEach((n) => document.addEventListener(n, volDown, true));
    ['pointermove', 'mousemove', 'touchmove'].forEach((n) => document.addEventListener(n, volMove, { capture: true, passive: true }));
    ['pointerup', 'pointercancel', 'mouseup', 'touchend', 'touchcancel'].forEach((n) => document.addEventListener(n, volUp, true));
    window.addEventListener('blur', () => { S.volDown = false; });
    document.addEventListener('volumechange', (ev) => {
      const v = ev.target;
      if (!v || v.tagName !== 'VIDEO' || !v.closest || !v.closest('.xgplayer')) return;
      const now = performance.now();
      if (S.volDown || now < S.volUserUntil) saveVolumeFromVideo(v);
      else if (S.vol && !volumeMatches(v)) queueVolumeApply(v);
    }, true);
    ['loadedmetadata', 'loadeddata', 'canplay', 'play', 'playing'].forEach((n) => document.addEventListener(n, (ev) => {
      const v = ev.target;
      if (v && v.tagName === 'VIDEO' && v.closest && v.closest('.xgplayer')) queueVolumeApply(v);
    }, true));
    // 兜底：xgplayer 切换源/重建播放器时可能没有事件，低频检查当前可见播放器的音量是否被重置
    setInterval(() => { try { applyVolumePref(getXgVideo()); } catch (e) {} }, 450);

    setInterval(() => { try { checkRoute(); } catch (e) {} }, 350);
    // 评论接管状态的兜底同步：rAF 在后台/被遮挡时会降到约 1Hz，这里用定时器保证页签切换、选集切换后能及时摘挂
    setInterval(() => { if (S.active) { try { syncAppComments(); } catch (e) {} try { syncSocialRail(); } catch (e) {} try { healAppAudioSource(); } catch (e) {} } }, 400);
    try { applyVolumePref(getXgVideo()); } catch (e) {}
    checkRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

// ============================================================
// 以上为 GreasyFork 612172 原版代码（未改动）。以下为附加功能。
// ============================================================

// ---- addon: 00-diagnostics.js ----
// 附加功能 00：诊断面板。只读观察，不改动原版任何行为。
// 左下角的「🩺」按钮展开后可查看：运行环境、原版脚本的报错/警告、原版的提示条、
// 以及每次点击选集按钮后 0.1s / 1.5s / 6s 的状态（是否被原版接管、有无弹窗、视频是否在播）。
// 「复制」可一键复制全部内容发给开发者；「测试接口」会直接调用原版的 App 接口取剧集列表。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const MAX = 300;
  const lines = [];
  let errCount = 0;
  let pre = null, badge = null, panel = null;

  const t0 = Date.now();
  function ts() { return ((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's'; }
  function str(v) {
    try {
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (typeof v === 'string') return v;
      return JSON.stringify(v);
    } catch (e) { return String(v); }
  }
  function log(level, msg) {
    lines.push(ts() + ' [' + level + '] ' + msg);
    if (lines.length > MAX) lines.shift();
    if (level === 'ERR') errCount++;
    render();
  }

  // ---------- 环境 ----------
  function envInfo() {
    let info = {};
    try { info = (typeof GM_info !== 'undefined' && GM_info) ? GM_info : {}; } catch (e) {}
    const sc = info.script || {};
    log('ENV', '脚本 ' + (sc.name || '?') + ' v' + (sc.version || '?') + ' | 管理器 ' + (info.scriptHandler || '?') + ' ' + (info.version || ''));
    log('ENV', 'UA ' + navigator.userAgent);
    log('ENV', 'URL ' + location.href);
    log('ENV', '原版 __hg2 ' + (W.__hg2 ? '已加载' : '缺失（原版未运行或被其他脚本覆盖）') + ' | __hg2Net ' + (W.__hg2Net ? '已安装' : '否'));
  }

  // ---------- 捕获报错 ----------
  window.addEventListener('error', (e) => {
    log('ERR', 'window.error ' + (e.message || '') + ' @' + String(e.filename || '').slice(-60) + ':' + (e.lineno || 0));
  }, true);
  window.addEventListener('unhandledrejection', (e) => {
    log('ERR', 'unhandledrejection ' + str(e.reason));
  });
  ['warn', 'error'].forEach((k) => {
    const orig = console[k];
    console[k] = function () {
      try {
        const msg = Array.prototype.map.call(arguments, str).join(' ');
        if (/红果助手|hg2/.test(msg)) log(k === 'error' ? 'ERR' : 'WARN', 'console.' + k + ' ' + msg.slice(0, 300));
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  });

  // ---------- 原版的提示条（如“无法加载 App 源：…”） ----------
  function watchToasts() {
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          const el = n.classList && n.classList.contains('hg2-toast') ? n : (n.querySelector && n.querySelector('.hg2-toast'));
          if (el) setTimeout(() => { if (el.textContent) log('TOAST', el.textContent.trim().slice(0, 200)); }, 30);
        });
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  // ---------- 点击选集后的状态 ----------
  function visibleDialogs() {
    const out = [];
    document.querySelectorAll('[class*="dialog"],[class*="Dialog"],[class*="modal"],[class*="Modal"],[class*="download"],[class*="login"]').forEach((e) => {
      if (panel && panel.contains(e)) return;
      const r = e.getBoundingClientRect();
      if (r.width < 120 || r.height < 120 || !e.getClientRects().length) return;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return;
      out.push(String(e.className).split(/\s+/)[0].slice(0, 40) + '「' + (e.textContent || '').replace(/\s+/g, '').slice(0, 24) + '」');
    });
    return out.slice(0, 4);
  }
  function snap() {
    let s = null;
    try { s = W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; } catch (e) {}
    const v = document.querySelector('video');
    return {
      hg2: !!W.__hg2,
      active: s ? s.active : null,
      ep: s && s.ep ? s.ep.index : null,
      ready: s ? s.ready : null,
      frames: s ? s.frames : null,
      video: v ? { t: +v.currentTime.toFixed(1), paused: v.paused, muted: v.muted } : null,
      activeBtn: (document.querySelector('.hg2-ep-active') || {}).ariaLabel || null,
      styleCopies: document.querySelectorAll('#hg2-style').length,
      dialogs: visibleDialogs(),
    };
  }
  function onClick(ev) {
    if (panel && ev.composedPath && ev.composedPath().indexOf(panel) >= 0) return;
    const t = ev.target && ev.target.closest ? ev.target.closest('button,div[class*="pc-episode-cell"]') : null;
    if (!t) return;
    const label = t.getAttribute('aria-label') || (t.textContent || '').trim().slice(0, 12);
    if (!/^第?\s*\d+\s*集?$/.test((label || '').replace(/\s+/g, '')) && !/pc-episode|m-episode/.test(String(t.className))) return;
    log('CLICK', '点击「' + label + '」 href=' + location.pathname + location.search + ' trusted=' + ev.isTrusted + ' class=' + String(t.className).slice(0, 40));
    setTimeout(() => log('CLICK', '+0.1s 默认行为已被阻止(说明被脚本接管)=' + ev.defaultPrevented + ' ' + str(snap())), 100);
    setTimeout(() => log('CLICK', '+1.5s ' + str(snap())), 1500);
    setTimeout(() => log('CLICK', '+6s ' + str(snap())), 6000);
  }
  // window 捕获阶段早于 document 捕获阶段：在原版脚本接管/阻断事件之前先记录
  window.addEventListener('click', onClick, true);

  // ---------- 接口测试 ----------
  async function probe() {
    let m = location.pathname.match(/\/player\/(\d+)/) || location.search.match(/series_id=(\d+)/);
    if (!m) {
      let sid = null;
      try { const s = W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; sid = s && s.seriesId; } catch (e) {}
      if (sid) m = [null, sid];
    }
    if (!m) { log('PROBE', '无法从地址栏识别剧 ID。当前 href=' + location.href + ' | pathname=' + location.pathname + ' | search=' + location.search + ' | title=' + document.title); return; }
    if (!W.__hg2 || !W.__hg2.detail) { log('PROBE', '原版 __hg2.detail 不可用'); return; }
    const t = Date.now();
    log('PROBE', '请求 App 剧集详情 series=' + m[1] + ' ...');
    try {
      const d = JSON.parse(await W.__hg2.detail(m[1]));
      log('PROBE', '成功，用时 ' + (Date.now() - t) + 'ms，共 ' + (d.eps ? d.eps.length : '?') + ' 集，第 6 集=' + (d.eps && d.eps[5] ? d.eps[5].vid : '无'));
    } catch (e) {
      log('ERR', 'PROBE 失败（用时 ' + (Date.now() - t) + 'ms）：' + str(e));
    }
  }

  // ---------- 面板 ----------
  function render() {
    if (badge) badge.textContent = '🩺' + (errCount ? ' ' + errCount : '');
    if (badge) badge.style.background = errCount ? '#c0392b' : 'rgba(30,30,32,.85)';
    if (pre && panel && panel.style.display !== 'none') {
      pre.textContent = lines.join('\n');
      pre.scrollTop = pre.scrollHeight;
    }
  }
  function copyAll() {
    const text = lines.join('\n');
    const done = () => log('UI', '已复制 ' + lines.length + ' 行到剪贴板');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); return; }
    } catch (e) {}
    fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { log('UI', '复制失败，请手动选中文字复制'); }
      ta.remove();
    }
  }
  function mkBtn(text, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text;
    b.style.cssText = 'margin-right:6px;padding:2px 8px;font-size:12px;border:1px solid #666;border-radius:4px;background:#2a2a2e;color:#eee;cursor:pointer;';
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    return b;
  }
  function buildUi() {
    if (document.getElementById('hgx-diag-root')) return;
    const root = document.createElement('div');
    root.id = 'hgx-diag-root';
    root.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;font:12px/1.4 monospace;color:#eee;';
    badge = document.createElement('div');
    badge.style.cssText = 'display:inline-block;padding:3px 8px;border-radius:12px;background:rgba(30,30,32,.85);cursor:pointer;user-select:none;border:1px solid #555;';
    badge.textContent = '🩺';
    panel = document.createElement('div');
    panel.style.cssText = 'display:none;width:560px;max-width:92vw;margin-bottom:6px;padding:8px;border-radius:8px;background:rgba(20,20,22,.96);border:1px solid #555;';
    const bar = document.createElement('div');
    bar.style.marginBottom = '6px';
    bar.appendChild(mkBtn('复制全部', copyAll));
    bar.appendChild(mkBtn('测试接口', probe));
    bar.appendChild(mkBtn('清空', () => { lines.length = 0; errCount = 0; envInfo(); }));
    bar.appendChild(mkBtn('关闭', () => { panel.style.display = 'none'; }));
    pre = document.createElement('pre');
    pre.style.cssText = 'margin:0;height:260px;overflow:auto;white-space:pre-wrap;word-break:break-all;user-select:text;font:11px/1.35 monospace;';
    panel.appendChild(bar); panel.appendChild(pre);
    root.appendChild(panel); root.appendChild(badge);
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      render();
    });
    (document.body || document.documentElement).appendChild(root);
    render();
  }

  // 记录地址变化（SPA 路由切换不会刷新页面）
  let lastHref = location.href;
  setInterval(() => { if (location.href !== lastHref) { lastHref = location.href; log('URL', '→ ' + lastHref); } }, 300);

  envInfo();
  watchToasts();
  buildUi();
  // 路由切换 / 水合可能移除节点，定时补回
  setInterval(() => { const r = document.getElementById('hgx-diag-root'); if (!r || !r.isConnected) { badge = panel = pre = null; buildUi(); } }, 1500);
})();

// ---- addon: 01-remove-lock-icons.js ----
// 附加功能 01：移除每一集选集按钮左上角的锁图标。
// 纯 CSS 注入，不读取、不修改原版脚本的任何变量与函数；原版的点击接管逻辑（FREE_LIMIT）不受影响。
(function () {
  'use strict';

  const STYLE_ID = 'hgx-remove-lock-icons';
  const CSS = [
    // 标准 / 摘要缩略图选集（pc-episode-*）
    'button[class*="pc-episode"] [class*="pc-lock"]',
    'button[class*="pc-episode"] [class*="pc-episodeLock"]',
    'button[class*="pc-episode"] [class*="pc-episodeSummaryLock"]',
    'button[class*="pc-episode"] img[alt="已锁定"]',
    'button[class*="pc-episode"] img[src*="lock."]',
    // 新版 / 推荐流选集栅格（按钮本身不带 pc-episode 类名）
    '[class*="pc-episodes-"] [class*="pc-lock"]',
    '[class*="pc-episodes-"] [class*="pc-episodeLock"]',
    '[class*="pc-episodes-"] img[alt="已锁定"]',
    '[class*="pc-episodeLock"]',
    '[class*="pc-episodeSummaryLock"]',
    // 详情页分集格
    'div[class*="pc-episode-cell"] img[alt="已锁定"]',
    'div[class*="pc-episode-cell"] [class*="pc-lock"]',
    // 窄屏 / 移动端布局
    '[class*="m-episode"] [class*="m-lock-"]',
    '[class*="m-episode"] img[alt="已锁定"]',
    '[class*="m-lock-container"]',
    // 推荐页 / 详情页内嵌选集目录的锁定角标
    'button.episode-locked [class*="lock"]',
    '.pc-recommend-episodes [class*="lock"]',
    '.watch-episodes [class*="lock"]',
    '.episode-grid [class*="lock"]',
    '[class*="episode-cell"] [class*="lock"]',
    '[class*="episode-cell"] svg[aria-hidden="true"]',
  ].join(',\n') + ' { display: none !important; }';

  function ensureStyle() {
    const old = document.getElementById(STYLE_ID);
    if (old && old.isConnected) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  ensureStyle();
  // 框架水合 / 路由切换可能清掉 <head> 中的样式，定时保活
  setInterval(ensureStyle, 1000);
})();

// ---- addon: 02-recommend-feed.js ----
// 附加功能 02：推荐页 / 详情页的锁定分集（第 6 集及之后）改用原版的 App 源播放。
// 不改动原版任何代码：只拦截站点「下载 App / 免费试看已结束」的弹窗点击，
// 然后跳转到原版可接管的 /player/{seriesId}/{vid}?from=recommend&feed_series_id=... 路由，
// 由原版 checkRoute() 自动调用 activateEpisode() 播 App 源。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  var W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var FREE_LIMIT = 5; // 与原版一致
  var LS_EPISODES = 'hg_helper_episode_memory'; // 原版剧集记忆 key，仅用于兜底恢复
  var handling = false;

  function isFeedOrDetail() {
    var p = location.pathname || '/';
    return p === '/' || p === '/home' || p === '/detail';
  }

  function getSeriesId() {
    var q = new URLSearchParams(location.search || '');
    var sid = q.get('feed_series_id') || q.get('series_id');
    if (sid && /^\d+$/.test(sid)) return sid;
    var el = document.querySelector('[data-series-id], a[href*="feed_series_id="], a[href*="series_id="], a[href*="/player/"]');
    if (!el) return null;
    var href = el.getAttribute('href') || el.getAttribute('data-series-id') || '';
    var m = href.match(/feed_series_id=(\d+)/) || href.match(/series_id=(\d+)/) || href.match(/\/player\/(\d+)/) || href.match(/^\d+$/);
    return m ? m[1] : null;
  }

  function currentFeedEpisode() {
    var q = new URLSearchParams(location.search || '');
    var v = Number(q.get('feed_episode') || 0);
    if (v >= 1) return v;
    var t = (document.querySelector('.feed-episode-heading strong, .recommend-feed-episode') || {}).textContent || '';
    var m = String(t).match(/第\s*(\d+)\s*集/);
    if (m) return Number(m[1]);
    var b = document.querySelector('[aria-current="true"][aria-label*="集"]');
    if (b) {
      var mm = String(b.getAttribute('aria-label') || '').match(/(\d+)/);
      if (mm) return Number(mm[1]);
    }
    return 1;
  }

  function episodeFromText(txt) {
    var s = String(txt || '').replace(/\s+/g, '');
    var m = s.match(/第(\d+)集/) || s.match(/^(\d{1,4})$/);
    return m ? Number(m[1]) : 0;
  }

  async function resolveEpisodeIndex(sid, vid) {
    if (!W.__hg2 || typeof W.__hg2.detail !== 'function') return 0;
    try {
      var d = await Promise.race([
        W.__hg2.detail(String(sid)),
        new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 6000); }),
      ]);
      var eps = (JSON.parse(d) || {}).eps || [];
      var hit = eps.find(function (e) { return String(e.vid) === String(vid); });
      return hit ? Number(hit.index) : 0;
    } catch (e) { return 0; }
  }

  function rememberForRestore(sid, idx, vid) {
    try {
      var raw = localStorage.getItem(LS_EPISODES) || '{}';
      var map = JSON.parse(raw);
      if (!map || typeof map !== 'object' || Array.isArray(map)) map = {};
      map[sid] = { index: Number(idx), vid: String(vid || ''), ts: Date.now() };
      localStorage.setItem(LS_EPISODES, JSON.stringify(map));
    } catch (e) {}
  }

  async function resolveVid(sid, idx) {
    if (!W.__hg2 || typeof W.__hg2.detail !== 'function') return '';
    try {
      var d = await Promise.race([
        W.__hg2.detail(String(sid)),
        new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 6000); }),
      ]);
      var o = JSON.parse(d);
      var eps = (o && o.eps) || [];
      var hit = eps.find(function (e) { return Number(e.index) === idx; }) || eps[idx - 1];
      return hit ? String(hit.vid || '') : '';
    } catch (e) { return ''; }
  }

  async function goToPlayerEpisode(sid, idx) {
    if (handling) return;
    handling = true;
    setTimeout(function () { handling = false; }, 8000);
    var vid = await resolveVid(sid, idx);
    rememberForRestore(sid, idx, vid);
    // 站点服务端对 /player/{sid}/{锁定集vid} 直接返回 404 Not Found，不能在地址栏带锁定集 vid。
    // 若当前页已经是播放页（有 xgplayer），直接调用原版 activateEpisode 原地播 App 源；
    // 否则跳转到不带 vid 的 /player/{sid}，原版 checkRoute() 会按上面的剧集记忆恢复到第 idx 集。
    if (W.__hg2 && typeof W.__hg2.activateEpisode === 'function' && document.querySelector('.xgplayer')) {
      try { await W.__hg2.activateEpisode(idx, { autoplay: true }); return; } catch (e) {}
    }
    var url = '/player/' + encodeURIComponent(sid) +
      '?from=recommend&feed_series_id=' + encodeURIComponent(sid);
    try { location.href = url; } catch (e) {}
  }

  function classify(el) {
    if (!el || !el.closest) return 0;
    var cls = String(el.className || '');
    var aria = String(el.getAttribute('aria-label') || '');
    var txt = String(el.textContent || '').replace(/\s+/g, '');
    var a = el.closest('a[aria-label^="第"],button[aria-label*="观看第"],button.episode-locked,button[class*="episode-locked"]');
    if (a) {
      var n = episodeFromText(a.getAttribute('aria-label') || a.textContent);
      if (n > FREE_LIMIT) return n;
      return 0;
    }
    // 推荐页 5 集快捷选集（a[aria-label="第N集"] 已覆盖上面）；此处处理无 aria 的数字链接
    var shortcut = el.closest('.pc-recommend-episodes a, .pc-recommend-episodes button');
    if (shortcut) {
      var k = episodeFromText(shortcut.getAttribute('aria-label') || shortcut.textContent);
      if (k > FREE_LIMIT) return k;
    }
    // 「下载 App 看全集」「免费试看已结束」「下载App观看第N集」等按钮
    var proxy = el.closest('button, a');
    if (proxy && (
      /pc-recommend-feed-more|media-status|episode-locked/.test(cls) ||
      /下载\s*App|免费试看已结束|看全集|下载App观看/.test(aria + txt)
    )) {
      var m = aria.match(/(\d+)/);
      return m ? Number(m[1]) : Math.max(currentFeedEpisode() + 1, FREE_LIMIT + 1);
    }
    return 0;
  }

  document.addEventListener('click', function (ev) {
    if (!isFeedOrDetail() || handling) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('a, button') : null;
    var idx = classify(target);
    if (idx <= FREE_LIMIT) return;
    var sid = getSeriesId();
    if (!sid) return;
    ev.preventDefault(); ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    goToPlayerEpisode(sid, idx);
  }, true);

  // 兜底：若站点从其它入口（滚轮/方向键/评论下载入口）弹出了「下载红果短剧」弹窗，
  // 则自动关闭弹窗并跳转原版播放页。
  var lastModal = 0;
  setInterval(function () {
    if (!isFeedOrDetail() || handling || Date.now() - lastModal < 4000) return;
    var modal = document.querySelector('[aria-label="关闭下载弹窗"], [class*="download-modal"], [class*="DownloadModal"]');
    if (!modal) return;
    var box = modal.closest('[role="dialog"], [class*="dialog"], [class*="modal"]') || modal;
    var text = String(box.textContent || '').replace(/\s+/g, '');
    if (!/下载红果短剧|App免费看全集|下载App/.test(text)) return;
    var sid = getSeriesId();
    if (!sid) return;
    lastModal = Date.now();
    var closeBtn = box.querySelector('[aria-label="关闭下载弹窗"], button[class*="close"]');
    if (closeBtn) { try { closeBtn.click(); } catch (e) {} }
    goToPlayerEpisode(sid, Math.max(currentFeedEpisode() + 1, FREE_LIMIT + 1));
  }, 500);

  // 兼容 1.4.3 生成的 404 URL（/player/{sid}/{锁定集vid}）：自动记忆该集并跳回有效播放页恢复
  setTimeout(function () {
    var m = (location.pathname || '').match(/^\/player\/(\d+)\/([^\/?#]+)/);
    if (!m) return;
    var body = (document.body && document.body.innerText || '').trim();
    if (!/^Not Found/i.test(body) && document.title !== 'Not Found') return;
    var sid = m[1], vid = m[2];
    resolveEpisodeIndex(sid, vid).then(function (idx) {
      if (idx > FREE_LIMIT) rememberForRestore(sid, idx, vid);
      try { location.href = '/player/' + encodeURIComponent(sid) + '?from=recommend&feed_series_id=' + encodeURIComponent(sid); } catch (e) {}
    });
  }, 1500);

  W.__hgFeed = { classify: classify, seriesId: getSeriesId, currentEpisode: currentFeedEpisode, go: goToPlayerEpisode };
})();

// ---- addon: 03-smooth-playback.js ----
// 附加功能 03：高倍速下自动平衡画质，避免 1080P + 2x 时软件 HEVC 解码跟不上导致卡顿/频繁缓冲。
// 原版使用单线程 WASM libde265 解码，1080P 2x 所需解码吞吐量超过其上限；
// 倍速 >= 1.5x 时自动切到 720P（像素量与帧 IPC 均降约 55%），恢复 1x 后自动回到用户原本的 1080P。
// 不改动原版任何代码，仅通过原版公开的 __hg2.reloadWithQuality / __hg2.snapshot 接口操作。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  var W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var PREF_KEY = 'hgx_smooth_quality_pref';
  var HIGH_RATE = 1.5;
  var COOLDOWN = 12000;
  var enabled = true;
  var switching = false;
  var lastSwitch = 0;
  var lowSince = 0;
  var lastRate = 1;

  function getPref() {
    try { return localStorage.getItem(PREF_KEY) || ''; } catch (e) { return ''; }
  }
  function setPref(q) {
    try { localStorage.setItem(PREF_KEY, q); } catch (e) {}
  }
  // 首次运行时记住用户原本选择的画质（原版保存在 hg_helper_quality）
  (function initPref() {
    if (getPref()) return;
    var q = '';
    try { q = localStorage.getItem('hg_helper_quality') || ''; } catch (e) {}
    if (q === '1080p' || q === '720p' || q === '480p' || q === '540p') setPref(q);
    else setPref('1080p');
  })();

  function toast(msg) {
    var id = 'hgx-smooth-toast';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.style.cssText = 'position:fixed;right:16px;top:60px;z-index:2147483646;padding:8px 14px;border-radius:8px;background:rgba(20,20,22,.9);color:#fff;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Microsoft YaHei",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);pointer-events:none;transition:opacity .25s;';
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 2600);
  }

  function snapshot() {
    try { return W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; } catch (e) { return null; }
  }

  function applyQuality(q, reason) {
    if (switching || !W.__hg2 || typeof W.__hg2.reloadWithQuality !== 'function') return;
    switching = true;
    lastSwitch = Date.now();
    try {
      var v = document.querySelector('.xgplayer video');
      var at = v ? v.currentTime : 0;
      var rate = v ? v.playbackRate : 1;
      var p = W.__hg2.reloadWithQuality(q, { autoplay: true, startAt: at });
      Promise.resolve(p).catch(function () {}).then(function () {
        // 重载后 xgplayer 可能把倍速重置为 1x，恢复原来的倍速
        setTimeout(function () {
          var v2 = document.querySelector('.xgplayer video');
          if (v2 && rate > 1 && Math.abs(v2.playbackRate - rate) > 0.05) {
            try { v2.playbackRate = rate; } catch (e) {}
          }
          switching = false;
        }, 300);
      });
      toast('红果助手：' + reason + '，已切至 ' + q.toUpperCase());
    } catch (e) { switching = false; }
  }

  setInterval(function () {
    var s = snapshot();
    if (!enabled || !s || !s.active || !s.ep || !s.ready) return;
    var v = document.querySelector('.xgplayer video');
    if (!v) return;
    var rate = v.playbackRate || 1;
    if (rate !== lastRate) { lastRate = rate; lowSince = 0; }
    var now = Date.now();
    if (now - lastSwitch < COOLDOWN || switching) return;
    var pref = getPref() || '1080p';
    var actual = s.actualQuality || s.quality || '';
    if (rate >= HIGH_RATE && actual === '1080p') {
      applyQuality('720p', rate + 'x 倍速下 1080P 软件解码易卡顿');
      return;
    }
    if (rate < HIGH_RATE && actual !== pref && pref === '1080p') {
      if (!lowSince) lowSince = now;
      if (now - lowSince >= 3000) { applyQuality(pref, '已恢复 ' + rate + 'x 倍速'); lowSince = 0; }
    }
  }, 500);

  W.__hgSmooth = {
    setEnabled: function (v) { enabled = !!v; return enabled; },
    setPreferredQuality: function (q) { setPref(q); return q; },
    getPreferredQuality: getPref,
    snapshot: snapshot,
  };
})();

// ---- addon: 04-account-sync.js ----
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

// ---- addon: 05-webcodecs-hevc.js ----
// 方案A：WebCodecs 硬件 HEVC 解码（保持 upstream 逐字节不变）
// 原理：拦截 upstream 创建 libde265 Worker 时用的 Blob/URL，向 Worker 源码末尾追加覆盖层；
// 覆盖层复用 upstream 的 MP4 解析 (st / it / Nr) 与音频 M4A 封装，改用 WebCodecs
// VideoDecoder 硬件解码并输出与 upstream 完全一致的 YUV420 帧协议。
// 若当前浏览器/系统不支持 HEVC WebCodecs，自动回退到 upstream 原始 libde265 解码器。
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof VideoDecoder === 'undefined') return;
  if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return;
  const TAG = '[红果助手/WebCodecs]';
  const OrigBlob = window.Blob;
  const OrigCreateObjectURL = URL.createObjectURL.bind(URL);
  let capturedBundle = null;
  let capturedBlob = null;
  let disabled = false;

  // 捕获 upstream 的 WORKER_BUNDLE 字符串（同步完成，不读取 Blob 内容）
  function WrappedBlob(parts, opts) {
    if (!new.target) throw new TypeError('Please use the new operator with the Blob constructor');
    const b = Reflect.construct(OrigBlob, arguments, new.target);
    try {
      if (Array.isArray(parts) && parts.length === 1 && typeof parts[0] === 'string') {
        const s = parts[0];
        if (s.length > 50000 && s.includes('function st(n)') && s.includes('hvcC') && s.includes('self.onmessage')) {
          capturedBundle = s;
          capturedBlob = b;
        }
      }
    } catch (e) {}
    return b;
  }
  WrappedBlob.prototype = OrigBlob.prototype;
  try { Object.defineProperty(WrappedBlob, 'name', { value: 'Blob' }); } catch (e) {}
  window.Blob = WrappedBlob;

  URL.createObjectURL = function (obj) {
    if (!disabled && obj === capturedBlob && capturedBundle) {
      try {
        const patched = capturedBundle + '\n' + WORKER_OVERRIDE;
        return OrigCreateObjectURL(new OrigBlob([patched], { type: 'text/javascript' }));
      } catch (e) {
        console.warn(TAG, '补丁失败，回退原版 Worker', e);
        disabled = true;
      }
    }
    return OrigCreateObjectURL(obj);
  };

  // 该函数源码会直接追加到 upstream Worker 模块末尾执行（不依赖 eval，避开 CSP unsafe-eval 限制），
  // 因此可直接访问 upstream Worker 模块作用域中的 YA / U / cA / st / it / Nr 等绑定。
  function __hgWebCodecsWorkerBody() {
    const __origOnMessage = self.onmessage;
    const wc = {
      gen: -1, U: null, cA: null, decoder: null,
      nextSample: 0, until: 1e12, startPts: 0,
      pumping: false, stopped: false, errors: 0,
    };
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    // 从解密后的 MP4 中定位 hvcC box（VideoDecoder.description 需要 hvcC 内容，不含 8 字节 box 头）
    function findHvcC(bytes) {
      for (let i = 0; i + 31 <= bytes.length; i++) {
        if (bytes[i + 4] === 0x68 && bytes[i + 5] === 0x76 && bytes[i + 6] === 0x63 && bytes[i + 7] === 0x43) {
          const size = ((bytes[i] << 24) | (bytes[i + 1] << 16) | (bytes[i + 2] << 8) | bytes[i + 3]) >>> 0;
          if (size >= 31 && i + size <= bytes.length && bytes[i + 8] === 1) {
            const desc = bytes.slice(i + 8, i + size);
            if (desc[22] > 0 && desc[22] < 10) return desc; // numOfArrays 合理
          }
        }
      }
      return null;
    }

    function codecFromDesc(desc) {
      if (!desc || desc.length < 23 || desc[0] !== 1) return null;
      const p = desc[1] & 31;
      const tier = (desc[1] >> 5) & 1 ? 'H' : 'L';
      const level = desc[12];
      const compat = ((desc[2] << 24) | (desc[3] << 16) | (desc[4] << 8) | desc[5]) >>> 0;
      const compatHex = compat.toString(16).replace(/0+$/, '') || '0';
      let cHex = '';
      for (let k = 6; k < 12; k++) cHex += desc[k].toString(16).padStart(2, '0');
      while (cHex.length > 2 && cHex.endsWith('00')) cHex = cHex.slice(0, -2);
      const cDigit = cHex.replace(/0+$/, '') || '0';
      const base = 'hvc1.' + p + '.' + compatHex + '.' + tier + level;
      return [base + '.' + cHex, base + '.' + cDigit, base];
    }

    function nalTypesExist(data, want) {
      const lenSize = wc.U.nalLengthSize || 4;
      const found = new Set();
      for (let p = 0; p + lenSize <= data.length; ) {
        let n = 0;
        for (let k = 0; k < lenSize; k++) n = n * 256 + data[p + k];
        p += lenSize;
        if (n <= 0 || p + n > data.length) break;
        found.add((data[p] >> 1) & 63);
        p += n;
        if (found.size >= want.length) break;
      }
      return want.every((t) => found.has(t));
    }

    function makeChunk(sample) {
      const lenSize = wc.U.nalLengthSize || 4;
      const raw = YA.subarray(sample.offset, sample.offset + sample.size);
      let data;
      if (lenSize === 4) {
        data = raw.slice();
      } else {
        const parts = [];
        for (let p = 0; p + lenSize <= raw.length; ) {
          let n = 0;
          for (let k = 0; k < lenSize; k++) n = n * 256 + raw[p + k];
          p += lenSize;
          if (n <= 0 || p + n > raw.length) break;
          const b = new Uint8Array(4 + n);
          b[0] = (n >>> 24) & 255; b[1] = (n >>> 16) & 255; b[2] = (n >>> 8) & 255; b[3] = n & 255;
          b.set(raw.subarray(p, p + n), 4);
          parts.push(b);
          p += n;
        }
        let total = 0; for (const b of parts) total += b.length;
        data = new Uint8Array(total);
        let o = 0; for (const b of parts) { data.set(b, o); o += b.length; }
      }
      // 关键帧若码流内不含 VPS/SPS/PPS，则把 hvcC 里的参数集补在前面
      let out = data;
      if (sample.keyframe && wc.U.parameterSets && wc.U.parameterSets.length && !nalTypesExist(data, [32, 33])) {
        let extra = 0;
        for (const ps of wc.U.parameterSets) extra += 4 + ps.data.length;
        out = new Uint8Array(extra + data.length);
        let o = 0;
        for (const ps of wc.U.parameterSets) {
          const n = ps.data.length;
          out[o++] = (n >>> 24) & 255; out[o++] = (n >>> 16) & 255; out[o++] = (n >>> 8) & 255; out[o++] = n & 255;
          out.set(ps.data, o); o += n;
        }
        out.set(data, o);
      }
      return new EncodedVideoChunk({
        type: sample.keyframe ? 'key' : 'delta',
        timestamp: Math.round(sample.pts * 1e6),
        duration: Math.max(1, Math.round((sample.duration || 0) * 1e6)),
        data: out,
      });
    }

    function onFrame(frame) {
      try {
        const pts = frame.timestamp / 1e6;
        if (pts + 0.001 >= wc.startPts) {
          const w = frame.codedWidth, h = frame.codedHeight;
          const cw = Math.ceil(w / 2), ch = Math.ceil(h / 2);
          const need = w * h + 2 * cw * ch;
          const buf = new Uint8Array(need);
          let ok = false;
          try {
            frame.copyTo(buf, {
              format: 'I420', codedWidth: w, codedHeight: h,
              layout: [
                { offset: 0, stride: w, rows: h },
                { offset: w * h, stride: cw, rows: ch },
                { offset: w * h + cw * ch, stride: cw, rows: ch },
              ],
            });
            ok = true;
          } catch (e) {
            frame.copyTo(buf, { format: 'I420' });
            ok = true;
          }
          if (ok && buf.length === need) {
            const y = buf.slice(0, w * h);
            const u = buf.slice(w * h, w * h + cw * ch);
            const v = buf.slice(w * h + cw * ch);
            const cs = frame.colorSpace || {};
            const matrix = cs.matrix === 'bt709' ? 1 : (cs.matrix === 'bt2020-ncl' || cs.matrix === 'bt2020-cl' ? 9 : 0);
            const fullRange = cs.fullRange === 'full' ? 1 : 0;
            self.postMessage({
              type: 'frame', gen: wc.gen, pts,
              width: w, height: h, chromaW: cw, chromaH: ch,
              fullRange, matrix,
              y: y.buffer, u: u.buffer, v: v.buffer,
            }, [y.buffer, u.buffer, v.buffer]);
          }
        }
      } catch (e) {
        wc.errors++;
      } finally {
        try { frame.close(); } catch (e) {}
      }
    }

    function onDecoderError(e) {
      self.postMessage({ type: 'error', gen: wc.gen, message: 'WebCodecs 解码错误: ' + ((e && e.message) || e) });
    }

    async function pump() {
      if (wc.pumping || !wc.decoder || wc.stopped) return;
      wc.pumping = true;
      try {
        const samples = wc.U.samples;
        let count = 0;
        while (wc.decoder && !wc.stopped) {
          if (wc.decoder.decodeQueueSize > 6) { await sleep(15); continue; }
          if (wc.nextSample >= samples.length) {
            try { await wc.decoder.flush(); } catch (e) {}
            try { wc.decoder.close(); } catch (e) {}
            wc.decoder = null;
            self.postMessage({ type: 'chunkDone', gen: wc.gen, nextSample: wc.nextSample, eof: true, errors: wc.errors });
            return;
          }
          const s = samples[wc.nextSample];
          wc.nextSample++;
          count++;
          try { wc.decoder.decode(makeChunk(s)); } catch (e) { wc.errors++; }
          if (s.dts >= wc.until || count >= 600) break;
        }
        if (wc.decoder) {
          self.postMessage({ type: 'chunkDone', gen: wc.gen, nextSample: wc.nextSample, eof: false, errors: wc.errors });
        }
      } catch (e) {
        self.postMessage({ type: 'error', gen: wc.gen, message: 'WebCodecs pump: ' + ((e && e.message) || e) });
      } finally {
        wc.pumping = false;
      }
    }

    self.onmessage = async (ev) => {
      const k = ev.data || {};
      try {
        if (k.type === 'init') {
          YA = new Uint8Array(k.buffer);
          cA = st(YA);
          U = cA.video;
          wc.U = U; wc.cA = cA; wc.gen = k.gen; wc.nextSample = 0; wc.stopped = false; wc.errors = 0;
          let audio = null;
          try { audio = it(YA, cA); } catch (e) {}
          const audioBuf = audio ? audio.buffer.slice(audio.byteOffset, audio.byteOffset + audio.byteLength) : null;
          const desc = findHvcC(YA);
          const codecs = codecFromDesc(desc) || [];
          let cfg = null, hw = false;
          if (desc && codecs.length && typeof VideoDecoder !== 'undefined' && /hvc|hev/i.test(U.codec || 'hvc1')) {
            const candidates = [];
            for (const c of codecs) { candidates.push(c); candidates.push(c.replace(/^hvc1/, 'hev1')); }
            for (const preferHw of [true, false]) {
              for (const c of candidates) {
                const tryCfg = {
                  codec: c, description: desc,
                  codedWidth: U.width, codedHeight: U.height,
                  hardwareAcceleration: preferHw ? 'prefer-hardware' : 'no-preference',
                  optimizeForLatency: true,
                };
                try {
                  const sup = await VideoDecoder.isConfigSupported(tryCfg);
                  if (sup.supported) { cfg = sup.config || tryCfg; hw = preferHw; break; }
                } catch (e) {}
              }
              if (cfg) break;
            }
          }
          if (!cfg) {
            // 当前设备不支持 WebCodecs HEVC：无感切回 upstream 的 libde265 WASM 解码
            self.onmessage = __origOnMessage;
            return __origOnMessage({ data: k });
          }
          const dec = new VideoDecoder({ output: onFrame, error: onDecoderError });
          dec.configure(cfg);
          wc.decoder = dec;
          self.postMessage({
            type: 'meta', gen: k.gen, codec: U.codec,
            width: U.width, height: U.height, duration: U.duration,
            sampleCount: U.samples.length,
            hasAudio: !!audioBuf, audioM4a: audioBuf,
            audioSampleRate: cA.audio ? cA.audio.sampleRate : 0,
            audioChannels: cA.audio ? cA.audio.channels : 0,
            audioDuration: cA.audio ? cA.audio.duration : 0,
          }, audioBuf ? [audioBuf] : []);
          self.postMessage({ type: '__hgWebCodecs', gen: k.gen, active: true, codec: cfg.codec, hardware: hw });
        } else if (k.type === 'start') {
          if (!wc.decoder || k.gen !== wc.gen) return;
          wc.nextSample = Nr(k.from);
          wc.startPts = Math.max(0, k.from - 0.06);
          wc.until = k.until;
          pump();
        } else if (k.type === 'extend') {
          if (!wc.decoder || k.gen !== wc.gen) return;
          wc.until = k.until;
          pump();
        } else if (k.type === 'stop') {
          wc.stopped = true;
          if (wc.decoder) { try { wc.decoder.close(); } catch (e) {} wc.decoder = null; }
        }
      } catch (e) {
        self.postMessage({ type: 'error', gen: k.gen, message: String((e && e.message) || e) });
      }
    };
  }

  const WORKER_OVERRIDE = '\n;(' + __hgWebCodecsWorkerBody.toString() + ')();\n';

  // 在主页面提示当前硬件解码能力（不影响播放）
  Promise.resolve().then(async () => {
    try {
      const probe = await VideoDecoder.isConfigSupported({
        codec: 'hvc1.1.6.L120.90', codedWidth: 1920, codedHeight: 1080,
        hardwareAcceleration: 'prefer-hardware',
      });
      console.info(TAG, probe.supported ? 'WebCodecs HEVC 硬件解码可用（1080P/2x 无降画质）' : 'WebCodecs HEVC 不可用，将使用原版软件解码');
    } catch (e) { console.info(TAG, 'WebCodecs 探测失败，将使用原版软件解码'); }
  });
})();
