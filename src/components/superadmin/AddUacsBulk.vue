<script setup>
import Loader from '../Loader.vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import useVuelidate from '@vuelidate/core'
import { helpers, required } from '@vuelidate/validators'
import { computed, reactive, ref } from 'vue'
import { useUserStore } from '@/store'


// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isAddUacsInBulkOpen: {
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
const backendErrorMsg = ref()
const file_state = reactive({
    uacs_file: null
})


// Initialize rules
const rules = computed(() => {
    return {
        uacs_file: {
            required: helpers.withMessage("File is required.", required)
        }
    }
})

// Initialize form validation
const v$ = useVuelidate(rules, file_state)

// Method
const closeAddModal = () => {
    emit('close')
    file_state.uacs_file = ""
    v$.value.$reset()
}

const fileChange = (event) => {
    file_state.uacs_file = event.target.files[0]
}

const uploadFile = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            const formData = new FormData()
            formData.append('uacs_file', file_state.uacs_file)

            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post('/api/uacs-bulk/', formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token,
                    'Content-Type': 'multipart/form-data'
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "List of UACS has been successfully added.",
                    icon: "success"
                }).then(() => {
                    file_state.uacs_file = ""
                    v$.value.$reset()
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



</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddUacsInBulkOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4">
                <h2 class="text-2xl">Upload Bulk File</h2>
            </div>

            <form @submit.prevent="uploadFile" class="w-[50rem] mx-auto">
                <!-- File upload -->
                <div class="mt-2">
                    <label for="file" class="block mb-1 text-md font-bold text-gray-600">Upload File</label>
                    <div class="relative">
                        <input type="file" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            @change="fileChange">
                    </div>
                    <ul>
                        <li class="text-sm text-red-700 font-italic font-bold mb-5"
                            v-for="error in v$.uacs_file.$errors" :key="error.uid">{{ error.$message }}</li>
                    </ul>
                </div>
                <!-- End file upload -->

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