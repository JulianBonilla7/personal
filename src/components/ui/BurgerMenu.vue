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

<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(defineProps<{ target?: string }>(), { target: "" });

const isActive = ref(false);

function triggerMenu(): void {
  isActive.value = !isActive.value;
  if (props.target) {
    const el = document.getElementById(props.target);
    if (el) el.classList.toggle("is-active");
  }
}
</script>
