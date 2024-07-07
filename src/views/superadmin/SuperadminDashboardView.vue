<script setup>
import SuperadminNavAndSidebar from '@/components/superadmin/NavAndSidebar.vue'
import Users from '@/components/superadmin/Users.vue'
import Role from '@/components/superadmin/Role.vue'
import Permission from '@/components/superadmin/Permission.vue'
import { ref } from 'vue';

// Initialize variables
const title = ref('Users')

// Method
const switchTab = (type) => {
    title.value = String(type).charAt(0).toUpperCase() + String(type).substring(1)
}

</script>

<template>
    <SuperadminNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            {{ title }}
        </h1>

        <hr class="border border-slate-900 my-5">

        <div class="mb-2">
            <button type="button" @click="switchTab('users')" class="border border-slate-900 py-2 px-4 mr-2 rounded-lg bg-yellow-400 shadow-md font-bold hover:bg-yellow-500 hover:shadow-yellow-600" style="color: #172554;">
                <v-icon class="text-lg">mdi-account-multiple</v-icon> Users
            </button>

            <button type="button" @click="switchTab('roles')" class="border border-slate-900 py-2 px-4 mr-2 rounded-lg bg-yellow-400 shadow-md font-bold hover:bg-yellow-500 hover:shadow-yellow-900" style="color: #172554;">
                <!-- <v-icon class="text-lg">mdi-account-lock-open-outline</v-icon> Roles -->
                <v-icon class="text-lg">mdi-cog</v-icon> Roles
            </button>

            <button type="button" @click="switchTab('permissions')" class="border border-slate-900 py-2 px-4 mr-2 rounded-lg bg-yellow-400 shadow-md font-bold hover:bg-yellow-500 hover:shadow-yellow-900" style="color: #172554;">
                <v-icon class="text-lg">mdi-key-chain-variant</v-icon> Permissions
            </button>
        </div>

        <Users v-if="title == 'Users'" />
        <Role v-if="title == 'Roles'" />
        <Permission v-if="title == 'Permissions'" />
    </SuperadminNavAndSidebar>
</template>