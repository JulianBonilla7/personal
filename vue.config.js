const { DefinePlugin } = require("webpack");

module.exports = {
  configureWebpack: {
    plugins: [
      new DefinePlugin({
        __VUE_OPTIONS_API__: JSON.stringify(true),
        __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: JSON.stringify(false),
        __VUE_I18N_FULL_INSTALL__: JSON.stringify(true),
        __VUE_I18N_LEGACY_API__: JSON.stringify(true),
        __VUE_I18N_PROD_DEVTOOLS__: JSON.stringify(false),
      }),
    ],
  },
  css: {
    loaderOptions: {
      sass: {
        implementation: require("sass"),
        prependData: '@import "~bulma/sass/utilities/_all.sass";',
        sassOptions: {
          silenceDeprecations: ["legacy-js-api"],
        },
      },
    },
  },
  pluginOptions: {
    i18n: {
      locale: "en",
      fallbackLocale: "en",
      localeDir: "locales",
      enableInSFC: true,
    },
  },
};
