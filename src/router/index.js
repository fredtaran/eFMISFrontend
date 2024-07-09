import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '@/views/LoginView.vue'
import { useUserStore } from '@/store'

// Imports for the superadmin routes
import SuperadminDashboardView from '@/views/superadmin/SuperadminDashboardView.vue'
import AssignPermissionView from '@/views/superadmin/AssignPermissionView.vue'
import DivisionView from '@/views/superadmin/DivisionView.vue'
import SectionView from '@/views/superadmin/SectionView.vue'
import LineItemsView from '@/views/superadmin/LineItemsView.vue'
import FundSourceView from '@/views/superadmin/FundSourceView.vue'
import UacsView from '@/views/superadmin/UACS.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    /**
     * Login route
     */
    {
      path: '/',
      name: 'login',
      component: LoginView,
      meta: { requiresAuth: false }
    },

    /**
     * Routes for the superadmin
     */
    {
      path: '/superadmin',
      name: 'superadmin',
      component: SuperadminDashboardView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/assign-permission/:roleId',
      name: 'superadmin-permission',
      component: AssignPermissionView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/divisions',
      name: 'superadmin-divisions',
      component: DivisionView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/sections',
      name: 'superadmin-sections',
      component: SectionView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/line-items',
      name: 'superadmin-line-items',
      component: LineItemsView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/fund-sources',
      name: 'superadmin-fund-sources',
      component: FundSourceView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
    {
      path: '/superadmin/uacs',
      name: 'superadmin-uacs',
      component: UacsView,
      meta: { requiresAuth: true, roles: ['superadmin'] }
    },
  ]
})

router.beforeEach((to, from, next) => {
  const requiredRoles = to.meta.roles || [];
  const roles = [];

  // Determine if the route requires authentication
  const isAuthenticated = !!useUserStore().user;

  if (to.matched.some(destination => destination.meta.requiresAuth)) {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      next({ name: 'login' });
    } else {
      useUserStore().user.user.roles.forEach(role => {
        roles.push(role.name);
      });

      // If authenticated, check the role
      if (requiredRoles.length > 0 && !requiredRoles.every(role => roles.includes(role))) {
        // Redirect to respective dashboard
        if (roles.includes('superadmin')) {
          next({ name: 'superadmin' });
        } else {
          next(); // Proceed to the requested route
        }
      } else {
        next(); // Proceed to the requested route
      }
    }
  } else {
    if (!isAuthenticated) {
      next();
    } else {
      useUserStore().user.user.roles.forEach(role => {
        roles.push(role.name);
      });

      if (roles.includes('superadmin')) {
        next({ name: 'superadmin' });
      } else {
        next();
      }
    }
  }
});


export default router
