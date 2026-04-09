import { useState } from 'react'

const PROJECT_COLORS = [
  'bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500',
  'bg-pink-500', 'bg-yellow-500', 'bg-red-500', 'bg-teal-500',
]

function loadProjects() {
  try {
    const saved = localStorage.getItem('projects')
    return saved ? JSON.parse(saved) : []
  } catch { return [] }
}

function saveProjects(projects) {
  localStorage.setItem('projects', JSON.stringify(projects))
}

export default function ProjectSelectPage({ onSelectProject }) {
  const [projects, setProjects] = useState(loadProjects)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newKey, setNewKey] = useState('')
  const [colorIndex, setColorIndex] = useState(0)

  function handleCreate(e) {
    e.preventDefault()
    if (!newName.trim()) return
    const project = {
      id: Date.now(),
      key: (newKey || newName.slice(0, 3)).toUpperCase(),
      name: newName.trim(),
      type: 'Software',
      lead: 'You',
      color: PROJECT_COLORS[colorIndex],
    }
    const updated = [...projects, project]
    setProjects(updated)
    saveProjects(updated)
    setNewName('')
    setNewKey('')
    setShowCreate(false)
    onSelectProject(project)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-white/10 px-8 py-4 flex items-center gap-3">
        <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.004-1.005z"/>
          </svg>
        </div>
        <span className="font-bold text-lg">Jira Clone</span>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Your Projects</h1>
        <p className="text-gray-400 mb-10">
          {projects.length === 0 ? "No projects yet. Create one to get started." : "Select a project or create a new one."}
        </p>

        {projects.length > 0 && (
          <div className="space-y-3 mb-8">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelectProject(p)}
                className="w-full flex items-center gap-4 p-4 bg-gray-900 hover:bg-gray-800 border border-white/10 hover:border-blue-500/50 rounded-xl transition-all duration-150 text-left cursor-pointer group"
              >
                <div className={`w-10 h-10 ${p.color} rounded-lg flex items-center justify-center font-bold text-sm shrink-0`}>
                  {p.key?.slice(0, 3)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white group-hover:text-blue-400 transition-colors">{p.name}</div>
                  <div className="text-sm text-gray-400">{p.type} · Lead: {p.lead}</div>
                </div>
                <svg className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        )}

        {!showCreate ? (
          <button
            onClick={() => setShowCreate(true)}
            className="w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-white/20 hover:border-blue-500/60 rounded-xl text-gray-400 hover:text-blue-400 transition-all duration-150 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create new project
          </button>
        ) : (
          <form onSubmit={handleCreate} className="p-6 bg-gray-900 border border-white/10 rounded-xl space-y-4">
            <h2 className="font-semibold text-lg">New Project</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Project Name *</label>
              <input
                autoFocus
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value)
                  setNewKey(e.target.value.slice(0, 3).toUpperCase())
                }}
                placeholder="e.g. Marketing Campaign"
                className="w-full bg-gray-800 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Project Key</label>
              <input
                value={newKey}
                onChange={(e) => setNewKey(e.target.value.toUpperCase().slice(0, 5))}
                placeholder="MKT"
                className="w-32 bg-gray-800 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Color</label>
              <div className="flex gap-3">
                {PROJECT_COLORS.map((c, i) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColorIndex(i)}
                    className={`w-7 h-7 rounded-full ${c} transition-transform cursor-pointer ${colorIndex === i ? 'ring-2 ring-white ring-offset-2 ring-offset-gray-900 scale-110' : ''}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors cursor-pointer">
                Create Project
              </button>
              <button type="button" onClick={() => setShowCreate(false)} className="px-5 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  )
}
