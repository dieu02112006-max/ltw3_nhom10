export default function RoomList({ rooms, onJoin }) {
  if (rooms.length === 0) {
    return <div className="panel-empty">No public rooms yet.</div>;
  }

  return (
    <div className="room-list">
      {rooms.map((room) => (
        <button
          className="room-list-row"
          key={room.id}
          onClick={() => onJoin(room)}
        >
          <span className="room-avatar">
            {room.name?.slice(0, 1)?.toUpperCase() ?? 'S'}
          </span>

          <span>
            <strong>{room.name}</strong>
            <small>
              {room.memberCount ?? 1} studying · {room.space?.name ?? 'Open room'}
            </small>
          </span>

          <span className="room-arrow">›</span>
        </button>
      ))}
    </div>
  );
}
