import { describe, it, expect, afterEach } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import type { ComponentPublicInstance } from "vue";
import StepForm from "@/components/ui/StepForm.vue";

// Matches the defineExpose shape in StepForm.vue
// Keep in sync with defineExpose in src/components/ui/StepForm.vue
interface StepFormVM {
  current: number;
  submitted: boolean;
  invalid: boolean;
  error: string;
  totalQuestions: number;
  formState: string;
  validate: () => boolean;
  nextQuestion: () => void;
  onSubmit: () => void;
  reset: () => void;
}

type StepFormWrapper = VueWrapper<ComponentPublicInstance & StepFormVM>;

const FA_STUB = { template: "<span />" };

const defaultQuestions = [
  { name: "name", label: "contact.name" },
  { name: "email", label: "contact.email", type: "email" },
  { name: "message", label: "contact.message" },
];

let wrapper: StepFormWrapper;

function mountForm(questions = defaultQuestions): StepFormWrapper {
  wrapper = mount(StepForm, {
    props: { questions },
    global: {
      mocks: { $t: (k: string) => k },
      stubs: { FontAwesomeIcon: FA_STUB },
    },
    attachTo: document.body,
  }) as unknown as StepFormWrapper;
  return wrapper;
}

afterEach(() => {
  wrapper?.unmount();
  document.body.innerHTML = "";
});

// ── Initial state ─────────────────────────────────────────────────────────────

describe("StepForm – initial state", () => {
  it("starts on step 0", () => {
    const wrapper = mountForm();
    expect(wrapper.vm.current).toBe(0);
  });

  it("is not submitted on mount", () => {
    const wrapper = mountForm();
    expect(wrapper.vm.submitted).toBe(false);
  });

  it("has no validation error on mount", () => {
    const wrapper = mountForm();
    expect(wrapper.vm.invalid).toBe(false);
    expect(wrapper.vm.error).toBe("");
  });

  it("renders the correct total question count", () => {
    const wrapper = mountForm();
    expect(wrapper.vm.totalQuestions).toBe(defaultQuestions.length);
  });
});

// ── Validation – empty input ───────────────────────────────────────────────────

describe("StepForm – validate() empty input", () => {
  it("sets invalid to true when current input is empty", () => {
    const wrapper = mountForm();
    // Input starts empty
    const result = wrapper.vm.validate();
    expect(result).toBe(false);
    expect(wrapper.vm.invalid).toBe(true);
  });

  it("sets error to 'contact.empty' for empty input", () => {
    const wrapper = mountForm();
    wrapper.vm.validate();
    expect(wrapper.vm.error).toBe("contact.empty");
  });

  it("emits form:validate with false for empty input", () => {
    const wrapper = mountForm();
    wrapper.vm.validate();
    const emitted = wrapper.emitted<[boolean]>("form:validate");
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe(false);
  });
});

// ── Validation – invalid email ────────────────────────────────────────────────

/**
 * Helper: advance the form to a given step index by filling in each prior
 * field with a valid placeholder value and calling nextQuestion().
 */
async function advanceTo(
  wrapper: StepFormWrapper,
  targetIndex: number
): Promise<void> {
  for (let i = 0; i < targetIndex; i++) {
    const input = wrapper.find(".current input");
    await input.setValue("placeholder");
    wrapper.vm.nextQuestion();
    await wrapper.vm.$nextTick();
  }
}

describe("StepForm – validate() invalid email", () => {
  it("sets invalid to true for a malformed email address", async () => {
    const wrapper = mountForm();
    // Advance to the email field (index 1) via the form's own navigation
    await advanceTo(wrapper, 1);

    const input = wrapper.find(".current input");
    await input.setValue("not-an-email");

    const result = wrapper.vm.validate();
    expect(result).toBe(false);
    expect(wrapper.vm.invalid).toBe(true);
    expect(wrapper.vm.error).toBe("contact.invalid-email");
  });

  it("emits form:validate false for malformed email", async () => {
    const wrapper = mountForm();
    await advanceTo(wrapper, 1);

    const input = wrapper.find(".current input");
    await input.setValue("bad@");
    wrapper.vm.validate();

    const emitted = wrapper.emitted<[boolean]>("form:validate");
    expect(emitted![emitted!.length - 1][0]).toBe(false);
  });

  it("accepts a well-formed email address", async () => {
    const wrapper = mountForm();
    await advanceTo(wrapper, 1);

    const input = wrapper.find(".current input");
    await input.setValue("valid@example.com");

    const result = wrapper.vm.validate();
    expect(result).toBe(true);
    expect(wrapper.vm.invalid).toBe(false);
    expect(wrapper.vm.error).toBe("");
  });
});

// ── Validation – valid text input ─────────────────────────────────────────────

describe("StepForm – validate() valid input", () => {
  it("clears invalid and error when input is non-empty", async () => {
    const wrapper = mountForm();
    // First fail once to set the error state
    wrapper.vm.validate();
    expect(wrapper.vm.invalid).toBe(true);

    // Now provide a value
    const input = wrapper.find(".current input");
    await input.setValue("Alice");

    const result = wrapper.vm.validate();
    expect(result).toBe(true);
    expect(wrapper.vm.invalid).toBe(false);
    expect(wrapper.vm.error).toBe("");
  });

  it("emits form:validate true for a valid input", async () => {
    const wrapper = mountForm();
    const input = wrapper.find(".current input");
    await input.setValue("Alice");

    wrapper.vm.validate();
    const emitted = wrapper.emitted<[boolean]>("form:validate");
    expect(emitted![emitted!.length - 1][0]).toBe(true);
  });
});

// ── nextQuestion – navigation ─────────────────────────────────────────────────

describe("StepForm – nextQuestion() navigation", () => {
  it("does not advance when input is invalid", () => {
    const wrapper = mountForm();
    // Input is empty → validate() fails
    wrapper.vm.nextQuestion();
    expect(wrapper.vm.current).toBe(0);
  });

  it("advances to the next step when input is valid", async () => {
    const wrapper = mountForm();
    const input = wrapper.find(".current input");
    await input.setValue("Alice");

    wrapper.vm.nextQuestion();
    expect(wrapper.vm.current).toBe(1);
  });

  it("does not wrap past the last question without submitting", async () => {
    const questions = [{ name: "name", label: "contact.name" }];
    const wrapper = mountForm(questions);

    const input = wrapper.find(".current input");
    await input.setValue("Alice");

    wrapper.vm.nextQuestion();
    // submitted=true because it was the last question
    expect(wrapper.vm.submitted).toBe(true);
    // current stays at 0 (the only question)
    expect(wrapper.vm.current).toBe(0);
  });
});

// ── reset() ───────────────────────────────────────────────────────────────────

describe("StepForm – reset()", () => {
  it("resets current to 0", async () => {
    const wrapper = mountForm();
    const input = wrapper.find(".current input");
    await input.setValue("Alice");
    wrapper.vm.nextQuestion();
    expect(wrapper.vm.current).toBe(1);

    wrapper.vm.reset();
    expect(wrapper.vm.current).toBe(0);
  });

  it("clears submitted flag", async () => {
    const questions = [{ name: "name", label: "contact.name" }];
    const wrapper = mountForm(questions);

    const input = wrapper.find(".current input");
    await input.setValue("Alice");
    wrapper.vm.nextQuestion();
    expect(wrapper.vm.submitted).toBe(true);

    wrapper.vm.reset();
    expect(wrapper.vm.submitted).toBe(false);
  });

  it("clears invalid and error", () => {
    const wrapper = mountForm();
    wrapper.vm.validate(); // trigger invalid state
    expect(wrapper.vm.invalid).toBe(true);

    wrapper.vm.reset();
    expect(wrapper.vm.invalid).toBe(false);
    expect(wrapper.vm.error).toBe("");
  });

  it("clears DOM input values", async () => {
    const wrapper = mountForm();
    const input = wrapper.find(".current input");
    await input.setValue("Some value");
    expect((input.element as HTMLInputElement).value).toBe("Some value");

    wrapper.vm.reset();
    expect((input.element as HTMLInputElement).value).toBe("");
  });
});

// ── form:submit payload shape ─────────────────────────────────────────────────
// Phase 5.1: onSubmit() now collects values from the reactive `answers` record
// (populated via @input handlers) instead of imperative querySelector, so the
// full payload is available in tests without a real DOM interaction flow.
describe("StepForm – form:submit payload", () => {
  it("emits a plain object keyed by question names", async () => {
    const questions = [
      { name: "name", label: "contact.name" },
      { name: "email", label: "contact.email", type: "email" },
    ];
    const wrapper = mountForm(questions);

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
});

// ── FSM state transitions (Phase 5.1) ────────────────────────────────────────

describe("StepForm – FSM state transitions", () => {
  it("starts in 'idle' state", () => {
    const wrapper = mountForm();
    expect(wrapper.vm.formState).toBe("idle");
  });

  it("transitions to 'editing' on first input focus", async () => {
    const wrapper = mountForm();
    const input = wrapper.find(".current input");
    await input.trigger("focus");
    expect(wrapper.vm.formState).toBe("editing");
  });

  it("transitions to 'error' when validation fails on empty input", () => {
    const wrapper = mountForm();
    wrapper.vm.validate();
    expect(wrapper.vm.formState).toBe("error");
  });

  it("transitions back to 'editing' when user types after an error", async () => {
    const wrapper = mountForm();
    wrapper.vm.validate(); // → error
    expect(wrapper.vm.formState).toBe("error");

    const input = wrapper.find(".current input");
    await input.setValue("something");
    expect(wrapper.vm.formState).toBe("editing");
  });

  it("transitions to 'submitted' after the final question is answered", async () => {
    const questions = [{ name: "name", label: "contact.name" }];
    const wrapper = mountForm(questions);

    const input = wrapper.find(".current input");
    await input.setValue("Alice");
    wrapper.vm.nextQuestion();

    expect(wrapper.vm.formState).toBe("submitted");
  });

  it("returns to 'idle' after reset", async () => {
    const questions = [{ name: "name", label: "contact.name" }];
    const wrapper = mountForm(questions);

    const input = wrapper.find(".current input");
    await input.setValue("Alice");
    wrapper.vm.nextQuestion(); // → submitted
    wrapper.vm.reset();

    expect(wrapper.vm.formState).toBe("idle");
  });

  it("is fully usable after reset: focus transitions to editing and validate responds", async () => {
    const questions = [{ name: "name", label: "contact.name" }];
    const wrapper = mountForm(questions);

    // Complete and reset the form
    const input = wrapper.find(".current input");
    await input.setValue("Alice");
    wrapper.vm.nextQuestion();
    wrapper.vm.reset();

    // After reset, form should be idle and a new focus should re-engage it
    await input.trigger("focus");
    expect(wrapper.vm.formState).toBe("editing");

    // Validate with empty input (was cleared by reset)
    wrapper.vm.validate();
    expect(wrapper.vm.formState).toBe("error");
    expect(wrapper.vm.invalid).toBe(true);
  });
});
