import { createRouter, createWebHistory } from 'vue-router'

const Empty = { template: '<div></div>' }

export default createRouter({
  history: createWebHistory('/lastproject/'),
  routes: [
    { path: '/', name: 'home', component: Empty },
    { path: '/contact', name: 'contact', component: Empty }
  ]
})