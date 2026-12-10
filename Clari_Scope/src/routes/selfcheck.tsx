import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/selfcheck")({
  head: () => ({
    meta: [
      { title: "ClariScope — Self-check (Round 3)" },
      { name: "description", content: "Reserved ClariScope Round 3 self-check page." },
      { property: "og:title", content: "ClariScope — Self-check (Round 3)" },
      { property: "og:description", content: "Reserved ClariScope Round 3 self-check page." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <main className="workspace">
      <Button asChild variant="link" className="px-0">
        <Link to="/">
          <ArrowLeft />
          ClariScope workspace
        </Link>
      </Button>
      <div className="mt-8">
        <span className="status-badge mb-3">Round 3</span>
        <h1 className="page-title">Self-check</h1>
        <p className="mt-4 text-sm text-muted-foreground max-w-lg">
          This route is reserved for the Round 3 live self-check and contradiction/duplicate
          diagnostic panel.
        </p>
      </div>
    </main>
  ),
});
