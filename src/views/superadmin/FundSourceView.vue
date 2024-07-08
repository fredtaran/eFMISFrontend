<script setup>
import SuperadminNavAndSidebar from '@/components/superadmin/NavAndSidebar.vue'
import AddFundSource from '@/components/superadmin/AddFundSource.vue'
import UpdateFundSource from '@/components/superadmin/UpdateFundSource.vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const fundSources = ref()
const isFetchingData = ref(false)
const isAddFundSourceModalOpen = ref(false)
const isUdpdateFundSourceModalOpen = ref(false)
const fundSourceId = ref(0)

// Initialize table headers
const headers = ref([
    {
        align: 'center',
        key: 'name',
        title: 'Name'
    },
    {
        align: 'center',
        ket: 'code',
        title: 'Code'
    },
    {
        align: 'center',
        ket: 'line_id',
        title: 'Line Item'
    },
    {
        align: 'center',
        sortable: false,
        title: 'Action'
    }
])

// Method
const getFundSources = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/fund-sources/', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            fundSources.value = response.data.data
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

const openAddFundSourceModal = () => {
    isAddFundSourceModalOpen.value = true
}

const closeAddFundSourceModal = () => {
    isAddFundSourceModalOpen.value = false
    getFundSources()
}

const openUpdateFundSourceModal = (id) => {
    isUdpdateFundSourceModalOpen.value = true
    fundSourceId.value = id
}

const closeUpdateFundSourceModal = () => {
    isUdpdateFundSourceModalOpen.value = false
    fundSourceId.value = 0
    getFundSources()
}

const deleteFundSource = (id) => {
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
                await apiClient.delete(`/api/fund-sources/${id}`, {
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + store.user.token
                    }
                }).then((response) => {
                    Swal.fire({
                        title: "Deleted!",
                        text: "Fund source has been deleted.",
                        icon: "success"
                    }).then(() => {
                        getFundSources()
                    })
                })
            } catch (err) {
                console.log(err)
                Swal.fire({
                    title: err.response.statusText,
                    text: err.response.data.message,
                    icon: "error"
                })
            }
        }
        Swal.hideLoading()
    });
}

// onMounted
onMounted(() => {
    getFundSources()
})

</script>

<template>
    <AddFundSource :is-add-fund-source-open="isAddFundSourceModalOpen" @close="closeAddFundSourceModal"></AddFundSource>
    <UpdateFundSource :is-update-fund-source-open="isUdpdateFundSourceModalOpen" :fund-source-id="fundSourceId" @close="closeUpdateFundSourceModal"></UpdateFundSource>

    <SuperadminNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Fund Sources
        </h1>

        <hr class="border border-slate-900 my-5">

        <button @click.prevent="openAddFundSourceModal"
            class="mb-2 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon>mdi-cash-fast</v-icon> Add Fund Source
        </button>

        <main>
            <v-card flat>
                <template v-slot:text>
                    <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                        hide-details single-line></v-text-field>
                </template>

                <v-data-table :headers="headers" :items="fundSources" :search="search" :loading="isFetchingData"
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
                                {{ props.item.code }}
                            </td>

                            <td>
                                {{ props.item.line_item ? props.item.line_item.name : "-" }}
                            </td>

                            <td>
                                <button type="button"
                                    class="p-2 mx-2 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                    title="Update" @click.prevent="openUpdateFundSourceModal(props.item.id)">
                                    <v-icon dark>mdi-pencil</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-2 bg-[#EF5350] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#B71C1C] hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                                    title="Delete" @click.prevent="deleteFundSource(props.item.id)">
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