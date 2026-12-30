import { describe, expect, it } from 'vitest';
import { getPageNumbers, getVisibleRange } from './utils';

describe('getPageNumbers', () => {
  it('lists every page when there are seven or fewer', () => {
    expect(getPageNumbers(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('adds ellipsis for large page counts', () => {
    expect(getPageNumbers(1, 17)).toEqual([1, 2, 'ellipsis', 17]);
    expect(getPageNumbers(9, 17)).toEqual([1, 'ellipsis', 8, 9, 10, 'ellipsis', 17]);
    expect(getPageNumbers(17, 17)).toEqual([1, 'ellipsis', 16, 17]);
  });
});

describe('getVisibleRange', () => {
  it('computes the inclusive record range', () => {
    expect(getVisibleRange(1, 15, 248)).toEqual({ from: 1, to: 15 });
    expect(getVisibleRange(2, 50, 248)).toEqual({ from: 51, to: 100 });
    expect(getVisibleRange(5, 50, 248)).toEqual({ from: 201, to: 248 });
  });

  it('returns zeros when there are no records', () => {
    expect(getVisibleRange(1, 15, 0)).toEqual({ from: 0, to: 0 });
  });
});
