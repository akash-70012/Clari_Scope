import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  FolderOpen,
  Pencil,
  Trash2,
  Loader2,
  ShieldAlert,
  LockKeyhole,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import {
  deleteCloudProject,
  listCloudProjects,
  renameCloudProject,
  validateAndVerifyProjectState,
  type CloudProjectRow,
} from "@/lib/cloud-projects";
import { STORAGE_KEY } from "@/store/storage";
import type { ProjectState } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BrandLogo, GlassCard, GradientButton, OutlineButton } from "@/components/design-system";
import { EmptyState } from "@/components/empty-state";
import { ThemeToggle } from "@/lib/theme";
import { SignInDialogButton, UserAccountMenu } from "@/ui/cloud-controls";

export const Route = createFileRoute("/app_/projects")({
  head: () => ({
    meta: [
      { title: "ClariScope — My Projects" },
      { name: "description", content: "Manage your saved ClariScope cloud projects." },
    ],
  }),
  component: MyProjectsPage,
});

function getProjectCounts(rawState: unknown): {
  confirmed: number;
  unclear: number;
  missing: number;
} {
  const s = rawState as Partial<ProjectState> | null;
  const items = Array.isArray(s?.items) ? s.items : [];
  return {
    confirmed: items.filter((i) => i?.status === "Confirmed").length,
    unclear: items.filter((i) => i?.status === "Unclear").length,
    missing: items.filter((i) => i?.status === "Missing").length,
  };
}

function MyProjectsPage() {
  const { cloudEnabled, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<CloudProjectRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [renameTarget, setRenameTarget] = useState<CloudProjectRow | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    if (!cloudEnabled || !user) {
      setProjects([]);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError(null);
    void listCloudProjects(user.id)
      .then((rows) => {
        if (!active) return;
        setProjects(rows);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load projects.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [cloudEnabled, user]);

  const handleOpen = (row: CloudProjectRow) => {
    setLoadError(null);
    const verified = validateAndVerifyProjectState(row.state);
    if (!verified.ok) {
      setLoadError(verified.reason);
      toast.error(verified.reason);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(verified.state));
      toast.success(`Opened "${row.title}".`);
      void navigate({ to: "/app" });
    } catch {
      toast.error("Could not write to localStorage in this browser.");
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget) return;
    setRenaming(true);
    try {
      await renameCloudProject(renameTarget.id, renameTitle);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === renameTarget.id
            ? { ...p, title: renameTitle.trim(), updated_at: new Date().toISOString() }
            : p,
        ),
      );
      toast.success("Project renamed.");
      setRenameTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to rename project.");
    } finally {
      setRenaming(false);
    }
  };

  const handleDelete = async (row: CloudProjectRow) => {
    try {
      await deleteCloudProject(row.id);
      setProjects((prev) => prev.filter((p) => p.id !== row.id));
      toast.success(`Deleted "${row.title}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete project.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="glass-header sticky top-0 z-40">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/app" className="rounded-xl">
              <BrandLogo size="sm" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <OutlineButton asChild size="sm">
              <Link to="/app">
                <ArrowLeft size={14} />
                Workspace
              </Link>
            </OutlineButton>
            <ThemeToggle className="h-8 w-8" />
            {cloudEnabled && !user && <SignInDialogButton />}
            {cloudEnabled && user && <UserAccountMenu />}
          </div>
        </div>
      </header>

      <main className="workspace flex-1 w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="eyebrow mb-1.5">Cloud Account</div>
            <h1 className="page-title">My projects</h1>
          </div>
          <GradientButton asChild size="sm">
            <Link to="/app" search={{ focus: true }}>
              <Plus size={14} /> New request
            </Link>
          </GradientButton>
        </div>

        {loadError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border border-destructive/40 bg-destructive/10 p-4 rounded-xl text-xs text-destructive"
          >
            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
            <span>{loadError}</span>
          </div>
        )}

        {!cloudEnabled ? (
          <EmptyState
            title="Cloud storage is not configured"
            description="ClariScope is running in 100% local guest mode. Your briefs stay in your browser's localStorage."
            action={
              <GradientButton asChild size="sm">
                <Link to="/app">Return to workspace</Link>
              </GradientButton>
            }
          />
        ) : authLoading ? (
          <div className="py-12 flex items-center justify-center text-sm text-muted-foreground gap-2">
            <Loader2 size={16} className="animate-spin" /> Checking session…
          </div>
        ) : !user ? (
          <EmptyState
            title="Sign in to view your saved projects"
            description="Guest mode keeps everything locally in your browser. Sign in with an email magic link to access cloud-saved briefs."
            action={<SignInDialogButton />}
            secondaryAction={
              <OutlineButton asChild size="sm">
                <Link to="/app">Continue in local mode</Link>
              </OutlineButton>
            }
          />
        ) : loading ? (
          <div className="space-y-3">
            <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
            <div className="h-24 w-full rounded-2xl skeleton-shimmer" />
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            title="No cloud projects saved yet"
            description="Run a check in the workspace and click “Save to cloud” to store a brief in your account."
            action={
              <GradientButton asChild size="sm">
                <Link to="/app" search={{ focus: true }}>
                  Go to workspace
                </Link>
              </GradientButton>
            }
          />
        ) : (
          <div className="grid gap-4">
            {projects.map((row) => {
              const counts = getProjectCounts(row.state);
              return (
                <GlassCard
                  key={row.id}
                  className="p-5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display font-bold text-base text-foreground truncate">
                        {row.title}
                      </h2>
                      <span className="status-badge">{row.project_type}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="status-badge status-Confirmed">
                        {counts.confirmed} Confirmed
                      </span>
                      <span className="status-badge status-Unclear">{counts.unclear} Unclear</span>
                      <span className="status-badge">{counts.missing} Missing</span>
                      <span className="text-muted-foreground ml-1">
                        Updated {new Date(row.updated_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <GradientButton size="sm" onClick={() => handleOpen(row)}>
                      <FolderOpen size={13} /> Open
                    </GradientButton>
                    <OutlineButton
                      size="sm"
                      onClick={() => {
                        setRenameTarget(row);
                        setRenameTitle(row.title);
                      }}
                    >
                      <Pencil size={13} /> Rename
                    </OutlineButton>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 text-xs text-destructive hover:text-destructive rounded-xl"
                        >
                          <Trash2 size={13} /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete “{row.title}”?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This permanently deletes the project from your cloud account. This
                            cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => void handleDelete(row)}>
                            Delete project
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-4 border-t border-border">
          <LockKeyhole size={12} className="text-indigo-500" />
          <span>
            Projects are protected by row-level security and re-verified by the 5-layer shield on
            load.
          </span>
        </div>
      </main>

      {/* Rename Dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>Update the display title for this saved brief.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRenameSubmit} className="space-y-4">
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              maxLength={120}
              required
              aria-label="New project title"
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setRenameTarget(null)}>
                Cancel
              </Button>
              <GradientButton type="submit" disabled={renaming || !renameTitle.trim()} size="md">
                {renaming ? <Loader2 size={14} className="animate-spin" /> : null}
                Save title
              </GradientButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
