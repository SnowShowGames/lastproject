<template>
  <form class="aform" @submit.prevent="onSubmit" novalidate>
    <div class="aform__field">
      <label class="visually-hidden" for="mName">Ваше имя</label>
      <input id="mName" type="text" class="aform__input" placeholder="Ваше имя" autocomplete="name"
        :value="form.fields.name" @input="form.updateField('name', $event.target.value)"
        :aria-invalid="errors.name ? 'true' : 'false'">
      <span class="aform__error">{{ errors.name }}</span>
    </div>
    <div class="aform__field">
      <label class="visually-hidden" for="mPhone">Телефон</label>
      <input id="mPhone" type="tel" class="aform__input" placeholder="Телефон" autocomplete="tel"
        :value="form.fields.phone" @input="form.updateField('phone', $event.target.value)"
        :aria-invalid="errors.phone ? 'true' : 'false'">
      <span class="aform__error">{{ errors.phone }}</span>
    </div>
    <div class="aform__field">
      <label class="visually-hidden" for="mEmail">E-mail</label>
      <input id="mEmail" type="email" class="aform__input" placeholder="E-mail" autocomplete="email"
        :value="form.fields.email" @input="form.updateField('email', $event.target.value)"
        :aria-invalid="errors.email ? 'true' : 'false'">
      <span class="aform__error">{{ errors.email }}</span>
    </div>
    <div class="aform__field">
      <label class="visually-hidden" for="mMessage">Ваш комментарий</label>
      <textarea id="mMessage" class="aform__input aform__input--area" placeholder="Ваш комментарий" rows="4"
        :value="form.fields.message" @input="form.updateField('message', $event.target.value)"></textarea>
    </div>
    <div class="aform__field">
      <label class="aform__check">
        <input type="checkbox" :checked="form.fields.consent"
          @change="form.updateField('consent', $event.target.checked)"
          :aria-invalid="errors.consent ? 'true' : 'false'">
        <span>Отправляя заявку, я даю согласие на обработку своих персональных данных.</span>
      </label>
      <span class="aform__error">{{ errors.consent }}</span>
    </div>
    <button type="submit" class="aform__submit" :disabled="form.status === 'loading'">
      <span v-if="form.status === 'loading'" class="aform__spinner" aria-hidden="true"></span>
      {{ form.status === 'loading' ? 'Отправка…' : 'Свяжитесь с нами' }}
    </button>
    <p v-if="form.status === 'success'" class="aform__status aform__status--ok">
      Спасибо! Заявка отправлена, мы свяжемся с вами в ближайшее время.
    </p>
    <p v-if="form.status === 'error'" class="aform__status aform__status--err">
      {{ form.errorMessage }}
    </p>
  </form>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useFormStore } from '../stores/form'

const form = useFormStore()
const errors = reactive({ name: '', phone: '', email: '', consent: '' })

const rules = {
  name: (v) => v.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Введите корректный e-mail',
  phone: (v) => v.trim() === '' || /^[+\d][\d\s()\-]{5,}$/.test(v.trim()) || 'Введите корректный номер',
  consent: (v) => v === true || 'Необходимо согласие'
}

function validate() {
  let ok = true
  for (const key of Object.keys(rules)) {
    const res = rules[key](form.fields[key])
    errors[key] = res === true ? '' : res
    if (res !== true) ok = false
  }
  return ok
}

function onSubmit() {
  if (!validate()) return
  form.submit()
}

onMounted(() => form.loadFromStorage())
</script>

<style scoped>
.aform__field { margin-bottom: 12px; }
.aform__input {
  width: 100%; padding: 13px 14px; background: transparent;
  border: 1px solid #3b3f57; border-radius: 2px; color: #fff;
  font-size: 14px; font-family: inherit; outline: none; transition: border-color .2s;
}
.aform__input::placeholder { color: #c9cee0; }
.aform__input:focus { border-color: #f14d34; }
.aform__input[aria-invalid="true"] { border-color: #ff7b68; }
.aform__input--area { resize: vertical; min-height: 100px; }
.aform__check { display: flex; gap: 10px; align-items: flex-start; font-size: 12px; color: #c9cee0; cursor: pointer; }
.aform__check input { flex: 0 0 18px; width: 18px; height: 18px; margin: 1px 0 0; accent-color: #f14d34; }
.aform__error { display: block; margin-top: 4px; font-size: 12px; color: #ff9a8b; }
.aform__submit {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  width: 100%; padding: 16px; margin-top: 6px;
  background: #f14d34; color: #fff; border: 0; border-radius: 3px;
  font-size: 13px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
  cursor: pointer; transition: background-color .2s;
}
.aform__submit:hover:not(:disabled) { background: #cf3a22; }
.aform__submit:disabled { opacity: .6; cursor: wait; }
.aform__spinner {
  width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.3);
  border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.aform__status { margin-top: 12px; font-size: 13px; font-weight: 500; }
.aform__status--ok { color: #7be09a; }
.aform__status--err { color: #ff9a8b; }
.visually-hidden {
  position: absolute !important; width: 1px; height: 1px;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
}
</style>