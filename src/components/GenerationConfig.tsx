"use client";

import { useState } from "react";
import { GenerationOptions } from "@/types/flashcard";

interface GenerationConfigProps {
  fileName: string;
  onGenerate: (options: GenerationOptions) => void;
  onBack: () => void;
}

export default function GenerationConfig({
  fileName,
  onGenerate,
  onBack,
}: GenerationConfigProps) {
  const [cardCount, setCardCount] = useState(20);
  const [answerStyle, setAnswerStyle] = useState<"short" | "detailed">("short");
  const [customInstructions, setCustomInstructions] = useState("");

  return (
    <div className="flex flex-1 items-center justify-center px-6">
      <div className="w-full max-w-md space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Configure generation
          </h2>
          <p className="text-sm text-slate-400 mt-1 truncate">{fileName}</p>
        </div>

        {/* Card count */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Number of cards
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={5}
              max={40}
              step={5}
              value={cardCount}
              onChange={(e) => setCardCount(Number(e.target.value))}
              className="flex-1 accent-indigo-500"
            />
            <span className="text-sm font-medium text-slate-800 w-8 text-right tabular-nums">
              {cardCount}
            </span>
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>5</span>
            <span>40</span>
          </div>
        </div>

        {/* Answer style */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Answer style
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAnswerStyle("short")}
              className={`px-4 py-3 rounded-xl text-sm font-medium border-2 transition-colors cursor-pointer
                ${
                  answerStyle === "short"
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
            >
              <span className="block font-semibold">Short</span>
              <span className="block text-xs mt-0.5 opacity-70">
                Quick, concise answers
              </span>
            </button>
            <button
              type="button"
              onClick={() => setAnswerStyle("detailed")}
              className={`px-4 py-3 rounded-xl text-sm font-medium border-2 transition-colors cursor-pointer
                ${
                  answerStyle === "detailed"
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
            >
              <span className="block font-semibold">Detailed</span>
              <span className="block text-xs mt-0.5 opacity-70">
                Full explanations
              </span>
            </button>
          </div>
        </div>

        {/* Custom instructions */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Custom instructions{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="e.g. Focus on pharmacology, include dosages, ask about species differences..."
            rows={3}
            maxLength={500}
            className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none resize-none transition-colors"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">
            {customInstructions.length}/500
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={onBack}
            className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Back
          </button>
          <button
            onClick={() =>
              onGenerate({ cardCount, answerStyle, customInstructions })
            }
            className="flex-1 px-5 py-2.5 text-sm font-medium text-white bg-indigo-500 rounded-full hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            Generate flashcards
          </button>
        </div>
      </div>
    </div>
  );
}
