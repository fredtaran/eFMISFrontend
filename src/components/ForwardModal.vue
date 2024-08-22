<script setup>
import Loader from './Loader.vue'
import apiClient from '@/services/apiClient'
import useVuelidate from '@vuelidate/core'
import Swal from 'sweetalert2'
import { helpers, required } from '@vuelidate/validators'
import { computed, onMounted, ref, reactive } from 'vue'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isForwardModalOpen: {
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
const users = ref()
const isLoading = ref(false)
const formData = reactive({
    user: "",
    notes: ""
})

// Initialize rules
const rules = computed(() => {
    return {
        user: {
            required: helpers.withMessage("User to forward to is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Computed
const usersExceptSuperadmin = computed(() => users.value.filter(user => user.id != store.user.user.id))

// Methods
const getUsers = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/users', {
            headers: {
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            console.log(response.data.data)
            users.value = response.data.data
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

const closeForwardModal = () => {
    emit('close')
    formData.user = ""
    formData.notes = ""
    v$.value.$reset()
}

const forwardTo = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`/api/forward-transaction/${props.transactionId}?receiver=${formData.user}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then(() => {
                Swal.fire({
                    title: "Transaction successfully forwarded",
                    icon: "success"
                }).then(() => {
                    closeForwardModal()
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

// onMounted
onMounted(() => {
    getUsers()
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isForwardModalOpen">
        <div class="bg-white p-5 rounded-[5px] animate-fade-in-up">
            <div class="mb-4">
                <h2 class="text-2xl">Forward Registry</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <form @submit.prevent="forwardTo" class="w-[30rem] mx-auto">
                <!-- Forward to -->
                <div class="mt-2">
                    <label for="user" class="block mb-1 text-md font-bold text-gray-600">Forward to</label>
                    <div class="relative">
                        <select name="user" v-model="formData.user" id="user"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40">
                            <option value="" class="block text-sm">--- Please select the user to forward ---</option>
                            <option v-for="user in usersExceptSuperadmin" :key="user.id" :value="user.id"
                                class="flex justify-between block text-md">
                                {{ user.lastname }}, {{ user.firstname }} - {{ user.division.shorthand }} - {{ String(user.roles[0]?.name).toUpperCase() }}
                            </option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.user.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End forward to -->

                <!-- Additional notes -->
                <div class="mt-2">
                    <label for="notes" class="block mb-1 text-md font-bold text-gray-600">Notes/Instructions</label>
                    <div class="relative">
                        <textarea class="block text-sm p-2 w-full rounded-md border border-gray-40" id="notes" name="notes"
                            v-model="formData.notes" autocomplete="off"></textarea>
                    </div>
                </div>
                <!-- End Additional notes -->

                <div class="flex gap-3 mt-3">
                    <button type="submit"
                        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Forward</button>
                    <button type="button"
                        class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                        @click="closeForwardModal">Cancel</button>
                </div>
            </form>
        </div>
    </div>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>