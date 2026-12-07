import { cellCount, enterCost, passableNeighbors, UNREACHABLE } from "../grid/grid";
import type { Board, Idx } from "../model/types";

export const dijkstra = (board: Board, source: Idx): Int16Array => {
  const size = cellCount(board);
  const dist = new Int16Array(size).fill(UNREACHABLE);
  if (board.kinds[source] === "rock") return dist;

  const visited = new Uint8Array(size);
  dist[source] = 0;

  for (let step = 0; step < size; step += 1) {
    let current = -1;
    let best = UNREACHABLE;
    for (let idx = 0; idx < size; idx += 1) {
      const value = dist[idx] ?? UNREACHABLE;
      if (visited[idx] === 0 && value < best) {
        best = value;
        current = idx;
      }
    }
    if (current === -1) break;
    visited[current] = 1;

    passableNeighbors(board, current).forEach(({ idx }) => {
      const candidate = best + enterCost(board, idx);
      if (candidate < (dist[idx] ?? UNREACHABLE)) dist[idx] = candidate;
    });
  }

  return dist;
};

// Dial's variant of Dijkstra: entry costs are small, so cells wait in a few distance buckets instead of a full scan per step; neighbours and costs are built once (вариант Дейкстры Дайала: цены входа малы, поэтому клетки ждут в нескольких корзинах по расстоянию вместо полного перебора на каждом шаге; соседи и цены строятся один раз).
export const allPairs = (board: Board): Int16Array => {
  const size = cellCount(board);
  const table = new Int16Array(size * size).fill(UNREACHABLE);
  const neighbors = board.kinds.map((_, idx) =>
    passableNeighbors(board, idx).map(({ idx: next }) => next),
  );
  const costs = board.kinds.map((_, idx) => enterCost(board, idx));
  const bucketCount = Math.max(1, ...costs.filter((cost) => cost !== UNREACHABLE)) + 1;
  const capacity = neighbors.reduce((sum, list) => sum + list.length, 1);
  const queue = new Int32Array(bucketCount * capacity);
  const lengths = new Int32Array(bucketCount);
  const visited = new Uint8Array(size);

  const push = (cell: Idx, distance: number) => {
    const slot = distance % bucketCount;
    const length = lengths[slot] ?? 0;
    queue[slot * capacity + length] = cell;
    lengths[slot] = length + 1;
  };

  for (let source = 0; source < size; source += 1) {
    if (board.kinds[source] === "rock") continue;
    const offset = source * size;
    visited.fill(0);
    lengths.fill(0);
    table[offset + source] = 0;
    push(source, 0);
    let waiting = 1;

    for (let distance = 0; waiting > 0; distance += 1) {
      const slot = distance % bucketCount;
      while ((lengths[slot] ?? 0) > 0) {
        const length = (lengths[slot] ?? 0) - 1;
        lengths[slot] = length;
        waiting -= 1;
        const current = queue[slot * capacity + length] ?? 0;
        if (visited[current] === 1) continue;
        visited[current] = 1;

        for (const next of neighbors[current] ?? []) {
          const candidate = distance + (costs[next] ?? UNREACHABLE);
          if (candidate >= (table[offset + next] ?? UNREACHABLE)) continue;
          table[offset + next] = candidate;
          push(next, candidate);
          waiting += 1;
        }
      }
    }
  }

  return table;
};

export const distanceBetween = (dist: Int16Array, size: number, from: Idx, to: Idx) =>
  dist[from * size + to] ?? UNREACHABLE;
