<script setup>
import SuperadminNavAndSidebar from '@/components/superadmin/NavAndSidebar.vue'
import apiClient from '@/services/apiClient';
import { useUserStore } from '@/store';
import useVuelidate from '@vuelidate/core';
import { helpers, required } from '@vuelidate/validators';
import Swal from 'sweetalert2';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';

// Initialize router and store
const router = useRoute()
const store = useUserStore()

// Initialize variables
const roleName = ref('')
const permissions = ref()
const formData = reactive({
    permissions: []
})

// Initialize validation rules
const rules = computed(() => {
    return {
        permissions: {
            required: helpers.withMessage("Permission is required.", required)
        }
    }
})

// Initialize validation
const v$ = useVuelidate(rules, formData)

// Method
const getRoleDetails = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/roles/${router.params.roleId}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            roleName.value = response.data.data.name
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong",
            text: "Please contact your system administrator. Thank you.",
            icon: "warning"
        })
    }
}

const getPermissions = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/permissions', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            permissions.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong",
            text: "Please contact your system administrator. Thank you.",
            icon: "warning"
        })
    }
}

const getPermissionsAssignedToRole = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/roles/${router.params.roleId}/get-permissions`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            formData.permissions = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: "Something went wrong",
            text: "Please contact your system administrator. Thank you.",
            icon: "warning"
        })
    }
}

const savePermissions = async () => {
    const validationResult = await v$.value.$validate()
    if (validationResult) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`/api/roles/${router.params.roleId}/give-permissions`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Success",
                    text: "Permission successfully added to the role.",
                    icon: "success"
                })
            })
        } catch (err) {
            console.log(err)
            Swal.fire({
                title: "Something went wrong",
                text: "Please contact your system administrator. Thank you.",
                icon: "warning"
            })
        }
    } else {
        Swal.fire({
            title: "Warning",
            html: `<span class="text-red-900 font-extrabold">Permission is required!</span>`,
            icon: "error"
        })
    }
}

// onMounted
onMounted(() => {
    getRoleDetails()
    getPermissions()
    getPermissionsAssignedToRole()
})

</script>

<template>
    <SuperadminNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Role: {{ String(roleName).toUpperCase() }}
        </h1>

        <hr class="border border-slate-900 my-5">

        <div class="grid grid-cols-4 gap-3">
            <div v-for="permission in permissions" :key="permission.id">
                <input type="checkbox" :id="permission.name" :value="permission.id" v-model="formData.permissions"
                    class="rounded-md text-[#1B5E20] bg-[#A5D6A7]">
                <label :for="permission.name" class="mx-2">{{ permission.name }}</label>
            </div>
        </div>

        <div class="flex justify-end gap-3 mt-5">
            <button type="submit" @click.prevent="savePermissions"
                class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Save</button>
            <button type="button" class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                @click.prevent="$router.back(-1)">Cancel</button>
        </div>
    </SuperadminNavAndSidebar>
</template>