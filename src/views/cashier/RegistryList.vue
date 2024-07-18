<script setup>
import CashierNavAndSidebar from '@/components/cashier/NavAndSidebar.vue'
import NewPurchaseRequest from '@/components/NewPurchaseRequest.vue'
import ForwardDocument from '@/components/ForwardModal.vue'
import PrTransactionDetails from '@/components/PrTransactionDetails.vue'
import NewTransaction from '@/components/NewTransaction.vue'
import AddStatus from '@/components/procurement/AddStatus.vue'
import Loader from '@/components/Loader.vue'
import Logs from '@/components/Logs.vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const isLoading = ref(false)
const search = ref('')
const purchaseRequests = ref()
const isFetchingData = ref(false)
const isTransactionDetailModalOpen = ref(false)
const isAddTransactionModalOpen = ref(false)
const isAddStatusModalOpen = ref(false)
const isAddPrModalOpen = ref(false)
const isLogModalOpen = ref(false)
const isForwardModalOpen = ref(false)
const transactionId = ref(0)

// Table header initialization
const headers = ref([
    {
        align: 'center',
        key: 'reference_no',
        title: 'Reference No.'
    },
    {
        align: 'center',
        key: 'purchase_details.pr',
        title: 'PR No.'
    },
    {
        align: 'center',
        key: 'obr_no',
        title: 'OBR No.'
    },
    {
        align: 'center',
        key: 'dv_no',
        title: 'DV No.'
    },
    {
        align: 'center',
        key: 'activity_title',
        title: 'Particular/Acitivity Title'
    },
    {
        align: 'center',
        title: 'Actions'
    }
])

// Method
const getTransactions = async () => {
    isFetchingData.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/purchase-details/owned-and-forwarded/${store.user.user.id}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            purchaseRequests.value = response.data.data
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

const openAddPrModal = () => {
    isAddPrModalOpen.value = true
}

const closeAddPrModal = () => {
    isAddPrModalOpen.value = false
    getTransactions()
}

const openLogModal = (id) => {
    isLogModalOpen.value = true
    transactionId.value = id
}

const closeLogModal = () => {
    isLogModalOpen.value = false
    transactionId.value = 0
}

const openForwardModal = (id) => {
    isForwardModalOpen.value = true
    transactionId.value = id
}

const closeForwardModal = () => {
    isForwardModalOpen.value = false
    transactionId.value = 0
    getTransactions()
}

const openTransactionDetailModal = (id) => {
    isTransactionDetailModalOpen.value = true
    transactionId.value = id
}

const closeTransactionDetailModal = () => {
    isTransactionDetailModalOpen.value = false
    transactionId.value = 0
}

const openAddNewTransactionModal = () => {
    isAddTransactionModalOpen.value = true
}

const closeAddNewTransactionModal = () => {
    isAddTransactionModalOpen.value = false
    getTransactions()
}

const receiveTransaction = async (id) => {
    isLoading.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.put(`/api/receive-transaction/${id}`, {}, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            Swal.fire({
                title: "Transaction successfully received",
                icon: "success"
            }).then(() => {
                getTransactions()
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
    isLoading.value = false
}

const retractTransaction = async (id) => {
    isLoading.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.put(`/api/retract-transaction/${id}`, {}, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            Swal.fire({
                title: "Transaction successfully retracted",
                icon: "success"
            }).then(() => {
                getTransactions()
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
    isLoading.value = false
}

const openAddStatusModal = (id) => {
    isAddStatusModalOpen.value = true
    transactionId.value = id
}

const closeAddStatusModal = () => {
    isAddStatusModalOpen.value = false
    transactionId.value = 0
    getTransactions()
}

// onMounted
onMounted(() => {
    getTransactions()
})

</script>

<template>
    <NewPurchaseRequest :is-add-pr-modal-open="isAddPrModalOpen" @close="closeAddPrModal"></NewPurchaseRequest>
    <NewTransaction :is-add-transaction-modal-open="isAddTransactionModalOpen" @close="closeAddNewTransactionModal"></NewTransaction>
    <Logs :is-logs-modal-open="isLogModalOpen" :transaction-id="transactionId" @close="closeLogModal"></Logs>
    <ForwardDocument :is-forward-modal-open="isForwardModalOpen" :transaction-id="transactionId"
        @close="closeForwardModal"></ForwardDocument>
    <PrTransactionDetails :is-transaction-detail-modal-open="isTransactionDetailModalOpen"
        :transaction-id="transactionId" @close="closeTransactionDetailModal"></PrTransactionDetails>
    <AddStatus :is-add-status-modal-open="isAddStatusModalOpen" :transaction-id="transactionId"
        @close="closeAddStatusModal"></AddStatus>

    <CashierNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Registry List
        </h1>

        <hr class="border border-slate-900 my-5">

        <button @click.prevent="openAddPrModal"
            class="mb-2 mx-1 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon>mdi-receipt-text-plus</v-icon> New purchase request
        </button>

        <button @click.prevent="openAddNewTransactionModal"
            class="mb-2 mx-1 border py-2 px-5 rounded-lg font-bold shadow-md hover:bg-gray-300 hover:shadow-gray-500 bg-slate-50"
            style="color: #1e40af !important;">
            <v-icon>mdi-dots-horizontal</v-icon> New others
        </button>

        <main>
            <v-card flat>
                <template v-slot:text>
                    <v-text-field v-model="search" label="Search" prepend-inner-icon="mdi-magnify" variant="outlined"
                        hide-details single-line></v-text-field>
                </template>

                <v-data-table :headers="headers" :items="purchaseRequests" :search="search" :loading="isFetchingData"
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
                                {{ props.item.reference_no }}
                            </td>

                            <td>
                                {{ props.item.purchase_details[0]?.pr_no || "-" }}
                            </td>

                            <td>
                                {{ props.item.obr_no || "-" }}
                            </td>

                            <td>
                                {{ props.item.dv_no || "-" }}
                            </td>

                            <td>
                                {{ props.item.activity_title }}
                            </td>

                            <td class="flex justify-center items-center" v-if="props.item.received">
                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#26C6DA] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#006064] hover:shadow-[#006064] transition duration-150 ease-in-out"
                                    title="View Logs" @click.prevent="openLogModal(props.item.id)">
                                    <v-icon>mdi-file-eye-outline</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#5C6BC0] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1A237E] hover:shadow-[#1A237E] transition duration-150 ease-in-out"
                                    title="View Transaction" @click.prevent="openTransactionDetailModal(props.item.id)">
                                    <v-icon>mdi-eye-outline</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                    title="Update"
                                    @click.prevent="$router.push({ name: 'cashier-pr-registry', params: { transactionId: props.item.id } })"
                                    v-if="props.item.is_pr">
                                    <v-icon dark>mdi-pencil</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#66BB6A] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#1B5E20] hover:shadow-[#1B5E20] transition duration-150 ease-in-out"
                                    title="Update"
                                    @click.prevent="$router.push({ name: 'cashier-transaction-registry', params: { transactionId: props.item.id } })"
                                    v-else>
                                    <v-icon dark>mdi-pencil</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#FFA726] rounded-full border-none text-white hover:border hover:shadow-lg hover:bg-[#E65100] hover:shadow-[#E65100] transition duration-150 ease-in-out"
                                    title="Add Status" @click.prevent="openAddStatusModal(props.item.id)">
                                    <v-icon>mdi-progress-clock</v-icon>
                                </button>

                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#26A69A] rounded-full border-none text-white hover:bg-[#004D40] hover:border hover:shadow-lg hover:shadow-[#004D40] transition duration-150 ease-in-out"
                                    title="Forward" @click.prevent="openForwardModal(props.item.id)">
                                    <v-icon>mdi-share-outline</v-icon>
                                </button>
                            </td>

                            <td class="flex justify-center items-center"
                                v-else-if="store.user?.user.id == props.item.from && !props.item.received">
                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#EF5350] rounded-full border-none text-white hover:bg-[#B71C1C] hover:border hover:shadow-lg hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                                    title="Retract" @click.prevent="retractTransaction(props.item.id)">
                                    <v-icon>mdi-share-off</v-icon>
                                </button>
                            </td>

                            <td class="flex justify-center items-center" v-else>
                                <button type="button"
                                    class="p-2 mx-0.5 bg-[#26A69A] rounded-full border-none text-white hover:bg-[#004D40] hover:border hover:shadow-lg hover:shadow-[#004D40] transition duration-150 ease-in-out"
                                    title="Receive" @click.prevent="receiveTransaction(props.item.id)">
                                    <v-icon>mdi-download-outline</v-icon>
                                </button>
                            </td>
                        </tr>
                    </template>
                </v-data-table>
            </v-card>
        </main>
    </CashierNavAndSidebar>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>