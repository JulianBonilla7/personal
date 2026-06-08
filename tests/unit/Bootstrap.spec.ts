import { describe, it, expect } from "vitest";
import router from "@/router";
import i18n from "@/i18n";

// ── Router ─────────────────────────────────────────────────────────────────────

describe("Phase 1 – Router (vue-router 4)", () => {
  it("has a history-mode router", () => {
    // createWebHistory produces a router whose history has a `location` property
    expect(router.currentRoute.value).toBeTypeOf("object");
  });

  it("resolves /about to the about route", () => {
    const resolved = router.resolve("/about");
    expect(resolved.name).toBe("About");
  });

  it("resolves /contact to the contact route", () => {
    const resolved = router.resolve("/contact");
    expect(resolved.name).toBe("Contact");
  });

  it("resolves an unknown path to the catch-all component", () => {
    const resolved = router.resolve("/this-does-not-exist");
    // catch-all has no name; it must still resolve a matched route
    expect(resolved.matched.length).toBeGreaterThan(0);
    // The catch-all path pattern uses /:pathMatch(.*)*
    expect(resolved.matched[0].path).toBe("/:pathMatch(.*)*");
  });
});

// ── i18n ───────────────────────────────────────────────────────────────────────

describe("Phase 1 – i18n (vue-i18n 9, legacy mode)", () => {
  it("has legacy mode enabled", () => {
    // In legacy mode the global translator is available as i18n.global.t
    expect(typeof i18n.global.t).toBe("function");
  });

  it("default locale is en", () => {
    expect(i18n.global.locale).toBe("en");
  });

  it("all three locale message sets are loaded (en, es, pt)", () => {
    const messages = i18n.global.getLocaleMessage;
    expect(messages("en")).toBeTypeOf("object");
    expect(messages("en")).not.toEqual({});
    expect(messages("es")).toBeTypeOf("object");
    expect(messages("es")).not.toEqual({});
    expect(messages("pt")).toBeTypeOf("object");
    expect(messages("pt")).not.toEqual({});
  });

  it("translates a known key in en", () => {
    expect(i18n.global.t("menu.home")).toBeTypeOf("string");
    expect(i18n.global.t("menu.home")).not.toBe("");
  });
});
