import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const section = readFileSync(new URL("./HomeExperienceSections.tsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const visualPolish = readFileSync(new URL("../VisualPolish.css", import.meta.url), "utf8");
const cmsHook = readFileSync(new URL("../hooks/useCmsContent.ts", import.meta.url), "utf8");
const homeContent = readFileSync(new URL("../config/homeContent.ts", import.meta.url), "utf8");

describe("delivery presentation", () => {
  it("keeps the delivery copy and reads locations from CMS with a safe fallback", () => {
    expect(section).toContain("ZAVERRE reviews the collection or delivery location");
    expect(section).toContain("Delivery arrangements and fees are confirmed by location");
    expect(section).toContain("content.deliveryLocations.locations");
    expect(cmsHook).toContain('settingKey === "deliveryLocations"');
    expect(styles).toContain(".delivery-intro > p:not(.eyebrow) { color: #7b552a;");
    expect(visualPolish).toContain("never use transparent gradient text on pale cards");
    expect(visualPolish).toContain("#e8f1ee");
    expect(visualPolish).toContain("#ffd447");
    expect(visualPolish).toContain("border: 2px solid rgba(255,255,255,.84)");
    expect(visualPolish).toContain("stroke-width: 3");
  });

  it("ships Arabic translations for the three published journal articles", () => {
    expect(homeContent).toContain("export const journalArticleArabic");
    expect(homeContent).toContain("دليل عملي لاستئجار فيراري أو لامبورغيني في دبي");
    expect(homeContent).toContain("أفضل طرق دبي لقيادة سيارة رياضية فاخرة");
    expect(homeContent).toContain("متطلبات استئجار سيارة فاخرة في الإمارات");
  });
});
