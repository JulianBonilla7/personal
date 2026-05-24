import { describe, it, expect } from "vitest";
import { shallowMount } from "@vue/test-utils";
import IconTooltip from "@/components/common/IconTooltip.vue";
import TimelineCard from "@/components/common/TimelineCard.vue";
import StepForm from "@/components/ui/StepForm.vue";

const FA_STUB = { template: "<span />" };

// ── IconTooltip ────────────────────────────────────────────────────────────────

describe("IconTooltip – type prop validator", () => {
  const { validator } = IconTooltip.props.type;

  it("accepts 'fa'", () => {
    expect(validator("fa")).toBe(true);
  });

  it("accepts 'devicon'", () => {
    expect(validator("devicon")).toBe(true);
  });

  it("rejects unknown values", () => {
    expect(validator("material-icons")).toBe(false);
  });

  it("rejects empty string", () => {
    expect(validator("")).toBe(false);
  });
});

// ── TimelineCard ───────────────────────────────────────────────────────────────

describe("TimelineCard – items prop validator", () => {
  const { validator } = TimelineCard.props.items;

  const validItem = {
    companyName: "Acme",
    role: "jobs.dev",
    description: "jobs.desc",
    startDate: "01/2020",
    endDate: "01/2021",
    companyURL: "https://example.com",
  };

  it("accepts well-formed items", () => {
    expect(validator([validItem])).toBe(true);
  });

  it("accepts an empty array", () => {
    expect(validator([])).toBe(true);
  });

  it("rejects items missing companyName", () => {
    expect(
      validator([
        { role: "jobs.dev", description: "jobs.desc", startDate: "01/2020" },
      ])
    ).toBe(false);
  });

  it("rejects items missing role", () => {
    expect(
      validator([
        { companyName: "Acme", description: "jobs.desc", startDate: "01/2020" },
      ])
    ).toBe(false);
  });

  it("rejects items missing description", () => {
    expect(
      validator([
        { companyName: "Acme", role: "jobs.dev", startDate: "01/2020" },
      ])
    ).toBe(false);
  });

  it("rejects items missing startDate", () => {
    expect(
      validator([
        { companyName: "Acme", role: "jobs.dev", description: "jobs.desc" },
      ])
    ).toBe(false);
  });
});

// ── StepForm – questions prop shape ───────────────────────────────────────────
// Phase 5.1: StepForm converted to <script setup lang="ts">. The `questions`
// prop is now typed as `Question[]` — structural validation happens at compile
// time via tsc. Runtime validator function no longer exists (intentional).
// Behavioural validation of the prop contract is covered by StepFormStates.spec.js.

// ── StepForm – form:submit payload shape ──────────────────────────────────────

describe("StepForm – form:submit payload", () => {
  const questions = [
    { name: "name", label: "contact.name" },
    { name: "email", label: "contact.email", type: "email" },
  ];

  it("emits a plain object (not FormData) keyed by question names", async () => {
    const wrapper = shallowMount(StepForm, {
      props: { questions },
      global: {
        mocks: { $t: (k) => k, $i18n: { t: (k) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
      attachTo: document.body,
    });

    const nameInput = wrapper.find('[name="name"]');
    const emailInput = wrapper.find('[name="email"]');
    await nameInput.setValue("John");
    await emailInput.setValue("john@example.com");

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted("form:submit");
    expect(emitted).toBeTruthy();
    const payload = emitted[0][0];

    expect(typeof payload).toBe("object");
    expect(payload).not.toBeInstanceOf(FormData);
    expect(payload.name).toBe("John");
    expect(payload.email).toBe("john@example.com");
  });

  it("includes every question name as a key in the payload", () => {
    const wrapper = shallowMount(StepForm, {
      props: { questions },
      global: {
        mocks: { $t: (k) => k, $i18n: { t: (k) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
      attachTo: document.body,
    });

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted("form:submit");
    const payload = emitted[0][0];
    expect(Object.keys(payload)).toEqual(
      expect.arrayContaining(["name", "email"])
    );
  });
});
