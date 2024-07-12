import apiClient from "@/services/apiClient"
import { defineStore } from "pinia"
import { useRouter } from "vue-router"

export const useUserStore = defineStore({
    id: 'user',

    state: () => ({
        user: null,
    }),

    getter: {
        isAuthenticated() {
            return !!this.user
        },
    },

    actions: {
        async login(credentials) {
            await apiClient.post('/api/login', credentials, {
                                headers: {
                                    'Accept': 'application/json'
                                }
                            })
                            .then((response) => {
                                this.user = response.data
                            })
        },

        async logout() {
            try {
                await apiClient.get('/api/logout', {
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + this.user?.token,
                    },
                }).then((response) => {
                    this.user = null
                })
            } catch (err) {
                console.log(err)
            }
        }
    },

    persist: true
})