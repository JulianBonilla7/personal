import { expect } from "chai";
import { shallowMount } from "@vue/test-utils";
import ContactPage from "@/views/contact/index.vue";
import i18n from "@/i18n";
import {
  FORMSPREE_ENDPOINT,
  FIELD_MAX_LENGTHS,
} from "@/shared/constants/config";

const sampleData = {
  name: "Alice",
  email: "alice@example.com",
  message: "Hello there",
  _subject: "Test subject",
};

function mountContact(httpOverride) {
  const wrapper = shallowMount(ContactPage, {
    global: {
      plugins: [i18n],
      stubs: { StepForm: true, "i18n-t": true },
      mocks: { $t: (key) => key },
    },
  });
  if (httpOverride) {
    wrapper.vm._http = httpOverride;
  }
  return wrapper;
}

// ── Formspree URL ──────────────────────────────────────────────────────────────

describe("ContactPage – Formspree URL", () => {
  it("initialises formURL from FORMSPREE_ENDPOINT constant", () => {
    const wrapper = mountContact();
    expect(wrapper.vm.formURL).to.equal(FORMSPREE_ENDPOINT);
  });

  it("sends to FORMSPREE_ENDPOINT during submission", async () => {
    let capturedUrl;
    const wrapper = mountContact((url) => {
      capturedUrl = url;
      return Promise.resolve({ status: 200 });
    });
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(capturedUrl).to.equal(FORMSPREE_ENDPOINT);
  });
});

// ── Loading state ─────────────────────────────────────────────────────────────

describe("ContactPage – loading state", () => {
  it("sets loading true immediately when sendEmail is called", async () => {
    let resolveHttp;
    const wrapper = mountContact(
      () =>
        new Promise((res) => {
          resolveHttp = res;
        })
    );
    const promise = wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.loading).to.be.true;
    resolveHttp({ status: 200 });
    await promise;
  });

  it("resets loading to false after a successful submission", async () => {
    const wrapper = mountContact(() => Promise.resolve({ status: 200 }));
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.loading).to.be.false;
  });

  it("resets loading to false even when the submission fails", async () => {
    const wrapper = mountContact(() =>
      Promise.reject(new Error("Network error"))
    );
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.loading).to.be.false;
  });
});

// ── Success state ─────────────────────────────────────────────────────────────

describe("ContactPage – success state", () => {
  it("leaves submitError false and formKey unchanged after a successful submission", async () => {
    const wrapper = mountContact(() => Promise.resolve({ status: 200 }));
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.submitError).to.be.false;
    // formKey must NOT change on success — the form stays mounted so the
    // confirmation message (submitted=true) remains visible to the user.
    expect(wrapper.vm.formKey).to.equal(0);
  });
});

// ── Error state ───────────────────────────────────────────────────────────────

describe("ContactPage – error state", () => {
  it("sets submitError true when the HTTP call rejects", async () => {
    const wrapper = mountContact(() =>
      Promise.reject(new Error("Network error"))
    );
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.submitError).to.be.true;
  });

  it("clears submitError at the start of a new sendEmail call", async () => {
    const wrapper = mountContact(() => Promise.resolve({ status: 200 }));
    wrapper.vm.submitError = true;
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(wrapper.vm.submitError).to.be.false;
  });
});

// ── Retry path ────────────────────────────────────────────────────────────────

describe("ContactPage – retrySubmission", () => {
  it("resets submitError to false", () => {
    const wrapper = mountContact();
    wrapper.vm.submitError = true;
    wrapper.vm.retrySubmission();
    expect(wrapper.vm.submitError).to.be.false;
  });

  it("increments formKey so StepForm re-mounts fresh", () => {
    const wrapper = mountContact();
    const before = wrapper.vm.formKey;
    wrapper.vm.retrySubmission();
    expect(wrapper.vm.formKey).to.equal(before + 1);
  });
});

// ── Input hardening ───────────────────────────────────────────────────────────

describe("ContactPage – input hardening", () => {
  it("trims leading and trailing whitespace from all fields", async () => {
    let sent;
    const wrapper = mountContact((url, data) => {
      sent = data;
      return Promise.resolve({ status: 200 });
    });
    await wrapper.vm.sendEmail({
      name: "  Alice  ",
      email: "  alice@example.com  ",
      message: "  Hello  ",
      _subject: "  Test  ",
    });
    expect(sent.name).to.equal("Alice");
    expect(sent.email).to.equal("alice@example.com");
    expect(sent.message).to.equal("Hello");
    expect(sent._subject).to.equal("Test");
  });

  it("truncates name to FIELD_MAX_LENGTHS.name characters", async () => {
    let sent;
    const wrapper = mountContact((url, data) => {
      sent = data;
      return Promise.resolve({ status: 200 });
    });
    await wrapper.vm.sendEmail({
      ...sampleData,
      name: "a".repeat(FIELD_MAX_LENGTHS.name + 50),
    });
    expect(sent.name.length).to.equal(FIELD_MAX_LENGTHS.name);
  });

  it("truncates email to FIELD_MAX_LENGTHS.email characters", async () => {
    let sent;
    const wrapper = mountContact((url, data) => {
      sent = data;
      return Promise.resolve({ status: 200 });
    });
    const longEmail = "a".repeat(FIELD_MAX_LENGTHS.email + 50);
    await wrapper.vm.sendEmail({ ...sampleData, email: longEmail });
    expect(sent.email.length).to.equal(FIELD_MAX_LENGTHS.email);
  });

  it("truncates message to FIELD_MAX_LENGTHS.message characters", async () => {
    let sent;
    const wrapper = mountContact((url, data) => {
      sent = data;
      return Promise.resolve({ status: 200 });
    });
    await wrapper.vm.sendEmail({
      ...sampleData,
      message: "x".repeat(FIELD_MAX_LENGTHS.message + 100),
    });
    expect(sent.message.length).to.equal(FIELD_MAX_LENGTHS.message);
  });

  it("passes through short fields without modification", async () => {
    let sent;
    const wrapper = mountContact((url, data) => {
      sent = data;
      return Promise.resolve({ status: 200 });
    });
    await wrapper.vm.sendEmail({ ...sampleData });
    expect(sent.name).to.equal(sampleData.name);
    expect(sent.email).to.equal(sampleData.email);
    expect(sent.message).to.equal(sampleData.message);
  });
});
