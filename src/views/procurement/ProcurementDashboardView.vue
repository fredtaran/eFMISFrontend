<script setup>
import ProcurementNavAndSidebar from '@/components/procurement/NavAndSidebar.vue'
import DigitalClock from '@/components/DigitalClock.vue'
import SummaryDisplay from '@/components/reports/SummaryDisplay.vue'
import Swal from 'sweetalert2'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'
import { onMounted, ref } from 'vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const lineItems = ref('')
const fundSources = ref('')
const programs = ref('')
const lineItem = ref('')
const fundSource = ref('')
const program = ref(0)

// Methods
const getLineItems = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('api/line-items', {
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
            text: err.response.message.data,
            icon: 'error'
        })
    }
}

const getFundSources = async () => {
    if (lineItem.value != '') {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/fund-sources/by-line-item/${lineItem.value}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                fundSources.value = response.data.data
                fundSource.value = ''
            })
        } catch (err) {
            console.log(err)
            Swal.fire({
                title: err.response.statusText,
                text: err.response.message.data,
                icon: 'error'
            })
        }
    } else {
        fundSource.value = ""
        program.value = 0
        fundSources.value = ""
        programs.value = ""
    }
}

const getPrograms = async () => {
    if (fundSource.value != '') {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/allocations/by-line-and-fund/${lineItem.value}/${fundSource.value}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                programs.value = response.data.data
            })
        } catch (err) {
            console.log(err)
            Swal.fire({
                title: err.response.statusText,
                text: err.response.message.data,
                icon: 'error'
            })
        }
    }
}

// onMounted
onMounted(() => {
    getLineItems()
})

</script>

<template>
    <ProcurementNavAndSidebar>
        <h1 class="text-4xl font-bold text-slate-900 mb-4">Budget Update as of</h1>
        <DigitalClock />

        <hr class="border border-slate-900 my-5">

        <main>
            <div class="grid grid-cols-3 gap-3">
                <div class="relative">
                    <label for="lineItem" class="block mb-1 text-md font-bold text-slate-600">Line Item</label>
                    <select name="lineItem" id="lineItem"
                        class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white" v-model="lineItem"
                        @change="getFundSources">
                        <option value="">--- Please select a line item ---</option>
                        <option v-for="lineItem in lineItems" :key="lineItem.id" :value="lineItem.id">{{
                            lineItem.name }}
                        </option>
                    </select>
                </div>

                <div class="relative">
                    <label for="fundSource" class="block mb-1 text-md font-bold text-slate-600">Fund Source</label>
                    <div class="relative">
                        <select name="fundSource" id="fundSource"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white"
                            v-model="fundSource" @change="getPrograms">
                            <option value="">--- Please select a fund source ---</option>
                            <option v-for="fundSource in fundSources" :key="fundSource.id" :value="fundSource.id">{{
                                fundSource.name }}</option>
                        </select>
                    </div>
                </div>

                <div class="relative">
                    <label for="program" class="block mb-1 text-md font-bold text-slate-600">Program</label>
                    <select name="program" id="program"
                        class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white" v-model="program">
                        <option value="0">--- Please select a program ---</option>
                        <option v-for="program in programs" :key="program.id" :value="program.id">{{
                            program.program }}</option>
                    </select>
                </div>
            </div>

            <hr class="border border-slate-900 my-5">

            <SummaryDisplay :program="program" />
        </main>
    </ProcurementNavAndSidebar>
</template>