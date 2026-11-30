import { createSeedState, type PmsDataState } from "../store/seed";
import type { PmsRepository } from "./types";

export const STORAGE_KEY = "paramount_pms_v1";

export const localStorageRepo: PmsRepository = {
  load(): PmsDataState | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.state && parsed.state.properties) {
        return parsed.state as PmsDataState;
      }
      return null;
    } catch {
      return null;
    }
  },
  save(state: PmsDataState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ state, version: 1 })
      );
    } catch {
      // Ignore storage quota errors in demo mode
    }
  },
  reset(): PmsDataState {
    const fresh = createSeedState();
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    return fresh;
  },
};
