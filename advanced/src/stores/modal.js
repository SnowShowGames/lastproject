import { defineStore } from 'pinia'

export const useModalStore = defineStore('modal', {
  state: () => ({
    visible: false,
    closing: false,
    origin: { x: 0, y: 0 }
  }),
  actions: {
    open(origin) {
      if (origin) this.origin = origin
      this.closing = false
      this.visible = true
    },
    close() {
      this.closing = true
    },
    finishClose() {
      this.visible = false
      this.closing = false
    }
  }
})