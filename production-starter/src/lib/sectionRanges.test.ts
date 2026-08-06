import { describe, expect, it } from 'vitest';
import {
  SECTION_RANGES,
  sectionAt,
  sectionLocalT,
  sectionMidpoint,
} from '../data/sectionRanges';

describe('sectionRanges', () => {
  it('covers [0,1] without gaps', () => {
    expect(SECTION_RANGES[0].start).toBe(0);
    expect(SECTION_RANGES.at(-1)!.end).toBe(1);
    for (let i = 0; i < SECTION_RANGES.length - 1; i++) {
      expect(SECTION_RANGES[i].end).toBe(SECTION_RANGES[i + 1].start);
    }
  });

  it('maps R-TL-04 windows', () => {
    expect(sectionAt(0)).toBe('hero');
    expect(sectionAt(0.119)).toBe('hero');
    expect(sectionAt(0.12)).toBe('models');
    expect(sectionAt(0.3)).toBe('engines');
    expect(sectionAt(0.47)).toBe('facelift');
    expect(sectionAt(0.61)).toBe('performance');
    expect(sectionAt(0.75)).toBe('colors');
    expect(sectionAt(0.93)).toBe('legacy');
    expect(sectionAt(1)).toBe('legacy');
  });

  it('computes local t and midpoints', () => {
    expect(sectionLocalT(0.06, 'hero')).toBeCloseTo(0.5, 5);
    expect(sectionMidpoint('hero')).toBeCloseTo(0.06, 5);
    expect(sectionMidpoint('colors')).toBeCloseTo(0.84, 5);
  });
});
