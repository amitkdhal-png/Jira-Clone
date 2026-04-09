import { useState } from "react";

const PRIORITY_CONFIG = {
  high: { label: "High", color: "text-red-400", bg: "bg-red-500/10", icon: "↑" },
  medium: { label: "Medium", color: "text-yellow-400", bg: "bg-yellow-500/10", icon: "→" },
  low: { label: "Low", color: "text-green-400", bg: "bg-green-500/10", icon: "↓" },
};

const TYPE_CONFIG = {
  story: { label: "Story", color: "bg-purple-500/20 text-purple-300" },
  task: { label: "Task", color: "bg-blue-500/20 text-blue-300" },
  bug: { label: "Bug", color: "bg-red-500/20 text-red-300" },
};

export default function BacklogView({ backlog, activeSprint, onMoveToSprint, onDelete, onTicketClick }) {
  const [selected, setSelected] = useState(new Set());
  function toggleSelect(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(selected.size === backlog.length ? new Set() : new Set(backlog.map((t) => t.id)));
  }

  function handleMoveToSprint() {
    if (selected.size === 0) return;
    onMoveToSprint([...selected]);
    setSelected(new Set());
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Backlog</h1>
          <p className="text-sm text-gray-400 mt-0.5">{backlog.length} ticket{backlog.length !== 1 ? "s" : ""} waiting</p>
        </div>
        {selected.size > 0 && (
          <button
            onClick={handleMoveToSprint}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
          >
            Move {selected.size} to {activeSprint?.name || "Sprint"} →
          </button>
        )}
      </div>

      {backlog.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-600 gap-2">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm">Backlog is empty</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
          {/* Table header */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-white/10 text-xs text-gray-500 uppercase tracking-wide">
            <input
              type="checkbox"
              checked={selected.size === backlog.length && backlog.length > 0}
              onChange={toggleAll}
              className="accent-blue-500 cursor-pointer"
            />
            <span className="flex-1">Title</span>
            <span className="w-20 text-center">Type</span>
            <span className="w-20 text-center">Priority</span>
            <span className="w-16 text-center">Assignee</span>
            <span className="w-8" />
          </div>

          {backlog.map((ticket) => {
            const priority = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.medium;
            const type = TYPE_CONFIG[ticket.type] || TYPE_CONFIG.task;
            return (
              <div
                key={ticket.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors group"
              >
                <input
                  type="checkbox"
                  checked={selected.has(ticket.id)}
                  onChange={() => toggleSelect(ticket.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="accent-blue-500 cursor-pointer shrink-0"
                />
                <button
                  className="flex-1 text-left text-sm text-white hover:text-blue-300 transition-colors cursor-pointer truncate"
                  onClick={() => onTicketClick(ticket)}
                >
                  {ticket.title}
                </button>
                <span className={`w-20 text-center text-xs px-2 py-0.5 rounded-md font-medium ${type.color}`}>
                  {type.label}
                </span>
                <span className={`w-20 text-center text-xs px-2 py-0.5 rounded-md font-medium ${priority.bg} ${priority.color}`}>
                  {priority.icon} {priority.label}
                </span>
                <div className="w-16 flex justify-center">
                  {ticket.assignee ? (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                      {ticket.assignee}
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-dashed border-gray-600" />
                  )}
                </div>
                <button
                  onClick={() => onDelete(ticket.id)}
                  className="w-8 text-gray-600 hover:text-red-400 transition-colors cursor-pointer opacity-0 group-hover:opacity-100 text-sm"
                  title="Remove from backlog"
                >
                  🗑
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
