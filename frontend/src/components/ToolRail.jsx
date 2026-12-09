import { navGroups } from '../constants/studySpaces';

export default function ToolRail({ activeTool, onSelectTool }) {
  return (
    <aside className="tool-rail" aria-label="Công cụ">
      {navGroups.map((group, groupIndex) => (
        <div className="rail-group" key={groupIndex}>
          {group.map((item) => (
            <button
              key={item.id}
              className={`rail-tool ${activeTool === item.id ? 'rail-active' : ''}`}
              onClick={() => onSelectTool(item.id)}
              title={item.label}
            >
              <span className="rail-symbol">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}
