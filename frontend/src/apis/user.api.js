import api from "../utils/axios"

export const getCurrentUser = async () => {
    try {
        const response = await api.get("/api/me", { timeout: 8000 })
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
