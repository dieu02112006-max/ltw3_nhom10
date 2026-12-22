export const soundPresets = [
  { id: 'delta', name: 'Delta Waves', category: 'Focus', detail: 'Âm nền trầm', icon: '🌊', mode: 'delta', color: 'blue' },
  { id: 'theta', name: 'Theta Waves', category: 'Focus', detail: 'Âm nền nhẹ', icon: '🌊', mode: 'theta', color: 'blue' },
  { id: 'rain', name: 'Mưa ngoài hiên', category: 'Nature', detail: 'Tiếng mưa đều trên cửa sổ', icon: '☂', mode: 'rain', color: 'blue' },
  { id: 'cafe', name: 'Quán cà phê', category: 'Places', detail: 'Âm thanh nền ấm áp, nhẹ nhàng', icon: '☕', mode: 'cafe', color: 'amber' },
  { id: 'forest', name: 'Rừng buổi sớm', category: 'Nature', detail: 'Gió nhẹ và tiếng chim xa', icon: '♧', mode: 'forest', color: 'green' },
  { id: 'fireplace', name: 'Fireplace', category: 'Places', detail: 'Lửa tí tách', icon: '🔥', mode: 'fireplace', color: 'amber' },
  { id: 'lava', name: 'Lava', category: 'Nature', detail: 'Âm trầm chuyển động chậm', icon: '🌋', mode: 'lava', color: 'amber' },
  { id: 'ocean', name: 'Sóng biển', category: 'Nature', detail: 'Nhịp sóng chậm rãi bên bờ', icon: '≈', mode: 'ocean', color: 'teal' },
  { id: 'keyboard', name: 'Keyboard Typing', category: 'Places', detail: 'Tiếng gõ bàn phím', icon: '⌨️', mode: 'keyboard', color: 'lavender' },
  { id: 'design-lab', name: 'Design Lab', category: 'Places', detail: 'Âm nền không gian làm việc', icon: '🎨', mode: 'design', color: 'lavender' },
  { id: 'office', name: 'Office', category: 'Places', detail: 'Tiếng văn phòng nhỏ nhẹ', icon: '🏢', mode: 'office', color: 'blue' },
  { id: 'cat-purr', name: 'Cat Purr', category: 'Nature', detail: 'Tiếng rừ rừ êm dịu', icon: '🐈', mode: 'purr', color: 'amber' },
  { id: 'wind-chimes', name: 'Wind Chimes', category: 'Nature', detail: 'Chuông gió trong gió nhẹ', icon: '🎐', mode: 'chimes', color: 'teal' },
  { id: 'white-noise', name: 'White noise', category: 'Focus', detail: 'Âm nền đều, ít gây xao nhãng', icon: '〰', mode: 'white', color: 'lavender' },
];

const DEFAULT_LAYER_VOLUME = 35;
let audioContext;
let masterGain;
let layers = new Map();

function readNumber(key, fallback) {
  const stored = localStorage.getItem(key);
  if (stored === null) return fallback;
  const value = Number(stored);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : fallback;
}

let masterVolume = readNumber('vs-sound-volume', 35);
let layerVolumes;
try { layerVolumes = JSON.parse(localStorage.getItem('vs-sound-layer-volumes') || '{}'); }
catch { layerVolumes = {}; }
if (!layerVolumes || typeof layerVolumes !== 'object' || Array.isArray(layerVolumes)) layerVolumes = {};

function ensureAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error('Trình duyệt chưa hỗ trợ phát âm thanh.');
  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new AudioContextClass();
    masterGain = null;
    layers = new Map();
  }
  if (!masterGain) {
    masterGain = audioContext.createGain();
    masterGain.gain.value = masterVolume / 100;
    masterGain.connect(audioContext.destination);
  }
  return audioContext;
}

function addNoise(ctx, output, filterFrequency, gainValue, q = 0.4) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = filterFrequency;
  filter.Q.value = q;
  gain.gain.value = gainValue;
  source.connect(filter).connect(gain).connect(output);
  source.start();
  return { source, filter, gain };
}

function stopLayer(id) {
  const layer = layers.get(id);
  if (!layer) return;
  layer.intervals.forEach(window.clearInterval);
  layer.nodes.forEach((node) => {
    try { node.stop?.(); } catch { /* A source may already have stopped. */ }
    try { node.disconnect(); } catch { /* A node may already be disconnected. */ }
  });
  try { layer.bus.disconnect(); } catch { /* Already disconnected. */ }
  layers.delete(id);
}

function startLayer(preset) {
  const ctx = ensureAudio();
  const bus = ctx.createGain();
  const storedVolume = Number(layerVolumes[preset.id]);
  const savedLayerVolume = layerVolumes[preset.id] === undefined || !Number.isFinite(storedVolume) || storedVolume <= 0
    ? DEFAULT_LAYER_VOLUME
    : Math.max(0, Math.min(100, storedVolume));
  bus.gain.value = savedLayerVolume / 100;
  bus.connect(masterGain);
  const layer = { bus, nodes: [], intervals: [] };
  layers.set(preset.id, layer);

  if (preset.mode === 'rain') layer.nodes.push(...Object.values(addNoise(ctx, bus, 1500, 0.26, 0.7)));
  if (preset.mode === 'cafe') layer.nodes.push(...Object.values(addNoise(ctx, bus, 620, 0.2, 0.2)));
  if (preset.mode === 'design') layer.nodes.push(...Object.values(addNoise(ctx, bus, 900, 0.13, 0.25)));
  if (preset.mode === 'office') layer.nodes.push(...Object.values(addNoise(ctx, bus, 1250, 0.11, 0.2)));
  if (preset.mode === 'white') layer.nodes.push(...Object.values(addNoise(ctx, bus, 4200, 0.14, 0.15)));
  if (preset.mode === 'lava') {
    const rumble = addNoise(ctx, bus, 180, 0.3, 0.9);
    layer.nodes.push(...Object.values(rumble));
    layer.intervals.push(window.setInterval(() => {
      const time = ctx.currentTime;
      rumble.gain.gain.setTargetAtTime(0.08 + Math.random() * 0.23, time, 0.8);
    }, 1800));
  }
  if (preset.mode === 'purr') {
    const purr = addNoise(ctx, bus, 280, 0.19, 0.8);
    layer.nodes.push(...Object.values(purr));
    layer.intervals.push(window.setInterval(() => {
      const time = ctx.currentTime;
      purr.gain.gain.setTargetAtTime(0.08 + Math.random() * 0.15, time, 0.12);
    }, 240));
  }
  if (preset.mode === 'delta' || preset.mode === 'theta') {
    const base = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const baseGain = ctx.createGain();
    const overtoneGain = ctx.createGain();
    const beat = preset.mode === 'delta' ? 2 : 6;
    base.type = 'sine'; overtone.type = 'sine';
    base.frequency.value = 180; overtone.frequency.value = 180 + beat;
    baseGain.gain.value = 0.035; overtoneGain.gain.value = 0.035;
    base.connect(baseGain).connect(bus); overtone.connect(overtoneGain).connect(bus);
    base.start(); overtone.start();
    layer.nodes.push(base, overtone, baseGain, overtoneGain);
  }
  if (preset.mode === 'fireplace' || preset.mode === 'keyboard' || preset.mode === 'chimes') {
    const schedule = () => {
      const source = ctx.createBufferSource();
      const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * 0.12)), ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
      const filter = ctx.createBiquadFilter();
      const envelope = ctx.createGain();
      const now = ctx.currentTime;
      source.buffer = buffer;
      filter.type = preset.mode === 'keyboard' ? 'highpass' : 'lowpass';
      filter.frequency.value = preset.mode === 'keyboard' ? 1800 : 900;
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(preset.mode === 'keyboard' ? 0.24 : 0.12, now + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + (preset.mode === 'chimes' ? 1.1 : 0.12));
      source.connect(filter).connect(envelope).connect(bus);
      source.start(now);
      source.stop(now + (preset.mode === 'chimes' ? 1.2 : 0.15));
      layer.nodes.push(source, filter, envelope);
      window.setTimeout(() => {
        layer.nodes = layer.nodes.filter((node) => node !== source && node !== filter && node !== envelope);
        try { filter.disconnect(); envelope.disconnect(); } catch { /* Already disconnected. */ }
      }, 1300);
    };
    schedule();
    layer.intervals.push(window.setInterval(schedule, preset.mode === 'keyboard' ? 260 + Math.random() * 460 : preset.mode === 'chimes' ? 1800 + Math.random() * 2400 : 450 + Math.random() * 1100));
  }
  if (preset.mode === 'forest') {
    layer.nodes.push(...Object.values(addNoise(ctx, bus, 420, 0.11, 0.3)));
    const chirp = () => {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      const now = ctx.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1900 + Math.random() * 800, now);
      oscillator.frequency.exponentialRampToValueAtTime(1300 + Math.random() * 400, now + 0.32);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.055, now + 0.06);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
      oscillator.connect(envelope).connect(bus);
      oscillator.start(now);
      oscillator.stop(now + 0.4);
      layer.nodes.push(oscillator, envelope);
      window.setTimeout(() => {
        layer.nodes = layer.nodes.filter((node) => node !== oscillator && node !== envelope);
        try { envelope.disconnect(); } catch { /* Already disconnected. */ }
      }, 500);
    };
    chirp();
    layer.intervals.push(window.setInterval(chirp, 2800 + Math.random() * 1800));
  }
  if (preset.mode === 'ocean') {
    const swell = addNoise(ctx, bus, 900, 0.25, 0.25);
    layer.nodes.push(...Object.values(swell));
    const now = ctx.currentTime;
    swell.gain.gain.setValueAtTime(0.08, now);
    swell.gain.gain.linearRampToValueAtTime(0.28, now + 3);
    swell.gain.gain.linearRampToValueAtTime(0.08, now + 6);
    layer.intervals.push(window.setInterval(() => {
      if (ctx.state !== 'running') return;
      const time = ctx.currentTime;
      swell.gain.gain.cancelScheduledValues(time);
      swell.gain.gain.setValueAtTime(swell.gain.gain.value, time);
      swell.gain.gain.linearRampToValueAtTime(0.28, time + 3);
      swell.gain.gain.linearRampToValueAtTime(0.08, time + 6);
    }, 6000));
  }
}

export function getSoundscapeState() {
  const volumes = Object.fromEntries(soundPresets.map((preset) => [preset.id, Number(layerVolumes[preset.id]) || 0]));
  return { activeIds: [...layers.keys()], masterVolume, layerVolumes: volumes };
}

export async function toggleSoundscape(trackId) {
  const preset = soundPresets.find((item) => item.id === trackId);
  if (!preset) return getSoundscapeState();
  ensureAudio();
  if (layers.has(trackId)) stopLayer(trackId);
  else {
    const savedVolume = Number(layerVolumes[trackId]);
    if (!Number.isFinite(savedVolume) || savedVolume <= 0) {
      layerVolumes = { ...layerVolumes, [trackId]: DEFAULT_LAYER_VOLUME };
      localStorage.setItem('vs-sound-layer-volumes', JSON.stringify(layerVolumes));
    }
    startLayer(preset);
  }
  if (audioContext.state !== 'running') await audioContext.resume();
  return getSoundscapeState();
}

export function setSoundscapeVolume(nextVolume) {
  masterVolume = Math.max(0, Math.min(100, Number(nextVolume)));
  localStorage.setItem('vs-sound-volume', String(masterVolume));
  if (masterGain && audioContext?.state !== 'closed') masterGain.gain.setTargetAtTime(masterVolume / 100, audioContext.currentTime, 0.04);
  return masterVolume;
}

export function setLayerVolume(id, nextVolume) {
  const volume = Math.max(0, Math.min(100, Number(nextVolume)));
  layerVolumes = { ...layerVolumes, [id]: volume };
  localStorage.setItem('vs-sound-layer-volumes', JSON.stringify(layerVolumes));
  const layer = layers.get(id);
  if (layer && audioContext?.state !== 'closed') layer.bus.gain.setTargetAtTime(volume / 100, audioContext.currentTime, 0.04);
  if (volume > 0 && !layer) {
    const preset = soundPresets.find((item) => item.id === id);
    if (preset) {
      startLayer(preset);
      audioContext.resume().catch(() => {});
    }
  } else if (volume === 0 && layer) stopLayer(id);
  return volume;
}

export async function stopSoundscape() {
  [...layers.keys()].forEach(stopLayer);
  if (audioContext && audioContext.state !== 'closed') await audioContext.suspend();
  return getSoundscapeState();
}
