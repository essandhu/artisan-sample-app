import { expect, it } from "vitest";
import { formatDay, toDay } from "../src/dates.ts";

it("uses the reader's own day, even just before midnight", () => {
  expect(toDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  expect(toDay(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
});

it("shows the same day it was given", () => {
  expect(formatDay("2026-01-05")).toBe("Jan 5, 2026");
});
