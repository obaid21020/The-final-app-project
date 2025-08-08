import { createSlice } from '@reduxjs/toolkit';
import firestoreService from '../services/firestoreService';
import { showAlert } from './uiSlice';

const initialState = {
  posting: false,
  error: null,
  lastPostedJobId: null,
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setPosting(state, action) {
      state.posting = action.payload;
      if (action.payload) state.error = null;
    },
    setPostSuccess(state, action) {
      state.posting = false;
      state.error = null;
      state.lastPostedJobId = action.payload || null;
    },
    setPostError(state, action) {
      state.posting = false;
      state.error = action.payload || 'Failed to post job';
    },
  },
});

export const { setPosting, setPostSuccess, setPostError } = jobsSlice.actions;
export default jobsSlice.reducer;

// Thunk to post a job
export const postJob = (jobData) => async (dispatch) => {
  try {
    dispatch(setPosting(true));
    const res = await firestoreService.createJobPost(jobData);
    if (!res?.success) {
      dispatch(setPostError(res?.error || 'Failed to post job'));
      dispatch(showAlert({ type: 'error', title: 'Error', message: res?.error || 'Failed to post job' }));
      return res;
    }
    const id = res.jobId || res.id || null;
    dispatch(setPostSuccess(id));
    dispatch(showAlert({ type: 'success', title: 'Success!', message: 'Your job has been posted.' }));
    return res;
  } catch (e) {
    dispatch(setPostError(String(e)));
    dispatch(showAlert({ type: 'error', title: 'Error', message: 'Unexpected error while posting job.' }));
    return { success: false, error: String(e) };
  }
};