"use client";

import { useState, useEffect, useCallback } from "react";
import { FlashcardSet } from "@/types/flashcard";
import FlashcardCard from "./FlashcardCard";
import FlashcardList from "./FlashcardList";

interface FlashcardViewerProps {
  flashcardSet: FlashcardSet;
  onReset: () => void;
}

export default function FlashcardViewer({
  flashcardSet,
}: FlashcardViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cards, setCards] = useState(flashcardSet.cards);
  const [viewMode, setViewMode] = useState<"card" | "list">("card");

  const goNext = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, cards.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  const shuffle = useCallback(() => {
    const shuffled = [...cards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [cards]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (viewMode !== "card") return;
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === "s" || e.key === "S") shuffle();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewMode, goNext, goPrev, shuffle]);

  function handleSelectCard(index: number) {
    setCurrentIndex(index);
    setIsFlipped(false);
    setViewMode("card");
  }

  function exportToAnki() {
    const tsv = flashcardSet.cards
      .map(
        (c) =>
          c.question.replace(/\t/g, " ").replace(/\n/g, "<br>") +
          "\t" +
          c.answer.replace(/\t/g, " ").replace(/\n/g, "<br>")
      )
      .join("\n");
    const blob = new Blob([tsv], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = flashcardSet.sourceFileName.replace(/\.pdf$/i, "") + "_anki.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (viewMode === "list") {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-6 py-3">
          <p className="text-sm text-slate-400">
            {cards.length} cards from{" "}
            <span className="text-slate-600">
              {flashcardSet.sourceFileName}
            </span>
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={exportToAnki}
              className="text-sm text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              Export to Anki
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => setViewMode("card")}
              className="text-sm text-indigo-500 hover:text-indigo-600 cursor-pointer"
            >
              Card view
            </button>
          </div>
        </div>
        <FlashcardList cards={cards} onSelectCard={handleSelectCard} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
      {/* Source info */}
      <p className="text-sm text-slate-400 mb-6">
        {cards.length} cards from{" "}
        <span className="text-slate-600">{flashcardSet.sourceFileName}</span>
      </p>

      {/* Progress */}
      <div className="w-full max-w-xl mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-500">
            {currentIndex + 1} / {cards.length}
          </span>
          <span className="text-xs text-slate-400">
            {Math.round(((currentIndex + 1) / cards.length) * 100)}%
          </span>
        </div>
        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
            style={{
              width: `${((currentIndex + 1) / cards.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Card */}
      <FlashcardCard
        card={cards[currentIndex]}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped((f) => !f)}
      />

      {/* Navigation */}
      <div className="flex items-center gap-6 mt-8">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          onClick={() => setIsFlipped((f) => !f)}
          className="px-5 py-2 text-sm font-medium text-indigo-500 border border-indigo-200 rounded-full hover:bg-indigo-50 transition-colors cursor-pointer"
        >
          Flip
        </button>
        <button
          onClick={goNext}
          disabled={currentIndex === cards.length - 1}
          className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 mt-6">
        <button
          onClick={shuffle}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
        >
          Shuffle
        </button>
        <span className="text-slate-300">|</span>
        <button
          onClick={() => setViewMode("list")}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
        >
          List view
        </button>
        <span className="text-slate-300">|</span>
        <button
          onClick={exportToAnki}
          className="text-sm text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
        >
          Export to Anki
        </button>
      </div>

      {/* Keyboard hint */}
      <p className="mt-8 text-xs text-slate-300">
        Use arrow keys to navigate, space to flip, S to shuffle
      </p>
    </div>
  );
}
