const TYPE_COLORS = {
  story: "bg-purple-500/20 text-purple-300",
  task: "bg-blue-500/20 text-blue-300",
  bug: "bg-red-500/20 text-red-300",
};

function ProgressBar({ value, max, color = "bg-blue-500" }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function ReportsView({ sprints }) {
  const completed = sprints.filter((s) => s.completedAt && s.report);

  if (completed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-600 gap-2">
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p className="text-sm">No completed sprints yet</p>
        <p className="text-xs text-gray-700">Complete a sprint to see its report here</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold">Sprint Reports</h1>
        <p className="text-sm text-gray-400 mt-0.5">{completed.length} sprint{completed.length !== 1 ? "s" : ""} completed</p>
      </div>

      <div className="space-y-4">
        {[...completed].reverse().map((sprint) => {
          const r = sprint.report;
          const completionPct = r.committedPoints > 0
            ? Math.round((r.completedPoints / r.committedPoints) * 100)
            : 0;

          return (
            <div key={sprint.id} className="bg-gray-900 border border-white/10 rounded-2xl p-6">
              {/* Sprint header */}
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-semibold text-white">{sprint.name}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Completed {new Date(sprint.completedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                  completionPct >= 80 ? "bg-green-500/10 text-green-400" :
                  completionPct >= 50 ? "bg-yellow-500/10 text-yellow-400" :
                  "bg-red-500/10 text-red-400"
                }`}>
                  {completionPct}% complete
                </span>
              </div>

              {/* Points breakdown */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                  <span>Story Points</span>
                  <span>{r.completedPoints} / {r.committedPoints} pts</span>
                </div>
                <ProgressBar
                  value={r.completedPoints}
                  max={r.committedPoints}
                  color={completionPct >= 80 ? "bg-green-500" : completionPct >= 50 ? "bg-yellow-500" : "bg-red-500"}
                />
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="bg-gray-800/50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-white">{r.committedPoints}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Committed pts</p>
                </div>
                <div className="bg-green-500/10 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-green-400">{r.completedPoints}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Completed pts</p>
                </div>
                <div className="bg-yellow-500/10 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-yellow-400">{r.rolledOverPoints}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Rolled over pts</p>
                </div>
              </div>

              {/* Ticket counts */}
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="text-gray-400">
                  <span className="text-white font-medium">{r.completedTickets}</span> of{" "}
                  <span className="text-white font-medium">{r.totalTickets}</span> tickets done
                </span>
                {r.rolledOverTickets > 0 && (
                  <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded-full">
                    {r.rolledOverTickets} rolled over
                  </span>
                )}
              </div>

              {/* Type breakdown */}
              {r.typeCounts && Object.keys(r.typeCounts).length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(r.typeCounts).map(([type, count]) => (
                    <span key={type} className={`text-xs px-2 py-0.5 rounded-md font-medium ${TYPE_COLORS[type] || "bg-gray-700 text-gray-300"}`}>
                      {count} {type}{count !== 1 ? "s" : ""}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
