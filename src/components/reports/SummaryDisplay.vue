<script setup>
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initiliaze props
const props = defineProps({
    program: Number
})

// Initialize variables
const program_name = ref('')
const annual_allocation = ref(0.00)
const annual_balances = ref(0.00)
const annual_obr = ref(0.00)
const annual_dr = ref(0.00)
const obr_q1 = ref(0.00)
const obr_q2 = ref(0.00)
const obr_q3 = ref(0.00)
const obr_q4 = ref(0.00)
const d_q1 = ref(0.00)
const d_q2 = ref(0.00)
const d_q3 = ref(0.00)
const d_q4 = ref(0.00)
const isLoading = ref(false)

const get_details = async () => {
    try {
        isLoading.value = false
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/get-summary?allocation_id=${props.program || ''}`, {
            headers: {
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            annual_allocation.value = response.data.data.annual_allocation
            annual_balances.value = response.data.data.annual_balance
            annual_obr.value = response.data.data.annual_obr + "%" || 0 + "%"
            annual_dr.value = response.data.data.annual_dsr + "%" || 0 + "%"
            obr_q1.value = response.data.data.obr_q1
            obr_q2.value = response.data.data.obr_q2
            obr_q3.value = response.data.data.obr_q3
            obr_q4.value = response.data.data.obr_q4
            d_q1.value = response.data.data.d_q1
            d_q2.value = response.data.data.d_q2
            d_q3.value = response.data.data.d_q3
            d_q4.value = response.data.data.d_q4
            program_name.value = response.data.data.program_name.program || "Department of Health - Center for Health Development Northern Mindanao"
            isLoading.value = true
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong.",
            text: "Please contact your system administrator. Thank you.",
            icon: "warning"
        })
    }
}

onMounted(() => {
    get_details()
})

watch(() => props.program, () => {
    get_details()
})

</script>

<template>
    <div class="content" v-if="isLoading">
        <div class="flex justify-center items-center text-center">
            <h2 class="block text-3xl font-extrabold text-slate-900">{{ program_name }}</h2>
        </div>

        <div class="flex justify-center items-center">
            <div class="w-3/4 border-2 border-slate-900 rounded-lg mt-10 grid grid-cols-2 gap-2">
                <div class="p-2">
                    <!-- Annual Allocation -->
                    <div>
                        <span class="block text-md text-gray-700 font-semibold">Annual Allocation:</span>
                        <span class="block text-md text-gray-900 font-bold">{{ new Intl.NumberFormat('fil-PH', {
                            style: 'currency',
                            currency: 'PHP',
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        }).format(annual_allocation) }}</span>
                    </div>
                    <!-- End annual allocation -->

                    <!-- Annual Balances -->
                    <div class="mt-5">
                        <span class="block text-md text-gray-700 font-semibold">Annual Balances:</span>
                        <span class="block text-md text-gray-900 font-bold">{{ new Intl.NumberFormat('fil-PH', {
                            style: 'currency',
                            currency: 'PHP',
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        }).format(annual_balances) }}</span>
                    </div>
                    <!-- End balances -->

                    <!-- Annual Obligation Rate -->
                    <div class="mt-5">
                        <span class="block text-md text-gray-700 font-semibold">Annual Obligation Rate:</span>
                        <span class="block text-md text-gray-900 font-bold">{{ annual_obr }}</span>
                    </div>
                    <!-- End Obligation Rate -->

                    <!-- Annual Disbursement Rate -->
                    <div class="mt-5">
                        <span class="block text-md text-gray-700 font-semibold">Annual Disbursement Rate:</span>
                        <span class="block text-md text-gray-900 font-bold">{{ annual_dr }}</span>
                    </div>
                    <!-- End Disbursement Rate -->
                </div>

                <div class="p-2">
                    <div>
                        <span class="block text-md text-gray-700 font-semibold">Quarterly Breakdown of
                            Obligation:</span>

                        <span class="block text-md text-gray-900 font-bold">1st Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(obr_q1) }}</span>

                        <span class="block text-md text-gray-900 font-bold">2nd Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(obr_q2) }}</span>

                        <span class="block text-md text-gray-900 font-bold">3rd Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(obr_q3) }}</span>

                        <span class="block text-md text-gray-900 font-bold">4th Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(obr_q4) }}</span>
                    </div>

                    <div class="mt-3">
                        <span class="block text-md text-gray-700 font-semibold">Quarterly Breakdown of
                            Disbursement:</span>

                        <span class="block text-md text-gray-900 font-bold">1st Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(d_q1) }}</span>

                        <span class="block text-md text-gray-900 font-bold">2nd Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(d_q2) }}</span>

                        <span class="block text-md text-gray-900 font-bold">3rd Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(d_q3) }}</span>

                        <span class="block text-md text-gray-900 font-bold">4th Quarter: {{ new
                            Intl.NumberFormat('fil-PH',
                                {
                                    style: 'currency',
                                    currency: 'PHP',
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }).format(d_q4) }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>