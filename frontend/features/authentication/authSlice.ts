import { createSlice } from '@reduxjs/toolkit';
import { RootState } from './store';

interface authState {
  token: string;
  user_id: string;
  email: string;
}

const initialState: authState = {
    token: "",
    user_id: "",
    email: "",
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
        state.token = action.payload.token;
        state.user_id = action.payload.username;
        state.email = action.payload.email;
    },
    logout: state => {
        state.token = "";
        state.user_id = "";
        state.email = "";
    },
  },
});

export const { login, logout } = authSlice.actions;

export const selectAuth = (state: RootState) => state.auth;

export default authSlice.reducer;