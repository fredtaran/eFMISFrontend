<script setup>
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import AddRole from './AddRole.vue'
import UpdateRole from './UpdateRole.vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const roles = ref()
const isFetchingData = ref(true)
const isAddRoleOpen = ref(false)
const isUpdateRoleOpen = ref(false)
const roleId = ref(0)

// Initialize table headers
const headers = ref([
    {
        align: 'center',
        title: 'Role Name'
    },
    {
        align: 'center',
        key: 'id',
        title: 'Action'
    },
])

// Method
const getRoles = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/roles', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            roles.value = response.data.data
        })
    } catch (err) {
        if (err.response.status == 403) {
            Swal.fire({
                title: err.response.statusText,
                text: err.response.data.message,
                icon: "error"
            })
        } else {
            Swal.fire({
                title: "Something went wrong",
                text: "Please contact your system administrator. Thank you.",
                icon: "error"
            })
        }
    }
    isFetchingData.value = false
}

const openAddRoleModal = () => {
    isAddRoleOpen.value = true
}

const closeAddRoleModal = () => {
    isAddRoleOpen.value = false
    getRoles()
}

const openUpdateRoleModal = (id) => {
    isUpdateRoleOpen.value = true
    roleId.value = id
}

const closeUpdateRole = () => {
    isUpdateRoleOpen.value = false
    roleId.value = 0
    getRoles()
}

const deleteRole = (id) => {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then(async (result) => {
        Swal.showLoading()
        if (result.isConfirmed) {
            try {
                await apiClient.get('/sanctum/csrf-cookie')
                await apiClient.delete(`/api/roles/${id}`, {
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + store.user.token
                    }
                }).then((response) => {
                    Swal.fire({
                        title: "Deleted!",
                        text: "Role has been deleted.",
                        icon: "success"
                    }).then(() => {
                        getLineItems()
                    })
                })
            } catch (err) {
                console.log(err)
                if (err.response.status == 403) {
                    Swal.fire({
                        title: err.response.statusText,
                        text: err.response.data.message,
                        icon: "error"
                    })
                } else {
                    Swal.fire({
                        title: "Something went wrong",
                        text: "Please contact your system administrator. Thank you.",
                        icon: "error"
                    })
                }
            }
        }
        Swal.hideLoading()
    });
}

// onMounted
onMounted(() => {
    getRoles()
})

</script>

<template>
    <AddRole :is-add-role-open="isAddRoleOpen" @close="closeAddRoleModal"></AddRole>
    <UpdateRole :is-update-role-open="isUpdateRoleOpen" :role-id="roleId" @close="closeUpdateRole"></UpdateRole>

    <button @click.prevent="openAddRoleModal"
        class="mb-2 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
        style="color: #1e40af !important;">
        <v-icon dark>mdi-account-cog</v-icon> Add Role
    </button>

    <main>
        <v-card flat>
            <template v-slot:text>
                <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                    hide-details single-line></v-text-field>
            </template>

            <v-data-table :headers="headers" :items="roles" :search="search" :loading="isFetchingData"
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
                        <td class="">
                            {{ String(props.item.name).toUpperCase() }}
                        </td>

                        <td class="flex justify-center items-center">
                            <button type="button"
                                class="p-2 mx-2 bg-[#42A5F5] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#0D47A1] hover:shadow-[#0D47A1] transition duration-150 ease-in-out"
                                title="Assign Permission"
                                @click.prevent="$router.push({ name: 'superadmin-permission', params: { roleId: props.item.id } })">
                                <v-icon dark>mdi-key-plus</v-icon>
                            </button>

                            <button type="button"
                                class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                title="Update" @click.prevent="openUpdateRoleModal(props.item.id)">
                                <v-icon dark>mdi-pencil</v-icon>
                            </button>

                            <button type="button"
                                class="p-2 mx-2 bg-[#EF5350] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#B71C1C] hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                                title="Delete" @click.prevent="deleteRole(props.item.id)">
                                <v-icon dark>mdi-trash-can</v-icon>
                            </button>
                        </td>
                    </tr>
                </template>
            </v-data-table>
        </v-card>
    </main>
</template>