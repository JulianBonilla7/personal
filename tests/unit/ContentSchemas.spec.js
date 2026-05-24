import { describe, it, expect } from "vitest";
import experience from "@/shared/constants/experience";
import skills from "@/shared/constants/skills";
import AboutOptions from "@/views/about/index.vue";

describe("Content schemas – stable IDs", () => {
  describe("experience constants", () => {
    it("every entry has a non-empty string id", () => {
      experience.forEach((entry) => {
        expect(typeof entry.id).toBe("string");
        expect(entry.id).not.toBe("");
      });
    });

    it("all experience ids are unique", () => {
      const ids = experience.map((e) => e.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });

    it("every entry still has required schema fields", () => {
      const required = [
        "id",
        "role",
        "companyName",
        "companyURL",
        "startDate",
        "description",
      ];
      experience.forEach((entry) => {
        for (const field of required) {
          expect(entry[field], `entry missing field '${field}'`).toBeDefined();
        }
      });
    });
  });

  describe("skills constants", () => {
    it("every category has a non-empty string id", () => {
      skills.forEach((category) => {
        expect(typeof category.id).toBe("string");
        expect(category.id).not.toBe("");
      });
    });

    it("all category ids are unique", () => {
      const ids = skills.map((c) => c.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });

    it("every skill item has a key field that serves as stable id", () => {
      skills.forEach((category) => {
        category.items.forEach((item) => {
          expect(typeof item.key).toBe("string");
          expect(item.key).not.toBe("");
        });
      });
    });

    it("skill item keys are unique within each category", () => {
      skills.forEach((category) => {
        const keys = category.items.map((i) => i.key);
        const unique = new Set(keys);
        expect(unique.size, `Duplicate key in category '${category.id}'`).toBe(
          keys.length
        );
      });
    });
  });
});

describe("About view – constants consumed directly", () => {
  it("experience computed property returns the imported constant by reference", () => {
    const computedExperience = AboutOptions.computed.experience.call({});
    expect(computedExperience).toBe(experience);
  });

  it("skills computed property returns the imported constant by reference", () => {
    const computedSkills = AboutOptions.computed.skills.call({});
    expect(computedSkills).toBe(skills);
  });

  it("About view has no data() returning experience or skills copies", () => {
    if (typeof AboutOptions.data === "function") {
      const dataResult = AboutOptions.data.call({});
      expect(dataResult).not.toHaveProperty("experience");
      expect(dataResult).not.toHaveProperty("skills");
    }
  });
});
