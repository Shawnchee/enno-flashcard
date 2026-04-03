import { generateFlashcards } from "@/lib/gemini";
import { FlashcardSet, GenerationOptions } from "@/types/flashcard";

export const maxDuration = 60;

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB


export async function POST(request: Request): Promise<Response> {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/pdf")) {
      return Response.json(
        { error: "Please upload a PDF file" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await request.arrayBuffer());

    if (buffer.length === 0) {
      return Response.json({ error: "No PDF file provided" }, { status: 400 });
    }

    if (buffer.length > MAX_FILE_SIZE) {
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

    const url = new URL(request.url);
    const fileName = url.searchParams.get("fileName") || "document.pdf";
    const options: GenerationOptions = {
      cardCount: Math.min(
        55,
        Math.max(5, Number(url.searchParams.get("cardCount")) || 20)
      ),
      answerStyle:
        url.searchParams.get("answerStyle") === "detailed"
          ? "detailed"
          : "short",
      customInstructions: String(
        url.searchParams.get("customInstructions") || ""
      ).slice(0, 500),
    };
    const rawCards = await generateFlashcards(buffer, fileName, options);

    const flashcardSet: FlashcardSet = {
      id: crypto.randomUUID(),
      cards: rawCards.map((card, i) => ({
        id: i + 1,
        question: card.question,
        answer: card.answer,
      })),
      sourceFileName: fileName,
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
