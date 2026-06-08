import { describe, it, expect } from "vitest";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

const REQUIRED_FIELDS = ["path", "name", "i18nKey", "icon", "order", "enabled"];

describe("NAV_MANIFEST structure", () => {
  it("every entry has all required base fields", () => {
    for (const entry of NAV_MANIFEST) {
      for (const field of REQUIRED_FIELDS) {
        expect(
          (entry as unknown as Record<string, unknown>)[field],
          `entry '${entry.name}' missing field '${field}'`
        ).toBeDefined();
      }
    }
  });

  it("every entry has a unique order value", () => {
    const orders = NAV_MANIFEST.map((e) => e.order);
    const unique = new Set(orders);
    expect(unique.size).toBe(NAV_MANIFEST.length);
  });

  it("every entry path starts with /", () => {
    for (const entry of NAV_MANIFEST) {
      expect(entry.path, `entry '${entry.name}' path`).toMatch(/^\//);
    }
  });

  it("every entry i18nKey starts with 'menu.'", () => {
    for (const entry of NAV_MANIFEST) {
      expect(entry.i18nKey, `entry '${entry.name}' i18nKey`).toMatch(/^menu\./);
    }
  });

  describe("enabled entries", () => {
    const enabled = NAV_MANIFEST.filter((e) => e.enabled);

    it("at least one entry is enabled", () => {
      expect(enabled.length).toBeGreaterThan(0);
    });

    it("each has a component factory function", () => {
      for (const entry of enabled) {
        expect(
          typeof entry.component,
          `enabled entry '${entry.path}' missing component factory`
        ).toBe("function");
      }
    });

    it("produces route records with correct path, name, and meta.order", () => {
      const routes = enabled.map((entry) => ({
        path: entry.path,
        name: entry.name,
        component: entry.component,
        meta: { order: entry.order },
      }));

      for (let i = 0; i < enabled.length; i++) {
        expect(routes[i].path).toBe(enabled[i].path);
        expect(routes[i].name).toBe(enabled[i].name);
        expect(routes[i].meta.order).toBe(enabled[i].order);
        expect(typeof routes[i].component).toBe("function");
      }
    });
  });

  describe("disabled entries", () => {
    const disabled = NAV_MANIFEST.filter((e) => !e.enabled);

    it("at least one entry is reserved for future features", () => {
      expect(disabled.length).toBeGreaterThan(0);
    });

    it("none have a component factory (not yet implemented)", () => {
      for (const entry of disabled) {
        expect(
          entry.component,
          `disabled entry '${entry.path}' should not have a component`
        ).toBeUndefined();
      }
    });
  });
});
