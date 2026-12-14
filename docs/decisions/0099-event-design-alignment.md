# 0099. Competitive events design alignment

Date: 2026-12-12. Answered by: developer.

| # | Decision | Source |
| --- | --- | --- |
| 1 | Adapt the event list, event details and map screen to the competitive event flow. Use the existing points, standings and prizes by place. | Design 27.1–27.3 and 31.2, decision 0067 |
| 2 | Present progress when the API supplies a personal total and a goal. In the map header use the event title and the map number when it is known. Record the missing server fields in the existing design handoff. | Developer confirmation, Part 4 §11.1 |

## Consequences

The client uses the public list's progress. The server requirements for other entry points, cover images and map names are tracked in the design handoff.
