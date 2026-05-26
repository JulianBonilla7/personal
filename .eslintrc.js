module.exports = {
  root: true,
  env: {
    node: true,
    es2021: true,
    "vue/setup-compiler-macros": true,
  },
  extends: ["plugin:vue/vue3-essential", "eslint:recommended", "@vue/prettier"],
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
    parser: "@typescript-eslint/parser",
  },
  rules: {
    "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
    "no-debugger": process.env.NODE_ENV === "production" ? "warn" : "off",
  },
  overrides: [
    {
      files: [
        "**/__tests__/*.{j,t}s?(x)",
        "**/tests/unit/**/*.spec.{j,t}s?(x)",
      ],
      env: {
        node: true,
      },
    },
    {
      // TypeScript files: disable rules that tsc handles more accurately.
      // - no-unused-vars: tsc catches unused vars; ESLint flags type-param names as FP.
      // - no-undef: tsc resolves all type references; ESLint doesn't see TS lib types.
      files: ["**/*.ts"],
      rules: {
        "no-unused-vars": "off",
        "no-undef": "off",
      },
    },
  ],
};
