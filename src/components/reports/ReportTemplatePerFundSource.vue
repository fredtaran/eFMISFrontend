<script setup>
import { computed, reactive, ref, watch } from 'vue'
import dayjs from 'dayjs'
import Swal from 'sweetalert2'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'

// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isReportTemplatePerFundSourceOpen: {
        type: Boolean,
        required: true
    },

    reportData: {
        type: Object,
        required: true
    }
})

// Initialize variables
const lineItemDetails = ref()

// Initialize emits
const dataForReport = reactive({
    months: ""
})
const emit = defineEmits([
    'close'
])

// Computed
const months = computed(() => {
    return 3 * props.reportData.formData.quarter
})

const reportDataToDisplay = computed(() => {
    let dataArray = []

    props.reportData.forEach(element => {
        let unpack = Object.values(element)
        let startIndex = props.reportData.formData.quarter * 3 + 1
        let endIndex = unpack.length - 1
        unpack.splice(startIndex, endIndex)

        let row_grand_total = parseFloat(0)

        unpack.forEach((item, index) => {
            if (index > 1) {
                row_grand_total += parseFloat(item)
            }
        })

        unpack.push(row_grand_total)

        dataArray.push(unpack)
    })

    return dataArray
})

const totalsByColumn = computed(() => {
    let totals = []
    let column_grand_total = 0

    for (let i = 1; i <= months.value; i++) {
        const total = reportDataToDisplay.value.reduce((acc, row) => {
            return acc + parseFloat(row[i])
        }, 0)

        totals.push(total)
    }

    totals.forEach((item, index) => {
        if (index > 1) {
            column_grand_total += parseFloat(item)
        }
    })

    totals.push(column_grand_total)

    return totals
})

// Method
const closeReportModal = () => {
    emit('close')
}

const getMonthName = (monthNumber) => {
    const date = dayjs().month(monthNumber - 1).startOf('month')
    return date.format('MMMM')
}

const getLineDetails = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/line-items/${props.reportData.formData.lineItem}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            lineItemDetails.value = response.data.data
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: 'error'
        })
    }
}

const printToPDF = async () => {
    try {
        dataForReport.months = months.value
        dataForReport.reportDataToDisplay = reportDataToDisplay.value.toString()
        // dataForReport.push(totalsByColumn)
        // dataForReport.push(getLineDetails)

        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.post('/api/generate-report', dataForReport, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token,
            },
            responseType: 'blob'
        }).then((response) => {
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', 'report.pdf')
            document.body.appendChild(link)
            link.click()
        })
    } catch (err) {
        console.log(err)
    }
}

const downloadExcel = async () => {
    try {
        dataForReport.months = months.value
        dataForReport.reportDataToDisplay = reportDataToDisplay.value.toString()
        
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.post('/api/generate-report-excel', dataForReport, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token,
            },
            responseType: 'blob'
        }).then((response) => {
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', 'report.xlsx')
            document.body.appendChild(link)
            link.click()
        })
    } catch (err) {
        console.log(err)
    }
}

// watch
watch(() => props.isReportTemplatePerFundSourceOpen, () => {
    if (props.isReportTemplatePerFundSourceOpen) {
        getLineDetails()
    }
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isReportTemplatePerFundSourceOpen">
        <div class="bg-white p-5 w-[95vw] h-[80vh] rounded-[5px] overflow-y-auto relative animate-fade-in-up">
            <button type="button"
                class="absolute right-0 mr-4 top-3 text-white font-bold py-2 mt-2 px-4 rounded bg-[#FFA726] hover:bg-[#E65100] hover:shadow-lg hover:shadow-[#E65100] transition duration-150 ease-in-out"
                @click="closeReportModal">Close
            </button>

            <button type="button"
                class="absolute right-24 top-3 text-white font-bold py-2 mt-2 px-4 rounded bg-[#42A5F5] hover:bg-[#0D47A1] hover:shadow-lg hover:shadow-[#0D47A1] transition duration-150 ease-in-out"
                title="Download PDF" @click="printToPDF"><v-icon>mdi-file-pdf-box</v-icon>
            </button>

            <button type="button"
                class="absolute right-40 top-3 text-white font-bold py-2 mt-2 px-4 rounded bg-[#42A5F5] hover:bg-[#0D47A1] hover:shadow-lg hover:shadow-[#0D47A1] transition duration-150 ease-in-out"
                title="Download Excel" @click="downloadExcel"><v-icon>mdi-file-excel</v-icon>
            </button>

            <div class="mb-4 break-normal w-5/6">
                <h2 class="text-2xl">Report Generated</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <main id="element-to-convert">
                <div id="report">
                    <div class="grid grid-cols-3 gap-3 mb-2">
                        <div class="flex justify-end">
                            <img src="@/assets/images/logo.png" alt="DOH Logo"
                                class="h-24 w-24 shadow-lg shadow-[#01579B] rounded-full">
                        </div>

                        <div class="flex flex-col justify-center items-center">
                            <h1 class="text-4xl font-bold text-slate-700">Department of Health</h1>
                            <h3 class="text-lg font-bold text-slate-700">Center for Health Development - Northern
                                Mindanao</h3>
                        </div>

                        <div class="flex justify-start">
                            <img src="@/assets/images/DOHCHDNM.png" alt="DOHCHDNM Logo"
                                class="h-24 w-24 shadow-lg shadow-[#01579B] rounded-full">
                        </div>
                    </div>

                    <div class="bg-[#01579B] text-center py-3">
                        <h5 class="text-white text-md font-extrabold">{{ props.reportData.formData.report == 1 ?
                            'OBLIGATION' : 'DISBURSEMENT' }} PER FUND SOURCE FOR {{ lineItemDetails?.code }}</h5>
                        <h5 class="text-white text-md font-extrabold">CY {{ props.reportData.formData.year }}</h5>
                    </div>

                    <div class="mt-1">
                        <table class="w-full text-center">
                            <thead class="uppercase font-bold bg-[#01579B] text-white">
                                <tr>
                                    <td class="border-2">Program</td>
                                    <td class="border-2" v-for="(month, index) in months" :key="index">{{
                                        getMonthName(month) }}</td>
                                    <td class="border-2">Grand Total</td>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(reportData, index) in reportDataToDisplay" :key="index">
                                    <td v-for="(data, index) in reportData" :key="index" class="text-sm py-1 border-b-2"
                                        :class="{ 'text-start': index == 0, 'text-end': index != 0 }">
                                        {{ index != 0 ? new Intl.NumberFormat('fil-PH', {
                                            style: 'currency',
                                            currency: 'PHP',
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        }).format(data) : data }}
                                    </td>
                                </tr>
                                <tr>
                                    <td class="text-end font-bold text-lg">GRAND TOTAL</td>
                                    <td v-for="(total, index) in totalsByColumn" :key="index"
                                        class="text-end font-bold">{{ new Intl.NumberFormat('fil-PH', {
                                            style: 'currency',
                                            currency: 'PHP',
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        }).format(total) }}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>