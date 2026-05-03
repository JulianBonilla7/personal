<template>
  <div class="navbar-start">
    <router-link
      v-for="entry in enabledNav"
      :key="entry.path"
      class="navbar-item"
      :to="entry.path"
    >
      <font-awesome-icon pull="left" fixed-width :icon="entry.icon" />
      <span>
        {{ $t(entry.i18nKey) }}
      </span>
    </router-link>
  </div>
</template>

<script>
import { NAV_MANIFEST } from "@/shared/constants/navigation";

export default {
  name: "MainMenu",
  computed: {
    enabledNav() {
      return NAV_MANIFEST.filter((entry) => entry.enabled);
    },
  },
};
</script>

<style lang="scss" scoped>
.router-link-exact-active {
  color: $primary;
  border-bottom: 2px solid $primary;
}
a.navbar-item:focus {
  background-color: #292929;
}
</style>
