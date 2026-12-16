import { createRouter as createVueRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'

export const createRouter = () => createVueRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

const router = createRouter()

export default router
