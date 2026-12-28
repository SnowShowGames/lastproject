import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useModalStore } from './stores/modal'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.mount('#app')

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-open-contact]')
  if (!btn) return
  e.preventDefault()
  const rect = btn.getBoundingClientRect()
  useModalStore(pinia).open({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  })
  router.push('/contact')
})