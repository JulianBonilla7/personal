import type { Component } from "vue";

export interface NavEntry {
  path: string;
  name: string;
  i18nKey: string;
  icon: string;
  order: number;
  enabled: boolean;
  component?: () => Promise<Component>;
}

/**
 * Central navigation manifest.
 * Each entry drives both router record generation and menu rendering.
 *
 * Fields:
 *  - path      : route path
 *  - name      : route name (used by router)
 *  - i18nKey   : translation key for menu label
 *  - icon      : font-awesome icon name
 *  - order     : meta.order value for route transition direction
 *  - enabled   : true = active route and visible menu item
 *  - component : async component factory (required when enabled: true)
 */
export const NAV_MANIFEST: NavEntry[] = [
  {
    path: "/",
    name: "Home",
    i18nKey: "menu.home",
    icon: "home",
    order: 1,
    enabled: true,
    component: () => import("@/views/home/index.vue"),
  },
  {
    path: "/about",
    name: "About",
    i18nKey: "menu.about",
    icon: "circle-user",
    order: 2,
    enabled: true,
    component: () => import("@/views/about/index.vue"),
  },
  {
    path: "/contact",
    name: "Contact",
    i18nKey: "menu.contact",
    icon: "envelope",
    order: 3,
    enabled: true,
    component: () => import("@/views/contact/index.vue"),
  },
  {
    path: "/portfolio",
    name: "Portfolio",
    i18nKey: "menu.portfolio",
    icon: "briefcase",
    order: 4,
    enabled: false,
  },
  {
    path: "/blog",
    name: "Blog",
    i18nKey: "menu.blog",
    icon: "feather-pointed",
    order: 5,
    enabled: false,
  },
];
