import { createSlice } from '@reduxjs/toolkit'
import firestoreService from '../services/firestoreService'

const initialConversations = []

const initialState = {
  conversations: initialConversations,
  filtered: initialConversations,
  searchText: '',
  status: 'idle',
  error: null,
}

const slice = createSlice({
  name: 'messaging',
  initialState,
  reducers: {
    setConversations(state, action) {
      state.conversations = action.payload || []
      state.filtered = applyFilter(state.conversations, state.searchText)
      state.status = 'succeeded'
      state.error = null
    },
    setSearchText(state, action) {
      state.searchText = action.payload || ''
      state.filtered = applyFilter(state.conversations, state.searchText)
    },
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setError(state, action) {
      state.status = 'failed'
      state.error = action.payload || 'Failed to load matches'
    },
    clearMessaging(state) {
      state.searchText = ''
      state.filtered = state.conversations
      state.status = 'idle'
      state.error = null
    },
  },
})

function applyFilter(list, q) {
  const query = (q || '').toLowerCase().trim()
  if (!query) return list
  return list.filter(
    (c) =>
      c.name?.toLowerCase().includes(query) ||
      c.lastMessage?.toLowerCase().includes(query)
  )
}

export const { setConversations, setSearchText, setLoading, setError, clearMessaging } =
  slice.actions
export default slice.reducer

export const loadMatches = () => async (dispatch) => {
  try {
    dispatch(setLoading())
    const res = await firestoreService.getUserMatches()
    if (!res?.success) {
      dispatch(setError(res?.error || 'Failed to load matches'))
      return res
    }
    // Map backend matches to conversation shape
    const mapped = (res.matches || []).map((m) => ({
      id: m.id || m.matchId,
      name: m.otherUserName || m.name || 'Unknown',
      lastMessage: m.lastMessage || '',
      timestamp: m.updatedAt || m.timestamp || '',
      unreadCount: m.unreadCount || 0,
      avatar: m.otherUserAvatar || m.avatar || 'https://via.placeholder.com/50x50/CCCCCC/FFFFFF?text=U',
      online: Boolean(m.online),
    }))
    dispatch(setConversations(mapped))
    return res
  } catch (e) {
    dispatch(setError(String(e)))
    return { success: false, error: String(e) }
  }
}