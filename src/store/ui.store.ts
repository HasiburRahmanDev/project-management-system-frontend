"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Client-only UI preferences. Persisted to localStorage, hydrated after mount
// (skipHydration) so server and first client render always match.

type TaskView = "board" | "list";

interface UIState {
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  taskView: TaskView;
  setTaskView: (view: TaskView) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      mobileNavOpen: false,
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      taskView: "board",
      setTaskView: (taskView) => set({ taskView }),
    }),
    {
      name: "pm-ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ taskView: s.taskView }),
      skipHydration: true,
    },
  ),
);
