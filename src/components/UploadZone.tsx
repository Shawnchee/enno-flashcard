"use client";

import { useState, useRef, DragEvent } from "react";

interface UploadZoneProps {
  onUpload: (file: File) => void;
  disabled?: boolean;
}

const MAX_SIZE = 50 * 1024 * 1024; // 50MB

export default function UploadZone({ onUpload, disabled }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function validate(file: File): string | null {
    if (file.type !== "application/pdf") return "Please upload a PDF file";
    if (file.size > MAX_SIZE) return "File is too large. Maximum size is 50MB.";
    return null;
  }

  function handleFile(file: File) {
    const err = validate(file);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onUpload(file);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`w-full max-w-md border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer
          ${isDragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-slate-400"}
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <svg
          className="mx-auto mb-4 text-slate-400"
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <p className="text-slate-600 font-medium mb-1">
          Drop your lecture notes here
        </p>
        <p className="text-slate-400 text-sm mb-4">PDF files up to 50MB</p>
        <span className="text-indigo-500 text-sm font-medium hover:text-indigo-600">
          Browse files
        </span>
        {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
