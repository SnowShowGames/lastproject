import { defineStore } from 'pinia'

const STORAGE_KEY = 'drupal-contact-form'
const ENDPOINT = 'https://formspree.io/f/mgayryww'

export const useFormStore = defineStore('form', {
  state: () => ({
    fields: { name: '', phone: '', email: '', message: '', consent: false },
    status: 'idle',
    errorMessage: ''
  }),
  actions: {
    loadFromStorage() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
        if (saved) this.fields = { ...this.fields, ...saved }
      } catch (e) { console.warn('localStorage load failed', e) }
    },
    saveToStorage() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.fields)) }
      catch (e) { console.warn('localStorage save failed', e) }
    },
    updateField(name, value) {
      this.fields[name] = value
      this.saveToStorage()
    },
    async submit() {
      this.status = 'loading'
      this.errorMessage = ''
      try {
        const fd = new FormData()
        Object.entries(this.fields).forEach(([k, v]) => {
          fd.append(k, k === 'consent' ? (v ? 'yes' : 'no') : v)
        })
        fd.append('_subject', 'Заявка на поддержку сайта (модальное окно)')
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          body: fd,
          headers: { Accept: 'application/json' }
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          const msg = (data.errors && data.errors.map(e => e.message).join(', ')) || `HTTP ${response.status}`
          throw new Error(msg)
        }
        this.status = 'success'
        this.fields = { name: '', phone: '', email: '', message: '', consent: false }
        this.saveToStorage()
      } catch (err) {
        console.error('Форма (модалка):', err)
        this.status = 'error'
        this.errorMessage = 'Не удалось отправить заявку. Проверьте подключение и попробуйте ещё раз.'
      }
    }
  }
})