// Browser AI depth worker. Image never leaves the device; only model
// weights are downloaded (once, then Cache Storage) from Hugging Face.
//
// Models (all Apache-2.0, commercial use OK — see BEST-MODEL.md):
//  lite/medium: onnx-community/depth-anything-v2-small q8 (~27 MB) /
//               fp16 (~50 MB) via Transformers.js. Output = disparity
//               (near = high), already relief-shaped.
//  best:        onnx-community/depth-anything-v3-base fp32 (~413 MB,
//               DA3-BASE 0.12B) via ONNX Runtime Web direct, 5-D input
//               pixel_values [1,1,3,H,W], output predicted_depth
//               (far = high, inverted here). Falls back to V2 Small
//               fp32 (~99 MB) if DA3 cannot load/run on this device.
// DA3 Mono Large (0.35B, Apache-2.0) has no browser-ready ONNX build:
// published exports are 1.34 GB fp32 or static-shape NPU builds, so it
// stays in the local Windows edition. See BEST-MODEL.md for the path.
const HF = 'https://huggingface.co';
const DA3_REV = 'c56b234c94b459a116d5dc782edf4f2db5889276';
const DA3_FILES = [
  { name: 'model.onnx', url: `${HF}/onnx-community/depth-anything-v3-base/resolve/${DA3_REV}/onnx/model.onnx` },
  { name: 'model.onnx_data', url: `${HF}/onnx-community/depth-anything-v3-base/resolve/${DA3_REV}/onnx/model.onnx_data` },
];
const ORT_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/';
const TF_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.1';
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];
const post = (type, extra = {}, transfer = []) => postMessage({ type, ...extra }, transfer);
const progress = (stage, loaded, total) =>
  post('ai-progress', { stage, loaded, total, pct: total ? Math.round(100 * loaded / total) : null });

async function decode(file, maxSide) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.max(14, Math.round(bmp.width * k / 14) * 14);
  const h = Math.max(14, Math.round(bmp.height * k / 14) * 14);
  const ctx = new OffscreenCanvas(w, h).getContext('2d');
  ctx.drawImage(bmp, 0, 0, w, h); bmp.close();
  return { w, h, rgba: ctx.getImageData(0, 0, w, h).data };
}
function toTensor({ w, h, rgba }, views) {
  const n = w * h, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++)
    out[c * n + i] = (rgba[4 * i + c] / 255 - MEAN[c]) / STD[c];
  return { data: out, dims: views ? [1, 1, 3, h, w] : [1, 3, h, w] };
}
// Fetch with progress + Cache Storage so the 413 MB Best model is a
// one-time download. Cache name is versioned by pinned revision.
async function cachedFetch(url, stage) {
  const cache = await caches.open(`reliefadda-models-${DA3_REV.slice(0, 8)}`);
  const hit = await cache.match(url);
  if (hit) { const b = await hit.arrayBuffer(); progress(stage + ' (cached)', b.byteLength, b.byteLength); return b; }
  const res = await fetch(url);
  if (!res.ok) throw Error(`Model download failed (${res.status})`);
  const total = +res.headers.get('content-length') || 0;
  const reader = res.body.getReader(), chunks = []; let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); loaded += value.byteLength; progress(stage, loaded, total);
  }
  const buf = new Uint8Array(loaded); let at = 0;
  for (const c of chunks) { buf.set(c, at); at += c.byteLength; }
  try { await cache.put(url, new Response(buf.slice(), { headers: { 'content-type': 'application/octet-stream' } })); } catch { /* quota: run uncached */ }
  return buf.buffer;
}
let da3Session = null, da3Backend = null;
async function runDA3(file) {
  const img = await decode(file, 756);
  if (!da3Session) {
    const ort = await import(ORT_CDN + 'ort.webgpu.min.mjs');
    ort.env.wasm.wasmPaths = ORT_CDN;
    const [model, data] = await Promise.all([
      cachedFetch(DA3_FILES[0].url, 'Downloading Best model (DA3 Base, ~413 MB once)'),
      cachedFetch(DA3_FILES[1].url, 'Downloading Best model weights'),
    ]);
    const externalData = [{ path: 'model.onnx_data', data: new Uint8Array(data) }];
    for (const ep of (navigator.gpu ? ['webgpu', 'wasm'] : ['wasm'])) {
      try {
        progress(`Starting Best model (${ep})`, 0, 0);
        da3Session = await ort.InferenceSession.create(model, { executionProviders: [ep], externalData });
        da3Backend = ep; da3Session._ort = ort; break;
      } catch (e) { if (ep === 'wasm') throw e; }
    }
  }
  const ort = da3Session._ort, t = toTensor(img, true);
  progress(`Running Best model (${da3Backend})`, 0, 0);
  const out = await da3Session.run({ pixel_values: new ort.Tensor('float32', t.data, t.dims) });
  const depth = out.predicted_depth?.data || out.depth?.data;
  if (!depth) throw Error('DA3 output missing predicted_depth');
  // DA3 depth: far = high. Relief wants near = high, so invert after
  // percentile clipping in the relief worker (sign flag below).
  return { w: img.w, h: img.h, depth: Float32Array.from(depth), nearHigh: false, model: `DA3 Base fp32 (${da3Backend})` };
}
const v2Pipes = {};
async function runV2(file, dtype) {
  const key = dtype;
  if (!v2Pipes[key]) {
    const { pipeline, env } = await import(TF_CDN);
    env.allowLocalModels = false; // weights from HF, cached by Transformers.js
    const make = device => pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', {
      device, dtype,
      progress_callback: p => { if (p.status === 'progress') progress(`Downloading AI model (${dtype})`, p.loaded, p.total); },
    });
    try { v2Pipes[key] = { pipe: await make(navigator.gpu ? 'webgpu' : 'wasm'), backend: navigator.gpu ? 'webgpu' : 'wasm' }; }
    catch { v2Pipes[key] = { pipe: await make('wasm'), backend: 'wasm' }; }
  }
  const { pipe, backend } = v2Pipes[key];
  progress(`Running AI model (${backend})`, 0, 0);
  const url = URL.createObjectURL(file);
  try {
    const { predicted_depth } = await pipe(url);
    const [h, w] = predicted_depth.dims.slice(-2);
    return { w, h, depth: Float32Array.from(predicted_depth.data), nearHigh: true, model: `Depth Anything V2 Small ${dtype} (${backend})` };
  } finally { URL.revokeObjectURL(url); }
}
onmessage = async ({ data: { file, tier } }) => {
  try {
    let r;
    if (tier === 'best') {
      try { r = await runDA3(file); }
      catch (e) {
        post('ai-progress', { stage: `Best model unavailable on this device (${e.message}); falling back to V2 Small fp32 (~99 MB)`, loaded: 0, total: 0, pct: null });
        r = await runV2(file, 'fp32');
      }
    } else r = await runV2(file, tier === 'lite' ? 'q8' : 'fp16');
    post('ai-depth', r, [r.depth.buffer]);
  } catch (e) { post('ai-error', { message: e.message || String(e) }); }
};
