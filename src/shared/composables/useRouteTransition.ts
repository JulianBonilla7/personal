import { ref, watch } from "vue";
import { useRoute } from "vue-router";

/**
 * Computes the CSS transition name based on route navigation direction.
 *
 * Watches route.meta.order and emits:
 *   "slide-right" when navigating to a higher-order route
 *   "slide-left"  when navigating to a lower-order route
 *
 * Initial value is "slide" (no direction, used on first load).
 */
export function useRouteTransition() {
  const transitionName = ref("slide");
  const route = useRoute();

  watch(
    () => route.meta.order,
    (newOrder, oldOrder) => {
      if (newOrder !== undefined && oldOrder !== undefined) {
        transitionName.value =
          newOrder < oldOrder ? "slide-left" : "slide-right";
      }
    }
  );

  return { transitionName };
}
