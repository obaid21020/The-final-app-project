import { createSlice } from '@reduxjs/toolkit'
import firestoreService from '../services/firestoreService'

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  currentIndex: 0,
}

const slice = createSlice({
  name: 'explore',
  initialState,
  reducers: {
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setItems(state, action) {
      state.items = action.payload || []
      state.status = 'succeeded'
      state.error = null
      state.currentIndex = 0
    },
    setError(state, action) {
      state.status = 'failed'
      state.error = action.payload || 'Failed to load explore data'
    },
    nextItem(state) {
      if (state.currentIndex < state.items.length - 1) {
        state.currentIndex += 1
      } else {
        // keep at end
      }
    },
    resetIndex(state) {
      state.currentIndex = 0
    },
  },
})

export const { setLoading, setItems, setError, nextItem, resetIndex } = slice.actions
export default slice.reducer

export const loadExploreData = (userType) => async (dispatch) => {
  try {
    dispatch(setLoading())
    let res
    if (userType === 'job_seeker') {
      res = await firestoreService.getJobsForJobSeeker()
      if (!res?.success) throw new Error(res?.error || 'Failed to load jobs')
      dispatch(setItems(res.jobs || []))
    } else {
      res = await firestoreService.getJobSeekers()
      if (!res?.success) throw new Error(res?.error || 'Failed to load candidates')
      dispatch(setItems(res.users || []))
    }
    return { success: true }
  } catch (e) {
    dispatch(setError(String(e.message || e)))
    return { success: false, error: String(e) }
  }
}

export const swipeRight = (userType, item) => async (dispatch) => {
  try {
    if (userType === 'job_seeker') {
      const applyRes = await firestoreService.applyToJob(item.id)
      // create notification to poster if possible
      const targetUserId = item.postedBy?.userId || item.userId
      let notifyRes = null
      if (targetUserId) {
        notifyRes = await firestoreService.createSwipeNotification(targetUserId, item.id, 'apply')
      }
      dispatch(nextItem())
      return {
        success: true,
        isMatch: Boolean(notifyRes?.isMatch),
        chatId: notifyRes?.chatId,
      }
    } else {
      // recruiter/company shows interest
      const interestRes = await firestoreService.showInterestInCandidate(item.userId || item.id)
      const targetUserId = item.userId || item.id
      if (targetUserId) {
        await firestoreService.createSwipeNotification(targetUserId, interestRes?.interestId || item.id, 'interest')
      }
      dispatch(nextItem())
      return { success: true, isMatch: false }
    }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

export const swipeLeft = (userType, item) => async (dispatch) => {
  try {
    if (userType === 'job_seeker') {
      await firestoreService.ignoreJob(item.id)
    }
  } finally {
    dispatch(nextItem())
  }
}