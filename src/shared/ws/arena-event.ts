import { z } from "zod";

import { arenaEmoteValues } from "@shared/api";
import type { components } from "@shared/api";
import { toCamelKeys } from "@shared/lib";

export type ArenaEvent = components["schemas"]["ArenaEvent"];
export type ArenaEmote = components["schemas"]["ArenaEmote"];
export const ARENA_EMOTES = arenaEmoteValues;

export type ArenaCommand =
  { t: "match.emote"; d: { emote: ArenaEmote } } | { t: "match.mute"; d: { muted: boolean } };

const matchSchema = z.looseObject({
  id: z.string(),
  seq: z.number().int(),
  status: z.enum(["prepare", "play", "done"]),
  serverTime: z.string(),
  deadline: z.string(),
});

const eventSchema = z.object({
  type: z.enum(["hello", "match", "queue", "presence", "challenge"]),
  time: z.string(),
  match: matchSchema.optional(),
  queue: z.looseObject({}).optional(),
  presence: z.object({ matchId: z.string(), online: z.boolean() }).optional(),
  challenge: z
    .object({
      id: z.string(),
      status: z.enum(["pending", "accepted", "declined", "cancelled", "expired"]),
      matchId: z.string().optional(),
    })
    .optional(),
});

const communicationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("match.emote"),
    time: z.iso.datetime({ offset: true }),
    d: z.object({
      matchId: z.string().min(1),
      player: z.literal("opponent"),
      emote: z.enum(ARENA_EMOTES),
    }),
  }),
  z.object({
    type: z.literal("match.mute"),
    time: z.iso.datetime({ offset: true }),
    d: z.object({ matchId: z.string().min(1), muted: z.boolean() }),
  }),
]);
const arenaEventSchema = z.union([eventSchema, communicationSchema]);

const parseJson = (data: string): unknown => {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

// The envelope and the match keys the client orders by are checked; the rest of the view follows the contract (проверяются конверт и ключи матча, по которым клиент упорядочивает события; остальное — по контракту).
export const parseArenaEvent = (data: string): ArenaEvent | null => {
  const parsed = arenaEventSchema.safeParse(toCamelKeys(parseJson(data)));
  // TODO: report invalid WebSocket messages to Sentry once it is set up
  return parsed.success ? (parsed.data as ArenaEvent) : null;
};
