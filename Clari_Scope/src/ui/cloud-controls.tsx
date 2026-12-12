import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Cloud, FolderOpen, LogIn, LogOut, Mail, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { defaultProjectTitle, saveProjectToCloud } from "@/lib/cloud-projects";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GradientButton, OutlineButton } from "@/components/design-system";

export function SignInDialogButton() {
  const { cloudEnabled, signInWithMagicLink } = useAuth();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!cloudEnabled) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await signInWithMagicLink(email);
    setSubmitting(false);
    if (!result.ok) {
      toast.error(result.error ?? "Could not send magic link.");
      return;
    }
    setSent(true);
    toast.success("Magic link sent! Check your email.");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSent(false);
        }
      }}
    >
      <DialogTrigger asChild>
        <OutlineButton size="sm" aria-label="Sign in">
          <LogIn size={13} className="text-indigo-500" />
          <span className="hidden sm:inline">Sign in</span>
        </OutlineButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sign in to ClariScope Cloud</DialogTitle>
          <DialogDescription>
            Optional cloud storage: enter your email to receive a passwordless magic link. Guest
            mode always stays local in your browser.
          </DialogDescription>
        </DialogHeader>
        {sent ? (
          <div className="py-4 text-center space-y-2">
            <CheckCircle2 size={28} className="mx-auto text-emerald-500" />
            <p className="text-sm font-medium text-foreground">Check your inbox</p>
            <p className="text-xs text-muted-foreground">
              We sent a sign-in link to <span className="font-medium text-foreground">{email}</span>
              .
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="magic-link-email" className="text-xs font-medium text-foreground">
                Email address
              </label>
              <Input
                id="magic-link-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <DialogFooter>
              <GradientButton type="submit" disabled={submitting || !email.trim()} size="md">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                Send magic link
              </GradientButton>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function UserAccountMenu() {
  const { cloudEnabled, user, signOut } = useAuth();
  if (!cloudEnabled || !user) return null;

  const email = user.email ?? "Account";
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-2 rounded-xl px-2.5 text-xs"
          aria-label="Account menu"
        >
          <span className="w-5 h-5 rounded-full btn-gradient text-white text-[10px] font-bold grid place-items-center shrink-0">
            {initials}
          </span>
          <span className="hidden lg:inline max-w-[130px] truncate">{email}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs truncate">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="text-xs cursor-pointer">
          <Link to="/app/projects">
            <FolderOpen size={13} className="mr-2" />
            My projects
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-xs cursor-pointer text-destructive focus:text-destructive"
          onClick={() => {
            void signOut().then(() => toast.success("Signed out. Switched to local guest mode."));
          }}
        >
          <LogOut size={13} className="mr-2" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SaveToCloudButton({
  state,
  checked,
  activeCloudId,
  onSaved,
  signedInOverride,
}: {
  state: ProjectState;
  checked: boolean;
  activeCloudId?: string | undefined;
  onSaved?: (rowId: string) => void;
  signedInOverride?: boolean;
}) {
  const { user } = useAuth();
  const isSignedIn = signedInOverride ?? Boolean(user);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const handleOpen = (next: boolean) => {
    if (next) {
      setTitle(defaultProjectTitle(state));
    }
    setOpen(next);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const saved = await saveProjectToCloud({
        id: activeCloudId,
        userId: user.id,
        title,
        state,
      });
      onSaved?.(saved.id);
      toast.success(`Saved "${saved.title}" to your cloud account.`);
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project to cloud.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <OutlineButton
          size="sm"
          disabled={!isSignedIn || !checked}
          title={
            !isSignedIn
              ? "Sign in to save to cloud"
              : !checked
                ? "Run a check before saving to cloud"
                : "Save project to cloud"
          }
          aria-label="Save to cloud"
        >
          <Cloud size={13} className="text-indigo-500" />
          <span className="hidden md:inline">Save to cloud</span>
        </OutlineButton>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Save to cloud</DialogTitle>
          <DialogDescription>
            Stores this project brief ({state.projectType}) in your private account protected by
            row-level security.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="cloud-project-title" className="text-xs font-medium text-foreground">
              Project title
            </label>
            <Input
              id="cloud-project-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              placeholder="Project title"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <GradientButton type="submit" disabled={saving || !title.trim()} size="md">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Cloud size={14} />}
              {activeCloudId ? "Update project" : "Save project"}
            </GradientButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
