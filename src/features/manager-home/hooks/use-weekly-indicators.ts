import { useCallback, useEffect, useState } from "react";

import { useSession } from "@/providers";
import { type IndicatorSnapshot, indicatorSnapshot } from "@/services/storage";

import { indicatorsService } from "../services/indicators-service";
import { type FetchPhase, type FetchProblem, problemOf } from "./fetch-state";

/**
 * The home numbers (MH-02, MH-06, MH-07, design D3). The stored snapshot is
 * shown first; the three reads run together and replace it only when all of
 * them succeed. A failure keeps the last numbers and says why.
 */

type State = {
  numbers: IndicatorSnapshot | null;
  phase: FetchPhase;
  problem: FetchProblem | null;
};

export function useWeeklyIndicators() {
  const [state, setState] = useState<State>({
    numbers: null,
    phase: "loading",
    problem: null,
  });
  const { sessionGeneration } = useSession();

  const fetchNumbers = useCallback(async () => {
    const startedIn = sessionGeneration();
    try {
      const numbers = {
        ...(await indicatorsService.fetchWeeklyIndicators()),
        fetchedAt: new Date().toISOString(),
      };
      // Numbers that arrive after the session began to end are never stored.
      if (sessionGeneration() !== startedIn) return;
      setState({ numbers, phase: "idle", problem: null });
      // The three reads decide success (MH-07); a device that cannot store
      // the numbers only loses the offline copy.
      await indicatorSnapshot.set(numbers).catch(() => undefined);
    } catch (error) {
      setState((current) => ({
        ...current,
        phase: "idle",
        problem: problemOf(error),
      }));
    }
  }, [sessionGeneration]);

  useEffect(() => {
    void indicatorSnapshot.get().then((numbers) => {
      if (numbers) setState((current) => ({ ...current, numbers }));
      return fetchNumbers();
    });
  }, [fetchNumbers]);

  const refresh = useCallback(() => {
    setState((current) => ({
      ...current,
      phase: current.numbers ? "refreshing" : "loading",
    }));
    return fetchNumbers();
  }, [fetchNumbers]);

  return { ...state, refresh };
}
