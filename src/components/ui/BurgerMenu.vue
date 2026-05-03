<template>
  <button
    class="navbar-burger burger has-text-light"
    :class="{ 'is-active': isActive }"
    type="button"
    aria-label="menu"
    :aria-expanded="String(isActive)"
    :aria-controls="target"
    @click="triggerMenu"
  >
    <span aria-hidden="true"></span>
    <span aria-hidden="true"></span>
    <span aria-hidden="true"></span>
  </button>
</template>

<script>
export default {
  name: "BurgerMenu",
  props: {
    target: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      isActive: false,
    };
  },
  methods: {
    triggerMenu() {
      this.isActive = !this.isActive;
      if (this.target) {
        const $target = document.querySelector(`#${this.target}`);
        if ($target) $target.classList.toggle("is-active");
      }
    },
  },
};
</script>
