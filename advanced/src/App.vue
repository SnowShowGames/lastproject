<template>
  <Teleport to="body">
    <ContactModal v-if="modal.visible" />
  </Teleport>
</template>

<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useModalStore } from './stores/modal'
import ContactModal from './components/ContactModal.vue'

const route = useRoute()
const modal = useModalStore()

watch(
  () => route.name,
  (name, oldName) => {
    if (name === 'contact') {
      modal.open()
    } else if (oldName === 'contact') {
      modal.close()
    }
  },
  { immediate: true }
)
</script>