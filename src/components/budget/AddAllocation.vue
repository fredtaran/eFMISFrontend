<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import Loader from '../Loader.vue'
import { useUserStore } from '@/store'
import { helpers, required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import Swal from 'sweetalert2';
import apiClient from '@/services/apiClient';

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isAddAllocationModalOpen: {
        type: Boolean,
        required: true
    }
})

// Initialize emit
const emit = defineEmits([
    'close'
])

// Initialize variables
const isLoading = ref(false)
const backendErrMsg = ref('')
const lineItems = ref()
const fundSources = ref()
const fsLoader = ref(false)
const sections = ref()
const formData = reactive({
    program: "",
    code: "",
    amount: "",
    year: "",
    line: "",
    fundSource: "",
    section: ""
})

// Initalize validation rules
const rules = computed(() => {
    return {
        program: {
            required: helpers.withMessage("Program title is required.", required)
        },

        code: {
            required: helpers.withMessage("Program code is required.", required)
        },

        amount: {
            required: helpers.withMessage("Amount is required.", required)
        },

        line: {
            required: helpers.withMessage("Line item is required.", required)
        },

        fundSource: {
            required: helpers.withMessage("Fund source is required.", required)
        },

        section: {
            required: helpers.withMessage("Section is required", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeAddModal = () => {
    emit('close')
}

const getLineItems = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/line-items', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            lineItems.value = response.data.data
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

const getFundSources = async () => {
    fsLoader.value = true
    if (formData.line) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/fund-sources/by-line-item/${formData.line}`, {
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
    } else {
        fundSources.value = ""
    }
    fsLoader.value = false
}

const getSections = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/sections', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            sections.value = response.data.data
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

const saveAllocation = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post('/api/allocations', formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Allocation succesfully added",
                    icon: "success"
                }).then(() => {
                    formData.line = ""
                    formData.fundSource = ""
                    formData.section = ""
                    formData.program = ""
                    formData.code = ""
                    formData.amount = ""
                    backendErrMsg.value = ""
                    v$.value.$reset()
                })
            })
        } catch (err) {
            if (err.response.status === 422) {
                backendErrMsg.value = err.response.data.errors
            } else {
                Swal.fire({
                    title: err.response.statusText,
                    text: err.response.data.message,
                    icon: "error"
                })
            }
        }
    }
    isLoading.value = false

}

// onMounted
onMounted(() => {
    getLineItems()
    getSections()
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddAllocationModalOpen">

        <div class="bg-white p-5 rounded-[5px] overflow-y-auto relative animate-fade-in-up">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Add Allocation</h2>
            </div>

            <form @submit.prevent="saveAllocation" class="w-[50rem] mx-auto">
                <!-- Line item -->
                <div class="mt-2">
                    <label for="line" class="block mb-1 text-md font-bold text-gray-600">Line Item</label>
                    <div class="relative">
                        <select name="line" id="line" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.line" @change="getFundSources">
                            <option value="" class="block text-sm">--- Please select the line item ---</option>
                            <option v-for="line in lineItems" :key="line.id" :value="line.id" class="block text-sm">{{
                                line.code }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.line.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End line item -->

                <!-- Fund source -->
                <div class="mt-2">
                    <label for="fundSource" class="block mb-1 text-md font-bold text-gray-600">Fund Source</label>
                    <div class="relative">
                        <!-- Loader -->
                        <div class="absolute inset-y-0 end-7 flex items-center ps-2.5" v-show="fsLoader">
                            <svg aria-hidden="true"
                                class="w-7 h-7 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
                                viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                    fill="currentColor" />
                                <path
                                    d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                    fill="currentFill" />
                            </svg>
                        </div>
                        <!-- End loader -->

                        <select name="fundSource" id="fundSource"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.fundSource" :disabled="fsLoader">
                            <option value="" class="block text-sm">--- Please select the fund source ---</option>
                            <option v-for="fundSource in fundSources" :key="fundSource.id" :value="fundSource.id"
                                class="block text-sm">{{ fundSource.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.fundSource.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End fund source -->

                <!-- Section -->
                <div class="mt-2">
                    <label for="section" class="block mb-1 text-md font-bold text-gray-600">Section</label>
                    <div class="relative">
                        <select name="section" id="section"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.section">
                            <option value="" class="block text-sm">--- Please select the fund source ---</option>
                            <option v-for="section in sections" :key="section.id" :value="section.id"
                                class="block text-sm">{{ section.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.section.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End section -->

                <!-- Program -->
                <div class="mt-2">
                    <label for="program" class="block mb-1 text-md font-bold text-gray-600">Program/Cluster</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            id="program" name="program" autocomplete="off" v-model="formData.program">
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.program.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5"
                        v-for="(error, index) in backendErrMsg.program" :key="index">{{ error }}</span>
                </div>
                <!-- End program -->

                <!-- Allocation code -->
                <div class="mt-2">
                    <label for="code" class="block mb-1 text-md font-bold text-gray-600">Code</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="code"
                            name="code" autocomplete="off" v-model="formData.code">
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.code.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5"
                        v-for="(error, index) in backendErrMsg.code" :key="index">{{ error }}</span>
                </div>
                <!-- End allocation code -->

                <!-- Allocation amount -->
                <div class="mt-2">
                    <label for="amount" class="block mb-1 text-md font-bold text-gray-600">Annual Allocation</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="amount"
                            name="amount" autocomplete="off" v-model="formData.amount">
                    </div>
                    <span class="text-sm text-red-700 font-italic font-bold mb-5" v-for="error in v$.amount.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End allocation amount -->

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