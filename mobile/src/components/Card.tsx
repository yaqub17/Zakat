// Card.tsx
// Reusable card component with consistent styling

import React from "react";
import { View, type ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface CardProps extends ViewProps {
  children: React.ReactNode;
  gradient?: boolean;
  gradientColors?: readonly [string, string, ...string[]];
}

export const Card: React.FC<CardProps> = ({
  children,
  gradient = false,
  gradientColors = ["#059669", "#10B981"] as const,
  className = "",
  style,
  ...props
}) => {
  if (gradient) {
    return (
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          {
            borderRadius: 16,
            padding: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          },
          style,
        ]}
        {...props}
      >
        {children}
      </LinearGradient>
    );
  }

  return (
    <View
      className={`bg-white rounded-2xl p-4 border border-stone-200 ${className}`}
      style={[
        {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};
