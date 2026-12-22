import { useState } from 'react';
import { getSoundscapeState, setLayerVolume, setSoundscapeVolume, soundPresets, stopSoundscape, toggleSoundscape } from './soundscape';

export default function SoundPanel() {
  const initial = getSoundscapeState();
  const [activeIds, setActiveIds] = useState(initial.activeIds);
  const [masterVolume, setMasterVolume] = useState(initial.masterVolume);
  const [layerVolumes, setLayerVolumes] = useState(initial.layerVolumes);
  const [lastVolumes, setLastVolumes] = useState(() => Object.fromEntries(soundPresets.map((sound) => [sound.id, initial.layerVolumes[sound.id] || 35])));
  const [lastMasterVolume, setLastMasterVolume] = useState(initial.masterVolume || 35);
  const [error, setError] = useState('');

  async function toggleSound(soundId) {
    setError('');
    try {
      const next = await toggleSoundscape(soundId);
      setActiveIds(next.activeIds);
      setLayerVolumes(next.layerVolumes);
      if (next.layerVolumes[soundId] > 0) setLastVolumes((current) => ({ ...current, [soundId]: next.layerVolumes[soundId] }));
    } catch (playError) {
      setError(playError.message || 'Không phát được âm thanh trên trình duyệt này.');
    }
  }

  function changeLayerVolume(soundId, value) {
    const volume = setLayerVolume(soundId, value);
    const next = getSoundscapeState();
    setLayerVolumes(next.layerVolumes);
    setActiveIds(next.activeIds);
    if (volume > 0) setLastVolumes((current) => ({ ...current, [soundId]: volume }));
  }

  function toggleMute(sound) {
    const isActive = activeIds.includes(sound.id);
    if (isActive) {
      changeLayerVolume(sound.id, 0);
    } else {
      changeLayerVolume(sound.id, lastVolumes[sound.id] || 35);
    }
  }

  async function stopAll() {
    const next = await stopSoundscape();
    setActiveIds(next.activeIds);
  }

  function toggleMaster() {
    if (masterVolume > 0) setLastMasterVolume(masterVolume);
    setMasterVolume(setSoundscapeVolume(masterVolume === 0 ? lastMasterVolume : 0));
  }

  function changeMaster(value) {
    const nextVolume = setSoundscapeVolume(value);
    setMasterVolume(nextVolume);
    if (nextVolume > 0) setLastMasterVolume(nextVolume);
  }

  return (
    <div className="sound-panel-content">
      <header className="soundboard-header">
        <span className="soundboard-header-icon" aria-hidden="true">♫</span>
        <div><h2 className="soundboard-title">Soundboard</h2><p>Phối âm thanh theo cách của bạn</p></div>
        <span className={`soundboard-live ${activeIds.length ? 'is-playing' : ''}`}><i />{activeIds.length ? 'ĐANG PHÁT' : 'SẴN SÀNG'}</span>
      </header>

      <section className="soundboard-master">
        <div className="soundboard-label-row"><strong><span className="soundboard-master-icon">◖</span> Âm lượng tổng</strong><span>{masterVolume}%</span></div>
        <div className="soundboard-slider-row"><button onClick={toggleMaster} aria-label={masterVolume === 0 ? 'Bật âm lượng tổng' : 'Tắt âm lượng tổng'}>{masterVolume === 0 ? '◖̸' : '◖'}</button><input aria-label="Master Volume" type="range" min="0" max="100" value={masterVolume} onChange={(event) => changeMaster(event.target.value)} /><button className="soundboard-stop" onClick={stopAll} disabled={!activeIds.length}>Tắt tất cả</button></div>
      </section>

      <div className="soundboard-section-title"><div><strong>Âm thanh không gian</strong><small>Chọn nhiều lớp để tạo không gian riêng</small></div><span>{activeIds.length} / {soundPresets.length}</span></div>
      <div className="soundboard-list">
        {soundPresets.map((sound) => {
          const isActive = activeIds.includes(sound.id);
          const volume = layerVolumes[sound.id] ?? 0;
          return <article className={`soundboard-item ${isActive ? 'soundboard-item-active' : ''}`} key={sound.id}>
            <div className="soundboard-item-title"><span className={`soundboard-item-icon ${sound.color}`}>{sound.icon}</span><div><strong>{sound.name}</strong><small>{sound.detail}</small></div>{isActive && <span className="soundboard-item-playing">ĐANG PHÁT</span>}</div>
            <div className="soundboard-slider-row"><button onClick={() => toggleMute(sound)} aria-label={`${isActive ? 'Tắt' : 'Bật'} ${sound.name}`}>{isActive ? '◖' : '◖̸'}</button><input aria-label={`Âm lượng ${sound.name}`} type="range" min="0" max="100" value={volume} onChange={(event) => changeLayerVolume(sound.id, event.target.value)} /><span className="soundboard-value">{volume}%</span></div>
          </article>;
        })}
      </div>
      {error && <p className="sound-error" role="alert">{error}</p>}
      <p className="sound-footnote">Điều chỉnh riêng từng âm thanh hoặc dùng Master Volume. Cài đặt được lưu trên thiết bị này.</p>
    </div>
  );
}
