import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getResume } from "../apis/resume.api";

export const loadResume = createAsyncThunk("resume/load", (_, { signal }) => getResume(signal));

const resumeSlice = createSlice({
    name:"resume",
    initialState:{
        resume:null,
        status:"idle",
        requestId:null,
    },
    reducers:{
        setResume(state,action){
            state.resume = action.payload
            state.status = action.payload ? "ready" : "idle"
            state.requestId = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadResume.pending, (state, action) => {
                state.status = "loading"
                state.requestId = action.meta.requestId
            })
            .addCase(loadResume.fulfilled, (state, action) => {
                if (state.requestId !== action.meta.requestId) return
                state.resume = action.payload
                state.status = "ready"
                state.requestId = null
            })
            .addCase(loadResume.rejected, (state, action) => {
                if (state.requestId !== action.meta.requestId) return
                state.status = action.meta.aborted ? "idle" : "error"
                state.requestId = null
            })
    }
})


export const {setResume} = resumeSlice.actions

export default resumeSlice.reducer
