import { expect } from "chai";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

const REQUIRED_FIELDS = ["path", "name", "i18nKey", "icon", "order", "enabled"];

describe("NAV_MANIFEST structure", () => {
  it("every entry has all required base fields", () => {
    for (const entry of NAV_MANIFEST) {
      for (const field of REQUIRED_FIELDS) {
        expect(
          entry,
          `entry '${entry.name}' missing field '${field}'`
        ).to.have.property(field);
      }
    }
  });

  it("every entry has a unique order value", () => {
    const orders = NAV_MANIFEST.map((e) => e.order);
    const unique = new Set(orders);
    expect(unique.size).to.equal(NAV_MANIFEST.length);
  });

  it("every entry path starts with /", () => {
    for (const entry of NAV_MANIFEST) {
      expect(entry.path, `entry '${entry.name}' path`).to.match(/^\//);
    }
  });

  it("every entry i18nKey starts with 'menu.'", () => {
    for (const entry of NAV_MANIFEST) {
      expect(entry.i18nKey, `entry '${entry.name}' i18nKey`).to.match(
        /^menu\./
      );
    }
  });

  describe("enabled entries", () => {
    const enabled = NAV_MANIFEST.filter((e) => e.enabled);

    it("at least one entry is enabled", () => {
      expect(enabled.length).to.be.greaterThan(0);
    });

    it("each has a component factory function", () => {
      for (const entry of enabled) {
        expect(
          entry.component,
          `enabled entry '${entry.path}' missing component factory`
        ).to.be.a("function");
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
        expect(routes[i].path).to.equal(enabled[i].path);
        expect(routes[i].name).to.equal(enabled[i].name);
        expect(routes[i].meta.order).to.equal(enabled[i].order);
        expect(routes[i].component).to.be.a("function");
      }
    });
  });

  describe("disabled entries", () => {
    const disabled = NAV_MANIFEST.filter((e) => !e.enabled);

    it("at least one entry is reserved for future features", () => {
      expect(disabled.length).to.be.greaterThan(0);
    });

    it("none have a component factory (not yet implemented)", () => {
      for (const entry of disabled) {
        expect(
          entry.component,
          `disabled entry '${entry.path}' should not have a component`
        ).to.be.undefined;
      }
    });
  });
});
