import { useCallback, useEffect, useRef, useState } from "react";

import { type IndicatorSnapshot, indicatorSnapshot } from "@/services/storage";

import { indicatorsService } from "../services/indicators-service";
import { type FetchProblem, problemOf } from "./fetch-problem";

/**
 * The home numbers (MH-02, MH-06, MH-07, design D3). The stored snapshot is
 * shown first; the three reads run together and replace it only when all of
 * them succeed. A failure keeps the last numbers and says why.
 */

type Phase = "loading" | "refreshing" | "idle";

type State = {
  numbers: IndicatorSnapshot | null;
  phase: Phase;
  problem: FetchProblem | null;
};

export function useWeeklyIndicators() {
  const [state, setState] = useState<State>({
    numbers: null,
    phase: "loading",
    problem: null,
  });
  const mounted = useRef(true);

  const fetchNumbers = useCallback(async () => {
    try {
      const numbers = {
        ...(await indicatorsService.fetchWeeklyIndicators()),
        fetchedAt: new Date().toISOString(),
      };
      // A view closed by Sair must not store numbers after the session ended.
      if (!mounted.current) return;
      await indicatorSnapshot.set(numbers);
      setState({ numbers, phase: "idle", problem: null });
    } catch (error) {
      setState((current) => ({
        ...current,
        phase: "idle",
        problem: problemOf(error),
      }));
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    void indicatorSnapshot.get().then((numbers) => {
      if (numbers) setState((current) => ({ ...current, numbers }));
      return fetchNumbers();
    });
    return () => {
      mounted.current = false;
    };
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
