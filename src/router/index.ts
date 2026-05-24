import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";
import NotFoundPage from "@/views/not-found/index.vue";
import { NAV_MANIFEST } from "@/shared/constants/navigation";

const routes: RouteRecordRaw[] = [
  ...NAV_MANIFEST.filter((entry) => entry.enabled && entry.component).map(
    (entry) => ({
      path: entry.path,
      name: entry.name,
      component: entry.component!,
      meta: { order: entry.order },
    })
  ),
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
