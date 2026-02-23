import React from "react";
import { Text, View, Pressable, ScrollView, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Settings, Download, Users, Bell, Shield } from "lucide-react-native";
import * as Haptics from "expo-haptics";

import type { BottomTabScreenProps } from "@/navigation/types";

type Props = BottomTabScreenProps<"ProfileTab">;

const ProfileScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      {/* Header with Logo */}
      <View className="px-6 py-6 items-center">
        <Image
          source={require("../../assets/image-1761845915.png")}
          style={{ width: 60, height: 60, marginBottom: 8 }}
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-emerald-800">Profile</Text>
        <Text className="text-stone-600 mt-1">Manage your account and preferences</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Settings Section */}
        <View className="px-6 py-2">
          <Text className="text-sm font-semibold text-stone-500 mb-3">PREFERENCES</Text>

          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate("SettingsScreen");
            }}
            className="flex-row items-center bg-white p-4 rounded-xl border border-stone-200 mb-3 active:bg-stone-50"
          >
            <View className="w-10 h-10 rounded-full bg-emerald-100 items-center justify-center">
              <Settings size={20} color="#059669" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-stone-800 font-semibold">Settings</Text>
              <Text className="text-stone-500 text-sm">Reminders, privacy, and data export</Text>
            </View>
          </Pressable>
        </View>

        {/* Quick Access Section */}
        <View className="px-6 py-2">
          <Text className="text-sm font-semibold text-stone-500 mb-3">QUICK ACCESS</Text>

          <View className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate("SettingsScreen");
              }}
              className="flex-row items-center p-4 border-b border-stone-100 active:bg-stone-50"
            >
              <Bell size={20} color="#059669" />
              <Text className="ml-3 text-stone-800 font-medium flex-1">Zakat Reminders</Text>
              <View className="px-2 py-1 rounded-full bg-emerald-100">
                <Text className="text-xs font-semibold text-emerald-700">On</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate("SettingsScreen");
              }}
              className="flex-row items-center p-4 border-b border-stone-100 active:bg-stone-50"
            >
              <Shield size={20} color="#059669" />
              <Text className="ml-3 text-stone-800 font-medium flex-1">Privacy Mode</Text>
              <View className="px-2 py-1 rounded-full bg-stone-100">
                <Text className="text-xs font-semibold text-stone-700">Public</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate("SettingsScreen");
              }}
              className="flex-row items-center p-4 border-b border-stone-100 active:bg-stone-50"
            >
              <Download size={20} color="#059669" />
              <Text className="ml-3 text-stone-800 font-medium flex-1">Export Data</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                navigation.navigate("SettingsScreen");
              }}
              className="flex-row items-center p-4 active:bg-stone-50"
            >
              <Users size={20} color="#059669" />
              <Text className="ml-3 text-stone-800 font-medium flex-1">Family Profiles</Text>
              <View className="px-2 py-1 rounded-full bg-purple-100">
                <Text className="text-xs font-semibold text-purple-700">Soon</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* About Section */}
        <View className="px-6 py-4">
          <Text className="text-sm font-semibold text-stone-500 mb-3">ABOUT</Text>

          <View className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
            <Text className="text-emerald-800 font-semibold mb-2">Zakatify v1.0</Text>
            <Text className="text-emerald-700 text-sm leading-5">
              Track your Zakat and Sadaqah with ease. Built with love for the Muslim community.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;
