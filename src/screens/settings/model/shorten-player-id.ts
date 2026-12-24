const HEAD_LENGTH = 8;
const TAIL_LENGTH = 6;
const ELLIPSIS = "…";

// Android cuts the last glyph of text it shortens itself, so a long ID is shortened here (Android срезает последний знак у текста, который сокращает сам, поэтому длинный ID сокращается здесь).
export const shortenPlayerId = (id: string) =>
  id.length <= HEAD_LENGTH + TAIL_LENGTH + ELLIPSIS.length
    ? id
    : `${id.slice(0, HEAD_LENGTH)}${ELLIPSIS}${id.slice(-TAIL_LENGTH)}`;
