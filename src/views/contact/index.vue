<template>
  <section class="container contact">
    <div class="columns is-vcentered is-desktop">
      <div class="column">
        <div class="columns">
          <div class="column is-two-thirds is-offset-1">
            <div class="has-text-left has-text-grey-light is-unselectable">
              <h1 class="title is-1 is-spaced">
                <span class="has-underline">
                  {{ $t("contact.title") }}
                </span>
              </h1>
              <p class="is-size-5 block is-family-secondary">
                {{ $t("contact.subtitle") }}
              </p>
              <i18n-t
                class="is-size-5 is-family-secondary block"
                keypath="contact.description"
                tag="p"
              >
                <template v-slot:email>
                  <a :href="email" class="has-text-primary-light fancy">
                    <span class="content">{{ $t("contact.email-link") }}</span>
                  </a>
                </template>
              </i18n-t>
            </div>
            <!-- social proof here -->
          </div>
          <div class="column"></div>
        </div>
      </div>
      <div class="column">
        <article class="message" :class="valid ? 'is-primary' : 'is-danger'">
          <div class="message-body">
            <!--FORM (stays mounted during loading so submitted state is preserved)-->
            <StepForm
              v-if="!submitError"
              :key="formKey"
              honeypot
              :questions="questions"
              @form:submit="submitContactForm"
              @form:validate="onValidate"
            >
              <template v-if="loading">
                <p class="mb-3 is-family-secondary">
                  {{ $t("contact.loading") }}
                </p>
                <button class="button is-loading is-text is-large"></button>
              </template>
              <span v-else>{{ $t("contact.thanks") }}</span>
            </StepForm>
            <!--ERROR STATE-->
            <div v-else>
              <p class="mb-3 is-family-secondary has-text-danger-light">
                {{ $t("contact.error") }}
              </p>
              <button class="button is-text" @click="retrySubmission">
                {{ $t("contact.retry") }}
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import StepForm from "@/components/ui/StepForm.vue";
import { useSubmit } from "@/shared/composables/useSubmit";

defineOptions({ name: "ContactPage" });

const { loading, submitError, formKey, submit, retry } = useSubmit();

const valid = ref(true);
const email = "mailto:jfbonillago@gmail.com";

const questions = [
  { label: "contact.subject", name: "_subject" },
  { label: "contact.details", name: "message" },
  { label: "contact.name", name: "name" },
  { label: "contact.email", name: "email", type: "email" },
];

function submitContactForm(data: Record<string, string>): void {
  submit(data);
}

function retrySubmission(): void {
  retry();
}

function onValidate(isValid: boolean): void {
  valid.value = isValid;
}

defineExpose({
  get loading() {
    return loading.value;
  },
  get submitError() {
    return submitError.value;
  },
  get formKey() {
    return formKey.value;
  },
  submit,
  retrySubmission,
});
</script>

<style lang="scss" scoped>
.message {
  transition: border-color 0.33s ease, background-color 0.33s ease,
    color 0.33s ease;
}
</style>
