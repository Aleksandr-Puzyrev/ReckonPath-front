import { lottieTypeFirst } from "./lottie-type-first";

// A shape as the server sends it: keys sorted, so the type comes last (фигура в том виде, как её шлёт сервер: ключи отсортированы, и тип оказывается последним).
const SORTED_ELLIPSE = { d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [186, 186] }, ty: "el" };

describe("lottieTypeFirst", () => {
  test("puts the shape type first, as the Android Lottie parser reads it", () => {
    const source = { layers: [{ shapes: [{ it: [SORTED_ELLIPSE], ty: "gr" }], ty: 4 }] };

    const fixed = lottieTypeFirst(source);
    const group = fixed.layers[0]?.shapes[0];

    expect(Object.keys(fixed.layers[0] ?? {})[0]).toBe("ty");
    expect(Object.keys(group ?? {})[0]).toBe("ty");
    expect(Object.keys(group?.it[0] ?? {})).toEqual(["ty", "d", "p", "s"]);
  });

  test("keeps every value", () => {
    expect(lottieTypeFirst({ layers: [SORTED_ELLIPSE] })).toEqual({ layers: [SORTED_ELLIPSE] });
  });
});
