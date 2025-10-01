import { createRouter, createWebHistory } from 'vue-router'

// Eager-load Home (hin má alveg lazy-loada)
import ScanView from '../views/ScanView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/',            name: 'scan-home',   component: ScanView },
    //til að hafa líka /scan
    { path: '/scan',        name: 'scan',        component: ScanView },

    // Lazy-loaded views
    //{ path: '/scan',        name: 'scan',        component: () => import('../views/ScanView.vue') },
    { path: '/search',      name: 'search',      component: () => import('../views/SearchView.vue') },
    { path: '/profile',     name: 'profile',     component: () => import('../views/ProfileView.vue') },
    { path: '/map',         name: 'map',         component: () => import('../views/MapView.vue') },
    { path: '/recommended', name: 'recommended', component: () => import('../views/RecommendedView.vue') },

    // Vörur
    { 
      path: '/product/:id', name: 'product',     component: () => import('../views/ProductView.vue'), 
      props: true, meta: { hideNav: true }  }, // Sýna ekki navigation bar á vöru síðu
    { path: '/add-product', name: 'add-product', component: () => import('../views/AddProductView.vue') },

    // Gamla About má vera eða fjarlægja
    { path: '/about', name: 'about', component: () => import('../views/AboutView.vue') },

    // 404 (cath all)
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') },
  ],
})

export default router

