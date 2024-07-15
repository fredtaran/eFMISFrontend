<script setup>
import Loader from '../Loader.vue'
import Swal from 'sweetalert2'
import apiClient from '@/services/apiClient'
import useVuelidate from '@vuelidate/core'
import { computed, reactive, ref } from 'vue'
import { useUserStore } from '@/store'
import { helpers, required } from '@vuelidate/validators'

// Inititalize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isAddStatusModalOpen: {
        type: Boolean,
        required: true
    },

    transactionId: {
        type: Number,
        required: true
    }
})

// Initialize emit
const emit = defineEmits([
    'close'
])

// Initialize variables
const isLoading = ref(false)
const formData = reactive({
    status: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        status: {
            required: helpers.withMessage("Status is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeAddModal = () => {
    v$.value.$reset()
    emit('close')
}

const saveStatus = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post(`/api/logs/${props.transactionId}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Status update successfully added to the activity logs",
                    icon: 'success'
                }).then(() => {
                    formData.status = ""
                    v$.value.$reset()
                    emit('close')
                })
            })
        } catch (err) {
            console.log(err)
            Swal.fire({
                title: err.response.statusTest,
                text: err.response.data.message,
                icon: "error"
            })
        }
    }
    isLoading.value = false
}

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddStatusModalOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4">
                <h2 class="text-2xl">Add Status</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <form @submit.prevent="saveStatus" class="w-[30rem] mx-auto">
                <!-- Status -->
                <div class="mt-2">
                    <label for="status" class="block mb-1 text-md font-bold text-gray-600">Status</label>
                    <div class="relative">
                        <textarea class="block text-sm p-2 w-full rounded-md border border-gray-40" id="status"
                            name="status" v-model="formData.status" autocomplete="off"></textarea>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.status.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End status -->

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