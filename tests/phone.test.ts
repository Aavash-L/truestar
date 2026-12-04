import { describe, expect, it } from "vitest";
import { formatPhone } from "@/lib/phoneFormat";
import { nameField, normalizeUsPhone, phoneField, phoneFieldNormalized } from "@/lib/validation";

describe("formatPhone (as you type)", () => {
  it("keeps every digit of a +1 number instead of truncating", () => {
    expect(formatPhone("+1 908 402 0192")).toBe("+1 (908) 402-0192");
    expect(formatPhone("19084020192")).toBe("+1 (908) 402-0192");
    expect(formatPhone("1-908-402-0192")).toBe("+1 (908) 402-0192");
  });
  it("formats a plain 10-digit number", () => {
    expect(formatPhone("9084020192")).toBe("(908) 402-0192");
    expect(formatPhone("908.402.0192")).toBe("(908) 402-0192");
  });
  it("formats partial input progressively", () => {
    expect(formatPhone("")).toBe("");
    expect(formatPhone("1")).toBe("+1");
    expect(formatPhone("90")).toBe("(90");
    expect(formatPhone("9084")).toBe("(908) 4");
    expect(formatPhone("+1 9")).toBe("+1 (9");
  });
  it("never discards extra digits; they stay visible", () => {
    expect(formatPhone("908402019255")).toBe("(908) 402-0192 55");
    expect(formatPhone("+1 908 402 0192 7")).toBe("+1 (908) 402-0192 7");
  });
  it("omits the country code only where a fixed +1 label is shown", () => {
    expect(formatPhone("+1 908 402 0192", { showCountryCode: false })).toBe("(908) 402-0192");
  });
  it("round-trips: formatted output is accepted by validation", () => {
    for (const raw of ["+1 908 402 0192", "9084020192", "(908) 402-0192"]) {
      expect(phoneField.safeParse(formatPhone(raw)).success).toBe(true);
    }
  });
});

describe("normalizeUsPhone / server phone rule", () => {
  it("removes one leading US country code", () => {
    expect(normalizeUsPhone("+1 908 402 0192")).toBe("9084020192");
    expect(normalizeUsPhone("+1 (908) 402-0192")).toBe("9084020192");
    expect(normalizeUsPhone("(908) 402-0192")).toBe("9084020192");
  });
  it("rejects instead of silently dropping significant digits", () => {
    expect(normalizeUsPhone("908 402 0192 5")).toBeNull(); // 11 digits, not a country code
    expect(normalizeUsPhone("+1 908 402 0192 5")).toBeNull(); // 12 digits
    expect(normalizeUsPhone("+44 20 7946 0958")).toBeNull();
    expect(normalizeUsPhone("908 402 019")).toBeNull();
    expect(normalizeUsPhone("(190) 840-2019")).toBeNull(); // the old truncation bug's output is invalid
  });
  it("rejects letters and impossible area/exchange codes", () => {
    expect(normalizeUsPhone("908-CALL-NOW")).toBeNull();
    expect(normalizeUsPhone("(108) 402-0192")).toBeNull();
    expect(normalizeUsPhone("(908) 102-0192")).toBeNull();
  });
  it("stores one canonical format on the server", () => {
    expect(phoneFieldNormalized.parse("+1 908 402 0192")).toBe("(908) 402-0192");
    expect(phoneFieldNormalized.parse("908.402.0192")).toBe("(908) 402-0192");
  });
});

describe("name rule", () => {
  it.each(["O’Connor", "O'Connor", "D‘Amico", "Mary-Jane Smith", "J. R. Ortiz", "José Núñez", "Zoë Brontë"])("accepts %s", (n) => {
    expect(nameField.safeParse(n).success).toBe(true);
  });
  it.each(["A", "<script>", "Bob123", "name@example.com"])("rejects %s with a useful message", (n) => {
    const r = nameField.safeParse(n);
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).not.toMatch(/^Invalid/);
  });
});
