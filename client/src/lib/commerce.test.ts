import { describe, expect, it } from "vitest";
import { createOrderId, formatCardNumber, formatExpiry, validatePayment } from "./commerce";

describe("commerce utilities", () => {
  it("formats card fields without retaining non-numeric separators", () => {
    expect(formatCardNumber("1234-5678 9012.3456")).toBe("1234 5678 9012 3456");
    expect(formatExpiry("1229")).toBe("12/29");
  });

  it("reports all missing or malformed payment fields", () => {
    expect(validatePayment({ cardholder: "", cardNumber: "12", expiry: "13/99", cvc: "2" })).toEqual({
      cardNumber: "Enter a valid 16-digit card number.",
      cardholder: "Add the cardholder name.",
      expiry: "Use MM/YY.",
      cvc: "Use the 3 or 4 digits on your card.",
    });
  });

  it("creates a recognizable non-empty order identifier", () => {
    expect(createOrderId()).toMatch(/^TNT-[A-Z0-9]+-[A-Z0-9]+$/);
  });
});
