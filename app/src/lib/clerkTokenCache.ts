import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import type { TokenCache } from "@clerk/expo";

// expo-secure-store has no web implementation, and Clerk-Expo doesn't persist
// sessions at all without an explicit tokenCache — without this, every cold
// start on native forces a re-login. Web falls back to localStorage, which is
// an acceptable non-native default (no secure enclave to use anyway).
const secureStoreCache: TokenCache = {
  getToken: (key) => SecureStore.getItemAsync(key),
  saveToken: (key, token) => SecureStore.setItemAsync(key, token),
  clearToken: (key) => SecureStore.deleteItemAsync(key),
};

const webStorageCache: TokenCache = {
  getToken: async (key) => {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  saveToken: async (key, token) => {
    try {
      globalThis.localStorage?.setItem(key, token);
    } catch {
      // ignore — no persistence available
    }
  },
  clearToken: async (key) => {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // ignore
    }
  },
};

export const clerkTokenCache: TokenCache = Platform.OS === "web" ? webStorageCache : secureStoreCache;
