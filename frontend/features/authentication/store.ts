import { combineReducers, createStore } from "redux";
import { persistStore, persistReducer } from "redux-persist";
import * as SecureStore from "expo-secure-store";
import authReducer from "./authSlice";
import colorReducer from "./colorSlice";
import sessionReducer from "./sessionSlice";
import { configureStore } from "@reduxjs/toolkit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import colorSlice from "./colorSlice";

function defaultReplacer(key: string, replaceCharacter: string) {
  return key.replace(/[^a-z0-9.\-_]/gi, replaceCharacter);
}

function createSecureStore(options = {}) {
  const replaceCharacter = "_";
  const replacer = defaultReplacer;

  return {
    getItem: (key: string) =>
      SecureStore.getItemAsync(replacer(key, replaceCharacter), options),
    setItem: (key: string, value: string) =>
      SecureStore.setItemAsync(replacer(key, replaceCharacter), value, options),
    removeItem: (key: string) =>
      SecureStore.deleteItemAsync(replacer(key, replaceCharacter), options),
  };
}

const secureStorage = createSecureStore();

const persistConfig = {
  key: "auth",
  storage: AsyncStorage,
};

const persistColorConfig = {
  key: "colors",
  storage: AsyncStorage,
};

const persistSessionConfig = {
  key: "session",
  storage: AsyncStorage,
};

const rootReducer = combineReducers({
  auth: persistReducer(persistConfig, authReducer),
  colors: persistReducer(persistColorConfig, colorReducer),
  sessions: persistReducer(persistSessionConfig, sessionReducer),
});

export const store = createStore(rootReducer);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
