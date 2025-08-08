import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  searchText: '',
  activeCategory: 'People', // 'People' | 'Jobs' | 'Companies' | 'Skills'
  results: [],
  isSearching: false,
}

const slice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setSearchText(state, action) {
      state.searchText = action.payload
      state.isSearching = !!action.payload?.trim()
    },
    setActiveCategory(state, action) {
      state.activeCategory = action.payload
      // Optionally clear results when category changes
      state.results = []
    },
    setResults(state, action) {
      state.results = action.payload || []
    },
    clearSearch(state) {
      state.searchText = ''
      state.results = []
      state.isSearching = false
    },
  },
})

export const { setSearchText, setActiveCategory, setResults, clearSearch } = slice.actions
export default slice.reducer