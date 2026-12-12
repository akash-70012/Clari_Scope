import { createFileRoute } from "@tanstack/react-router";
import { ProjectProvider } from "@/store";
import { Workspace } from "@/ui/workspace";

export interface AppSearchParams {
  focus?: boolean | undefined;
  demo?: boolean | undefined;
  sample?: string | undefined;
}

export const Route = createFileRoute("/app")({
  validateSearch: (search: Record<string, unknown>): AppSearchParams => {
    const focusVal = search["focus"];
    const demoVal = search["demo"];
    const sampleVal = search["sample"];
    return {
      focus:
        focusVal === true || focusVal === "true" || focusVal === 1 || focusVal === "1"
          ? true
          : undefined,
      demo:
        demoVal === true || demoVal === "true" || demoVal === 1 || demoVal === "1"
          ? true
          : undefined,
      sample: typeof sampleVal === "string" ? sampleVal : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "ClariScope Workspace — Evidence-First Project Brief" },
      {
        name: "description",
        content:
          "A private, local project brief with exact source evidence, deterministic checks, and client clarification questions.",
      },
    ],
  }),
  component: AppRouteComponent,
});

function AppRouteComponent() {
  const search = Route.useSearch();
  return (
    <ProjectProvider>
      <Workspace
        autoFocusInput={Boolean(search.focus)}
        startDemo={Boolean(search.demo)}
        initialSampleId={search.sample}
      />
    </ProjectProvider>
  );
}
