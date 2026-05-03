<template>
  <div class="collapse-container">
    <button
      type="button"
      class="has-text-info-light fancy block"
      :aria-expanded="String(open)"
      @click="toggle"
    >
      <span class="content is-flex is-align-items-center">
        <font-awesome-icon class="mr-2" :icon="icon"></font-awesome-icon>
        {{ label }}
      </span>
    </button>
    <transition name="slide-up">
      <slot v-if="open"></slot>
    </transition>
  </div>
</template>

<script>
export default {
  name: "CollapsibleSection",
  props: {
    show: {
      type: String,
      required: true,
    },
    hide: {
      type: String,
      required: true,
    },
  },
  computed: {
    label() {
      const label = this.open ? this.hide : this.show;
      return this.$i18n.t(label);
    },
    icon() {
      return this.open ? "chevron-up" : "chevron-down";
    },
  },
  data() {
    return { open: false };
  },
  methods: {
    toggle() {
      this.open = !this.open;
    },
  },
};
</script>

<style scoped>
button.fancy {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
  color: inherit;
}
</style>
