<script setup>
import SuperadminNavAndSidebar from '@/components/superadmin/NavAndSidebar.vue'
import AddDivision from '@/components/superadmin/AddDivision.vue'
import UpdateDivision from '@/components/superadmin/UpdateDivision.vue'
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const divisions = ref()
const isFetchingData = ref(false)
const isAddDivisionModalOpen = ref(false)
const isUpdateDivisionModalOpen = ref(false)
const divisionId = ref(0)

// Initialize table headers
const headers = ref([
    {
        align: 'center',
        key: 'name',
        title: 'Name',
    },
    {
        align: 'center',
        key: 'shorthand',
        title: 'Shorthand',
    },
    {
        align: 'center',
        key: 'id',
        title: 'Action',
    },
])

// Method
const getDivisions = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/divisions', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            divisions.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong",
            text: "Please contact your system administrator. Thank you.",
            icon: "error"
        })
    }
}

const openAddDivisionModal = () => {
    isAddDivisionModalOpen.value = true
}

const closeAddDivisionModal = () => {
    isAddDivisionModalOpen.value = false
    getDivisions()
}

const openUpdateDivisionModal = (id) => {
    isUpdateDivisionModalOpen.value = true
    divisionId.value = id
}

const closeUpdateDivisionModal = (id) => {
    isUpdateDivisionModalOpen.value = false
    divisionId.value = 0
    getDivisions()
}

const deleteDivision = (id) => {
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
                await apiClient.delete(`/api/divisions/${id}`, {
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + store.user.token
                    }
                }).then((response) => {
                    Swal.fire({
                        title: "Deleted!",
                        text: "Division has been deleted.",
                        icon: "success"
                    }).then(() => {
                        getDivisions()
                    })
                })
            } catch (err) {
                console.log(err)
                Swal.fire({
                    title: "Something went wrong",
                    text: "Please contact your system administrator. Thank you.",
                    icon: "error"
                })
            }
        }
        Swal.hideLoading()
    });
}

// onMounted
onMounted(() => {
    getDivisions()
})

</script>

<template>
    <AddDivision :is-add-division-open="isAddDivisionModalOpen" @close="closeAddDivisionModal"></AddDivision>
    <UpdateDivision :is-update-division-open="isUpdateDivisionModalOpen" :division-id="divisionId"
        @close="closeUpdateDivisionModal"></UpdateDivision>

    <SuperadminNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Division
        </h1>

        <hr class="border border-slate-900 my-5">

        <button @click.prevent="openAddDivisionModal"
            class="mb-2 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon>mdi-account-multiple-plus</v-icon> Add Division
        </button>

        <main>
            <v-card flat>
                <template v-slot:text>
                    <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                        hide-details single-line></v-text-field>
                </template>

                <v-data-table :headers="headers" :items="divisions" :search="search" :loading="isFetchingData"
                    loading-text="Please wait ...">

                    <template v-slot:headers="{ columns, isSorted, getSortIcon, toggleSort }">
                        <tr class="border-b-8">
                            <template v-for="column in columns" :key="column.key">
                                <td class="text-center">
                                    <span class="mr-2 cursor-pointer font-bold text-lg"
                                        @click="() => toggleSort(column)">{{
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
                            <td>
                                {{ props.item.name }}
                            </td>

                            <td>
                                {{ props.item.shorthand }}
                            </td>

                            <td>
                                <button type="button"
                                    class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                    title="Update" @click.prevent="openUpdateDivisionModal(props.item.id)">
                                    <v-icon dark>mdi-pencil</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-2 bg-[#EF5350] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#B71C1C] hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                                    title="Delete" @click.prevent="deleteDivision(props.item.id)">
                                    <v-icon>mdi-trash-can</v-icon>
                                </button>
                            </td>
                        </tr>
                    </template>
                </v-data-table>
            </v-card>
        </main>
    </SuperadminNavAndSidebar>
</template>