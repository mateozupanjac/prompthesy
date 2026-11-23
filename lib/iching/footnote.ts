// Each hexagram's footnote describes it cast without changing lines, except
// Kun's, which covers all six lines changing (用六).
const ALL_CHANGING = new Set([2]);

/** Whether a hexagram's footnote applies to a reading with this many moving lines. */
export function footnoteApplies(hexagramId: number, movingCount: number) {
  return ALL_CHANGING.has(hexagramId) ? movingCount === 6 : movingCount === 0;
}
