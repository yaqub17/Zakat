// Accordion.tsx
// Collapsible accordion component for info sections

import React, { useState } from "react";
import { View, Text, Pressable, LayoutAnimation, Platform, UIManager } from "react-native";
import { ChevronDown } from "lucide-react-native";
import * as Haptics from "expo-haptics";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface AccordionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const Accordion: React.FC<AccordionProps> = ({
  title,
  subtitle,
  children,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggleAccordion = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(!isOpen);
  };

  return (
    <View className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
      <Pressable
        onPress={toggleAccordion}
        className="flex-row items-center justify-between p-4 active:bg-stone-50"
      >
        <View className="flex-1 pr-3">
          <Text className="text-stone-800 font-semibold text-base">{title}</Text>
          {subtitle && (
            <Text className="text-stone-500 text-sm mt-1">{subtitle}</Text>
          )}
        </View>
        <View
          style={{
            transform: [{ rotate: isOpen ? "180deg" : "0deg" }],
          }}
        >
          <ChevronDown size={20} color="#78716C" />
        </View>
      </Pressable>

      {isOpen && (
        <View className="px-4 pb-4 border-t border-stone-100">
          <View className="pt-3">{children}</View>
        </View>
      )}
    </View>
  );
};
