import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    component: () => import('../views/HomePage.vue')
  },
  {
    path: '/registro',
    component: () => import('../views/RegistroPage.vue')
  },
  {
    path: '/listado',
    component: () => import('../views/ListadoPage.vue')
  },
  {
    path: '/detalle/:id',
    component: () => import('../views/DetallePage.vue')
  },
  {
    path: '/acerca',
    component: () => import('../views/AcercaPage.vue')
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

export default router;
