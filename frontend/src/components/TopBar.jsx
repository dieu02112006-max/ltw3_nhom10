export default function TopBar({
  fullscreen,
  onOpenInvite,
  onSelectTool,
  onToggleFullscreen,
  onToast,
}) {
  return (
    <header className="lifeat-topbar">
      <div className="top-left">
        <button
          className="focus-select"
          onClick={() => onSelectTool('spaces')}
        >
          <span className="headphone">◖</span>
          Focus
          <span className="chevron">⌄</span>
        </button>

        <button className="streak-chip" title="Study streak">
          1 <span>🔥</span>
        </button>

        <button
          className="signup-button"
          onClick={() => onToast('Đăng nhập sẽ sớm được kết nối.')}
        >
          🚀 Sign Up
        </button>

        <button
          className="desktop-button"
          onClick={() => onToast('Study Cove web app')}
        >
          <span>⇩</span>
          Desktop App
        </button>
      </div>

      <div className="top-right">
        <button
          className="top-icon video-icon"
          title="Video room"
          onClick={onOpenInvite}
        >
          ▣
        </button>

        <button className="invite-button" onClick={onOpenInvite}>
          Invite
        </button>

        <button
          className="top-icon"
          title="Âm thanh"
          onClick={() => onSelectTool('sounds')}
        >
          ◖
        </button>

        <button
          className="top-icon expand-icon"
          title={fullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
          onClick={onToggleFullscreen}
        >
          ⛶
        </button>

        <button
          className="profile-button"
          onClick={() => onToast('Đăng nhập để xem hồ sơ.')}
        >
          ♙⌄
        </button>
      </div>
    </header>
  );
}
