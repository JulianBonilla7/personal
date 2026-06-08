import { describe, it, expect } from "vitest";
import { shallowMount } from "@vue/test-utils";
import StepForm from "@/components/ui/StepForm.vue";

const FA_STUB = { template: "<span />" };

// ── IconTooltip ────────────────────────────────────────────────────────────────
// Phase 5.3: IconTooltip converted to <script setup lang="ts">. The `type` prop
// is typed as '"fa" | "devicon"' — validation is structural (compile-time via
// tsc) rather than a runtime validator function. No runtime tests needed here;
// TS catches invalid values at the call site.

// ── TimelineCard ───────────────────────────────────────────────────────────────
// Phase 5.3: TimelineCard converted to <script setup lang="ts">. The `items`
// prop is typed as `TimelineItem[]` — structural validation happens at compile
// time via tsc. Runtime validator function no longer exists (intentional).
// Behavioural rendering is covered by TimelineRendering.spec.js.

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
        mocks: { $t: (k: string) => k, $i18n: { t: (k: string) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
      attachTo: document.body,
    });

    const nameInput = wrapper.find('[name="name"]');
    const emailInput = wrapper.find('[name="email"]');
    await nameInput.setValue("John");
    await emailInput.setValue("john@example.com");

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted<[Record<string, string>]>("form:submit");
    expect(emitted).toBeTruthy();
    const payload = emitted![0][0];

    expect(typeof payload).toBe("object");
    expect(payload).not.toBeInstanceOf(FormData);
    expect(payload.name).toBe("John");
    expect(payload.email).toBe("john@example.com");
  });

  it("includes every question name as a key in the payload", () => {
    const wrapper = shallowMount(StepForm, {
      props: { questions },
      global: {
        mocks: { $t: (k: string) => k, $i18n: { t: (k: string) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
      attachTo: document.body,
    });

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted<[Record<string, string>]>("form:submit");
    const payload = emitted![0][0];
    expect(Object.keys(payload)).toEqual(
      expect.arrayContaining(["name", "email"])
    );
  });
});
