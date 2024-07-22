<script setup>
import apiClient from '@/services/apiClient'
import Loader from './Loader.vue'
import Swal from 'sweetalert2'
import { ref, watch } from 'vue'
import { useUserStore } from '@/store'
import dayjs from 'dayjs'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isTransactionDetailModalOpen: {
        type: Boolean,
        required: true
    },

    transactionId: {
        type: Number,
        required: true
    }
})

// Initialize emits
const emit = defineEmits([
    'close'
])

// Initialize variables
const is_pr = ref()
const isLoading = ref(false)
const pr_no = ref()
const pr_timestamp = ref()
const bo_no = ref()
const bo_timestamp = ref()
const po_no = ref()
const po_timestamp = ref()
const act_title = ref()
const creditor = ref()
const obr_no = ref()
const obr_timestamp = ref()
const accounts = ref([])
const amount_obligated = ref()
const month_obligated = ref()
const year_obligated = ref()
const iar = ref(false)
const amount_disbursed = ref()
const month_disbursed = ref()
const year_disbursed = ref()
const dv_no = ref()
const unpaid_obligation = ref()
const ada_no = ref()
const remarks = ref()

// Methods
const closeTransactionDetailModal = () => {
    emit('close')
}

const getMonthName = (monthNumber) => {
    if (monthNumber != null) {
        const adjustedMonthNumber = monthNumber - 1
        const date = new Date(2024, adjustedMonthNumber, 1)
        const monthName = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(date)
        return monthName
    }

    return ""
}

// Watch
watch(() => props.isTransactionDetailModalOpen, async () => {
    if (props.transactionId > 0) {
        isLoading.value = true
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/transactions/${props.transactionId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                act_title.value = response.data.data.activity_title
                is_pr.value = response.data.data.is_pr
                pr_no.value = response.data.data.purchase_details[0]?.pr_no
                pr_timestamp.value = response.data.data.purchase_details[0]?.pr_timestamp ? dayjs(response.data.data.purchase_details[0].pr_timestamp).format('YYYY-MM-DD') : ""
                bo_no.value = response.data.data.purchase_details[0]?.budget_no
                bo_timestamp.value = response.data.data.purchase_details[0]?.bno_timestamp ? dayjs(response.data.data.purchase_details[0].bno_timestamp).format('YYYY-MM-DD') : ""
                po_no.value = response.data.data.purchase_details[0]?.po_no
                po_timestamp.value = response.data.data.purchase_details[0]?.po_timestamp ? dayjs(response.data.data.purchase_details[0].po_timestamp).format('YYYY-MM-DD') : ""
                creditor.value = response.data.data.creditor
                obr_no.value = response.data.data.obr_no
                obr_timestamp.value = response.data.data.obr_timestamp ? dayjs(response.data.data.obr_timestamp).format('YYYY-MM-DD') : ""
                accounts.value = response.data.data.accounts
                amount_obligated.value = response.data.data.obr_amount
                month_obligated.value = getMonthName(response.data.data.obr_month)
                year_obligated.value = response.data.data.obr_year
                if (response.data.data.purchase_details[0]?.iar) {
                    iar.value = true
                }
                amount_disbursed.value = response.data.data.dv_amount
                month_disbursed.value = getMonthName(response.data.data.dv_month)
                year_disbursed.value = response.data.data.dv_year
                dv_no.value = response.data.data.dv_no
                unpaid_obligation.value = response.data.data.obr_unpaid
                ada_no.value = response.data.data.ada_no
                remarks.value = response.data.data.remarks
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
    isLoading.value = false
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isTransactionDetailModalOpen">

        <div class="bg-white p-5 rounded-[5px] relative animate-fade-in-up">
            <button type="button"
                class="absolute right-0 mr-4 top-3 bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 mt-2 px-4 rounded"
                @click="closeTransactionDetailModal">Close
            </button>

            <div class="mb-4">
                <h2 class="text-2xl">Transaction Details</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <!-- Data -->
            <div class="w-[50vw] h-[80vh] mx-auto overflow-y-auto">
                <!-- PR Details -->
                <div v-if="is_pr">
                    <!-- PR No -->
                    <div class="mt-2 grid grid-cols-2 gap-3">
                        <div>
                            <label for="pr_no" class="block mb-1 text-md font-bold text-gray-600">Purchase
                                Request
                                No.</label>
                            <div class="relative">
                                <input type="text" name="pr_no"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                    id="pr_no" v-model="pr_no" readonly>
                            </div>
                        </div>

                        <div>
                            <label for="pr_timestamp" class="block mb-1 text-md font-bold text-gray-600">Date PR
                                No Generated</label>
                            <div class="relative">
                                <input type="date" name="pr_timestamp"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                    id="pr_timestamp" v-model="pr_timestamp" readonly>
                            </div>
                        </div>
                    </div>
                    <!-- End PR no -->

                    <!-- Budget No -->
                    <div class="mt-2 grid grid-cols-2 gap-3">
                        <div>
                            <label for="bo_no" class="block mb-1 text-md font-bold text-gray-600">Budget
                                No.</label>
                            <div class="relative">
                                <input type="text" name="bo_no"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                    id="bo_no" v-model="bo_no" readonly>
                            </div>
                        </div>

                        <div>
                            <label for="bo_timestamp" class="block mb-1 text-md font-bold text-gray-600">Date
                                Budget No Generated</label>
                            <div class="relative">
                                <input type="date" name="bo_timestamp"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                    id="bo_timestamp" v-model="bo_timestamp" readonly>
                            </div>
                        </div>
                    </div>
                    <!-- End budget no -->

                    <!-- PO No -->
                    <div class="mt-2 grid grid-cols-2 gap-3">
                        <div>
                            <label for="po_no" class="block mb-1 text-md font-bold text-gray-600">Purchase Order
                                No.</label>
                            <div class="relative">
                                <input type="text" name="po_no"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                    id="po_no" v-model="po_no" readonly>
                            </div>
                        </div>

                        <div>
                            <label for="po_timestamp" class="block mb-1 text-md font-bold text-gray-600">Date PO
                                No Generated</label>
                            <div class="relative">
                                <input type="date" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    autocomplete="off" id="po_timestamp" v-model="po_timestamp" readonly>
                            </div>
                        </div>
                    </div>
                    <!-- End PO no -->
                </div>
                <!-- End PR details -->

                <!-- Particulars No -->
                <div class="mt-2">
                    <div>
                        <label for="particulars" class="block mb-1 text-md font-bold text-gray-600">Acitivity
                            Title/Particulars</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" id="particulars" v-model="act_title" readonly>
                        </div>
                    </div>
                </div>
                <!-- End particulars no -->

                <!-- Creditor -->
                <div class="mt-2">
                    <div>
                        <label for="creditor" class="block mb-1 text-md font-bold text-gray-600">Creditor</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" id="creditor" v-model="creditor" readonly>
                        </div>
                    </div>
                </div>
                <!-- End creditor -->

                <!-- OBR No -->
                <div class="mt-2 grid grid-cols-2 gap-3">
                    <div>
                        <label for="obr_no" class="block mb-1 text-md font-bold text-gray-600">OBR
                            No.</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" id="obr_no" v-model="obr_no" readonly>
                        </div>
                    </div>

                    <div>
                        <label for="obr_timestamp" class="block mb-1 text-md font-bold text-gray-600">Date
                            OBR No Generated</label>
                        <div class="relative">
                            <input type="date" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" id="obr_timestamp" v-model="obr_timestamp" readonly>
                        </div>
                    </div>
                </div>
                <!-- End obr no -->

                <!-- Accounts -->
                <div>
                    <span class="block mb-1 text-md font-bold text-gray-600">Accounts</span>
                    <div class="grid grid-cols-3 gap-3 mb-2" v-for="uacs in accounts" :key="uacs.id">
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" :id="`${uacs.uacs.id}`" :value="`${uacs.uacs.title}`" readonly>
                        </div>

                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" :id="`${uacs.uacs.id}`" :value="`${uacs.uacs.code}`" readonly>
                        </div>

                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                autocomplete="off" :id="`${uacs.uacs.id}`"
                                :value="`${new Intl.NumberFormat('fil-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(uacs.amount)}`"
                                readonly>
                        </div>
                    </div>
                </div>
                <!-- End accounts -->

                <!-- Obligation amount -->
                <div class="mt-2 grid grid-cols-3 gap-3">
                    <div>
                        <label for="obligate_amount" class="block mb-1 text-md font-bold text-gray-600">Amount
                            Obligated</label>
                        <div class="relative">
                            <input type="text" name="obr_amount"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="obligate_amount" v-model="amount_obligated" readonly>
                        </div>
                    </div>

                    <div>
                        <label for="month_obligated" class="block mb-1 text-md font-bold text-gray-600">Month
                            Obligated</label>
                        <div class="relative">
                            <input type="text" name="obr_month"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="month_obligated" v-model="month_obligated" readonly>
                        </div>
                    </div>

                    <div>
                        <label for="year_obligated" class="block mb-1 text-md font-bold text-gray-600">Year
                            Obligated</label>
                        <div class="relative">
                            <input type="text" name="obr_year"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="year_obligated" v-model="year_obligated" readonly>
                        </div>
                    </div>
                </div>
                <!-- End obligation amount -->

                <!-- IAR -->
                <div class="mt-2" v-if="is_pr">
                    <input id="iar" type="checkbox" v-model="iar"
                        class="w-5 h-5 text-blue-600 bg-gray-100 rounded focus:ring-blue-500 focus:ring-2"
                        style="border: 1px solid black" disabled>
                    <label for="iar" class="ms-2 text-md font-bold text-gray-900">Is inspection and acceptance
                        done?</label>
                </div>
                <!-- End IAR -->

                <!-- Disbursement amount -->
                <div class="mt-2 grid grid-cols-3 gap-3">
                    <div>
                        <label for="disbursed_amount" class="block mb-1 text-md font-bold text-gray-600">Amount
                            Disbursed</label>
                        <div class="relative">
                            <input type="text" name="dv_amount"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="disbursed_amount" v-model="amount_disbursed" readonly>
                        </div>
                    </div>

                    <div>
                        <label for="month_disbursed" class="block mb-1 text-md font-bold text-gray-600">Month
                            Disbursed</label>
                        <div class="relative">
                            <input type="text" name="dv_month"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="month_disbursed" v-model="month_disbursed" readonly>
                        </div>
                    </div>

                    <div>
                        <label for="year_obligated" class="block mb-1 text-md font-bold text-gray-600">Year
                            Disbursed</label>
                        <div class="relative">
                            <input type="text" name="dv_year"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                v-model="year_disbursed" readonly>
                        </div>
                    </div>
                </div>

                <div>
                    <label for="dv_no" class="block mt-2 mb-1 text-md font-bold text-gray-600">Disbursement
                        Voucher Number</label>
                    <div class="relative">
                        <input type="text" name="dv_no" id="dv_no"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40" v-model="dv_no" readonly>
                    </div>
                </div>
                <!-- End disbursement amount -->

                <!-- Unpaid Obligation -->
                <div class="mt-2">
                    <div>
                        <label for="unpaid_obligation" class="block mb-1 text-md font-bold text-gray-600">Unpaid
                            Obligation</label>
                        <div class="relative">
                            <input type="text" name="obr_unpaid"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" autocomplete="off"
                                id="unpaid_obligation" v-model="unpaid_obligation" readonly>
                        </div>
                    </div>
                </div>
                <!-- End unpaid obligation -->

                <!-- ADA -->
                <div>
                    <label for="ada_no" class="block mt-2 mb-1 text-md font-bold text-gray-600">ADA No./Check
                        No.</label>
                    <div class="relative">
                        <input type="text" name="ada_no" id="ada_no"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40" v-model="ada_no">
                    </div>
                </div>
                <!-- End ADA -->

                <!-- Remarks -->
                <div class="mt-2 mb-2">
                    <div>
                        <label for="remarks" class="block mb-1 text-md font-bold text-gray-600">Remarks</label>
                        <div class="relative">
                            <textarea name="remarks" id="remarks"
                                class="block p-2.5 w-full text-sm text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
                                readonly>{{ remarks }}</textarea>
                        </div>
                    </div>
                </div>
                <!-- End unpaid obligation -->
            </div>
            <!-- End data -->
        </div>
    </div>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>