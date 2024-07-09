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
    isUpdateUacsOpen: {
        type: Boolean,
        required: true
    },

    uacsId: {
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
    title: "",
    code: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        title: {
            required: helpers.withMessage("UACS title is required.", required)
        },

        code: {
            required: helpers.withMessage("UACS code is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeUpdateModal = () => {
    emit('close')
}

const updateUacs = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`/api/uacs/${props.uacsId}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "UACS has been successfully updated.",
                    icon: "success"
                }).then(() => {
                    emit('close')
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

// Watch
watch(() => props.isUpdateUacsOpen, async () => {
    if (props.uacsId > 0) {
        isLoading.value = true
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/uacs/${props.uacsId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                formData.title  = response.data.data.title
                formData.code   = response.data.data.code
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
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isUpdateUacsOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Update UACS</h2>
            </div>

            <form @submit.prevent="updateUacs" class="w-[50rem] mx-auto">
                <!-- UACS title -->
                <div class="mt-2">
                    <label for="title" class="block mb-1 text-md font-bold text-gray-600">UACS Title</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="title"
                            autocomplete="off" v-model="formData.title">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.title.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End UACS title -->

                <!-- UACS code-->
                <div class="mt-2">
                    <label for="code" class="block mb-1 text-md font-bold text-gray-600">UACS code</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="code"
                            autocomplete="off" v-model="formData.code">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.code.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End UACS code -->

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