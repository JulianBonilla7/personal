import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import i18n from "./i18n";

import "@/shared/config/fa.js";

// vue-tippy and vue2-touch-events are upgraded in Phase 2

const app = createApp(App);
app.use(router);
app.use(i18n);
app.mount("#app");
