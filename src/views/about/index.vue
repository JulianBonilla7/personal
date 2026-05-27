<template>
  <section class="container about">
    <div class="columns is-centered">
      <div class="column is-half">
        <h1 class="title is-size-1">
          <span class="has-underline">
            {{ $t("about.title") }}
          </span>
        </h1>
        <CollapsibleSection show="common.more" hide="common.less">
          <div class="box has-text-left has-background-dark">
            <i18n-t
              keypath="about.description"
              tag="p"
              class="pre-formatted is-family-secondary is-size-6 has-text-grey-light"
            >
              <template v-slot:cv>
                <a
                  :href="url"
                  class="has-text-primary-light fancy"
                  target="_blank"
                >
                  <span class="content">{{ $t("about.cv") }}</span>
                </a>
              </template>
            </i18n-t>
          </div>
        </CollapsibleSection>
      </div>
    </div>
    <div class="columns is-desktop">
      <div class="column">
        <h2 class="is-size-3 title">
          <span class="has-underline">
            {{ $t("about.skills") }}
          </span>
        </h2>
        <h3 class="is-size-6 subtitle is-family-secondary has-text-grey-light">
          {{ $t("about.instructions") }}
        </h3>
        <dl class="skills">
          <template v-for="category in skills" :key="category.id">
            <div class="block">
              <dt class="is-size-6">
                <span>
                  {{ $t(`about.${category.level}`) }}
                </span>
              </dt>
              <dd
                v-for="skill in category.items"
                :key="skill.key"
                class="skill has-text-grey-light"
              >
                <IconTooltip
                  :text="skill.key"
                  :type="skill.type"
                  :icon="skill.icon"
                />
              </dd>
            </div>
          </template>
        </dl>
      </div>
      <div class="column">
        <h2 class="is-size-3 title">
          <span class="has-underline">
            {{ $t("about.experience") }}
          </span>
        </h2>
        <Timeline :items="experience" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import CollapsibleSection from "@/components/common/CollapsibleSection.vue";
import IconTooltip from "@/components/common/IconTooltip.vue";
import Timeline from "@/components/common/TimelineCard.vue";

import experience from "@/shared/constants/experience";
import skills from "@/shared/constants/skills";
import { useLocale } from "@/shared/composables/useLocale";

defineOptions({ name: "AboutPage" });

const { locale } = useLocale();

const resumeEn =
  "https://drive.google.com/file/d/19D7D-ZwgO9eULpD8FXgfsn-H_ZZQNOz6/view?usp=sharing";
const resumeEs =
  "https://drive.google.com/file/d/1uKt5NdB0QVrpBMOShA1AVT01LkUwNrGo/view?usp=sharing";

const url = computed(() => (locale.value === "es" ? resumeEs : resumeEn));
</script>

<style lang="scss" scoped>
dd {
  display: inline-block;
}
.pre-formatted {
  white-space: pre-wrap;
}
// Bulma 1.x .block margin-bottom is not applying inside dl; ensure each
// skill category has adequate separation between the heading and icons.
.skills .block {
  margin-bottom: 1.5rem;
}
</style>
