<script setup>
import AddPermission from '@/components/superadmin/AddPermission.vue'
import UpdatePermission from '@/components/superadmin/UpdatePermission.vue'
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'
import Swal from 'sweetalert2'
import apiClient from '@/services/apiClient'

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const permissions = ref()
const isFetchingData = ref(true)
const isAddPermissionOpen = ref(false)
const isUpdatePermissionOpen = ref(false)
const permissionId = ref(0)

// Initialize table headers
const headers = ref([
    {
        align: 'center',
        title: 'Permission Name'
    },
    {
        align: 'center',
        key: 'id',
        title: 'Action'
    },
])

// Method
const getPermissions = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/permissions', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            permissions.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong",
            text: "Please contact your system administrator. Thank you.",
            icon: "warning"
        })
    }
    isFetchingData.value = false
}

const openAddPermissionModal = () => {
    isAddPermissionOpen.value = true
}

const closeAddPermissionModal = () => {
    isAddPermissionOpen.value = false
    getPermissions()
}

const openUpdatePermissionModal = (id) => {
    isUpdatePermissionOpen.value = true
    permissionId.value = id
}

const closeUpdatePermissionModal = () => {
    isUpdatePermissionOpen.value = false
    permissionId.value = 0
    getPermissions()
}

// onMounted
onMounted(() => {
    getPermissions()
})

</script>

<template>
    <AddPermission :is-add-permission-open="isAddPermissionOpen" @close="closeAddPermissionModal"></AddPermission>
    <UpdatePermission :is-update-permission-open="isUpdatePermissionOpen" :permission-id="permissionId"
        @close="closeUpdatePermissionModal"></UpdatePermission>

    <main>
        <button @click.prevent="openAddPermissionModal"
            class="mb-2 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon dark>mdi-key-plus</v-icon> Add Permission
        </button>

        <v-card flat>
            <template v-slot:text>
                <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                    hide-details single-line></v-text-field>
            </template>

            <v-data-table :headers="headers" :items="permissions" :search="search" :loading="isFetchingData"
                loading-text="Please wait ...">

                <template v-slot:headers="{ columns, isSorted, getSortIcon, toggleSort }">
                    <tr class="border-b-8">
                        <template v-for="column in columns" :key="column.key">
                            <td class="text-center">
                                <span class="mr-2 cursor-pointer font-bold text-lg" @click="() => toggleSort(column)">{{
                                    column.title }}</span>
                                <template v-if="isSorted(column)">
                                    <v-icon :icon="getSortIcon(column)"></v-icon>
                                </template>
                            </td>
                        </template>
                    </tr>
                </template>

                <template v-slot:item="props">
                    <tr class="text-center">
                        <td>
                            {{ props.item.name }}
                        </td>

                        <td>
                            <button type="button"
                                class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                title="Update" @click.prevent="openUpdatePermissionModal(props.item.id)">
                                <v-icon dark>mdi-pencil</v-icon>
                            </button>

                        </td>
                    </tr>
                </template>
            </v-data-table>
        </v-card>
    </main>
</template>