import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";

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

function TicketCardContent({
  ticket,
  laneIndex,
  totalLanes,
  onMoveLeft,
  onMoveRight,
  onDelete,
  showConfirm,
  setShowConfirm,
  isDragging = false,
  showActions = true,
}) {
  const priority = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.medium;
  const type = TYPE_CONFIG[ticket.type] || TYPE_CONFIG.task;

  return (
    <>
      <div
        className={`bg-gray-900 border border-white/10 hover:border-blue-500/40 rounded-xl p-4 group transition-[transform,box-shadow,opacity,border-color] duration-200 cursor-pointer ${
          isDragging ? "opacity-60" : ""
        }`}
      >
        {/* Top row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-xs px-2 py-0.5 rounded-md font-medium ${type.color}`}
          >
            {type.label}
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-md font-medium ${priority.bg} ${priority.color}`}
            >
              {priority.icon} {priority.label}
            </span>
            {showActions && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowConfirm(true);
                }}
                className="text-gray-500 hover:text-red-400 transition-colors cursor-pointer leading-none"
                title="Delete ticket"
              >
                🗑
              </button>
            )}
          </div>
        </div>

        {/* Title */}
        <p className="text-sm text-white font-medium leading-snug mb-3 group-hover:text-blue-300 transition-colors">
          {ticket.title}
        </p>

        {/* Tag */}
        {ticket.tag && (
          <span className="inline-block text-xs px-2 py-0.5 bg-white/5 text-gray-400 rounded-md mb-3">
            {ticket.tag}
          </span>
        )}

        {/* Bottom row */}
        <div className="flex items-center justify-between mt-1">
          {ticket.assignee ? (
            <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
              {ticket.assignee}
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full border border-dashed border-gray-600 flex items-center justify-center">
              <svg
                className="w-3 h-3 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <span className={`text-xs w-6 h-6 flex items-center justify-center rounded font-bold border ${
              ticket.storyPoints ? "bg-blue-500/10 border-blue-500/30 text-blue-300" : "bg-white/5 border-white/10 text-gray-600"
            }`}>
              {ticket.storyPoints || "?"}
            </span>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {showActions && laneIndex > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveLeft();
                }}
                className="w-6 h-6 bg-gray-800 hover:bg-gray-700 rounded flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                title="Move left"
              >
                <svg
                  className="w-3 h-3"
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
              </button>
            )}
            {showActions && laneIndex < totalLanes - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveRight();
                }}
                className="w-6 h-6 bg-gray-800 hover:bg-gray-700 rounded flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
                title="Move right"
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Confirm delete modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6">
            <h3 className="font-semibold text-lg mb-2">Delete Ticket?</h3>
            <p className="text-sm text-gray-400 mb-6">
              "<span className="text-white">{ticket.title}</span>" will be
              permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  onDelete();
                  setShowConfirm(false);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Delete
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function TicketCardPreview({ ticket }) {
  return (
    <div className="w-72 rotate-1 scale-[1.02] shadow-2xl shadow-black/40">
      <TicketCardContent
        ticket={ticket}
        laneIndex={0}
        totalLanes={1}
        showConfirm={false}
        setShowConfirm={() => {}}
        isDragging
        showActions={false}
      />
    </div>
  );
}

export default function TicketCard({
  ticket,
  laneIndex,
  totalLanes,
  onMoveLeft,
  onMoveRight,
  onDelete,
  onTicketClick,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: ticket.id,
    });
  const [showConfirm, setShowConfirm] = useState(false);
  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${
          isDragging ? 1.02 : 1
        })`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={isDragging ? "z-10" : ""}
      onClick={() => !isDragging && onTicketClick && onTicketClick(ticket)}
    >
      <TicketCardContent
        ticket={ticket}
        laneIndex={laneIndex}
        totalLanes={totalLanes}
        onMoveLeft={onMoveLeft}
        onMoveRight={onMoveRight}
        onDelete={onDelete}
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        isDragging={isDragging}
        showActions
      />
    </div>
  );
}
