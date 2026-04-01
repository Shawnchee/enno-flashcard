import { generateFlashcards } from "@/lib/gemini";
import { FlashcardSet, GenerationOptions } from "@/types/flashcard";

export const maxDuration = 60;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

const DEFAULT_OPTIONS: GenerationOptions = {
  cardCount: 20,
  answerStyle: "short",
  customInstructions: "",
};

export async function POST(request: Request): Promise<Response> {
  try {
    const formData = await request.formData();
    const file = formData.get("pdf") as File | null;

    if (!file) {
      return Response.json({ error: "No PDF file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return Response.json(
        { error: "Please upload a PDF file" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { error: "File exceeds the 50MB limit" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    let options = DEFAULT_OPTIONS;
    const optionsRaw = formData.get("options");
    if (optionsRaw && typeof optionsRaw === "string") {
      try {
        const parsed = JSON.parse(optionsRaw);
        options = {
          cardCount: Math.min(40, Math.max(5, Number(parsed.cardCount) || 20)),
          answerStyle:
            parsed.answerStyle === "detailed" ? "detailed" : "short",
          customInstructions: String(parsed.customInstructions || "").slice(
            0,
            500
          ),
        };
      } catch {
        // Use defaults if parsing fails
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const rawCards = await generateFlashcards(buffer, file.name, options);

    const flashcardSet: FlashcardSet = {
      id: crypto.randomUUID(),
      cards: rawCards.map((card, i) => ({
        id: i + 1,
        question: card.question,
        answer: card.answer,
      })),
      sourceFileName: file.name,
      generatedAt: new Date().toISOString(),
    };

    return Response.json(flashcardSet);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "An unexpected error occurred";

    if (message.includes("429") || message.includes("RESOURCE_EXHAUSTED")) {
      return Response.json(
        {
          error:
            "The AI service is temporarily busy. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }

    return Response.json(
      {
        error:
          message ||
          "Failed to generate flashcards. The content may not be suitable for flashcard generation.",
      },
      { status: 500 }
    );
  }
}
