import { createFileRoute } from "@tanstack/react-router";
import { ProjectProvider } from "@/store";
import { Workspace } from "@/ui/workspace";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClariScope — Evidence-First Project Brief" },
      {
        name: "description",
        content:
          "A private, local project brief with exact source evidence, deterministic checks, and client clarification questions.",
      },
      { property: "og:title", content: "ClariScope — Evidence-First Project Brief" },
      {
        property: "og:description",
        content:
          "Every requirement has evidence. Every uncertainty has a question. Every change has a history. Every scope decision requires human approval.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <ProjectProvider>
      <Workspace />
    </ProjectProvider>
  ),
});
