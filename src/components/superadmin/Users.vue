<script setup>
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import AddUser from './AddUser.vue'
import UpdateUser from './UpdateUser.vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const users = ref()
const isFetchingData = ref(true)
const isAddUserModalOpen = ref(false)
const isUpdateUserModalOpen = ref(false)
const userId = ref(0)

// Initialize table headers
const headers = ref([
    {
        align: 'center',
        key: 'lastname',
        title: 'Name',
    },
    {
        align: 'center',
        key: 'roles[0].name',
        title: 'Role'
    },
    {
        align: 'center',
        key: 'username',
        title: 'Username'
    },
    {
        align: 'center',
        key: 'division.division_name',
        title: 'Division'
    },
    {
        align: 'center',
        sortable: false,
        key: 'id',
        title: 'Action'
    },
])

// Method
const getUsers = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/users', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            users.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: "error"
        })
    }
    isFetchingData.value = false
}

const fullname = (firstname, middlename, lastname, suffix) => {
    if (suffix == null) {
        if (!(middlename == null || middlename == "")) {
            const initial = middlename.charAt(0).toUpperCase() + "."
            return `${lastname}, ${firstname} ${initial}`
        }
        return `${lastname}, ${firstname}`
    } else {
        if (!(middlename == null || middlename == "")) {
            const initial = middlename.charAt(0).toUpperCase() + "."
            return `${lastname}, ${firstname} ${suffix + ","} ${initial}`
        }
        return `${lastname}, ${firstname} ${suffix + ","} ${middlename}`
    }
}

const openAddUserModal = () => {
    isAddUserModalOpen.value = true
}

const closeAddModal = () => {
    isAddUserModalOpen.value = false
    getUsers()
}

const openUpdateUserModal = (id) => {
    isUpdateUserModalOpen.value = true
    userId.value = id
}

const closeUpdateModal = () => {
    isUpdateUserModalOpen.value = false
    userId.value = 0
    getUsers()
}

// onMounted
onMounted(() => {
    getUsers()
})

</script>

<template>
    <AddUser :is-add-user-open="isAddUserModalOpen" @close="closeAddModal"></AddUser>
    <UpdateUser :is-update-user-open="isUpdateUserModalOpen" :user-id="userId" @close="closeUpdateModal"></UpdateUser>

    <button @click.prevent="openAddUserModal"
        class="mb-2 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
        style="color: #1e40af !important;">
        <v-icon>mdi-account-plus</v-icon> Add User
    </button>

    <main>
        <v-card flat>
            <template v-slot:text>
                <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                    hide-details single-line></v-text-field>
            </template>

            <v-data-table :headers="headers" :items="users" :search="search" :loading="isFetchingData"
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
                    <tr class="text-center border-b-2 pt-4">
                        <td>{{ fullname(props.item.firstname, props.item.middlename, props.item.lastname,
                            props.item.suffix) }}
                        </td>

                        <td>
                            <span
                                class="bg-blue-100 text-blue-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded dark:bg-blue-900 dark:text-blue-300">{{
                                    props.item.roles[0].name }}</span>
                        </td>

                        <td>
                            {{ props.item.username }}
                        </td>

                        <td>
                            {{ props.item.division? props.item.division.name : "-" }}
                        </td>

                        <td>
                            <button type="button"
                                class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                title="Update" @click.prevent="openUpdateUserModal(props.item.id)">
                                <v-icon dark>mdi-pencil</v-icon>
                            </button>

                            <button type="button"
                                class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                title="Deactivate" @click.prevent="() => { console.log('active') }"
                                :disabled="props.item.roles[0].name == 'superadmin'" v-if="props.item.active" :class="{ 'cursor-not-allowed': props.item.roles[0].name == 'superadmin' }">
                                <v-icon>mdi-lock-open-variant</v-icon>
                            </button>

                            <button type="button"
                                class="p-2 mx-2 bg-[#EF5350] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#B71C1C] hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                                title="Activate" @click.prevent=""
                                :disabled="props.item.roles[0].name == 'superadmin'" v-else :class="{ 'cursor-not-allowed': props.item.roles[0].name == 'superadmin' }">
                                <v-icon dark>mdi-lock</v-icon>
                            </button>
                        </td>
                    </tr>
                </template>
            </v-data-table>
        </v-card>
    </main>
</template>