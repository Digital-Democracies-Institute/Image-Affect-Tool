import { createSlice } from '@reduxjs/toolkit';
import { RootState } from './store';

interface sessionState {
    session: Array<object>;
    sessionImages: Array<object>;
    imageAffects: Array<object>;
}

const initialState: sessionState = {
    session: [],
    sessionImages: [],
    imageAffects: [{}, {}, {}, {}, {}, {}, {}, {}]
};

export const sessionSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    setSession: (state, action) => {
      state.session = action.payload.session;
    },
    setSessionImages: (state, action) => {
      state.sessionImages = action.payload.sessionImages;
    },
    setAffect: (state, action) => {
      const { index, affects } = action.payload;
      state.sessionImages[index].affects = affects;
    }
  },
});

export const { setSession, setSessionImages, setAffect } = sessionSlice.actions;

export const selectSession = (state: RootState) => state.sessions;

export default sessionSlice.reducer;