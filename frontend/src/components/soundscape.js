export const soundPresets = [
  { id: 'delta', name: 'Delta Waves', category: 'Focus', detail: 'Âm nền trầm', icon: '🌊', mode: 'delta', color: 'blue' },
  { id: 'theta', name: 'Theta Waves', category: 'Focus', detail: 'Âm nền nhẹ', icon: '🌊', mode: 'theta', color: 'blue' },
  { id: 'rain', name: 'Mưa ngoài hiên', category: 'Nature', detail: 'Tiếng mưa đều trên cửa sổ', icon: '☂', mode: 'rain', color: 'blue' },
  { id: 'cafe', name: 'Quán cà phê', category: 'Places', detail: 'Âm thanh nền ấm áp, nhẹ nhàng', icon: '☕', mode: 'cafe', color: 'amber' },
  { id: 'forest', name: 'Rừng buổi sớm', category: 'Nature', detail: 'Gió nhẹ và tiếng chim xa', icon: '♧', mode: 'forest', color: 'green' },
  { id: 'fireplace', name: 'Fireplace', category: 'Places', detail: 'Lửa tí tách', icon: '🔥', mode: 'fireplace', color: 'amber' },
  { id: 'lava', name: 'Lava', category: 'Nature', detail: 'Âm trầm vọng từ xa', icon: '🌋', mode: 'lava', color: 'amber' },
  { id: 'ocean', name: 'Sóng biển', category: 'Nature', detail: 'Nhịp sóng chậm rãi bên bờ', icon: '≈', mode: 'ocean', color: 'teal' },
  { id: 'keyboard', name: 'Keyboard Typing', category: 'Places', detail: 'Tiếng gõ bàn phím', icon: '⌨️', mode: 'keyboard', color: 'lavender' },
  { id: 'design-lab', name: 'Design Lab', category: 'Places', detail: 'Âm nền phòng trưng bày', icon: '🎨', mode: 'design', color: 'lavender' },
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

const recordedSounds = new Set([
  'rain', 'cafe', 'forest', 'fireplace', 'ocean', 'keyboard',
  'design-lab', 'office', 'cat-purr', 'wind-chimes', 'lava',
]);

const decodedSounds = new Map();

function notifySoundscape() {
  window.dispatchEvent(new Event('vs-soundscape-change'));
}

export function subscribeSoundscape(listener) {
  window.addEventListener('vs-soundscape-change', listener);
  return () => window.removeEventListener('vs-soundscape-change', listener);
}

function loadRecordedSound(ctx, id) {
  if (decodedSounds.has(id)) return decodedSounds.get(id);
  const file = '/audio/soundboard-' + id + '.mp3';
  const loading = (async () => {
    const response = await fetch(file);
    if (!response.ok) throw new Error('Không tải được âm thanh ' + id + '.');
    return response.arrayBuffer();
  })()
    .then((bytes) => ctx.decodeAudioData(bytes))
    .then((buffer) => {
      let sum = 0;
      let peak = 0;
      let count = 0;
      for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
        const samples = buffer.getChannelData(channel);
        for (let index = 0; index < samples.length; index += 8) {
          const sample = samples[index];
          sum += sample * sample;
          peak = Math.max(peak, Math.abs(sample));
          count += 1;
        }
      }
      const rms = Math.sqrt(sum / Math.max(1, count));
      const gain = rms > 0 ? Math.min(16, 0.12 / rms, 2.85 / Math.max(peak, 0.001)) : 1;
      return { buffer, gain };
    })
    .catch((error) => {
      decodedSounds.delete(id);
      throw error;
    });
  decodedSounds.set(id, loading);
  // Keep a small cache because decoded recordings can be large.
  if (decodedSounds.size > 3) decodedSounds.delete(decodedSounds.keys().next().value);
  return loading;
}

function startLayer(preset) {
  const ctx = ensureAudio();
  const bus = ctx.createGain();
  const storedVolume = Number(layerVolumes[preset.id]);
  const savedLayerVolume = !Number.isFinite(storedVolume) || storedVolume <= 0
    ? DEFAULT_LAYER_VOLUME
    : Math.max(0, Math.min(100, storedVolume));
  bus.gain.value = savedLayerVolume / 100;
  bus.connect(masterGain);
  const layer = { bus, nodes: [], intervals: [] };
  layers.set(preset.id, layer);

  if (recordedSounds.has(preset.id)) {
    return loadRecordedSound(ctx, preset.id).then(({ buffer, gain }) => {
      if (layers.get(preset.id) !== layer) return;
      const source = ctx.createBufferSource();
      const level = ctx.createGain();
      const compressor = ctx.createDynamicsCompressor();
      source.buffer = buffer;
      source.loop = true;
      level.gain.value = gain;
      compressor.threshold.value = -12;
      compressor.knee.value = 12;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      source.connect(level).connect(compressor).connect(bus);
      layer.nodes.push(source, level, compressor);
      source.start();
    }).catch((error) => {
      if (layers.get(preset.id) === layer) stopLayer(preset.id);
      throw error;
    });
  }

  if (preset.mode === 'white') {
    layer.nodes.push(...Object.values(addNoise(ctx, bus, 4200, 0.35, 0.15)));
  }
  if (preset.mode === 'delta' || preset.mode === 'theta') {
    const base = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const baseGain = ctx.createGain();
    const overtoneGain = ctx.createGain();
    const beat = preset.mode === 'delta' ? 2 : 6;
    base.type = 'sine'; overtone.type = 'sine';
    base.frequency.value = 180; overtone.frequency.value = 180 + beat;
    baseGain.gain.value = 0.12; overtoneGain.gain.value = 0.12;
    base.connect(baseGain).connect(bus); overtone.connect(overtoneGain).connect(bus);
    base.start(); overtone.start();
    layer.nodes.push(base, overtone, baseGain, overtoneGain);
  }
  return Promise.resolve();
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
    await Promise.all([audioContext.resume(), startLayer(preset)]);
  }
  if (audioContext.state !== 'running') await audioContext.resume();
  return getSoundscapeState();
}

export function setSoundscapeVolume(nextVolume) {
  masterVolume = Math.max(0, Math.min(100, Number(nextVolume)));
  localStorage.setItem('vs-sound-volume', String(masterVolume));
  if (masterGain && audioContext?.state !== 'closed') masterGain.gain.setTargetAtTime(masterVolume / 100, audioContext.currentTime, 0.04);
  notifySoundscape();
  return masterVolume;
}

export function setLayerVolume(id, nextVolume, onError) {
  const volume = Math.max(0, Math.min(100, Number(nextVolume)));
  layerVolumes = { ...layerVolumes, [id]: volume };
  localStorage.setItem('vs-sound-layer-volumes', JSON.stringify(layerVolumes));
  const layer = layers.get(id);
  if (layer && audioContext?.state !== 'closed') layer.bus.gain.setTargetAtTime(volume / 100, audioContext.currentTime, 0.04);
  if (volume > 0 && !layer) {
    const preset = soundPresets.find((item) => item.id === id);
    if (preset) {
      const ctx = ensureAudio();
      const resume = ctx.resume();
      const starting = startLayer(preset);
      const startingLayer = layers.get(id);
      Promise.all([resume, starting]).catch((error) => {
        if (layers.get(id) === startingLayer) stopLayer(id);
        notifySoundscape();
        onError?.(error);
      });
    }
  } else if (volume === 0 && layer) stopLayer(id);
  notifySoundscape();
  return volume;
}

export async function stopSoundscape() {
  [...layers.keys()].forEach(stopLayer);
  layerVolumes = Object.fromEntries(soundPresets.map((preset) => [preset.id, 0]));
  localStorage.setItem('vs-sound-layer-volumes', JSON.stringify(layerVolumes));
  setSoundscapeVolume(0);
  if (audioContext && audioContext.state !== 'closed') await audioContext.suspend();
  return getSoundscapeState();
}
