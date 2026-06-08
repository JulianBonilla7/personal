<template>
  <div class="navbar-start">
    <router-link
      v-for="entry in enabledNav"
      :key="entry.path"
      class="navbar-item"
      :to="entry.path"
    >
      <font-awesome-icon fixed-width :icon="entry.icon" />
      <span>
        {{ $t(entry.i18nKey) }}
      </span>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

const enabledNav = computed(() =>
  NAV_MANIFEST.filter((entry) => entry.enabled)
);
</script>

<style lang="scss" scoped>
.router-link-exact-active {
  color: $primary;
  border-bottom: 2px solid $primary;
}
a.navbar-item:focus {
  background-color: #292929;
}
// Bulma 1.x added gap: 0.75rem to .navbar-item (see docs/bulma-1x-upgrade.md §5.1)
.navbar-item {
  gap: 0.4rem;
}
</style>
