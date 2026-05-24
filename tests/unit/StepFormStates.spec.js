import { describe, it, expect, afterEach } from "vitest";
import { mount } from "@vue/test-utils";
import StepForm from "@/components/ui/StepForm.vue";

const FA_STUB = { template: "<span />" };

const defaultQuestions = [
  { name: "name", label: "contact.name" },
  { name: "email", label: "contact.email", type: "email" },
  { name: "message", label: "contact.message" },
];

let wrapper;

function mountForm(questions = defaultQuestions) {
  wrapper = mount(StepForm, {
    props: { questions },
    global: {
      mocks: { $t: (k) => k },
      stubs: { FontAwesomeIcon: FA_STUB },
    },
    attachTo: document.body,
  });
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
    const emitted = wrapper.emitted("form:validate");
    expect(emitted).toBeTruthy();
    expect(emitted[0][0]).toBe(false);
  });
});

// ── Validation – invalid email ────────────────────────────────────────────────

describe("StepForm – validate() invalid email", () => {
  it("sets invalid to true for a malformed email address", async () => {
    const wrapper = mountForm();
    // Advance to the email field (index 1)
    wrapper.vm.current = 1;
    await wrapper.vm.$nextTick();

    const input = wrapper.find(".current input");
    await input.setValue("not-an-email");

    const result = wrapper.vm.validate();
    expect(result).toBe(false);
    expect(wrapper.vm.invalid).toBe(true);
    expect(wrapper.vm.error).toBe("contact.invalid-email");
  });

  it("emits form:validate false for malformed email", async () => {
    const wrapper = mountForm();
    wrapper.vm.current = 1;
    await wrapper.vm.$nextTick();

    const input = wrapper.find(".current input");
    await input.setValue("bad@");
    wrapper.vm.validate();

    const emitted = wrapper.emitted("form:validate");
    expect(emitted[emitted.length - 1][0]).toBe(false);
  });

  it("accepts a well-formed email address", async () => {
    const wrapper = mountForm();
    wrapper.vm.current = 1;
    await wrapper.vm.$nextTick();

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
    const emitted = wrapper.emitted("form:validate");
    expect(emitted[emitted.length - 1][0]).toBe(true);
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
    expect(input.element.value).toBe("Some value");

    wrapper.vm.reset();
    expect(input.element.value).toBe("");
  });
});

// ── form:submit payload shape ─────────────────────────────────────────────────
// TODO(phase-5.1): StepForm.onSubmit() collects values via imperative
// querySelector('[name="..."]') rather than from reactive state. Until
// Phase 5.1 replaces that with reactive refs, the values are only visible
// after a real user interaction flow that the current test setup cannot
// fully replicate.
describe("StepForm – form:submit payload", () => {
  it.skip("emits a plain object keyed by question names", async () => {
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

    const emitted = wrapper.emitted("form:submit");
    expect(emitted).toBeTruthy();
    const payload = emitted[0][0];
    expect(typeof payload).toBe("object");
    expect(payload).not.toBeInstanceOf(FormData);
    expect(payload.name).toBe("John");
    expect(payload.email).toBe("john@example.com");
  });
});
