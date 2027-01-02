import { focusTips, moreQuickActions } from '../constants/toolContent';

export default function MorePanel({ onSelectTool, onCreateRoom, onJoinRoom, onOpenInvite, onOpenProfile, session, onOpenAuth }) {
  const tip = focusTips[(new Date().getDate() - 1) % focusTips.length];

  return (
    <div className="more-panel-content">
      <div className="more-welcome"><span>✦</span><div><strong>Một góc học tập của riêng bạn</strong><small>Các lối tắt giúp bạn bắt đầu nhanh hơn.</small></div></div>
      <div className="more-action-grid">
        {moreQuickActions.map((action) => <button className="more-action" key={action.id} onClick={() => onSelectTool(action.id)}>
          <span>{action.icon}</span><strong>{action.title}</strong><small>{action.detail}</small>
        </button>)}
      </div>
      <div className="more-room-actions"><button onClick={onCreateRoom}>＋ Tạo phòng học</button><button onClick={onJoinRoom}>↗ Tham gia phòng</button></div>
      <button className="more-fullscreen" onClick={onOpenInvite}><span>↗</span>Invite<b>→</b></button>
      <button className="more-fullscreen" onClick={() => session ? onOpenProfile() : onOpenAuth('login')}><span>♙</span>{session ? 'Hồ sơ cá nhân' : 'Đăng nhập'}<b>→</b></button>
      <div className="more-tip"><span>GỢI Ý HÔM NAY</span><p>{tip}</p></div>
    </div>
  );
}
