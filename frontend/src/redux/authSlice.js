import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api';
import { errMsg } from '../utils';

const save = (token) => localStorage.setItem('tn_token', token);

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try { const { data } = await api.post('/login', body); save(data.token); return data; }
  catch (e) { return rejectWithValue(errMsg(e)); }
});
export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try { const { data } = await api.post('/register', body); save(data.token); return data; }
  catch (e) { return rejectWithValue(errMsg(e)); }
});
export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try { const { data } = await api.get('/me'); return data.user; }
  catch (e) { return rejectWithValue(errMsg(e)); }
});
export const logout = createAsyncThunk('auth/logout', async () => {
  try { await api.post('/logout'); } catch (e) { /* token may already be invalid */ }
  localStorage.removeItem('tn_token');
});

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, token: localStorage.getItem('tn_token'), loading: false, ready: !localStorage.getItem('tn_token'), error: null },
  reducers: {
    setUser: (s, a) => { s.user = a.payload; },
    clearError: (s) => { s.error = null; },
  },
  extraReducers: (b) => {
    const pending = (s) => { s.loading = true; s.error = null; };
    const authed = (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token; s.ready = true; };
    const failed = (s, a) => { s.loading = false; s.error = a.payload; };
    b.addCase(login.pending, pending).addCase(login.fulfilled, authed).addCase(login.rejected, failed)
      .addCase(register.pending, pending).addCase(register.fulfilled, authed).addCase(register.rejected, failed)
      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload; s.ready = true; })
      .addCase(fetchMe.rejected, (s) => { s.user = null; s.token = null; s.ready = true; localStorage.removeItem('tn_token'); })
      .addCase(logout.fulfilled, (s) => { s.user = null; s.token = null; });
  },
});
export const { setUser, clearError } = slice.actions;
export default slice.reducer;
