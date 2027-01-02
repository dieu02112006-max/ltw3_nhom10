import { useEffect, useRef, useState } from 'react';
import { musicApi } from '../api/musicApi';
import { getApiData } from '../constants/studySpaces';
import { addAudioFiles, formatMediaTime, getMediaState, playAdjacentTrack, playTrack, removeTrack, seekMedia, setMediaVolume, setMusicCatalog, subscribeMedia, togglePlayback } from './mediaPlayer';
import { normalizeYoutubeLink, readYoutubeLinks, saveYoutubeLinks } from './youtubeLinks';

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaPanel() {
  const [media, setMedia] = useState(getMediaState);
  const [message, setMessage] = useState('');
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [youtubeLinks, setYoutubeLinks] = useState(readYoutubeLinks);
  const [youtubeDraft, setYoutubeDraft] = useState('');
  const [showYoutubeForm, setShowYoutubeForm] = useState(false);
  const fileInput = useRef(null);
  const activeTrack = media.tracks.find((track) => track.id === media.activeTrackId);

  useEffect(() => {
    const unsubscribe = subscribeMedia(setMedia);
    let current = true;
    musicApi.list()
      .then((response) => { if (current) setMusicCatalog(getApiData(response)); })
      .catch(() => { if (current) setMessage('Không tải được thư viện nhạc từ database. Hãy kiểm tra backend và SQL seed.'); })
      .finally(() => { if (current) setLoadingCatalog(false); });
    return () => { current = false; unsubscribe(); };
  }, []);

  async function addFiles(files) {
    const fileArray = [...files];
    const count = addAudioFiles(fileArray);
    setMessage(count ? `Đã thêm ${count} tệp âm thanh.` : 'Hãy chọn tệp âm thanh như MP3, WAV hoặc OGG.');
    if (fileInput.current) fileInput.current.value = '';
  }

  function addYoutubeLink(event) {
    event.preventDefault();
    try {
      const link = normalizeYoutubeLink(youtubeDraft.trim());
      const next = [...new Set([...youtubeLinks, link])];
      saveYoutubeLinks(next);
      setYoutubeLinks(next);
      setYoutubeDraft('');
      setShowYoutubeForm(false);
      setMessage('');
    } catch {
      setMessage('Hãy dán liên kết video YouTube hợp lệ.');
    }
  }

  function removeYoutubeLink(link) {
    const next = youtubeLinks.filter((item) => item !== link);
    saveYoutubeLinks(next);
    setYoutubeLinks(next);
  }

  async function selectTrack(trackId) {
    setMessage('');
    try {
      await playTrack(trackId);
    } catch {
      setMessage('Trình duyệt không phát được tệp này. Hãy thử một tệp MP3 hoặc WAV khác.');
    }
  }

  async function toggle() {
    setMessage('');
    try {
      await togglePlayback();
    } catch {
      setMessage('Không phát được tệp âm thanh đã chọn.');
    }
  }

  async function adjacent(direction) {
    setMessage('');
    try {
      await playAdjacentTrack(direction);
    } catch {
      setMessage('Không phát được tệp âm thanh đã chọn.');
    }
  }

  return (
    <div className="media-panel-content">
      <div className="media-intro"><strong>Nhạc & âm thanh</strong><span>Chọn nhạc từ thư viện hoặc thêm tệp từ thiết bị.</span></div>

      <section className="media-youtube">
        <strong>Nhạc từ YouTube</strong>
        <a href="https://www.youtube.com/results?search_query=lofi+chill+music" target="_blank" rel="noreferrer" onClick={() => setShowYoutubeForm(true)}>Tìm bài trên YouTube ↗</a>
        {showYoutubeForm && <form onSubmit={addYoutubeLink}>
          <input type="url" value={youtubeDraft} onChange={(event) => setYoutubeDraft(event.target.value)} placeholder="Dán link video YouTube" aria-label="Liên kết YouTube" required />
          <button type="submit">Lưu link</button>
        </form>}
        {youtubeLinks.map((link, index) => <div className="media-youtube-row" key={link}>
          <a href={link} target="_blank" rel="noreferrer">Mở bài YouTube {index + 1} ↗</a>
          <button onClick={() => removeYoutubeLink(link)} aria-label={`Xóa link YouTube ${index + 1}`}>×</button>
        </div>)}
        <small>Liên kết phát trên YouTube. Để phát trực tiếp trong ứng dụng, hãy chọn tệp âm thanh được phép sử dụng.</small>
      </section>

      <button className={`media-upload-drop ${dragging ? 'media-upload-dragging' : ''}`} onClick={() => fileInput.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); }}>
        <span className="media-upload-icon">＋</span><strong>Thêm nhạc từ thiết bị</strong><small>Kéo thả hoặc chọn MP3, WAV, OGG, M4A</small>
      </button>
      <input ref={fileInput} className="media-file-input" type="file" accept="audio/*" multiple onChange={(event) => addFiles(event.target.files)} />

      {activeTrack && <section className="media-player-card" aria-label="Trình phát nhạc">
        <div className="media-player-art"><span>♫</span><i /><i /><i /><i /></div>
        <div className="media-player-meta"><small>ĐANG PHÁT</small><strong title={activeTrack.title}>{activeTrack.title}</strong><span>{activeTrack.builtIn ? 'Tệp âm thanh tích hợp' : formatSize(activeTrack.size)}</span></div>
        <div className="media-player-controls">
          <button onClick={() => adjacent(-1)} aria-label="Bài trước">|◀</button>
          <button className="media-player-main-control" onClick={toggle} aria-label={media.playing ? 'Tạm dừng' : 'Phát'}>{media.playing ? 'Ⅱ' : '▶'}</button>
          <button onClick={() => adjacent(1)} aria-label="Bài tiếp theo">▶|</button>
        </div>
        <div className="media-seek-row"><span>{formatMediaTime(media.currentTime)}</span><input aria-label="Vị trí phát" type="range" min="0" max={media.duration || 1} value={Math.min(media.currentTime, media.duration || 1)} onChange={(event) => seekMedia(event.target.value)} /><span>{formatMediaTime(media.duration)}</span></div>
        <div className="media-volume-row"><span>◖</span><input aria-label="Âm lượng nhạc" type="range" min="0" max="100" value={media.volume} onChange={(event) => setMediaVolume(event.target.value)} /><span>{media.volume}%</span></div>
      </section>}

      <div className="media-library-heading"><strong>Danh sách phát</strong><span>{media.tracks.length} mục</span></div>
      {loadingCatalog && <div className="media-empty"><small>Đang tải thư viện nhạc…</small></div>}
      {!loadingCatalog && media.tracks.length ? <div className="media-track-list">
        {media.tracks.map((track, index) => <div className={`media-track-row ${track.id === media.activeTrackId ? 'media-track-active' : ''}`} key={track.id}>
          <button className="media-track-play" onClick={() => selectTrack(track.id)} aria-label={`Phát ${track.title}`}>{track.id === media.activeTrackId && media.playing ? 'Ⅱ' : '▶'}</button>
          <button className="media-track-title" onClick={() => selectTrack(track.id)}><strong>{track.title}</strong><small>{String(index + 1).padStart(2, '0')} · {track.builtIn ? `${track.category} · ${track.durationSeconds}s` : `${formatSize(track.size)} · Tệp từ thiết bị`}</small></button>
          <button className="media-track-remove" onClick={() => removeTrack(track.id)} aria-label={`Xóa ${track.title} khỏi danh sách`}>×</button>
        </div>)}
      </div> : !loadingCatalog && <div className="media-empty"><span>♫</span><strong>Danh sách đang trống</strong><small>Thư viện chưa có bài nhạc nào.</small></div>}

      {message && <p className="media-message" role="status">{message}</p>}
      <p className="media-note">Nhạc tích hợp lấy từ MySQL; tệp bạn chọn từ máy chỉ phát trong tab hiện tại, chưa tải lên backend/MySQL.</p>
    </div>
  );
}
