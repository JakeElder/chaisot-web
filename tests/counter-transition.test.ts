import { describe, expect, test } from "bun:test";

import {
  COUNTER_REEL_DIGITS,
  COUNTER_REEL_ROW_HEIGHT,
  COUNTER_REEL_ROWS,
  formatCounter,
  forwardReelTarget,
  initialReelPosition,
  isSpawningCounterElement,
  rebaseReelPosition,
  reelTransform,
} from "../src/components/ui/HitCounter/HitCounter";

const chars = (value: number) => Array.from(formatCounter(value));

describe("formatCounter", () => {
  test("groups digits with commas", () => {
    expect(formatCounter(0)).toBe("0");
    expect(formatCounter(999)).toBe("999");
    expect(formatCounter(1000)).toBe("1,000");
    expect(formatCounter(1245132)).toBe("1,245,132");
  });
});

describe("counter reel strip", () => {
  test("repeats three full 9-0 padlock-wheel cycles", () => {
    expect(COUNTER_REEL_DIGITS).toBe("9876543210".repeat(3));
    expect(COUNTER_REEL_ROWS).toBe(30);
  });

  test("rests in the middle cycle on the digit it shows", () => {
    for (let digit = 0; digit <= 9; digit++) {
      const position = initialReelPosition(digit);
      expect(COUNTER_REEL_DIGITS[position]).toBe(String(digit));
      expect(position).toBeGreaterThanOrEqual(10);
      expect(position).toBeLessThan(20);
    }
  });
});

describe("forwardReelTarget", () => {
  test("ordinary increments move exactly one row down the wheel", () => {
    for (let digit = 0; digit < 9; digit++) {
      const position = initialReelPosition(digit);
      expect(forwardReelTarget(position, digit + 1)).toBe(position - 1);
    }
  });

  test("9 -> 0 is exactly one adjacent row, never a cycle sweep", () => {
    const position = initialReelPosition(9);
    expect(forwardReelTarget(position, 0)).toBe(position - 1);
  });

  test("a digit jump moves exactly its numeric delta in rows", () => {
    for (let digit = 0; digit <= 9; digit++) {
      const position = initialReelPosition(digit);
      for (let next = 0; next <= 9; next++) {
        const delta = (next - digit + 10) % 10;
        if (delta > 0) {
          expect(forwardReelTarget(position, next)).toBe(position - delta);
        }
      }
    }
  });

  test("an unchanged digit would lap a full cycle; callers skip it", () => {
    for (let digit = 0; digit <= 9; digit++) {
      const position = initialReelPosition(digit);
      expect(forwardReelTarget(position, digit)).toBe(position - 10);
    }
  });
});

describe("rebaseReelPosition", () => {
  test("shifts the bottom cycle up by one whole cycle", () => {
    for (let position = 0; position < 10; position++) {
      expect(rebaseReelPosition(position)).toBe(position + 10);
    }
  });

  test("leaves positions in the other cycles unchanged", () => {
    for (let position = 10; position < 30; position++) {
      expect(rebaseReelPosition(position)).toBe(position);
    }
  });
});

describe("reelTransform", () => {
  test("offsets whole rows by the row height", () => {
    expect(reelTransform(initialReelPosition(3))).toBe(
      `translateY(${-16 * COUNTER_REEL_ROW_HEIGHT}px)`,
    );
  });
});

describe("isSpawningCounterElement", () => {
  test("does not spawn existing slots for ordinary digit changes", () => {
    const before = chars(1245132);
    const after = chars(1245133);
    after.forEach((character, index) => {
      expect(isSpawningCounterElement(before, index, character)).toBe(false);
    });
  });

  test("999 -> 1,000 spawns the comma and new-length slots", () => {
    const before = chars(999);
    const after = chars(1000);
    const spawns = after.map((character, index) =>
      isSpawningCounterElement(before, index, character),
    );
    expect(spawns).toEqual([false, true, false, true, true]);
  });

  test("999,999 -> 1,000,000 spawns type-switched and new-length slots", () => {
    const before = chars(999999);
    const after = chars(1000000);
    const spawns = after.map((character, index) =>
      isSpawningCounterElement(before, index, character),
    );
    expect(spawns).toEqual([
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      true,
    ]);
  });
});
