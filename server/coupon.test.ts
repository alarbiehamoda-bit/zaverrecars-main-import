import { describe, expect, it } from "vitest";
import { createCouponCode, normaliseCouponEmail, normaliseCouponPhone } from "./db";

describe("first-booking coupon helpers", () => {
  it("normalises a telephone number before the one-coupon check", () => {
    expect(normaliseCouponPhone("+971 50 123 4567")).toBe("971501234567");
  });

  it("rejects unusable telephone numbers", () => {
    expect(() => normaliseCouponPhone("123")).toThrow("valid phone number");
  });

  it("normalises email addresses before the one-coupon check", () => {
    expect(normaliseCouponEmail("  Client@Example.COM ")).toBe("client@example.com");
    expect(() => normaliseCouponEmail("not-an-email")).toThrow("valid email address");
  });

  it("creates opaque coupon codes", () => {
    expect(createCouponCode()).toMatch(/^ZVR10-[A-F0-9]{8}$/);
  });
});
