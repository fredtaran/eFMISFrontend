<script setup>
import Loader from './Loader.vue'
import dayjs from 'dayjs'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import useVuelidate from '@vuelidate/core'
import { helpers, required } from '@vuelidate/validators'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isAddTransactionModalOpen: {
        type: Boolean,
        required: true
    }
})

// Initialize emit
const emit = defineEmits([
    'close'
])

// Initialize variables
const formData = reactive({
    reference_no: "",
    activity_title: "",
    amount: ""
})
const isLoading = ref(false)

// Initialize validation rules
const rules = computed(() => {
    return {
        reference_no: {
            required: helpers.withMessage("Reference number is required.", required)
        },

        activity_title: {
            required: helpers.withMessage("Particulars is required.", required)
        },

        amount: {
            required: helpers.withMessage("Transaction amount is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeAddModal = () => {
    formData.reference_no = ""
    formData.activity_title = ""
    formData.amount = ""
    v$.value.$reset()
    emit('close')
    v$.value.$reset()
}

const saveNewTransaction = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post('/api/transactions', formData, {
                headers: {
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then(() => {
                Swal.fire({
                    title: "New transaction has been added successfully",
                    icon: "success"
                }).then(() => {
                    emit('close')
                    formData.reference_no = ""
                    formData.activity_title = ""
                    formData.amount = ""
                    v$.value.$reset()
                    isLoading.value = false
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
    isLoading.value = false
}

// Watchers
watch(() => props.isAddTransactionModalOpen, () => {
    if (props.isAddTransactionModalOpen) {
        const now = dayjs()
        const formattedDateTime = now.format('YYYYMMHHmmss')

        formData.reference_no = "REF-" + formattedDateTime
    }
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddTransactionModalOpen">
        <div class="bg-white p-5 rounded-[5px] animate-fade-in-up">
            <div class="mb-4">
                <h2 class="text-2xl">New Transaction Details</h2>
            </div>

            <form @submit.prevent="saveNewTransaction" class="w-[50rem] mx-auto">
                <!-- Reference No -->
                <div class="mt-2">
                    <label for="reference_no" class="block mb-1 text-md font-bold text-gray-600">Reference
                        Number</label>
                    <div class="relative">
                        <input type="text" id="reference_no" name="reference_no" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.reference_no" autocomplete="off" readonly>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5"
                        v-for="error in v$.reference_no.$errors" :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End Reference no -->

                <!-- Particulars -->
                <div class="mt-2">
                    <label for="activity_title" class="block mb-1 text-md font-bold text-gray-600">Particulars/Activity
                        Title</label>
                    <div class="relative">
                        <input type="text" id="activity_title" name="activity_title" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.activity_title" autocomplete="off">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5"
                        v-for="error in v$.activity_title.$errors" :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End particulars -->

                <!-- Amount -->
                <div class="mt-2">
                    <label for="amount" class="block mb-1 text-md font-bold text-gray-600">Amount</label>
                    <div class="relative">
                        <input type="number" id="amount" name="amount" min="0" step="0.01"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40" v-model="formData.amount"
                            autocomplete="off">
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.amount.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End amount -->

                <div class="flex gap-3 mt-3">
                    <button type="submit"
                        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Save</button>
                    <button type="button"
                        class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                        @click="closeAddModal">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>