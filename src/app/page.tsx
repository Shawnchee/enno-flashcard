"use client";

import { useState, useEffect } from "react";
import { AppState, FlashcardSet, GenerationOptions } from "@/types/flashcard";
import {
  saveFlashcardSet,
  loadAllSets,
  deleteFlashcardSet,
  getActiveSetId,
  loadFlashcardSet,
} from "@/lib/storage";
import Header from "@/components/Header";
import UploadZone from "@/components/UploadZone";
import GenerationConfig from "@/components/GenerationConfig";
import LoadingState from "@/components/LoadingState";
import FlashcardViewer from "@/components/FlashcardViewer";
import DeckLibrary from "@/components/DeckLibrary";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [flashcardSet, setFlashcardSet] = useState<FlashcardSet | null>(null);
  const [allSets, setAllSets] = useState<FlashcardSet[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  useEffect(() => {
    const sets = loadAllSets();
    setAllSets(sets);
    if (sets.length > 0) {
      const activeId = getActiveSetId();
      const active = activeId ? loadFlashcardSet(activeId) : null;
      if (active) {
        setFlashcardSet(active);
        setAppState("ready");
      } else {
        setAppState("library");
      }
    }
  }, []);

  function refreshSets() {
    setAllSets(loadAllSets());
  }

  function handleFileSelected(file: File) {
    setPendingFile(file);
    setAppState("configure");
  }

  async function handleGenerate(options: GenerationOptions) {
    if (!pendingFile) return;
    setError(null);
    setAppState("processing");

    try {
      const params = new URLSearchParams({
        cardCount: String(options.cardCount),
        answerStyle: options.answerStyle,
        customInstructions: options.customInstructions || "",
        fileName: pendingFile.name,
      });

      const res = await fetch(`/api/generate?${params}`, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: pendingFile,
      });

      if (!res.ok) {
        const text = await res.text();
        let message = "Failed to generate flashcards";
        try {
          const data = JSON.parse(text);
          message = data.error || message;
        } catch {
          if (res.status === 413) {
            message = "File is too large. Please upload a smaller PDF (under 50MB).";
          }
        }
        throw new Error(message);
      }

      const data: FlashcardSet = await res.json();
      setFlashcardSet(data);
      saveFlashcardSet(data);
      refreshSets();
      setPendingFile(null);
      setAppState("ready");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Connection error. Please check your internet and try again."
      );
      setAppState("error");
    }
  }

  function handleSelectDeck(set: FlashcardSet) {
    setFlashcardSet(set);
    setAppState("ready");
  }

  function handleDeleteDeck(id: string) {
    deleteFlashcardSet(id);
    refreshSets();
    if (flashcardSet?.id === id) {
      setFlashcardSet(null);
    }
    const remaining = loadAllSets();
    if (remaining.length === 0) {
      setAppState("idle");
    }
  }

  function handleBackToLibrary() {
    setFlashcardSet(null);
    setPendingFile(null);
    refreshSets();
    const sets = loadAllSets();
    setAppState(sets.length > 0 ? "library" : "idle");
  }

  function handleUploadNew() {
    setPendingFile(null);
    setAppState("idle");
  }

  return (
    <>
      <Header
        appState={appState}
        onBack={handleBackToLibrary}
        onUploadNew={handleUploadNew}
      />

      {appState === "idle" && <UploadZone onUpload={handleFileSelected} />}

      {appState === "configure" && pendingFile && (
        <GenerationConfig
          fileName={pendingFile.name}
          onGenerate={handleGenerate}
          onBack={handleUploadNew}
        />
      )}

      {appState === "library" && (
        <DeckLibrary
          sets={allSets}
          onSelect={handleSelectDeck}
          onDelete={handleDeleteDeck}
          onUploadNew={handleUploadNew}
        />
      )}

      {appState === "processing" && <LoadingState />}

      {appState === "error" && (
        <div className="flex flex-1 flex-col items-center justify-center px-6">
          <div className="max-w-md text-center">
            <p className="text-red-500 font-medium mb-2">
              Something went wrong
            </p>
            <p className="text-slate-500 text-sm mb-6">{error}</p>
            <button
              onClick={() => setAppState("idle")}
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-500 rounded-full hover:bg-indigo-600 transition-colors cursor-pointer"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {appState === "ready" && flashcardSet && (
        <FlashcardViewer
          flashcardSet={flashcardSet}
          onReset={handleBackToLibrary}
        />
      )}
    </>
  );
}
