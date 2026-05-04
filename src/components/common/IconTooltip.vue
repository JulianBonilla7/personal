<template>
  <tippy-component
    :content="$t(`skills.${text}`)"
    arrow
    :delay="[300, 0]"
    animation="scale"
    aria="describedby"
  >
    <template #trigger>
      <span
        class="icon is-large"
        tabindex="0"
        :aria-label="$t('skills.' + text)"
      >
        <font-awesome-icon
          v-if="type === 'fa'"
          :icon="icon"
          size="2x"
        ></font-awesome-icon>
        <i v-else class="is-size-3" :class="icon"></i>
      </span>
    </template>
  </tippy-component>
</template>

<script>
export default {
  name: "IconTooltip",
  // emits: none — display-only component
  props: {
    size: {
      type: String,
      default: "large",
    },
    text: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      default: "devicon",
      validator: (value) => ["fa", "devicon"].includes(value),
    },
    icon: {
      type: [String, Array, Object],
      required: true,
    },
  },
};
</script>

<style lang="scss" scoped>
.icon {
  i,
  svg {
    transition: transform 0.3s ease-out, color 0.3s ease-out;
    cursor: pointer;
    &:hover,
    &:focus {
      transform: scale(1.5);
      color: $primary;
    }
  }
}
</style>
