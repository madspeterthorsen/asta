import type { AppState } from "../domain/models";
// This service never grants a production entitlement. Replace with verified store access later.
export const membershipService = {
  enterDemo: (): AppState["membership"] => ({ kind: "development_demo" }),
  canPreview: (m: AppState["membership"]) => m.kind === "development_demo",
};
