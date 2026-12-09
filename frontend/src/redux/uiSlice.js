import { createSlice } from '@reduxjs/toolkit';

// Shared app state: a global toast message used by every page.
const uiSlice = createSlice({
  name: 'ui',
  initialState: { toast: null },
  reducers: {
    showToast: (s, a) => { s.toast = { kind: a.payload.kind || 'success', text: a.payload.text, id: Date.now() }; },
    clearToast: (s) => { s.toast = null; },
  },
});
export const { showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
