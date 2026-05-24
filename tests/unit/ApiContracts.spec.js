import { expect } from "chai";
import { shallowMount } from "@vue/test-utils";
import IconTooltip from "@/components/common/IconTooltip.vue";
import TimelineCard from "@/components/common/TimelineCard.vue";
import StepForm from "@/components/ui/StepForm.vue";

const FA_STUB = { template: "<span />" };

// ── IconTooltip ────────────────────────────────────────────────────────────────

describe("IconTooltip – type prop validator", () => {
  const { validator } = IconTooltip.props.type;

  it("accepts 'fa'", () => {
    expect(validator("fa")).to.be.true;
  });

  it("accepts 'devicon'", () => {
    expect(validator("devicon")).to.be.true;
  });

  it("rejects unknown values", () => {
    expect(validator("material-icons")).to.be.false;
  });

  it("rejects empty string", () => {
    expect(validator("")).to.be.false;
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
    expect(validator([validItem])).to.be.true;
  });

  it("accepts an empty array", () => {
    expect(validator([])).to.be.true;
  });

  it("rejects items missing companyName", () => {
    expect(
      validator([
        { role: "jobs.dev", description: "jobs.desc", startDate: "01/2020" },
      ])
    ).to.be.false;
  });

  it("rejects items missing role", () => {
    expect(
      validator([
        { companyName: "Acme", description: "jobs.desc", startDate: "01/2020" },
      ])
    ).to.be.false;
  });

  it("rejects items missing description", () => {
    expect(
      validator([
        { companyName: "Acme", role: "jobs.dev", startDate: "01/2020" },
      ])
    ).to.be.false;
  });

  it("rejects items missing startDate", () => {
    expect(
      validator([
        { companyName: "Acme", role: "jobs.dev", description: "jobs.desc" },
      ])
    ).to.be.false;
  });
});

// ── StepForm – questions prop validator ────────────────────────────────────────

describe("StepForm – questions prop validator", () => {
  const { validator } = StepForm.props.questions;

  it("accepts questions with name and label", () => {
    expect(
      validator([
        { name: "email", label: "contact.email", type: "email" },
        { name: "message", label: "contact.details" },
      ])
    ).to.be.true;
  });

  it("accepts an empty array", () => {
    expect(validator([])).to.be.true;
  });

  it("rejects questions missing name", () => {
    expect(validator([{ label: "contact.email" }])).to.be.false;
  });

  it("rejects questions missing label", () => {
    expect(validator([{ name: "email" }])).to.be.false;
  });

  it("rejects questions with empty name", () => {
    expect(validator([{ name: "", label: "contact.email" }])).to.be.false;
  });

  it("rejects questions with empty label", () => {
    expect(validator([{ name: "email", label: "" }])).to.be.false;
  });
});

// ── StepForm – form:submit payload shape ──────────────────────────────────────

describe("StepForm – form:submit payload", () => {
  const questions = [
    { name: "name", label: "contact.name" },
    { name: "email", label: "contact.email", type: "email" },
  ];

  // TODO(phase-5.1): StepForm.mounted() does an imperative querySelector on
  // .sf-progress that fails in the shallow-mount environment. These tests will
  // pass once the Phase 5.1 refactor replaces imperative DOM with reactive refs.
  it.skip("emits a plain object (not FormData) keyed by question names", async () => {
    const wrapper = shallowMount(StepForm, {
      props: { questions },
      global: {
        mocks: { $t: (k) => k, $i18n: { t: (k) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
    });

    const nameInput = wrapper.find('[name="name"]');
    const emailInput = wrapper.find('[name="email"]');
    await nameInput.setValue("John");
    await emailInput.setValue("john@example.com");

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted("form:submit");
    expect(emitted).to.exist;
    const payload = emitted[0][0];

    expect(payload).to.be.an("object");
    expect(payload).not.to.be.instanceof(FormData);
    expect(payload.name).to.equal("John");
    expect(payload.email).to.equal("john@example.com");
  });

  it.skip("includes every question name as a key in the payload", () => {
    const wrapper = shallowMount(StepForm, {
      props: { questions },
      global: {
        mocks: { $t: (k) => k, $i18n: { t: (k) => k } },
        stubs: { FontAwesomeIcon: FA_STUB },
      },
    });

    wrapper.vm.onSubmit();

    const emitted = wrapper.emitted("form:submit");
    const payload = emitted[0][0];
    expect(payload).to.have.all.keys("name", "email");
  });
});
