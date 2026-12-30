/** Builds the visible page buttons with ellipsis for large page counts. */
export function getPageNumbers(current: number, lastPage: number): (number | 'ellipsis')[] {
  if (lastPage <= 0) {
    return [1];
  }
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const wanted = new Set<number>([1, lastPage, current, current - 1, current + 1]);
  const sorted = [...wanted].filter((page) => page >= 1 && page <= lastPage).sort((a, b) => a - b);
  const result: (number | 'ellipsis')[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) {
      result.push('ellipsis');
    }
    result.push(page);
    previous = page;
  }
  return result;
}

/** Visible record range for the pagination summary (1-based, inclusive). */
export function getVisibleRange(
  page: number,
  perPage: number,
  total: number,
): { from: number; to: number } {
  if (total <= 0) {
    return { from: 0, to: 0 };
  }
  const from = Math.min((page - 1) * perPage + 1, total);
  const to = Math.min(page * perPage, total);
  return { from, to };
}
