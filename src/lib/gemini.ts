import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleAIFileManager, FileState } from "@google/generative-ai/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY!);

const PROMPT = `You are an expert study assistant for veterinary medicine students.

Analyze the attached PDF lecture notes and generate flashcards that will help a student study for exams.

Rules:
- Extract the most important concepts, definitions, clinical signs, diagnoses, and treatments
- Each flashcard should have a clear, specific question and a concise but complete answer
- Questions should test understanding, not just recall (e.g., "What are the clinical signs of demodectic mange in dogs?" not "What is demodex?")
- If the content includes differential diagnoses, create cards that help distinguish between conditions
- Include relevant details like causative agents, species affected, and treatment protocols
- Generate between 15 and 40 flashcards depending on content density
- If the PDF contains images with visible clinical conditions, reference them in questions where relevant
- Generate flashcards in the primary language of the lecture notes
- Keep scientific/clinical terminology in their standard form (Latin names, medical terms)

Return your response as a JSON array only, no markdown, no explanation:
[{"question": "...", "answer": "..."}, ...]`;

const INLINE_SIZE_LIMIT = 20 * 1024 * 1024; // 20MB

async function generateWithInlineData(
  pdfBuffer: Buffer
): Promise<{ question: string; answer: string }[]> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent([
    PROMPT,
    {
      inlineData: {
        data: pdfBuffer.toString("base64"),
        mimeType: "application/pdf",
      },
    },
  ]);

  const text = result.response.text();
  return JSON.parse(text);
}

async function generateWithFileAPI(
  pdfBuffer: Buffer,
  fileName: string
): Promise<{ question: string; answer: string }[]> {
  const uploadResult = await fileManager.uploadFile(pdfBuffer, {
    mimeType: "application/pdf",
    displayName: fileName,
  });

  // Wait for file to be processed
  let file = uploadResult.file;
  while (file.state === FileState.PROCESSING) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    file = await fileManager.getFile(file.name);
  }

  if (file.state === FileState.FAILED) {
    throw new Error("File processing failed by Gemini");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent([
    PROMPT,
    {
      fileData: {
        fileUri: file.uri,
        mimeType: "application/pdf",
      },
    },
  ]);

  const text = result.response.text();
  return JSON.parse(text);
}

export async function generateFlashcards(
  pdfBuffer: Buffer,
  fileName: string
): Promise<{ question: string; answer: string }[]> {
  const useFileAPI = pdfBuffer.length > INLINE_SIZE_LIMIT;

  const cards = useFileAPI
    ? await generateWithFileAPI(pdfBuffer, fileName)
    : await generateWithInlineData(pdfBuffer);

  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error(
      "No flashcards could be generated from this PDF. Try a PDF with more text content."
    );
  }

  return cards;
}
