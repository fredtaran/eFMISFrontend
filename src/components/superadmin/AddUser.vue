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
    isAddUserOpen: {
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
const roles = ref()
const divisions = ref()
const sections = ref()
const twg_classifications = ref()
const formData = reactive({
    firstname: "",
    middlename: "",
    lastname: "",
    suffix: null,
    username: "",
    division: "",
    section: "",
    roles: "",
    twg_classification: ""
})

// Initialize validation rules
const rules = computed(() => {
    return {
        firstname: {
            required: helpers.withMessage("Firstname is required.", required)
        },

        lastname: {
            required: helpers.withMessage("Lastname is required.", required)
        },

        division: {
            required: helpers.withMessage("Division is required.", required)
        },

        section: {
            required: helpers.withMessage("Section is required.", required)
        },

        roles: {
            required: helpers.withMessage("Role is required.", required)
        },

        username: {
            required: helpers.withMessage("Username is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const closeAddModal = () => {
    emit('close')
}

const saveUser = async () => {
    const validationResult = await v$.value.$validate()
    isLoading.value = true
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.post('/api/users', formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "A new user has been successfully added.",
                    icon: "success"
                }).then(() => {
                    formData.firstname          = ""
                    formData.middlename         = ""
                    formData.lastname           = ""
                    formData.suffix             = ""
                    formData.username           = ""
                    formData.division           = ""
                    formData.section            = ""
                    formData.roles              = ""
                    formData.twg_classification = ""
                    v$.value.$reset()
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
watch(() => props.isAddUserOpen, async () => {
    if (props.isAddUserOpen) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get('api/roles', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                roles.value = response.data.data
            })

            await apiClient.get('api/divisions', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                divisions.value = response.data.data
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
})

watch(() => formData.division, async () => {
    if (formData.division != "") {
        try {
            await apiClient.get(`api/sections-by-division/${formData.division}`, {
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
    } else {
        sections.value = ""
    }
})

watch(() => formData.firstname, () => {
    formData.username = `${formData.firstname}.${formData.lastname}`.toLowerCase().replace(/\s+/g, '');
})

watch(() => formData.lastname, () => {
    formData.username = `${formData.firstname}.${formData.lastname}`.toLowerCase().replace(/\s+/g, '');
})

watch(() => formData.roles, async () => {
    if (formData.roles == 4) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get('/api/twg-classifications', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                twg_classifications.value = response.data.data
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
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isAddUserOpen">
        <div class="bg-white p-5 rounded-[5px]">
            <div class="mb-4 border-b-4 pb-2">
                <h2 class="text-2xl">Add User</h2>
            </div>

            <form @submit.prevent="saveUser" class="w-[50rem] h-auto mx-auto overflow-y-auto">
                <div class="grid grid-cols-2 gap-2">
                    <!-- Firstname -->
                    <div class="mt-2">
                        <label for="firstname" class="block mb-1 text-md font-bold text-gray-600">Firstname</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                id="firstname" autocomplete="off" v-model="formData.firstname">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.firstname.$errors"
                            :key="error.$uid">{{ error.$message }}</span>
                    </div>
                    <!-- End firstname -->

                    <!-- Middlename -->
                    <div class="mt-2">
                        <label for="middlename" class="block mb-1 text-md font-bold text-gray-600">Middlename</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                id="middlename" autocomplete="off" v-model="formData.middlename">
                        </div>
                    </div>
                    <!-- End middlename -->
                </div>

                <div class="grid grid-cols-2 gap-2">
                    <!-- Lastname -->
                    <div class="mt-2">
                        <label for="lastname" class="block mb-1 text-md font-bold text-gray-600">Lastname</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                id="lastname" autocomplete="off" v-model="formData.lastname">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.lastname.$errors"
                            :key="error.$uid">{{ error.$message }}</span>
                    </div>
                    <!-- End lastname -->

                    <!-- Suffix -->
                    <div class="mt-2">
                        <label for="suffix" class="block mb-1 text-md font-bold text-gray-600">Suffix</label>
                        <div class="relative">
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                id="suffix" autocomplete="off" v-model="formData.suffix">
                        </div>
                    </div>
                    <!-- End suffix -->
                </div>

                <!-- Username -->
                <div class="mt-2">
                    <label for="username" class="block mb-1 text-md font-bold text-gray-600">Username</label>
                    <div class="relative">
                        <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            id="username" autocomplete="off" v-model="formData.username" readonly>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.username.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End username -->

                <!-- Division -->
                <div class="mt-2">
                    <label for="division" class="block mb-1 text-md font-bold text-gray-600">Division</label>
                    <div class="relative">
                        <select name="division" id="division" v-model="formData.division"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            :class="{ 'font-italic': formData.division === '' }">
                            <option value="" class="not-italic">--- Please select a divison ---</option>
                            <option v-for="division in divisions" :key="division.id" :value="division.id"
                                class="not-italic">{{ division.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.division.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End division -->

                <!-- Section -->
                <div class="mt-2">
                    <label for="section" class="block mb-1 text-md font-bold text-gray-600">Section</label>
                    <div class="relative">
                        <select name="section" id="section" v-model="formData.section"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            :class="{ 'font-italic': formData.section === '' }">
                            <option value="" class="not-italic">--- Please select a section ---</option>
                            <option v-for="section in sections" :key="section.id" :value="section.id"
                                class="not-italic">{{ section.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.section.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End section -->

                <!-- Role -->
                <div class="mt-2">
                    <label for="role" class="block mb-1 text-md font-bold text-gray-600">Role</label>
                    <div class="relative">
                        <select name="role" id="role" v-model="formData.roles"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            :class="{ 'font-italic': formData.roles === '' }">
                            <option value="" class="not-italic">--- Please select a role ---</option>
                            <option v-for="role in roles" :key="role.id" :value="role.id" class="not-italic">{{
                                role.name }}</option>
                        </select>
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="error in v$.roles.$errors"
                        :key="error.$uid">{{ error.$message }}</span>
                </div>
                <!-- End role -->

                <!-- If role is TWG -->
                <div class="mt-2" v-if="formData.roles == 4">
                    <label for="twg-type" class="block mb-1 text-md font-bold text-gray-600">TWG Group</label>
                    <div class="relative">
                        <select name="twg-type" id="twg-type" v-model="formData.twg_classification"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            :class="{ 'font-italic': formData.twg_classification === '' }">
                            <option value="">--- Please select a TWG classification ---</option>
                            <option v-for="twg in twg_classifications" :key="twg.id" :id="twg.id" :value="twg.id"
                                class="not-italic">{{ twg.twg_title }}</option>
                        </select>
                    </div>
                </div>
                <!-- End TWG classification -->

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