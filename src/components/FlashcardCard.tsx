"use client";

import { Flashcard } from "@/types/flashcard";

interface FlashcardCardProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
}

export default function FlashcardCard({
  card,
  isFlipped,
  onFlip,
}: FlashcardCardProps) {
  return (
    <div
      className="w-full max-w-xl mx-auto cursor-pointer select-none"
      style={{ perspective: "1000px" }}
      onClick={onFlip}
    >
      <div
        className="relative transition-transform duration-500"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          minHeight: "280px",
        }}
      >
        {/* Front — Question */}
        <div
          className="absolute inset-0 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col justify-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <span className="text-xs uppercase tracking-wider text-slate-400 mb-4">
            Question
          </span>
          <p className="text-lg text-slate-800 leading-relaxed">
            {card.question}
          </p>
        </div>
        {/* Back — Answer */}
        <div
          className="absolute inset-0 bg-slate-800 rounded-2xl shadow-sm p-8 flex flex-col justify-center"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <span className="text-xs uppercase tracking-wider text-slate-400 mb-4">
            Answer
          </span>
          <p className="text-lg text-white leading-relaxed">{card.answer}</p>
        </div>
      </div>
    </div>
  );
}
