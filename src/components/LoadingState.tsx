"use client";

import { useState, useEffect } from "react";

export default function LoadingState() {
  const [message, setMessage] = useState("Reading your notes...");

  useEffect(() => {
    const t1 = setTimeout(() => setMessage("Generating flashcards..."), 5000);
    const t2 = setTimeout(
      () => setMessage("Almost there, hang tight..."),
      15000
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <div className="text-center">
        <div className="mx-auto mb-6 w-64 space-y-3">
          <div className="h-4 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 bg-slate-200 rounded animate-pulse w-3/4" />
          <div className="h-4 bg-slate-200 rounded animate-pulse w-1/2" />
        </div>
        <p className="text-slate-600 font-medium">{message}</p>
        <p className="text-slate-400 text-sm mt-1">
          This usually takes 15–30 seconds
        </p>
      </div>
    </div>
  );
}
