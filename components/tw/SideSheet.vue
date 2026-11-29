<template>
  <transition
    enter-active-class=""
    enter-from-class="tw:*:-translate-x-full tw:!bg-transparent"
    enter-to-class="tw:*:translate-x-0"
    leave-active-class=""
    leave-from-class="tw:*:translate-x-0"
    leave-to-class="tw:*:-translate-x-full tw:!bg-transparent"
  >
    <div
      v-if="isActive"
      class="tw:fixed tw:inset-0 tw:z-20 tw:h-screen tw:w-screen tw:bg-neutral-variant-20/32 tw:transition-colors tw:duration-300 tw:ease-standard-effects-slow"
    >
      <section
        class="tw:fixed tw:inset-x-0 tw:inset-y-0 tw:z-20 tw:h-full tw:flex tw:flex-col tw:overflow-hidden tw:bg-neutral-96 tw:transition-transform tw:duration-500 tw:ease-standard-spatial tw:dark:bg-neutral-10 tw:md:left-20 tw:md:w-1/2 tw:md:max-w-100 tw:md:rounded-r-2xl tw:md:shadow-lg"
      >
        <div
          class="tw:shrink-0 tw:flex tw:w-full tw:items-center tw:gap-x-3 tw:bg-neutral-96 tw:p-4 tw:dark:bg-neutral-10 tw:md:max-w-100 tw:md:rounded-tr-2xl"
        >
          <TwStandardIconButton v-if="showBackButton" @click="$emit('back')">
            <TwIcon :path="mdiArrowLeft" />
          </TwStandardIconButton>
          <h2 class="tw:grow tw:font-heading tw:text-[1.375rem] tw:leading-7">
            {{ title }}
          </h2>
          <TwStandardIconButton @click="$emit('close')">
            <TwIcon :path="mdiClose" />
          </TwStandardIconButton>
        </div>
        <div
          class="tw:flex-1 tw:min-h-0 tw:overflow-y-auto tw:px-4 tw:scrollbar-thumb-neutral-variant-80 tw:dark:scrollbar-thumb-neutral-variant-30"
          :class="[scrollbarStableGutter && 'tw:scrollbar-gutter-stable']"
        >
          <div
            v-if="isLoading"
            class="tw:flex tw:w-full tw:items-center tw:justify-center tw:pt-20"
          >
            <TwIcon
              :path="mdiLoading"
              class="tw:h-10! tw:w-10! tw:animate-spin"
            />
          </div>
          <slot v-else />
        </div>
      </section>
    </div>
  </transition>
</template>

<script>
import { mdiArrowLeft, mdiClose, mdiLoading } from '@mdi/js'

export default {
  props: {
    showBackButton: {
      type: Boolean,
      required: false,
      default: false,
    },
    title: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      required: true,
    },
    isLoading: {
      type: Boolean,
      required: false,
      default: false,
    },
    scrollbarStableGutter: {
      type: Boolean,
      required: false,
      default: true,
    },
  },
  emits: ['back', 'close'],
  data: () => ({
    mdiArrowLeft,
    mdiClose,
    mdiLoading,
  }),
}
</script>
