type Theme = "light" | "dark";

export function themeChoice(current: string | undefined, clicked: Theme): Theme {
  if (clicked !== current) return clicked;
  return clicked === "light" ? "dark" : "light";
}
