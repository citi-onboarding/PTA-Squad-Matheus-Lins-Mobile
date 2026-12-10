import {
  formatBRL,
  formatDateTime,
  formatSignedBRL,
  formatSignedPercent,
  formatTime,
} from "..";

/**
 * ERP amounts are integer cents shown in Brazilian reais (RN-13); the home
 * comparison and the fetch time follow manager-home MH-02, MH-06, and MH-07.
 * The minus sign is U+2212, as the specification writes it.
 */

describe("formatBRL (RN-13)", () => {
  it.each([
    [0, "R$ 0,00"],
    [5, "R$ 0,05"],
    [99, "R$ 0,99"],
    [100, "R$ 1,00"],
    [123456, "R$ 1.234,56"],
    [1234567, "R$ 12.345,67"],
    [123456789012, "R$ 1.234.567.890,12"],
    [-50000, "−R$ 500,00"],
  ])("formats %i cents as %s", (cents, expected) => {
    expect(formatBRL(cents)).toBe(expected);
  });
});

describe("formatSignedBRL (MH-02)", () => {
  it.each([
    [123456, "+R$ 1.234,56"],
    [-50000, "−R$ 500,00"],
    [0, "R$ 0,00"],
  ])("formats a variation of %i cents as %s", (cents, expected) => {
    expect(formatSignedBRL(cents)).toBe(expected);
  });
});

describe("formatSignedPercent (MH-02)", () => {
  it.each([
    [11.1, "+11,1%"],
    [-4.2, "−4,2%"],
    [3, "+3,0%"],
    [0, "0,0%"],
    [125.05, "+125,1%"],
  ])("formats %d percent as %s", (value, expected) => {
    expect(formatSignedPercent(value)).toBe(expected);
  });
});

describe("fetch time (MH-06, MH-07)", () => {
  const morning = new Date(2026, 11, 7, 9, 5);

  it("formats the local time as HH:mm", () => {
    expect(formatTime(morning)).toBe("09:05");
    expect(formatTime(new Date(2026, 11, 7, 14, 32))).toBe("14:32");
  });

  it("formats the local date and time as dd/MM/yyyy HH:mm", () => {
    expect(formatDateTime(morning)).toBe("07/12/2026 09:05");
  });

  it("accepts an ISO timestamp", () => {
    expect(formatDateTime(morning.toISOString())).toBe("07/12/2026 09:05");
  });
});
