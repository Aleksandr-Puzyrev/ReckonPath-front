import { act, render } from "@testing-library/react-native";
import { State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";

import type { BoardFx } from "../model/use-board-fx";

import BoardEditor from "./board-editor";
import type { EditorGesture } from "./board-editor";

jest.mock("./board-canvas", () => ({ __esModule: true, default: () => null }));
// The real shared value is written on the UI thread, so the JS thread reads it back with a delay (настоящий shared value пишется на UI-потоке, поэтому JS-поток читает его с задержкой).
jest.mock("react-native-reanimated", () => {
  const { useState } = jest.requireActual("react");
  const createLateValue = (initial: unknown) => {
    let value = initial;
    return {
      get: () => value,
      set: (next: unknown) => queueMicrotask(() => (value = next)),
    };
  };
  return {
    ...jest.requireActual("react-native-reanimated/mock"),
    useReducedMotion: () => false,
    useSharedValue: (initial: unknown) => useState(() => createLateValue(initial))[0],
  };
});

const LEVEL = {
  v: 2,
  id: "u-editor",
  rows: 5,
  cols: 5,
  targets: [],
  probeMode: "distance",
} satisfies Parameters<typeof BoardEditor>[0]["level"];
const SIZE = 300;
const FIRST_CELL = { x: 40, y: 40 };
const LAST_CELL = { x: 260, y: 260 };

const renderEditor = async (gesture: EditorGesture) => {
  const onStrokeCell = jest.fn();
  const onStrokeEdge = jest.fn();
  await render(
    <BoardEditor
      level={LEVEL}
      size={SIZE}
      // The mocked canvas is the only reader of fx (fx читает только замоканный канвас).
      fx={{} as BoardFx}
      gesture={gesture}
      taps={[]}
      errors={[]}
      onStrokeStart={jest.fn()}
      onStrokeCell={onStrokeCell}
      onStrokeEdge={onStrokeEdge}
      onStrokeEnd={jest.fn()}
    />,
  );
  return { onStrokeCell, onStrokeEdge };
};

const tap = (point: { x: number; y: number }) =>
  act(async () =>
    fireGestureHandler(getByGestureTestId("board-editor-pan"), [
      { state: State.BEGAN, ...point },
      { state: State.END, ...point },
    ]),
  );

describe("BoardEditor", () => {
  test("starts a new stroke on every tap (REL-79)", async () => {
    const { onStrokeCell } = await renderEditor("cell");

    await tap(FIRST_CELL);
    await tap(LAST_CELL);

    expect(onStrokeCell.mock.calls).toEqual([
      [0, 0],
      [24, 0],
    ]);
  });

  test("reports a second tap on the same cell (REL-79)", async () => {
    const { onStrokeCell } = await renderEditor("cell");

    await tap(FIRST_CELL);
    await tap(FIRST_CELL);

    expect(onStrokeCell.mock.calls).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  test("reports a second tap on the same edge (REL-79)", async () => {
    const { onStrokeEdge } = await renderEditor("edge");
    const edge = { x: SIZE / 5, y: 30 };

    await tap(edge);
    await tap(edge);

    expect(onStrokeEdge.mock.calls).toEqual([
      [[0, 1], 0],
      [[0, 1], 0],
    ]);
  });
});
