<script setup>
import BudgetNavAndSidebar from '@/components/budget/NavAndSidebar.vue'
import ReportTemplatePerAccountTitle from '@/components/reports/ReportTemplatePerAccountTitle.vue'
import ReportTemplatePerProgram from '@/components/reports/ReportTemplatePerProgram.vue'
import ReportTemplatePerFundSource from '@/components/reports/ReportTemplatePerFundSource.vue'
import Loader from '@/components/Loader.vue'
import apiClient from '@/services/apiClient'
import Swal from 'sweetalert2'
import { useUserStore } from '@/store'
import { computed, onMounted, reactive, ref } from 'vue'

// Initialize store
const store = useUserStore()

// Initialize variables
const isLoading = ref(false)
const isReportTemplatePerAccountTitleOpenModal = ref(false)
const isReportTemplatePerProgramOpenModal = ref(false)
const isReportTemplatePerFundSourceOpenModal = ref(false)
const lineItems = ref('')
const fundSources = ref('')
const programs = ref('')
const asyncLoader = ref(false)
const reportData = ref([])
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
    const startYear = formData.year - 40
    const endYear = new Date().getFullYear()

    let yearArray = []
    for (let i = startYear; i <= endYear; i++) {
        yearArray.push(i)
    }

    return yearArray
})

// Method
const getLineItem = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/line-items', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            lineItems.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        isLoading.value = false
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: 'error'
        })
    }
}

const getFundSources = async () => {
    asyncLoader.value = true
    if (formData.lineItem) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/fund-sources/by-line-item/${formData.lineItem}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                fundSources.value = response.data.data
                formData.fundSource = ""
                formData.program = ""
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
        fundSources.value = ""
        formData.fundSource = ""
        programs.value = ""
        formData.program = ""
    }
    asyncLoader.value = false
}

const getPrograms = async () => {
    asyncLoader.value = true
    if (formData.lineItem) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/allocations/by-line-and-fund/${formData.lineItem}/${formData.fundSource}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                programs.value = response.data.data
                formData.program = ""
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
        programs.value = ""
        formData.program = ""
    }
    asyncLoader.value = false
}

const generateReport = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        // per PROGRAM
        if (formData.typeOfReport == 1) {
            await apiClient.get(`/api/get-report-by-account-title?typeofreport=${formData.typeOfReport}&report=${formData.report}&year=${formData.year}&quarter=${formData.quarter}&program=${formData.program}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                if (Object.keys(response.data.data).length) {
                    isReportTemplatePerAccountTitleOpenModal.value = true
                    response.data.data['formData'] = formData
                    reportData.value = response.data.data
                } else {
                    Swal.fire({
                        title: "No records found",
                        icon: 'warning'
                    })
                }
            })
        } else if (formData.typeOfReport == 2) {
            // per FUND SOURCE
            await apiClient.get(`/api/get-report-by-program?typeofreport=${formData.typeOfReport}&report=${formData.report}&year=${formData.year}&quarter=${formData.quarter}&fundSource=${formData.fundSource}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                if (Object.keys(response.data.data).length) {
                    isReportTemplatePerProgramOpenModal.value = true
                    response.data.data['formData'] = formData
                    reportData.value = response.data.data
                } else {
                    Swal.fire({
                        title: "No records found",
                        icon: 'warning'
                    })
                }
            })

        } else if (formData.typeOfReport == 3) {
            // per LINE ITEM
            await apiClient.get(`/api/get-report-by-fund-source?typeofreport=${formData.typeOfReport}&report=${formData.report}&year=${formData.year}&quarter=${formData.quarter}&lineItem=${formData.lineItem}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                isReportTemplatePerFundSourceOpenModal.value = true
                response.data.data['formData'] = formData
                reportData.value = response.data.data
            })
        }
    } catch (err) {
        console.log(err)
        isLoading.value = false
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: 'error'
        })
    }
    isLoading.value = false
}

const closePerAccountTitleReportModal = () => {
    isReportTemplatePerAccountTitleOpenModal.value = false
    reportData.value = []
    reportData.formData = []
}

const closePerProgramReportModal = () => {
    isReportTemplatePerProgramOpenModal.value = false
    reportData.value = []
    reportData.formData = []
}

const closePerFundSourceReportModal = () => {
    isReportTemplatePerFundSourceOpenModal.value = false
    reportData.value = []
    reportData.formData = []
}

// onMounted
onMounted(() => {
    getLineItem()
})

</script>

<template>
    <ReportTemplatePerAccountTitle :is-report-template-per-account-title-open="isReportTemplatePerAccountTitleOpenModal"
        :report-data="reportData" @close="closePerAccountTitleReportModal"></ReportTemplatePerAccountTitle>
    <ReportTemplatePerProgram :is-report-template-per-program-open="isReportTemplatePerProgramOpenModal" :report-data="reportData" @close="closePerProgramReportModal"></ReportTemplatePerProgram>
    <ReportTemplatePerFundSource :is-report-template-per-fund-source-open="isReportTemplatePerFundSourceOpenModal" :report-data="reportData" @close="closePerFundSourceReportModal"></ReportTemplatePerFundSource>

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
                                    <option value="1">Obligation</option>
                                    <option value="2">Disbursement</option>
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
                                    <option value="1">1st Quarter</option>
                                    <option value="2">2nd Quarter</option>
                                    <option value="3">3rd Quarter</option>
                                    <option value="4">4th Quarter</option>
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
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    @change="getFundSources">
                                    <option value="" class="block text-sm">--- Please select the line item ---
                                    </option>
                                    <option v-for="lineItem in lineItems" :key="lineItem.id" :value="lineItem.id">{{
                                        lineItem.name }}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of line item -->

                    <!-- Fund Source -->
                    <div v-if="formData.typeOfReport == 1 || formData.typeOfReport == 2">
                        <div class="mt-2">
                            <label for="fund_source" class="block mb-1 text-md font-bold text-gray-600">Fund
                                Source</label>
                            <div class="relative">
                                <select name="fund_source" id="fund_source"
                                    class="block text-sm w-full p-2 rounded-md border border-gray-40 bg-white"
                                    v-model="formData.fundSource" :disabled="asyncLoader" @change="getPrograms">
                                    <option value="">--- Please select a fund source ---</option>
                                    <option v-for="fundSource in fundSources" :key="fundSource.id"
                                        :value="fundSource.id">{{
                                            fundSource.code }}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of fund source -->

                    <!-- Program -->
                    <div v-if="formData.typeOfReport == 1">
                        <div class="mt-2">
                            <label for="program" class="block mb-1 text-md font-bold text-gray-600">Programs</label>
                            <div class="relative">
                                <select name="program" id="program"
                                    class="block text-sm w-full p-2 rounded-md border border-gray-40 bg-white"
                                    v-model="formData.program" :disabled="asyncLoader">
                                    <option value="">--- Please select a program ---</option>
                                    <option v-for="program in programs" :key="program.id" :value="program.id">{{
                                        program.program }}</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <!-- End of program -->
                </div>

                <div class="flex gap-3 mt-3">
                    <button type="submit" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                        @click.prevent="generateReport">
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