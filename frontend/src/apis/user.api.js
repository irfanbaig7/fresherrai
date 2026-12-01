import api from "../utils/axios"

export const getCurrentUser = async ({ signal } = {}) => {
    try {
        const response = await api.get("/api/me", { signal, timeout: 8000 })
        if (response.data?.success !== true || !Object.hasOwn(response.data, 'user')) {
            throw new Error('Unexpected session response.')
        }
        return response.data
    } catch (error) {
        if (error.response?.status === 401) return null
        throw error
    }
}

export const spendCoins = async (action) => {
    const response = await api.post("/api/auth/use-coins", { action })
    return response.data
}
