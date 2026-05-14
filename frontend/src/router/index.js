import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../components/HomeView.vue'
import ClientLogin from '../components/ClientLogin.vue'
import ClientRegister from '../components/ClientRegister.vue'
import ClientDashboard from '../components/ClientDashboard.vue'
import ServiceLogin from '../components/ServiceLogin.vue'
import ServiceDashboard from '../components/ServiceDashboard.vue'

const routes = [
  { path: '/', name: 'Home', component: HomeView },
  { path: '/login', name: 'ClientLogin', component: ClientLogin },
  { path: '/register', name: 'ClientRegister', component: ClientRegister },
  { path: '/dashboard', name: 'ClientDashboard', component: ClientDashboard, meta: { requiresClient: true } },
  { path: '/service/login', name: 'ServiceLogin', component: ServiceLogin },
  { path: '/service/dashboard', name: 'ServiceDashboard', component: ServiceDashboard, meta: { requiresService: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresClient && !sessionStorage.getItem('client')) {
    return next('/login')
  }
  if (to.meta.requiresService && !sessionStorage.getItem('service_user')) {
    return next('/service/login')
  }
  next()
})

export default router
