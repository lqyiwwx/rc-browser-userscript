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
