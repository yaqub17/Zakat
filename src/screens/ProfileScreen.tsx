import React from "react";
import { Text, View, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LogOut, Settings } from "lucide-react-native";

import type { BottomTabScreenProps } from "@/navigation/types";
import { AIChatbot } from "@/components/AIChatbot";

type Props = BottomTabScreenProps<"ProfileTab">;

const ProfileScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <View className="px-6 py-6">
        <Text className="text-3xl font-bold text-emerald-800">Profile</Text>
        <Text className="text-stone-600 mt-1">Manage your account</Text>
      </View>

      <View className="px-6">
        <Pressable
          onPress={() => navigation.navigate("LoginModalScreen")}
          className="flex-row items-center bg-white p-4 rounded-xl border border-stone-200 mb-3 active:opacity-80"
        >
          <Settings size={24} color="#059669" />
          <Text className="ml-3 text-stone-800 font-medium">Settings</Text>
        </Pressable>

        <Pressable className="flex-row items-center bg-white p-4 rounded-xl border border-stone-200 active:opacity-80">
          <LogOut size={24} color="#DC2626" />
          <Text className="ml-3 text-red-600 font-medium">Sign Out</Text>
        </Pressable>
      </View>
      <AIChatbot />
    </View>
  );
};

export default ProfileScreen;
