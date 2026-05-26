import { describe, it, expect } from "vitest";
import { shallowMount } from "@vue/test-utils";
import BurgerMenu from "@/components/ui/BurgerMenu.vue";

describe("BurgerMenu", () => {
  it("renders a <button> element", () => {
    const wrapper = shallowMount(BurgerMenu);
    expect(wrapper.element.tagName).toBe("BUTTON");
  });

  it("has aria-expanded='false' on initial render", () => {
    const wrapper = shallowMount(BurgerMenu);
    expect(wrapper.attributes("aria-expanded")).toBe("false");
  });

  it("sets aria-expanded to 'true' after click", async () => {
    const wrapper = shallowMount(BurgerMenu);
    await wrapper.trigger("click");
    expect(wrapper.attributes("aria-expanded")).toBe("true");
  });

  it("toggles aria-expanded back to 'false' on second click", async () => {
    const wrapper = shallowMount(BurgerMenu);
    await wrapper.trigger("click");
    await wrapper.trigger("click");
    expect(wrapper.attributes("aria-expanded")).toBe("false");
  });

  it("sets aria-controls to the target prop value", () => {
    const wrapper = shallowMount(BurgerMenu, {
      props: { target: "nav-menu" },
    });
    expect(wrapper.attributes("aria-controls")).toBe("nav-menu");
  });
});
