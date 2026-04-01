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

export interface GenerationOptions {
  cardCount: number;
  answerStyle: "short" | "detailed";
  customInstructions: string;
}

export type AppState = "idle" | "library" | "configure" | "processing" | "ready" | "error";
