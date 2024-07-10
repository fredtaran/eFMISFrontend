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

// Import for the enduser routes
import EnduserDashboardView from '@/views/enduser/EnduserDashboardView.vue'
import EnduserRegistryList from '@/views/enduser/RegistryList.vue'

// Import for the chief routes
import ChiefDashboardView from '@/views/chief/ChiefDashboardView.vue'
import ChiefRegistryList from '@/views/chief/RegistryList.vue'

// Import for the CAO routes
import CaoDashboardView from '@/views/cao/CaoDashboardView.vue'
import CaoRegistryList from '@/views/cao/RegistryList.vue'

// Import for the RD routes
import RdDashboardView from '@/views/rd/RdDashboardView.vue'
import RdRegistryList from '@/views/rd/RegistryList.vue'

// Import for the budget routes
import BudgetDashboardView from '@/views/budget/BudgetDashboardView.vue'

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

    /**
     * Routes for the budget
     */
    {
      path: '/budget',
      name: 'budget',
      component: BudgetDashboardView,
      meta: { requiresAuth: true, roles: ['budget'] }
    },

    /**
     * Routes for the enduser
     */
    {
      path: '/enduser',
      name: 'enduser',
      component: EnduserDashboardView,
      meta: { requiresAuth: true, roles: ['enduser'] }
    },
    {
      path: '/enduser/registry-list',
      name: 'enduser-registry-list',
      component: EnduserRegistryList,
      meta: { requiresAuth: true, roles: ['enduser'] }
    },

    /**
     * Routes for the chief
     */
    {
      path: '/chief',
      name: 'chief',
      component: ChiefDashboardView,
      meta: { requiresAuth: true, roles: ['chief'] }
    },
    {
      path: '/chief/registry-list',
      name: 'chief-registry-list',
      component: ChiefRegistryList,
      meta: { requiresAuth: true, roles: ['chief'] }
    },

    /**
     * Routes for the cao
     */
    {
      path: '/cao',
      name: 'cao',
      component: CaoDashboardView,
      meta: { requiresAuth: true, roles: ['cao'] }
    },
    {
      path: '/cao/registry-list',
      name: 'cao-registry-list',
      component: CaoRegistryList,
      meta: { requiresAuth: true, roles: ['cao'] }
    },

    /**
     * Routes for the rd
     */
    {
      path: '/rd',
      name: 'rd',
      component: RdDashboardView,
      meta: { requiresAuth: true, roles: ['rd'] }
    },
    {
      path: '/rd/registry-list',
      name: 'rd-registry-list',
      component: RdRegistryList,
      meta: { requiresAuth: true, roles: ['rd'] }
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
        } else if (roles.includes('budget')) {
          next({ name: 'budget' });
        } else if (roles.includes('enduser')) {
          next({ name: 'enduser' });
        } else if (roles.includes('cao')) {
          next({ name: 'cao' });
        } else if (roles.includes('rd')) {
          next({ name: 'rd' });
        } else if (roles.includes('chief')) {
          next({ name: 'chief' });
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
      } else if (roles.includes('budget')) {
        next({ name: 'budget' });
      } else if (roles.includes('enduser')) {
        next({ name: 'enduser' });
      } else if (roles.includes('cao')) {
        next({ name: 'cao' });
      } else if (roles.includes('rd')) {
        next({ name: 'rd' });
      } else if (roles.includes('chief')) {
        next({ name: 'chief' });
      } else {
        next();
      }
    }
  }
});


export default router
