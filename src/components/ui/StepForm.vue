<template>
  <form
    id="theForm"
    class="simform"
    autocomplete="off"
    :class="{ 'show-next': isAnimating }"
  >
    <div class="simform-inner" :class="{ hide: submitted }">
      <ol class="questions">
        <li
          v-for="(question, index) in questions"
          :key="question.name"
          :class="{ current: current === index }"
        >
          <span>
            <label :for="question.name" class="is-unselectable">
              {{ $t(question.label) }}
            </label>
          </span>
          <input
            :type="question.type || 'text'"
            :name="question.name"
            :id="question.name"
            @focus.once="onFocus"
          />
        </li>
      </ol>
      <input
        v-if="honeypot"
        type="hidden"
        name="_gotcha"
        style="display: none"
      />
      <!-- /questions -->
      <button class="submit" type="submit">Send answers</button>
      <div class="controls">
        <button
          class="next"
          @click.prevent="nextQuestion"
          :class="{ show: focused }"
        >
          <span class="icon is-small">
            <font-awesome-icon icon="chevron-right"></font-awesome-icon>
          </span>
        </button>

        <div class="sf-progress" :style="{ width: progressSize }"></div>
        <span class="sf-number is-unselectable">
          <span class="number-current">{{ stepCount }}</span>
          <span class="number-total">{{ totalQuestions }}</span>
        </span>
        <span class="error-message" :class="{ show: invalid }">
          {{ localizedError }}
        </span>
      </div>
      <!-- / controls -->
    </div>
    <!-- /simform-inner -->
    <span class="final-message" :class="{ show: submitted }">
      <slot></slot>
      <button class="button is-text" @click.prevent="reset">
        {{ $t("common.reset") }}
      </button>
    </span>
  </form>
</template>

<script>
import * as EmailValidator from "email-validator";

export default {
  name: "StepForm",
  /**
   * Emitted events:
   *   form:submit   — { [name: string]: string }  one entry per question, keyed by question.name
   *   form:validate — boolean                     true when the current answer passes validation
   */
  emits: ["form:submit", "form:validate"],
  components: {},
  props: {
    questions: {
      type: Array,
      default: () => [],
      validator(value) {
        return value.every(
          (q) =>
            typeof q.name === "string" &&
            q.name.length > 0 &&
            typeof q.label === "string" &&
            q.label.length > 0
        );
      },
    },
    honeypot: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    totalQuestions() {
      return this.questions.length;
    },
    stepCount() {
      return this.current + 1;
    },
    isLastQuestion() {
      return this.current === this.totalQuestions - 1;
    },
    progressSize() {
      const progress = this.current * (100 / (this.totalQuestions - 1));
      return (progress < 100 ? progress : 100) + "%";
    },
    localizedError() {
      return this.$t(this.error);
    },
  },
  data() {
    return {
      current: 0,
      focused: false,
      invalid: false,
      isAnimating: false,
      submitted: false,
      error: "",
    };
  },
  methods: {
    init() {},
    onFocus() {
      this.focused = true;
    },
    onSubmit() {
      const payload = {};
      this.questions.forEach((question) => {
        const input = this.$el.querySelector(`[name="${question.name}"]`);
        if (input) payload[question.name] = input.value;
      });
      // emits: form:submit — { [name: string]: string }
      this.$emit("form:submit", payload);
    },
    onTransitionEnd() {
      // progress.removeEventListener('transitionend', )
      if (!this.submitted) {
        this.isAnimating = false;
        this.getCurrentInput().focus();
      }
    },
    getCurrentInput() {
      return this.$el.querySelector(".current input");
    },
    nextQuestion() {
      if (!this.validate()) {
        return false;
      }
      if (!this.isLastQuestion) {
        // do something
        this.isAnimating = true;
        this.current += 1;
      } else {
        this.submitted = true;
        this.submit();
      }
    },
    submit() {
      this.onSubmit();
    },
    validate() {
      const value = this.getCurrentInput().value;
      if (value === "") {
        this._setErrorMessage("EMPTYSTR");
        this.invalid = true;
      } else if (
        this.getCurrentInput().type === "email" &&
        !EmailValidator.validate(value)
      ) {
        this._setErrorMessage("INVALIDEMAIL");
        this.invalid = true;
      } else {
        this.invalid = false;
        this.error = "";
      }
      this.$emit("form:validate", !this.invalid);
      return !this.invalid;
    },
    _setErrorMessage(err) {
      switch (err) {
        case "EMPTYSTR":
          this.error = "contact.empty";
          break;
        case "INVALIDEMAIL":
          this.error = "contact.invalid-email";
          break;
        default:
          break;
      }
    },
    clearError() {},
    reset() {
      this.$el.querySelectorAll("input").forEach((el) => (el.value = ""));
      this.current = 0;
      this.focused = false;
      this.invalid = false;
      this.isAnimating = false;
      this.submitted = false;
      this.error = "";
    },
  },
  updated() {},

  mounted() {
    this._onKeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        this.nextQuestion();
      }
    };
    document.addEventListener("keydown", this._onKeydown);
    const progressEl = this.$el.querySelector(".sf-progress");
    progressEl.addEventListener("transitionend", this.onTransitionEnd);
  },
  beforeUnmount() {
    document.removeEventListener("keydown", this._onKeydown);
  },
};
</script>

<style lang="scss" scoped>
@import "@/styles/_stepform";
</style>
