<template>
  <div class="modal-backdrop" ref="backdropRef" @click.self="close">
    <div class="modal" ref="modalRef" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <button type="button" class="modal__close" @click="close" aria-label="Закрыть">×</button>
      <h2 class="modal__title" id="modalTitle">Оставить заявку на поддержку сайта</h2>
      <ContactForm />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useModalStore } from '../stores/modal'
import ContactForm from './ContactForm.vue'

const router = useRouter()
const modal = useModalStore()
const modalRef = ref(null)
const backdropRef = ref(null)
let rafId = null

function animate(open, done) {
  const modalEl = modalRef.value
  const backdrop = backdropRef.value
  if (!modalEl || !backdrop) { done && done(); return }

  // Замер ДО применения трансформации
  const rect = modalEl.getBoundingClientRect()

  if (open) {
    modalEl.style.transformOrigin = `${modal.origin.x - rect.left}px ${modal.origin.y - rect.top}px`
    modalEl.style.transform = 'scale(0)'
    modalEl.style.opacity = '0'
    backdrop.style.opacity = '0'
  } else {
    modalEl.style.transformOrigin = '50% 50%'
  }

  const duration = 350
  const start = performance.now()

  function frame(now) {
    const t = Math.min(1, (now - start) / duration)
    const ease = open ? 1 - Math.pow(1 - t, 3) : Math.pow(t, 3)
    const scale = open ? ease : 1 - ease
    modalEl.style.transform = `scale(${scale})`
    modalEl.style.opacity = String(scale)
    backdrop.style.opacity = String(scale)
    if (t < 1) {
      rafId = requestAnimationFrame(frame)
    } else {
      rafId = null
      modalEl.style.transform = ''
      modalEl.style.opacity = ''
      backdrop.style.opacity = ''
      done && done()
    }
  }
  rafId = requestAnimationFrame(frame)
}

function close() {
  if (modal.closing) return
  router.replace('/')
}

onMounted(() => {
  animate(true)
  document.body.style.overflow = 'hidden'
})

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  document.body.style.overflow = ''
})

watch(() => modal.closing, (val) => {
  if (val) animate(false, () => modal.finishClose())
})
</script>

<style scoped>
.modal-backdrop {
  position: fixed; inset: 0; z-index: 200;
  display: flex; align-items: center; justify-content: center;
  padding: 20px; background: rgba(5, 6, 11, 0.78);
  backdrop-filter: blur(4px);
}
.modal {
  position: relative; width: 100%; max-width: 480px;
  max-height: 90vh; overflow-y: auto;
  padding: 32px 24px 24px;
  background: #070918; color: #fff;
  border: 1px solid #3b3f57; border-radius: 6px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}
.modal__close {
  position: absolute; top: 8px; right: 12px;
  width: 36px; height: 36px; background: none; border: 0;
  color: #c9cee0; font-size: 28px; line-height: 1; cursor: pointer;
}
.modal__close:hover { color: #f14d34; }
.modal__title {
  font-size: 22px; line-height: 1.25; font-weight: 700;
  margin: 0 0 20px; padding-right: 40px;
}
</style>