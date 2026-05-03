import { expect } from "chai";
import { shallowMount } from "@vue/test-utils";
import BurgerMenu from "@/components/ui/BurgerMenu.vue";

describe("BurgerMenu", () => {
  it("renders a <button> element", () => {
    const wrapper = shallowMount(BurgerMenu);
    expect(wrapper.element.tagName).to.equal("BUTTON");
  });

  it("has aria-expanded='false' on initial render", () => {
    const wrapper = shallowMount(BurgerMenu);
    expect(wrapper.attributes("aria-expanded")).to.equal("false");
  });

  it("sets aria-expanded to 'true' after click", async () => {
    const wrapper = shallowMount(BurgerMenu);
    await wrapper.trigger("click");
    expect(wrapper.attributes("aria-expanded")).to.equal("true");
  });

  it("toggles aria-expanded back to 'false' on second click", async () => {
    const wrapper = shallowMount(BurgerMenu);
    await wrapper.trigger("click");
    await wrapper.trigger("click");
    expect(wrapper.attributes("aria-expanded")).to.equal("false");
  });

  it("sets aria-controls to the target prop value", () => {
    const wrapper = shallowMount(BurgerMenu, {
      propsData: { target: "nav-menu" },
    });
    expect(wrapper.attributes("aria-controls")).to.equal("nav-menu");
  });
});
