import { createSlice } from '@reduxjs/toolkit';
import { RootState } from './store';

interface colorState {
    colors: Array<string>;
    colorDistances: Array<number>;
}

const initialState: colorState = {
    colors: ["#CCF86F", "#2AEE6D", "#64FFFF", "#4454E6", "#B152DE", "#F778EA", "#FE1C1C", "#FFF994"],
    colorDistances: [1, 1, 1, 1, 1, 1, 1, 1]
};

export const colorSlice = createSlice({
  name: 'colors',
  initialState,
  reducers: {
    setColor: (state, action) => {
      const { index, color } = action.payload;
      state.colors[index] = color;
    },
    setColorDistance: (state, action) => {
      const { index, colorDistance } = action.payload;
      state.colorDistances[index] = colorDistance;
    }
  },
});

export const { setColor, setColorDistance } = colorSlice.actions;

export const selectColors = (state: RootState) => state.colors;

export default colorSlice.reducer;