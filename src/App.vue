<template>
  <div id="app" class="hero is-fullheight is-dark is-bold">
    <header class="hero-head">
      <AppHeader />
    </header>
    <main class="hero-body">
      <router-view v-slot="{ Component }">
        <transition :name="transitionName" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <footer class="hero-foot">
      <SocialMedia />
    </footer>
  </div>
</template>

<script setup lang="ts">
import AppHeader from "@/components/layout/AppHeader.vue";
import SocialMedia from "@/components/ui/SocialMedia.vue";
import { useRouteTransition } from "@/shared/composables/useRouteTransition";

const { transitionName } = useRouteTransition();
</script>

<style lang="scss">
@import "@/styles/index.scss";

#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
}
</style>
