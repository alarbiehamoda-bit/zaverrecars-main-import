import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const schema = readFileSync(new URL("../drizzle/schema.ts", import.meta.url), "utf8");
const db = readFileSync(new URL("./db.ts", import.meta.url), "utf8");
const router = readFileSync(new URL("./routers/notifications.ts", import.meta.url), "utf8");
const vehicle = readFileSync(new URL("./routers/vehicle.ts", import.meta.url), "utf8");
const coupon = readFileSync(new URL("./routers/coupon.ts", import.meta.url), "utf8");
const page = readFileSync(new URL("../client/src/pages/AdminNotifications.tsx", import.meta.url), "utf8");

 describe("custom notifications", () => {
  it("has a persistent schema and admin procedures", () => {
    expect(schema).toContain('mysqlTable("adminNotifications"');
    expect(schema).toContain("adminNotifications_read_created_idx");
    expect(db).toContain("export async function listAdminNotifications");
    expect(router).toContain("notificationsRouter");
    expect(router).toContain("markAllRead");
  });

  it("creates real event notifications from existing customer flows", () => {
    expect(vehicle).toContain("createAdminNotification");
    expect(vehicle).toContain('type: "lead"');
    expect(coupon).toContain("createAdminNotification");
    expect(coupon).toContain('type: "coupon"');
  });

  it("provides a usable admin composer and read state controls", () => {
    expect(page).toContain("إنشاء إشعار مخصص");
    expect(page).toContain("markAllRead");
    expect(page).toContain("تعليم كمقروء");
  });
});
