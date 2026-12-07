import { HOME_COPY } from "../copy";
import { EmptyPanel } from "./empty-panel";

/** Avisos: alerts arrive with US-017. */
export function AlertsScreen() {
  return (
    <EmptyPanel title={HOME_COPY.alerts.title} text={HOME_COPY.alerts.empty} />
  );
}
