import { ref } from "vue";
import i18n from "@/i18n";

/**
 * Provides locale list and a setLocale mutator that syncs
 * both vue-i18n's global locale and the document `lang` attribute.
 *
 * The `locale` ref is module-scoped so all consumers share the same
 * reactive reference regardless of how many times useLocale() is called.
 * Does NOT require a component context (no useI18n call).
 */

// Module-scoped so all useLocale() consumers share a single reactive ref.
const locale = ref(i18n.global.locale as string);

export function useLocale() {
  const langs = (
    import.meta.env.VITE_I18N_SUPPORTED_LOCALE || "en"
  ).split(",");

  function setLocale(code: string): void {
    locale.value = code;
    // Cast needed: legacy-mode i18n.global.locale is typed as `string`
    // but the underlying property is settable via the VueI18n interface.
    (i18n.global as unknown as { locale: string }).locale = code;
    document.documentElement.setAttribute("lang", code);
  }

  return { langs, locale, setLocale };
}
