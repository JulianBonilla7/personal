import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import { createRouter, createMemoryHistory } from "vue-router";

import { useRouteTransition } from "@/shared/composables/useRouteTransition";
import { useLocale } from "@/shared/composables/useLocale";
import { useSubmit } from "@/shared/composables/useSubmit";
import { FORMSPREE_ENDPOINT } from "@/shared/constants/config";

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Mount a composable inside a minimal component and return the result. */
function withSetup<T>(
  composable: () => T,
  mountOptions: Parameters<typeof mount>[1] = {}
): T {
  let result!: T;
  const TestComponent = {
    template: "<div />",
    setup() {
      result = composable();
      return {};
    },
  };
  mount(TestComponent, mountOptions);
  return result;
}

let wrapperToUnmount: VueWrapper | null = null;
afterEach(() => {
  wrapperToUnmount?.unmount();
  wrapperToUnmount = null;
});

function withSetupTracked<T>(
  composable: () => T,
  mountOptions: Parameters<typeof mount>[1] = {}
): T {
  let result!: T;
  const TestComponent = {
    template: "<div />",
    setup() {
      result = composable();
      return {};
    },
  };
  wrapperToUnmount = mount(TestComponent, mountOptions);
  return result;
}

// ── useRouteTransition ────────────────────────────────────────────────────────

function makeRouter(initialPath = "/") {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/",
        name: "Home",
        component: { template: "<div />" },
        meta: { order: 1 },
      },
      {
        path: "/about",
        name: "About",
        component: { template: "<div />" },
        meta: { order: 2 },
      },
      {
        path: "/contact",
        name: "Contact",
        component: { template: "<div />" },
        meta: { order: 3 },
      },
    ],
  });
  router.push(initialPath);
  return router;
}

describe("useRouteTransition – initial state", () => {
  it("returns 'slide' as the initial transitionName", async () => {
    const router = makeRouter("/");
    await router.isReady();
    const result = withSetup(() => useRouteTransition(), {
      global: { plugins: [router] },
    });
    expect(result.transitionName.value).toBe("slide");
  });
});

describe("useRouteTransition – navigation direction", () => {
  it("returns 'slide-right' when navigating to a higher-order route", async () => {
    const router = makeRouter("/");
    await router.isReady();
    const result = withSetupTracked(() => useRouteTransition(), {
      global: { plugins: [router] },
    });
    await router.push("/about"); // order 2 > 1
    await nextTick();
    expect(result.transitionName.value).toBe("slide-right");
  });

  it("returns 'slide-left' when navigating to a lower-order route", async () => {
    const router = makeRouter("/contact");
    await router.isReady();
    const result = withSetupTracked(() => useRouteTransition(), {
      global: { plugins: [router] },
    });
    await router.push("/"); // order 1 < 3
    await nextTick();
    expect(result.transitionName.value).toBe("slide-left");
  });

  it("does not change transitionName when order is undefined", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/a", component: { template: "<div />" } },
        { path: "/b", component: { template: "<div />" } },
      ],
    });
    await router.push("/a");
    await router.isReady();
    const result = withSetupTracked(() => useRouteTransition(), {
      global: { plugins: [router] },
    });
    await router.push("/b");
    await nextTick();
    // No meta.order on either route — transitionName stays at initial 'slide'
    expect(result.transitionName.value).toBe("slide");
  });
});

// ── useLocale ─────────────────────────────────────────────────────────────────

describe("useLocale – shape", () => {
  it("returns a non-empty langs array", () => {
    const { langs } = useLocale();
    expect(Array.isArray(langs)).toBe(true);
    expect(langs.length).toBeGreaterThan(0);
  });

  it("returns locale as a ref with a string value", () => {
    const { locale } = useLocale();
    expect(typeof locale.value).toBe("string");
  });
});

describe("useLocale – setLocale", () => {
  let savedLocale: string;

  beforeEach(() => {
    savedLocale = useLocale().locale.value;
  });

  afterEach(() => {
    useLocale().setLocale(savedLocale);
  });

  it("updates locale.value to the target code", () => {
    const { locale, setLocale } = useLocale();
    setLocale("es");
    expect(locale.value).toBe("es");
  });

  it("sets document.documentElement[lang] to the target code", () => {
    const { setLocale } = useLocale();
    setLocale("pt");
    expect(document.documentElement.getAttribute("lang")).toBe("pt");
  });
});

// ── useSubmit ─────────────────────────────────────────────────────────────────

const sampleData = {
  name: "Alice",
  email: "alice@example.com",
  message: "Hello there",
  _subject: "Test subject",
};

describe("useSubmit – initial state", () => {
  it("starts with loading false, submitError false, formKey 0", () => {
    const { loading, submitError, formKey } = useSubmit(
      FORMSPREE_ENDPOINT,
      () => Promise.resolve()
    );
    expect(loading.value).toBe(false);
    expect(submitError.value).toBe(false);
    expect(formKey.value).toBe(0);
  });
});

describe("useSubmit – loading state", () => {
  it("sets loading true immediately when submit is called", async () => {
    let resolve!: (value: unknown) => void;
    const http = () =>
      new Promise((r) => (resolve = r as (value: unknown) => void));
    const { loading, submit } = useSubmit(FORMSPREE_ENDPOINT, http);
    const pending = submit({ ...sampleData });
    expect(loading.value).toBe(true);
    resolve({});
    await pending;
  });

  it("resets loading to false after a successful submission", async () => {
    const { loading, submit } = useSubmit(FORMSPREE_ENDPOINT, () =>
      Promise.resolve()
    );
    await submit({ ...sampleData });
    expect(loading.value).toBe(false);
  });

  it("resets loading to false even when the submission fails", async () => {
    const { loading, submit } = useSubmit(FORMSPREE_ENDPOINT, () =>
      Promise.reject(new Error("network error"))
    );
    await submit({ ...sampleData });
    expect(loading.value).toBe(false);
  });
});

describe("useSubmit – error state", () => {
  it("sets submitError true when http rejects", async () => {
    const { submitError, submit } = useSubmit(FORMSPREE_ENDPOINT, () =>
      Promise.reject(new Error("fail"))
    );
    await submit({ ...sampleData });
    expect(submitError.value).toBe(true);
  });

  it("leaves submitError false on success", async () => {
    const { submitError, submit } = useSubmit(FORMSPREE_ENDPOINT, () =>
      Promise.resolve()
    );
    await submit({ ...sampleData });
    expect(submitError.value).toBe(false);
  });
});

describe("useSubmit – http call", () => {
  it("calls http with the configured url", async () => {
    let capturedUrl!: string;
    const http = (url: string): Promise<unknown> => {
      capturedUrl = url;
      return Promise.resolve();
    };
    const { submit } = useSubmit(FORMSPREE_ENDPOINT, http);
    await submit({ ...sampleData });
    expect(capturedUrl).toBe(FORMSPREE_ENDPOINT);
  });

  it("trims leading/trailing whitespace from string fields", async () => {
    let capturedData!: Record<string, unknown>;
    const http = (
      _url: string,
      data: Record<string, unknown>
    ): Promise<unknown> => {
      capturedData = data;
      return Promise.resolve();
    };
    const { submit } = useSubmit(FORMSPREE_ENDPOINT, http);
    await submit({
      name: "  Alice  ",
      email: "alice@example.com",
      message: "Hello",
      _subject: "Test",
    });
    expect(capturedData.name).toBe("Alice");
  });

  it("passes non-string fields through unchanged", async () => {
    let capturedData!: Record<string, unknown>;
    const http = (
      _url: string,
      data: Record<string, unknown>
    ): Promise<unknown> => {
      capturedData = data;
      return Promise.resolve();
    };
    const { submit } = useSubmit(FORMSPREE_ENDPOINT, http);
    await submit({ ...sampleData, extra: 42 });
    expect(capturedData.extra).toBe(42);
  });
});

describe("useSubmit – retry", () => {
  it("clears submitError and increments formKey", async () => {
    const { submitError, formKey, submit, retry } = useSubmit(
      FORMSPREE_ENDPOINT,
      () => Promise.reject(new Error("fail"))
    );
    await submit({ ...sampleData });
    expect(submitError.value).toBe(true);
    retry();
    expect(submitError.value).toBe(false);
    expect(formKey.value).toBe(1);
  });

  it("increments formKey on each retry call", () => {
    const { formKey, retry } = useSubmit(FORMSPREE_ENDPOINT, () =>
      Promise.resolve()
    );
    retry();
    retry();
    expect(formKey.value).toBe(2);
  });
});
