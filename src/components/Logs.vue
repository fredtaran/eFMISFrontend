<script setup>
import Swal from 'sweetalert2'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'
import { ref, watch } from 'vue'


// Initialize store
const store = useUserStore()

// Initialize props
const props = defineProps({
    isLogsModalOpen: {
        type: Boolean,
        required: true
    },

    transactionId: {
        type: Number,
        required: true
    }
})

// Initialize variables
const isLoading = ref(false)
const logs = ref()

// Initialize emit
const emit = defineEmits([
    'close'
])

// Method
const closeLogModal = () => {
    emit('close')
    logs.value = ""
}

// Watch
watch(() => props.isLogsModalOpen, async () => {
    isLoading.value = true
    if (props.transactionId > 0) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/logs/${props.transactionId}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                logs.value = response.data.data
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
})

</script>

<template>
    <div class="fixed top-0 left-0 w-[100vw] h-[100vh] bg-[rgba(0,0,0,0.5)] flex justify-center items-center z-[100] transition duration-150 ease-in-out"
        v-if="isLogsModalOpen">

        <div class="bg-white p-5 w-[80vw] h-[80vh] rounded-[5px] overflow-y-auto relative animate-fade-in-up">
            <button type="button"
                class="absolute right-0 mr-4 top-3 text-white font-bold py-2 mt-2 px-4 rounded bg-[#E53935] hover:bg-[#B71C1C] hover:shadow-lg hover:shadow-[#B71C1C] transition duration-150 ease-in-out"
                @click="closeLogModal">Close
            </button>

            <div class="mb-4 break-normal w-5/6">
                <h2 class="text-2xl">Logs: {{ logs ? logs[0]?.transaction.activity_title : "-" }}</h2>
            </div>

            <hr class="border border-slate-900 my-5">

            <div class="px-5 mx-auto">
                <!-- Loader -->
                <div class="flex justify-center items-center" v-if="isLoading">
                    <svg width="100" height="100" stroke="#000" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <g>
                            <circle cx="12" cy="12" r="9.5" fill="none" stroke-width="3" stroke-linecap="round">
                                <animate attributeName="stroke-dasharray" dur="1.5s" calcMode="spline"
                                    values="0 150;42 150;42 150;42 150" keyTimes="0;0.475;0.95;1"
                                    keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite" />
                                <animate attributeName="stroke-dashoffset" dur="1.5s" calcMode="spline"
                                    values="0;-16;-59;-59" keyTimes="0;0.475;0.95;1"
                                    keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" repeatCount="indefinite" />
                            </circle>
                            <animateTransform attributeName="transform" type="rotate" dur="2s"
                                values="0 12 12;360 12 12" repeatCount="indefinite" />
                        </g>
                    </svg>
                </div>
                <!-- End loader -->

                <!-- Data -->
                <div class="relative overflow-x-auto" v-else>
                    <table class="w-full text-sm text-left uppercase rtl:text-right text-gray-500 dark:text-gray-400">
                        <thead
                            class="text-center text-md text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" class="px-6 py-3">
                                    From
                                </th>

                                <th scope="col" class="px-6 py-3">
                                    To
                                </th>

                                <th scope="col" class="px-6 py-3">
                                    Activity
                                </th>

                                <th scope="col" class="px-6 py-3">
                                    Notes
                                </th>

                                <th scope="col" class="px-6 py-3">
                                    Timestamp
                                </th>
                            </tr>
                        </thead>

                        <tbody class="text-center">
                            <tr v-for="log in logs" :key="log.id"
                                class="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                <td scope="row"
                                    class="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {{ log.sender.lastname }}, {{ log.sender.firstname }}
                                </td>

                                <td class="px-6 py-4" v-if="log.receiver">
                                    {{ log.receiver.lastname }}, {{ log.receiver.firstname }}
                                </td>

                                <td class="px-6 py-4" v-else>
                                    -
                                </td>

                                <td class="px-6 py-4">
                                    {{ log.activity }}
                                </td>

                                <td class="px-6 py-4">
                                    {{ log.additional_notes ? log.additional_notes : "-" }}
                                </td>

                                <td class="px-6 py-4">
                                    {{ new
                                        Intl.DateTimeFormat('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: true
                                        }).format(new Date(log.created_at))
                                    }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <!-- End data -->
            </div>
        </div>

    </div>
</template>