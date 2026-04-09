import { useMemo, useState } from "react";
import TicketCard, { TicketCardPreview } from "./TicketCard";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

const LANES = [
  { id: "todo", label: "To Do", color: "text-gray-400", dot: "bg-gray-500" },
  {
    id: "inprogress",
    label: "In Progress",
    color: "text-blue-400",
    dot: "bg-blue-500",
  },
  {
    id: "review",
    label: "In Review",
    color: "text-yellow-400",
    dot: "bg-yellow-500",
  },
  { id: "done", label: "Done", color: "text-green-400", dot: "bg-green-500" },
];

const LANE_ORDER = ["todo", "inprogress", "review", "done"];

function isAdjacentLaneMove(fromLane, toLane) {
  const fromIndex = LANE_ORDER.indexOf(fromLane);
  const toIndex = LANE_ORDER.indexOf(toLane);

  if (fromIndex === -1 || toIndex === -1) {
    return false;
  }

  return Math.abs(fromIndex - toIndex) === 1;
}

function KanbanLane({ lane, laneTickets, laneIndex, onMove, onDelete, onTicketClick }) {
  const { isOver, setNodeRef } = useDroppable({ id: lane.id });

  return (
    <div ref={setNodeRef} className="w-72 shrink-0">
      {/* Lane header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={`w-2 h-2 rounded-full ${lane.dot}`} />
        <span
          className={`text-sm font-semibold uppercase tracking-wide ${lane.color}`}
        >
          {lane.label}
        </span>
        <span className="ml-auto text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
          {laneTickets.length}
        </span>
      </div>

      {/* Tickets */}
      <div
        className={`space-y-2.5 min-h-24 rounded-2xl p-2 transition-colors duration-200 ${
          isOver ? "bg-white/5 ring-1 ring-blue-400/40" : ""
        }`}
      >
        {laneTickets.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            laneIndex={laneIndex}
            totalLanes={LANE_ORDER.length}
            onMoveLeft={() => onMove(ticket.id, lane.id, LANE_ORDER[laneIndex - 1])}
            onMoveRight={() =>
              onMove(ticket.id, lane.id, LANE_ORDER[laneIndex + 1])
            }
            onDelete={() => onDelete(ticket.id, lane.id)}
            onTicketClick={onTicketClick}
          />
        ))}
        {laneTickets.length === 0 && (
          <div className="h-20 border-2 border-dashed border-white/10 rounded-xl flex items-center justify-center text-gray-600 text-sm">
            No tickets
          </div>
        )}
      </div>
    </div>
  );
}

export default function KanbanBoard({ tickets, onMove, onDelete, onTicketClick }) {
  const [activeTicketId, setActiveTicketId] = useState(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    }),
  );

  const activeTicket = useMemo(() => {
    if (!activeTicketId) {
      return null;
    }

    for (const laneTickets of Object.values(tickets)) {
      const match = laneTickets.find((ticket) => ticket.id === activeTicketId);
      if (match) {
        return match;
      }
    }

    return null;
  }, [activeTicketId, tickets]);

  function handleDragStart(event) {
    setActiveTicketId(event.active.id);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    setActiveTicketId(null);

    if (!over) return;
    const ticketId = active.id;
    const toLane = over.id;

    let fromLane = null;
    for (const lane in tickets) {
      if (tickets[lane].some((t) => t.id === ticketId)) {
        fromLane = lane;
      }
    }

    if (
      fromLane &&
      fromLane !== toLane &&
      isAdjacentLaneMove(fromLane, toLane)
    ) {
      onMove(ticketId, fromLane, toLane);
    }
  }

  function handleDragCancel() {
    setActiveTicketId(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 items-start min-w-max">
        {LANES.map((lane) => {
          const laneTickets = tickets[lane.id] || [];
          const laneIndex = LANE_ORDER.indexOf(lane.id);

          return (
            <KanbanLane
              key={lane.id}
              lane={lane}
              laneTickets={laneTickets}
              laneIndex={laneIndex}
              onMove={onMove}
              onDelete={onDelete}
              onTicketClick={onTicketClick}
            />
          );
        })}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
        {activeTicket ? <TicketCardPreview ticket={activeTicket} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
