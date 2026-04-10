import { useState, useEffect } from "react";
import KanbanBoard from "../components/KanbanBoard";
import CreateTicketModal from "../components/CreateTicketModal";
import TicketDetailPage from "./TicketDetailPage";
import BacklogView from "../components/BacklogView";
import ReportsView from "../components/ReportsView";
import SettingsPage from "../components/SettingsPage";
import { useToast } from "../hooks/useToast";
import ToastContainer from "../components/ToastContainer";

const LANE_ORDER = ["todo", "inprogress", "review", "done"];
const ACTOR = "ME";

const EMPTY_LANES = { todo: [], inprogress: [], review: [], done: [] };

// Each sprint stores its own tickets: { id, name, completedAt, report?, tickets: {todo,inprogress,review,done} }
function makeSprintId() { return Date.now(); }

const LANE_LABELS = {
  todo: "To Do",
  inprogress: "In Progress",
  review: "In Review",
  done: "Done",
};

function createTimelineItem(item) {
  return {
    id: `${item.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    ...item,
  };
}

function withTicketTimeline(ticketsByLane) {
  return Object.fromEntries(
    Object.entries(ticketsByLane).map(([lane, laneTickets]) => [
      lane,
      laneTickets.map((ticket) => ({
        ...ticket,
        storyPoints: ticket.storyPoints ?? 0,
        description: ticket.description || "",
        timeline: ticket.timeline || [
          createTimelineItem({
            kind: "activity",
            actor: ACTOR,
            action: "ticket_created",
            to: LANE_LABELS[lane],
          }),
        ],
      })),
    ]),
  );
}

export default function DashboardPage({ project, onBack, onUpdateProject }) {
  const pid = project?.id ?? "default";
  const SPRINTS_KEY = `kanban-sprints-${pid}`;
  const ACTIVE_SPRINT_KEY = `kanban-active-sprint-${pid}`;
  const BACKLOG_KEY = `kanban-backlog-${pid}`;

  const { toasts, toast } = useToast();

  const [showModal, setShowModal] = useState(false);
  const [activeNav, setActiveNav] = useState("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ type: [], priority: [], assignee: [] });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [showCreateSprint, setShowCreateSprint] = useState(false);
  const [newSprintName, setNewSprintName] = useState("");

  const [sprints, setSprints] = useState(() => {
    try {
      const saved = localStorage.getItem(SPRINTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [{ id: 1, name: "Sprint 1", completedAt: null, tickets: { ...EMPTY_LANES } }];
  });

  const [activeSprint, setActiveSprint] = useState(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_SPRINT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return 1;
  });

  const [backlog, setBacklog] = useState(() => {
    try {
      const saved = localStorage.getItem(BACKLOG_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const currentSprint = sprints.find((s) => s.id === activeSprint) || sprints[0];
  const tickets = currentSprint?.tickets || EMPTY_LANES;

  function setTickets(updater) {
    setSprints((prev) => prev.map((s) =>
      s.id === activeSprint
        ? { ...s, tickets: typeof updater === "function" ? updater(s.tickets) : updater }
        : s
    ));
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(SPRINTS_KEY, JSON.stringify(sprints));
    }, 500);
    return () => clearTimeout(timer);
  }, [sprints]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_SPRINT_KEY, JSON.stringify(activeSprint));
  }, [activeSprint]);

  useEffect(() => {
    localStorage.setItem(BACKLOG_KEY, JSON.stringify(backlog));
  }, [backlog]);

  function handleCreateSprint() {
    const name = newSprintName.trim() || `Sprint ${sprints.length + 1}`;
    const newSprint = { id: makeSprintId(), name, completedAt: null, tickets: { ...EMPTY_LANES } };
    setSprints((prev) => [...prev, newSprint]);
    setActiveSprint(newSprint.id);
    setNewSprintName("");
    setShowCreateSprint(false);
    setActiveNav("board");
    toast("Sprint created")
  }

  function handleCompleteSprint() {
    const incomplete = [...tickets.todo, ...tickets.inprogress, ...tickets.review];
    const allSprintTickets = [...incomplete, ...tickets.done];
    const committedPoints = allSprintTickets.reduce((s, t) => s + (t.storyPoints || 0), 0);
    const completedPoints = tickets.done.reduce((s, t) => s + (t.storyPoints || 0), 0);
    const rolledOverPoints = incomplete.reduce((s, t) => s + (t.storyPoints || 0), 0);
    const typeCounts = allSprintTickets.reduce((acc, t) => {
      acc[t.type] = (acc[t.type] || 0) + 1;
      return acc;
    }, {});

    setBacklog((prev) => [...prev, ...incomplete]);
    setSprints((prev) => prev.map((s) =>
      s.id === activeSprint
        ? {
            ...s,
            completedAt: new Date().toISOString(),
            tickets: { ...EMPTY_LANES, done: s.tickets.done },
            report: { committedPoints, completedPoints, rolledOverPoints, totalTickets: allSprintTickets.length, completedTickets: tickets.done.length, rolledOverTickets: incomplete.length, typeCounts },
          }
        : s
    ));
    setShowCompleteConfirm(false);
    toast(`${currentSprint?.name} completed — ${incomplete.length} ticket${incomplete.length !== 1 ? "s" : ""} moved to backlog`, "info");
  }

  function handleMoveBacklogToSprint(ticketIds) {
    const toMove = backlog.filter((t) => ticketIds.includes(t.id));
    setBacklog((prev) => prev.filter((t) => !ticketIds.includes(t.id)));
    setTickets((prev) => ({ ...prev, todo: [...toMove, ...prev.todo] }));
    setActiveNav("board");
    toast(`${ticketIds.length} ticket${ticketIds.length !== 1 ? "s" : ""} moved to ${currentSprint?.name}`, "info");
  }

  function handleDeleteBacklogTicket(ticketId) {
    setBacklog((prev) => prev.filter((t) => t.id !== ticketId));
    toast("Ticket removed from backlog", "error");
  }

  function handleUpdateProject(updated) {
    try {
      const projects = JSON.parse(localStorage.getItem("projects") || "[]");
      const next = projects.map((p) => p.id === updated.id ? updated : p);
      localStorage.setItem("projects", JSON.stringify(next));
      localStorage.setItem("active-project", JSON.stringify(updated));
    } catch {}
    onUpdateProject?.(updated);
    toast("Project settings saved");
  }

  function handleDeleteProject() {
    localStorage.removeItem(SPRINTS_KEY);
    localStorage.removeItem(ACTIVE_SPRINT_KEY);
    localStorage.removeItem(BACKLOG_KEY);
    localStorage.removeItem("active-project");
    try {
      const projects = JSON.parse(localStorage.getItem("projects") || "[]");
      localStorage.setItem("projects", JSON.stringify(projects.filter((p) => p.id !== project?.id)));
    } catch {}
    onBack();
  }

  function handleRenameSprint(sprintId, name) {
    setSprints((prev) => prev.map((s) => s.id === sprintId ? { ...s, name } : s));
    toast(`Sprint renamed to "${name}"`);
  }

  function handleDeleteSprint(sprintId) {
    setSprints((prev) => prev.filter((s) => s.id !== sprintId));
    if (activeSprint === sprintId) {
      const remaining = sprints.filter((s) => s.id !== sprintId);
      setActiveSprint(remaining[0]?.id ?? null);
    }
    toast("Sprint deleted", "error");
  }

  function handleCreateTicket(ticket) {
    const newTicket = {
      ...ticket,
      id: `t${Date.now()}`,
      description: ticket.description || "",
      timeline: [
        createTimelineItem({
          kind: "activity",
          actor: ACTOR,
          action: "ticket_created",
          to: LANE_LABELS.todo,
        }),
      ],
    };
    setTickets((prev) => ({
      ...prev,
      todo: [newTicket, ...prev.todo],
    }));
    setShowModal(false);
    toast(`Ticket "${ticket.title}" created`);
  }

  function handleMoveTicket(ticketId, fromLane, toLane) {
    setTickets((prev) => {
      const fromIndex = LANE_ORDER.indexOf(fromLane);
      const toIndex = LANE_ORDER.indexOf(toLane);

      if (
        fromIndex === -1 ||
        toIndex === -1 ||
        Math.abs(fromIndex - toIndex) !== 1
      ) {
        return prev;
      }

      const ticket = prev[fromLane].find((t) => t.id === ticketId);
      if (!ticket) {
        return prev;
      }

      const movedTicket = {
        ...ticket,
        timeline: [
          createTimelineItem({
            kind: "activity",
            actor: ACTOR,
            action: "status_changed",
            from: LANE_LABELS[fromLane],
            to: LANE_LABELS[toLane],
          }),
          ...(ticket.timeline || []),
        ],
      };

      return {
        ...prev,
        [fromLane]: prev[fromLane].filter((t) => t.id !== ticketId),
        [toLane]: [movedTicket, ...prev[toLane]],
      };
    });

    setSelectedTicket((prev) =>
      prev && prev.ticket.id === ticketId
        ? {
            lane: toLane,
            ticket: {
              ...prev.ticket,
              timeline: [
                createTimelineItem({
                  kind: "activity",
                  actor: ACTOR,
                  action: "status_changed",
                  from: LANE_LABELS[fromLane],
                  to: LANE_LABELS[toLane],
                }),
                ...(prev.ticket.timeline || []),
              ],
            },
          }
        : prev,
    );
  }

  function handleDeleteTicket(ticketId, fromLane) {
    if (!fromLane) return;
    setTickets((prev) => ({
      ...prev,
      [fromLane]: prev[fromLane].filter((t) => t.id !== ticketId),
    }));
    setSelectedTicket((prev) =>
      prev && prev.ticket.id === ticketId ? null : prev,
    );
    toast("Ticket deleted", "error");
  }

  function handleUpdateTicket(updatedTicket) {
    setTickets((prev) => {
      const newTickets = { ...prev };
      for (const lane in newTickets) {
        newTickets[lane] = newTickets[lane].map((ticket) => {
          if (ticket.id !== updatedTicket.id) {
            return ticket;
          }

          const nextTimeline = [...(ticket.timeline || [])];
          const trackedFields = [
            ["title", "title_changed"],
            ["priority", "priority_changed"],
            ["type", "type_changed"],
            ["assignee", "assignee_changed"],
            ["tag", "tag_changed"],
            ["description", "description_changed"],
            ["storyPoints", "storypoints_changed"],
          ];

          trackedFields.forEach(([field, action]) => {
            const previousValue = ticket[field] || "";
            const nextValue = updatedTicket[field] || "";

            if (previousValue !== nextValue) {
              nextTimeline.unshift(
                createTimelineItem({
                  kind: "activity",
                  actor: ACTOR,
                  action,
                  from: previousValue || null,
                  to: nextValue || null,
                }),
              );
            }
          });

          return {
            ...updatedTicket,
            timeline: nextTimeline,
          };
        });
      }
      return newTickets;
    });
    setSelectedTicket((prev) =>
      prev && prev.ticket.id === updatedTicket.id
        ? {
            ...prev,
            ticket: {
              ...prev.ticket,
              ...updatedTicket,
            },
          }
        : prev,
    );
    toast("Ticket updated");
  }

  function handleAddComment(ticketId, message) {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      return;
    }

    const newComment = createTimelineItem({
      kind: "comment",
      author: ACTOR,
      message: trimmedMessage,
    });

    setTickets((prev) => {
      const newTickets = { ...prev };
      for (const lane in newTickets) {
        newTickets[lane] = newTickets[lane].map((ticket) =>
          ticket.id === ticketId
            ? {
                ...ticket,
                timeline: [newComment, ...(ticket.timeline || [])],
              }
            : ticket,
        );
      }
      return newTickets;
    });

    setSelectedTicket((prev) =>
      prev && prev.ticket.id === ticketId
        ? {
            ...prev,
            ticket: {
              ...prev.ticket,
              timeline: [newComment, ...(prev.ticket.timeline || [])],
            },
          }
        : prev,
    );
  }

  function findTicketLane(ticketId) {
    for (const lane in tickets) {
      if (tickets[lane].some((t) => t.id === ticketId)) return lane;
    }
    return null;
  }

  const query = searchQuery.toLowerCase();
  const hasFilters = query || filters.type.length || filters.priority.length || filters.assignee.length;
  const filteredTickets = Object.fromEntries(
    Object.entries(tickets).map(([lane, laneTickets]) => [
      lane,
      laneTickets.filter((t) => {
        if (query && !t.title.toLowerCase().includes(query)) return false;
        if (filters.type.length && !filters.type.includes(t.type)) return false;
        if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
        if (filters.assignee.length && !filters.assignee.includes(t.assignee || "")) return false;
        return true;
      }),
    ]),
  );

  // Collect unique assignees from current sprint tickets
  const allTickets = Object.values(tickets).flat();
  const assignees = [...new Set(allTickets.map((t) => t.assignee).filter(Boolean))];

  function toggleFilter(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter((v) => v !== value) : [...prev[key], value],
    }));
  }

  function clearFilters() {
    setFilters({ type: [], priority: [], assignee: [] });
    setSearchQuery("");
  }

  const totalTickets = Object.values(tickets).flat().length;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top nav */}
      <header className="border-b border-white/10 px-6 py-3 flex items-center gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center">
            <svg
              className="w-4 h-4 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.004-1.005z" />
            </svg>
          </div>
          <span className="font-bold">Jira Clone</span>
        </div>

        <div className="h-5 w-px bg-white/20" />

        <button
          onClick={onBack}
          className="text-sm text-gray-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Projects
        </button>

        <div className="h-5 w-px bg-white/20" />

        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 ${project?.color || "bg-blue-500"} rounded text-xs font-bold flex items-center justify-center`}
          >
            {project?.key?.slice(0, 2)}
          </div>
          <span className="font-medium text-sm">{project?.name}</span>
        </div>

        <div className="flex items-center flex-1"></div>

        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create
          </button>
          <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold">
            {project?.lead?.slice(0, 2) || "ME"}
          </div>
        </div>
      </header>

      {/* Sidebar + content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-52 border-r border-white/10 p-4 shrink-0 flex flex-col gap-1">
          {[
            {
              id: "board",
              label: "Board",
              icon: "M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z",
            },
            {
              id: "backlog",
              label: "Backlog",
              icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
            },
            {
              id: "reports",
              label: "Reports",
              icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
            },
            {
              id: "settings",
              label: "Settings",
              icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
            },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer w-full text-left ${
                activeNav === item.id
                  ? "bg-blue-600/20 text-blue-400"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <svg
                className="w-4 h-4 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={item.icon}
                />
              </svg>
              {item.label}
            </button>
          ))}

          <div className="mt-auto pt-4 border-t border-white/10 space-y-1">
            <div className="flex items-center justify-between px-3 mb-1">
              <span className="text-xs text-gray-500 uppercase tracking-wide">Sprints</span>
              <button
                onClick={() => setShowCreateSprint(true)}
                className="text-gray-500 hover:text-blue-400 transition-colors cursor-pointer"
                title="Create sprint"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {sprints.map((sprint) => (
              <button
                key={sprint.id}
                onClick={() => { setActiveSprint(sprint.id); setActiveNav("board"); }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer text-left ${
                  activeSprint === sprint.id
                    ? "bg-blue-600/20 text-blue-400"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${sprint.completedAt ? "bg-green-500" : "bg-blue-500"}`} />
                <span className="truncate">{sprint.name}</span>
                {!sprint.completedAt && (
                  <span className="ml-auto text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full shrink-0">Active</span>
                )}
              </button>
            ))}

            {/* Active sprint progress */}
            {currentSprint && !currentSprint.completedAt && (
              <div className="px-3 py-2 bg-white/5 rounded-lg mt-2">
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${totalTickets ? (tickets.done.length / totalTickets) * 100 : 0}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">{tickets.done.length} / {totalTickets} done</div>
              </div>
            )}

            {currentSprint && !currentSprint.completedAt && (
              <button
                onClick={() => setShowCompleteConfirm(true)}
                className="w-full px-3 py-2 text-xs bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 rounded-lg transition-colors cursor-pointer text-left"
              >
                Complete {currentSprint.name} →
              </button>
            )}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto p-6">
          {activeNav === "board" && (
            <>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h1 className="text-xl font-bold">{project?.name} — Board</h1>
                    <p className="text-sm text-gray-400 mt-0.5">{currentSprint?.name} · {currentSprint?.completedAt ? "Completed" : "Active"}</p>
                  </div>
                </div>

                {/* Filter bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Search */}
                  <div className="relative">
                    <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      value={searchQuery}
                      placeholder="Search..."
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-gray-800 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 w-44 transition-colors"
                    />
                  </div>

                  <div className="w-px h-5 bg-white/10" />

                  {/* Type filters */}
                  {[
                    { value: "story", label: "Story", cls: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
                    { value: "task", label: "Task", cls: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
                    { value: "bug", label: "Bug", cls: "bg-red-500/20 text-red-300 border-red-500/30" },
                  ].map(({ value, label, cls }) => (
                    <button
                      key={value}
                      onClick={() => toggleFilter("type", value)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                        filters.type.includes(value) ? cls : "bg-gray-800 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}

                  <div className="w-px h-5 bg-white/10" />

                  {/* Priority filters */}
                  {[
                    { value: "high", label: "↑ High", cls: "bg-red-500/10 text-red-400 border-red-500/30" },
                    { value: "medium", label: "→ Medium", cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" },
                    { value: "low", label: "↓ Low", cls: "bg-green-500/10 text-green-400 border-green-500/30" },
                  ].map(({ value, label, cls }) => (
                    <button
                      key={value}
                      onClick={() => toggleFilter("priority", value)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                        filters.priority.includes(value) ? cls : "bg-gray-800 border-white/10 text-gray-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}

                  {/* Assignee filters */}
                  {assignees.length > 0 && (
                    <>
                      <div className="w-px h-5 bg-white/10" />
                      {assignees.map((a) => (
                        <button
                          key={a}
                          onClick={() => toggleFilter("assignee", a)}
                          className={`w-7 h-7 rounded-full text-xs font-bold border-2 transition-all cursor-pointer ${
                            filters.assignee.includes(a)
                              ? "bg-indigo-600 border-indigo-400 text-white"
                              : "bg-indigo-600/40 border-transparent text-gray-300 hover:border-indigo-400"
                          }`}
                          title={a}
                        >
                          {a}
                        </button>
                      ))}
                    </>
                  )}

                  {/* Clear */}
                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="ml-1 px-2.5 py-1 rounded-lg text-xs text-gray-500 hover:text-white border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <KanbanBoard
                tickets={hasFilters ? filteredTickets : tickets}
                onMove={handleMoveTicket}
                onDelete={handleDeleteTicket}
                onTicketClick={(ticket) =>
                  setSelectedTicket({ ticket, lane: findTicketLane(ticket.id) })
                }
              />
            </>
          )}

          {activeNav === "backlog" && (
            <BacklogView
              backlog={backlog}
              activeSprint={currentSprint}
              onMoveToSprint={handleMoveBacklogToSprint}
              onDelete={handleDeleteBacklogTicket}
              onTicketClick={(ticket) => setSelectedTicket({ ticket, lane: "backlog" })}
            />
          )}

          {(activeNav === "reports" || activeNav === "settings") && (
            activeNav === "reports"
              ? <ReportsView sprints={sprints} />
              : <SettingsPage
                  project={project}
                  sprints={sprints}
                  onUpdateProject={handleUpdateProject}
                  onDeleteProject={handleDeleteProject}
                  onRenameSprint={handleRenameSprint}
                  onDeleteSprint={handleDeleteSprint}
                />
          )}
        </main>
      </div>

      {showModal && (
        <CreateTicketModal
          onClose={() => setShowModal(false)}
          onCreate={handleCreateTicket}
        />
      )}

      {selectedTicket && (
        <TicketDetailPage
          ticket={selectedTicket.ticket}
          lane={selectedTicket.lane}
          onClose={() => setSelectedTicket(null)}
          onUpdate={handleUpdateTicket}
          onAddComment={handleAddComment}
        />
      )}

      {showCompleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="font-semibold text-lg mb-2">Complete {currentSprint?.name}?</h3>
            <p className="text-sm text-gray-400 mb-2">
              <span className="text-white">{tickets.done.length} ticket{tickets.done.length !== 1 ? "s" : ""}</span> will be marked done.
            </p>
            <p className="text-sm text-gray-400 mb-6">
              <span className="text-yellow-400">{tickets.todo.length + tickets.inprogress.length + tickets.review.length} incomplete ticket{tickets.todo.length + tickets.inprogress.length + tickets.review.length !== 1 ? "s" : ""}</span> will move to the backlog.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCompleteSprint}
                className="flex-1 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Complete Sprint
              </button>
              <button
                onClick={() => setShowCompleteConfirm(false)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {showCreateSprint && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="font-semibold text-lg mb-4">Create Sprint</h3>
            <input
              autoFocus
              value={newSprintName}
              onChange={(e) => setNewSprintName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateSprint()}
              placeholder={`Sprint ${sprints.length + 1}`}
              className="w-full bg-gray-800 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={handleCreateSprint}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Create
              </button>
              <button
                onClick={() => { setShowCreateSprint(false); setNewSprintName(""); }}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
