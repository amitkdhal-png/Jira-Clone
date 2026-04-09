import { useState } from "react";

const PROJECT_COLORS = [
  "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500",
  "bg-pink-500", "bg-yellow-500", "bg-red-500", "bg-teal-500",
];

export default function SettingsPage({ project, sprints, onUpdateProject, onDeleteProject, onRenameSprint, onDeleteSprint }) {
  const [form, setForm] = useState({
    name: project?.name || "",
    key: project?.key || "",
    lead: project?.lead || "",
    color: project?.color || "bg-blue-500",
  });
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [editingSprintId, setEditingSprintId] = useState(null);
  const [sprintNameInput, setSprintNameInput] = useState("");

  function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onUpdateProject({ ...project, ...form, key: form.key || form.name.slice(0, 3).toUpperCase() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function startRenameSprint(sprint) {
    setEditingSprintId(sprint.id);
    setSprintNameInput(sprint.name);
  }

  function commitRenameSprint(sprintId) {
    if (sprintNameInput.trim()) onRenameSprint(sprintId, sprintNameInput.trim());
    setEditingSprintId(null);
  }

  const activeSprints = sprints.filter((s) => !s.completedAt);
  const completedSprints = sprints.filter((s) => s.completedAt);

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-xl font-bold">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage your project configuration</p>
      </div>

      {/* Project Details */}
      <section className="bg-gray-900 border border-white/10 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold text-white mb-5">Project Details</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Project Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Project Key</label>
              <input
                value={form.key}
                onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase().slice(0, 5) })}
                className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Lead</label>
            <input
              value={form.lead}
              onChange={(e) => setForm({ ...form, lead: e.target.value })}
              placeholder="e.g. Alex M."
              className="w-full bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2">Color</label>
            <div className="flex gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full ${c} cursor-pointer transition-transform ${
                    form.color === c ? "ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110" : ""
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Save Changes
            </button>
            {saved && <span className="text-sm text-green-400">Saved ✓</span>}
          </div>
        </form>
      </section>

      {/* Sprint Management */}
      <section className="bg-gray-900 border border-white/10 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold text-white mb-5">Sprints</h2>

        {activeSprints.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Active</p>
            <div className="space-y-2">
              {activeSprints.map((sprint) => (
                <div key={sprint.id} className="flex items-center gap-3 px-3 py-2.5 bg-gray-800/50 rounded-xl">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                  {editingSprintId === sprint.id ? (
                    <input
                      autoFocus
                      value={sprintNameInput}
                      onChange={(e) => setSprintNameInput(e.target.value)}
                      onBlur={() => commitRenameSprint(sprint.id)}
                      onKeyDown={(e) => e.key === "Enter" && commitRenameSprint(sprint.id)}
                      className="flex-1 bg-gray-700 border border-blue-500 rounded px-2 py-0.5 text-sm text-white focus:outline-none"
                    />
                  ) : (
                    <span className="flex-1 text-sm text-white">{sprint.name}</span>
                  )}
                  <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">Active</span>
                  <button
                    onClick={() => startRenameSprint(sprint)}
                    className="text-gray-500 hover:text-white transition-colors cursor-pointer text-xs"
                  >
                    Rename
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedSprints.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Completed</p>
            <div className="space-y-2">
              {completedSprints.map((sprint) => (
                <div key={sprint.id} className="flex items-center gap-3 px-3 py-2.5 bg-gray-800/50 rounded-xl">
                  <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                  {editingSprintId === sprint.id ? (
                    <input
                      autoFocus
                      value={sprintNameInput}
                      onChange={(e) => setSprintNameInput(e.target.value)}
                      onBlur={() => commitRenameSprint(sprint.id)}
                      onKeyDown={(e) => e.key === "Enter" && commitRenameSprint(sprint.id)}
                      className="flex-1 bg-gray-700 border border-blue-500 rounded px-2 py-0.5 text-sm text-white focus:outline-none"
                    />
                  ) : (
                    <span className="flex-1 text-sm text-gray-400">{sprint.name}</span>
                  )}
                  <span className="text-xs text-gray-600">
                    {new Date(sprint.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <button
                    onClick={() => startRenameSprint(sprint)}
                    className="text-gray-500 hover:text-white transition-colors cursor-pointer text-xs"
                  >
                    Rename
                  </button>
                  <button
                    onClick={() => onDeleteSprint(sprint.id)}
                    className="text-gray-600 hover:text-red-400 transition-colors cursor-pointer text-xs"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {sprints.length === 0 && (
          <p className="text-sm text-gray-600">No sprints yet.</p>
        )}
      </section>

      {/* Danger Zone */}
      <section className="bg-gray-900 border border-red-500/20 rounded-2xl p-6">
        <h2 className="font-semibold text-red-400 mb-1">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-5">These actions are irreversible. Please be certain.</p>

        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 border border-red-500/30 text-red-400 rounded-lg text-sm font-medium transition-colors cursor-pointer"
          >
            Delete Project
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-400">
              Type <span className="text-white font-mono">{project?.name}</span> to confirm deletion.
            </p>
            <input
              autoFocus
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder={project?.name}
              className="w-full bg-gray-800 border border-red-500/40 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500 transition-colors"
            />
            <div className="flex gap-3">
              <button
                onClick={() => deleteInput === project?.name && onDeleteProject()}
                disabled={deleteInput !== project?.name}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:text-gray-600 rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Delete Project
              </button>
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeleteInput(""); }}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
