import { createSlice } from '@reduxjs/toolkit'
import firestoreService from '../services/firestoreService'
import { setProfile } from './authSlice'

const initialState = {
  updating: false,
}

const slice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setUpdating(state, action) {
      state.updating = action.payload
    },
    setProfileState(state, action) {
      Object.assign(state, action.payload || {})
    },
  },
})

export const { setUpdating, setProfileState } = slice.actions
export default slice.reducer

export const updateUserProfileThunk = (updateData) => async (dispatch, getState) => {
  try {
    dispatch(setUpdating(true))
    const res = await firestoreService.updateUserProfile(updateData)
    if (!res?.success) {
      dispatch(setUpdating(false))
      return res
    }
    // Keep auth.profile in sync (used across the app)
    if (res.user) {
      dispatch(setProfile(res.user))
    }
    dispatch(setUpdating(false))
    return res
  } catch (e) {
    dispatch(setUpdating(false))
    return { success: false, error: String(e) }
  }
}