import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const themeContext = readFileSync(new URL("../contexts/ThemeContext.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const clientEntry = readFileSync(new URL("../entry-client.tsx", import.meta.url), "utf8");
const serverEntry = readFileSync(new URL("../entry-server.tsx", import.meta.url), "utf8");
const viteServer = readFileSync(new URL("../../../server/_core/vite.ts", import.meta.url), "utf8");

describe("theme first paint", () => {
  it("uses a safe dark SSR fallback and the saved client theme on first render", () => {
    expect(themeContext).toContain('export const THEME_COOKIE = "zaverre_theme"');
    expect(themeContext).not.toContain("localStorage.getItem(\"theme\")");
    expect(clientEntry).toContain('const initialTheme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark"');
    expect(clientEntry).toContain("document.documentElement.dataset.theme = initialTheme");
    expect(clientEntry).toContain("document.documentElement.dataset.theme");
    expect(serverEntry).toContain('Router ssrPath={ssrPath} ssrSearch={ssrSearch}><App /></Router>');
    expect(viteServer).toContain("const htmlAttributes = 'data-theme=\"dark\" class=\"dark\"'");
    expect(viteServer).toContain("data-theme=\"dark\" class=\"dark\"");
    expect(app).toContain('<ThemeProvider defaultTheme="dark" initialTheme={_props.initialTheme} switchable>');
  });

  it("loads the final public style layers before the first interactive client frame", () => {
    [clientEntry, serverEntry].forEach((entry) => {
      expect(entry).toContain('import "./ThemeConsistency.css"');
      expect(entry).toContain('import "./performancePresentation.css"');
      expect(entry).toContain('import "./IdentityRefinement.css"');
      expect(entry).toContain('import "./DesignCompletion.css"');
    });
    expect(viteServer).toContain("const ssrDevStyleHrefs");
    expect(viteServer).toContain('"/src/IdentityRefinement.css?direct"');
    expect(viteServer).toContain('"/src/DesignCompletion.css?direct"');
  });
});
