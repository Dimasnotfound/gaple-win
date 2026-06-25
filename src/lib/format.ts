export function pct(n: number): string {
  return Math.round(n * 100) + "%";
}

export function tileLabel(a: number, b: number): string {
  return `${a}|${b}`;
}
