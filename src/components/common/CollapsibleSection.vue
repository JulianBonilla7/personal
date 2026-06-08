<template>
  <div class="collapse-container">
    <button
      type="button"
      class="fancy block"
      :aria-expanded="String(open)"
      @click="toggle"
    >
      <span class="content is-flex is-align-items-center">
        <font-awesome-icon
          class="mr-2"
          :icon="open ? 'chevron-up' : 'chevron-down'"
        ></font-awesome-icon>
        {{ $t(open ? hide : show) }}
      </span>
    </button>
    <transition name="slide-up">
      <slot v-if="open"></slot>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

defineProps<{ show: string; hide: string }>();

const open = ref(false);

function toggle(): void {
  open.value = !open.value;
}
</script>

<style scoped>
button.fancy {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  cursor: pointer;
  color: inherit;
  margin-bottom: 0.75rem;
}

button.fancy:hover {
  color: hsl(
    var(--bulma-info-h),
    var(--bulma-info-s),
    var(--bulma-info-light-l)
  );
}
</style>
