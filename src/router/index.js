import Vue from "vue";
import VueRouter from "vue-router";
import PageNotFound from "@/views/not-found";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

Vue.use(VueRouter);

const routes = [
  ...NAV_MANIFEST.filter((entry) => entry.enabled).map((entry) => ({
    path: entry.path,
    name: entry.name,
    component: entry.component,
    meta: { order: entry.order },
  })),
  {
    path: "*",
    component: PageNotFound,
  },
];

const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes,
});

export default router;
