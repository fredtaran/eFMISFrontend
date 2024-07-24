<script setup>
import { computed, ref, watch } from 'vue'
import dayjs from 'dayjs'


// Initialize props
const props = defineProps({
    isReportTemplateOpen: {
        type: Boolean,
        required: true
    },

    reportData: {
        type: Object,
        required: true
    }
})

// Initialize variables

// Initialize emits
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

        dataArray.push(unpack)
    })

    return dataArray
})

// Method
const closeReportModal = () => {
    emit('close')
}

const getMonthName = (monthNumber) => {
    const date = dayjs().month(monthNumber - 1).startOf('month')
    return date.format('MMMM')
}

// watch
watch(() => props.isReportTemplateOpen, () => {
    if (props.isReportTemplateOpen) {
        console.log(props.reportData)
    }
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100]"
        v-if="isReportTemplateOpen">
        <div class="bg-white p-5 w-[95vw] h-[80vh] rounded-[5px] overflow-y-auto relative animate-fade-in-up">
            <button type="button"
                class="absolute right-0 mr-4 top-3 text-white font-bold py-2 mt-2 px-4 rounded bg-[#E53935] hover:bg-[#B71C1C] hover:shadow-lg hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                @click="closeReportModal">Close
            </button>
            
            <div class="mb-4 break-normal w-5/6">
                <h2 class="text-2xl">Report Generated</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <main>
                <div id="report">
                    <div class="grid grid-cols-3 gap-3 mb-2">
                        <div class="flex justify-end">
                            <img src="@/assets/images/logo.png" alt="DOH Logo" class="h-24 w-24">
                        </div>

                        <div class="flex flex-col justify-center items-center">
                            <h1 class="text-4xl font-bold text-slate-700">Department of Health</h1>
                            <h3 class="text-lg font-bold text-slate-700">Center for Health Development - Northern Mindanao</h3>
                        </div>

                        <div class="flex justify-start">
                            <img src="@/assets/images/DOHCHDNM.png" alt="DOHCHDNM Logo" class="h-24 w-24">
                        </div>
                    </div>

                    <div class="bg-[#01579B] text-center py-3">
                        <h5 class="text-white text-md font-extrabold">OBLIGATION PER ACCOUNT TITLE FOR MOOE, STO FUND SOURCE STO-ICT PROGRAM</h5>
                        <h5 class="text-white text-md font-extrabold">CY 2024</h5>
                    </div>

                    <div class="mt-1">
                        <table class="w-full text-center">
                            <thead class="uppercase font-bold bg-[#01579B] text-white">
                                <tr>
                                    <td class="border-2">Account Title</td>
                                    <td class="border-2" v-for="(month, index) in months" :key="index">{{ getMonthName(month) }}</td>
                                    <td class="border-2">Grand Total</td>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(reportData, index) in reportDataToDisplay" :key="index">
                                    <td v-for="(data, index) in reportData" :key="index" :class="{ 'text-start': index == 0 }">{{ data }}</td>
                                </tr>
                                <tr>
                                    <td class="text-end font-bold text-lg">GRAND TOTAL</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>