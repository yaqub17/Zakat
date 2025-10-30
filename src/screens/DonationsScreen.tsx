import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { BottomTabScreenProps } from "@/navigation/types";
import { AIChatbot } from "@/components/AIChatbot";

type Props = BottomTabScreenProps<"DonationsTab">;

const DonationsScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <View className="px-6 py-6">
        <Text className="text-3xl font-bold text-emerald-800">Donations</Text>
        <Text className="text-stone-600 mt-1">All your charitable giving</Text>
      </View>
      <View className="flex-1 items-center justify-center">
        <Text className="text-stone-500">Donations list coming soon</Text>
      </View>
      <AIChatbot />
    </View>
  );
};

export default DonationsScreen;
