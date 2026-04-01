"use client";

import { useState } from "react";
import { FlashcardSet } from "@/types/flashcard";

interface DeckLibraryProps {
  sets: FlashcardSet[];
  onSelect: (set: FlashcardSet) => void;
  onDelete: (id: string) => void;
  onUploadNew: () => void;
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function DeckLibrary({
  sets,
  onSelect,
  onDelete,
  onUploadNew,
}: DeckLibraryProps) {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function handleDelete(id: string) {
    if (confirmDelete === id) {
      onDelete(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center px-6 py-8">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-slate-800">Your decks</h2>
          <button
            onClick={onUploadNew}
            className="text-sm font-medium text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer"
          >
            + Upload new
          </button>
        </div>

        <div className="space-y-3">
          {sets.map((set) => (
            <div
              key={set.id}
              className="flex items-center justify-between p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all group"
            >
              <button
                onClick={() => onSelect(set)}
                className="flex-1 text-left cursor-pointer"
              >
                <p className="text-sm font-medium text-slate-800 truncate">
                  {set.sourceFileName}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {set.cards.length} cards &middot;{" "}
                  {timeAgo(set.generatedAt)}
                </p>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(set.id);
                }}
                className={`ml-3 p-1.5 rounded-lg transition-colors cursor-pointer ${
                  confirmDelete === set.id
                    ? "text-red-500 bg-red-50"
                    : "text-slate-300 hover:text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100"
                }`}
                title={
                  confirmDelete === set.id ? "Click again to delete" : "Delete"
                }
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
