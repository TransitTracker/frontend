<template>
  <div
    v-if="isLoading"
    class="tw:fixed tw:inset-x-0 tw:top-0 tw:z-30 tw:md:right-0 tw:md:left-20"
  >
    <div
      class="tw:h-1 tw:w-full tw:overflow-hidden tw:bg-secondary-90 tw:dark:bg-secondary-30"
    >
      <progress
        class="tw:animate-progress tw:absolute tw:top-0 tw:h-full tw:w-full tw:origin-left-right tw:border-none tw:bg-primary-40 tw:dark:bg-primary-80"
      />
    </div>
  </div>
</template>

<script setup>
const { isLoading } = useLoadingIndicator()
</script>
