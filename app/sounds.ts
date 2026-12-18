let actx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!actx) actx = new AudioContext();
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

const cache: Record<string, AudioBuffer> = {};

async function load(url: string): Promise<AudioBuffer> {
  if (cache[url]) return cache[url];
  const ac = getCtx();
  const res = await fetch(url);
  const arr = await res.arrayBuffer();
  const buf = await ac.decodeAudioData(arr);
  cache[url] = buf;
  return buf;
}

const BOOMS = ['/sounds/boom1.mp3', '/sounds/boom2.mp3', '/sounds/boom3.mp3'];
let preloaded = false;

export function preloadSounds() {
  if (preloaded) return;
  preloaded = true;
  [...BOOMS, '/sounds/whistle.mp3'].forEach(s => load(s).catch(() => {}));
}

export async function playExplosion() {
  const ac = getCtx();
  try {
    const buf = await load(BOOMS[Math.floor(Math.random() * BOOMS.length)]);
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.88 + Math.random() * 0.25;

    const gain = ac.createGain();
    gain.gain.value = 0.55 + Math.random() * 0.45;

    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  } catch { /* silent fail */ }
}

export async function playWhistle() {
  const ac = getCtx();
  try {
    const buf = await load('/sounds/whistle.mp3');
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = 0.9 + Math.random() * 0.3;

    const gain = ac.createGain();
    gain.gain.value = 0.4 + Math.random() * 0.3;

    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  } catch { /* silent fail */ }
}
