import { useEffect, useMemo, useState } from "react";

const PRIORITY_CONFIG = {
  high: {
    label: "High",
    color: "text-red-400",
    bg: "bg-red-500/10",
    icon: "↑",
  },
  medium: {
    label: "Medium",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
    icon: "→",
  },
  low: {
    label: "Low",
    color: "text-green-400",
    bg: "bg-green-500/10",
    icon: "↓",
  },
};

const TYPE_CONFIG = {
  story: { label: "Story", color: "bg-purple-500/20 text-purple-300" },
  task: { label: "Task", color: "bg-blue-500/20 text-blue-300" },
  bug: { label: "Bug", color: "bg-red-500/20 text-red-300" },
};

const LANE_LABELS = {
  todo: "To Do",
  inprogress: "In Progress",
  review: "In Review",
  done: "Done",
};

const SP_OPTIONS = [0, 1, 2, 3, 5, 8, 13];

function createFormState(ticket) {
  return {
    title: ticket.title,
    type: ticket.type,
    priority: ticket.priority,
    tag: ticket.tag || "",
    assignee: ticket.assignee || "",
    description: ticket.description || "",
    storyPoints: ticket.storyPoints ?? 0,
  };
}

function formatTimelineTime(value) {
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function describeActivity(item) {
  switch (item.action) {
    case "ticket_created":
      return `created this ticket in ${item.to}.`;
    case "status_changed":
      return `moved the ticket from ${item.from} to ${item.to}.`;
    case "priority_changed":
      return `changed priority from ${item.from || "None"} to ${item.to || "None"}.`;
    case "type_changed":
      return `changed type from ${item.from || "None"} to ${item.to || "None"}.`;
    case "assignee_changed":
      return `changed assignee from ${item.from || "Unassigned"} to ${item.to || "Unassigned"}.`;
    case "tag_changed":
      return `updated tag from ${item.from || "None"} to ${item.to || "None"}.`;
    case "description_changed":
      return item.to ? "updated the description." : "cleared the description.";
    case "title_changed":
      return `renamed the ticket from "${item.from}" to "${item.to}".`;
    case "storypoints_changed":
      return `changed story points from ${item.from ?? "?"} to ${item.to ?? "?"}.`;
    default:
      return "updated the ticket.";
  }
}

export default function TicketDetailPage({
  ticket,
  lane,
  onClose,
  onUpdate,
  onAddComment,
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => createFormState(ticket));
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    setForm(createFormState(ticket));
  }, [ticket]);

  const timeline = useMemo(
    () =>
      [...(ticket.timeline || [])].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
    [ticket],
  );

  function handleSave() {
    onUpdate({ ...ticket, ...form });
    setEditing(false);
  }

  function handleCancel() {
    setForm(createFormState(ticket));
    setEditing(false);
  }

  function handleAddComment() {
    if (!commentText.trim()) {
      return;
    }

    onAddComment(ticket.id, commentText);
    setCommentText("");
  }

  const _ = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.medium;
  const type = TYPE_CONFIG[ticket.type] || TYPE_CONFIG.task;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-end z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-gray-900 border-l border-white/10 h-full w-full max-w-xl flex flex-col shadow-2xl overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-md font-medium ${type.color}`}
            >
              {TYPE_CONFIG[form.type]?.label || type.label}
            </span>
            <span className="text-xs text-gray-500">
              {ticket.id.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Edit
              </button>
            )}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer p-1"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 space-y-6">
          {/* Title */}
          <div>
            {editing ? (
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full text-xl font-bold bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            ) : (
              <h2 className="text-xl font-bold text-white">{form.title}</h2>
            )}
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Status */}
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">
                Status
              </p>
              <span className="text-sm text-white font-medium">
                {LANE_LABELS[lane] || lane}
              </span>
            </div>

            {/* Priority */}
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">
                Priority
              </p>
              {editing ? (
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                  className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              ) : (
                <span
                  className={`text-sm font-medium px-2 py-0.5 rounded-md ${PRIORITY_CONFIG[form.priority]?.bg} ${PRIORITY_CONFIG[form.priority]?.color}`}
                >
                  {PRIORITY_CONFIG[form.priority]?.icon}{" "}
                  {PRIORITY_CONFIG[form.priority]?.label}
                </span>
              )}
            </div>

            {/* Type */}
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">
                Type
              </p>
              {editing ? (
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="task">Task</option>
                  <option value="story">Story</option>
                  <option value="bug">Bug</option>
                </select>
              ) : (
                <span
                  className={`text-sm font-medium px-2 py-0.5 rounded-md ${TYPE_CONFIG[form.type]?.color}`}
                >
                  {TYPE_CONFIG[form.type]?.label}
                </span>
              )}
            </div>

            {/* Assignee */}
            <div className="bg-gray-800/50 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">
                Assignee
              </p>
              {editing ? (
                <input
                  value={form.assignee}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      assignee: e.target.value.toUpperCase().slice(0, 2),
                    })
                  }
                  placeholder="e.g. AM"
                  className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              ) : form.assignee ? (
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                    {form.assignee}
                  </div>
                  <span className="text-sm text-white">{form.assignee}</span>
                </div>
              ) : (
                <span className="text-sm text-gray-500">Unassigned</span>
              )}
            </div>

            {/* Tag */}
            <div className="bg-gray-800/50 rounded-xl p-4 col-span-2">
              <p className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">
                Tag
              </p>
              {editing ? (
                <input
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="e.g. Frontend, API"
                  className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              ) : form.tag ? (
                <span className="inline-block text-sm px-2 py-0.5 bg-white/5 text-gray-300 rounded-md">
                  {form.tag}
                </span>
              ) : (
                <span className="text-sm text-gray-500">No tag</span>
              )}
            </div>

            {/* Story Points */}
            <div className="bg-gray-800/50 rounded-xl p-4 col-span-2">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Story Points</p>
              {editing ? (
                <div className="flex gap-2 flex-wrap">
                  {SP_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setForm({ ...form, storyPoints: sp })}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors cursor-pointer border ${
                        form.storyPoints === sp
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-gray-800 border-white/10 text-gray-400 hover:border-blue-500/50 hover:text-white"
                      }`}
                    >
                      {sp === 0 ? "?" : sp}
                    </button>
                  ))}
                </div>
              ) : (
                <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-sm font-bold border ${
                  form.storyPoints ? "bg-blue-500/10 border-blue-500/30 text-blue-300" : "bg-white/5 border-white/10 text-gray-500"
                }`}>
                  {form.storyPoints || "?"}
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">
              Description
            </p>
            {editing ? (
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Add a description..."
                rows={5}
                className="w-full bg-gray-800 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none transition-colors"
              />
            ) : (
              <div className="bg-gray-800/50 rounded-xl px-4 py-3 min-h-[80px]">
                {form.description ? (
                  <p className="text-sm text-gray-300 whitespace-pre-wrap">
                    {form.description}
                  </p>
                ) : (
                  <p className="text-sm text-gray-600 italic">
                    No description provided.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Comments + activity */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Comments & Activity
              </p>
              <span className="text-xs text-gray-600">
                {timeline.length} updates
              </span>
            </div>

            <div className="bg-gray-800/40 border border-white/10 rounded-2xl p-4 mb-4">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment or share an update..."
                rows={3}
                className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none transition-colors"
              />
              <div className="flex justify-end mt-3">
                <button
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-500 rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Add Comment
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {timeline.length > 0 ? (
                timeline.map((item) => (
                  <div
                    key={item.id}
                    className="bg-gray-800/40 border border-white/10 rounded-2xl p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${
                            item.kind === "comment"
                              ? "bg-indigo-600 text-white"
                              : "bg-gray-700 text-blue-300"
                          }`}
                        >
                          {(item.author || item.actor || "ME").slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">
                            {item.kind === "comment" ? item.author : item.actor}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatTimelineTime(item.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] px-2 py-1 rounded-full uppercase tracking-wide ${
                          item.kind === "comment"
                            ? "bg-blue-500/10 text-blue-300"
                            : "bg-white/5 text-gray-400"
                        }`}
                      >
                        {item.kind}
                      </span>
                    </div>

                    <div className="mt-3 text-sm">
                      {item.kind === "comment" ? (
                        <p className="text-gray-300 whitespace-pre-wrap">
                          {item.message}
                        </p>
                      ) : (
                        <p className="text-gray-400">
                          <span className="text-white">{item.actor}</span>{" "}
                          {describeActivity(item)}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-gray-800/30 border border-dashed border-white/10 rounded-2xl p-6 text-center text-sm text-gray-500">
                  No comments or activity yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions when editing */}
        {editing && (
          <div className="px-6 py-4 border-t border-white/10 flex gap-3 shrink-0">
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-sm transition-colors cursor-pointer"
            >
              Save Changes
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
