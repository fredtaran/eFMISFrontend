<script setup>
import BudgetNavAndSidebar from '@/components/budget/NavAndSidebar.vue'
import Loader from '@/components/Loader.vue'
import Swal from 'sweetalert2';
import { computed, reactive, ref } from 'vue'

// Initialize variables
const isLoading = ref(false)
const formData = reactive({
    typeOfReport: "",
    report: "",
    year: new Date().getFullYear(),
    quarter: "",
    lineItem: "",
    fundSource: "",
    program: ""
})

// Initialize the year selection
const years = computed(() => {
    const currentYear = new Date().getFullYear()
    const startYear = currentYear - 10
    const endYear = currentYear + 10

    let yearArray = []
    for (let i = startYear; i <= endYear; i++) {
        yearArray.push(i)
    }

    return yearArray
})

// Method
const generateReport = () => {
    isLoading.value = true
    try {
        
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: err.response.statusText,
            text: err.response.message.data,
            icon: 'error'
        })
    }
    isLoading.value = false
}

</script>

<template>
    <BudgetNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">
            Reports
        </h1>

        <hr class="border border-slate-900 my-5">

        <main>
            <div class="bg-white p-2 rounded-lg">
                <!-- Type of report -->
                <div class="mt-2">
                    <label for="type_report" class="block mb-1 text-md font-bold text-gray-600">Type of Report</label>
                    <div class="relative">
                        <select name="type_report" id="type_report" v-model="formData.typeOfReport"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40">
                            <option value="" class="block text-sm">--- Please select the type of report ---</option>
                            <option value="1">Report of Disbursement/Obligation per ACCOUNT TITLE</option>
                            <option value="2">Report of Disbursement/Obligation per PROGRAMS</option>
                            <option value="3">Report of Disbursement/Obligation per FUND SOURCE</option>
                        </select>
                    </div>
                </div>
                <!-- End type of report -->

                <div class="grid grid-cols-3 gap-3">
                    <!-- Report -->
                    <div>
                        <div class="mt-2">
                            <label for="report" class="block mb-1 text-md font-bold text-gray-600">Report</label>
                            <div class="relative">
                                <select name="report" id="report" v-model="formData.report"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the report ---
                                    </option>
                                    <option value="1">Disbursement</option>
                                    <option value="2">Obligation</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End report -->

                    <!-- Year -->
                    <div>
                        <div class="mt-2">
                            <label for="year" class="block mb-1 text-md font-bold text-gray-600">Year</label>
                            <div class="relative">
                                <select name="year" id="year" v-model="formData.year"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the year ---
                                    </option>
                                    <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End year -->

                    <!-- Quarter -->
                    <div>
                        <div class="mt-2">
                            <label for="quarter" class="block mb-1 text-md font-bold text-gray-600">Quarter</label>
                            <div class="relative">
                                <select name="quarter" id="quarter" v-model="formData.quarter"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the quarter ---
                                    </option>
                                    <option value="1,2,3">1st Quarter</option>
                                    <option value="4,5,6">2nd Quarter</option>
                                    <option value="7,8,9">3rd Quarter</option>
                                    <option value="10,11,12">4th Quarter</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End quarter -->
                </div>

                <div class="grid grid-cols-3 gap-3">
                    <!-- Line item -->
                    <div v-if="formData.typeOfReport == 1 || formData.typeOfReport == 2 || formData.typeOfReport == 3">
                        <div class="mt-2">
                            <label for="lineItem" class="block mb-1 text-md font-bold text-gray-600">Line item</label>
                            <div class="relative">
                                <select name="lineItem" id="lineItem" v-model="formData.lineItem"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the line item ---
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of line item -->

                    <!-- Fund Source -->
                    <div v-if="formData.typeOfReport == 1 || formData.typeOfReport == 2">
                        <div class="mt-2">
                            <label for="fundSource" class="block mb-1 text-md font-bold text-gray-600">Fund
                                Source</label>
                            <div class="relative">
                                <select name="fundSource" id="fundSource" v-model="formData.fundSource"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the fund source ---
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of fund source -->

                    <!-- Program -->
                    <div v-if="formData.typeOfReport == 1">
                        <div class="mt-2">
                            <label for="program" class="block mb-1 text-md font-bold text-gray-600">Program</label>
                            <div class="relative">
                                <select name="program" id="program" v-model="formData.program"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40">
                                    <option value="" class="block text-sm">--- Please select the program ---
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of program -->
                </div>

                <div class="flex gap-3 mt-3">
                    <button type="submit" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" @click.prevent="generateReport">
                        Generate
                    </button>
                </div>
            </div>
        </main>
    </BudgetNavAndSidebar>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>