import { useState } from 'react';

export default function RoomModal({
  modal,
  busy,
  inviteCode,
  roomName,
  roomType,
  roomSpaceId,
  maxMembers,
  createdRoom,
  spaces,
  onClose,
  onEnterRoom,
  onCreateRoom,
  onJoinRoom,
  onInviteCodeChange,
  onRoomNameChange,
  onRoomTypeChange,
  onRoomSpaceChange,
  onMaxMembersChange,
}) {
  const isCreating = modal === 'create';
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyInviteCode() {
    if (!createdRoom?.inviteCode) return;
    setCopyError(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(createdRoom.inviteCode);
      } else {
        const input = document.createElement('textarea');
        input.value = createdRoom.inviteCode;
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        const copiedSuccessfully = document.execCommand('copy');
        input.remove();
        if (!copiedSuccessfully) throw new Error('Copy failed');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <div
      className="modal-shade"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="room-modal" role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <span className="modal-eyebrow">STUDY COVE · COMMUNITY</span>
        <h2>{createdRoom ? 'Phòng học đã sẵn sàng' : isCreating ? 'Tạo phòng học' : 'Tham gia phòng học'}</h2>
        <p>
          {createdRoom
            ? 'Chia sẻ mã mời bên dưới để bạn bè có thể tham gia.'
            : isCreating
              ? 'Tạo không gian học chung cho bạn và mọi người.'
              : 'Nhập mã mời để tham gia cùng bạn bè.'}
        </p>

        {createdRoom ? (
          <div className="room-created">
            <div className="room-created-summary">
              <span className="room-created-icon">✓</span>
              <span><strong>{createdRoom.name}</strong><small>{createdRoom.type === 'PRIVATE' ? 'Phòng riêng tư' : 'Phòng công khai'} · tối đa {createdRoom.maxMembers} thành viên</small></span>
            </div>
            <label>Mã mời</label>
            <div className="room-invite-code"><strong>{createdRoom.inviteCode}</strong><button type="button" onClick={copyInviteCode}>{copied ? 'Đã sao chép ✓' : 'Sao chép'}</button></div>
            {copyError && <small className="room-copy-error">Không sao chép tự động được. Bạn có thể chọn và sao chép mã phía trên.</small>}
            <button className="modal-submit" type="button" onClick={() => onEnterRoom(createdRoom)}>Vào phòng học</button>
          </div>
        ) : isCreating ? (
          <form onSubmit={onCreateRoom}>
            <label>
              Tên phòng
              <input
                required
                maxLength="100"
                value={roomName}
                onChange={(event) => onRoomNameChange(event.target.value)}
                placeholder="Ví dụ: Nhóm ôn tập buổi tối"
              />
            </label>

            <div className="modal-fields">
              <label>
                Chế độ phòng
                <select
                  value={roomType}
                  onChange={(event) => onRoomTypeChange(event.target.value)}
                >
                  <option value="PUBLIC">Công khai</option>
                  <option value="PRIVATE">Riêng tư</option>
                </select>
              </label>

              <label>
                Không gian học
                <select
                  value={roomSpaceId}
                  onChange={(event) => onRoomSpaceChange(event.target.value)}
                >
                  <option value="">Không gian hiện tại</option>
                  {spaces.map((space) => (
                    <option key={space.id} value={space.id}>
                      {space.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="room-capacity-label">
              <span>Số thành viên tối đa</span><strong className="room-capacity-value">{maxMembers} người</strong>
              <input type="range" min="2" max="100" value={maxMembers} onChange={(event) => onMaxMembersChange(event.target.value)} />
              <small className="room-capacity-hint">Có thể chọn từ 2 đến 100 người, bao gồm bạn.</small>
            </label>

            <button className="modal-submit" disabled={busy}>
              {busy ? 'Đang tạo phòng…' : 'Tạo phòng học'}
            </button>
          </form>
        ) : (
          <form onSubmit={onJoinRoom}>
            <label>
              Mã mời
              <input
                required
                maxLength="12"
                value={inviteCode}
                onChange={(event) => onInviteCodeChange(event.target.value.toUpperCase())}
                placeholder="Nhập mã phòng"
              />
            </label>

            <button className="modal-submit" disabled={busy}>
              {busy ? 'Đang tham gia…' : 'Tham gia phòng'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
