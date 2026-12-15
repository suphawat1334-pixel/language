import { createRouter, createWebHistory } from 'vue-router'
import ShopView from '../views/ShopView.vue'
import TrackOrderView from '../views/TrackOrderView.vue'
import LoginView from '../views/LoginView.vue'
import AdminView from '../views/AdminView.vue'

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Shop', component: ShopView },
    { path: '/track', name: 'Track', component: TrackOrderView },
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/manage', name: 'Manage', component: AdminView }
  ]
})