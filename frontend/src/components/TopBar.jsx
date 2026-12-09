export default function TopBar({
  fullscreen,
  onOpenInvite,
  onSelectTool,
  onToggleFullscreen,
  onToast,
  session,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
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

        {session ? (
          <>
            {session.user?.role === 'ADMIN' && (
              <button className="login-button" onClick={onOpenAdmin}>Bảng quản trị</button>
            )}
            <button className="signup-button" onClick={onLogout}>Đăng xuất</button>
          </>
        ) : (
          <>
            <button className="login-button" onClick={() => onOpenAuth('login')}>Đăng nhập</button>
            <button className="signup-button" onClick={() => onOpenAuth('register')}>🚀 Đăng ký</button>
          </>
        )}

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
          onClick={() => session ? onLogout() : onOpenAuth('login')}
          aria-label={session ? 'Đăng xuất' : 'Đăng nhập'}
        >
          ♙⌄
        </button>
      </div>
    </header>
  );
}
