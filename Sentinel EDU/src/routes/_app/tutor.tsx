import { createFileRoute } from "@tanstack/react-router";

import { TutorChat } from "@/components/TutorChat";

export const Route = createFileRoute("/_app/tutor")({
  head: () => ({
    meta: [
      { title: "AI Tutor · Sentinel EDU" },
      {
        name: "description",
        content:
          "Bilingual AI tutor for Rwandan learners: step-by-step explanations, practice sets and study plans in English and Kinyarwanda.",
      },
      { property: "og:title", content: "Sentinel EDU Tutor" },
      {
        property: "og:description",
        content: "Step-by-step explanations, practice and study plans in English and Kinyarwanda.",
      },
    ],
  }),
  component: TutorChat,
});
