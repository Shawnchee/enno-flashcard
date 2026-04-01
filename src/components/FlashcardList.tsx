"use client";

import { Flashcard } from "@/types/flashcard";

interface FlashcardListProps {
  cards: Flashcard[];
  onSelectCard: (index: number) => void;
}

export default function FlashcardList({
  cards,
  onSelectCard,
}: FlashcardListProps) {
  return (
    <div className="w-full max-w-3xl mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-4">
      {cards.map((card, index) => (
        <button
          key={card.id}
          onClick={() => onSelectCard(index)}
          className="text-left p-5 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-xs uppercase tracking-wider text-slate-400">
              Question
            </span>
            <span className="text-xs text-slate-400 shrink-0">
              #{card.id}
            </span>
          </div>
          <p className="text-sm text-slate-800 line-clamp-2 mb-3">
            {card.question}
          </p>
          <p className="text-xs text-slate-400 line-clamp-2">{card.answer}</p>
        </button>
      ))}
    </div>
  );
}
