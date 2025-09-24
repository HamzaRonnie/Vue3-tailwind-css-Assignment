import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

import SignupPage from '@/pages/SignupPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import CameraPage from '@/pages/CameraPage.vue'
import ProfilePage from '@/pages/ProfilePage.vue'

const routes = [
    { path: '/', redirect: '/signup'},
    { path: '/signup', component: SignupPage },
    { path: '/login', component: LoginPage },
    { path: '/camera', component: CameraPage },
    { path: '/profile', component: ProfilePage },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
  const store = useUserStore()
  const publicPages = ['/login', '/signup']
  const authRequired = !publicPages.includes(to.path)

  if (authRequired && !store.currentUser) {
    return next ('/login')
  }   
  next()
})

export default router