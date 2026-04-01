export interface Flashcard {
  id: number;
  question: string;
  answer: string;
}

export interface FlashcardSet {
  id: string;
  cards: Flashcard[];
  sourceFileName: string;
  generatedAt: string;
}

export type AppState = "idle" | "library" | "processing" | "ready" | "error";
