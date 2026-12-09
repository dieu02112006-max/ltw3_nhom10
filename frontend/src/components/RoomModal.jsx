export default function RoomModal({
  modal,
  busy,
  inviteCode,
  roomName,
  roomType,
  roomSpaceId,
  spaces,
  onClose,
  onCreateRoom,
  onJoinRoom,
  onInviteCodeChange,
  onRoomNameChange,
  onRoomTypeChange,
  onRoomSpaceChange,
}) {
  const isCreating = modal === 'create';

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
        <h2>{isCreating ? 'Create a room' : 'Join a room'}</h2>
        <p>
          {isCreating
            ? 'Set up a shared study room.'
            : 'Enter an invite code to meet your friends.'}
        </p>

        {isCreating ? (
          <form onSubmit={onCreateRoom}>
            <label>
              Room name
              <input
                required
                maxLength="100"
                value={roomName}
                onChange={(event) => onRoomNameChange(event.target.value)}
                placeholder="Study together"
              />
            </label>

            <div className="modal-fields">
              <label>
                Visibility
                <select
                  value={roomType}
                  onChange={(event) => onRoomTypeChange(event.target.value)}
                >
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </label>

              <label>
                Space
                <select
                  value={roomSpaceId}
                  onChange={(event) => onRoomSpaceChange(event.target.value)}
                >
                  <option value="">Current focus scene</option>
                  {spaces.map((space) => (
                    <option key={space.id} value={space.id}>
                      {space.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button className="modal-submit" disabled={busy}>
              {busy ? 'Creating...' : 'Create room'}
            </button>
          </form>
        ) : (
          <form onSubmit={onJoinRoom}>
            <label>
              Invite code
              <input
                required
                maxLength="12"
                value={inviteCode}
                onChange={(event) => onInviteCodeChange(event.target.value.toUpperCase())}
                placeholder="Enter room code"
              />
            </label>

            <button className="modal-submit" disabled={busy}>
              {busy ? 'Joining...' : 'Join room'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
