import { registerSheetElements } from 'pure-web-bottom-sheet'

export default defineNuxtPlugin(() => {
  if (typeof customElements !== 'undefined') {
    registerSheetElements()
  }
})
