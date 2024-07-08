<script setup>
import apiClient from '@/services/apiClient'
import Loader from '../Loader.vue'
import useVuelidate from '@vuelidate/core'
import Swal from 'sweetalert2'
import { helpers, required } from '@vuelidate/validators'
import { computed, onMounted, reactive, ref } from 'vue'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isAddFundSourceOpen: {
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
const lines = ref()
const formData = reactive({
    name: "",
    code: "",
    line: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        name: {
            required: helpers.withMessage("Fund source is required.", required)
        },

        code: {
            required: helpers.withMessage("Fund source code is required.", required)
        },

        line: {
            required: helpers.withMessage("Line item is required.", required)
        },
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeAddModal = () => {
    emit('close')
}

const saveFundSource = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post('/api/fund-sources', formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "A new fund source has been successfully added.",
                    icon: "success"
                }).then(() => {
                    formData.name = ""
                    formData.code = ""
                    formData.line = ""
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

const getLineItems = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/line-items', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            lines.value = response.data.data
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

// onMounted
onMounted(() => {
    getLineItems()
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddFundSourceOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Add Fund Source</h2>
            </div>

            <form @submit.prevent="saveFundSource" class="w-[50rem] mx-auto">
                <!-- Fund source name -->
                <div class="mt-2">
                    <label for="name" class="block mb-1 text-md font-bold text-gray-600">Name</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="name"
                            autocomplete="off" v-model="formData.name">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.name.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End fund source name -->

                <!-- Fund source code -->
                <div class="mt-2">
                    <label for="code" class="block mb-1 text-md font-bold text-gray-600">Code</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40" id="code"
                            autocomplete="off" v-model="formData.code">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.code.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End fund source code -->

                <!-- Line -->
                <div class="mt-2">
                    <label for="line" class="block mb-1 text-md font-bold text-gray-600">Line Item</label>
                    <div class="relative">
                        <select name="line" id="line" v-model="formData.line"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40">
                            <option value="" class="not-italic">--- Please select a role ---</option>
                            <option v-for="line in lines" :key="line.id" :value="line.id" class="not-italic">{{
                                line.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.line.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End line -->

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