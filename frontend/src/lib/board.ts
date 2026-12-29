/** Columns and rows of a ring, by how many squares sit between its four corners. */
const RINGS: Record<number, [number, number]> = {
  6: [4, 3],
  8: [5, 3],
  10: [5, 4],
  12: [6, 4],
  14: [6, 5],
};
const SIZES = Object.keys(RINGS).map(Number);

/** The most squares, up to `count`, that make a full ring. */
export const ringCapacity = (count: number) => [...SIZES].reverse().find((size) => size <= count) ?? SIZES[0];

/** The fewest squares that make a full ring with room for `count`. */
export const ringFor = (count: number) => SIZES.find((size) => size >= count) ?? SIZES[SIZES.length - 1];

export const ringSize = (count: number) => RINGS[ringCapacity(count)];

/** Grid row and column of a square, clockwise from the top left. */
export function ringPosition(index: number, cols: number, rows: number): [number, number] {
  if (index < cols) return [1, index + 1];
  if (index < cols + rows - 1) return [index - cols + 2, cols];
  if (index < 2 * cols + rows - 2) return [rows, 2 * cols + rows - 2 - index];
  return [2 * (cols + rows) - 3 - index, 1];
}
