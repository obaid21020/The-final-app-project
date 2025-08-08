import { createSlice } from '@reduxjs/toolkit'
import firestoreService from '../services/firestoreService'
import { showAlert } from './uiSlice'

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  refreshing: false,
}

const slice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setRefreshing(state, action) {
      state.refreshing = action.payload
    },
    setItems(state, action) {
      state.items = action.payload || []
      state.status = 'succeeded'
      state.error = null
      state.refreshing = false
    },
    setError(state, action) {
      state.status = 'failed'
      state.error = action.payload || 'Failed to load notifications'
      state.refreshing = false
    },
    markReadLocally(state, action) {
      const id = action.payload
      state.items = state.items.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    },
  },
})

export const { setLoading, setRefreshing, setItems, setError, markReadLocally } = slice.actions
export default slice.reducer

export const loadNotifications = () => async (dispatch) => {
  try {
    dispatch(setLoading())
    const res = await firestoreService.getUserNotifications()
    if (!res?.success) {
      dispatch(setError(res?.error || 'Failed to load notifications'))
      return res
    }
    dispatch(setItems(res.notifications || []))
    return res
  } catch (e) {
    dispatch(setError('Failed to load notifications'))
    return { success: false, error: String(e) }
  }
}

export const refreshNotifications = () => async (dispatch) => {
  dispatch(setRefreshing(true))
  await dispatch(loadNotifications())
}

export const markNotificationAsRead = (id) => async (dispatch) => {
  try {
    await firestoreService.markNotificationAsRead(id)
    dispatch(markReadLocally(id))
  } catch {
    dispatch(
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to mark notification as read.',
      })
    )
  }
}