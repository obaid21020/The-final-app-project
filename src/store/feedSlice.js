import { createSlice } from '@reduxjs/toolkit'
import firestoreService from '../services/firestoreService'

const initialState = {
  jobs: [],
  candidates: [],
  status: 'idle',
  error: null,
}

const slice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setJobs(state, action) {
      state.jobs = action.payload || []
      state.status = 'succeeded'
    },
    setCandidates(state, action) {
      state.candidates = action.payload || []
      state.status = 'succeeded'
    },
    setFeedError(state, action) {
      state.error = action.payload
      state.status = 'failed'
    },
    clearFeed(state) {
      state.jobs = []
      state.candidates = []
      state.status = 'idle'
      state.error = null
    },
  },
})

export const { setLoading, setJobs, setCandidates, setFeedError, clearFeed } = slice.actions
export default slice.reducer

export const loadJobs = (limit = 20) => async (dispatch) => {
  dispatch(setLoading())
  const res = await firestoreService.getJobPosts(limit)
  if (!res.success) {
    dispatch(setFeedError(res.error || 'Failed to load jobs'))
    return res
  }
  dispatch(setJobs(res.jobs))
  return res
}

export const loadCandidates = (limit = 20) => async (dispatch) => {
  dispatch(setLoading())
  const res = await firestoreService.getJobSeekers(limit)
  if (!res.success) {
    dispatch(setFeedError(res.error || 'Failed to load candidates'))
    return res
  }
  dispatch(setCandidates(res.users))
  return res
}