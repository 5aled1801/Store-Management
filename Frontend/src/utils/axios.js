import axios from 'axios'
import { useAuthStore } from '@/stores/auth'

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
})

// Request interceptor: attach token
API.interceptors.request.use((config) => {
    const store = useAuthStore(); // ✅ get the store here
    if (store.token) {
        config.headers.Authorization = `Bearer ${store.token}`
    }
    return config
})

// Response interceptor: auto logout on 401/403
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            sessionStorage.clear()
            this.$router.push('/login')
        }
        return Promise.reject(error)
    }
)

export default API
