<template>
  <form
    id="theForm"
    class="simform"
    autocomplete="off"
    :class="{ 'show-next': isAnimating }"
    @submit.prevent="onSubmit"
  >
    <div class="simform-inner" :class="{ hide: formState === 'submitted' }">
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
            :ref="(el) => setInputRef(index, el)"
            :value="answers[question.name] ?? ''"
            @input="
              onInput(question.name, ($event.target as HTMLInputElement).value)
            "
            @focus="onFocus"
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
          :class="{ show: formState !== 'idle' }"
        >
          <span class="icon is-small">
            <font-awesome-icon icon="chevron-right"></font-awesome-icon>
          </span>
        </button>

        <div
          class="sf-progress"
          ref="progressRef"
          :style="{ width: progressSize }"
        ></div>
        <span class="sf-number is-unselectable">
          <span class="number-current">{{ stepCount }}</span>
          <span class="number-total">{{ totalQuestions }}</span>
        </span>
        <span class="error-message" :class="{ show: formState === 'error' }">
          {{ errorKey ? $t(errorKey) : "" }}
        </span>
      </div>
      <!-- / controls -->
    </div>
    <!-- /simform-inner -->
    <span class="final-message" :class="{ show: formState === 'submitted' }">
      <slot></slot>
      <button class="button is-text" @click.prevent="reset">
        {{ $t("common.reset") }}
      </button>
    </span>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import * as EmailValidator from "email-validator";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Question {
  name: string;
  label: string;
  type?: string;
}

type FormState =
  | "idle"
  | "editing"
  | "validating"
  | "submitting"
  | "submitted"
  | "error";

// ── Props / Emits ─────────────────────────────────────────────────────────────

const props = withDefaults(
  defineProps<{
    questions: Question[];
    honeypot?: boolean;
  }>(),
  {
    questions: () => [],
    honeypot: false,
  }
);

/**
 * Emitted events:
 *   form:submit   — { [name: string]: string }  one entry per question, keyed by question.name
 *   form:validate — boolean                     true when the current answer passes validation
 */
const emit = defineEmits<{
  "form:submit": [payload: Record<string, string>];
  "form:validate": [isValid: boolean];
}>();

// ── FSM state ─────────────────────────────────────────────────────────────────

const formState = ref<FormState>("idle");

// ── Reactive data ─────────────────────────────────────────────────────────────

const current = ref(0);
const answers = reactive<Record<string, string>>({});
const errorKey = ref("");
const isAnimating = ref(false);

// ── Template refs ─────────────────────────────────────────────────────────────

const inputRefs: (HTMLInputElement | null)[] = [];
const progressRef = ref<HTMLElement | null>(null);

function setInputRef(index: number, el: unknown): void {
  inputRefs[index] = el as HTMLInputElement | null;
}

// ── Computed ──────────────────────────────────────────────────────────────────

const totalQuestions = computed(() => props.questions.length);
const stepCount = computed(() => current.value + 1);
const isLastQuestion = computed(
  () => current.value === totalQuestions.value - 1
);
const progressSize = computed(() => {
  const progress = current.value * (100 / (totalQuestions.value - 1));
  return (progress < 100 ? progress : 100) + "%";
});

// ── Event handlers ────────────────────────────────────────────────────────────

function onFocus(): void {
  if (formState.value === "idle") {
    formState.value = "editing";
  }
}

function onInput(name: string, value: string): void {
  answers[name] = value;
  if (formState.value === "error") {
    formState.value = "editing";
    errorKey.value = "";
  }
}

// ── Core logic ────────────────────────────────────────────────────────────────

function getCurrentInput(): HTMLInputElement | null {
  return inputRefs[current.value] ?? null;
}

function validate(): boolean {
  formState.value = "validating";
  const question = props.questions[current.value];
  const value = answers[question.name] ?? "";

  if (value === "") {
    errorKey.value = "contact.empty";
    formState.value = "error";
    emit("form:validate", false);
    return false;
  } else if (question.type === "email" && !EmailValidator.validate(value)) {
    errorKey.value = "contact.invalid-email";
    formState.value = "error";
    emit("form:validate", false);
    return false;
  } else {
    errorKey.value = "";
    formState.value = "editing";
    emit("form:validate", true);
    return true;
  }
}

function nextQuestion(): void {
  if (!validate()) return;

  if (!isLastQuestion.value) {
    isAnimating.value = true;
    current.value += 1;
  } else {
    formState.value = "submitting";
    submit();
  }
}

function submit(): void {
  const payload: Record<string, string> = {};
  props.questions.forEach((question) => {
    payload[question.name] = answers[question.name] ?? "";
  });
  emit("form:submit", payload);
  formState.value = "submitted";
}

function onSubmit(): void {
  submit();
}

function onTransitionEnd(): void {
  if (formState.value !== "submitted") {
    isAnimating.value = false;
    getCurrentInput()?.focus();
  }
}

function reset(): void {
  props.questions.forEach((q) => {
    answers[q.name] = "";
  });
  inputRefs.forEach((el) => {
    if (el) el.value = "";
  });
  current.value = 0;
  errorKey.value = "";
  isAnimating.value = false;
  formState.value = "idle";
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────

const keydownHandler = (e: KeyboardEvent): void => {
  if (e.key === "Enter") {
    e.preventDefault();
    nextQuestion();
  }
};

// Capture the progress element in onMounted while the ref is live.
// Template refs are nulled before onUnmounted fires, so we cannot use
// progressRef.value inside onUnmounted for the removeEventListener call.
let progressEl: HTMLElement | null = null;

onMounted(() => {
  document.addEventListener("keydown", keydownHandler);
  progressEl = progressRef.value;
  progressEl?.addEventListener("transitionend", onTransitionEnd);
});

onUnmounted(() => {
  document.removeEventListener("keydown", keydownHandler);
  progressEl?.removeEventListener("transitionend", onTransitionEnd);
  progressEl = null;
});

// ── Public API ────────────────────────────────────────────────────────────────
// Exposed as plain accessors so test assertions receive primitive values,
// not raw Ref/ComputedRef objects (Vue does not auto-unwrap `exposed`).

defineExpose({
  get current() {
    return current.value;
  },
  get submitted() {
    return formState.value === "submitted";
  },
  get invalid() {
    return formState.value === "error";
  },
  get error() {
    return errorKey.value;
  },
  get totalQuestions() {
    return totalQuestions.value;
  },
  get formState() {
    return formState.value;
  },
  validate,
  nextQuestion,
  onSubmit,
  reset,
});
</script>

<style lang="scss" scoped>
@import "@/styles/_stepform";
</style>
