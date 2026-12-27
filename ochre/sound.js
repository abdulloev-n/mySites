// Real key recordings (CC0, see audio/CREDITS.md).
const FILES = [1, 2, 3, 4, 5, 6].map((i) => `audio/tactile-${i}.mp3`);

let ctx;
let out;
export let analyser;
export const state = { on: true };
const bank = [];

// download early, decode once audio is allowed
const raw = FILES.map((url) => fetch(url).then((r) => r.arrayBuffer()).catch(() => null));

// cuts a recording with several presses into single hits
function slice(buffer) {
  const data = buffer.getChannelData(0);
  const rate = buffer.sampleRate;
  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  const hits = [];
  for (let i = 0; i < data.length; i++) {
    if (Math.abs(data[i]) < peak * 0.22) continue;
    const from = Math.max(0, i - Math.floor(rate * 0.004));
    hits.push({ buffer, from: from / rate, length: Math.min(0.16, (data.length - from) / rate) });
    i += Math.floor(rate * 0.18);
  }
  return hits;
}

// every hit is levelled to the same loudness
function level(hit) {
  const data = hit.buffer.getChannelData(0);
  const start = Math.floor(hit.from * hit.buffer.sampleRate);
  const end = Math.min(data.length, start + Math.floor(hit.length * hit.buffer.sampleRate));
  let peak = 0.01;
  for (let i = start; i < end; i++) peak = Math.max(peak, Math.abs(data[i]));
  return { ...hit, gain: 0.8 / peak };
}

// browsers only allow audio after a click or a key press
export function unlock() {
  if (ctx) { ctx.resume(); return; }
  ctx = new AudioContext();
  out = ctx.createGain();
  analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  out.connect(analyser).connect(ctx.destination);
  raw.forEach(async (file) => {
    const bytes = await file;
    if (bytes) bank.push(...slice(await ctx.decodeAudioData(bytes)).map(level));
  });
}

export function play(width = 1, release = false) {
  if (!state.on || !ctx) return;
  if (!bank.length) return;
  const hit = bank[Math.floor(Math.random() * bank.length)];
  const source = ctx.createBufferSource();
  source.buffer = hit.buffer;
  // wider keys sound deeper, the release is lighter and higher
  source.playbackRate.value = (0.97 + Math.random() * 0.06) * (release ? 1.35 : 1 / width ** 0.16);
  const gain = ctx.createGain();
  gain.gain.value = hit.gain * (release ? 0.18 : 1);
  source.connect(gain).connect(out);
  source.start(0, hit.from, hit.length);
}
