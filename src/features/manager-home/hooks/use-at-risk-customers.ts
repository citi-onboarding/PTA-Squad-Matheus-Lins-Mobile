import { useCallback, useEffect, useState } from "react";

import {
  type AtRiskCustomer,
  indicatorsService,
} from "../services/indicators-service";
import { type FetchProblem, problemOf } from "./fetch-problem";

/**
 * The at-risk list of Risco (MH-05, MH-06, design D3). Nothing of it is kept
 * on the device: a failed fetch lists nobody and says why.
 */

type Phase = "loading" | "refreshing" | "idle";

type State = {
  customers: AtRiskCustomer[] | null;
  phase: Phase;
  problem: FetchProblem | null;
};

export function useAtRiskCustomers() {
  const [state, setState] = useState<State>({
    customers: null,
    phase: "loading",
    problem: null,
  });

  // State changes only in the callbacks of the request, never synchronously
  // in the mount effect.
  const fetchList = useCallback(
    () =>
      indicatorsService.fetchAtRiskCustomers().then(
        (customers) => setState({ customers, phase: "idle", problem: null }),
        (error: unknown) =>
          setState({
            customers: null,
            phase: "idle",
            problem: problemOf(error),
          }),
      ),
    [],
  );

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const refresh = useCallback(() => {
    setState((current) => ({
      ...current,
      phase: current.customers ? "refreshing" : "loading",
    }));
    return fetchList();
  }, [fetchList]);

  return { ...state, refresh };
}
