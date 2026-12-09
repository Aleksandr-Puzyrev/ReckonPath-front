const HEX_COLOR = /^#[\da-f]{6}$/i;

// The event's own colour from the server, when it is a valid #RRGGBB (собственный цвет события с сервера, если это корректный #RRGGBB).
export const accentOf = (accent: string | undefined) =>
  accent !== undefined && HEX_COLOR.test(accent) ? accent : null;
