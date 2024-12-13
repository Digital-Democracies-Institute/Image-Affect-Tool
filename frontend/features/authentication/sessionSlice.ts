import { createSlice } from '@reduxjs/toolkit';
import { RootState } from './store';

interface sessionState {
    session: Array<object>;
    sessionImages: Array<object>;
    selectedImages: Array<object>;
    imageAffects: Array<object>;
}

const initialState: sessionState = {
    session: [],
    sessionImages: [],
    selectedImages: [],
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
    setSelectedImages: (state, action) => {
      state.selectedImages = action.payload.selectedImages;
    },
    setAffect: (state, action) => {
      const { index, affects } = action.payload;
      if (state.selectedImages.length <= index) {
        return;
      }
      state.selectedImages[index].affects = affects;
    }
  },
});

export const { setSession, setSessionImages, setSelectedImages, setAffect } = sessionSlice.actions;

export const selectSession = (state: RootState) => state.sessions;

export default sessionSlice.reducer;