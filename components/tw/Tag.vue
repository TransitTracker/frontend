<template>
  <li
    v-if="!tag.label"
    class="tw:inline-flex tw:h-8 tw:w-52 tw:animate-pulse tw:rounded tw:bg-neutral-variant-90 tw:dark:bg-neutral-30"
  ></li>
  <li
    v-else
    ref="tag"
    class="tw:group tw:inline-flex tw:items-center tw:gap-1 tw:whitespace-nowrap tw:rounded tw:px-2 tw:py-1 tw:text-sm tw:md:text-base"
    :title="tag.description || undefined"
    :style="{
      backgroundColor: darkMode ? tag.dark_color : tag.color,
      color: darkMode ? tag.dark_text_color : tag.text_color,
    }"
  >
    <TwIcon v-if="tag.icon" :path="tag.icon" />
    {{ small ? tag.short_label : tag.label }}
  </li>
</template>

<script>
import { v4 as uuidv4 } from 'uuid'
import { useAppStore } from '~/stores/app'
import { useTagsStore } from '~/stores/tags'

export default {
  props: {
    tagId: {
      type: Number,
      required: false,
      default: null,
    },
    small: {
      type: Boolean,
      required: false,
      default: false,
    },
  },
  data: () => ({
    tooltipId: null,
  }),
  computed: {
    darkMode() {
      return useAppStore().darkMode
    },
    tag() {
      return useTagsStore().data[this.tagId] ?? {}
    },
    removeRightPadidng() {
      return this.small && !this.tag.short_label
    },
  },
  mounted() {
    this.tooltipId = `tag-${uuidv4()}`
  },
}
</script>
