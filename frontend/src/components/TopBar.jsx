export default function TopBar({
  fullscreen,
  onOpenInvite,
  onSelectTool,
  onToggleFullscreen,
  session,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
  onOpenProfile,
  focusMode,
  onToggleFocusMode,
}) {
  return (
    <header className="lifeat-topbar">
      <div className="top-left">
        <button className="focus-select" onClick={onToggleFocusMode} aria-pressed={focusMode}>
          <span className="headphone">◖</span>{focusMode ? 'Đang tập trung' : 'Tập trung'}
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

      </div>

      <div className="top-right">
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
          onClick={() => session ? onOpenProfile() : onOpenAuth('login')}
          aria-label={session ? 'Hồ sơ cá nhân' : 'Đăng nhập'}
        >
          ♙⌄
        </button>
      </div>
    </header>
  );
}
