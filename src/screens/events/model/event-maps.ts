import type { components } from "@shared/api";

type EventMaps = Pick<components["schemas"]["CompetitiveEvent"], "maps" | "mapDetails">;

export const eventMapsOf = (event: EventMaps) =>
  event.mapDetails ??
  event.maps?.map((id, index) => ({ id, position: index + 1, title: undefined })) ??
  [];
