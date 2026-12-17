import { createContext, useContext } from "react";
import type { Task } from "./types";

export interface NewEventDefaults {
  date?: string; // YYYY-MM-DD
}

export interface UiCtx {
  openTask: (id: string) => void;
  openNewTask: (defaults?: Partial<Task>) => void;
  openNewEvent: (defaults?: NewEventDefaults) => void;
  openEvent: (id: string) => void;
}

export const UiContext = createContext<UiCtx | null>(null);

export function useUi(): UiCtx {
  const c = useContext(UiContext);
  if (!c) throw new Error("useUi fora do Layout");
  return c;
}
