import { createSlice } from "@reduxjs/toolkit";
import { RootState } from "./store";

interface colorState {
  colors: Array<string>;
  colorDistances: Array<number>;
}

const initialState: colorState = {
  colors: [
    "rgba(204, 248, 111, 1)",
    "rgba(42, 238, 109, 1)",
    "rgba(100, 255, 255, 1)",
    "rgba(68, 84, 230, 1)",
    "rgba(177, 82, 222, 1)",
    "rgba(247, 120, 234, 1)",
    "rgba(254, 28, 28, 1)",
    "rgba(255, 249, 148, 1)",
  ],
  colorDistances: [1, 1, 1, 1, 1, 1, 1, 1],
};

export const colorSlice = createSlice({
  name: "colors",
  initialState,
  reducers: {
    setColor: (state, action) => {
      const { index, color } = action.payload;
      state.colors[index] = color;
    },
    setColorDistance: (state, action) => {
      const { index, colorDistance } = action.payload;
      state.colorDistances[index] = colorDistance;
    },
  },
});

export const { setColor, setColorDistance } = colorSlice.actions;

export const selectColors = (state: RootState) => state.colors;

export default colorSlice.reducer;
