import RoomList from './RoomList';

export default function ChatPanel({ rooms, onClose, onCreateRoom, onJoinRoom }) {
  return (
    <section className="chat-panel">
      <header>
        <div>
          <strong>Cộng đồng</strong>
          <small>{rooms.length} phòng công khai</small>
        </div>
        <button onClick={onClose} aria-label="Close chat">
          ×
        </button>
      </header>

      <div className="chat-welcome">
        Chọn một phòng công khai để học và trò chuyện cùng mọi người.
      </div>

      <RoomList rooms={rooms.slice(0, 5)} onJoin={onJoinRoom} />

      <button className="panel-create" onClick={onCreateRoom}>
        ＋ Tạo phòng
      </button>
    </section>
  );
}
