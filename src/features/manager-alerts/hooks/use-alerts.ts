import { useCallback, useRef, useState } from "react";

import { useSession } from "@/providers";
import { HttpError } from "@/services/http";
import { sessionToken } from "@/services/storage";

import {
  type AlertSnapshot,
  fetchAlerts,
  handleContract,
  readAlerts,
  saveAlerts,
} from "../services/alerts-service";

type Problem = "offline" | "error";
const problemOf = (error: unknown): Problem =>
  error instanceof HttpError && error.status === 0 ? "offline" : "error";

export function useAlerts() {
  const { user, sessionGeneration } = useSession();
  const owner = user?.id;
  const [snapshot, setSnapshot] = useState<AlertSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [handleError, setHandleError] = useState(false);
  const [handling, setHandling] = useState<number | null>(null);
  const busy = useRef(false);
  const started = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current || owner === undefined) return;
    busy.current = true;
    const generation = sessionGeneration();
    const isCurrent = () => sessionGeneration() === generation;
    setLoading(true);
    setHandleError(false);
    try {
      const token = await sessionToken.get();
      if (!started.current) {
        const cached = await readAlerts(owner).catch(() => null);
        if (cached && isCurrent()) setSnapshot(cached);
        started.current = true;
      }
      if (!isCurrent()) return;
      const next = await fetchAlerts();
      if (!isCurrent()) return;
      setSnapshot(next);
      setProblem(null);
      if (token) void saveAlerts(next, owner, token).catch(() => undefined);
    } catch (error) {
      if (!isCurrent()) return;
      if (error instanceof HttpError && error.status === 403) setSnapshot(null);
      setProblem(problemOf(error));
    } finally {
      busy.current = false;
      if (isCurrent()) setLoading(false);
    }
  }, [owner, sessionGeneration]);

  const handle = async (contractId: number) => {
    if (
      busy.current ||
      problem === "offline" ||
      !snapshot ||
      owner === undefined
    )
      return;
    busy.current = true;
    const generation = sessionGeneration();
    const isCurrent = () => sessionGeneration() === generation;
    setHandling(contractId);
    setHandleError(false);
    try {
      const token = await sessionToken.get();
      if (!isCurrent()) return;
      await handleContract(contractId);
      if (!isCurrent()) return;
      const next = {
        ...snapshot,
        contracts: snapshot.contracts.filter(
          (item) => item.contractId !== contractId,
        ),
      };
      setSnapshot(next);
      if (token) void saveAlerts(next, owner, token).catch(() => undefined);
    } catch (error) {
      if (!isCurrent()) return;
      setHandleError(true);
      if (problemOf(error) === "offline") setProblem("offline");
    } finally {
      busy.current = false;
      if (isCurrent()) setHandling(null);
    }
  };

  return { snapshot, loading, problem, handleError, handling, refresh, handle };
}
