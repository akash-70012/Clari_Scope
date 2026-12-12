import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";
import { createSupabaseClientIfConfigured } from "@/lib/supabase";
import { validateAndVerifyProjectState } from "@/lib/cloud-projects";
import { emptyState } from "@/store/storage";
import { ProjectProvider } from "@/store";
import { AuthProvider } from "@/lib/auth";
import { SaveToCloudButton } from "@/ui/cloud-controls";
import { GOLDEN_SAMPLE } from "@/engine/debug-cases";
import { runFullCheck } from "@/engine/pipeline";
import type { ProjectState } from "@/types";

afterEach(() => {
  vi.restoreAllMocks();
  try {
    window.localStorage?.clear?.();
  } catch {
    // ignore in environments without localStorage
  }
});

describe("Optional cloud backend & guest-mode isolation", () => {
  it("returns null client when VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing", () => {
    expect(createSupabaseClientIfConfigured(undefined, undefined)).toBeNull();
    expect(createSupabaseClientIfConfigured("https://example.supabase.co", "")).toBeNull();
    expect(createSupabaseClientIfConfigured("", "anon-key")).toBeNull();
  });

  it("hides all cloud UI when env vars are missing and makes zero fetch calls in guest mode", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: createMemoryHistory({ initialEntries: ["/app"] }),
    });
    await router.load();

    render(
      <AuthProvider>
        <ProjectProvider>
          <QueryClientProvider client={new QueryClient()}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </ProjectProvider>
      </AuthProvider>,
    );

    // Cloud UI should be completely hidden when Supabase is not configured
    expect(screen.queryByRole("button", { name: /sign in/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /save to cloud/i })).toBeNull();
    expect(screen.queryByText(/Local mode: your data stays on this device/i)).toBeNull();

    // Run Golden Sample check in guest mode
    const textarea = await screen.findByPlaceholderText(/Paste the original client message/i);
    fireEvent.change(textarea, { target: { value: GOLDEN_SAMPLE } });
    fireEvent.click(screen.getByRole("button", { name: /Run Check/i }));

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("disables Save to cloud button when signed out", () => {
    render(<SaveToCloudButton state={emptyState()} checked={true} signedInOverride={false} />);
    const btn = screen.getByRole("button", { name: /save to cloud/i });
    expect(btn).toBeDisabled();
  });

  it("rejects loading a cloud project when quote or offset is tampered (shield check)", () => {
    const items = runFullCheck(GOLDEN_SAMPLE, "Website");
    const validState: ProjectState = {
      projectType: "Website",
      sourceTexts: [
        {
          version: 1,
          kind: "initial",
          text: GOLDEN_SAMPLE,
          createdAt: new Date().toISOString(),
        },
      ],
      items,
      replies: [],
      decisionLog: [],
      baselines: [],
    };

    expect(validateAndVerifyProjectState(validState).ok).toBe(true);

    const firstConfirmedIdx = validState.items.findIndex((i) => i.status === "Confirmed");
    expect(firstConfirmedIdx).toBeGreaterThanOrEqual(0);

    const tamperedState: ProjectState = {
      ...validState,
      items: validState.items.map((item, idx) =>
        idx === firstConfirmedIdx
          ? { ...item, quote: "tampered quote that does not exist in source" }
          : item,
      ),
    };

    const result = validateAndVerifyProjectState(tamperedState);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toMatch(/Integrity shield rejected/i);
    }
  });
});
