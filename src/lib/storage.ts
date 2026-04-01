import { FlashcardSet } from "@/types/flashcard";

const SETS_KEY = "enno_flashcard_sets";
const ACTIVE_KEY = "enno_active_set_id";

// Migration: convert old single-set storage to new multi-set format
const OLD_KEY = "enno_flashcard_set";

function migrate(): void {
  const old = localStorage.getItem(OLD_KEY);
  if (!old) return;
  try {
    const set = JSON.parse(old) as FlashcardSet;
    if (!set.id) set.id = crypto.randomUUID();
    localStorage.setItem(SETS_KEY, JSON.stringify([set]));
    localStorage.removeItem(OLD_KEY);
  } catch {
    localStorage.removeItem(OLD_KEY);
  }
}

export function saveFlashcardSet(set: FlashcardSet): void {
  const all = loadAllSets();
  const existing = all.findIndex((s) => s.id === set.id);
  if (existing >= 0) {
    all[existing] = set;
  } else {
    all.unshift(set);
  }
  localStorage.setItem(SETS_KEY, JSON.stringify(all));
  setActiveSetId(set.id);
}

export function loadAllSets(): FlashcardSet[] {
  migrate();
  const data = localStorage.getItem(SETS_KEY);
  if (!data) return [];
  try {
    const sets = JSON.parse(data) as FlashcardSet[];
    return sets.sort(
      (a, b) =>
        new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function loadFlashcardSet(id: string): FlashcardSet | null {
  const all = loadAllSets();
  return all.find((s) => s.id === id) ?? null;
}

export function deleteFlashcardSet(id: string): void {
  const all = loadAllSets().filter((s) => s.id !== id);
  localStorage.setItem(SETS_KEY, JSON.stringify(all));
  if (getActiveSetId() === id) {
    localStorage.removeItem(ACTIVE_KEY);
  }
}

export function getActiveSetId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

export function setActiveSetId(id: string): void {
  localStorage.setItem(ACTIVE_KEY, id);
}
