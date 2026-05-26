/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  // `any` for the data/setup-bindings slot so that wrapper.vm property access
  // works in unit tests checked by plain tsc (which uses this catch-all).
  // vue-tsc / Volar generate per-component types that take precedence in src/.
  const component: DefineComponent<
    Record<string, unknown>,
    Record<string, unknown>,
    any
  >;
  export default component;
}
