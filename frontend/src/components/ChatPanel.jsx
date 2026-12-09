import RoomList from './RoomList';

export default function ChatPanel({ rooms, onClose, onCreateRoom, onJoinRoom }) {
  return (
    <section className="chat-panel">
      <header>
        <div>
          <strong>Community</strong>
          <small>{rooms.length} study rooms</small>
        </div>
        <button onClick={onClose} aria-label="Close chat">
          ×
        </button>
      </header>

      <div className="chat-welcome">
        Join a room and study together. Choose a public room or create one of your own.
      </div>

      <RoomList rooms={rooms.slice(0, 5)} onJoin={onJoinRoom} />

      <button className="panel-create" onClick={onCreateRoom}>
        ＋ Create a room
      </button>
    </section>
  );
}
