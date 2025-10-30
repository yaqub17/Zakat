import React from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { BottomTabScreenProps } from "@/navigation/types";

type Props = BottomTabScreenProps<"ZakatTab">;

const ZakatScreen = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-stone-50" style={{ paddingTop: insets.top }}>
      <View className="px-6 py-6">
        <Text className="text-3xl font-bold text-emerald-800">Zakat Calculator</Text>
        <Text className="text-stone-600 mt-1">Calculate your obligation</Text>
      </View>
      <View className="flex-1 items-center justify-center">
        <Text className="text-stone-500">Zakat calculator coming soon</Text>
      </View>
    </View>
  );
};

export default ZakatScreen;
