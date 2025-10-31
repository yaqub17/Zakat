import React, { useState } from "react";
import { Alert, Pressable, Text, TextInput, View, Image } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { authClient } from "@/lib/authClient";
import { useSession } from "@/lib/useSession";

export default function LoginWithEmailPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session } = useSession();
  const insets = useSafeAreaInsets();

  const handleSignIn = async () => {
    if (!email || !password) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    console.log("🔐 [Login] Starting sign in process...");
    console.log("🔐 [Login] Email:", email);
    console.log("🔐 [Login] Backend URL:", process.env.EXPO_PUBLIC_VIBECODE_BACKEND_URL);

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      console.log("🔐 [Login] Sign in result:", result);

      if (result.error) {
        console.log("❌ [Login] Sign in error:", result.error);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

        // Handle specific error messages
        let errorMessage = "Please check your credentials";
        let errorTitle = "Sign In Failed";

        if (result.error.code === "INVALID_EMAIL_OR_PASSWORD") {
          errorTitle = "Account Not Found";
          errorMessage = "No account exists with these credentials. Would you like to create an account?";

          // Show a helpful prompt to sign up
          Alert.alert(
            errorTitle,
            errorMessage,
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Sign Up",
                onPress: () => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIsSignUp(true);
                }
              }
            ]
          );
          return;
        } else if (result.error.message) {
          errorMessage = result.error.message;
        } else if (result.error.status === 502) {
          errorMessage = "Unable to connect to server. Please check your internet connection.";
        }

        Alert.alert(errorTitle, errorMessage);
      } else if (result.data) {
        console.log("✅ [Login] Sign in successful!", result.data);
        // Success - the auth guard will automatically redirect to the app
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setEmail("");
        setPassword("");
      } else {
        console.warn("⚠️ [Login] Unexpected response format:", result);
      }
    } catch (error) {
      console.error("❌ [Login] Unexpected error during sign in:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !name) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const result = await authClient.signUp.email({
        email,
        password,
        name,
      });

      if (result.error) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Sign Up Failed", result.error.message || "Please try again");
      } else {
        // Success - the auth guard will automatically redirect to the app
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setEmail("");
        setPassword("");
        setName("");
        setIsSignUp(false);
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Login screen should not show sign out - that's handled in settings
  // This component is only for login/signup

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 py-8">
          {/* Logo and Header */}
          <View className="items-center mb-8">
            {/* App Title */}
            <Text
              className="text-emerald-700 mb-3"
              style={{
                fontSize: 48,
                fontWeight: "900",
                letterSpacing: -1.5,
                textShadowColor: "rgba(5, 150, 105, 0.1)",
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 4,
              }}
            >
              Zakatify
            </Text>

            {/* Tagline */}
            <Text
              className="text-emerald-600 mb-6"
              style={{
                fontSize: 13,
                fontWeight: "600",
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              Making Zakat Easy for All
            </Text>

            {/* Logo */}
            <Image
              source={require("../../assets/image-1761845915.png")}
              style={{ width: 100, height: 100, marginBottom: 16 }}
              resizeMode="contain"
            />

            {/* Dynamic Welcome Message */}
            <Text className="text-3xl font-bold text-emerald-800 mb-2">
              {isSignUp ? "Join Zakatify" : "Welcome Back"}
            </Text>
            <Text className="text-stone-600 text-center text-sm">
              {isSignUp ? "Create your account to start tracking" : "Sign in to continue your charitable journey"}
            </Text>
          </View>

          {/* Form Card */}
          <View className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm">
            {isSignUp && (
              <View className="mb-4">
                <Text className="text-sm font-semibold mb-2 text-stone-700">Name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor="#A8A29E"
                  cursorColor="#059669"
                  selectionColor="#059669"
                  className="border border-stone-300 rounded-xl p-4 bg-stone-50 text-stone-800"
                  style={{ fontSize: 16 }}
                  autoCapitalize="words"
                  editable={!isLoading}
                />
              </View>
            )}

            <View className="mb-4">
              <Text className="text-sm font-semibold mb-2 text-stone-700">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
                selectionColor="#059669"
                keyboardType="email-address"
                autoCapitalize="none"
                className="border border-stone-300 rounded-xl p-4 bg-stone-50 text-stone-800"
                style={{ fontSize: 16 }}
                editable={!isLoading}
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-semibold mb-2 text-stone-700">Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#A8A29E"
                cursorColor="#059669"
                selectionColor="#059669"
                secureTextEntry
                className="border border-stone-300 rounded-xl p-4 bg-stone-50 text-stone-800"
                style={{ fontSize: 16 }}
                editable={!isLoading}
              />
            </View>

            <Pressable
              onPress={isSignUp ? handleSignUp : handleSignIn}
              disabled={isLoading}
              className={`rounded-xl items-center justify-center ${
                isLoading ? "bg-emerald-400" : "bg-emerald-600"
              }`}
              style={{
                paddingVertical: 16,
                shadowColor: "#059669",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              <Text className="text-white font-bold text-base">
                {isLoading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
              </Text>
            </Pressable>
          </View>

          {/* Switch Mode */}
          <View className="mt-6 items-center">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsSignUp(!isSignUp);
              }}
              disabled={isLoading}
              className="active:opacity-70"
            >
              <Text className="text-emerald-700 font-medium text-sm">
                {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
              </Text>
            </Pressable>
          </View>

          {/* Info Card */}
          <View className="mt-6 bg-emerald-50 rounded-xl p-4 border border-emerald-200">
            <Text className="text-emerald-800 text-xs text-center leading-5">
              Track your Zakat and Sadaqah with ease.{"\n"}
              Built with ❤️ for the Muslim community.
            </Text>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}
