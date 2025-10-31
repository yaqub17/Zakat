import React, { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { authClient } from "@/lib/authClient";
import { useSession } from "@/lib/useSession";

export default function LoginWithEmailPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session } = useSession();

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        Alert.alert("Sign In Failed", result.error.message || "Please check your credentials");
      } else {
        // Success - the auth guard will automatically redirect to the app
        setEmail("");
        setPassword("");
      }
    } catch (error) {
      Alert.alert("Error", "An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !name) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authClient.signUp.email({
        email,
        password,
        name,
      });

      if (result.error) {
        Alert.alert("Sign Up Failed", result.error.message || "Please try again");
      } else {
        // Success - the auth guard will automatically redirect to the app
        setEmail("");
        setPassword("");
        setName("");
        setIsSignUp(false);
      }
    } catch (error) {
      Alert.alert("Error", "An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Login screen should not show sign out - that's handled in settings
  // This component is only for login/signup

  return (
    <KeyboardAwareScrollView>
      <View className="w-full p-6 gap-4">
        <Text className="text-2xl font-bold text-center mb-2">
          {isSignUp ? "Create Account" : "Sign In"}
        </Text>

        {isSignUp && (
          <View>
            <Text className="text-sm font-medium mb-2 text-gray-700">Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor="#9CA3AF"
              className="border border-gray-300 rounded-lg p-4 bg-white"
              autoCapitalize="words"
              editable={!isLoading}
            />
          </View>
        )}

        <View>
          <Text className="text-sm font-medium mb-2 text-gray-700">Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#9CA3AF"
            keyboardType="email-address"
            autoCapitalize="none"
            className="border border-gray-300 rounded-lg p-4 bg-white"
            editable={!isLoading}
          />
        </View>

        <View>
          <Text className="text-sm font-medium mb-2 text-gray-700">Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            className="border border-gray-300 rounded-lg p-4 bg-white"
            editable={!isLoading}
          />
        </View>

        <Pressable
          onPress={isSignUp ? handleSignUp : handleSignIn}
          disabled={isLoading}
          className={`p-4 rounded-lg items-center ${isLoading ? "bg-blue-300" : "bg-blue-500"}`}
        >
          <Text className="text-white font-semibold text-base">
            {isLoading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setIsSignUp(!isSignUp)}
          disabled={isLoading}
          className="items-center"
        >
          <Text className="text-blue-500 text-sm">
            {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
  );
}
