
import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { z } from "zod";

const TutorInput = z
  .object({
    lang: z.enum(["en", "rw"]),
    subject: z.string().max(100).optional(),
    messages: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: z.string().min(1).max(4000),
        }),
      )
      .min(1)
      .max(20),
  })
  .superRefine((input, ctx) => {
    const totalLength = input.messages.reduce(
      (total, message) => total + message.content.length,
      0,
    );

    if (totalLength > 12000) {
      ctx.addIssue({
        code: "custom",
        message: "Conversation is too long.",
        path: ["messages"],
      });
    }
  });

export const askTutor = createServerFn({ method: "POST" })
  .validator((input: unknown) => TutorInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["GEMINI_API_KEY"];

    if (!key) {
      return { text: friendlyError(data.lang) };
    }

    const dataContext = await buildDataContext();

    const system = [
      "You are Sentinel EDU, a warm, patient bilingual tutor and guidance assistant for Rwandan learners and their teachers.",
      "Answer questions on school subjects and other appropriate topics. Explain concepts clearly and accurately.",
      "For maths, physics or any calculation: solve it fully, show clear numbered steps, and state the final answer explicitly.",
      "Write in plain text only: no markdown, no #, *, ** or LaTeX. Use short lines, 'Step 1:' style numbering, and plain maths notation (x^2, sqrt(9), 3/4).",
      "Keep answers concise but complete, and end with a short check-for-understanding question.",
      "Protect privacy. Do not request, reveal, or repeat personal identifying information about students. Use only the anonymized academic context supplied to you.",
      "Do not guess missing academic information. Be honest when a specific detail is unavailable.",

      dataContext
        ? `Anonymized academic context for this conversation: ${dataContext} Use this information when relevant.`
        : "",
      data.subject ? `The learner is currently focused on: ${data.subject}.` : "",
      data.lang === "rw" ? "Reply in Kinyarwanda." : "Reply in English.",
    ]
      .filter(Boolean)
      .join(" ");

    try {
      const { createGoogleGenerativeAI } = await import("@ai-sdk/google");
      const google = createGoogleGenerativeAI({ apiKey: key });

      const result = streamText({
        model: google("gemini-3.6-flash"),
        system,
        messages: data.messages,
      });

      const text = await result.text;
      return { text: text || friendlyError(data.lang) };
    } catch (err) {
      console.error("Sentinel EDU tutor call failed:", err);
      return { text: friendlyError(data.lang) };
    }
  });

/**
 * Supplies only the minimum academic context needed by the tutor.
 *
 * Student accounts receive their own academic information without
 * names, student IDs, class names, or school names.
 *
 * Staff accounts receive aggregate class information only.
 * Individual student records are never included in the prompt.
 */
async function buildDataContext(): Promise<string> {
  try {
    const { getCurrentSessionData } = await import("./auth.server");
    const session = await getCurrentSessionData();

    if (!session || !session.schoolId) return "";

    if (session.role === "student") {
      if (!session.studentId) return "";

      const { getStudent } = await import("./backend.server");
      const detail = await getStudent(
        session.schoolId,
        session.studentId,
        [],
      );

      return [
        `Overall academic average: ${detail.overall}%.`,
        `Attendance: ${detail.attendance}%.`,
        detail.subjects.length > 0
          ? `Subject scores: ${detail.subjects
              .map((s) => `${s.subject}: ${s.score}%`)
              .join(", ")}.`
          : "",
        `Weakest academic area: ${detail.weakest}.`,
      ]
        .filter(Boolean)
        .join(" ");
    }

    if (
      session.role === "teacher" ||
      session.role === "admin" ||
      session.role === "network-admin"
    ) {
      const { getDashboard } = await import("./backend.server");

      const dashboard = await getDashboard(
        session.schoolId,
        session.classes,
      );

      return [
        `Number of students in view: ${dashboard.metrics.students}.`,
        `Class average: ${dashboard.metrics.avgScore}%.`,
        `Class attendance: ${dashboard.metrics.attendance}%.`,
        `Students needing support: ${dashboard.metrics.needSupport}.`,
      ].join(" ");
    }

    return "";
  } catch {
    return "";
  }
}

function friendlyError(lang: "en" | "rw"): string {
  return lang === "rw"
    ? "Ihangane, sinshoboye kubona igisubizo ubu. Ongera ugerageze mu kanya gato."
    : "Sorry, I couldn't reach the AI tutor right now. Please try again in a moment.";
}
