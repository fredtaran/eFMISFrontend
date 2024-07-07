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
    isUpdateDivisionOpen: {
        type: Boolean,
        required: true
    },

    divisionId: {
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
    shorthand: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        name: {
            required: helpers.withMessage("Division name is required.", required)
        },

        shorthand: {
            required: helpers.withMessage("Division shorthand name is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeUpdateModal = () => {
    emit('close')
}

const updateDivision = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`/api/divisions/${props.divisionId}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "Division has been successfully updated.",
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

// Watcher
watch(() => props.isUpdateDivisionOpen, async () => {
    isLoading.value = true
    if (props.divisionId > 0) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/divisions/${props.divisionId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                formData.name = response.data.data.name
                formData.shorthand = response.data.data.shorthand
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
        v-if="isUpdateDivisionOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Update Division</h2>
            </div>

            <form @submit.prevent="updateDivision" class="w-[50rem] mx-auto">
                <!-- Division name -->
                <div class="mt-2">
                    <label for="name" class="block mb-1 text-md font-bold text-gray-600">Division name</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="name"
                            autocomplete="off" v-model="formData.name">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.name.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End division name -->

                <!-- Division shorthand name -->
                <div class="mt-2">
                    <label for="shorthand" class="block mb-1 text-md font-bold text-gray-600">Division shorthand
                        name</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            id="shorthand" autocomplete="off" v-model="formData.shorthand">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.shorthand.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End division shorthand name -->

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