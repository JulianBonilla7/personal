const { expect } = require("chai");
const experience = require("@/shared/constants/experience").default;
const skills = require("@/shared/constants/skills").default;

describe("Content schemas – stable IDs", () => {
  describe("experience constants", () => {
    it("every entry has a non-empty string id", () => {
      experience.forEach((entry) => {
        expect(entry.id).to.be.a("string").and.not.equal("");
      });
    });

    it("all experience ids are unique", () => {
      const ids = experience.map((e) => e.id);
      const unique = new Set(ids);
      expect(unique.size).to.equal(ids.length);
    });

    it("every entry still has required schema fields", () => {
      experience.forEach((entry) => {
        expect(entry).to.include.keys(
          "id",
          "role",
          "companyName",
          "companyURL",
          "startDate",
          "description"
        );
      });
    });
  });

  describe("skills constants", () => {
    it("every category has a non-empty string id", () => {
      skills.forEach((category) => {
        expect(category.id).to.be.a("string").and.not.equal("");
      });
    });

    it("all category ids are unique", () => {
      const ids = skills.map((c) => c.id);
      const unique = new Set(ids);
      expect(unique.size).to.equal(ids.length);
    });

    it("every skill item has a key field that serves as stable id", () => {
      skills.forEach((category) => {
        category.items.forEach((item) => {
          expect(item.key).to.be.a("string").and.not.equal("");
        });
      });
    });

    it("skill item keys are unique within each category", () => {
      skills.forEach((category) => {
        const keys = category.items.map((i) => i.key);
        const unique = new Set(keys);
        expect(unique.size).to.equal(
          keys.length,
          `Duplicate key in category '${category.id}'`
        );
      });
    });
  });
});

describe("About view – constants consumed directly", () => {
  it("experience computed property returns the imported constant by reference", () => {
    // Verify that the About view's computed experience returns the same array
    // as the exported constant (no clone / no re-mapping).
    const AboutOptions = require("@/views/about/index.vue").default;
    const computedExperience = AboutOptions.computed.experience.call({});
    expect(computedExperience).to.equal(experience);
  });

  it("skills computed property returns the imported constant by reference", () => {
    const AboutOptions = require("@/views/about/index.vue").default;
    const computedSkills = AboutOptions.computed.skills.call({});
    expect(computedSkills).to.equal(skills);
  });

  it("About view has no data() returning experience or skills copies", () => {
    const AboutOptions = require("@/views/about/index.vue").default;
    // data() must not exist, or if it does it must not contain experience/skills keys
    if (typeof AboutOptions.data === "function") {
      const dataResult = AboutOptions.data.call({});
      expect(dataResult).to.not.have.property("experience");
      expect(dataResult).to.not.have.property("skills");
    }
  });
});
