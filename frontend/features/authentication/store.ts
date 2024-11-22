import { combineReducers, createStore } from 'redux';
import { persistStore, persistReducer } from 'redux-persist'
import * as SecureStore from "expo-secure-store";
import authReducer from './authSlice';
import colorReducer from './colorSlice';
import { configureStore } from '@reduxjs/toolkit';
import colorSlice from './colorSlice';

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
      SecureStore.deleteItemAsync(replacer(key, replaceCharacter), options)
  };
}

const secureStorage = createSecureStore();

const persistConfig = {
  key: 'auth',
  storage: secureStorage,
}

const persistColorConfig = {
  key: 'colors',
  storage: secureStorage,
}

const rootReducer =  combineReducers({
  auth: persistReducer(persistConfig, authReducer ),
  colors: persistReducer(persistColorConfig, colorReducer)
});

export const store = createStore(rootReducer);

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
