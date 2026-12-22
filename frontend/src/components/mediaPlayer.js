const savedVolume = localStorage.getItem('vs-media-volume');
const initialVolume = savedVolume === null ? 65 : Number(savedVolume);
const player = new Audio();
const listeners = new Set();

let tracks = [];
let activeTrackId = null;
let playing = false;
let volume = Number.isFinite(initialVolume) ? Math.max(0, Math.min(100, initialVolume)) : 65;

player.volume = volume / 100;

function snapshot() {
  return {
    tracks,
    activeTrackId,
    playing,
    volume,
    currentTime: Number.isFinite(player.currentTime) ? player.currentTime : 0,
    duration: Number.isFinite(player.duration) ? player.duration : 0,
  };
}

function emit() {
  const next = snapshot();
  listeners.forEach((listener) => listener(next));
}

player.addEventListener('play', () => { playing = true; emit(); });
player.addEventListener('pause', () => { playing = false; emit(); });
player.addEventListener('ended', () => { playing = false; emit(); });
player.addEventListener('timeupdate', emit);
player.addEventListener('loadedmetadata', emit);

export function getMediaState() {
  return snapshot();
}

export function subscribeMedia(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setMusicCatalog(records) {
  const localTracks = tracks.filter((track) => !track.builtIn);
  const builtInTracks = records.map((record) => ({
    id: `catalog-${record.id}`,
    title: record.title,
    url: record.audioUrl,
    size: record.fileSizeBytes,
    durationSeconds: record.durationSeconds,
    category: record.category,
    builtIn: true,
  }));
  tracks = [...builtInTracks, ...localTracks];
  emit();
}

export function addAudioFiles(fileList) {
  const accepted = [...fileList].filter((file) => file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(file.name));
  const added = accepted.map((file) => ({
    id: `local-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`,
    title: file.name.replace(/\.[^.]+$/, ''),
    fileName: file.name,
    size: file.size,
    url: URL.createObjectURL(file),
    builtIn: false,
  }));
  tracks = [...tracks, ...added];
  emit();
  return added.length;
}

export async function playTrack(trackId) {
  const track = tracks.find((item) => item.id === trackId);
  if (!track) return;
  if (activeTrackId === trackId && playing) {
    player.pause();
    return;
  }
  activeTrackId = trackId;
  player.src = track.url;
  player.loop = track.builtIn;
  player.currentTime = 0;
  emit();
  await player.play();
}

export async function togglePlayback() {
  if (playing) {
    player.pause();
    return;
  }
  if (activeTrackId) {
    await player.play();
    return;
  }
  if (tracks[0]) await playTrack(tracks[0].id);
}

export function removeTrack(trackId) {
  const track = tracks.find((item) => item.id === trackId);
  if (!track) return;
  if (activeTrackId === trackId) {
    player.pause();
    player.removeAttribute('src');
    player.loop = false;
    player.load();
    activeTrackId = null;
  }
  if (!track.builtIn) URL.revokeObjectURL(track.url);
  tracks = tracks.filter((item) => item.id !== trackId);
  emit();
}

export function setMediaVolume(nextVolume) {
  volume = Math.max(0, Math.min(100, Number(nextVolume)));
  player.volume = volume / 100;
  localStorage.setItem('vs-media-volume', String(volume));
  emit();
}

export function seekMedia(nextTime) {
  if (Number.isFinite(player.duration)) player.currentTime = Math.max(0, Math.min(player.duration, Number(nextTime)));
}

export function playAdjacentTrack(direction) {
  const index = tracks.findIndex((item) => item.id === activeTrackId);
  const nextIndex = index < 0 ? 0 : (index + direction + tracks.length) % tracks.length;
  if (tracks[nextIndex]) return playTrack(tracks[nextIndex].id);
}

export function formatMediaTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}
