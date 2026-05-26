import { describe, it, expect } from "vitest";
import { shallowMount } from "@vue/test-utils";
import TimelineCard from "@/components/common/TimelineCard.vue";
import experience from "@/shared/constants/experience";

const minimalItem = {
  id: "test-co",
  companyName: "Test Co",
  role: "jobs.dev",
  description: "jobs.desc",
  startDate: "01/2020",
  endDate: "01/2021",
  companyURL: "https://example.com",
};

// ── TimelineCard rendering ────────────────────────────────────────────────────

describe("TimelineCard – rendering from normalized schema", () => {
  it("renders one list entry per item", () => {
    const items = [
      minimalItem,
      { ...minimalItem, id: "other", companyName: "Other" },
    ];
    const wrapper = shallowMount(TimelineCard, {
      props: { items },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.findAll(".vtl__entry").length).toBe(2);
  });

  it("renders companyName in each entry label", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: [minimalItem] },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.find(".vtl__tag span").text()).toContain("Test Co");
  });

  it("renders startDate in each entry", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: [minimalItem] },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.find(".vtl__date").text()).toBe("01/2020");
  });

  it("renders zero entries for an empty items array", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: [] },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.findAll(".vtl__entry").length).toBe(0);
  });

  it("companyURL is used as the link href", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: [minimalItem] },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.find("a").attributes("href")).toBe("https://example.com");
  });
});

// ── TimelineCard with production experience data ───────────────────────────────

describe("TimelineCard – production experience data", () => {
  it("renders the correct number of experience entries", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: experience },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.findAll(".vtl__entry").length).toBe(experience.length);
  });

  it("renders unique company names from the experience schema", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: experience },
      global: { mocks: { $t: (k: string) => k } },
    });
    const labels = wrapper
      .findAll(".vtl__tag span")
      .map((n) => n.text().trim());
    experience.forEach((entry) => {
      expect(labels).toContain(entry.companyName);
    });
  });

  it("first entry picked radio is 0 (first item selected by default)", () => {
    const wrapper = shallowMount(TimelineCard, {
      props: { items: experience },
      global: { mocks: { $t: (k: string) => k } },
    });
    expect(wrapper.vm.picked).toBe(0);
  });
});
