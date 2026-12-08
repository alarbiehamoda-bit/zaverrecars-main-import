import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const section = readFileSync(new URL("./HomeExperienceSections.tsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const identityStyles = readFileSync(new URL("../IdentityRefinement.css", import.meta.url), "utf8");

describe("delivery presentation", () => {
  it("keeps the descriptive delivery text brown while preserving the delivery policy copy", () => {
    expect(section).toContain("ZAVERRE reviews the collection or delivery location");
    expect(section).toContain("Delivery arrangements and fees are confirmed by location");
    expect(styles).toContain(".delivery-intro > p:not(.eyebrow) { color: #7b552a;");
  });

  it("locks the reference layout above legacy presentation rules", () => {
    expect(section).toContain("home-faq-section home-faq-reference delivery-section delivery-faq-match");
    expect(section).toContain("delivery-reference-intro");
    expect(section).toContain("delivery-reference-policy");
    expect(section).toContain("delivery-reference-card");
    expect(identityStyles).toContain("#root section.delivery-section");
    expect(identityStyles).toContain("#root section.delivery-section > .delivery-inner");
    expect(identityStyles).toContain("grid-template-columns: repeat(2, minmax(0, 1fr)) !important");
  });

  it("uses the same composition classes as the rental questions section", () => {
    expect(section).toContain("home-faq-section home-faq-reference delivery-section delivery-faq-match");
    expect(section).toContain("delivery-inner home-faq-inner");
    expect(section).toContain("delivery-reference-intro home-faq-reference-intro");
    expect(section).toContain("home-faq-reference-list");
    expect(section).toContain("delivery-reference-card home-faq-reference-item");
    expect(identityStyles).toContain("#root section.delivery-faq-match > .home-faq-inner");
  });
});
