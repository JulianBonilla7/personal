import { createRouter, createWebHistory } from "vue-router";
import NotFoundPage from "@/views/not-found";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

const routes = [
  ...NAV_MANIFEST.filter((entry) => entry.enabled).map((entry) => ({
    path: entry.path,
    name: entry.name,
    component: entry.component,
    meta: { order: entry.order },
  })),
  {
    path: "/:pathMatch(.*)*",
    component: NotFoundPage,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
