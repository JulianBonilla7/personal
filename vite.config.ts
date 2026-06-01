import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    extensions: [".mjs", ".js", ".ts", ".jsx", ".tsx", ".json", ".vue"],
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Load _setup.scss first in every SFC <style lang="scss"> block.
        // _setup.scss configures bulma/sass/utilities (fonts etc.) and forwards
        // all utility members so that $primary, $grey-light etc. are available
        // without explicit imports in each component.
        // loadPaths lets Sass resolve "setup" to src/styles/_setup.scss.
        additionalData: '@use "setup" as *;\n',
        loadPaths: ["src/styles"],
        // Bulma 1.0.4 uses the deprecated Sass if() syntax in its own functions.scss.
        // This is a known upstream issue; silence only this specific deprecation
        // from node_modules until Bulma ships a fix.
        silenceDeprecations: ["if-function"],
      },
    },
  },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
    __VUE_I18N_FULL_INSTALL__: true,
    __VUE_I18N_LEGACY_API__: true,
    __VUE_I18N_PROD_DEVTOOLS__: false,
  },
  test: {
    environment: "jsdom",
    globals: false,
    include: ["tests/unit/**/*.spec.ts"],
    css: false,
  },
});
