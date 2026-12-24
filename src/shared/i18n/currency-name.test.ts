import en from "./locales/en.json";

const textsOf = (node: unknown): string[] => {
  if (typeof node === "string") return [node];
  if (node === null || typeof node !== "object") return [];
  return Object.values(node).flatMap(textsOf);
};

describe("English currency name", () => {
  test("calls the premium currency emeralds everywhere (Part 5 currency.emeralds, REL-11)", () => {
    const withGems = textsOf(en).filter((text) =>
      /\bgems?\b/i.test(text.replace(/\{\{\s*gems\s*\}\}/g, "")),
    );

    expect(withGems).toEqual([]);
  });
});
