import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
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

// Build a minimal Response-like object that the defaultHttp lambda is happy with.
function okResponse() {
  return Promise.resolve({ ok: true, status: 200 });
}

function failResponse() {
  return Promise.reject(new Error("Network error"));
}

function mountContact() {
  return shallowMount(ContactPage, {
    global: {
      plugins: [i18n],
      stubs: { StepForm: true, "i18n-t": true },
    },
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(okResponse));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ── Formspree URL ──────────────────────────────────────────────────────────────

describe("ContactPage – Formspree URL", () => {
  it("sends to FORMSPREE_ENDPOINT during submission", async () => {
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    const mockedFetch = vi.mocked(globalThis.fetch);
    expect(mockedFetch).toHaveBeenCalledOnce();
    const calledUrl = mockedFetch.mock.calls[0][0];
    expect(calledUrl).toBe(FORMSPREE_ENDPOINT);
  });
});

// ── Loading state ─────────────────────────────────────────────────────────────

describe("ContactPage – loading state", () => {
  it("sets loading true immediately when submit is called", async () => {
    let resolveFetch!: (value: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((res) => {
            resolveFetch = res;
          })
      )
    );
    const wrapper = mountContact();
    const promise = wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.loading).toBe(true);
    resolveFetch({ ok: true, status: 200 } as unknown as Response);
    await promise;
  });

  it("resets loading to false after a successful submission", async () => {
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.loading).toBe(false);
  });

  it("resets loading to false even when the submission fails", async () => {
    vi.stubGlobal("fetch", vi.fn(failResponse));
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.loading).toBe(false);
  });
});

// ── Success state ─────────────────────────────────────────────────────────────

describe("ContactPage – success state", () => {
  it("leaves submitError false and formKey unchanged after a successful submission", async () => {
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.submitError).toBe(false);
    // formKey must NOT change on success — the form stays mounted so the
    // confirmation message (submitted=true) remains visible to the user.
    expect(wrapper.vm.formKey).toBe(0);
  });
});

// ── Error state ───────────────────────────────────────────────────────────────

describe("ContactPage – error state", () => {
  it("sets submitError true when the HTTP call rejects", async () => {
    vi.stubGlobal("fetch", vi.fn(failResponse));
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.submitError).toBe(true);
  });

  it("clears submitError at the start of a new submission call", async () => {
    // First call fails → submitError true
    vi.stubGlobal("fetch", vi.fn(failResponse));
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.submitError).toBe(true);
    // Second call succeeds → submitError cleared
    vi.stubGlobal("fetch", vi.fn(okResponse));
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.submitError).toBe(false);
  });
});

// ── Retry path ────────────────────────────────────────────────────────────────

describe("ContactPage – retrySubmission", () => {
  it("resets submitError to false", async () => {
    vi.stubGlobal("fetch", vi.fn(failResponse));
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(wrapper.vm.submitError).toBe(true);
    wrapper.vm.retrySubmission();
    expect(wrapper.vm.submitError).toBe(false);
  });

  it("increments formKey", async () => {
    vi.stubGlobal("fetch", vi.fn(failResponse));
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    wrapper.vm.retrySubmission();
    expect(wrapper.vm.formKey).toBe(1);
  });
});

// ── Field sanitisation ────────────────────────────────────────────────────────

describe("ContactPage – field sanitisation", () => {
  function captureBody() {
    let body!: Record<string, string>;
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: string, init: RequestInit) => {
        body = JSON.parse(init.body as string) as Record<string, string>;
        return okResponse();
      })
    );
    return { getBody: () => body };
  }

  it("trims leading/trailing whitespace from subject", async () => {
    const { getBody } = captureBody();
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData, _subject: "  Test  " });
    expect(getBody()._subject).toBe("Test");
  });

  it("truncates name to FIELD_MAX_LENGTHS.name characters", async () => {
    const { getBody } = captureBody();
    const wrapper = mountContact();
    await wrapper.vm.submit({
      ...sampleData,
      name: "a".repeat(FIELD_MAX_LENGTHS.name + 50),
    });
    expect(getBody().name.length).toBe(FIELD_MAX_LENGTHS.name);
  });

  it("truncates email to FIELD_MAX_LENGTHS.email characters", async () => {
    const { getBody } = captureBody();
    const wrapper = mountContact();
    await wrapper.vm.submit({
      ...sampleData,
      email: "a".repeat(FIELD_MAX_LENGTHS.email + 50),
    });
    expect(getBody().email.length).toBe(FIELD_MAX_LENGTHS.email);
  });

  it("truncates message to FIELD_MAX_LENGTHS.message characters", async () => {
    const { getBody } = captureBody();
    const wrapper = mountContact();
    await wrapper.vm.submit({
      ...sampleData,
      message: "x".repeat(FIELD_MAX_LENGTHS.message + 100),
    });
    expect(getBody().message.length).toBe(FIELD_MAX_LENGTHS.message);
  });

  it("passes through short fields without modification", async () => {
    const { getBody } = captureBody();
    const wrapper = mountContact();
    await wrapper.vm.submit({ ...sampleData });
    expect(getBody().name).toBe(sampleData.name);
    expect(getBody().email).toBe(sampleData.email);
    expect(getBody().message).toBe(sampleData.message);
  });
});
