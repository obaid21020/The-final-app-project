import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice.js'
import uiReducer from './uiSlice.js'
import feedReducer from './feedSlice.js'
import searchReducer from './searchSlice.js'
import messagingReducer from './messagingSlice.js'
import profileReducer from './profileSlice.js'
import notificationsReducer from './notificationsSlice.js'
import exploreReducer from './exploreSlice.js'
import jobsReducer from './jobsSlice.js'

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    feed: feedReducer,
    search: searchReducer,
    messaging: messagingReducer,
    profile: profileReducer,
    notifications: notificationsReducer,
    explore: exploreReducer,
    jobs: jobsReducer,
  },
  middleware: (getDefault) =>
    getDefault({
      serializableCheck: false,
    }),
})

export const selectUI = (state) => state.ui
export const selectAuth = (state) => state.auth
export const selectFeed = (state) => state.feed
export const selectSearch = (state) => state.search
export const selectMessaging = (state) => state.messaging
export const selectProfile = (state) => state.profile
export const selectNotifications = (state) => state.notifications
export const selectExplore = (state) => state.explore
export const selectJobs = (state) => state.jobs