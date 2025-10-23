import axios from "axios"

const apiClient = axios.create({
    baseURL: 'http://172.31.1.11:8080',
    withCredentials: true,
    withXSRFToken: true
})

export default apiClient