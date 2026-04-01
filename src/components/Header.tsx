"use client";

import { AppState } from "@/types/flashcard";

interface HeaderProps {
  appState: AppState;
  onBack?: () => void;
  onUploadNew?: () => void;
}

export default function Header({ appState, onBack, onUploadNew }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
      <h1 className="text-xl font-semibold text-slate-800 tracking-tight">
        enno<span className="text-indigo-500">.</span>
      </h1>
      {appState === "ready" && onBack && (
        <button
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-indigo-500 transition-colors cursor-pointer"
        >
          Back to library
        </button>
      )}
      {appState === "library" && onUploadNew && (
        <button
          onClick={onUploadNew}
          className="text-sm text-slate-500 hover:text-indigo-500 transition-colors cursor-pointer"
        >
          + Upload new
        </button>
      )}
    </header>
  );
}
