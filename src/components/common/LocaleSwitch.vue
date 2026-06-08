<template>
  <div class="field locale-switch">
    <div class="control has-icons-left">
      <div class="select is-small is-primary">
        <label for="language-select" class="is-sr-only">{{
          $t("current-language")
        }}</label>
        <select
          id="language-select"
          :value="locale"
          @change="setLocale(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="(lang, i) in langs" :key="`Lang${i}`" :value="lang">
            {{ $t(`lang.${lang}`) }}
          </option>
        </select>
      </div>
      <div class="icon is-small is-left has-text-primary">
        <font-awesome-icon icon="globe"></font-awesome-icon>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLocale } from "@/shared/composables/useLocale";

const { langs, locale, setLocale } = useLocale();
</script>

<style lang="scss" scoped>
@use "sass:color";
.locale-switch {
  display: inline-block;
}
.select {
  &:not(.is-multiple):not(.is-loading):hover::after {
    // color.adjust replaces the deprecated darken() built-in
    border-color: color.adjust($primary, $lightness: -5%);
  }
  &:hover select {
    color: white;
  }
  select {
    text-align: center;
    text-align-last: center;
    background: transparent;
    color: rgba(255, 255, 255, 0.7);
  }
}
option {
  color: initial;
}
</style>
