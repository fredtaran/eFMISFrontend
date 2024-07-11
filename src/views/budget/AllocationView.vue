<script setup>
import BudgetNavAndSidebar from '@/components/budget/NavAndSidebar.vue'
import AddAllocation from '@/components/budget/AddAllocation.vue'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'
import Swal from 'sweetalert2'
import { onMounted, ref } from 'vue';

// Initialize store
const store = useUserStore()

// Initialize variables
const search = ref('')
const allocations = ref()
const isFetchingData = ref(true)
const isAddAllocationModalOpen = ref(false)

// Initialize table header
const headers = ref([
    {
        align: 'center',
        key: 'line_item.name',
        title: 'Line Item'
    },
    {
        align: 'center',
        key: 'fund_source.name',
        title: 'Fund Source'
    },
    {
        align: 'center',
        key: 'program',
        title: 'Program'
    },
    {
        align: 'center',
        key: 'code',
        title: 'Code'
    },
    {
        align: 'center',
        key: 'amount',
        title: 'Amount'
    },
    {
        align: 'center',
        sortable: false,
        title: 'Action'
    }
])

// Method
const getAllocations = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/allocations', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            allocations.value = response.data.data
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

const openAddAllocationModal = () => {
    isAddAllocationModalOpen.value = true
}

const closeAddAllocationModal = () => {
    isAddAllocationModalOpen.value = false
    getAllocations()
}

// onMounted
onMounted(() => {
    getAllocations()
})

</script>

<template>
    <AddAllocation :is-add-allocation-modal-open="isAddAllocationModalOpen" @close="closeAddAllocationModal">
    </AddAllocation>

    <BudgetNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Allocation List
        </h1>

        <hr class="border border-slate-900 my-5">

        <button @click.prevent="openAddAllocationModal"
            class="mb-2 mx-1 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon>mdi-plus</v-icon> New allocation
        </button>

        <main>
            <v-card flat>
                <template v-slot:text>
                    <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                        hide-details single-line></v-text-field>
                </template>

                <v-data-table :headers="headers" :items="allocations" :search="search" :loading="isFetchingData"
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
                                {{ props.item.line_item.name }}
                            </td>

                            <td>
                                {{ props.item.fund_source.name }}
                            </td>

                            <td>
                                {{ props.item.program }}
                            </td>

                            <td>
                                {{ props.item.code }}
                            </td>

                            <td>
                                {{ new Intl.NumberFormat('fil-PH', {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                }).format(props.item.amount) }}
                            </td>

                            <td class="flex justify-center items-center">
                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                    title="Update" @click.prevent="">
                                    <v-icon dark>mdi-pencil</v-icon>
                                </button>
                            </td>
                        </tr>
                    </template>
                </v-data-table>
            </v-card>
        </main>
    </BudgetNavAndSidebar>
</template>