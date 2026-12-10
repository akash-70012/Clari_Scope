import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from "react";
import type { Item, ProjectState, ProjectType } from "@/types";
import { runFullCheck } from "@/engine/pipeline";
import { enforceShield, shield } from "@/engine/shield";
import { emptyState, safeLoad, STORAGE_KEY } from "./storage";
import { appendHistory } from "@/engine/history";

export type Action =
  | { type: "load"; state: ProjectState }
  | { type: "check"; text: string; projectType: ProjectType }
  | { type: "reset" }
  | { type: "approve"; itemId: string; reason?: string }
  | { type: "reject"; itemId: string; reason?: string }
  | { type: "clarify"; itemId: string; reason?: string }
  | { type: "pending"; itemId: string; reason?: string }
  | { type: "edit"; itemId: string; label: string; value: string | number; reason?: string }
  | { type: "propose"; itemId: string; resolution: string }
  | { type: "addManual"; item: Item }
  | { type: "import"; state: ProjectState };

function updateItem(
  state: ProjectState,
  itemId: string,
  updater: (item: Item) => Item | null,
): ProjectState {
  let addedEntry: Item["history"][number] | undefined;
  let changed = false;
  const items = state.items.map((item) => {
    if (item.id !== itemId) return item;
    const next = updater(item);
    if (!next) return item;
    changed = true;
    addedEntry = next.history.at(-1);
    return next;
  });
  if (!changed) return state;
  return {
    ...state,
    items,
    decisionLog: addedEntry ? [...state.decisionLog, addedEntry] : state.decisionLog,
  };
}

export function reducer(state: ProjectState, action: Action): ProjectState {
  if (action.type === "reset") {
    const resetEntries = state.items
      .map((i) =>
        appendHistory(
          i,
          "request.reset",
          i.value,
          null,
          "User confirmed starting a new request.",
          "user",
        ).history.at(-1),
      )
      .filter((e) => e !== undefined);
    return { ...emptyState(), decisionLog: [...state.decisionLog, ...resetEntries] };
  }
  if (action.type === "load" || action.type === "import") {
    const checked = action.state.items.map((i) => enforceShield(i, action.state.sourceTexts));
    return {
      ...action.state,
      items: checked.filter((r) => !r.blocked).map((r) => r.item),
      decisionLog: [
        ...action.state.decisionLog,
        ...checked.flatMap((r) =>
          r.item.history.slice(
            action.state.items.find((i) => i.id === r.item.id)?.history.length ?? 0,
          ),
        ),
      ],
    };
  }
  if (action.type === "check") {
    if (state.sourceTexts.length) return state; // Source evidence is immutable until an explicit reset.
    const source = {
      version: 1,
      kind: "initial" as const,
      text: action.text,
      createdAt: new Date().toISOString(),
    };
    const items = runFullCheck(action.text, action.projectType);
    return {
      ...state,
      projectType: action.projectType,
      sourceTexts: [source],
      items,
      decisionLog: [...state.decisionLog, ...items.flatMap((i) => i.history)],
    };
  }
  if (action.type === "approve") {
    return updateItem(state, action.itemId, (item) => {
      if (
        item.status === "Missing" &&
        (item.value === "To be confirmed" || !String(item.value).trim())
      ) {
        return null;
      }
      const next: Item = { ...item, approvalState: "approved" };
      return appendHistory(
        next,
        "gate.approve",
        item.approvalState,
        "approved",
        action.reason ?? "Human approved requirement for active scope.",
        "user",
      );
    });
  }
  if (action.type === "reject") {
    return updateItem(state, action.itemId, (item) => {
      const next: Item = {
        ...item,
        status: "Explicitly Rejected",
        approvalState: "rejected",
      };
      return appendHistory(
        next,
        "gate.reject",
        item.status,
        "Explicitly Rejected",
        action.reason ?? "Human rejected requirement; moved to Explicit Exclusions.",
        "user",
      );
    });
  }
  if (action.type === "clarify") {
    return updateItem(state, action.itemId, (item) => {
      const next: Item = { ...item, approvalState: "needs_clarification" };
      return appendHistory(
        next,
        "gate.clarify",
        item.approvalState,
        "needs_clarification",
        action.reason ?? "Marked for client clarification.",
        "user",
      );
    });
  }
  if (action.type === "pending") {
    return updateItem(state, action.itemId, (item) => {
      const next: Item = { ...item, approvalState: "pending" };
      return appendHistory(
        next,
        "gate.pending",
        item.approvalState,
        "pending",
        action.reason ?? "Returned to pending decision.",
        "user",
      );
    });
  }
  if (action.type === "edit") {
    return updateItem(state, action.itemId, (item) => {
      const nextLabel = action.label.trim() || item.label;
      const nextValue = typeof action.value === "string" ? action.value.trim() : action.value;
      if (!String(nextValue).trim()) return null;
      const next: Item = { ...item, label: nextLabel, value: nextValue };
      return appendHistory(
        next,
        "item.edit",
        item.value,
        nextValue,
        action.reason ?? "User edited interpretation.",
        "user",
      );
    });
  }
  if (action.type === "propose") {
    return updateItem(state, action.itemId, (item) => {
      const resolution = action.resolution.trim();
      if (!resolution) return null;
      const next: Item = {
        ...item,
        proposedResolution: resolution,
        value: resolution,
        approvalState: "pending",
      };
      return appendHistory(
        next,
        "ambiguity.propose",
        item.proposedResolution ?? item.value,
        resolution,
        "Selected candidate meaning; awaiting human approval.",
        "user",
      );
    });
  }
  if (action.type === "addManual") {
    const check = shield(action.item, state.sourceTexts);
    if (check.failedLayer !== null && check.failedLayer !== 5) {
      return state;
    }
    const recorded = appendHistory(
      action.item,
      "manual.add",
      null,
      action.item.value,
      "User manually added requirement from exact source selection.",
      "user",
    );
    const entry = recorded.history.at(-1);
    return {
      ...state,
      items: [...state.items, recorded],
      decisionLog: entry ? [...state.decisionLog, entry] : state.decisionLog,
    };
  }
  return state;
}

interface Store {
  state: ProjectState;
  ready: boolean;
  recovery: string | null;
  check: (text: string, type: ProjectType) => void;
  reset: () => void;
  approve: (itemId: string, reason?: string) => void;
  reject: (itemId: string, reason?: string) => void;
  clarify: (itemId: string, reason?: string) => void;
  pending: (itemId: string, reason?: string) => void;
  edit: (itemId: string, label: string, value: string | number, reason?: string) => void;
  propose: (itemId: string, resolution: string) => void;
  addManual: (item: Item) => { ok: boolean; reason?: string };
  importState: (state: ProjectState) => void;
}

const Context = createContext<Store | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, emptyState);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState<string | null>(null);

  useEffect(() => {
    try {
      const loaded = safeLoad(localStorage.getItem(STORAGE_KEY));
      dispatch({ type: "load", state: loaded.state });
      setRecovery(loaded.recovery);
    } catch {
      setRecovery(
        "Local saving is unavailable in this browser. Your request will remain available during this visit.",
      );
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setRecovery(
        "Your request could not be saved on this device. Keep this page open to retain your work.",
      );
    }
  }, [state, ready]);

  const addManual = (item: Item): { ok: boolean; reason?: string } => {
    const check = shield(item, state.sourceTexts);
    if (check.failedLayer !== null && check.failedLayer !== 5) {
      return { ok: false, reason: check.reason };
    }
    dispatch({ type: "addManual", item });
    return { ok: true };
  };

  return (
    <Context.Provider
      value={{
        state,
        ready,
        recovery,
        check: (text, projectType) => dispatch({ type: "check", text, projectType }),
        reset: () => dispatch({ type: "reset" }),
        approve: (itemId, reason) => dispatch({ type: "approve", itemId, reason }),
        reject: (itemId, reason) => dispatch({ type: "reject", itemId, reason }),
        clarify: (itemId, reason) => dispatch({ type: "clarify", itemId, reason }),
        pending: (itemId, reason) => dispatch({ type: "pending", itemId, reason }),
        edit: (itemId, label, value, reason) =>
          dispatch({ type: "edit", itemId, label, value, reason }),
        propose: (itemId, resolution) => dispatch({ type: "propose", itemId, resolution }),
        addManual,
        importState: (nextState) => dispatch({ type: "import", state: nextState }),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useProject() {
  const context = useContext(Context);
  if (!context) throw new Error("ProjectProvider is required");
  return context;
}
