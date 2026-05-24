import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import i18n from "./i18n";

import { FontAwesomeIcon } from "@/shared/config/fa.js";
import { plugin as VueTippy } from "vue-tippy";
import "tippy.js/dist/tippy.css";
import "tippy.js/animations/scale.css";

const app = createApp(App);
app.component("FontAwesomeIcon", FontAwesomeIcon);
app.use(VueTippy, { defaultProps: { animation: "scale" } });
app.use(router);
app.use(i18n);
app.mount("#app");
