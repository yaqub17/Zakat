import { expoClient } from "@better-auth/expo/client";
import { emailOTPClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

const BACKEND_URL = process.env.EXPO_PUBLIC_VIBECODE_BACKEND_URL;

if (!BACKEND_URL) {
  console.error("❌ [AuthClient] EXPO_PUBLIC_VIBECODE_BACKEND_URL is not defined!");
  throw new Error("Backend URL is not configured. Please check your environment variables.");
}

console.log("🔐 [AuthClient] Initializing with backend URL:", BACKEND_URL);

export const authClient = createAuthClient({
  baseURL: BACKEND_URL,
  plugins: [
    emailOTPClient(),
    expoClient({
      scheme: "vibecode",
      storagePrefix: process.env.EXPO_PUBLIC_VIBECODE_PROJECT_ID as string,
      storage: SecureStore,
    }),
  ],
  fetchOptions: {
    onError(context) {
      console.error("❌ [AuthClient] Request error:", context.error);
    },
    onRequest(context) {
      console.log("🔄 [AuthClient] Making request...");
    },
    onSuccess(context) {
      console.log("✅ [AuthClient] Request successful");
    },
  },
});
