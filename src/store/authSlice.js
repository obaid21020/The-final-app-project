import { createSlice } from '@reduxjs/toolkit'
import authService from '../services/authService'
import firestoreService from '../services/firestoreService'
import { setScreen, showAlert } from './uiSlice'
import { setProfileState } from './profileSlice'

let authUnsubscribe = null

const initialState = {
  user: null,
  profile: null,
  authStatus: 'idle', // 'idle' | 'loading' | 'authenticated' | 'unauthenticated'
  checkingAuth: false,
  error: null,
}

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action) {
      state.user = action.payload
      state.authStatus = action.payload ? 'authenticated' : 'unauthenticated'
    },
    setProfile(state, action) {
      state.profile = action.payload
    },
    setCheckingAuth(state, action) {
      state.checkingAuth = action.payload
    },
    setAuthStatus(state, action) {
      state.authStatus = action.payload
    },
    setAuthError(state, action) {
      state.error = action.payload
    },
    clearAuth(state) {
      state.user = null
      state.profile = null
      state.authStatus = 'unauthenticated'
      state.error = null
    },
  },
})

export const {
  setUser,
  setProfile,
  setCheckingAuth,
  setAuthStatus,
  setAuthError,
  clearAuth,
} = slice.actions
export default slice.reducer

export const startAuthListener = () => (dispatch) => {
  if (authUnsubscribe) return
  dispatch(setCheckingAuth(true))
  authUnsubscribe = authService.onAuthStateChanged(async (user) => {
    try {
      if (user) {
        dispatch(setUser(user))
        const profileResult = await firestoreService.checkUserProfileExists(user.uid)
        if (profileResult.success && profileResult.exists) {
          dispatch(setProfile(profileResult.user))
          dispatch(setProfileState({ updating: false })) // keep profile slice in sync if needed
          dispatch(setScreen('home'))
        } else {
          dispatch(setScreen('userType'))
        }
      } else {
        dispatch(clearAuth())
        dispatch(setScreen('welcome'))
      }
    } catch {
      dispatch(setScreen('userType'))
    } finally {
      dispatch(setCheckingAuth(false))
    }
  })
}

export const stopAuthListener = () => () => {
  if (authUnsubscribe) {
    authUnsubscribe()
    authUnsubscribe = null
  }
}

export const signInWithEmail = ({ email, password }) => async (dispatch) => {
  dispatch(setAuthStatus('loading'))
  const res = await authService.signInWithEmail(email, password)
  if (!res.success) {
    dispatch(setAuthStatus('unauthenticated'))
    dispatch(setAuthError(res.error || 'Failed to sign in'))
    dispatch(showAlert({ type: 'error', title: 'Authentication Failed', message: res.error }))
    return res
  }
  dispatch(setUser(res.user))
  try {
    const profileResult = await firestoreService.checkUserProfileExists(res.user.uid)
    if (profileResult.success && profileResult.exists) {
      dispatch(setProfile(profileResult.user))
      dispatch(setScreen('home'))
      dispatch(showAlert({ type: 'success', title: 'Welcome back!', message: 'Signed in successfully.' }))
    } else {
      dispatch(setScreen('userType'))
    }
  } catch {
    dispatch(setScreen('userType'))
  }
  dispatch(setAuthStatus('authenticated'))
  return { success: true, user: res.user }
}

export const signUpWithEmail = ({ email, password }) => async (dispatch) => {
  dispatch(setAuthStatus('loading'))
  const res = await authService.signUpWithEmail(email, password)
  if (!res.success) {
    dispatch(setAuthStatus('unauthenticated'))
    dispatch(setAuthError(res.error || 'Failed to sign up'))
    dispatch(showAlert({ type: 'error', title: 'Sign Up Failed', message: res.error }))
    return res
  }
  dispatch(setUser(res.user))
  dispatch(setScreen('userType'))
  dispatch(setAuthStatus('authenticated'))
  dispatch(showAlert({ type: 'success', title: 'Account created!', message: 'Please select your role to continue.' }))
  return { success: true, user: res.user }
}

export const resetPassword = (email) => async (dispatch) => {
  const res = await authService.resetPassword(email)
  dispatch(
    showAlert({
      type: res.success ? 'success' : 'error',
      title: res.success ? 'Email Sent!' : 'Reset Failed',
      message: res.success ? res.message : res.error,
    })
  )
  return res
}

export const createUserProfile = (userType) => async (dispatch) => {
  dispatch(setAuthStatus('loading'))
  const res = await firestoreService.createUserProfile({ userType })
  if (!res.success) {
    dispatch(setAuthError(res.error || 'Failed to create profile'))
    dispatch(showAlert({ type: 'error', title: 'Profile Creation Failed', message: res.error }))
    dispatch(setAuthStatus('authenticated'))
    return res
  }
  dispatch(setProfile(res.user))
  dispatch(setProfileState({ updating: false }))
  dispatch(showAlert({ type: 'success', title: 'Welcome!', message: `Your ${userType} profile has been created.` }))
  dispatch(setScreen('home'))
  dispatch(setAuthStatus('authenticated'))
  return res
}

export const signOutUser = () => async (dispatch) => {
  const res = await authService.signOut()
  if (res.success) {
    dispatch(clearAuth())
    dispatch(setScreen('welcome'))
    dispatch(showAlert({ type: 'success', title: 'Signed Out', message: 'You have been signed out successfully.' }))
  } else {
    dispatch(
      showAlert({
        type: 'error',
        title: 'Sign Out Failed',
        message: res.error || 'Failed to sign out. Please try again.',
      })
    )
  }
  return res
}