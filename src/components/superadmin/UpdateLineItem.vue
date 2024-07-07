<script setup>
import apiClient from '@/services/apiClient'
import Loader from '../Loader.vue'
import useVuelidate from '@vuelidate/core'
import Swal from 'sweetalert2'
import { helpers, required } from '@vuelidate/validators'
import { computed, reactive, ref, watch } from 'vue'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isUpdateLineItemOpen: {
        type: Boolean,
        required: true
    },

    lineItemId: {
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
    name: "",
    code: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        name: {
            required: helpers.withMessage("Line item is required.", required)
        },

        code: {
            required: helpers.withMessage("Line item code is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeUpdateModal = () => {
    emit('close')
}

const updateLineItem = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`api/line-items/${props.lineItemId}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "Line item has been successfully updated.",
                    icon: "success"
                }).then(() => {
                    closeUpdateModal()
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
    isLoading.value = false
}

// Watch
watch(() => props.isUpdateLineItemOpen, async () => {
    isLoading.value = true
    if (props.lineItemId > 0) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`api/line-items/${props.lineItemId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                formData.name = response.data.data.name
                formData.code = response.data.data.code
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
    isLoading.value = false
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isUpdateLineItemOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Update Line Item</h2>
            </div>

            <form @submit.prevent="updateLineItem" class="w-[50rem] mx-auto">
                <!-- Line item name -->
                <div class="mt-2">
                    <label for="name" class="block mb-1 text-md font-bold text-gray-600">Line Item</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="name"
                            autocomplete="off" v-model="formData.name">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.name.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End line item name -->

                <!-- Line item code -->
                <div class="mt-2">
                    <label for="code" class="block mb-1 text-md font-bold text-gray-600">Line Item Code</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="code"
                            autocomplete="off" v-model="formData.code">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.code.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End line item code -->

                <div class="flex gap-3 mt-3">
                    <button type="submit"
                        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Save</button>
                    <button type="button"
                        class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                        @click="closeUpdateModal">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>