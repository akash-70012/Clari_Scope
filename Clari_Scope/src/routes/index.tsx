import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/ui/landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClariScope — Every Requirement Has Evidence" },
      {
        name: "description",
        content:
          "Paste a client message. ClariScope separates what was stated from what was guessed, asks the right questions, and keeps every change on record.",
      },
      { property: "og:title", content: "ClariScope — Every Requirement Has Evidence" },
      {
        property: "og:description",
        content:
          "Every requirement has evidence. Every uncertainty has a question. Every change has a history. Every scope decision requires human approval.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});
