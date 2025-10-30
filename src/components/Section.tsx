// Section.tsx
// Reusable section component with header

import React from "react";
import { View, Text, Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";

interface SectionProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: string;
  action?: {
    label: string;
    onPress: () => void;
  };
  children: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({
  title,
  subtitle,
  icon: Icon,
  iconColor = "#059669",
  action,
  children,
}) => {
  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-3 px-1">
        <View className="flex-row items-center flex-1">
          {Icon && (
            <View className="mr-2">
              <Icon size={20} color={iconColor} strokeWidth={2.5} />
            </View>
          )}
          <View className="flex-1">
            <Text className="text-lg font-bold text-stone-800">{title}</Text>
            {subtitle && <Text className="text-sm text-stone-500 mt-0.5">{subtitle}</Text>}
          </View>
        </View>
        {action && (
          <Pressable
            onPress={action.onPress}
            className="px-3 py-1.5 bg-emerald-50 rounded-lg active:opacity-70"
          >
            <Text className="text-sm font-semibold text-emerald-700">{action.label}</Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
};
