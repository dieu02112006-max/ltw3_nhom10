import { navGroups } from '../constants/studySpaces';
import RoomList from './RoomList';

export default function UtilityPanel({
  activeTool,
  rooms,
  toolItems,
  onClose,
  onCreateRoom,
  onJoinRoom,
}) {
  const title = navGroups.flat().find((item) => item.id === activeTool)?.label ?? 'Tools';

  return (
    <section className="floating-panel utility-panel">
      <div className="utility-heading">
        <strong>{title}</strong>
        <button onClick={onClose} aria-label="Close panel">
          ×
        </button>
      </div>

      {activeTool === 'rooms' ? (
        <>
          <button className="panel-create" onClick={onCreateRoom}>
            ＋ Create a room
          </button>
          <RoomList rooms={rooms} onJoin={onJoinRoom} />
        </>
      ) : activeTool === 'tasks' || activeTool === 'notes' ? (
        <ToolItems activeTool={activeTool} items={toolItems} />
      ) : (
        <div className="panel-empty">This tool will be connected soon.</div>
      )}
    </section>
  );
}

function ToolItems({ activeTool, items }) {
  const isTasks = activeTool === 'tasks';

  return (
    <>
      <div className="utility-subtitle">{isTasks ? 'Your tasks' : 'Your notes'}</div>
      {items.length > 0 ? (
        items.map((item, index) => (
          <div className="utility-row" key={item.id ?? index}>
            {item.title ?? item.content ?? item.text ?? 'Untitled'}
          </div>
        ))
      ) : (
        <div className="panel-empty">
          {isTasks ? 'No tasks to show.' : 'Your notes will appear here.'}
        </div>
      )}
    </>
  );
}
