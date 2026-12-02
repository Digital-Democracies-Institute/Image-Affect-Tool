import { createSlice } from "@reduxjs/toolkit";
import { RootState } from "./store";
import { login, logout } from "./authSlice";

export type Affect = {
  id: number;
  emotion: string;
  percentage: number;
  x: number;
  y: number;
  path_data: string | null;
};

type AffectsCache = Record<
  string,
  {
    x: number;
    y: number;
    percentage: number;
  }
>;

type ImageAffect = {
  id: number;
  image_url: string;
  affects_cache: AffectsCache | null;
  affects: Affect[];
  created_at: string;
  modified_at: string;
};

type Session = {
  task_id: string;
  username: string;
  status: "COMPLETED" | "IN_PROGRESS";
  created_at: string;
  completed_at: string | null;
  preview_images: string[];
};

type SessionState = {
  session: Session[];
  sessionImages: ImageAffect[];
};

const initialState: SessionState = {
  session: [],
  sessionImages: [],
};

export const sessionSlice = createSlice({
  name: "sessions",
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
    },
  },
  // The cached sessions (signed image links, affects) belong to whoever was signed in. Forget them
  // whenever anyone signs in or out, so a shared browser never shows the previous person's images.
  // (Reset here rather than outside the slice, so redux-persist also clears the stored copy.)
  extraReducers: (builder) => {
    builder.addCase(login, () => initialState).addCase(logout, () => initialState);
  },
});

export const { setSession, setSessionImages, setAffect } = sessionSlice.actions;

export const selectSession = (state: RootState) => state.sessions;

export default sessionSlice.reducer;
