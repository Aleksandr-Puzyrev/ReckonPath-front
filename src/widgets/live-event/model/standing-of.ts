import type { TFunction } from "i18next";

import type { components } from "@shared/api";

type EventSummary = components["schemas"]["EventSummary"];

// A joined player sees the place once there is a result, or that they take part (вступивший игрок видит место, когда есть результат, или что он участвует).
export const standingOf = (t: TFunction, { joined, rank }: EventSummary) => {
  if (rank !== undefined) return t("competition.place", { value: rank });
  return joined === true ? t("competition.joined") : null;
};
