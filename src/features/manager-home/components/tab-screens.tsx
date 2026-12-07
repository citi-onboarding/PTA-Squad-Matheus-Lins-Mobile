import { HOME_COPY } from "../copy";
import { EmptyPanel } from "./empty-panel";

/** Risco: at-risk customers arrive in Sprint 3. */
export function RiskScreen() {
  return (
    <EmptyPanel title={HOME_COPY.risk.title} text={HOME_COPY.risk.empty} />
  );
}

/** Avisos: alerts arrive with US-017. */
export function AlertsScreen() {
  return (
    <EmptyPanel title={HOME_COPY.alerts.title} text={HOME_COPY.alerts.empty} />
  );
}
