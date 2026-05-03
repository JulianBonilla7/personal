import { expect } from "chai";
import en from "@/locales/en.json";
import es from "@/locales/es.json";
import pt from "@/locales/pt.json";

/**
 * Recursively collect all dot-separated leaf key paths from a nested object.
 * @param {object} obj
 * @param {string} prefix
 * @returns {string[]}
 */
function collectKeys(obj, prefix = "") {
  return Object.keys(obj).flatMap((key) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof obj[key] === "object" && obj[key] !== null
      ? collectKeys(obj[key], path)
      : [path];
  });
}

describe("i18n key parity", () => {
  const enKeys = new Set(collectKeys(en));
  const esKeys = new Set(collectKeys(es));
  const ptKeys = new Set(collectKeys(pt));

  it("es.json contains every key present in en.json", () => {
    const missing = [...enKeys].filter((k) => !esKeys.has(k));
    expect(
      missing,
      `Keys in en.json missing from es.json: ${missing.join(", ")}`
    ).to.deep.equal([]);
  });

  it("pt.json contains every key present in en.json", () => {
    const missing = [...enKeys].filter((k) => !ptKeys.has(k));
    expect(
      missing,
      `Keys in en.json missing from pt.json: ${missing.join(", ")}`
    ).to.deep.equal([]);
  });

  it("en.json contains every key present in es.json", () => {
    const missing = [...esKeys].filter((k) => !enKeys.has(k));
    expect(
      missing,
      `Keys in es.json missing from en.json: ${missing.join(", ")}`
    ).to.deep.equal([]);
  });

  it("en.json contains every key present in pt.json", () => {
    const missing = [...ptKeys].filter((k) => !enKeys.has(k));
    expect(
      missing,
      `Keys in pt.json missing from en.json: ${missing.join(", ")}`
    ).to.deep.equal([]);
  });
});
