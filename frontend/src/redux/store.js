import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import ui from './uiSlice';

export default configureStore({ reducer: { auth, ui } });
