import type { PmsDataState } from "../store/seed";

export interface PmsRepository {
  load(): PmsDataState | null;
  save(state: PmsDataState): void;
  reset(): PmsDataState;
}
