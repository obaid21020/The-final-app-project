import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  // Mirrors your App.jsx state machine
  currentScreen: 'welcome', // 'welcome' | 'signin' | 'signup' | 'emailSignIn' | 'emailSignUp' | 'userType' | 'home'
  alert: {
    visible: false,
    type: 'info', // 'error' | 'success' | 'warning' | 'info'
    title: '',
    message: '',
  },
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setScreen(state, action) {
      state.currentScreen = action.payload
    },
    showAlert(state, action) {
      const { type = 'info', title = '', message = '' } = action.payload || {}
      state.alert = { visible: true, type, title, message }
    },
    hideAlert(state) {
      state.alert = {
        visible: false,
        type: '',
        title: '',
        message: '',    
      }
    },
  },
})

export const { setScreen, showAlert, hideAlert } = uiSlice.actions
export default uiSlice.reducer