<script setup>
import { initDrawers, initDropdowns } from 'flowbite'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Loader from '../Loader.vue'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'

// Load the necessary methods needed by the flowbite drawers
onMounted(() => {
    initDrawers();
    initDropdowns();

    // Assigned the name from the store to the name variable
    if (store.user.user.middlename == null || store.user.user.middlename == "" || store.user.user.middlename == undefined) {
        name.value = `${store.user.user.firstname} ${store.user.user.lastname}`
    } else {
        name.value = `${store.user.user.firstname} ${store.user.user.middlename[0] + "."} ${store.user.user.lastname}`
    }
})

// Initialize store and router
const router = useRouter()
const store = useUserStore()

// Initialize variables 
const isLoading = ref(false)
const name = ref('')

// Method
const logout = async () => {
    try {
        isLoading.value = true
        await apiClient.get('/sanctum/csrf-cookie')
        await store.logout()
        isLoading.value = false
        router.push({ name: 'login' })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: "error"
        })
    }
}

</script>

<template>
    <nav class="fixed top-0 z-50 w-full bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div class="px-3 py-3 lg:px-5 lg:pl-3">
            <div class="flex items-center justify-between">
                <div class="flex items-center justify-start rtl:justify-end">
                    <!-- Hamburger button -->
                    <button data-drawer-target="logo-sidebar" data-drawer-toggle="logo-sidebar"
                        aria-controls="logo-sidebar" type="button"
                        class="inline-flex items-center p-2 text-sm text-gray-500 rounded-lg sm:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600">
                        <span class="sr-only">Open sidebar</span>
                        <svg class="w-6 h-6" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20"
                            xmlns="http://www.w3.org/2000/svg">
                            <path clip-rule="evenodd" fill-rule="evenodd"
                                d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z">
                            </path>
                        </svg>
                    </button>
                    <!-- End hamburger button -->

                    <!-- Brand logo -->
                    <RouterLink to="" class="flex ms-2 md:me-24">
                        <img src="@/assets/images/logo.png" class="h-8 me-3" alt="DOH CHD-NM Logo" />
                        <span
                            class="self-center text-xl font-semibold sm:text-2xl whitespace-nowrap dark:text-white">eFMIS</span>
                    </RouterLink>
                    <!-- End brand logo -->
                </div>

                <!-- Photo option -->
                <div class="flex items-center">
                    <div class="flex items-center ms-3">
                        <div>
                            <button type="button"
                                class="flex text-sm bg-gray-800 rounded-full focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
                                aria-expanded="false" data-dropdown-toggle="dropdown-user">
                                <span class="sr-only">Open user menu</span>
                                <img class="w-8 h-8 rounded-full" src="@/assets/images/user-default.png"
                                    alt="user photo">
                            </button>
                        </div>
                        <div class="z-50 hidden my-4 text-base list-none bg-white divide-y divide-gray-100 rounded shadow dark:bg-gray-700 dark:divide-gray-600"
                            id="dropdown-user">
                            <div class="px-4 py-3" role="none">
                                <p class="text-sm text-gray-900 font-bold dark:text-white" role="none">
                                    {{ name }}
                                </p>
                            </div>
                            <ul class="py-1" role="none">
                                <li>
                                    <a @click="logout" href="#"
                                        class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-300"
                                        role="menuItem">Signout</a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <!-- End photo option -->
            </div>
        </div>
    </nav>

    <!-- Sidebar -->
    <aside id="logo-sidebar"
        class="fixed top-0 left-0 z-40 w-64 h-screen pt-20 transition-transform -translate-x-full bg-white border-r border-gray-200 sm:translate-x-0 dark:bg-gray-800 dark:border-gray-700"
        aria-label="Sidebar">
        <div class="h-full px-3 pb-4 overflow-y-auto bg-white dark:bg-gray-800">
            <ul class="space-y-2 font-medium">
                <li>
                    <RouterLink :to="{ name: 'superadmin' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-cog-outline</v-icon>
                        <span class="ms-3">Dashboard</span>
                    </RouterLink>
                </li>

                <li>
                    <RouterLink :to="{ name: 'superadmin-divisions' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-account-group</v-icon>
                        <span class="ms-3">Division</span>
                    </RouterLink>
                </li>

                <li>
                    <RouterLink :to="{ name: 'superadmin-sections' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-account-group</v-icon>
                        <span class="ms-3">Section</span>
                    </RouterLink>
                </li>

                <li>
                    <RouterLink :to="{ name: 'superadmin-line-items' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-credit-card</v-icon>
                        <span class="ms-3">Line Item</span>
                    </RouterLink>
                </li>

                <li>
                    <RouterLink :to="{ name: 'superadmin-fund-sources' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-cash</v-icon>
                        <span class="ms-3">Fund Source</span>
                    </RouterLink>
                </li>

                <li>
                    <RouterLink :to="{ name: 'superadmin-uacs' }"
                        class="flex items-center p-2 text-gray-900 font-bold rounded-lg hover:bg-gray-100 group">
                        <v-icon class="text-lg">mdi-book-alphabet</v-icon>
                        <span class="ms-3">UACS</span>
                    </RouterLink>
                </li>
            </ul>
        </div>
    </aside>
    <!-- End sidebar -->

    <!-- Content -->
    <div class="p-4 sm:ml-64">
        <div class="p-4 rounded-lg mt-20 bg-[#D3D3D3]/50">
            <slot />
        </div>
    </div>
    <!-- End content -->

    <!-- Loader -->
    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
    <!-- End loader -->
</template>