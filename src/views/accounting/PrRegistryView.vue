<script setup>
import AccountingNavAndSidebar from '@/components/accounting/NavAndSidebar.vue'
import Loader from '@/components/Loader.vue'
import apiClient from '@/services/apiClient'
import { useUserStore } from '@/store'
import dayjs from 'dayjs'
import Swal from 'sweetalert2'
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

// Initialize store
const store = useUserStore()

// Initialize router
const router = useRoute()

// Initialize variables
const isLoading = ref(false)
const uacs_code_loader = ref(false)
const hasSaaTitle = ref(false)
const withSaaTitle = ref()
const asyncLoader = ref(false)
const lineItems = ref()
const fundSources = ref()
const programs = ref()
const uacs = ref()
const backendErrMsg = ref('')
const flag = ref(false)
const formData = reactive({
    budget_no: "",
    pr_no: "",
    po_no: "",
    line_item: "",
    fund_source: "",
    program: "",
    budget_no: "",
    date: "",
    creditor: "",
    saa_title: "",
    obr_no: "",
    obr_amount: 0,
    obr_month: "",
    obr_year: "",
    accounts: [
        {
            uacs_id: "",
            uacs: {
                code: ""
            },
            amount: ""
        }
    ],
    iar: false,
    dv_amount: 0,
    dv_month: "",
    dv_year: "",
    obr_unpaid: 0,
    ada_no: "",
    remarks: "",
    dv_tax: "",
    dv_retention: "",
    dv_penalty: "",
    dv_gross: ""
})

// Method
const getLineItems = async () => {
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
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: "error"
        })
    }
}

const getFundSources = async () => {
    asyncLoader.value = true
    if (formData.line_item) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/fund-sources/by-line-item/${formData.line_item}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                fundSources.value = response.data.data
                formData.fund_source = ""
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
        formData.fund_source = ""
        programs.value = ""
        formData.program = ""
    }
    asyncLoader.value = false
}

const getPrograms = async () => {
    asyncLoader.value = true
    if (formData.line_item) {
        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/allocations/by-line-and-fund/${formData.line_item}/${formData.fund_source}`, {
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

const getAccountCode = async (index, event) => {
    if (event.target.value != "") {
        try {
            uacs_code_loader.value = true
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.get(`/api/uacs/${event.target.value}`, {
                headers: {
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                uacs_code_loader.value = false
                formData.accounts[index].uacs.code = response.data.data.code
            })
        } catch (err) {
            console.log(err)
            Swal.fire({
                title: "Something went wrong.",
                text: "Please contact your system administrator. Thank you.",
                icon: "warning"
            })
        }
    } else {
        formData.accounts[index].uacs.code = ""
        formData.accounts[index].amount = ""
    }
}

const addAccount = () => {
    formData.accounts.push({
        uacs_id: "",
        uacs: {
            code: ""
        },
        amount: ""
    })
}

const removeAccount = (index) => {
    // Check if the index is not the last item in the array
    if (formData.accounts.length > 1) {
        formData.accounts.splice(index, 1);
    }
}

const getUacs = async () => {
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get('/api/uacs', {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then((response) => {
            uacs.value = response.data.data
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

const showSaaInput = () => {
    if (withSaaTitle.value) {
        hasSaaTitle.value = true
    } else {
        hasSaaTitle.value = false
    }
}

const getPurchaseDetail = async () => {
    isLoading.value = true
    try {
        await apiClient.get('/sanctum/csrf-cookie')
        await apiClient.get(`/api/transactions/${router.params.transactionId}`, {
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + store.user.token
            }
        }).then(async (response) => {
            console.log(response.data)

            formData.budget_no = response.data.data.purchase_details[0].budget_no
            formData.pr_no = response.data.data.purchase_details[0].pr_no
            formData.po_no = response.data.data.purchase_details[0].po_no
            if (response.data.data.allocation) {
                formData.line_item = response.data.data.allocation.line_id || ""
                await getFundSources()
                formData.fund_source = response.data.data.allocation.fs_id || ""
                await getPrograms()
                formData.program = response.data.data.allocation.id || ""
            }
            // Format the date to be accepted by the input=date of HTML
            formData.date = response.data.data.date ? dayjs(response.data.data.date).format('YYYY-MM-DD') : ""
            formData.act_title = response.data.data.activity_title
            // Check if SAA title is not empty
            if (!response.data.data.saa_title == null || !response.data.data.saa_title == "") {
                hasSaaTitle.value = true
                formData.saa_title = response.data.data.saa_title
            }
            formData.creditor = response.data.data.creditor
            formData.obr_no = response.data.data.obr_no
            if (response.data.data.accounts.length !== 0) {
                formData.accounts = response.data.data.accounts
            }
            formData.obr_amount = response.data.data.obr_amount || 0
            formData.obr_month = response.data.data.obr_month || ""
            formData.obr_year = response.data.data.obr_year
            formData.iar = response.data.data.purchase_details && response.data.data.purchase_details[0].iar ? true : false
            formData.dv_amount = response.data.data.dv_amount || 0
            formData.dv_month = response.data.data.dv_month || ""
            formData.dv_year = response.data.data.dv_year
            formData.dv_no = response.data.data.dv_no
            formData.dv_gross = response.data.data.dv_gross
            formData.dv_tax = response.data.data.dv_tax
            formData.dv_retention = response.data.data.dv_retention
            formData.dv_penalty = response.data.data.dv_penalty
            formData.ada_no = response.data.data.ada_no
            formData.remarks = response.data.data.remarks
            formData.pr_id = response.data.data.purchase_details[0].id
        })
    } catch (err) {
        console.log(err)
        Swal.fire({
            title: err.response.statusText,
            text: err.response.data.message,
            icon: "error"
        })
    }
    isLoading.value = false
}

const saveUpdate = async () => {
    isLoading.value = true

    if (formData.obr_no != null) {
        for (let i = 0; i < formData.accounts.length; i++) {
            if (formData.accounts[i].uacs_id === "" || formData.accounts[i].amount === "") {
                flag.value = true
                break;
            }
            flag.value = false
        }
    }

    if (!flag.value) {
        backendErrMsg.value = ""

        try {
            await apiClient.get('/sanctum/csrf-cookie')
            await apiClient.put(`/api/update-transaction/${router.params.transactionId}`, formData, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + store.user.token
                }
            }).then((response) => {
                Swal.fire({
                    title: "Transaction successfully updated.",
                    icon: "success"
                })
            })
        } catch (err) {
            console.log(err)
            if (err.response.status == 422) {
                backendErrMsg.value = err.response.data.errors
            } else {
                Swal.fire({
                    title: err.response.statusText,
                    text: err.response.data.message,
                    icon: "error"
                })
            }
        }
    }
    isLoading.value = false
}

// onMounted
onMounted(() => {
    getLineItems()
    getUacs()
    getPurchaseDetail()
})

// Watch
watch(() => formData.accounts, (newVal) => {
    const totalAmount = newVal.reduce((acc, account) => parseFloat(acc) + parseFloat((account.amount || 0)), 0)
    formData.obr_amount = parseFloat(totalAmount).toFixed(2)
}, { deep: true })

watch(() => formData.obr_amount, () => {
    const total_unpaid = parseFloat(formData.dv_amount) - parseFloat(formData.obr_amount)
    formData.obr_unpaid = parseFloat(total_unpaid).toFixed(2)
})

watch(() => formData.dv_amount, () => {
    const total_unpaid = parseFloat(formData.dv_amount) - parseFloat(formData.obr_amount)
    formData.obr_unpaid = parseFloat(total_unpaid).toFixed(2)
})

</script>

<template>
    <AccountingNavAndSidebar>
        <h1 class="text-2xl font-bold mb-1">Update Transaction</h1>

        <hr class="border border-slate-900 my-5">

        <main>
            <form @submit.prevent="saveUpdate" class="mx-auto overflow-auto">
                <!-- PR Details -->
                <div class="grid grid-cols-3 gap-2 mt-2">
                    <!-- Budget No -->
                    <div class="">
                        <label for="budget_no" class="block mb-1 text-md font-bold text-gray-600">Budget No.</label>
                        <div class="relative">
                            <input type="text" id="budget_no" name="budget_no"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                v-model="formData.budget_no" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'budget'">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.budget_no" :key="index">{{ error }}</span>
                    </div>
                    <!-- End Budget No -->

                    <!-- PR No -->
                    <div class="">
                        <label for="pr_no" class="block mb-1 text-md font-bold text-gray-600">Purchase Request
                            No.</label>
                        <div class="relative">
                            <input type="text" id="pr_no" name="pr_no"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                v-model="formData.pr_no" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'procurement'">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.pr_no" :key="index">{{ error }}</span>
                    </div>
                    <!-- End PR No -->

                    <!-- PO No -->
                    <div class="">
                        <label for="po_no" class="block mb-1 text-md font-bold text-gray-600">Purchase Order No.</label>
                        <div class="relative">
                            <input type="text" id="po_no" name="po_no"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                v-model="formData.po_no" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'procurement'">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.po_no" :key="index">{{ error }}</span>
                    </div>
                    <!-- End PO No -->
                </div>
                <!-- End PR details -->

                <!-- Line, Date, Program, Date -->
                <div class="grid grid-cols-4 gap-2 mt-2">
                    <!-- Line items -->
                    <div class="">
                        <label for="line_item" class="block mb-1 text-md font-bold text-gray-600">Line Item</label>
                        <div class="relative">
                            <select name="line_item" id="line_item"
                                class="block text-sm w-full p-2 rounded-md border border-gray-40 bg-white"
                                v-model="formData.line_item" @change="getFundSources" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                                <option value="">--- Please select a line item ---</option>
                                <option v-for="line_item in lineItems" :key="line_item.id" :value="line_item.id">{{
                                    line_item.code }}</option>
                            </select>
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.line_item" :key="index">{{ error }}</span>
                    </div>
                    <!-- End line items -->

                    <!-- Fund source -->
                    <div class="">
                        <label for="fund_source" class="block mb-1 text-md font-bold text-gray-600">Fund Source</label>
                        <div class="relative">
                            <select name="fund_source" id="fund_source"
                                class="block text-sm w-full p-2 rounded-md border border-gray-40 bg-white"
                                v-model="formData.fund_source" :disabled="asyncLoader || store.user?.user.roles[0].name !== 'budget' || formData.po_no == null" @change="getPrograms">
                                <option value="">--- Please select a fund source ---</option>
                                <option v-for="fund_source in fundSources" :key="fund_source.id"
                                    :value="fund_source.id">{{
                                        fund_source.code }}</option>
                            </select>
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.fund_source" :key="index">{{ error }}</span>
                    </div>
                    <!-- End fund source -->

                    <!-- Program -->
                    <div class="">
                        <label for="program" class="block mb-1 text-md font-bold text-gray-600">Programs</label>
                        <div class="relative">
                            <select name="program" id="program"
                                class="block text-sm w-full p-2 rounded-md border border-gray-40 bg-white"
                                v-model="formData.program" :disabled="asyncLoader || store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                                <option value="">--- Please select a program ---</option>
                                <option v-for="program in programs" :key="program.id" :value="program.id">{{
                                    program.program }}</option>
                            </select>
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.program" :key="index">{{ error }}</span>
                    </div>
                    <!-- End program -->

                    <!-- Date -->
                    <div class="">
                        <label for="date" class="block mb-1 text-md font-bold text-gray-600">Date</label>
                        <div class="relative">
                            <input type="date" id="date" name="date"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                v-model="formData.date" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5" v-for="(error, index) in backendErrMsg.date"
                            :key="index">{{ error }}</span>
                    </div>
                    <!-- End date -->
                </div>
                <!-- End line, date, program, date -->

                <!-- Activity/Particulars -->
                <div class="mt-2">
                    <label for="activity_title" class="block mb-1 text-md font-bold text-gray-600">Activity
                        Title/Particulars</label>
                    <div class="relative">
                        <input type="text" id="activity_title" name="activity_title"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.act_title" autocomplete="off">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5"
                        v-for="(error, index) in backendErrMsg.activity_title" :key="index">{{ error }}</span>
                </div>
                <!-- End of activity/particulars -->

                <!-- SAA -->
                <div class="flex items-center mt-2">
                    <input id="hasSaaTitle" name="hasSaaTitle" type="checkbox" v-model="withSaaTitle"
                        @change="showSaaInput"
                        class="w-4 h-4 text-blue-600 bg-gray-100 rounded focus:ring-blue-500 focus:ring-2"
                        style="border: 1px solid black">
                    <label for="hasSaaTitle" class="ms-2 text-sm font-medium text-gray-900 dark:text-gray-300">Has
                        Sub-Allotment Advice (SAA)
                        Title</label>
                </div>

                <div class="mt-2" v-if="hasSaaTitle">
                    <label for="saa_title" class="block mb-1 text-md font-bold text-gray-600">Sub-Allotment Advice
                        Title</label>
                    <div class="relative">
                        <input type="text" id="saa_title"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.saa_title" name="saa_title" autocomplete="off">
                    </div>
                </div>
                <!-- End SAA -->

                <!-- Creditor -->
                <div class="mt-2">
                    <label for="creditor" class="block mb-1 text-md font-bold text-gray-600">Creditor</label>
                    <div class="relative">
                        <input type="text" id="creditor" name="creditor"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.creditor" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="(error, index) in backendErrMsg.creditor"
                        :key="index">{{ error }}</span>
                </div>
                <!-- End creditor -->

                <!-- OBR No. -->
                <div class="mt-2">
                    <label for="obr_no" class="block mb-1 text-md font-bold text-gray-600">OBR Number</label>
                    <div class="relative">
                        <input type="text" id="obr_no" name="obr_no"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40" v-model="formData.obr_no"
                            autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5" v-for="(error, index) in backendErrMsg.obr_no"
                        :key="index">{{ error }}</span>
                </div>
                <!-- End OBR no -->

                <!-- Accounts -->
                <div class="mt-5 grid grid-cols-3 gap-3" v-for="(item, i) in formData.accounts" :key="i">
                    <div>
                        <label :for="`uacs_id_${i}`" class="block mb-1 text-md font-bold text-gray-600"
                            v-if="i == 0">Account
                            Title</label>
                        <div class="relative">
                            <select name="item.uacs_id" :id="`uacs_id_${i}`"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white"
                                v-model="item.uacs_id" @change="getAccountCode(i, $event)" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                                <option value="">--- Please select an account ---</option>
                                <option v-for="account in uacs" :key="account.id" :value="account.id">{{
                                    account.title
                                }}</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label :for="`account_code_${i}`" class="block mb-1 text-md font-bold text-gray-600"
                            v-if="i == 0">Account Code</label>
                        <div class="relative">
                            <div class="absolute inset-y-0 end-2 flex items-center ps-3.5 pointer-events-none"
                                v-show="uacs_code_loader">
                                <svg aria-hidden="true"
                                    class="w-6 h-6 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600"
                                    viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                                        fill="currentColor" />
                                    <path
                                        d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                                        fill="currentFill" />
                                </svg>
                            </div>
                            <input type="text" class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                :id="`account_code_${i}`" v-model="item.uacs.code" autocomplete="off" readonly>
                        </div>
                    </div>

                    <div>
                        <label :for="`amount_${i}`" class="block mb-1 text-md font-bold text-gray-600"
                            v-if="i == 0">Amount</label>
                        <div class="flex items-center">
                            <input type="number" step="0.01" min="0"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40" :id="`amount_${i}`"
                                v-model="item.amount" autocomplete="off" @input="calculate_unpaid" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">

                            <button @click.prevent="removeAccount(i)" class="text-red-900 text-lg font-extrabold">
                                <v-icon>mdi-alpha-x</v-icon>
                            </button>
                        </div>
                    </div>
                </div>
                <span class="text-sm text-red-700 font-italic mb-5" v-if="flag">Account is required</span>

                <div class="mt-5 flex justify-end">
                    <button class="text-white bg-green-500 mb-2 block p-2 rounded-lg border"
                        @click.prevent="addAccount" :disabled="store.user?.user.roles[0].name !== 'budget'" :class="{ 'cursor-not-allowed': store.user?.user.roles[0].name !== 'budget' }">
                        <v-icon>mdi-plus</v-icon> Accounts
                    </button>
                </div>
                <!-- End accounts -->

                <!-- Obligation -->
                <div class="p-3 pt-6 border border-t-0 border-black mt-2 relative rounded-lg">
                    <div class="flex absolute w-full -top-3 left-0 right-0 items-center">
                        <span class="block border-t border-black flex-0 w-3"></span>
                        <h2 class="block mb-1 text-md font-bold text-black">Obligation</h2>
                        <span class="block border-t border-black flex-1"></span>
                    </div>

                    <div class="grid grid-cols-3 gap-2">
                        <div>
                            <label for="obr_amount" class="block mb-1 text-md font-bold text-gray-600">Amount</label>
                            <div class="relative">
                                <input type="text" name="obr_amount" id="obr_amount"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.obr_amount" autocomplete="off" readonly>
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.obr_amount" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="obr_month" class="block mb-1 text-md font-bold text-gray-600">Month
                                Obligated</label>
                            <div class="relative">
                                <select name="obr_month" id="month_obligated"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white"
                                    v-model="formData.obr_month" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                                    <option value="">--- Please select a month ---</option>
                                    <option value="1">January</option>
                                    <option value="2">February</option>
                                    <option value="3">March</option>
                                    <option value="4">April</option>
                                    <option value="5">May</option>
                                    <option value="6">June</option>
                                    <option value="7">July</option>
                                    <option value="8">August</option>
                                    <option value="9">September</option>
                                    <option value="10">October</option>
                                    <option value="11">November</option>
                                    <option value="12">December</option>
                                </select>
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.obr_month" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="obr_year" class="block mb-1 text-md font-bold text-gray-600">Year
                                Obligated</label>
                            <div class="relative">
                                <input type="text" name="obr_year" id="obr_year"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.obr_year" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'budget' || formData.po_no == null">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.obr_year" :key="index">{{ error }}</span>
                        </div>
                    </div>
                </div>
                <!-- End obligation -->

                <!-- IAR No. -->
                <div class="mt-2">
                    <input id="iar" type="checkbox"
                        class="w-6 h-6 text-blue-600 bg-gray-100 rounded focus:ring-blue-500 focus:ring-2"
                        v-model="formData.iar" style="border: 1px solid black" :disabled="store.user?.user.roles[0].name !== 'supply' || formData.obr_no == null">
                    <label for="iar" class="ms-2 text-md font-bold text-gray-900">Is inspection and acceptance
                        done?</label>
                </div>
                <span class="text-sm text-red-700 font-italic mb-5" v-for="(error, index) in backendErrMsg.iar"
                    :key="index">{{ error }}</span>
                <!-- End IAR no -->

                <!-- Disbursement -->
                <div class="p-3 pt-6 border border-t-0 border-black mt-6 relative rounded-lg">
                    <div class="flex absolute w-full -top-3 left-0 right-0 items-center">
                        <span class="block border-t border-black flex-0 w-3"></span>
                        <h2 class="block mb-1 text-md font-bold text-black">Disbursement</h2>
                        <span class="block border-t border-black flex-1"></span>
                    </div>

                    <div class="grid grid-cols-3 gap-2 border border-gray-900 p-2 rounded-lg">
                        <div>
                            <label for="dv_amount" class="block mb-1 text-md font-bold text-gray-600">Amount</label>
                            <div class="relative">
                                <input type="text" name="dv_amount" id="dv_amount"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_amount" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_amount" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="dv_month" class="block mb-1 text-md font-bold text-gray-600">Month
                                Disbursed</label>
                            <div class="relative">
                                <select name="dv_month" id="dv_month"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white" v-model="formData.dv_month" :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                                    <option value="">--- Please select a month ---</option>
                                    <option value="1">January</option>
                                    <option value="2">February</option>
                                    <option value="3">March</option>
                                    <option value="4">April</option>
                                    <option value="5">May</option>
                                    <option value="6">June</option>
                                    <option value="7">July</option>
                                    <option value="8">August</option>
                                    <option value="9">September</option>
                                    <option value="10">October</option>
                                    <option value="11">November</option>
                                    <option value="12">December</option>
                                </select>
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_month" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="dv_year" class="block mb-1 text-md font-bold text-gray-600">Year
                                Disbursed</label>
                            <div class="relative">
                                <input type="number" name="dv_year" id="dv_year"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_year" autocomplete="off" :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar"> 
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_year" :key="index">{{ error }}</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-4 gap-2 mt-2">
                        <div>
                            <label for="gross" class="block mb-1 text-md font-bold text-gray-600">Gross Amount</label>
                            <div class="relative">
                                <input type="number" min="0" step="0.01" name="gross" id="gross"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_gross" autocomplete="off"
                                    :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_gross" :key="index">{{ error }}</span>
                        </div>
                        
                        <div>
                            <label for="tax" class="block mb-1 text-md font-bold text-gray-600">Tax</label>
                            <div class="relative">
                                <input type="number" min="0" step="0.01" name="tax" id="tax"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_tax" autocomplete="off"
                                    :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_tax" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="retention" class="block mb-1 text-md font-bold text-gray-600">Retention</label>
                            <div class="relative">
                                <input type="number" min="0" step="0.01" name="retention" id="retention"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_retention" autocomplete="off"
                                    :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_retention" :key="index">{{ error }}</span>
                        </div>

                        <div>
                            <label for="penalty" class="block mb-1 text-md font-bold text-gray-600">Penalty</label>
                            <div class="relative">
                                <input type="number" min="0" step="0.01" name="penalty" id="penalty"
                                    class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                    v-model="formData.dv_penalty" autocomplete="off"
                                    :disabled="store.user?.user.roles[0].name !== 'accounting' || !formData.iar">
                            </div>
                            <span class="text-sm text-red-700 font-italic mb-5"
                                v-for="(error, index) in backendErrMsg.dv_penalty" :key="index">{{ error }}</span>
                        </div>
                    </div>

                    <div>
                        <label for="dv_no" class="block mt-2 mb-1 text-md font-bold text-gray-600">Disbursement
                            Voucher Number</label>
                        <div class="relative">
                            <input type="text" name="dv_no" id="dv_no"
                                class="block text-sm p-2 w-full rounded-md border border-gray-40"
                                v-model="formData.dv_no" readonly>
                        </div>
                        <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.dv_no" :key="index">{{ error }}</span>
                    </div>
                </div>
                <!-- End disbursement -->

                <!-- Unpaid -->
                <div>
                    <label for="obr_unpaid" class="block mt-2 mb-1 text-md font-bold text-gray-600">Unpaid
                        Obligations</label>
                    <div class="relative">
                        <input type="text" name="obr_unpaid" id="obr_unpaid"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40"
                            v-model="formData.obr_unpaid" autocomplete="off" readonly>
                    </div>
                </div>
                <!-- End unpaid -->

                <!-- ADA -->
                <div>
                    <label for="ada_no" class="block mt-2 mb-1 text-md font-bold text-gray-600">ADA No./Check
                        No.</label>
                    <div class="relative">
                        <input type="text" name="ada_no" id="ada_no"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40" v-model="formData.ada_no" :disabled="store.user?.user.roles[0].name !== 'cashier' || formData.dv_no == null">
                    </div>
                    <span class="text-sm text-red-700 font-italic mb-5"
                            v-for="(error, index) in backendErrMsg.ada_no" :key="index">{{ error }}</span>
                </div>
                <!-- End ADA -->

                <!-- Remarks -->
                <div class="mt-2">
                    <label for="remarks" class="block mb-1 text-md font-bold text-gray-600">Remarks</label>
                    <div class="relative">
                        <textarea name="remarks" id="remarks" rows="5"
                            class="block text-sm p-2 w-full rounded-md border border-gray-40 bg-white"
                            v-model="formData.remarks"></textarea>
                    </div>
                </div>
                <!-- End remarks -->

                <div class="flex gap-3 mt-3">
                    <button type="submit"
                        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">Save</button>
                    <button type="button"
                        class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded"
                        @click.prevent="$router.go(-1)">Return</button>
                </div>
            </form>
        </main>
    </AccountingNavAndSidebar>

    <div v-show="isLoading">
        <Loader :visible="isLoading" />
    </div>
</template>