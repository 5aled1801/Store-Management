import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useProductStore } from '@/stores/products'

import Dashboard from '@/layout/dashboard.vue'
import loginPage from '@/layout/loginPage.vue'
import ProductPage from '@/layout/products.vue'
import users from '@/layout/users.vue'
import sales from '@/layout/salesPages/sales.vue'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/product',
    },
    { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true }, },

    { path: '/login', component: loginPage, name: 'login', meta: { requiresAuth: false }, },

    { path: '/product', component: ProductPage, meta: { requiresAuth: true }, },
    { path: '/users', component: users, meta: { requiresAuth: true }, },
    { path: '/sales', component: sales, meta: { requiresAuth: true }, },

  ],
})

router.beforeEach((to, from) => {
  const store = useAuthStore();

  // console.log('TO:', to.path, 'LOGGED:', store.isAuthenticated);

  // لو الصفحة محمية واليوزر مش مسجل
  if (to.meta.requiresAuth && !store.isAuthenticated) {
    // console.log('Redirect to login');
    return '/login';
  }

  // لو اليوزر مسجل وحاول يدخل login
  if (to.name === 'login' && store.isAuthenticated) {
    // console.log('Redirect to home');
    return '/';
  }
  if ((to.path === '/dashboard' || to.path === '/users') && store.isAuthenticated && store.role !== 'ADMIN') {
    // console.log('Redirect to home');
    return '/';
  }
  if (to.path == '/sales' || to.path == '/produt') {
    useProductStore().fetchProducts(1, 'all', "")
  }
});



export default router 