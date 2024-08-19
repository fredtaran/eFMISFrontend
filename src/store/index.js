import apiClient from "@/services/apiClient"
import { defineStore } from "pinia"

export const useUserStore = defineStore({
    id: 'user',

    state: () => ({
        user: null,
        lastLogin: new Date()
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
                    this.lastLogin = new Date()
                })
        },

        async logout() {
            try {
                await apiClient.get('/api/logout', {
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': 'Bearer ' + this.user?.token,
                    },
                }).then(() => {
                    this.user = null
                })
            } catch (err) {
                console.log(err)
            }
        },

        checkAndRemoveExpiredAuthentication() {
            const now = new Date()
            const expirationTime = new Date(new Date(this.lastLogin).getTime() + 30 * 1000)

            console.log("exp" + expirationTime)

            if (expirationTime && expirationTime > now) {
                console.log("fire")
                this.user = null
                this.lastLogin = null
            }
        }
    },

    persist: true
})