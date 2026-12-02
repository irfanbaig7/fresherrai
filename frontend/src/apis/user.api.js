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

export async function waitForSession(signal) {
    const retryDelay = 3000
    const deadline = Date.now() + (import.meta.env.PROD ? 90_000 : 0)

    while (!signal.aborted) {
        try {
            return await getCurrentUser({ signal })
        } catch (error) {
            const status = error.response?.status
            if (signal.aborted || (status && status < 500) || Date.now() + retryDelay >= deadline) throw error
        }

        await new Promise(resolve => {
            const timer = setTimeout(finish, retryDelay)
            function finish() {
                clearTimeout(timer)
                signal.removeEventListener('abort', finish)
                resolve()
            }
            signal.addEventListener('abort', finish, { once: true })
        })
    }
    throw signal.reason
}

export const spendCoins = async (action) => {
    const response = await api.post("/api/auth/use-coins", { action })
    return response.data
}
