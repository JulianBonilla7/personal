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
                class="is-size-5 is-family-secondary"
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
            <!--FORM-->
            <StepForm
              v-if="!submitError"
              :key="formKey"
              honeypot
              :questions="questions"
              @form:submit="submitContactForm"
              @form:validate="onValidate"
            >
              <span>{{ $t("contact.thanks") }}</span>
            </StepForm>
            <!--LOADING STATE-->
            <div v-if="loading">
              <p class="mb-3 is-family-secondary">
                {{ $t("contact.loading") }}
              </p>
              <button class="button is-loading is-text is-large"></button>
            </div>
            <!--ERROR STATE-->
            <div v-if="submitError">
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

<script>
import * as axios from "axios";
import {
  FORMSPREE_ENDPOINT,
  FIELD_MAX_LENGTHS,
} from "@/shared/constants/config";

import { I18nT } from "vue-i18n";
import StepForm from "@/components/ui/StepForm.vue";

export default {
  name: "ContactPage",
  components: {
    I18nT,
    StepForm,
  },
  methods: {
    submitContactForm(data) {
      this.sendEmail(data);
    },
    onValidate(isValid) {
      this.valid = isValid;
    },
    _http(url, data) {
      return axios.post(url, data);
    },
    async sendEmail(rawData) {
      const trimField = (val, max) =>
        typeof val === "string" ? val.trim().slice(0, max) : val;

      const data = {
        ...rawData,
        name: trimField(rawData.name, FIELD_MAX_LENGTHS.name),
        email: trimField(rawData.email, FIELD_MAX_LENGTHS.email),
        message: trimField(rawData.message, FIELD_MAX_LENGTHS.message),
        _subject: trimField(rawData._subject, FIELD_MAX_LENGTHS.subject),
      };

      this.loading = true;
      this.submitError = false;
      try {
        await this._http(this.formURL, data);
        this.formKey += 1;
      } catch (err) {
        void err;
        this.submitError = true;
      } finally {
        this.loading = false;
      }
    },
    retrySubmission() {
      this.submitError = false;
      this.formKey += 1;
    },
  },
  data() {
    return {
      formURL: FORMSPREE_ENDPOINT,
      loading: false,
      valid: true,
      submitError: false,
      formKey: 0,
      email: "mailto:jfbonillago@gmail.com",
      questions: [
        {
          label: "contact.subject",
          name: "_subject",
        },
        {
          label: "contact.details",
          name: "message",
        },
        {
          label: "contact.name",
          name: "name",
        },
        {
          label: "contact.email",
          name: "email",
          type: "email",
        },
      ],
    };
  },
};
</script>

<style lang="scss" scoped>
.message {
  transition: border-color 0.33s ease, background-color 0.33s ease,
    color 0.33s ease;
}
</style>
