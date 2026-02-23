// Empty.tsx
// Empty state component with illustration and CTA

import React from "react";
import { View, Text, Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";

interface EmptyProps {
  icon: LucideIcon;
  iconColor?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const Empty: React.FC<EmptyProps> = ({
  icon: Icon,
  iconColor = "#059669",
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <View className="items-center justify-center py-12 px-6">
      <View className="bg-stone-100 rounded-full p-6 mb-4">
        <Icon size={48} color={iconColor} strokeWidth={1.5} />
      </View>
      <Text className="text-xl font-bold text-stone-800 mb-2 text-center">{title}</Text>
      <Text className="text-stone-600 text-center mb-6 max-w-sm">{description}</Text>
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          className="bg-emerald-600 px-6 py-3 rounded-xl active:opacity-80"
          style={{
            shadowColor: "#059669",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 4,
          }}
        >
          <Text className="text-white font-semibold text-base">{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
};
