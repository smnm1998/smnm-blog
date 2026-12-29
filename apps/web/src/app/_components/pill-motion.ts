export function pillMotion(from: number, to: number) {
  if (from === -1 || to === -1) return "fade";
  return to > from ? "right" : "left";
}
