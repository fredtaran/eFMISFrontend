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
import EnduserRegistryListView from '@/views/enduser/RegistryList.vue'

// Import for the chief routes
import ChiefDashboardView from '@/views/chief/ChiefDashboardView.vue'
import ChiefRegistryListView from '@/views/chief/RegistryList.vue'

// Import for the TWG routes
import TwgDashboardView from '@/views/twg/TwgDashboardView.vue'
import TwgRegistryListView from '@/views/twg/RegistryList.vue'

// Import for the CAO routes
import CaoDashboardView from '@/views/cao/CaoDashboardView.vue'
import CaoRegistryListView from '@/views/cao/RegistryList.vue'

// Import for the RD routes
import RdDashboardView from '@/views/rd/RdDashboardView.vue'
import RdRegistryListView from '@/views/rd/RegistryList.vue'

// Import for the budget routes
import BudgetDashboardView from '@/views/budget/BudgetDashboardView.vue'
import BudgetRegistryListView from '@/views/budget/RegistryList.vue'
import BudgetAllocationView from '@/views/budget/AllocationView.vue'
import BudgetPrRegistryView from '@/views/budget/PrRegistryView.vue'
import BudgetTransactionRegistryView from '@/views/budget/TransactionRegistryView.vue'
import BudgetReportsView from '@/views/budget/ReportView.vue'

// Import for the procurement routes
import ProcurementDashboardView from '@/views/procurement/ProcurementDashboardView.vue'
import ProcurementRegistryListView from '@/views/procurement/RegistryList.vue'
import ProcurementPrRegistryView from '@/views/procurement/PrRegistryView.vue'

// Import for the accounting routes
import AccountingDashboardView from '@/views/accounting/AccountingDashboardView.vue'
import AccountingPrRegistryListView from '@/views/accounting/RegistryList.vue'
import AccountingPrRegistryView from '@/views/accounting/PrRegistryView.vue'
import AccountingTransactionRegistryView from '@/views/accounting/TransactionRegistryView.vue'

// Import for the records route
import RecordsDashboardView from '@/views/records/RecordsDashboardView.vue'
import RecordsPrRegistryListView from '@/views/records/RegistryList.vue'

// Import for the supply route
import SupplyDashboardView from '@/views/supply/SupplyDashboardView.vue'
import SupplyPrRegistryListView from '@/views/supply/RegistryList.vue'
import SupplyPrRegistryView from '@/views/supply/PrRegistryView.vue'

// Import for the processor route
import ProcessorDashboardView from '@/views/processor/ProcessorDashboardView.vue'
import ProcessorPrRegistryListView from '@/views/processor/RegistryList.vue'

// Import for the cashier route
import CashierDashboardView from '@/views/cashier/CashierDashboardView.vue'
import CashierPrRegistryListView from '@/views/cashier/RegistryList.vue'
import CashierPrRegistryView from '@/views/cashier/PrRegistryView.vue'
import CashierTransactionRegistryView from '@/views/cashier/TransactionRegistryView.vue'

// Import for the 404 route
import PageNotFoundView from '@/views/PageNotFoundView.vue'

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
    {
      path: '/budget/registry-list',
      name: 'budget-registry-list',
      component: BudgetRegistryListView,
      meta: { requiresAuth: true, roles: ['budget'] }
    },
    {
      path: '/budget/allocation',
      name: 'budget-allocation',
      component: BudgetAllocationView,
      meta: { requiresAuth: true, roles: ['budget'] }
    },
    {
      path: '/budget/pr-registry/:transactionId',
      name: 'budget-pr-registry',
      component: BudgetPrRegistryView,
      meta: { requiresAuth: true, roles: ['budget'] }
    },
    {
      path: '/budget/transaction-registry/:transactionId',
      name: 'budget-transaction-registry',
      component: BudgetTransactionRegistryView,
      meta: { requiresAuth: true, roles: ['budget'] }
    },
    {
      path: '/budget/reports',
      name: 'budget-reports',
      component: BudgetReportsView,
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
      component: EnduserRegistryListView,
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
      component: ChiefRegistryListView,
      meta: { requiresAuth: true, roles: ['chief'] }
    },

    /**
     * Routes for the twg
     */
    {
      path: '/twg',
      name: 'twg',
      component: TwgDashboardView,
      meta: { requiresAuth: true, roles: ['twg'] }
    },
    {
      path: '/twg/registry-list',
      name: 'twg-registry-list',
      component: TwgRegistryListView,
      meta: { requiresAuth: true, roles: ['twg'] }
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
      component: CaoRegistryListView,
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
      component: RdRegistryListView,
      meta: { requiresAuth: true, roles: ['rd'] }
    },

    /**
     * Routes for the procurement
     */
    {
      path: '/procurement',
      name: 'procurement',
      component: ProcurementDashboardView,
      meta: { requiresAuth: true, roles: ['procurement'] }
    },
    {
      path: '/procurement/registry-list',
      name: 'procurement-registry-list',
      component: ProcurementRegistryListView,
      meta: { requiresAuth: true, roles: ['procurement'] }
    },
    {
      path: '/procurement/pr-registry/:transactionId',
      name: 'procurement-pr-registry',
      component: ProcurementPrRegistryView,
      meta: { requiresAuth: true, roles: ['procurement'] }
    },

    /**
     * Routes for the accounting
     */
    {
      path: '/accounting',
      name: 'accounting',
      component: AccountingDashboardView,
      meta: { requiresAuth: true, roles: ['accounting'] }
    },
    {
      path: '/accounting/registry-list',
      name: 'accounting-registry-list',
      component: AccountingPrRegistryListView,
      meta: { requiresAuth: true, roles: ['accounting'] }
    },
    {
      path: '/accounting/pr-registry/:transactionId',
      name: 'accounting-pr-registry',
      component: AccountingPrRegistryView,
      meta: { requiresAuth: true, roles: ['accounting'] }
    },
    {
      path: '/accounting/transaction-registry/:transactionId',
      name: 'accounting-transaction-registry',
      component: AccountingTransactionRegistryView,
      meta: { requiresAuth: true, roles: ['accounting'] }
    },

    /**
     * Routes for the records
     */
    {
      path: '/records',
      name: 'records',
      component: RecordsDashboardView,
      meta: { requiresAuth: true, roles: ['records'] }
    },
    {
      path: '/records/registry-list',
      name: 'records-registry-list',
      component: RecordsPrRegistryListView,
      meta: { requiresAuth: true, roles: ['records'] }
    },

    /**
     * Routes for the supply
     */
    {
      path: '/supply',
      name: 'supply',
      component: SupplyDashboardView,
      meta: { requiresAuth: true, roles: ['supply'] }
    },
    {
      path: '/supply/registry-list',
      name: 'supply-registry-list',
      component: SupplyPrRegistryListView,
      meta: { requiresAuth: true, roles: ['supply'] }
    },
    {
      path: '/supply/pr-registry/:transactionId',
      name: 'supply-pr-registry',
      component: SupplyPrRegistryView,
      meta: { requiresAuth: true, roles: ['supply'] }
    },

    /**
     * Routes for the processor
     */
    {
      path: '/processor',
      name: 'processor',
      component: ProcessorDashboardView,
      meta: { requiresAuth: true, roles: ['processor'] }
    },
    {
      path: '/processor/registry-list',
      name: 'processor-registry-list',
      component: ProcessorPrRegistryListView,
      meta: { requiresAuth: true, roles: ['processor'] }
    },

    /**
     * Routes for the cashier
     */
    {
      path: '/cashier',
      name: 'cashier',
      component: CashierDashboardView,
      meta: { requiresAuth: true, roles: ['cashier'] }
    },
    {
      path: '/cashier/registry-list',
      name: 'cashier-registry-list',
      component: CashierPrRegistryListView,
      meta: { requiresAuth: true, roles: ['cashier'] }
    },
    {
      path: '/cashier/pr-registry/:transactionId',
      name: 'cashier-pr-registry',
      component: CashierPrRegistryView,
      meta: { requiresAuth: true, roles: ['cashier'] }
    },
    {
      path: '/cashier/transaction-registry/:transactionId',
      name: 'cashier-transaction-registry',
      component: CashierTransactionRegistryView,
      meta: { requiresAuth: true, roles: ['cashier'] }
    },

    // 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not_found',
      component: PageNotFoundView
    }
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
        } else if (roles.includes('twg')) {
          next({ name: 'twg' });
        } else if (roles.includes('procurement')) {
          next({ name: 'procurement' });
        } else if (roles.includes('accounting')) {
          next({ name: 'accounting' });
        } else if (roles.includes('records')) {
          next({ name: 'records' });
        } else if (roles.includes('supply')) {
          next({ name: 'supply' });
        } else if (roles.includes('processor')) {
          next({ name: 'processor' });
        } else if (roles.includes('cashier')) {
          next({ name: 'cashier' });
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
      } else if (roles.includes('twg')) {
        next({ name: 'twg' });
      } else if (roles.includes('procurement')) {
        next({ name: 'procurement' });
      } else if (roles.includes('accounting')) {
        next({ name: 'accounting' });
      } else if (roles.includes('records')) {
        next({ name: 'records' });
      } else if (roles.includes('supply')) {
        next({ name: 'supply' });
      } else if (roles.includes('processor')) {
        next({ name: 'processor' });
      } else if (roles.includes('cashier')) {
        next({ name: 'cashier' });
      } else {
        next();
      }
    }
  }
});


export default router
