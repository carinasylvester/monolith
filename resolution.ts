// Supersample ordinary screens and retain native Retina density within a shared pixel budget.
export function density(width: number, height: number) {
  return Math.min(
    3,
    Math.max(2, window.devicePixelRatio || 1),
    Math.sqrt(8500000 / Math.max(1, width * height)),
  );
}
