import api from "../utils/axios"



export const getResume = async (signal) => {
    const response = await api.get("/api/resume/get-resume", { signal, timeout: 8000 })
    return response.data.data ?? null
}
