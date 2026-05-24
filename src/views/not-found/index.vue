<template>
  <div class="container">
    <div class="not-found">
      <span class="icon">
        <font-awesome-icon icon="triangle-exclamation" />
      </span>
      <span class="title">{{ $t("not-found.title") }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: "NotFoundPage",
};
</script>

<style lang="scss" scoped></style>
