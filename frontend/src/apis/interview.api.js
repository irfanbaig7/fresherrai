import api from "../utils/axios"


export const startInterview = async (data) => {
    const response = await api.post("/api/interview/start", data)
    return response.data
}

export const getInterview = async (id) => {
    const response = await api.get(`/api/interview/${id}`)
    return response.data
}


export const submitAnswer = async (data) => {
    const response = await api.post('/api/interview/answer', data)
    return response.data
}

export const getAllInterviews = async () => {
    const response = await api.get('/api/interview/all')
    return response.data
}
