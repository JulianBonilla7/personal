import { ref } from "vue";
import {
  FORMSPREE_ENDPOINT,
  FIELD_MAX_LENGTHS,
} from "@/shared/constants/config";

/* eslint-disable no-unused-vars */
export type HttpFn = (
  _url: string,
  _data: Record<string, unknown>
) => Promise<unknown>;
/* eslint-enable no-unused-vars */

function defaultHttp(
  url: string,
  data: Record<string, unknown>
): Promise<unknown> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  });
}

/**
 * Encapsulates the submit/loading/error/retry pattern used by the contact form.
 *
 * @param url  - POST destination URL (defaults to FORMSPREE_ENDPOINT)
 * @param http - Injectable HTTP function for testability (defaults to fetch-based POST)
 *
 * Returns:
 *   loading     - true while the request is in-flight
 *   submitError - true when the last submission rejected
 *   formKey     - increment to remount the form after an error
 *   submit(data) - sanitise and send; manages loading/error state
 *   retry()     - clear error and bump formKey
 */
export function useSubmit(
  url: string = FORMSPREE_ENDPOINT,
  http: HttpFn = defaultHttp
) {
  const loading = ref(false);
  const submitError = ref(false);
  const formKey = ref(0);

  async function submit(rawData: Record<string, unknown>): Promise<void> {
    const trimField = (val: unknown, max: number): unknown =>
      typeof val === "string" ? val.trim().slice(0, max) : val;

    const data: Record<string, unknown> = {
      ...rawData,
      name: trimField(rawData.name, FIELD_MAX_LENGTHS.name),
      email: trimField(rawData.email, FIELD_MAX_LENGTHS.email),
      message: trimField(rawData.message, FIELD_MAX_LENGTHS.message),
      _subject: trimField(rawData._subject, FIELD_MAX_LENGTHS.subject),
    };

    loading.value = true;
    submitError.value = false;
    try {
      await http(url, data);
    } catch {
      submitError.value = true;
    } finally {
      loading.value = false;
    }
  }

  function retry(): void {
    submitError.value = false;
    formKey.value += 1;
  }

  return { loading, submitError, formKey, submit, retry };
}
