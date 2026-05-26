// Module augmentation for vue-router RouteMeta.
// This file must be a module (has export {}) so the declare module block
// is treated as an augmentation rather than an ambient replacement.
export {};

declare module "vue-router" {
  // eslint-disable-next-line no-unused-vars
  interface RouteMeta {
    order?: number;
  }
}
